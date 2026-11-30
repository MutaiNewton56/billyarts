// Commissions and bookings share most behaviour, so one service handles both.
import { query, one } from '../config/db.js';
import { makeRef } from '../utils/ref.js';
import { newClaimToken, hashToken } from '../utils/tokens.js';
import { normalizePhone } from '../utils/phone.js';

export const TABLE = { commission: 'commissions', booking: 'bookings' };
const ORDER = { commission: 'needed_by', booking: 'event_date' };

// Columns a client may set when submitting
const CLIENT_FIELDS = {
  commission: ['style', 'size', 'subjects', 'description', 'occasion', 'needed_by', 'delivery', 'address', 'framing', 'budget', 'estimate', 'name', 'email', 'phone', 'contact_pref'],
  booking: ['package', 'estimate', 'event_type', 'event_name', 'event_date', 'start_time', 'hours', 'guests', 'venue', 'town', 'extras', 'notes', 'name', 'organisation', 'email', 'phone', 'heard'],
};
// Columns only Billy may change
export const ADMIN_FIELDS = {
  commission: ['status', 'quote_amount', 'deposit_amount', 'deposit_paid', 'paid_in_full', 'admin_notes'],
  booking: ['status', 'quote_amount', 'deposit_amount', 'deposit_paid', 'paid_in_full', 'gallery_url', 'admin_notes'],
};
// Never sent to clients
const HIDDEN = ['claim_token_hash', 'admin_notes'];
export const forClient = (row) => {
  if (!row) return row;
  const copy = { ...row };
  for (const k of HIDDEN) delete copy[k];
  return copy;
};

/** Insert a new request. Returns { row, claimToken }. Retries if the random ref collides. */
export async function create(type, data, userId = null) {
  const cols = CLIENT_FIELDS[type].filter((c) => data[c] !== undefined);
  const claimToken = userId ? null : newClaimToken();
  for (let attempt = 0; attempt < 5; attempt++) {
    const all = [...cols, 'ref', 'user_id', 'claim_token_hash'];
    const values = [...cols.map((c) => data[c]), makeRef(type), userId, claimToken ? hashToken(claimToken) : null];
    try {
      const row = await one(
        `insert into ${TABLE[type]} (${all.join(', ')}) values (${all.map((_, i) => `$${i + 1}`).join(', ')}) returning *`,
        values,
      );
      return { row, claimToken };
    } catch (err) {
      if (err.code === '23505' && String(err.constraint || err.detail).includes('ref')) continue; // ref collision
      throw err;
    }
  }
  throw new Error('Could not generate a unique reference');
}

export const listAll = (type) => query(`select * from ${TABLE[type]} order by ${ORDER[type]} asc, created_at asc`);

export const listForUser = (type, userId) => query(`select * from ${TABLE[type]} where user_id = $1 order by created_at desc`, [userId]);

export const get = (type, id) => one(`select * from ${TABLE[type]} where id = $1`, [id]);

export async function update(type, id, patch) {
  const cols = ADMIN_FIELDS[type].filter((c) => patch[c] !== undefined);
  if (!cols.length) return get(type, id);
  return one(
    `update ${TABLE[type]} set ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')} where id = $1 returning *`,
    [id, ...cols.map((c) => patch[c])],
  );
}

export const remove = (type, id) => one(`delete from ${TABLE[type]} where id = $1 returning id`, [id]);

/** Attach guest requests to an account using the tokens handed out after submitting. Returns refs linked. */
export async function claimByTokens(tokens, userId) {
  if (!tokens?.length) return [];
  const hashes = tokens.map(hashToken);
  const refs = [];
  for (const t of Object.values(TABLE)) {
    const rows = await query(`update ${t} set user_id = $1, claim_token_hash = null where claim_token_hash = any($2) and user_id is null returning ref`, [userId, hashes]);
    refs.push(...rows.map((r) => r.ref));
  }
  return refs;
}

/** Attach a guest request by its reference + the phone number used on the form. */
export async function claimByRefAndPhone(ref, phone, userId) {
  const type = ref.toUpperCase().startsWith('BR-C-') ? 'commission' : 'booking';
  const row = await one(`select id, phone, user_id from ${TABLE[type]} where upper(ref) = upper($1)`, [ref]);
  if (!row || normalizePhone(row.phone) !== normalizePhone(phone)) return null;
  if (row.user_id && row.user_id !== userId) return null;
  return one(`update ${TABLE[type]} set user_id = $1, claim_token_hash = null where id = $2 returning ref`, [userId, row.id]);
}

/** Can this user see this request? */
export async function isOwner(type, id, userId) {
  return Boolean(await one(`select 1 from ${TABLE[type]} where id = $1 and user_id = $2`, [id, userId]));
}
