import { query, one } from '../config/db.js';
import * as storage from './storage.service.js';

export const listPublished = () =>
  query('select id, title, category, medium, image_url, thumb_url from works where published order by sort asc, created_at asc');

export const listAll = () => query('select * from works order by sort asc, created_at asc');

export async function create({ title, category, medium }, file) {
  const saved = await storage.saveGallery(file);
  const { next } = await one('select coalesce(max(sort), 0) + 1 as next from works');
  return one(
    `insert into works (title, category, medium, image_url, thumb_url, file_path, sort)
     values ($1, $2, $3, $4, $4, $5, $6) returning *`,
    [title, category, medium || null, saved.url, saved.path, next],
  );
}

export async function update(id, patch) {
  const cols = ['title', 'category', 'medium', 'published'].filter((c) => patch[c] !== undefined);
  if (!cols.length) return one('select * from works where id = $1', [id]);
  return one(`update works set ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')} where id = $1 returning *`, [id, ...cols.map((c) => patch[c])]);
}

export async function remove(id) {
  const row = await one('delete from works where id = $1 returning *', [id]);
  if (row?.file_path) await storage.removeGallery(row.file_path);
  return row;
}

/** Save a new order: ids[0] becomes first. */
export async function reorder(ids) {
  await query('update works set sort = x.pos from unnest($1::uuid[]) with ordinality as x(id, pos) where works.id = x.id', [ids]);
}
