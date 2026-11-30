// Commissions or Bookings list with status filters and search.
import { useState } from 'react';
import { STATUS } from '@billyarts/shared/statuses.js';
import { useStudio } from './StudioLayout.jsx';
import RequestItem from './RequestItem.jsx';
import { isOpen, keyDate, titleOf } from './helpers.js';
import { fromISO } from '../../utils/dates.js';

export default function Requests({ type }) {
  const { data, openRequest } = useStudio();
  const rows = data[`${type}s`];
  const [filter, setFilter] = useState('active');
  const [q, setQ] = useState('');

  const chips = [
    { key: 'active', label: 'Active', test: isOpen },
    ...STATUS[type].map((s) => ({ key: s.key, label: s.label, test: (r) => r.status === s.key })),
    { key: 'cancelled', label: 'Cancelled', test: (r) => r.status === 'cancelled' },
    { key: 'all', label: 'All', test: () => true },
  ];
  const chip = chips.find((c) => c.key === filter);
  const newestFirst = filter === 'delivered' || filter === 'all';
  const shown = rows
    .filter(chip.test)
    .filter((r) => !q || [r.name, r.ref, r.email, r.phone, titleOf(type, r)].join(' ').toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (fromISO(keyDate(type, a)) - fromISO(keyDate(type, b))) * (newestFirst ? -1 : 1));

  return (
    <>
      <div className="studio-top"><div><h1>{type === 'commission' ? 'Commissions' : 'Bookings'}</h1><p>{type === 'commission' ? 'Artwork requests, sorted by the date the client needs them.' : 'Photography bookings, sorted by event date.'}</p></div></div>
      <div className="toolbar"><input className="app-input" type="search" placeholder="Search name, ref, phone…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" /></div>
      <div className="chips" style={{ marginBottom: '1.1rem' }}>
        {chips.map((c) => (
          <button key={c.key} className={`chip ${c.key === filter ? 'is-active' : ''}`} onClick={() => setFilter(c.key)}>{c.label}<b>{rows.filter(c.test).length}</b></button>
        ))}
      </div>
      <div className="list">
        {shown.length ? shown.map((r) => <RequestItem key={r.id} type={type} r={r} unread={data.unread[`${type}:${r.id}`] || 0} onOpen={openRequest} />)
          : <div className="card empty"><h3>Nothing here</h3><p>{rows.length ? 'Try another filter.' : `New ${type === 'commission' ? 'commission requests' : 'bookings'} from the website appear here.`}</p></div>}
      </div>
    </>
  );
}
