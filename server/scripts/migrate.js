// npm run db:migrate: create/upgrade the database tables.
import { migrate } from '../src/db/migrate.js';
import { pool } from '../src/config/db.js';

try {
  await migrate();
} catch (err) {
  console.error(`✗ ${err.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
