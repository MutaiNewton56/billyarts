// One request: quick contact, status, quote & payment, photos, messages, private notes.
import { useCallback, useEffect, useRef, useState } from 'react';
import { STATUS, statusInfo } from '@billyarts/shared/statuses.js';
import { findPackage, isWedding, artTerms, photoDepositPct } from '@billyarts/shared/pricing.js';
import { studio } from '../../api/index.js';
import { useStudio } from './StudioLayout.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { WhatsAppIcon, PhoneIcon, MailIcon } from '../../components/ui/Icons.jsx';
import { keyDate } from './helpers.js';
import { clientWhatsApp, nudgeFor } from './whatsapp.js';
import { prettyDate, daysUntil, timeRange } from '../../utils/dates.js';
import { money, firstName } from '../../utils/format.js';
import { shrinkImage } from '../../utils/images.js';

export default function RequestDrawer({ type, id }) {
  const { reload, toast, closeDrawer } = useStudio();
  const [r, setR] = useState(null);
  const [files, setFiles] = useState([]);
  const [msgs, setMsgs] = useState([]);
  const [form, setForm] = useState(null);
  const [quoteTouched, setQuoteTouched] = useState(false);
  const [reply, setReply] = useState('');
  const [final, setFinal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmPhoto, setConfirmPhoto] = useState(null);
  const threadRef = useRef(null);

  const load = useCallback(async () => {
    const d = await studio.request(type, id);
    setR(d.request);
    setFiles(d.attachments);
    setMsgs(d.messages);
    return d.request;
  }, [type, id]);

  useEffect(() => {
    load().then((req) => {
      // Suggested quote from the price list: one tap to send
      const pct = type === 'commission' ? artTerms.depositPct : isWedding(req.package) ? photoDepositPct : null;
      const total = req.quote_amount ?? req.estimate ?? '';
      const dep = req.deposit_amount ?? (req.estimate != null && pct ? Math.round((req.estimate * pct) / 100) : '');
      setForm({ quote: total, deposit: dep, pct, suggested: req.quote_amount == null && req.estimate != null, deposit_paid: req.deposit_paid, paid_in_full: req.paid_in_full, notes: req.admin_notes || '', gallery_url: req.gallery_url || '' });
      setQuoteTouched(req.quote_amount != null);
      reload(); // opening marks client messages as read → refresh badges
    });
  }, [load, reload, type]);

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [msgs]);

  if (!r || !form) {
    return (<><div className="drawer-head"><div><span className="tag-type">Loading</span></div><button className="close" aria-label="Close" onClick={closeDrawer}>✕</button></div><div className="drawer-body"><Spinner /></div></>);
  }

  const d = daysUntil(keyDate(type, r));
  const pkg = r.package ? findPackage(r.package) : null;
  const facts = type === 'commission'
    ? [['Style', r.style], ['Size', r.size], ['Subjects', r.subjects], ['Price list', r.estimate != null ? money(r.estimate) : 'Custom (not on price list)'],
       ['Needed by', `${prettyDate(r.needed_by)} (${d < 0 ? `${-d} days ago` : `in ${d} days`})`], ['Delivery', r.delivery], ['Address', r.address],
       ['Framing', r.framing ? 'Yes, framed' : 'No'], ['Occasion', r.occasion], ['Budget', r.budget], ['Prefers', r.contact_pref]]
    : [['Package', pkg ? `${pkg.name}${isWedding(pkg.id) ? ' wedding' : ''}` : 'Custom'], ['Price list', r.estimate != null ? money(r.estimate) : null],
       ['Event', r.event_type], ['Name', r.event_name], ['Date', `${prettyDate(r.event_date)} (${d < 0 ? `${-d} days ago` : `in ${d} days`})`],
       ['Time', `${timeRange(r.start_time.slice(0, 5), r.hours)} · ${r.hours} hrs`], ['Venue', `${r.venue}, ${r.town}`], ['Guests', r.guests],
       ['Extras', r.extras?.length ? r.extras.join(', ') : 'None'], ['Organisation', r.organisation], ['Heard via', r.heard]];
  facts.push(['Phone', r.phone], ['Email', r.email], ['Received', new Date(r.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })]);

  const refs = files.filter((f) => f.kind === 'reference');
  const prog = files.filter((f) => f.kind !== 'reference');
  const nudge = nudgeFor(r.status);
  const setF = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setQuote = (k) => (e) => { setQuoteTouched(true); setF(k)(e); };

  async function patch(p, msg = 'Saved') {
    try {
      const row = await studio.update(type, id, p);
      setR(row);
      reload();
      if (msg) toast(msg);
      return row;
    } catch (e) {
      toast(e.message || 'Could not save');
      throw e;
    }
  }

  const fields = (withQuote) => ({
    ...(withQuote ? { quote_amount: form.quote === '' ? null : Number(form.quote), deposit_amount: form.deposit === '' ? null : Number(form.deposit) } : {}),
    deposit_paid: form.deposit_paid,
    paid_in_full: form.paid_in_full,
    admin_notes: form.notes || null,
    ...(type === 'booking' ? { gallery_url: form.gallery_url.trim() } : {}),
  });

  async function save() {
    const p = fields(quoteTouched); // a suggested quote is only saved once Billy sends or edits it
    if (p.quote_amount && r.status === 'new') p.status = 'quoted';
    await patch(p).catch(() => {});
  }

  async function sendQuote() {
    if (form.quote === '') return toast('Add the total first');
    const w = window.open('', '_blank'); // open now so phones don't block the popup
    try {
      const p = { ...fields(true), ...(r.status === 'new' ? { status: 'quoted' } : {}) };
      const row = await patch(p, 'Quote saved');
      setQuoteTouched(true);
      if (w) w.location = clientWhatsApp(type, row, 'quote');
    } catch {
      w?.close();
    }
  }

  async function setStatus(status) {
    if (status === r.status) return;
    const p = { status, ...(['deposit_paid', 'confirmed'].includes(status) ? { deposit_paid: true } : {}) };
    await patch(p, `Marked as “${statusInfo(type, status).label}”`).then(() => p.deposit_paid && setForm((f) => ({ ...f, deposit_paid: true }))).catch(() => {});
  }

  async function upload(e) {
    const list = [...e.target.files];
    e.target.value = '';
    if (!list.length) return;
    toast(`Uploading ${list.length} photo${list.length > 1 ? 's' : ''}…`);
    const fd = new FormData();
    fd.append('kind', final ? 'final' : 'progress');
    for (const f of list) fd.append('files', await shrinkImage(f, 2400));
    try {
      await studio.uploadPhotos(type, id, fd);
      toast('Photos added');
      await load();
    } catch (err) {
      toast(err.message || 'Upload failed');
    }
  }

  async function deletePhoto(fid) {
    if (confirmPhoto !== fid) {
      setConfirmPhoto(fid);
      return setTimeout(() => setConfirmPhoto(null), 2500);
    }
    await studio.deletePhoto(fid);
    toast('Photo removed');
    load();
  }

  async function sendReply(e) {
    e.preventDefault();
    if (!reply.trim()) return;
    try {
      await studio.sendMessage(type, id, reply.trim());
      setReply('');
      setMsgs((await studio.request(type, id)).messages);
    } catch {
      toast('Message not sent');
    }
  }

  async function remove() {
    if (!confirmDelete) return setConfirmDelete(true);
    await studio.remove(type, id);
    toast('Request deleted');
    closeDrawer();
    reload();
  }

  return (
    <>
      <div className="drawer-head">
        <div><span className="tag-type">{type === 'commission' ? 'Commission' : 'Booking'} · {r.ref}</span><h2>{r.name}</h2></div>
        <button className="close" aria-label="Close" onClick={closeDrawer}>✕</button>
      </div>
      <div className="drawer-body">
        <div className="quick">
          <a href={clientWhatsApp(type, r)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon />WhatsApp</a>
          <a href={`tel:${r.phone}`}><PhoneIcon />Call</a>
          <a href={`mailto:${r.email}?subject=${encodeURIComponent(`Your billyarts request ${r.ref}`)}`}><MailIcon />Email</a>
        </div>

        <section className="sec">
          <h3>Status <span style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 500 }}>· tap to update</span></h3>
          <div className="steps">
            {[...STATUS[type], { key: 'cancelled', label: 'Cancelled' }].map((s) => (
              <button key={s.key} className={`${s.key === 'cancelled' ? 'cancel' : ''} ${r.status === s.key ? 'is-active' : ''}`} onClick={() => setStatus(s.key)}>{s.label}</button>
            ))}
          </div>
          {nudge && (nudge !== 'quote' || r.quote_amount != null) && (
            <div style={{ marginTop: '.75rem' }}><a className="link-arrow" href={clientWhatsApp(type, r, nudge)} target="_blank" rel="noopener noreferrer">Let {firstName(r.name)} know on WhatsApp →</a></div>
          )}
        </section>

        <section className="sec">
          <h3>Quote &amp; payment</h3>
          <div className="row">
            <div><label className="app-label" htmlFor="q-total">Total (KSh)</label><input className="app-input" id="q-total" type="number" min="0" step="100" inputMode="numeric" value={form.quote} onChange={setQuote('quote')} placeholder="e.g. 25000" /></div>
            <div><label className="app-label" htmlFor="q-dep">Deposit (KSh)</label><input className="app-input" id="q-dep" type="number" min="0" step="100" inputMode="numeric" value={form.deposit} onChange={setQuote('deposit')} placeholder="e.g. 12500" /></div>
          </div>
          {form.suggested && !quoteTouched && <p className="muted" style={{ fontSize: '.82rem', margin: '.6rem 0 0' }}>Pre-filled from your price list{form.pct && form.deposit !== '' ? ` with a ${form.pct}% deposit` : ''}. Change it if needed.</p>}
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginTop: '.9rem' }}>
            <label className="check"><input type="checkbox" checked={form.deposit_paid} onChange={setF('deposit_paid')} /> Deposit received</label>
            <label className="check"><input type="checkbox" checked={form.paid_in_full} onChange={setF('paid_in_full')} /> Paid in full</label>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <button className="btn btn--sm btn--brass" onClick={sendQuote}><WhatsAppIcon width="16" height="16" /> Save &amp; send quote on WhatsApp</button>
          </div>
        </section>

        {type === 'booking' && (
          <section className="sec">
            <h3>Client gallery link</h3>
            <input className="app-input" type="url" placeholder="https://… (Pixieset, Google Drive, etc.)" value={form.gallery_url} onChange={setF('gallery_url')} />
            <p className="muted" style={{ fontSize: '.82rem', margin: '.5rem 0 0' }}>The client sees this in their account.</p>
          </section>
        )}

        <section className="sec">
          <h3>{type === 'commission' ? 'The brief' : 'Notes from client'}</h3>
          <div className="brief">{(type === 'commission' ? r.description : r.notes) || 'No notes.'}</div>
        </section>

        <section className="sec">
          <h3>Details</h3>
          <dl className="facts-list">{facts.filter(([, v]) => v !== null && v !== undefined && v !== '').map(([k, v]) => <FactRow key={k} k={k} v={v} />)}</dl>
        </section>

        {refs.length > 0 && (
          <section className="sec"><h3>Reference photos · {refs.length}</h3>
            <div className="thumbs">{refs.map((f) => <a key={f.id} href={f.url} target="_blank" rel="noopener noreferrer"><img src={f.url} alt="" loading="lazy" /></a>)}</div>
          </section>
        )}

        <section className="sec">
          <h3>{type === 'commission' ? 'Progress photos' : 'Photos'} for the client · {prog.length}</h3>
          <div className="thumbs">
            {prog.map((f) => (
              <figure key={f.id}>
                <a href={f.url} target="_blank" rel="noopener noreferrer"><img src={f.url} alt="" loading="lazy" /></a>
                {f.kind === 'final' && <span className="lbl">Final</span>}
                <button className="x" aria-label="Delete photo" style={confirmPhoto === f.id ? { background: 'var(--danger)' } : undefined} onClick={() => deletePhoto(f.id)}>{confirmPhoto === f.id ? '?' : '✕'}</button>
              </figure>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '.9rem' }}>
            <label className="btn btn--sm upload-btn"><input type="file" accept="image/*" multiple hidden onChange={upload} />+ Add photos</label>
            <label className="check"><input type="checkbox" checked={final} onChange={(e) => setFinal(e.target.checked)} /> Mark as final</label>
          </div>
          <p className="muted" style={{ fontSize: '.82rem', margin: '.5rem 0 0' }}>The client sees these in their account. Big phone photos are resized automatically.</p>
        </section>

        <section className="sec">
          <h3>Messages with {firstName(r.name)}</h3>
          <div className="thread" ref={threadRef}>
            {msgs.length ? msgs.map((m) => (
              <div key={m.id} className={`msg ${m.sender === 'billy' ? 'me' : 'them'}`}>{m.body}<time>{new Date(m.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time></div>
            )) : <div className="thread-empty">No messages yet.</div>}
          </div>
          <form className="composer" onSubmit={sendReply}>
            <textarea className="app-textarea" rows={1} placeholder="Reply… (client sees it in their account)" maxLength={4000} value={reply} onChange={(e) => setReply(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form.requestSubmit(); } }} />
            <button className="btn btn--brass" type="submit">Send</button>
          </form>
        </section>

        <section className="sec">
          <h3>Private notes · only you see these</h3>
          <textarea className="app-textarea" placeholder="Paper used, pricing notes, reminders…" value={form.notes} onChange={setF('notes')} />
        </section>

        <section className="sec" style={{ borderTop: '1px solid var(--line)', paddingTop: '1.25rem' }}>
          <button className="btn btn--sm" style={{ borderColor: 'rgba(224,129,107,.4)', color: 'var(--danger)' }} onClick={remove}>
            {confirmDelete ? 'Tap again to delete for good' : 'Delete request'}
          </button>
        </section>
      </div>
      <div className="drawer-foot"><button className="btn btn--brass" onClick={save}>Save changes</button></div>
    </>
  );
}

function FactRow({ k, v }) {
  return (<><dt>{k}</dt><dd>{String(v)}</dd></>);
}
