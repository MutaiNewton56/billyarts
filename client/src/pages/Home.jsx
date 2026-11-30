import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { site as siteApi } from '../api/index.js';
import { useReveal } from '../hooks/useReveal.js';
import { useTitle } from '../hooks/useTitle.js';
import { focus } from '../config/image-focus.js';
import { starterWorks } from '@billyarts/shared/portfolio.js';

const MARQUEE = ['Pencil realism', 'Portraits', 'Wildlife', 'Weddings', 'Events', 'Charcoal', 'Street', 'Commissions'];
const LABELS = { art: 'Artwork', photo: 'Photograph' };
const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'art', label: 'Drawings' },
  { key: 'photo', label: 'Photography' },
];

export default function Home() {
  useTitle(null);
  const [works, setWorks] = useState(null);
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null); // index into `shown`

  useEffect(() => {
    // If the gallery is empty or the server can't be reached, show Billy's starting portfolio.
    siteApi.gallery()
      .then((list) => setWorks(list?.length ? list : starterWorks))
      .catch(() => setWorks(starterWorks));
  }, []);

  const shown = useMemo(() => (works || []).filter((w) => filter === 'all' || w.category === filter), [works, filter]);
  const count = (k) => (works || []).filter((w) => k === 'all' || w.category === k).length;
  useReveal([works, filter]);

  return (
    <main>
      {/* Hero */}
      <section className="hero" id="top">
        <div className="shell">
          <div>
            <span className="eyebrow reveal">Realism artist &amp; photographer — Nairobi</span>
            <h1 className="display">
              <span className="line"><span style={{ '--d': '.1s' }}>Graphite</span></span>
              <span className="line"><span style={{ '--d': '.22s' }}>&amp; <em>Light.</em></span></span>
            </h1>
            <p className="lead reveal" style={{ '--d': '.35s' }}>
              Billy Rotich draws people and wildlife in pencil and charcoal so lifelike they breathe, and photographs the events that matter to you.
            </p>
            <div className="hero-actions reveal" style={{ '--d': '.45s' }}>
              <Link to="/commission" className="btn btn--brass">Commission a piece <span className="arrow">→</span></Link>
              <Link to="/booking" className="btn">Book a photographer</Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <figure className="f1 reveal-img" style={{ '--d': '.2s' }}>
              <img src="/images/art-portrait-framed.jpg" alt="" fetchPriority="high" style={focus('art-portrait-framed')} />
              <figcaption>Charcoal portrait</figcaption>
            </figure>
            <figure className="f2 reveal-img" style={{ '--d': '.5s' }}>
              <img src="/images/photo-portrait-red-sm.jpg" alt="" style={focus('photo-portrait-red')} />
              <figcaption>Portrait photography</figcaption>
            </figure>
            <div className="badge-wrap">
              <svg className="badge" viewBox="0 0 120 120">
                <defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
                <circle cx="60" cy="60" r="58" fill="#050505" stroke="#fbbd07" strokeWidth="1" />
                <text><textPath href="#circ">Drawn by hand · Shot with heart ·</textPath></text>
              </svg>
              <img src="/logo-mark.png" alt="" />
            </div>
          </div>
        </div>
        <div className="hero-meta">
          <div className="shell">
            <span className="status">Taking commissions &amp; event bookings</span>
            <span className="scroll-cue">Scroll <i /></span>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i} style={{ display: 'contents' }}>
              <span className={i % 3 === 1 ? 'solid' : ''}>{w}</span>
              <b>✦</b>
            </span>
          ))}
        </div>
      </div>

      {/* Work */}
      <section className="section" id="work">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="eyebrow reveal">01 — Selected work</span>
              <h2 className="h2 reveal" style={{ '--d': '.1s' }}>Pencil, charcoal<br />&amp; the <em>lens.</em></h2>
            </div>
            <div className="filters reveal" role="tablist" aria-label="Filter work">
              {FILTERS.map((f) => (
                <button key={f.key} role="tab" aria-selected={filter === f.key} className={`filter-btn ${filter === f.key ? 'is-active' : ''}`} onClick={() => setFilter(f.key)}>
                  {f.label}<sup>{count(f.key)}</sup>
                </button>
              ))}
            </div>
          </div>
          <div className="gallery">
            {shown.map((w, i) => (
              <figure key={`${filter}-${w.id}`} className="work reveal" style={{ '--d': `${(i % 3) * 0.08}s` }} onClick={() => setOpen(i)}>
                <div className="frame" data-cursor="view">
                  <span className="tag">{LABELS[w.category]}</span>
                  <img src={w.thumb_url} alt={`${w.title}${w.medium ? `: ${w.medium}` : ''}`} loading="lazy" />
                </div>
                <figcaption><h3>{w.title}</h3><p>{w.medium}</p></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {open !== null && shown[open] && <Lightbox items={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}

      {/* About */}
      <section className="section" id="about" style={{ background: 'var(--ink-2)' }}>
        <div className="shell about">
          <div className="portrait reveal">
            <div className="frame reveal-img"><img src="/images/billy.jpg" alt="Portrait of Billy Rotich in a black suit and hat" loading="lazy" style={focus('billy')} /></div>
            <div className="caption">Billy Rotich</div>
          </div>
          <div>
            <span className="eyebrow reveal">02 — The artist</span>
            <h2 className="h2 reveal" style={{ '--d': '.1s' }}>Every strand of hair,<br />every <em>glint of light.</em></h2>
            <p className="reveal" style={{ '--d': '.2s' }}>
              I&apos;m Billy Rotich, a realism artist and photographer based in Nairobi. With a pencil I build portraits and wildlife pieces one layer of graphite at a time, until paper starts to feel like skin, fur and light. With a camera I chase the opposite: the unplanned second, the laugh across the room, the elder&apos;s hands at a ceremony.
            </p>
            <p className="reveal" style={{ '--d': '.25s' }}>
              Both come from the same place: a belief that ordinary moments deserve to be kept beautifully. As the artist behind billyarts, I work with families, couples and organisations to make pieces that are kept for a lifetime.
            </p>
            <dl className="facts reveal" style={{ '--d': '.3s' }}>
              <div><dt>Based in</dt><dd>Nairobi, Kenya</dd></div>
              <div><dt>Mediums</dt><dd>Graphite, charcoal, pastel</dd></div>
              <div><dt>Photography</dt><dd>Events, portraits, street</dd></div>
              <div><dt>Status</dt><dd style={{ color: 'var(--brass)' }}>Open for work</dd></div>
            </dl>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section" id="services">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="eyebrow reveal">03 — Work with Billy</span>
              <h2 className="h2 reveal" style={{ '--d': '.1s' }}>Two ways to <em>keep</em><br />a moment.</h2>
            </div>
            <Link to="/pricing" className="link-arrow reveal">See full pricing →</Link>
          </div>
          <div className="services">
            <Link to="/commission" className="service reveal">
              <img src="/images/art-portrait-client-sm.jpg" alt="A client seated beside her framed charcoal portrait" loading="lazy" style={focus('art-portrait-client')} />
              <span className="num">01</span>
              <h3>Commission<br />an artwork</h3>
              <p>Send a photo and a story. Billy turns it into a hand-drawn realism piece, framed and delivered to your door or ready for collection.</p>
              <ul><li>Portraits</li><li>Couples &amp; family</li><li>Pets &amp; wildlife</li><li>Memorial pieces</li></ul>
              <span className="service-price">From <b>KSh 5,000</b> · A4 to A0</span>
              <span className="btn btn--brass" style={{ alignSelf: 'flex-start' }}>Start a request <span className="arrow">→</span></span>
            </Link>
            <Link to="/booking" className="service reveal" style={{ '--d': '.12s' }}>
              <img src="/images/wedding-couple-sm.jpg" alt="A bride and groom smiling together in a garden, photographed by Billy" loading="lazy" style={focus('wedding-couple')} />
              <span className="num">02</span>
              <h3>Book event<br />photography</h3>
              <p>Weddings, ceremonies, launches and portraits. Professionally shot, carefully edited, delivered in a private online gallery.</p>
              <ul><li>Weddings</li><li>Corporate</li><li>Celebrations</li><li>Portrait sessions</li></ul>
              <span className="service-price">Sessions from <b>KSh 5,000</b> · Weddings from <b>KSh 50,000</b></span>
              <span className="btn" style={{ alignSelf: 'flex-start' }}>Check a date <span className="arrow">→</span></span>
            </Link>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section section--tight">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="eyebrow reveal">04 — How a commission works</span>
              <h2 className="h2 reveal" style={{ '--d': '.1s' }}>From your brief<br />to your <em>wall.</em></h2>
            </div>
          </div>
          <div className="process">
            {[
              ['Describe it', 'Tell Billy who or what to draw, the size you want, and when you need it.'],
              ['Agree the details', 'You get a quote and timeline within 24 hours. A 50% deposit reserves your slot.'],
              ['Watch it grow', 'Progress photos in your account, so you can see it come to life.'],
              ['Receive it', 'Wrapped with care. Free delivery within Nairobi CBD, couriered across Kenya, or shipped abroad.'],
            ].map(([t, d], i) => (
              <div key={t} className="step reveal" style={{ '--d': `${i * 0.1}s` }}>
                <div className="n">0{i + 1}</div><h4>{t}</h4><p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell quote reveal">
          <blockquote>“I want people to look at a drawing and <em>forget</em> it was made with a pencil.”</blockquote>
          <cite>The billyarts philosophy</cite>
        </div>
      </section>
    </main>
  );
}

function Lightbox({ items, index, onIndex, onClose }) {
  const [ready, setReady] = useState(false);
  const w = items[index];
  const go = useCallback((d) => { setReady(false); onIndex((index + d + items.length) % items.length); }, [index, items.length, onIndex]);

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    document.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', key);
      document.body.style.overflow = '';
    };
  }, [go, onClose]);

  let sx = null;
  return (
    <div
      className="lightbox is-open" role="dialog" aria-modal="true" aria-label="Artwork viewer"
      onClick={(e) => (e.target === e.currentTarget || e.target.classList.contains('lb-stage')) && onClose()}
      onTouchStart={(e) => (sx = e.touches[0].clientX)}
      onTouchEnd={(e) => { if (sx !== null && Math.abs(e.changedTouches[0].clientX - sx) > 50) go(e.changedTouches[0].clientX < sx ? 1 : -1); sx = null; }}
    >
      <div className="lb-top">
        <span>{String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
        <button className="lb-btn" aria-label="Close" onClick={onClose} autoFocus>✕</button>
      </div>
      <div className="lb-stage">
        <button className="lb-btn lb-prev" aria-label="Previous" onClick={() => go(-1)}>←</button>
        <img key={w.image_url} src={w.image_url} alt={`${w.title}${w.medium ? `: ${w.medium}` : ''}`} className={ready ? 'is-ready' : ''} onLoad={() => setReady(true)} />
        <button className="lb-btn lb-next" aria-label="Next" onClick={() => go(1)}>→</button>
      </div>
      <div className="lb-bottom"><h3>{w.title}</h3><span>{w.medium}</span></div>
    </div>
  );
}
