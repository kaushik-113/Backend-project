import { useEffect, useState } from 'react';
import api from './api/client';
import AuthPanel from './components/AuthPanel';
import Dashboard from './components/Dashboard';
import MindMapWorkspace from './components/MindMapWorkspace';

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'U';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeMapId, setActiveMapId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('mindmap_token');
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.data.user))
      .catch(() => localStorage.removeItem('mindmap_token'))
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('mindmap_token');
    setUser(null);
    setActiveMapId(null);
  };

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand" onClick={() => user && setActiveMapId(null)}>
            <div className="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="5" r="2.5" />
                <circle cx="5" cy="18" r="2.5" />
                <circle cx="19" cy="18" r="2.5" />
                <line x1="10.8" y1="7.2" x2="6.3" y2="15.8" />
                <line x1="13.2" y1="7.2" x2="17.7" y2="15.8" />
                <line x1="7.5" y1="18" x2="16.5" y2="18" />
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-title">MindMap Academy</span>
              <span className="brand-sub">Knowledge Graph Platform</span>
            </div>
          </div>

          {user && (
            <div className="row">
              <div className="user-pill">
                <div className="avatar sm">{getInitials(user.name)}</div>
                <span className="user-name">{user.name}</span>
                <span className="badge">{user.role}</span>
              </div>
              <button type="button" className="secondary sm" onClick={handleLogout}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="container">
        {checkingAuth ? (
          <div className="card spinner-card">
            <div className="spinner" />
            <div className="muted">Restoring your workspace...</div>
          </div>
        ) : !user ? (
          <AuthPanel onAuthSuccess={setUser} />
        ) : activeMapId ? (
          <MindMapWorkspace
            mindMapId={activeMapId}
            onBack={() => setActiveMapId(null)}
          />
        ) : (
          <Dashboard user={user} onOpenMap={setActiveMapId} />
        )}
      </main>
    </div>
  );
}
