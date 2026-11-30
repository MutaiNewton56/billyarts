// Billy's studio: sign-in check, data, tabs, and the slide-over panel.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import { studio } from '../../api/index.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTitle } from '../../hooks/useTitle.js';
import Spinner from '../../components/ui/Spinner.jsx';
import { HomeIcon, BrushIcon, CameraIcon, CalendarIcon, ImageIcon } from '../../components/ui/Icons.jsx';
import RequestDrawer from './RequestDrawer.jsx';
import DaySheet from './DaySheet.jsx';

const StudioContext = createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const useStudio = () => useContext(StudioContext);

export default function StudioLayout() {
  useTitle('Studio');
  const { user, loading, isAdmin, logout } = useAuth();
  const [data, setData] = useState(null);
  const [drawer, setDrawer] = useState(null); // { kind: 'request', type, id } | { kind: 'day', iso }
  const [toastMsg, setToastMsg] = useState(null);

  const reload = useCallback(async () => {
    const d = await studio.requests();
    setData((old) => {
      const before = old ? old.commissions.length + old.bookings.length : null;
      if (before !== null && d.commissions.length + d.bookings.length > before) setToastMsg({ m: 'New request received', t: Date.now() });
      return d;
    });
  }, []);

  useEffect(() => {
    if (!isAdmin) return undefined;
    reload();
    const t = setInterval(() => !document.body.classList.contains('drawer-open') && reload(), 60000);
    return () => clearInterval(t);
  }, [isAdmin, reload]);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    document.body.classList.toggle('drawer-open', Boolean(drawer));
    const esc = (e) => e.key === 'Escape' && setDrawer(null);
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [drawer]);

  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login?next=/studio" replace />;
  if (!isAdmin) {
    return (
      <main className="app-page"><div className="shell"><div className="card empty"><h3>Studio only</h3><p>{user.email} isn’t a studio account.</p><Link className="btn" to="/account">Go to my account</Link></div></div></main>
    );
  }

  const badge = (type) => (data ? data[`${type}s`].filter((r) => r.status === 'new' || data.unread[`${type}:${r.id}`]).length : 0);
  const tabs = [
    { to: '/studio', label: 'Today', Icon: HomeIcon, end: true },
    { to: '/studio/commissions', label: 'Commissions', Icon: BrushIcon, n: badge('commission') },
    { to: '/studio/bookings', label: 'Bookings', Icon: CameraIcon, n: badge('booking') },
    { to: '/studio/calendar', label: 'Calendar', Icon: CalendarIcon },
    { to: '/studio/gallery', label: 'Gallery', Icon: ImageIcon },
  ];
  const tabLinks = tabs.map(({ to, label, Icon, n, end }) => (
    <NavLink key={to} to={to} end={end} className={({ isActive }) => `tab ${isActive ? 'is-active' : ''}`}>
      <Icon /><span>{label}</span>{n > 0 && <span className="badge-dot">{n}</span>}
    </NavLink>
  ));

  const ctx = {
    data,
    reload,
    toast: (m) => setToastMsg({ m, t: Date.now() }),
    openRequest: (type, id) => setDrawer({ kind: 'request', type, id }),
    openDay: (iso, onChange) => setDrawer({ kind: 'day', iso, onChange }),
    closeDrawer: () => setDrawer(null),
  };
  const signOut = async () => {
    await logout();
    window.location.href = '/';
  };

  return (
    <StudioContext.Provider value={ctx}>
      <div className="studio">
        <aside className="studio-side">
          <Link className="brand" to="/studio"><img src="/logo-480.png" alt="Billy Arts" /><span>Studio</span></Link>
          <nav>{tabLinks}</nav>
          <div className="foot">
            <a className="tab" href="/" target="_blank" rel="noopener noreferrer">View website ↗</a>
            <button className="tab" onClick={signOut} style={{ background: 'none', border: 0, textAlign: 'left' }}>Sign out</button>
          </div>
        </aside>
        <div>
          <div className="studio-mobilebar">
            <img src="/logo-480.png" alt="Billy Arts" />
            <div style={{ display: 'flex', gap: '.5rem' }}>
              <a className="btn btn--sm" href="/" target="_blank" rel="noopener noreferrer">Site ↗</a>
              <button className="btn btn--sm" onClick={signOut}>Sign out</button>
            </div>
          </div>
          <main className="studio-main">{data ? <Outlet context={ctx} /> : <Spinner />}</main>
        </div>
      </div>
      <nav className="studio-tabs">{tabLinks}</nav>

      <div className="drawer-bg" onClick={() => setDrawer(null)} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Details">
        {drawer?.kind === 'request' && <RequestDrawer key={`${drawer.type}:${drawer.id}`} type={drawer.type} id={drawer.id} />}
        {drawer?.kind === 'day' && <DaySheet key={drawer.iso} iso={drawer.iso} onChange={drawer.onChange} />}
      </aside>
      <div className={`toast ${toastMsg ? 'show' : ''}`} role="status">{toastMsg?.m}</div>
    </StudioContext.Provider>
  );
}
