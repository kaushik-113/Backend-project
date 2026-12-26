import { useEffect, useState } from 'react';
import api from './api/client';
import AuthPanel from './components/AuthPanel';
import Dashboard from './components/Dashboard';
import MindMapWorkspace from './components/MindMapWorkspace';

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
        <h1>MindMap Academy</h1>
        {user && (
          <div className="row">
            <span>
              {user.name} <span className="badge">{user.role}</span>
            </span>
            <button type="button" className="secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </header>

      <main className="container">
        {checkingAuth ? (
          <div className="card">Checking session...</div>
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
