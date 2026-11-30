// Month view: shoots, commission deadlines, blocked days. Tap a day for details / to block it.
import { useCallback, useEffect, useState } from 'react';
import { studio } from '../../api/index.js';
import { useStudio } from './StudioLayout.jsx';
import { isOpen } from './helpers.js';
import { toISO, today } from '../../utils/dates.js';
import { firstName } from '../../utils/format.js';

export function eventsOn(data, iso) {
  return [
    ...data.bookings.filter((r) => r.event_date === iso && r.status !== 'cancelled').map((r) => ({ cls: 'shoot', text: `${r.start_time.slice(0, 5)} ${r.event_type} · ${firstName(r.name)}`, type: 'booking', r })),
    ...data.commissions.filter((r) => r.needed_by === iso && isOpen(r)).map((r) => ({ cls: 'due', text: `Due: ${firstName(r.name)} · ${r.size}`, type: 'commission', r })),
  ];
}

export default function StudioCalendar() {
  const { data, openDay } = useStudio();
  const [month, setMonth] = useState(() => new Date(today().getFullYear(), today().getMonth(), 1));
  const [blocked, setBlocked] = useState([]);
  const loadBlocked = useCallback(() => studio.blockedDays().then(setBlocked).catch(() => setBlocked([])), []);
  useEffect(() => {
    loadBlocked();
  }, [loadBlocked]);

  const y = month.getFullYear();
  const m = month.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const t = toISO(today());
  const byDay = new Map(blocked.map((b) => [b.day, b]));

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(<span key={`b${i}`} />);
  for (let d = 1; d <= days; d++) {
    const iso = toISO(new Date(y, m, d));
    const ev = eventsOn(data, iso);
    const bl = byDay.get(iso);
    cells.push(
      <button key={iso} className={`mday ${iso < t ? 'past' : ''} ${iso === t ? 'today' : ''} ${bl ? 'blocked' : ''}`} onClick={() => openDay(iso, loadBlocked)}>
        <span className="d">{d}</span>
        {bl && <span className="ev block">{bl.note || 'Unavailable'}</span>}
        {ev.map((e) => <span key={e.r.id} className={`ev ${e.cls}`}>{e.text}</span>)}
      </button>,
    );
  }

  return (
    <>
      <div className="studio-top"><div><h1>Calendar</h1><p>Shoots, commission deadlines and days off. Tap a day to block it.</p></div></div>
      <div className="cal-tools">
        <button className="lb" aria-label="Previous month" onClick={() => setMonth(new Date(y, m - 1, 1))}>←</button>
        <strong>{month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</strong>
        <button className="lb" aria-label="Next month" onClick={() => setMonth(new Date(y, m + 1, 1))}>→</button>
        <button className="btn btn--sm" onClick={() => setMonth(new Date(today().getFullYear(), today().getMonth(), 1))}>Today</button>
      </div>
      <div className="month">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="dow">{d}</div>)}
        {cells}
      </div>
      <div className="legend">
        <span><i style={{ background: 'var(--brass)' }} />Photo shoot</span>
        <span><i style={{ background: 'rgba(200,150,255,.5)' }} />Commission due</span>
        <span><i style={{ background: 'rgba(224,129,107,.6)' }} />Blocked (clients can’t book)</span>
      </div>
    </>
  );
}
