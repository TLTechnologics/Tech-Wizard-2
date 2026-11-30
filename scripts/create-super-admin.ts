import "dotenv/config";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { createPgPool, extractSchema } from "../src/lib/db-pool";
import { hashPassword } from "../src/lib/crypto";

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return undefined;
}

async function main() {
  let name = getArg("--name") ?? process.env.SUPER_ADMIN_NAME?.trim();
  let email = getArg("--email") ?? process.env.SUPER_ADMIN_EMAIL?.trim();
  let password = getArg("--password") ?? process.env.SUPER_ADMIN_PASSWORD?.trim();

  if (!name || !email || !password) {
    if (!input.isTTY) {
      console.error(
        "Missing Super Admin parameters. Pass --name, --email, --password or set SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD in .env."
      );
      process.exit(1);
    }

    const rl = readline.createInterface({ input, output });
    try {
      if (!name) {
        name = (await rl.question("Super Admin Name: ")).trim();
      }
      if (!email) {
        email = (await rl.question("Super Admin Email: ")).trim().toLowerCase();
      }
      if (!password) {
        password = (
          await rl.question("Super Admin Password (min 10 chars): ")
        ).trim();
      }
    } finally {
      rl.close();
    }
  }

  email = email.toLowerCase();
  if (!name || name.length < 2) {
    throw new Error("Name must be at least 2 characters.");
  }
  if (!email.includes("@")) {
    throw new Error("Valid email address is required.");
  }
  if (!password || password.length < 10) {
    throw new Error("Password must be at least 10 characters long.");
  }

  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  const pool = createPgPool(connectionString);
  const schema = extractSchema(connectionString);
  const adapter = new PrismaPg(pool, schema ? { schema } : undefined);
  const prisma = new PrismaClient({ adapter });

  try {
    const passwordHash = hashPassword(password);
    const admin = await prisma.adminUser.upsert({
      where: { email },
      update: {
        name,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
      create: {
        name,
        email,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });

    console.log(
      `Super Admin ready: ${admin.name} <${admin.email}> (id=${admin.id})`
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Failed to create Super Admin:", err.message || err);
  process.exit(1);
});
