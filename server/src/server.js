import { env } from './config/env.js';
import { pool } from './config/db.js';
import app from './app.js';

try {
  await pool.query('select 1');
} catch (err) {
  console.error(`✗ Can't reach the database (DATABASE_URL): ${err.message}`);
  process.exit(1);
}

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
