// Slide-over for one calendar day: what's on, and block/unblock it.
import { useEffect, useState } from 'react';
import { studio } from '../../api/index.js';
import { useStudio } from './StudioLayout.jsx';
import RequestItem from './RequestItem.jsx';
import { eventsOn } from './StudioCalendar.jsx';
import { prettyDate } from '../../utils/dates.js';

export default function DaySheet({ iso, onChange }) {
  const { data, toast, closeDrawer, openRequest } = useStudio();
  const [blocked, setBlocked] = useState(undefined);
  const [note, setNote] = useState('');
  useEffect(() => {
    studio.blockedDays().then((list) => setBlocked(list.find((b) => b.day === iso) || null));
  }, [iso]);
  const events = eventsOn(data, iso);

  async function block() {
    await studio.blockDay(iso, note.trim() || null);
    toast('Day blocked');
    onChange?.();
    closeDrawer();
  }
  async function unblock() {
    await studio.unblockDay(iso);
    toast('Day is available again');
    onChange?.();
    closeDrawer();
  }

  return (
    <>
      <div className="drawer-head"><div><span className="tag-type">Day</span><h2>{prettyDate(iso)}</h2></div><button className="close" aria-label="Close" onClick={closeDrawer}>✕</button></div>
      <div className="drawer-body">
        <section className="sec"><h3>On this day</h3>
          <div className="list">{events.length ? events.map((e) => <RequestItem key={e.r.id} type={e.type} r={e.r} onOpen={openRequest} />) : <p className="muted" style={{ margin: 0 }}>Nothing scheduled.</p>}</div>
        </section>
        <section className="sec"><h3>Availability</h3>
          {blocked === undefined ? null : blocked ? (
            <>
              <p style={{ margin: '0 0 1rem' }}>Blocked{blocked.note && <>: <b>{blocked.note}</b></>}. Clients can’t book this day.</p>
              <button className="btn btn--brass" onClick={unblock}>Make available again</button>
            </>
          ) : (
            <>
              <p className="muted" style={{ margin: '0 0 .9rem' }}>Block this day so clients can’t choose it on the booking page.</p>
              <input className="app-input" placeholder="Reason (only you see it), e.g. Family wedding" value={note} onChange={(e) => setNote(e.target.value)} />
              <button className="btn btn--brass" style={{ marginTop: '.75rem' }} onClick={block}>Block this day</button>
            </>
          )}
        </section>
      </div>
    </>
  );
}
