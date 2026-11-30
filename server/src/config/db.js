// PostgreSQL connection pool + small helpers.
import pg from 'pg';
import { env } from './env.js';

// Return DATE columns as 'YYYY-MM-DD' strings and NUMERIC as numbers.
pg.types.setTypeParser(1082, (v) => v);
pg.types.setTypeParser(1700, (v) => (v === null ? null : Number(v)));

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  ssl: env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
  max: 10,
});

/** Run a query and return the rows. */
export async function query(text, params = []) {
  const { rows } = await pool.query(text, params);
  return rows;
}

/** Run a query and return the first row (or null). */
export async function one(text, params = []) {
  const rows = await query(text, params);
  return rows[0] ?? null;
}
