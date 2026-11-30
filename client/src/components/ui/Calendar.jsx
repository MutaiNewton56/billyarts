// Month calendar for choosing a date. Disabled: before minDate, or in `booked`.
// Dates before `tightBefore` get a small "rush" dot.
import { useState } from 'react';
import { toISO, fromISO, today } from '../../utils/dates.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export default function Calendar({ value, onChange, minDate = today(), booked = [], tightBefore = null, legend = null }) {
  const start = value ? fromISO(value) : minDate;
  const [view, setView] = useState(new Date(start.getFullYear(), start.getMonth(), 1));
  const bookedSet = new Set(booked);
  const y = view.getFullYear();
  const m = view.getMonth();
  const offset = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const minMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
  const t = toISO(today());

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(<span key={`b${i}`} />);
  for (let d = 1; d <= days; d++) {
    const date = new Date(y, m, d);
    const iso = toISO(date);
    const past = date < minDate;
    const isBooked = bookedSet.has(iso);
    const tight = !past && !isBooked && tightBefore && date < tightBefore;
    const cls = ['cal-day', iso === t && 'is-today', isBooked && 'is-booked', tight && 'is-tight', iso === value && 'is-selected'].filter(Boolean).join(' ');
    cells.push(
      <button
        key={iso}
        type="button"
        className={cls}
        disabled={past || isBooked}
        aria-pressed={iso === value}
        aria-label={`${date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}${isBooked ? ', unavailable' : ''}`}
        onClick={() => onChange(iso)}
      >
        {d}
      </button>,
    );
  }

  return (
    <div className="calendar" role="group">
      <div className="cal-head">
        <button type="button" aria-label="Previous month" disabled={view <= minMonth} onClick={() => setView(new Date(y, m - 1, 1))}>←</button>
        <strong>{MONTHS[m]} {y}</strong>
        <button type="button" aria-label="Next month" onClick={() => setView(new Date(y, m + 1, 1))}>→</button>
      </div>
      <div className="cal-grid">
        {DOW.map((d) => <div key={d} className="dow">{d}</div>)}
        {cells}
      </div>
      {legend && <div className="cal-legend">{legend}</div>}
    </div>
  );
}
