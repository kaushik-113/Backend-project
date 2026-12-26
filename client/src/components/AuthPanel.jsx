import { useState } from 'react';
import api, { getErrorMessage } from '../api/client';

export default function AuthPanel({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, password, role };

      const res = await api.post(endpoint, payload);
      const { user, token } = res.data.data;
      localStorage.setItem('mindmap_token', token);
      onAuthSuccess(user);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-hero">
        <span className="hero-pill">Interactive Learning Graph</span>
        <h2>Master complex subjects with prerequisite-aware mind maps.</h2>
        <p>
          Organize concepts into directed knowledge graphs, unlock smart learning sequences,
          collaborate with peers, and track real-time mastery across every subject.
        </p>

        <div className="feature-list">
          <div className="feature-item">
            <div className="feature-dot">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <span>Real graph algorithms: BFS, DFS, cycle detection &amp; topological sort</span>
          </div>
          <div className="feature-item">
            <div className="feature-dot">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <span>Role-based collaboration, snapshots &amp; streaming resource downloads</span>
          </div>
          <div className="feature-item">
            <div className="feature-dot">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
            </div>
            <span>MongoDB aggregation analytics &amp; prerequisite-based recommendations</span>
          </div>
        </div>
      </section>

      <section className="auth-card">
        <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.35rem', fontWeight: 800 }}>
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h3>
        <p className="muted" style={{ margin: '0 0 1.25rem' }}>
          {mode === 'login'
            ? 'Sign in to continue mapping your learning path.'
            : 'Start building structured knowledge maps in seconds.'}
        </p>

        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Register
          </button>
        </div>

        {error && <div className="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <label>Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Alice Quantum"
              />
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
              </select>
            </>
          )}

          <label>Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@mindmap.edu"
          />

          <label>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 8 chars, upper, lower & number"
          />

          <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.72rem', marginTop: '0.35rem' }}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In to Workspace'
              : 'Create Free Account'}
          </button>
        </form>
      </section>
    </div>
  );
}
