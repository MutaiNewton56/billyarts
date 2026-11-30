import { query, one } from '../config/db.js';
import * as storage from './storage.service.js';

export async function add(type, requestId, kind, file) {
  const path = await storage.savePrivate(`${type}/${requestId}`, file);
  return one(
    `insert into attachments (request_type, request_id, kind, path, file_name, mime_type, size_bytes)
     values ($1, $2, $3, $4, $5, $6, $7) returning *`,
    [type, requestId, kind, path, file.originalname?.slice(0, 200) || null, file.mimetype, file.size],
  );
}

export const listFor = (type, requestId) =>
  query('select * from attachments where request_type = $1 and request_id = $2 order by created_at asc', [type, requestId]);

export const get = (id) => one('select * from attachments where id = $1', [id]);

export async function remove(id) {
  const row = await one('delete from attachments where id = $1 returning *', [id]);
  if (row) await storage.removePrivate(row.path);
  return row;
}

export async function removeAllFor(type, requestId) {
  const rows = await query('delete from attachments where request_type = $1 and request_id = $2 returning path', [type, requestId]);
  await Promise.all(rows.map((r) => storage.removePrivate(r.path)));
}

/** Shape sent to the browser: a URL instead of a disk path. */
export const toPublic = (a) => ({ id: a.id, kind: a.kind, file_name: a.file_name, created_at: a.created_at, url: `/api/files/${a.id}` });
