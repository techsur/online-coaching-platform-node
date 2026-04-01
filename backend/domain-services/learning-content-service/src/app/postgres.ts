import { Pool, type QueryResult, type QueryResultRow } from "pg";
import { toTenantSchema } from "./tenant-runtime";

let poolPromise: Promise<Pool> | null = null;

function uniqueConnectionStrings(connectionStrings: string[]): string[] {
  return [...new Set(connectionStrings.filter(Boolean))];
}

function buildConnectionStringCandidates(): string[] {
  const configured = process.env.POSTGRES_URL ?? process.env.DATABASE_URL ?? "postgres://postgres:postgres@localhost:5432/ocp";
  const candidates = [configured];

  try {
    const parsed = new URL(configured);
    if (parsed.hostname === "postgres") {
      const localhostVariant = new URL(configured);
      localhostVariant.hostname = "localhost";
      candidates.push(localhostVariant.toString());
    }
  }
  catch {
  }

  return uniqueConnectionStrings(candidates);
}

async function createVerifiedPool(connectionString: string): Promise<Pool> {
  const pool = new Pool({
    connectionString,
    max: 4,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 2000,
  });

  await pool.query("select 1");
  return pool;
}

async function resolvePool(): Promise<Pool> {
  const candidates = buildConnectionStringCandidates();
  let lastError: unknown = null;

  for (const connectionString of candidates) {
    try {
      return await createVerifiedPool(connectionString);
    }
    catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Unable to connect to Postgres for learning content service.");
}

function assertSafeSchemaName(schemaName: string): string {
  if (!/^tenant_[a-z0-9_]+$/.test(schemaName)) {
    throw new Error(`Unsafe tenant schema name: ${schemaName}`);
  }

  return schemaName;
}

export async function getPostgresPool(): Promise<Pool> {
  if (!poolPromise) {
    poolPromise = resolvePool().catch((error) => {
      poolPromise = null;
      throw error;
    });
  }

  return poolPromise;
}

export async function queryPlatform<T extends QueryResultRow>(
  queryText: string,
  values: unknown[] = [],
): Promise<QueryResult<T>> {
  const pool = await getPostgresPool();
  return pool.query<T>(queryText, values);
}

export async function queryTenant<T extends QueryResultRow>(
  tenantSlug: string,
  buildQuery: (schemaName: string) => string,
  values: unknown[] = [],
): Promise<QueryResult<T>> {
  const schemaName = assertSafeSchemaName(toTenantSchema(tenantSlug));
  return queryPlatform<T>(buildQuery(schemaName), values);
}
