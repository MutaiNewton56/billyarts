import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTitle } from '../hooks/useTitle.js';
import { billyWhatsApp } from '../utils/format.js';

export default function Login() {
  const { user, loading, login, register } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState(params.get('mode') === 'register' ? 'register' : 'login');
  const [form, setForm] = useState({ name: params.get('name') || '', email: params.get('email') || '', phone: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useTitle(mode === 'register' ? 'Create an account' : 'Sign in');

  useEffect(() => {
    setErrors({});
    setMessage('');
  }, [mode]);

  const next = params.get('next');
  const destination = (u) => next || (u.role === 'admin' ? '/studio' : '/account');
  if (!loading && user) return <Navigate to={destination(user)} replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage('');
    try {
      const d = mode === 'register' ? await register(form) : await login(form.email, form.password);
      navigate(destination(d.user), { replace: true, state: { linked: d.linked } });
    } catch (err) {
      setErrors(err.fields || {});
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <Link to="/"><img src="/logo-480.png" alt="Billy Arts" className="logo-big" width="480" height="166" /></Link>
        <h1>{mode === 'register' ? 'Create account' : 'Sign in'}</h1>
        <p>{mode === 'register' ? 'Track your requests, see quotes and progress photos, and message Billy.' : 'Welcome back. Sign in to see your requests.'}</p>

        <div className="auth-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'is-active' : ''} onClick={() => setMode('login')}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'is-active' : ''} onClick={() => setMode('register')}>Create account</button>
        </div>

        <form className="card pad stack" onSubmit={submit} noValidate>
          {mode === 'register' && (
            <div>
              <label className="app-label" htmlFor="name">Your name</label>
              <input className="app-input" id="name" autoComplete="name" value={form.name} onChange={set('name')} required />
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>
          )}
          <div>
            <label className="app-label" htmlFor="email">Email</label>
            <input className="app-input" id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder={mode === 'register' ? 'The email you used on your request' : ''} required />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>
          {mode === 'register' && (
            <div>
              <label className="app-label" htmlFor="phone">Phone / WhatsApp <span style={{ textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
              <input className="app-input" id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} placeholder="+254 7…" />
              {errors.phone && <div className="form-error">{errors.phone}</div>}
            </div>
          )}
          <div>
            <label className="app-label" htmlFor="password">Password</label>
            <input className="app-input" id="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} required minLength={mode === 'register' ? 8 : undefined} />
            {mode === 'register' && <div className="muted" style={{ fontSize: '.8rem', marginTop: '.35rem' }}>At least 8 characters.</div>}
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>
          <button className="btn btn--brass" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : mode === 'register' ? <>Create account <span className="arrow">→</span></> : <>Sign in <span className="arrow">→</span></>}
          </button>
          {message && !Object.keys(errors).length && <div className="form-error" role="alert">{message}</div>}
        </form>

        {mode === 'login' && (
          <p className="small">Forgot your password? <a href={billyWhatsApp('Hi Billy, I forgot my billyarts account password.')} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--brass)', fontWeight: 600 }}>Message Billy</a> and he’ll reset it.</p>
        )}
      </div>
    </main>
  );
}
