import { Link } from 'react-router-dom';
import { useTitle } from '../hooks/useTitle.js';

export default function NotFound() {
  useTitle('Page not found');
  return (
    <main className="app-page">
      <div className="shell">
        <div className="card empty">
          <h3>This page doesn’t exist</h3>
          <p>It may have moved. Try the home page or the price list.</p>
          <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', marginTop: '1rem' }}>
            <Link className="btn btn--brass" to="/">Home</Link>
            <Link className="btn" to="/pricing">Pricing</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
