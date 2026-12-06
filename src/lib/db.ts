import { Pool } from "pg";

const globalForPg = globalThis as unknown as { lucyPool?: Pool };

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
    ssl: { rejectUnauthorized: false },
  });
}

export const pool = globalForPg.lucyPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForPg.lucyPool = pool;
}
