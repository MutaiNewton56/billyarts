import { findPackage } from '@billyarts/shared/pricing.js';
import { daysUntil } from '../../utils/dates.js';

export const keyDate = (type, r) => (type === 'commission' ? r.needed_by : r.event_date);
export const isOpen = (r) => !['delivered', 'cancelled'].includes(r.status);
export const titleOf = (type, r) =>
  type === 'commission'
    ? `${r.style} · ${r.size}${r.subjects > 1 ? ` · ${r.subjects} subjects` : ''}`
    : `${r.package ? `${findPackage(r.package)?.name || ''} · ` : ''}${r.event_type}${r.event_name ? ` · ${r.event_name}` : ''}`;

/** "in 3 days" / "Tomorrow" / "2 days overdue" + a css class */
export function dueInfo(type, r) {
  if (!isOpen(r)) return null;
  const d = daysUntil(keyDate(type, r));
  if (d < 0) return { text: `${-d} day${d === -1 ? '' : 's'} overdue`, cls: 'late' };
  if (d === 0) return { text: 'Today', cls: 'soon' };
  if (d === 1) return { text: 'Tomorrow', cls: 'soon' };
  return { text: `in ${d} days`, cls: d <= 7 ? 'soon' : '' };
}

/** [['commission', row], ['booking', row], ...] */
export const allRequests = (data) => [...data.commissions.map((r) => ['commission', r]), ...data.bookings.map((r) => ['booking', r])];
