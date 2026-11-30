// Dates are handled as local 'YYYY-MM-DD' strings.
export const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromISO = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => {
  const t = new Date();
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
};
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const daysUntil = (iso) => Math.round((fromISO(iso) - today()) / 86400000);
export const prettyDate = (s) => fromISO(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
export const shortDate = (s) => fromISO(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

/** "10:00" + 6 hours → "10:00 – 16:00" */
export function timeRange(start, hours) {
  if (!start || !hours) return '';
  const [h, m] = start.split(':').map(Number);
  const end = new Date(2000, 0, 1, h, m + Number(hours) * 60);
  const f = (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${f(new Date(2000, 0, 1, h, m))} – ${f(end)}${end.getDate() > 1 ? ' (+1 day)' : ''}`;
}
