import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { artStyles, artSizes, extraDaysPerSubject, framingExtraDays, occasions, deliveryMethods, budgets } from '@billyarts/shared/form-options.js';
import { artPrice, artFrom, artTerms } from '@billyarts/shared/pricing.js';
import { site as siteApi } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useDraft } from '../hooks/useDraft.js';
import { useTitle } from '../hooks/useTitle.js';
import Calendar from '../components/ui/Calendar.jsx';
import Choices from '../components/ui/Choices.jsx';
import Stepper from '../components/ui/Stepper.jsx';
import Toggle from '../components/ui/Toggle.jsx';
import SuccessDialog from '../components/ui/SuccessDialog.jsx';
import FormGroup, { Fieldset, Input, Select } from '../components/ui/FormGroup.jsx';
import { addDays, today, prettyDate, fromISO } from '../utils/dates.js';
import { money, billyWhatsApp, firstName, capitalise } from '../utils/format.js';
import { shrinkImage } from '../utils/images.js';
import { addClaimToken } from '../utils/storage.js';
import { site } from '../config/site.js';
import { focus } from '../config/image-focus.js';

const EMPTY = {
  style: '', size: '', subjects: 1, description: '', occasion: '', needed_by: '', delivery: '', address: '',
  framing: false, budget: '', name: '', email: '', phone: '', contact_pref: 'WhatsApp',
};
const MAX_FILES = 6;
const maxH = Math.max(...artSizes.map((s) => s.h));

export default function Commission() {
  useTitle('Commission an Artwork');
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [f, set, clearDraft, setAll] = useDraft('billy-commission-draft', EMPTY);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const formRef = useRef(null);

  // From the Pricing page: /commission?size=A3&subjects=2
  useEffect(() => {
    const size = params.get('size');
    if (size && artSizes.some((s) => s.value === size)) setAll((v) => ({ ...v, size, subjects: Number(params.get('subjects')) || v.subjects }));
  }, [params, setAll]);

  // Signed-in clients don't retype their details
  useEffect(() => {
    if (user) setAll((v) => ({ ...v, name: v.name || user.name, email: v.email || user.email, phone: v.phone || user.phone || '' }));
  }, [user, setAll]);

  const field = (name) => (e) => {
    set(name, e.target.value);
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };
  const pick = (name) => (v) => {
    set(name, v);
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };

  const size = artSizes.find((s) => s.value === f.size);
  const delivery = deliveryMethods.find((d) => d.value === f.delivery);
  const days = size ? size.days + (f.subjects - 1) * extraDaysPerSubject + (f.framing ? framingExtraDays : 0) + (delivery?.days || 0) : null;
  const earliest = days ? addDays(today(), days) : null;
  const estimate = f.size ? artPrice(f.size, f.subjects) : null;
  const rush = f.needed_by && earliest && fromISO(f.needed_by) < earliest;

  const required = [f.style, f.size, f.description.trim().length >= 20, f.needed_by, f.delivery, f.name.trim(), f.phone.trim(), f.email.trim()];
  const progress = (required.filter(Boolean).length / required.length) * 100;

  function validate() {
    const e = {};
    if (!f.style) e.style = 'Choose a style.';
    if (!f.size) e.size = 'Choose a size.';
    if (f.description.trim().length < 20) e.description = 'Please describe the piece in at least 20 characters.';
    if (!f.needed_by) e.needed_by = 'Choose the date you need it by.';
    if (!f.delivery) e.delivery = 'Choose how you’d like to receive it.';
    if (delivery?.needsAddress && f.address.trim().length < 5) e.address = 'Add a delivery address.';
    if (f.name.trim().length < 2) e.name = 'Add your name.';
    if (!/^[0-9+() -]{7,20}$/.test(f.phone.trim())) e.phone = 'Add a phone number Billy can reach.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Add a valid email.';
    return e;
  }

  function focusFirstError(e) {
    const first = Object.keys(e)[0];
    document.getElementById(`g-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function addFiles(list) {
    const picked = [...list].filter((x) => x.type.startsWith('image/')); // copy now: the input is cleared right after
    setFiles((cur) => [...cur, ...picked].slice(0, MAX_FILES));
  }

  const briefText = (ref) =>
    [
      `Hi Billy, I'd like to commission an artwork.${ref ? ` (Ref ${ref})` : ''}`, '',
      `• Style: ${f.style}`, `• Size: ${f.size}, ${f.subjects} subject(s)`, `• Needed by: ${prettyDate(f.needed_by)}`,
      `• Delivery: ${f.delivery}${f.address ? ` — ${f.address}` : ''}`, `• Framing: ${f.framing ? 'Yes' : 'No'}`,
      estimate ? `• Price list: ${money(estimate)}` : null, f.occasion ? `• Occasion: ${f.occasion}` : null, '',
      f.description, '', `${f.name} · ${f.phone} · ${f.email}`,
    ].filter((l) => l !== null).join('\n');

  async function submit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirstError(errs);

    setSending(true);
    try {
      const fd = new FormData();
      for (const [k, v] of Object.entries(f)) fd.append(k, typeof v === 'boolean' ? String(v) : v);
      for (const file of files) fd.append('references', await shrinkImage(file, 2400));
      const res = await siteApi.submitCommission(fd);
      if (res.claimToken) addClaimToken(res.claimToken);
      setResult({ ok: true, ...res, brief: briefText(res.ref), name: f.name, email: f.email });
      clearDraft();
      setFiles([]);
    } catch (err) {
      if (err.status === 400 && Object.keys(err.fields).length) {
        setErrors(err.fields);
        focusFirstError(err.fields);
      } else {
        // Server unreachable: hand the brief over on WhatsApp so nothing is lost.
        setResult({ ok: false, brief: briefText(null) });
      }
    } finally {
      setSending(false);
    }
  }

  const previews = useMemo(() => files.map((x) => ({ file: x, url: URL.createObjectURL(x) })), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  return (
    <main>
      <section className="page-hero">
        <div className="shell">
          <div>
            <span className="eyebrow reveal">Commission an artwork</span>
            <h1 className="display">
              <span className="line"><span style={{ '--d': '.1s' }}>Tell me what</span></span>
              <span className="line"><span style={{ '--d': '.2s' }}>to <em>draw.</em></span></span>
            </h1>
            <p className="lead reveal" style={{ '--d': '.3s' }}>A person you love, a pet, a moment worth keeping. Describe it below and Billy will reply within 24 hours with a quote and a timeline.</p>
            <div className="assure reveal" style={{ '--d': '.4s' }}><span>Hand-drawn</span><span>Progress photos</span><span>From KSh 5,000</span></div>
          </div>
          <figure className="thumb reveal-img" style={{ '--d': '.3s' }}><img src="/images/art-elephant-sm.jpg" alt="Graphite drawing of an elephant" style={focus('art-elephant')} /></figure>
        </div>
      </section>

      <div className="shell">
        <form className="form-wrap" noValidate onSubmit={submit} ref={formRef}>
          <div>
            <Fieldset n="01" title="The piece" sub="Choose a style and size. Not sure? Pick the closest; Billy will advise.">
              <FormGroup label="Style" error={errors.style} id="g-style">
                <Choices
                  name="style" items={artStyles} value={f.style} onChange={pick('style')}
                  render={(s) => (<><span className="thumb"><img src={`/images/${s.image}-sm.jpg`} alt="" loading="lazy" style={focus(s.image)} /></span><span className="t">{s.label}</span><span className="s">{s.sub}</span></>)}
                />
              </FormGroup>
              <FormGroup label="Paper size" error={errors.size} id="g-size">
                <Choices
                  name="size" small items={artSizes} value={f.size} onChange={pick('size')}
                  render={(s) => (
                    <>
                      <span className="size-vis"><i style={{ width: `${((s.w * 52) / maxH).toFixed(1)}px`, height: `${((s.h * 52) / maxH).toFixed(1)}px` }} /></span>
                      <span className="t">{s.label}</span><span className="s">{s.sub}</span>
                      {artFrom(s.value) && <span className="s price">from {money(artFrom(s.value))}</span>}
                    </>
                  )}
                />
              </FormGroup>
              <FormGroup label="How many people or animals in the piece?">
                <Stepper value={f.subjects} min={1} max={8} onChange={(v) => set('subjects', v)} label="Number of subjects" />
              </FormGroup>
            </Fieldset>

            <Fieldset n="02" title="Your vision" sub="The more you share, the closer the piece will feel.">
              <FormGroup label="Describe what you’d like drawn" htmlFor="description" error={errors.description} id="g-description">
                <div className="field">
                  <textarea className="textarea" id="description" rows={6} maxLength={2000} value={f.description} onChange={field('description')}
                    placeholder="e.g. My grandmother laughing, from the photo at her 80th birthday. I’d love her headscarf in detail, with a soft, plain background…" />
                  <span className="char-count">{f.description.length} / 2000</span>
                </div>
              </FormGroup>
              <FormGroup label="Reference photos" optional={`optional, up to ${MAX_FILES}`}>
                <label className="dropzone" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
                  <div className="big">Drop photos here or <em>browse</em></div>
                  <p className="hint" style={{ margin: '.4rem 0 0' }}>Clear, well-lit photos work best. Big phone photos are resized automatically.</p>
                </label>
                <div className="previews">
                  {previews.map((p, i) => (
                    <figure key={p.url}><img src={p.url} alt={p.file.name} />
                      <button type="button" aria-label={`Remove ${p.file.name}`} onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}>✕</button>
                    </figure>
                  ))}
                </div>
              </FormGroup>
              <FormGroup label="What’s the occasion?" optional htmlFor="occasion">
                <Select id="occasion" options={occasions} placeholder="Choose one" value={f.occasion} onChange={field('occasion')} />
              </FormGroup>
            </Fieldset>

            <Fieldset n="03" title="When & how it reaches you" sub="Pick the date you need it in your hands.">
              <FormGroup label="Needed by" error={errors.needed_by} id="g-needed_by">
                <Calendar value={f.needed_by} onChange={pick('needed_by')} minDate={addDays(today(), 2)} tightBefore={earliest}
                  legend={<span><i style={{ background: 'var(--brass)' }} />Rush: shorter than usual studio time</span>} />
                <p className="hint">{earliest ? `For this piece Billy usually needs about ${days} days, so the earliest comfortable date is ${earliest.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.` : 'Choose a size to see how long the piece usually takes.'}</p>
              </FormGroup>
              <FormGroup label="Delivery" error={errors.delivery} id="g-delivery">
                <Choices name="delivery" items={deliveryMethods} value={f.delivery} onChange={pick('delivery')} />
              </FormGroup>
              {delivery?.needsAddress && (
                <FormGroup label="Delivery address" htmlFor="address" error={errors.address} id="g-address">
                  <Input id="address" value={f.address} onChange={field('address')} placeholder="Street, building, town, country" autoComplete="street-address" />
                </FormGroup>
              )}
              <FormGroup>
                <Toggle title="Frame it for me" sub="A wooden frame with glass, ready to hang" checked={f.framing} onChange={(v) => set('framing', v)} />
              </FormGroup>
              <FormGroup label="Budget" optional htmlFor="budget">
                <Select id="budget" options={budgets} placeholder="Choose a range" value={f.budget} onChange={field('budget')} />
              </FormGroup>
            </Fieldset>

            <Fieldset n="04" title="About you" sub="So Billy can send your quote.">
              <div className="grid-2">
                <FormGroup label="Full name" htmlFor="name" error={errors.name} id="g-name">
                  <Input id="name" value={f.name} onChange={field('name')} autoComplete="name" placeholder="Your name" />
                </FormGroup>
                <FormGroup label="Phone / WhatsApp" htmlFor="phone" error={errors.phone} id="g-phone">
                  <Input id="phone" type="tel" value={f.phone} onChange={field('phone')} autoComplete="tel" placeholder="+254 7…" />
                </FormGroup>
                <FormGroup label="Email" htmlFor="email" error={errors.email} id="g-email">
                  <Input id="email" type="email" value={f.email} onChange={field('email')} autoComplete="email" placeholder="you@example.com" />
                </FormGroup>
                <FormGroup label="Best way to reach you">
                  <Choices name="contact_pref" small items={['WhatsApp', 'Email', 'Call']} value={f.contact_pref} onChange={pick('contact_pref')} />
                </FormGroup>
              </div>
            </Fieldset>
          </div>

          <aside className="summary" aria-live="polite">
            <div className="summary-top">
              <span className="eyebrow eyebrow--plain">Your commission</span>
              <h3>{f.style ? `${f.style}${f.size ? `, ${f.size}` : ''}` : 'A new piece'}</h3>
            </div>
            <dl>
              {[
                ['Style', f.style], ['Size', f.size], ['Subjects', f.subjects > 1 ? `${f.subjects} subjects` : '1 subject'],
                ['References', files.length ? `${files.length} photo${files.length > 1 ? 's' : ''}` : ''],
                ['Needed by', f.needed_by ? prettyDate(f.needed_by) : ''], ['Delivery', f.delivery], ['Framing', f.framing ? 'Framed' : 'Unframed'],
              ].map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? '' : 'empty'}>{v || '—'}</dd></div>)}
            </dl>
            {f.size && (
              <div className="sum-price">
                {estimate ? (
                  <>
                    <span className="k">Price from the price list</span>
                    <b>{money(estimate)}</b>
                    <span className="dep">{artTerms.depositPct}% deposit: {money(Math.round((estimate * artTerms.depositPct) / 100))}</span>
                    <QuotedSeparately framing={f.framing} delivery={f.delivery} />
                  </>
                ) : (
                  <>
                    <span className="k">Price</span>
                    <b style={{ fontSize: '1.25rem' }}>Custom quote</b>
                    <small>{f.subjects} people on {f.size} isn’t on the standard list. Billy will price it for you.</small>
                  </>
                )}
              </div>
            )}
            {(rush || days) && (
              <div className={`summary-note ${rush ? 'is-warn' : ''}`}>
                {rush ? `That’s a rush timeline (usually ~${days} days). Billy will confirm whether he can make it.` : `Typical turnaround for this piece: about ${days} days, including ${delivery ? 'delivery' : 'finishing'}.`}
              </div>
            )}
            <div className="progress" style={{ marginTop: '1.25rem' }}><i style={{ width: `${progress}%` }} /></div>
            <div className="summary-foot">
              <button className="btn btn--brass" type="submit" disabled={sending}>{sending ? 'Sending…' : <>Send request <span className="arrow">→</span></>}</button>
              <p>No payment now. Billy confirms price &amp; timeline first.</p>
            </div>
          </aside>
        </form>
      </div>

      {result && <CommissionResult result={result} user={user} />}
    </main>
  );
}

function QuotedSeparately({ framing, delivery }) {
  const extras = [framing && 'framing', delivery === 'International shipping' && 'shipping', delivery === 'Delivery within Kenya' && 'delivery outside Nairobi CBD'].filter(Boolean);
  return extras.length ? <small>{capitalise(extras.join(', '))} quoted separately.</small> : null;
}

function CommissionResult({ result, user }) {
  const wa = billyWhatsApp(result.brief);
  if (!result.ok) {
    return (
      <SuccessDialog title={<>One last <em>step.</em></>} actions={<><a className="btn btn--brass" href={wa} target="_blank" rel="noopener noreferrer">Send on WhatsApp <span className="arrow">→</span></a><Link className="btn" to="/">Back to the gallery</Link></>}>
        <p>We couldn’t reach the server just now, but your brief is ready. Send it to Billy on WhatsApp, or email <a href={`mailto:${site.email}?subject=Commission&body=${encodeURIComponent(result.brief)}`} style={{ color: 'var(--brass)' }}>{site.email}</a>.</p>
      </SuccessDialog>
    );
  }
  const signupLink = `/login?mode=register&email=${encodeURIComponent(result.email)}&name=${encodeURIComponent(result.name)}`;
  return (
    <SuccessDialog
      title={<>Your request is <em>in.</em></>}
      reference={result.ref}
      actions={
        <>
          {user ? <Link className="btn btn--brass" to="/account">Track it in my account <span className="arrow">→</span></Link>
            : <Link className="btn btn--brass" to={signupLink}>Create an account to track it <span className="arrow">→</span></Link>}
          <a className="btn" href={wa} target="_blank" rel="noopener noreferrer">Also message Billy on WhatsApp</a>
        </>
      }
    >
      <p>Thank you, {firstName(result.name)}. Billy will reply within 24 hours with a quote and timeline.{result.estimate ? ` From the price list, this piece is ${money(result.estimate)}.` : ''}{result.failedPhotos ? ` ${result.failedPhotos} photo(s) didn’t upload; please send them on WhatsApp.` : ''}</p>
      {!user && <p>With an account you can see the quote, progress photos and message Billy. It takes 20 seconds, and this request is added automatically.</p>}
    </SuccessDialog>
  );
}
