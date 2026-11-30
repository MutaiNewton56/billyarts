import { statusInfo } from '@billyarts/shared/statuses.js';
import { fromISO } from '../../utils/dates.js';
import { keyDate, titleOf, dueInfo } from './helpers.js';

export default function RequestItem({ type, r, unread = 0, onOpen }) {
  const d = fromISO(keyDate(type, r));
  const due = dueInfo(type, r);
  return (
    <button className="item" onClick={() => onOpen(type, r.id)}>
      <div className="when"><b>{d.getDate()}</b><span>{d.toLocaleDateString('en-GB', { month: 'short' })}</span></div>
      <div className="who"><strong>{r.name}</strong><span>{titleOf(type, r)} · {r.ref}</span></div>
      <div className="side">
        <span className={`pill pill--${r.status}`}>{statusInfo(type, r.status).label}</span>
        {due && <span className={`due ${due.cls}`}>{due.text}</span>}
        {unread > 0 && <span className="unread">{unread} new message{unread > 1 ? 's' : ''}</span>}
      </div>
    </button>
  );
}
