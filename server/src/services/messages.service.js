import { query, one } from '../config/db.js';

export const list = (type, requestId) =>
  query('select id, created_at, sender, body, read_at from messages where request_type = $1 and request_id = $2 order by created_at asc', [type, requestId]);

export const add = (type, requestId, sender, body) =>
  one('insert into messages (request_type, request_id, sender, body) values ($1, $2, $3, $4) returning id, created_at, sender, body, read_at', [type, requestId, sender, body]);

/** Mark the other side's messages as read. */
export const markRead = (type, requestId, sender) =>
  query('update messages set read_at = now() where request_type = $1 and request_id = $2 and sender = $3 and read_at is null', [type, requestId, sender]);

/** { 'commission:<id>': 2, ... } unread messages from clients, for Billy's badges. */
export async function unreadFromClients() {
  const rows = await query(
    `select request_type, request_id, count(*)::int as n from messages where sender = 'client' and read_at is null group by 1, 2`,
  );
  return Object.fromEntries(rows.map((r) => [`${r.request_type}:${r.request_id}`, r.n]));
}

export const removeAllFor = (type, requestId) => query('delete from messages where request_type = $1 and request_id = $2', [type, requestId]);
