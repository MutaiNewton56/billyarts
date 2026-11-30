import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { site } from '../../config/site.js';

export default function Header() {
  const { user, isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
  }, [open]);

  const links = [
    { to: '/#work', label: 'Work' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/commission', label: 'Commission' },
    { to: '/booking', label: 'Book a shoot' },
    isAdmin ? { to: '/studio', label: 'Studio' } : { to: user ? '/account' : '/login', label: user ? 'My account' : 'Sign in' },
  ];

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="shell">
        <Link to="/" className="logo" aria-label="billyarts — home">
          <img src="/logo-480.png" alt="Billy Arts" width="480" height="166" />
        </Link>
        <button className="menu-toggle" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span />
          <span />
        </button>
        <nav className="nav" aria-label="Main">
          {links.map((l) =>
            l.to.includes('#') ? (
              <Link key={l.to} to={l.to}>{l.label}</Link>
            ) : (
              <NavLink key={l.to} to={l.to}>{l.label}</NavLink>
            ),
          )}
          <a href={`https://wa.me/${site.whatsapp}`} className="btn btn--sm" target="_blank" rel="noopener noreferrer">Say hello</a>
        </nav>
      </div>
    </header>
  );
}
