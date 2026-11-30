// Header + page + footer for the public site and the client account.
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import Cursor from './Cursor.jsx';
import { WhatsAppIcon } from '../ui/Icons.jsx';
import { site } from '../../config/site.js';
import { useReveal } from '../../hooks/useReveal.js';

export default function SiteLayout() {
  const { pathname, hash } = useLocation();

  // Scroll to top on page change, or to #section when the link has one.
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);

  // Replay the headline animation on every page
  useEffect(() => {
    document.body.classList.remove('is-loaded');
    const t = setTimeout(() => document.body.classList.add('is-loaded'), 60);
    return () => clearTimeout(t);
  }, [pathname]);

  useReveal([pathname]);

  return (
    <>
      <Header />
      <Outlet />
      <Footer />
      <a className="wa-float" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with Billy on WhatsApp">
        <WhatsAppIcon />
      </a>
      <Cursor />
    </>
  );
}
