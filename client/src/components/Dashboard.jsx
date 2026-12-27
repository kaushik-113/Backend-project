import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';

export default function Dashboard({ user, onOpenMap }) {
  const [subjects, setSubjects] = useState([]);
  const [mindMaps, setMindMaps] = useState([]);
  const [overview, setOverview] = useState(null);
  const [subjectReports, setSubjectReports] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Create Subject form (Teacher / Admin)
  const [subName, setSubName] = useState('');
  const [subCategory, setSubCategory] = useState('');

  // Create MindMap form
  const [mapTitle, setMapTitle] = useState('');
  const [mapDesc, setMapDesc] = useState('');
  const [mapSubjectId, setMapSubjectId] = useState('');
  const [mapVisibility, setMapVisibility] = useState('private');

  const loadDashboard = async (searchQuery = search) => {
    setError('');
    try {
      const [subRes, mapRes, ovRes, repRes] = await Promise.all([
        api.get('/subjects?limit=50'),
        api.get(`/mindmaps?limit=50&search=${encodeURIComponent(searchQuery)}`),
        api.get('/analytics/overview'),
        api.get('/analytics/subjects'),
      ]);
      const subs = subRes.data.data.subjects || [];
      setSubjects(subs);
      if (!mapSubjectId && subs.length > 0) setMapSubjectId(subs[0]._id);
      setMindMaps(mapRes.data.data.mindMaps || []);
      setOverview(ovRes.data.data.overview);
      setSubjectReports(repRes.data.data.reports || []);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadDashboard('');
  }, []);

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await api.post('/subjects', { name: subName, category: subCategory });
      setSubName('');
      setSubCategory('');
      setNotice('Subject created successfully.');
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleCreateMap = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await api.post('/mindmaps', {
        title: mapTitle,
        description: mapDesc,
        subjectId: mapSubjectId,
        visibility: mapVisibility,
      });
      setMapTitle('');
      setMapDesc('');
      setNotice('Mind map created and ready to explore.');
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <section className="hero-banner">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2>Welcome back, {user.name.split(' ')[0]} 👋</h2>
          <p>Build prerequisite-aware maps, track concept mastery, and collaborate seamlessly.</p>
        </div>
        <div className="hero-pills">
          <span className="hero-pill">{subjects.length} Subjects</span>
          <span className="hero-pill">{mindMaps.length} Mind Maps</span>
          <span className="hero-pill">{overview?.averageProgress ?? 0}% Avg Mastery</span>
        </div>
      </section>

      {error && (
        <div className="alert">
          <span>{error}</span>
          <button type="button" className="ghost sm" onClick={() => setError('')}>✕</button>
        </div>
      )}
      {notice && (
        <div className="alert info">
          <span>{notice}</span>
          <button type="button" className="ghost sm" onClick={() => setNotice('')}>✕</button>
        </div>
      )}

      {overview && (
        <div className="card">
          <h3 className="card-title">Learning Analytics Overview</h3>
          <p className="card-subtitle">Real-time progress aggregated from your active mind maps.</p>

          <div className="grid-3">
            <div className="stat-box">
              <div className="stat-icon indigo">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </div>
              <div>
                <div className="stat-label">Maps Started</div>
                <div className="stat-value">{overview.totalMapsStarted}</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon emerald">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div>
                <div className="stat-label">Completed Maps</div>
                <div className="stat-value">{overview.completedMaps}</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon violet">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  <polyline points="17 6 23 6 23 12" />
                </svg>
              </div>
              <div style={{ flex: 1 }}>
                <div className="stat-label">Average Progress</div>
                <div className="stat-value">{overview.averageProgress}%</div>
                <div className="progress-track" style={{ marginTop: '0.35rem' }}>
                  <div className="progress-fill" style={{ width: `${Math.min(100, overview.averageProgress)}%` }} />
                </div>
              </div>
            </div>
          </div>

          {subjectReports.length > 0 && (
            <div style={{ marginTop: '1.25rem' }}>
              <h4>Subject-Wise Progress</h4>
              {subjectReports.map((r) => (
                <div className="list-item" key={r.subjectId} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                  <div className="row between">
                    <span>
                      <strong>{r.subjectName}</strong>{' '}
                      <span className="badge neutral">{r.subjectCategory}</span>
                    </span>
                    <span className="muted">
                      {r.totalConceptsCompleted} concepts · <strong style={{ color: 'var(--text)' }}>{r.averageProgress}%</strong>
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${r.averageProgress >= 100 ? 'success' : ''}`}
                      style={{ width: `${Math.min(100, r.averageProgress)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Create Mind Map</h3>
          <p className="card-subtitle">Start a new structured knowledge graph under a subject.</p>
          <form onSubmit={handleCreateMap}>
            <label>Title</label>
            <input
              required
              value={mapTitle}
              onChange={(e) => setMapTitle(e.target.value)}
              placeholder="e.g., Quantum Computing"
            />
            <label>Description</label>
            <input
              value={mapDesc}
              onChange={(e) => setMapDesc(e.target.value)}
              placeholder="Short summary of what this map covers..."
            />
            <div className="grid-2" style={{ gap: '0.75rem' }}>
              <div>
                <label>Subject</label>
                <select
                  required
                  value={mapSubjectId}
                  onChange={(e) => setMapSubjectId(e.target.value)}
                >
                  <option value="">Select subject...</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.category})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label>Visibility</label>
                <select
                  value={mapVisibility}
                  onChange={(e) => setMapVisibility(e.target.value)}
                >
                  <option value="private">Private</option>
                  <option value="shared">Shared</option>
                  <option value="public">Public</option>
                </select>
              </div>
            </div>
            <button type="submit" disabled={!mapSubjectId}>
              + Create Mind Map
            </button>
            {subjects.length === 0 && (
              <p className="muted" style={{ margin: '0.5rem 0 0' }}>
                {user.role === 'teacher' || user.role === 'admin'
                  ? 'Create a subject first to enable mind map creation.'
                  : 'Ask a teacher or admin to create a subject first.'}
              </p>
            )}
          </form>
        </div>

        {(user.role === 'teacher' || user.role === 'admin') && (
          <div className="card">
            <h3 className="card-title">Create Subject</h3>
            <p className="card-subtitle">Add an academic subject category for your learners.</p>
            <form onSubmit={handleCreateSubject}>
              <label>Subject Name</label>
              <input
                required
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="e.g., Computer Science"
              />
              <label>Category</label>
              <input
                required
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                placeholder="e.g., Engineering"
              />
              <button type="submit">+ Add Subject</button>
            </form>
          </div>
        )}
      </div>

      <div className="card">
        <div className="row between" style={{ marginBottom: '1rem' }}>
          <div>
            <h3 className="card-title" style={{ marginBottom: '0.1rem' }}>Available Mind Maps</h3>
            <p className="muted" style={{ margin: 0 }}>Open any map to explore concepts, graph paths, and collaboration.</p>
          </div>
          <div className="row">
            <input
              style={{ width: 230, marginBottom: 0 }}
              placeholder="Search mind maps..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadDashboard(search)}
            />
            <button type="button" onClick={() => loadDashboard(search)}>
              Search
            </button>
          </div>
        </div>

        {mindMaps.length === 0 ? (
          <div className="empty-state">
            <strong style={{ color: 'var(--text)' }}>No mind maps yet</strong>
            <p className="muted" style={{ margin: '0.35rem 0 0' }}>
              Create a subject and mind map above to launch your first knowledge graph.
            </p>
          </div>
        ) : (
          <div className="map-grid">
            {mindMaps.map((m) => (
              <article className="map-card" key={m._id}>
                <div>
                  <div className="row between">
                    <span className="badge">{m.visibility}</span>
                    <span className="badge neutral">{m.subjectId?.name || m.category || 'General'}</span>
                  </div>
                  <h4 className="map-card-title">{m.title}</h4>
                  <p className="map-card-desc">
                    {m.description || 'Structured concept map with prerequisite sequencing and analytics.'}
                  </p>
                </div>
                <button type="button" onClick={() => onOpenMap(m._id)}>
                  Open Workspace &rarr;
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
