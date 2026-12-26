import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';

export default function Dashboard({ user, onOpenMap }) {
  const [subjects, setSubjects] = useState([]);
  const [mindMaps, setMindMaps] = useState([]);
  const [overview, setOverview] = useState(null);
  const [subjectReports, setSubjectReports] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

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
    try {
      await api.post('/subjects', { name: subName, category: subCategory });
      setSubName('');
      setSubCategory('');
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleCreateMap = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/mindmaps', {
        title: mapTitle,
        description: mapDesc,
        subjectId: mapSubjectId,
        visibility: mapVisibility,
      });
      setMapTitle('');
      setMapDesc('');
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      {error && <div className="alert">{error}</div>}

      {overview && (
        <div className="card">
          <h3>Learning Analytics Overview</h3>
          <div className="grid-3">
            <div className="stat-box">
              <div className="muted">Maps Started</div>
              <div className="stat-value">{overview.totalMapsStarted}</div>
            </div>
            <div className="stat-box">
              <div className="muted">Completed Maps</div>
              <div className="stat-value">{overview.completedMaps}</div>
            </div>
            <div className="stat-box">
              <div className="muted">Average Progress</div>
              <div className="stat-value">{overview.averageProgress}%</div>
            </div>
          </div>

          {subjectReports.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h4>Subject-Wise Progress</h4>
              {subjectReports.map((r) => (
                <div className="list-item" key={r.subjectId}>
                  <span>
                    <strong>{r.subjectName}</strong>{' '}
                    <span className="muted">({r.subjectCategory})</span>
                  </span>
                  <span>
                    {r.totalConceptsCompleted} concepts completed —{' '}
                    <strong>{r.averageProgress}% avg</strong>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h3>Create Mind Map</h3>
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
              placeholder="Short summary..."
            />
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
            <label>Visibility</label>
            <select
              value={mapVisibility}
              onChange={(e) => setMapVisibility(e.target.value)}
            >
              <option value="private">Private</option>
              <option value="shared">Shared</option>
              <option value="public">Public</option>
            </select>
            <button type="submit" disabled={!mapSubjectId}>
              Create Mind Map
            </button>
          </form>
        </div>

        {(user.role === 'teacher' || user.role === 'admin') && (
          <div className="card">
            <h3>Create Subject ({user.role})</h3>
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
              <button type="submit">Add Subject</button>
            </form>
          </div>
        )}
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: '0.8rem' }}>
          <h3 style={{ margin: 0 }}>Available Mind Maps</h3>
          <div className="row">
            <input
              style={{ width: 220, marginBottom: 0 }}
              placeholder="Search mind maps..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" onClick={() => loadDashboard(search)}>
              Search
            </button>
          </div>
        </div>

        {mindMaps.length === 0 ? (
          <p className="muted">No mind maps found. Create a subject and mind map to begin.</p>
        ) : (
          mindMaps.map((m) => (
            <div className="list-item" key={m._id}>
              <div>
                <strong>{m.title}</strong>{' '}
                <span className="badge">{m.visibility}</span>{' '}
                <span className="muted">{m.subjectId?.name || m.category}</span>
                {m.description && <div className="muted">{m.description}</div>}
              </div>
              <button type="button" onClick={() => onOpenMap(m._id)}>
                Open Workspace
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
