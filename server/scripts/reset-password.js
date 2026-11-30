// npm run reset-password -- --email client@example.com --password "new-password"
// For when a client forgets their password (there's no email service to send reset links).
import { parseArgs } from 'node:util';
import { pool } from '../src/config/db.js';
import * as users from '../src/services/users.service.js';

const { values } = parseArgs({ options: { email: { type: 'string' }, password: { type: 'string' } } });
try {
  if (!values.email || !values.password || values.password.length < 8) throw new Error('Usage: npm run reset-password -- --email x@y.com --password "at-least-8-chars"');
  const u = await users.findByEmailWithHash(values.email);
  if (!u) throw new Error(`No account for ${values.email}`);
  await users.setPassword(u.id, values.password);
  console.log(`✓ Password updated for ${values.email}. Share it with them privately.`);
} catch (err) {
  console.error(`✗ ${err.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
