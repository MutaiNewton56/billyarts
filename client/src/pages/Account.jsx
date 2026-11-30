// A client's requests: status, quote, Billy's photos and messages.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { STATUS, statusInfo } from '@billyarts/shared/statuses.js';
import { findPackage, isWedding } from '@billyarts/shared/pricing.js';
import { account } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTitle } from '../hooks/useTitle.js';
import { useReveal } from '../hooks/useReveal.js';
import Spinner from '../components/ui/Spinner.jsx';
import { prettyDate } from '../utils/dates.js';
import { money, firstName } from '../utils/format.js';
import { site } from '../config/site.js';

export default function Account() {
  useTitle('My account');
  const { user, loading, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    account
      .requests()
      .then((d) =>
        setItems(
          [...d.commissions.map((r) => ({ type: 'commission', r })), ...d.bookings.map((r) => ({ type: 'booking', r }))].sort(
            (a, b) => new Date(b.r.created_at) - new Date(a.r.created_at),
          ),
        ),
      )
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (user) load();
  }, [user, load]);
  useReveal([items]);

  if (loading) return <main className="app-page"><Spinner /></main>;
  if (!user) return <Navigate to="/login?next=/account" replace />;

  const linked = state?.linked?.length;

  return (
    <main className="app-page">
      <div className="shell" style={{ maxWidth: 920 }}>
        <div className="app-head">
          <div>
            <span className="eyebrow">My account</span>
            <h1>Hello, <em>{firstName(user.name)}</em></h1>
            <p className="muted" style={{ margin: '.6rem 0 0' }}>Signed in as {user.email}</p>
          </div>
          <button className="btn btn--sm" onClick={async () => { await logout(); navigate('/'); }}>Sign out</button>
        </div>

        {isAdmin && <div className="notice" style={{ marginBottom: '1.5rem' }}>You’re signed in as Billy. <Link to="/studio">Open the studio dashboard →</Link></div>}
        {linked > 0 && <div className="notice" style={{ marginBottom: '1.5rem' }}>✓ {linked} request{linked > 1 ? 's were' : ' was'} added to your account.</div>}
        {error && <div className="notice" style={{ marginBottom: '1.5rem' }}>{error}</div>}

        {!items ? <Spinner /> : items.length === 0 ? (
          <div className="card empty">
            <h3>No requests yet</h3>
            <p>Send a request and it will appear here. Already sent one? Add it below with its reference.</p>
            <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.25rem' }}>
              <Link className="btn btn--brass" to="/commission">Commission artwork</Link>
              <Link className="btn" to="/booking">Book photography</Link>
            </div>
          </div>
        ) : (
          items.map((it, i) => <RequestCard key={it.r.id} {...it} defaultOpen={i === 0 && it.r.status !== 'delivered'} />)
        )}

        <ClaimForm onClaimed={load} />
      </div>
    </main>
  );
}

function RequestCard({ type, r, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const steps = STATUS[type];
  const idx = steps.findIndex((s) => s.key === r.status);
  const info = statusInfo(type, r.status);
  const pkg = type === 'booking' && r.package ? findPackage(r.package) : null;
  const title = type === 'commission' ? `${r.style}, ${r.size}` : `${pkg ? `${pkg.name}${isWedding(pkg.id) ? ' wedding' : ' session'} · ` : ''}${r.event_type}${r.event_name ? ` — ${r.event_name}` : ''}`;
  const when = type === 'commission' ? `Needed by ${prettyDate(r.needed_by)}` : `${prettyDate(r.event_date)} · ${r.start_time.slice(0, 5)} · ${r.hours} hrs`;
  const balance = r.quote_amount != null && r.deposit_amount != null ? r.quote_amount - r.deposit_amount : null;

  return (
    <article className="card pad req">
      <div className="req-head">
        <div>
          <span className="tag-type">{type === 'commission' ? 'Artwork commission' : 'Photography booking'} · {r.ref}</span>
          <h3>{title}</h3>
          <div className="meta">{when}</div>
        </div>
        <span className={`pill pill--${r.status}`}>{info.client}</span>
      </div>

      {r.status !== 'cancelled' && (
        <ol className="tracker" style={{ padding: 0 }}>
          {steps.map((s, i) => <li key={s.key} className={`${i <= idx ? 'done' : ''} ${i === idx ? 'now' : ''}`}>{s.client}</li>)}
        </ol>
      )}
      {info.hint && <p className="req-hint">{info.hint}.</p>}

      {r.quote_amount != null ? (
        <div className="quote-box">
          <div><span className="k">Total</span><b>{money(r.quote_amount)}</b></div>
          {r.deposit_amount != null && <div><span className="k">Deposit</span><b>{money(r.deposit_amount)}</b></div>}
          {balance != null && <div><span className="k">Balance</span><b>{money(balance)}</b></div>}
          <div><span className="k">Payment</span><b style={{ fontSize: '1rem' }}>{r.paid_in_full ? 'Paid in full ✓' : r.deposit_paid ? 'Deposit received ✓' : 'Deposit due'}</b></div>
          {!r.deposit_paid && (
            <div style={{ flexBasis: '100%', fontSize: '.88rem', color: 'var(--bone-2)' }}>
              {site.mpesa?.number ? (
                <>Pay the deposit by M-Pesa {site.mpesa.type} <b style={{ fontFamily: 'inherit', fontSize: 'inherit', color: 'var(--brass)' }}>{site.mpesa.number}</b>{site.mpesa.type === 'Paybill' && <>, account <b style={{ fontFamily: 'inherit', fontSize: 'inherit' }}>{r.ref}</b></>}. Billy will confirm once received.</>
              ) : 'Billy will share payment details with you.'}
            </div>
          )}
        </div>
      ) : r.estimate != null && r.status !== 'cancelled' ? (
        <div className="quote-box">
          <div><span className="k">Price list</span><b>{money(r.estimate)}</b></div>
          <div style={{ flex: 1, minWidth: 200, fontSize: '.88rem', color: 'var(--bone-2)' }}>Billy will confirm your final quote.</div>
        </div>
      ) : null}

      {type === 'booking' && r.gallery_url && (
        <p style={{ margin: '1rem 0 0' }}><a className="btn btn--brass btn--sm" href={r.gallery_url} target="_blank" rel="noopener noreferrer">Open your photo gallery →</a></p>
      )}

      <button className="req-toggle" type="button" onClick={() => setOpen((o) => !o)}>{open ? 'Hide ▴' : 'Photos & messages ▾'}</button>
      {open && <RequestDetail type={type} id={r.id} />}
    </article>
  );
}

function RequestDetail({ type, id }) {
  const [data, setData] = useState(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const threadRef = useRef(null);

  const load = useCallback(() => account.request(type, id).then(setData), [type, id]);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [data]);

  if (!data) return <div className="req-body"><Spinner style={{ margin: '1rem auto' }} /></div>;
  const fromBilly = data.attachments.filter((a) => a.kind !== 'reference');
  const refs = data.attachments.filter((a) => a.kind === 'reference');

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      await account.sendMessage(type, id, text.trim());
      setText('');
      await load();
    } finally {
      setSending(false);
    }
  }

  const thumbs = (arr) => (
    <div className="thumbs">
      {arr.map((a) => (
        <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer"><img src={a.url} alt="" loading="lazy" />{a.kind === 'final' && <span className="lbl">Final</span>}</a>
      ))}
    </div>
  );

  return (
    <div className="req-body">
      {fromBilly.length > 0 ? <section><h4>From Billy</h4>{thumbs(fromBilly)}</section>
        : type === 'commission' && <section><h4>From Billy</h4><p className="muted" style={{ margin: 0, fontSize: '.92rem' }}>Progress photos will appear here as your piece comes to life.</p></section>}
      {refs.length > 0 && <section><h4>Your reference photos</h4>{thumbs(refs)}</section>}
      <section>
        <h4>Messages with Billy</h4>
        <div className="thread" ref={threadRef}>
          {data.messages.length ? data.messages.map((m) => (
            <div key={m.id} className={`msg ${m.sender === 'client' ? 'me' : 'them'}`}>
              {m.body}
              <time>{m.sender === 'billy' ? 'Billy · ' : ''}{new Date(m.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time>
            </div>
          )) : <div className="thread-empty">No messages yet. Ask Billy anything about your {type === 'commission' ? 'piece' : 'shoot'}.</div>}
        </div>
        <form className="composer" onSubmit={send}>
          <textarea className="app-textarea" rows={1} placeholder="Write a message…" maxLength={4000} value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form.requestSubmit(); } }} />
          <button className="btn btn--brass" type="submit" disabled={sending}>Send</button>
        </form>
      </section>
    </div>
  );
}

function ClaimForm({ onClaimed }) {
  const [ref, setRef] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState(null);
  async function submit(e) {
    e.preventDefault();
    setMsg(null);
    try {
      const d = await account.claim(ref, phone);
      setMsg({ ok: true, text: `✓ ${d.ref} added to your account.` });
      setRef('');
      onClaimed();
    } catch (err) {
      setMsg({ ok: false, text: Object.values(err.fields)[0] || err.message });
    }
  }
  return (
    <section className="card pad" style={{ marginTop: '2rem' }}>
      <h4 className="app-label" style={{ marginBottom: '.4rem' }}>Missing a request?</h4>
      <p className="muted" style={{ margin: '0 0 1rem', fontSize: '.9rem' }}>Sent from another phone or before you had an account? Add it with its reference and the phone number you used.</p>
      <form className="claim-form" onSubmit={submit}>
        <div><label className="app-label" htmlFor="claim-ref">Reference</label><input className="app-input" id="claim-ref" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="BR-C-7K3Q" /></div>
        <div><label className="app-label" htmlFor="claim-phone">Phone used</label><input className="app-input" id="claim-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07…" /></div>
        <button className="btn btn--sm" type="submit">Add request</button>
      </form>
      {msg && <p style={{ margin: '.75rem 0 0', fontSize: '.9rem', color: msg.ok ? 'var(--ok)' : 'var(--danger)' }}>{msg.text}</p>}
    </section>
  );
}
