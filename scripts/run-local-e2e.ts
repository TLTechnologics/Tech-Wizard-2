import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

function runStep(
  command: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  label: string
): Promise<void> {
  console.log(`\n=== ${label} ===`);
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: "inherit",
      shell: true,
      env,
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${label} failed with exit code ${code}`));
    });
  });
}

async function waitForHealth(baseUrl: string, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/health`);
      if (res.ok) {
        const json = (await res.json()) as {
          database?: { connected?: boolean };
        };
        if (json.database?.connected) {
          return;
        }
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 600));
  }
  throw new Error("Timed out waiting for Next.js /api/health");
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

  const prismaDevMod = (await import(prismaDevEntry)) as {
    startPrismaDevServer: (opts: {
      name: string;
      persistenceMode: "stateful" | "stateless";
      databasePort?: number;
      shadowDatabasePort?: number;
      port?: number;
    }) => Promise<{
      database: { connectionString: string };
      shadowDatabase: { connectionString: string };
      close: () => Promise<void>;
    }>;
  };

  console.log("Starting local PostgreSQL server via @prisma/dev...");
  const dbServer = await prismaDevMod.startPrismaDevServer({
    name: "techwizard2027-e2e",
    persistenceMode: "stateless",
    databasePort: 51234,
    shadowDatabasePort: 51235,
    port: 51233,
  });

  const dbUrl = dbServer.database.connectionString.replace("localhost", "127.0.0.1");
  const shadowDbUrl = dbServer.shadowDatabase.connectionString.replace("localhost", "127.0.0.1");
  console.log(`PostgreSQL ready at: ${dbUrl}`);

  const envPath = path.resolve(process.cwd(), ".env");
  const hadExistingEnv = fs.existsSync(envPath);
  const previousEnv = hadExistingEnv ? fs.readFileSync(envPath, "utf8") : null;

  const sessionSecret = crypto.randomBytes(32).toString("hex");
  const qrSecret = crypto.randomBytes(32).toString("hex");

  const testEnvContent = [
    `DATABASE_URL="${dbUrl}"`,
    `APP_URL="http://127.0.0.1:3000"`,
    `SESSION_SECRET="${sessionSecret}"`,
    `QR_SIGNING_SECRET="${qrSecret}"`,
    `UPLOAD_STORAGE_DIR="./storage/uploads"`,
  ].join("\n") + "\n";

  // Write .env temporarily so Next.js standalone child server & Prisma CLI read the exact local DB
  fs.writeFileSync(envPath, testEnvContent, "utf8");

  const childEnv: NodeJS.ProcessEnv = {
    ...process.env,
    DATABASE_URL: dbUrl,
    SHADOW_DATABASE_URL: shadowDbUrl,
    APP_URL: "http://127.0.0.1:3000",
    SESSION_SECRET: sessionSecret,
    QR_SIGNING_SECRET: qrSecret,
    UPLOAD_STORAGE_DIR: "./storage/uploads",
    TEST_BASE_URL: "http://127.0.0.1:3000",
  };

  let nextProc: ReturnType<typeof spawn> | null = null;

  try {
    const migrationSqlPath = path.resolve(
      process.cwd(),
      "prisma",
      "migrations",
      "20270101000000_init",
      "migration.sql"
    );
    console.log("\n=== Applying PostgreSQL Schema Migration ===");
    const migrationSql = fs.readFileSync(migrationSqlPath, "utf8");
    const { Pool } = await import("pg");
    const initPool = new Pool({ connectionString: dbUrl });
    try {
      await initPool.query(migrationSql);
    } finally {
      await initPool.end();
    }

    await runStep("npm", ["run", "db:seed"], childEnv, "Seed Database & Triggers");

    console.log("\n=== Starting Production Next.js Server ===");
    nextProc = spawn("npx", ["next", "start", "-H", "127.0.0.1", "-p", "3000"], {
      stdio: "inherit",
      shell: true,
      env: childEnv,
    });

    await waitForHealth("http://127.0.0.1:3000");
    console.log("Production Next.js server healthy!");

    await runStep(
      "npx",
      ["tsx", "scripts/test-e2e-api.ts"],
      childEnv,
      "Run Full-Stack API & Database E2E Suite"
    );

    await runStep(
      "npx",
      ["tsx", "scripts/test-e2e-browser.ts"],
      childEnv,
      "Run Headless Chrome UI & Performance E2E Suite"
    );

    console.log("\n=== ALL E2E SUITES PASSED ===");
  } finally {
    if (nextProc && nextProc.pid) {
      try {
        if (process.platform === "win32") {
          spawnSync("taskkill", ["/pid", String(nextProc.pid), "/T", "/F"], {
            stdio: "ignore",
          });
        } else {
          nextProc.kill("SIGTERM");
        }
      } catch {
        // Ignore
      }
    }

    if (previousEnv !== null) {
      fs.writeFileSync(envPath, previousEnv, "utf8");
    } else if (fs.existsSync(envPath)) {
      fs.unlinkSync(envPath);
    }

    await dbServer.close();
  }
  process.exit(0);
}

main().catch((err) => {
  console.error("E2E Orchestrator Failed:", err);
  process.exit(1);
});
