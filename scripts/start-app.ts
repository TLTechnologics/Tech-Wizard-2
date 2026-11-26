import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Pool } from "pg";
import { hashPassword } from "../src/lib/crypto";

function runAsync(
  command: string,
  args: string[],
  env: NodeJS.ProcessEnv
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: "inherit",
      shell: true,
      env,
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited with ${code}`));
    });
  });
}

async function waitForReady(url: string, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) {
        const json = (await res.json()) as {
          database?: { connected?: boolean };
        };
        if (json.database?.connected) return;
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Timed out waiting for application server health check.");
}

async function main() {
  const localAppData = path.resolve(process.cwd(), ".prisma", "local");
  fs.mkdirSync(localAppData, { recursive: true });
  process.env.LOCALAPPDATA = localAppData;

  const prismaDevEntry = pathToFileURL(
    path.resolve(
      process.cwd(),
      "node_modules/@prisma/cli-dev/node_modules/@prisma/dev/dist/index.js"
    )
  ).href;

  const prismaDev = (await import(prismaDevEntry)) as {
    startPrismaDevServer: (opts: {
      name: string;
      persistenceMode: "stateful" | "stateless";
      databasePort?: number;
      shadowDatabasePort?: number;
      port?: number;
    }) => Promise<{
      database: { connectionString: string };
      close: () => Promise<void>;
    }>;
    getPrismaDevServerConnection: (opts: {
      name: string;
    }) => Promise<{ databaseUrl: string } | null>;
  };

  let dbUrl = "";
  let dbServer: { close: () => Promise<void> } | null = null;

  const existingConn = await prismaDev
    .getPrismaDevServerConnection({ name: "techwizard2027" })
    .catch(() => null);

  if (existingConn) {
    dbUrl = existingConn.databaseUrl.replace("localhost", "127.0.0.1");
  } else {
    // Remove stale lock files left behind after ungraceful shutdowns
    const cleanStaleLocks = (dir: string) => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) cleanStaleLocks(full);
        else if (entry.name.endsWith(".lock")) {
          fs.rmSync(full, { recursive: true, force: true });
        }
      }
    };
    cleanStaleLocks(localAppData);

    try {
      const started = await prismaDev.startPrismaDevServer({
        name: "techwizard2027",
        persistenceMode: "stateful",
      });
      dbServer = started;
      dbUrl = started.database.connectionString.replace("localhost", "127.0.0.1");
    } catch {
      console.warn("Resetting unclean local PGlite state directory...");
      fs.rmSync(localAppData, { recursive: true, force: true });
      fs.mkdirSync(localAppData, { recursive: true });
      const started = await prismaDev.startPrismaDevServer({
        name: "techwizard2027",
        persistenceMode: "stateful",
      });
      dbServer = started;
      dbUrl = started.database.connectionString.replace("localhost", "127.0.0.1");
    }
  }

  console.log(`Database connected: ${dbUrl}`);

  const envPath = path.resolve(process.cwd(), ".env");
  let sessionSecret = crypto.randomBytes(32).toString("hex");
  let qrSecret = crypto.randomBytes(32).toString("hex");

  if (!fs.existsSync(envPath)) {
    const envBody = [
      `DATABASE_URL="${dbUrl}"`,
      `APP_URL="http://localhost:3000"`,
      `SESSION_SECRET="${sessionSecret}"`,
      `QR_SIGNING_SECRET="${qrSecret}"`,
      `UPLOAD_STORAGE_DIR="./storage/uploads"`,
    ].join("\n") + "\n";
    fs.writeFileSync(envPath, envBody, "utf8");
  } else {
    const raw = fs.readFileSync(envPath, "utf8");
    const m1 = raw.match(/SESSION_SECRET="([^"]+)"/);
    const m2 = raw.match(/QR_SIGNING_SECRET="([^"]+)"/);
    if (m1?.[1]) sessionSecret = m1[1];
    if (m2?.[1]) qrSecret = m2[1];
    if (!raw.includes(dbUrl)) {
      const updated = raw.replace(
        /^DATABASE_URL=.*$/m,
        `DATABASE_URL="${dbUrl}"`
      );
      fs.writeFileSync(envPath, updated, "utf8");
    }
  }

  const appEnv: NodeJS.ProcessEnv = {
    ...process.env,
    DATABASE_URL: dbUrl,
    APP_URL: "http://localhost:3000",
    SESSION_SECRET: sessionSecret,
    QR_SIGNING_SECRET: qrSecret,
    UPLOAD_STORAGE_DIR: "./storage/uploads",
  };

  // Apply schema migration if tables do not yet exist
  const pool = new Pool({ connectionString: dbUrl, max: 1 });
  try {
    const check = await pool.query<{ exists: string | null }>(
      `SELECT to_regclass('public."EventSchedule"') AS exists`
    );
    if (!check.rows[0]?.exists) {
      console.log("Applying initial PostgreSQL migration...");
      const sql = fs.readFileSync(
        path.resolve(
          process.cwd(),
          "prisma/migrations/20270101000000_init/migration.sql"
        ),
        "utf8"
      );
      await pool.query(sql);
    }
  } finally {
    await pool.end();
  }

  // Idempotent seed (7-day schedule, access rules, permissions, triggers)
  await runAsync("npx", ["tsx", "prisma/seed.ts"], appEnv);

  // Ensure an initial Super Admin exists for local launch (randomly generated password, never hardcoded)
  const adminPool = new Pool({ connectionString: dbUrl, max: 1 });
  try {
    const res = await adminPool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM "AdminUser" WHERE role = 'SUPER_ADMIN' AND "isActive" = true`
    );
    if (Number(res.rows[0]?.count ?? "0") === 0) {
      const generatedPassword = `TW27!${crypto.randomBytes(6).toString("hex")}`;
      const adminEmail = "admin@techwizard.local";
      const adminId = `adm_${crypto.randomBytes(8).toString("hex")}`;
      await adminPool.query(
        `INSERT INTO "AdminUser" (id, name, email, "passwordHash", role, "isActive", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, 'SUPER_ADMIN', true, NOW(), NOW())
         ON CONFLICT (email) DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = true, "updatedAt" = NOW()`,
        [adminId, "Primary Organizer", adminEmail, hashPassword(generatedPassword)]
      );
      console.log("==================================================");
      console.log("LOCAL SUPER ADMIN INITIALIZED (GENERATED AT RUNTIME):");
      console.log(`Email:    ${adminEmail}`);
      console.log(`Password: ${generatedPassword}`);
      console.log("==================================================");
    }
  } finally {
    await adminPool.end();
  }

  console.log("Starting Next.js production server on http://localhost:3000 ...");
  const nextProc = spawn("npx", ["next", "start", "-H", "0.0.0.0", "-p", "3000"], {
    stdio: "inherit",
    shell: true,
    env: appEnv,
  });

  await waitForReady("http://127.0.0.1:3000");
  console.log("READY! Open http://localhost:3000 in your browser.");
  console.log("Admin Dashboard: http://localhost:3000/admin/login");

  const shutdown = async () => {
    nextProc.kill("SIGTERM");
    if (dbServer) await dbServer.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  await new Promise<void>((resolve) => {
    nextProc.on("close", () => resolve());
  });
}

main().catch((err) => {
  console.error("Startup failed:", err);
  process.exit(1);
});
