// The price list. Everything comes from @billyarts/shared/pricing.js.
import { Link } from 'react-router-dom';
import { artPrices, artTerms, weddingPackages, sessionPackages, photoExtras, photoNotes, weddingPaymentTerms } from '@billyarts/shared/pricing.js';
import { artSizes } from '@billyarts/shared/form-options.js';
import { money } from '../utils/format.js';
import { useTitle } from '../hooks/useTitle.js';
import { focus } from '../config/image-focus.js';

const PEOPLE = [1, 2, 3];
const maxH = Math.max(...artSizes.map((s) => s.h));

function PackageCard({ p, withImage }) {
  return (
    <article className={`pkg reveal ${p.featured ? 'is-featured' : ''}`}>
      {withImage && <div className="pkg-img"><img src={`/images/${p.image}-sm.jpg`} alt="" loading="lazy" style={focus(p.image)} /></div>}
      <div className="pkg-body">
        {p.featured && <span className="pkg-flag">{withImage ? 'Most complete' : 'Ceremonies'}</span>}
        <h3>{p.name}</h3>
        {p.subtitle && <p className="pkg-sub">{p.subtitle}</p>}
        <div className="pkg-price">{money(p.price)}</div>
        <ul>{p.items.map((i) => <li key={i}>{i}</li>)}</ul>
        <Link className={`btn ${p.featured ? 'btn--brass' : ''}`} to={`/booking?package=${p.id}`}>Book {p.name} <span className="arrow">→</span></Link>
      </div>
    </article>
  );
}

export default function Pricing() {
  useTitle('Pricing');
  const sizes = artSizes.filter((s) => artPrices[s.value]);

  return (
    <main>
      <section className="page-hero">
        <div className="shell">
          <div>
            <span className="eyebrow reveal">Pricing</span>
            <h1 className="display">
              <span className="line"><span style={{ '--d': '.1s' }}>Clear prices.</span></span>
              <span className="line"><span style={{ '--d': '.2s' }}><em>No surprises.</em></span></span>
            </h1>
            <p className="lead reveal" style={{ '--d': '.3s' }}>Hand-drawn portraits, outdoor photo sessions and full wedding coverage. Pick what fits, then request it in a couple of minutes.</p>
            <nav className="price-jump reveal" style={{ '--d': '.4s' }} aria-label="Jump to">
              <a href="#drawings">Drawings</a><a href="#weddings">Weddings</a><a href="#sessions">Photo sessions</a>
            </nav>
          </div>
          <figure className="thumb reveal-img" style={{ '--d': '.3s' }}><img src="/images/wedding-walk-sm.jpg" style={focus('wedding-walk')} alt="A bride walked down the aisle at a wedding photographed by Billy" /></figure>
        </div>
      </section>

      <section className="section section--tight" id="drawings">
        <div className="shell price-art">
          <div>
            <span className="eyebrow reveal">01 — Hand-drawn portraits</span>
            <h2 className="h2 reveal" style={{ '--d': '.1s' }}>Drawings,<br />by <em>size.</em></h2>
            <p className="reveal muted" style={{ '--d': '.15s', maxWidth: '28rem' }}>Graphite and charcoal realism. Prices depend on paper size and how many people are in the drawing. Tap a price to start your request.</p>
            <ul className="perks reveal" style={{ '--d': '.2s' }}>{artTerms.notes.map((n) => <li key={n}>{n}</li>)}</ul>
            <Link to="/commission" className="btn btn--brass reveal" style={{ '--d': '.25s' }}>Commission a drawing <span className="arrow">→</span></Link>
          </div>
          <div className="price-table reveal" style={{ '--d': '.1s' }}>
            <div className="pt-row pt-head"><span>Size</span>{PEOPLE.map((n) => <span key={n}>{n} {n === 1 ? 'person' : 'people'}</span>)}</div>
            {sizes.map((s) => (
              <div className="pt-row" key={s.value}>
                <span className="pt-size">
                  <i style={{ width: `${((s.w * 34) / maxH).toFixed(1)}px`, height: `${((s.h * 34) / maxH).toFixed(1)}px` }} />
                  <b>{s.value}</b><small>{s.sub}</small>
                </span>
                {PEOPLE.map((n) => {
                  const p = artPrices[s.value][n];
                  const who = `${n} ${n === 1 ? 'person' : 'people'}`;
                  return p ? (
                    <Link key={n} className="pt-price" to={`/commission?size=${s.value}&subjects=${n}`} aria-label={`${s.value}, ${who}: ${money(p)}`}><em>{who}</em>{money(p)}</Link>
                  ) : (
                    <span key={n} className="pt-none" aria-hidden="true">—</span>
                  );
                })}
              </div>
            ))}
            <p className="pt-foot">More people or a different size? <Link to="/commission">Ask for a custom quote</Link>.</p>
          </div>
        </div>
      </section>

      <section className="section section--tight" id="weddings" style={{ background: 'var(--ink-2)' }}>
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="eyebrow reveal">02 — Wedding coverage</span>
              <h2 className="h2 reveal" style={{ '--d': '.1s' }}>Your whole day,<br /><em>photographed &amp; filmed.</em></h2>
            </div>
            <p className="muted reveal" style={{ maxWidth: '22rem', margin: 0 }}>Photo and video teams, edited online gallery, reels and documentary film. Full-day coverage until 6:30 pm.</p>
          </div>
          <div className="packages">{weddingPackages.map((p) => <PackageCard key={p.id} p={p} withImage />)}</div>

          <div className="addons reveal">
            <h3 className="h3">Add-ons</h3>
            <div className="addon-list">
              {photoExtras.map((x) => (
                <div className="addon" key={x.value}><b>+ {money(x.price)}</b><span>{x.value}</span><small>{x.sub}</small></div>
              ))}
            </div>
          </div>

          <div className="terms reveal">
            <h3 className="h3">How payment works <span className="muted" style={{ fontSize: '.6em', fontFamily: 'var(--sans)', fontWeight: 500 }}>for weddings</span></h3>
            <div className="terms-bar">
              {weddingPaymentTerms.map((t) => (
                <div key={t.pct} style={{ flex: t.pct }}><b>{t.pct}%</b><span>{t.when}</span>{t.note && <small>{t.note}</small>}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight" id="sessions">
        <div className="shell">
          <div className="section-head">
            <div>
              <span className="eyebrow reveal">03 — Outdoor photo sessions</span>
              <h2 className="h2 reveal" style={{ '--d': '.1s' }}>Portraits, couples,<br /><em>family &amp; ceremonies.</em></h2>
            </div>
            <Link to="/booking" className="btn reveal">Book a session <span className="arrow">→</span></Link>
          </div>
          <div className="session-banner reveal-img"><img src="/images/outdoor-blue.jpg" alt="Bridal party in royal blue at an outdoor shoot by Billy" loading="lazy" style={focus('outdoor-blue')} /></div>
          <div className="sessions">{sessionPackages.map((p) => <PackageCard key={p.id} p={p} />)}</div>
          <div className="notes reveal">
            <h3 className="h3">Good to know</h3>
            <ul>{photoNotes.map((n) => <li key={n}>{n}</li>)}</ul>
          </div>
        </div>
      </section>
    </main>
  );
}
