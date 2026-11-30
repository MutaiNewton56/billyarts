import bcrypt from 'bcryptjs';
import { one } from '../config/db.js';

const PUBLIC = 'id, email, name, phone, role, created_at';
// Used when an email isn't registered, so login takes the same time either way.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export const findById = (id) => one(`select ${PUBLIC} from users where id = $1`, [id]);

export const findByEmailWithHash = (email) => one('select * from users where lower(email) = lower($1)', [email]);

export async function create({ email, password, name, phone = null, role = 'client' }) {
  const hash = await bcrypt.hash(password, 12);
  return one(
    `insert into users (email, password_hash, name, phone, role) values (lower($1), $2, $3, $4, $5) returning ${PUBLIC}`,
    [email, hash, name, phone, role],
  );
}

export async function setPassword(userId, password) {
  const hash = await bcrypt.hash(password, 12);
  await one('update users set password_hash = $2 where id = $1 returning id', [userId, hash]);
}

export async function setRole(email, role) {
  return one(`update users set role = $2 where lower(email) = lower($1) returning ${PUBLIC}`, [email, role]);
}

/** Returns the user (without hash) when the password matches, else null. */
export async function verifyLogin(email, password) {
  const u = await findByEmailWithHash(email);
  const ok = await bcrypt.compare(password, u?.password_hash ?? DUMMY_HASH);
  if (!u || !ok) return null;
  const { password_hash: _drop, ...user } = u;
  return user;
}
