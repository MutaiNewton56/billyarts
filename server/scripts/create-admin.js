// npm run create-admin: create Billy's admin account, or make an existing account an admin,
// or reset its password.
//   npm run create-admin -- --email billyjordan94@gmail.com --name "Billy Rotich" --password "a-strong-password"
import { parseArgs } from 'node:util';
import { pool } from '../src/config/db.js';
import * as users from '../src/services/users.service.js';

const { values } = parseArgs({
  options: { email: { type: 'string' }, name: { type: 'string', default: 'Billy Rotich' }, password: { type: 'string' } },
});

try {
  if (!values.email || !values.password) throw new Error('Usage: npm run create-admin -- --email you@example.com --password "at-least-8-chars" [--name "Billy Rotich"]');
  if (values.password.length < 8) throw new Error('Password must be at least 8 characters.');

  const existing = await users.findByEmailWithHash(values.email);
  if (existing) {
    await users.setRole(values.email, 'admin');
    await users.setPassword(existing.id, values.password);
    console.log(`✓ ${values.email} is now an admin (password updated).`);
  } else {
    await users.create({ email: values.email, password: values.password, name: values.name, role: 'admin' });
    console.log(`✓ Admin account created for ${values.email}. Sign in at /login.`);
  }
} catch (err) {
  console.error(`✗ ${err.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
