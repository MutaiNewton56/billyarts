import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { eventTypes, coverage, guestCounts, heardFrom } from '@billyarts/shared/form-options.js';
import { weddingPackages, sessionPackages, findPackage, isWedding, photoExtras, photoDepositPct } from '@billyarts/shared/pricing.js';
import { site as siteApi } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useDraft } from '../hooks/useDraft.js';
import { useTitle } from '../hooks/useTitle.js';
import Calendar from '../components/ui/Calendar.jsx';
import Choices from '../components/ui/Choices.jsx';
import Toggle from '../components/ui/Toggle.jsx';
import SuccessDialog from '../components/ui/SuccessDialog.jsx';
import FormGroup, { Fieldset, Input, Select } from '../components/ui/FormGroup.jsx';
import { addDays, today, prettyDate, fromISO, daysUntil, timeRange } from '../utils/dates.js';
import { money, billyWhatsApp, firstName } from '../utils/format.js';
import { addClaimToken } from '../utils/storage.js';
import { site } from '../config/site.js';
import { focus } from '../config/image-focus.js';

const EMPTY = {
  package: '', event_type: '', event_name: '', date: '', start_time: '10:00', hours: '', guests: '', venue: '', town: '',
  extras: [], notes: '', name: '', organisation: '', email: '', phone: '', heard: '',
};

const pkgCard = (p) => (
  <>
    <span className="t">{p.name}</span>
    <span className="s">{p.subtitle ? `${p.subtitle.split('·').slice(0, 2).join('·')}…` : p.items[0]}</span>
    <span className="pr">{money(p.price)}</span>
  </>
);

export default function Booking() {
  useTitle('Book Event Photography');
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [f, set, clearDraft, setAll] = useDraft('billy-booking-draft', EMPTY);
  const [unavailable, setUnavailable] = useState([]);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    siteApi.unavailableDates().then(setUnavailable).catch(() => {});
  }, []);

  // A previously chosen date that has since been taken
  useEffect(() => {
    if (f.date && (unavailable.includes(f.date) || fromISO(f.date) <= today())) set('date', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unavailable]);

  useEffect(() => {
    if (user) setAll((v) => ({ ...v, name: v.name || user.name, email: v.email || user.email, phone: v.phone || user.phone || '' }));
  }, [user, setAll]);

  // Choosing a package fills in the event type and coverage
  const choosePackage = (id) => {
    const p = findPackage(id);
    setAll((v) => ({ ...v, package: id, ...(p ? { event_type: p.event, hours: String(p.hours) } : {}) }));
    setErrors((x) => ({ ...x, event_type: undefined, hours: undefined }));
  };
  useEffect(() => {
    const id = params.get('package');
    if (id && findPackage(id)) choosePackage(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const field = (name) => (e) => {
    set(name, e.target.value);
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };
  const pick = (name) => (v) => {
    set(name, v);
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };

  const pkg = findPackage(f.package);
  const addOn = (x) => photoExtras.find((p) => p.value === x)?.price || 0;
  const total = (pkg?.price || 0) + f.extras.reduce((t, x) => t + addOn(x), 0);
  const range = timeRange(f.start_time, f.hours);
  const required = [f.event_type, f.date, f.start_time, f.hours, f.guests, f.venue.trim(), f.town.trim(), f.name.trim(), f.phone.trim(), f.email.trim()];
  const progress = (required.filter(Boolean).length / required.length) * 100;

  function validate() {
    const e = {};
    if (!f.event_type) e.event_type = 'Choose the type of event.';
    if (!f.date) e.date = 'Choose your event date.';
    if (!f.start_time) e.start_time = 'Add a start time.';
    if (!f.hours) e.hours = 'Choose how long you need Billy.';
    if (!f.guests) e.guests = 'Roughly how many guests?';
    if (f.venue.trim().length < 2) e.venue = 'Add the venue.';
    if (f.town.trim().length < 2) e.town = 'Add the area or town.';
    if (f.name.trim().length < 2) e.name = 'Add your name.';
    if (!/^[0-9+() -]{7,20}$/.test(f.phone.trim())) e.phone = 'Add a phone number Billy can reach.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Add a valid email.';
    return e;
  }
  const focusFirst = (e) => document.getElementById(`g-${Object.keys(e)[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const briefText = (ref) =>
    [
      `Hi Billy, I'd like to book you for an event.${ref ? ` (Ref ${ref})` : ''}`, '',
      pkg ? `• Package: ${pkg.name} (${money(pkg.price)})` : null,
      `• Event: ${f.event_type}${f.event_name ? ` — ${f.event_name}` : ''}`, `• Date: ${prettyDate(f.date)}`,
      `• Time: ${range} (${f.hours} hrs)`, `• Venue: ${f.venue}, ${f.town}`, `• Guests: ${f.guests}`,
      f.extras.length ? `• Extras: ${f.extras.join(', ')}` : null, pkg ? `• Price list total: ${money(total)}` : null,
      f.notes ? `\n${f.notes}` : null, '', `${f.name}${f.organisation ? ` (${f.organisation})` : ''} · ${f.phone} · ${f.email}`,
    ].filter((l) => l !== null).join('\n');

  async function submit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirst(errs);
    setSending(true);
    try {
      const { date, ...rest } = f;
      const res = await siteApi.submitBooking({ ...rest, event_date: date, hours: Number(f.hours) });
      if (res.claimToken) addClaimToken(res.claimToken);
      setResult({ ok: true, ...res, brief: briefText(res.ref), name: f.name, email: f.email, date: f.date });
      clearDraft();
    } catch (err) {
      if (err.status === 400 && Object.keys(err.fields).length) {
        const mapped = { ...err.fields, ...(err.fields.event_date ? { date: err.fields.event_date } : {}) };
        setErrors(mapped);
        focusFirst(mapped);
      } else setResult({ ok: false, brief: briefText(null) });
    } finally {
      setSending(false);
    }
  }

  const away = f.date ? daysUntil(f.date) : null;

  return (
    <main>
      <section className="page-hero">
        <div className="shell">
          <div>
            <span className="eyebrow reveal">Book a photographer</span>
            <h1 className="display">
              <span className="line"><span style={{ '--d': '.1s' }}>Your event,</span></span>
              <span className="line"><span style={{ '--d': '.2s' }}><em>beautifully</em> kept.</span></span>
            </h1>
            <p className="lead reveal" style={{ '--d': '.3s' }}>Weddings, ceremonies, launches and portraits. Pick your date, tell Billy about the day, and he’ll confirm availability and send a quote.</p>
            <div className="assure reveal" style={{ '--d': '.4s' }}><span>Nairobi &amp; across Kenya</span><span>Edited private gallery</span><span>Reply within 24h</span></div>
          </div>
          <figure className="thumb reveal-img" style={{ '--d': '.3s' }}><img src="/images/photo-street-bw-sm.jpg" style={focus('photo-street-bw')} alt="Black and white photograph of a man in a suit at an outdoor gathering" /></figure>
        </div>
      </section>

      <div className="shell">
        <form className="form-wrap" noValidate onSubmit={submit}>
          <div>
            <Fieldset n="01" title="The occasion" sub="What are we photographing?">
              <FormGroup label="Package" optional={<>optional · <Link to="/pricing#weddings" style={{ color: 'var(--brass)' }}>compare packages</Link></>}>
                <p className="hint" style={{ margin: '-.4rem 0 .9rem' }}>Weddings</p>
                <Choices name="package" items={weddingPackages.map((p) => ({ ...p, value: p.id }))} value={f.package} onChange={choosePackage} render={pkgCard} />
                <p className="hint" style={{ margin: '1.1rem 0 .9rem' }}>Outdoor photo sessions</p>
                <Choices name="package" small items={sessionPackages.map((p) => ({ ...p, value: p.id }))} value={f.package} onChange={choosePackage} render={pkgCard} />
                <label className="choice" style={{ display: 'block', marginTop: '.75rem' }}>
                  <input type="radio" name="package" checked={!f.package} onChange={() => set('package', '')} />
                  <span className="card" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="t">Something else: I’ll describe it</span><span className="s">Custom quote</span>
                  </span>
                </label>
              </FormGroup>
              <FormGroup label="Type of event" error={errors.event_type} id="g-event_type">
                <Choices name="event_type" small items={eventTypes} value={f.event_type} onChange={pick('event_type')}
                  render={(e) => (<><span className="ico">{e.icon}</span><span className="t">{e.label}</span></>)} />
              </FormGroup>
              <FormGroup label="Event name" optional htmlFor="event_name">
                <Input id="event_name" value={f.event_name} onChange={field('event_name')} placeholder="e.g. Wanjiru & Kiprop’s wedding, Q4 product launch" />
              </FormGroup>
            </Fieldset>

            <Fieldset n="02" title="When & where" sub="Dates marked unavailable are already booked.">
              <FormGroup label="Event date" error={errors.date} id="g-date">
                <Calendar value={f.date} onChange={pick('date')} minDate={addDays(today(), 1)} booked={unavailable}
                  legend={<span><i style={{ background: 'var(--danger)' }} />Already booked</span>} />
              </FormGroup>
              <div className="grid-2">
                <FormGroup label="Photography starts at" htmlFor="start_time" error={errors.start_time} id="g-start_time">
                  <Input id="start_time" type="time" step="900" value={f.start_time} onChange={field('start_time')} />
                </FormGroup>
                <FormGroup label="Expected guests" htmlFor="guests" error={errors.guests} id="g-guests">
                  <Select id="guests" options={guestCounts} placeholder="Choose a range" value={f.guests} onChange={field('guests')} />
                </FormGroup>
              </div>
              <FormGroup label="Coverage" error={errors.hours} id="g-hours">
                <Choices name="hours" small items={coverage.map((c) => ({ ...c, value: String(c.value) }))} value={String(f.hours)} onChange={pick('hours')} />
              </FormGroup>
              <div className="grid-2">
                <FormGroup label="Venue" htmlFor="venue" error={errors.venue} id="g-venue">
                  <Input id="venue" value={f.venue} onChange={field('venue')} placeholder="Venue name" />
                </FormGroup>
                <FormGroup label="Area / town" htmlFor="town" error={errors.town} id="g-town">
                  <Input id="town" value={f.town} onChange={field('town')} placeholder="e.g. Karen, Nairobi" />
                </FormGroup>
              </div>
            </Fieldset>

            <Fieldset n="03" title="What you’d like" sub="Every booking includes professionally edited photos. Add anything extra.">
              <FormGroup>
                <div className="toggles">
                  {photoExtras.map((x) => (
                    <Toggle key={x.value} name="extras" checked={f.extras.includes(x.value)} sub={x.sub}
                      title={<>{x.value} <span style={{ color: 'var(--brass)' }}>+ {money(x.price)}</span></>}
                      onChange={(on) => set('extras', on ? [...f.extras, x.value] : f.extras.filter((y) => y !== x.value))} />
                  ))}
                </div>
              </FormGroup>
              <FormGroup label="Anything Billy should know?" optional htmlFor="notes">
                <textarea className="textarea" id="notes" rows={5} maxLength={2000} value={f.notes} onChange={field('notes')} placeholder="Schedule highlights, must-have shots, dress code, family members to capture…" />
              </FormGroup>
            </Fieldset>

            <Fieldset n="04" title="Your details" sub="Who should Billy confirm with?">
              <div className="grid-2">
                <FormGroup label="Full name" htmlFor="name" error={errors.name} id="g-name"><Input id="name" value={f.name} onChange={field('name')} autoComplete="name" placeholder="Your name" /></FormGroup>
                <FormGroup label="Organisation" optional htmlFor="organisation"><Input id="organisation" value={f.organisation} onChange={field('organisation')} autoComplete="organization" placeholder="Company or group" /></FormGroup>
                <FormGroup label="Phone / WhatsApp" htmlFor="phone" error={errors.phone} id="g-phone"><Input id="phone" type="tel" value={f.phone} onChange={field('phone')} autoComplete="tel" placeholder="+254 7…" /></FormGroup>
                <FormGroup label="Email" htmlFor="email" error={errors.email} id="g-email"><Input id="email" type="email" value={f.email} onChange={field('email')} autoComplete="email" placeholder="you@example.com" /></FormGroup>
                <FormGroup label="How did you hear about Billy?" optional htmlFor="heard"><Select id="heard" options={heardFrom} placeholder="Choose one" value={f.heard} onChange={field('heard')} /></FormGroup>
              </div>
            </Fieldset>
          </div>

          <aside className="summary" aria-live="polite">
            <div className="summary-top">
              <span className="eyebrow eyebrow--plain">Your booking</span>
              <h3>{f.date ? fromISO(f.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Pick a date'}</h3>
            </div>
            <dl>
              {[
                ['Package', pkg ? `${pkg.name}${isWedding(pkg.id) ? ' wedding' : ''}` : 'Custom'], ['Event', f.event_type],
                ['Date', f.date ? prettyDate(f.date) : ''], ['Time', range], ['Coverage', f.hours ? `${f.hours} hours` : ''],
                ['Guests', f.guests], ['Venue', [f.venue, f.town].filter(Boolean).join(', ')], ['Extras', f.extras.join(', ')],
              ].map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? '' : 'empty'}>{v || '—'}</dd></div>)}
            </dl>
            {pkg ? (
              <div className="sum-price">
                <span className="k">Price from the price list</span>
                <b>{money(total)}</b>
                {f.extras.length > 0 && [[pkg.name, pkg.price], ...f.extras.map((x) => [x, addOn(x)])].map(([k, v]) => (
                  <span className="line" key={k}><span>{k}</span><span>{money(v)}</span></span>
                ))}
                {isWedding(pkg.id) && <span className="dep">{photoDepositPct}% to book the date: {money(Math.round((total * photoDepositPct) / 100))}</span>}
              </div>
            ) : f.extras.length > 0 ? (
              <div className="sum-price"><span className="k">Price</span><b style={{ fontSize: '1.25rem' }}>Custom quote</b><small>Add-ons: {money(total)}. Billy will quote the coverage.</small></div>
            ) : null}
            {away !== null && (
              <div className={`summary-note ${away <= 7 ? 'is-warn' : ''}`}>
                {away <= 7 ? `That’s only ${away} day${away === 1 ? '' : 's'} away. For short notice, a quick WhatsApp to Billy after sending helps.` : 'This date looks open. Billy will confirm availability personally.'}
              </div>
            )}
            <div className="progress" style={{ marginTop: '1.25rem' }}><i style={{ width: `${progress}%` }} /></div>
            <div className="summary-foot">
              <button className="btn btn--brass" type="submit" disabled={sending}>{sending ? 'Sending…' : <>Request this date <span className="arrow">→</span></>}</button>
              <p>Your date is held once Billy confirms and a deposit is received.</p>
            </div>
          </aside>
        </form>
      </div>

      {result && <BookingResult result={result} user={user} />}
    </main>
  );
}

function BookingResult({ result, user }) {
  const wa = billyWhatsApp(result.brief);
  if (!result.ok) {
    return (
      <SuccessDialog title={<>One last <em>step.</em></>} actions={<><a className="btn btn--brass" href={wa} target="_blank" rel="noopener noreferrer">Send on WhatsApp <span className="arrow">→</span></a><Link className="btn" to="/">Back to the gallery</Link></>}>
        <p>We couldn’t reach the server just now, but your booking request is ready. Send it to Billy on WhatsApp, or email <a href={`mailto:${site.email}?subject=Booking&body=${encodeURIComponent(result.brief)}`} style={{ color: 'var(--brass)' }}>{site.email}</a>.</p>
      </SuccessDialog>
    );
  }
  return (
    <SuccessDialog
      title={<>Date <em>requested.</em></>}
      reference={result.ref}
      actions={
        <>
          {user ? <Link className="btn btn--brass" to="/account">Track it in my account <span className="arrow">→</span></Link>
            : <Link className="btn btn--brass" to={`/login?mode=register&email=${encodeURIComponent(result.email)}&name=${encodeURIComponent(result.name)}`}>Create an account to track it <span className="arrow">→</span></Link>}
          <a className="btn" href={wa} target="_blank" rel="noopener noreferrer">Also message Billy on WhatsApp</a>
        </>
      }
    >
      <p>Thank you, {firstName(result.name)}. Billy will confirm {prettyDate(result.date)} and send a quote within 24 hours.</p>
      {!user && <p>Create an account to see the quote, pay details and message Billy. This booking is added automatically.</p>}
    </SuccessDialog>
  );
}
