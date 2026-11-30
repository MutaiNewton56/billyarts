import { query, one } from '../config/db.js';

/** Public: days clients can't book (blocked by Billy, or a confirmed shoot). No client details. */
export async function unavailableDates() {
  const rows = await query(
    `select day::text as day from blocked_dates
     union select event_date::text from bookings where status in ('confirmed', 'shot')
     order by 1`,
  );
  return rows.map((r) => r.day);
}

export const listBlocked = () => query('select day, note from blocked_dates order by day');

export const block = (day, note) =>
  one('insert into blocked_dates (day, note) values ($1, $2) on conflict (day) do update set note = excluded.note returning day, note', [day, note || null]);

export const unblock = (day) => one('delete from blocked_dates where day = $1 returning day', [day]);
