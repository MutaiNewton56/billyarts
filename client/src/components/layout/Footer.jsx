import { Link } from 'react-router-dom';
import { site } from '../../config/site.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-cta">
          <div className="reveal">
            <img src="/logo-480.png" alt="Billy Arts" className="footer-logo" width="480" height="166" />
            <h2 className="display">Let&apos;s make<br />something <em>lasting.</em></h2>
          </div>
          <div className="actions reveal" style={{ '--d': '.15s' }}>
            <p className="muted" style={{ margin: '0 0 .5rem', maxWidth: '26rem' }}>A portrait for someone you love, or a lens at your next event. Tell Billy what you have in mind.</p>
            <Link to="/commission" className="btn btn--brass">Commission artwork <span className="arrow">→</span></Link>
            <Link to="/booking" className="btn">Book photography <span className="arrow">→</span></Link>
          </div>
        </div>
        <div className="footer-grid">
          <div>
            <h4>Studio</h4>
            <p>{site.brand}</p>
            <p>{site.location}</p>
          </div>
          <div>
            <h4>Contact</h4>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={`tel:+${site.whatsapp}`}>{site.phoneDisplay}</a>
          </div>
          <div>
            <h4>Services</h4>
            <Link to="/commission">Pencil &amp; charcoal portraits</Link>
            <Link to="/booking">Event photography</Link>
            <Link to="/booking">Portrait sessions</Link>
            <Link to="/pricing">Pricing</Link>
          </div>
          <div>
            <h4>Follow</h4>
            <a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <Link to="/account">My account</Link>
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} {site.brand}. All artwork and photographs © {site.name}.</span>
          <span>Drawn by hand in Nairobi.</span>
        </div>
      </div>
    </footer>
  );
}
