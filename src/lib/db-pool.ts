import { Pool, type PoolConfig } from "pg";

const DEFAULT_LOCAL_URL =
  "postgresql://postgres:postgres@localhost:5432/tech_wizard_2027?schema=public";

export function extractSchema(connectionStringOverride?: string): string | undefined {
  const rawConnectionString =
    connectionStringOverride ?? process.env.DATABASE_URL ?? DEFAULT_LOCAL_URL;
  try {
    const parsed = new URL(rawConnectionString);
    const schema = parsed.searchParams.get("schema");
    if (schema && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(schema)) {
      return schema;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function normalizeConnectionStringForSsl(
  connectionString: string,
  useRelaxedSsl: boolean
): string {
  if (!useRelaxedSsl) return connectionString;

  try {
    const parsed = new URL(connectionString);
    const sslMode = parsed.searchParams.get("sslmode");
    // pg-connection-string treats sslmode=require as strict cert verification in newer pg versions,
    // which can fail against Supabase's pooler cert chain unless sslmode is stripped when passing
    // ssl: { rejectUnauthorized: false }.
    if (sslMode === "require" || sslMode === "prefer" || sslMode === "allow") {
      parsed.searchParams.delete("sslmode");
      return parsed.toString();
    }
    return connectionString;
  } catch {
    return connectionString;
  }
}

/**
 * Creates a PostgreSQL connection pool configured for Supabase (Transaction/Session Pooler
 * and Direct connections with SSL) as well as local PostgreSQL / Prisma dev instances.
 */
export function createPgPool(
  connectionStringOverride?: string,
  options?: { max?: number }
): Pool {
  const rawConnectionString =
    connectionStringOverride ?? process.env.DATABASE_URL ?? DEFAULT_LOCAL_URL;

  const isLocalPrismaDev =
    rawConnectionString.includes(":512") ||
    rawConnectionString.includes("sslmode=disable");

  const isLocalHost =
    rawConnectionString.includes("localhost") ||
    rawConnectionString.includes("127.0.0.1");

  const isSupabase =
    rawConnectionString.includes("supabase.co") ||
    rawConnectionString.includes("supabase.com");

  const isStrictVerify =
    rawConnectionString.includes("sslmode=verify-full") ||
    rawConnectionString.includes("sslmode=verify-ca");

  const useRelaxedSsl =
    !rawConnectionString.includes("sslmode=disable") &&
    !isStrictVerify &&
    (isSupabase ||
      rawConnectionString.includes("sslmode=require") ||
      !isLocalHost);

  const connectionString = normalizeConnectionStringForSsl(
    rawConnectionString,
    useRelaxedSsl
  );

  const poolConfig: PoolConfig = {
    connectionString,
    max: options?.max ?? (isLocalPrismaDev ? 1 : 10),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000,
    ...(useRelaxedSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  };

  return new Pool(poolConfig);
}
