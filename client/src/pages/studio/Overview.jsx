// "Today": what needs Billy's attention.
import { useNavigate } from 'react-router-dom';
import { useStudio } from './StudioLayout.jsx';
import RequestItem from './RequestItem.jsx';
import { allRequests, isOpen, keyDate } from './helpers.js';
import { daysUntil, fromISO } from '../../utils/dates.js';

export default function Overview() {
  const { data, openRequest } = useStudio();
  const navigate = useNavigate();
  const all = allRequests(data);
  const unread = (t, r) => data.unread[`${t}:${r.id}`] || 0;
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  const needReply = all.filter(([t, r]) => r.status === 'new' || unread(t, r)).sort((a, b) => new Date(a[1].created_at) - new Date(b[1].created_at));
  const awaiting = all.filter(([, r]) => r.status === 'quoted');
  const drawing = data.commissions.filter((r) => ['deposit_paid', 'in_progress'].includes(r.status));
  const shoots = data.bookings.filter((r) => ['confirmed', 'quoted'].includes(r.status) && daysUntil(r.event_date) >= 0 && daysUntil(r.event_date) <= 30);
  const soon = all.filter(([t, r]) => isOpen(r) && r.status !== 'new' && daysUntil(keyDate(t, r)) <= 14).sort((a, b) => fromISO(keyDate(...a)) - fromISO(keyDate(...b)));

  const list = (rows, emptyTitle, emptyText) =>
    rows.length ? rows.map(([t, r]) => <RequestItem key={r.id} type={t} r={r} unread={unread(t, r)} onOpen={openRequest} />)
      : <div className="card empty" style={{ padding: '2rem 1rem' }}><h3>{emptyTitle}</h3><p>{emptyText}</p></div>;

  return (
    <>
      <div className="studio-top"><div><h1>{greet}, Billy</h1><p>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div></div>
      <div className="stats">
        <button className={`stat ${needReply.length ? 'hot' : ''}`} onClick={() => navigate('/studio/commissions')}><div className="n">{needReply.length}</div><div className="l">Need your reply</div></button>
        <button className="stat" onClick={() => navigate('/studio/commissions')}><div className="n">{awaiting.length}</div><div className="l">Waiting on deposit</div></button>
        <button className="stat" onClick={() => navigate('/studio/commissions')}><div className="n">{drawing.length}</div><div className="l">Pieces in progress</div></button>
        <button className="stat" onClick={() => navigate('/studio/calendar')}><div className="n">{shoots.length}</div><div className="l">Shoots in next 30 days</div></button>
      </div>
      <div className="panels">
        <section className="panel"><h2>Needs your reply <span>{needReply.length}</span></h2><div className="list">{list(needReply, 'All caught up', 'New requests and messages land here.')}</div></section>
        <section className="panel"><h2>Coming up · 14 days <span>{soon.length}</span></h2><div className="list">{list(soon, 'Nothing due', 'Deadlines and shoots for the next two weeks show here.')}</div></section>
      </div>
    </>
  );
}
