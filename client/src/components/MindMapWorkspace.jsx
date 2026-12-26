import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/client';

export default function MindMapWorkspace({ mindMapId, onBack }) {
  const [tab, setTab] = useState('concepts');
  const [mapData, setMapData] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [connections, setConnections] = useState([]);
  const [progress, setProgress] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [graphOutput, setGraphOutput] = useState(null);
  const [comments, setComments] = useState([]);
  const [resources, setResources] = useState([]);
  const [versions, setVersions] = useState([]);
  const [collaborators, setCollaborators] = useState([]);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Form states
  const [nodeTitle, setNodeTitle] = useState('');
  const [nodeDiff, setNodeDiff] = useState('beginner');
  const [srcNode, setSrcNode] = useState('');
  const [tgtNode, setTgtNode] = useState('');
  const [relType, setRelType] = useState('prerequisite');
  const [targetSeqNode, setTargetSeqNode] = useState('');
  const [commentText, setCommentText] = useState('');
  const [collabEmail, setCollabEmail] = useState('');
  const [collabRole, setCollabRole] = useState('viewer');
  const [versionSummary, setVersionSummary] = useState('');
  const [uploadFile, setUploadFile] = useState(null);

  const loadWorkspace = async () => {
    setError('');
    try {
      const [mapRes, progRes, recRes, comRes, resRes, verRes, colRes] = await Promise.all([
        api.get(`/mindmaps/${mindMapId}`),
        api.get(`/progress/${mindMapId}`),
        api.get(`/analytics/recommendations/${mindMapId}`),
        api.get(`/comments/mindmap/${mindMapId}`),
        api.get(`/resources/mindmap/${mindMapId}`),
        api.get(`/versions/${mindMapId}`),
        api.get(`/collaboration/${mindMapId}/collaborators`),
      ]);
      const d = mapRes.data.data;
      setMapData({ ...d.mindMap, effectiveRole: d.effectiveRole });
      setNodes(d.nodes || []);
      setConnections(d.connections || []);
      setProgress(progRes.data.data);
      setRecommendations(recRes.data.data);
      setComments(comRes.data.data.comments || []);
      setResources(resRes.data.data.resources || []);
      setVersions(verRes.data.data.versions || []);
      setCollaborators(colRes.data.data.collaborators || []);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [mindMapId]);

  const completedSet = new Set(
    (progress?.completedConcepts || []).map((c) => c._id)
  );

  const handleAddNode = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/nodes', { mindMapId, title: nodeTitle, difficulty: nodeDiff });
      setNodeTitle('');
      await loadWorkspace();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAddConnection = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/connections', {
        mindMapId,
        sourceNodeId: srcNode,
        targetNodeId: tgtNode,
        relationshipType: relType,
      });
      await loadWorkspace();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const toggleComplete = async (nodeId) => {
    setError('');
    try {
      if (completedSet.has(nodeId)) {
        await api.delete(`/progress/${mindMapId}/complete/${nodeId}`);
      } else {
        await api.post(`/progress/${mindMapId}/complete/${nodeId}`);
      }
      await loadWorkspace();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const runGraphEndpoint = async (path) => {
    setError('');
    try {
      const res = await api.get(`/graph/${mindMapId}/${path}`);
      setGraphOutput(res.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    setError('');
    try {
      const form = new FormData();
      form.append('mindMapId', mindMapId);
      form.append('title', uploadFile.name);
      form.append('file', uploadFile);
      await api.post('/resources', form);
      setUploadFile(null);
      setStatusMsg('Resource uploaded successfully');
      await loadWorkspace();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDownload = async (resItem) => {
    try {
      const res = await api.get(`/resources/${resItem._id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = resItem.originalName;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <button type="button" className="secondary" onClick={onBack}>
            &larr; Back to Dashboard
          </button>
        </div>
        {mapData && (
          <div>
            <strong>{mapData.title}</strong>{' '}
            <span className="badge">{mapData.effectiveRole}</span>{' '}
            <span className="badge ready">{progress?.progressPercentage ?? 0}% complete</span>
          </div>
        )}
      </div>

      {error && <div className="alert">{error}</div>}
      {statusMsg && <div className="alert info">{statusMsg}</div>}

      <div className="tabs">
        {['concepts', 'graph', 'recommendations', 'collaboration'].map((t) => (
          <button
            key={t}
            type="button"
            className={`tab-btn ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'concepts' && (
        <div className="grid-2">
          <div className="card">
            <h3>Concepts ({nodes.length})</h3>
            {nodes.map((n) => {
              const done = completedSet.has(n._id);
              return (
                <div className="list-item" key={n._id}>
                  <div>
                    <strong>{n.title}</strong>{' '}
                    <span className="badge">{n.difficulty}</span>
                  </div>
                  <button
                    type="button"
                    className={done ? 'success' : 'secondary'}
                    onClick={() => toggleComplete(n._id)}
                  >
                    {done ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>
              );
            })}

            {['editor', 'owner'].includes(mapData?.effectiveRole) && (
              <form onSubmit={handleAddNode} style={{ marginTop: '1rem' }}>
                <h4>Add Concept Node</h4>
                <input
                  required
                  placeholder="Concept title (e.g., Superposition)"
                  value={nodeTitle}
                  onChange={(e) => setNodeTitle(e.target.value)}
                />
                <select value={nodeDiff} onChange={(e) => setNodeDiff(e.target.value)}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                <button type="submit">Add Concept</button>
              </form>
            )}
          </div>

          <div className="card">
            <h3>Connections ({connections.length})</h3>
            {connections.map((c) => {
              const s = nodes.find((n) => n._id === c.sourceNodeId);
              const t = nodes.find((n) => n._id === c.targetNodeId);
              return (
                <div className="list-item" key={c._id}>
                  <span>
                    {s?.title || c.sourceNodeId} &rarr; <strong>{t?.title || c.targetNodeId}</strong>{' '}
                    <span className="badge">{c.relationshipType}</span>
                  </span>
                </div>
              );
            })}

            {['editor', 'owner'].includes(mapData?.effectiveRole) && nodes.length >= 2 && (
              <form onSubmit={handleAddConnection} style={{ marginTop: '1rem' }}>
                <h4>Add Relationship</h4>
                <select required value={srcNode} onChange={(e) => setSrcNode(e.target.value)}>
                  <option value="">Source (Prerequisite)...</option>
                  {nodes.map((n) => (
                    <option key={n._id} value={n._id}>{n.title}</option>
                  ))}
                </select>
                <select required value={tgtNode} onChange={(e) => setTgtNode(e.target.value)}>
                  <option value="">Target Concept...</option>
                  {nodes.map((n) => (
                    <option key={n._id} value={n._id}>{n.title}</option>
                  ))}
                </select>
                <select value={relType} onChange={(e) => setRelType(e.target.value)}>
                  <option value="prerequisite">Prerequisite</option>
                  <option value="related">Related</option>
                  <option value="subtopic">Subtopic</option>
                  <option value="builds_on">Builds On</option>
                </select>
                <button type="submit">Connect Nodes</button>
              </form>
            )}
          </div>
        </div>
      )}

      {tab === 'graph' && (
        <div className="card">
          <h3>Knowledge Graph Engine</h3>
          <div className="row" style={{ marginBottom: '1rem' }}>
            <button type="button" onClick={() => runGraphEndpoint('cycles')}>Check Cycles</button>
            <button type="button" onClick={() => runGraphEndpoint('topological-sort')}>Topological Sort</button>
            <button type="button" onClick={() => runGraphEndpoint('bfs')}>Run BFS</button>
            <button type="button" onClick={() => runGraphEndpoint('dfs')}>Run DFS</button>
            <select
              style={{ width: 200, marginBottom: 0 }}
              value={targetSeqNode}
              onChange={(e) => setTargetSeqNode(e.target.value)}
            >
              <option value="">Full Map Sequence</option>
              {nodes.map((n) => (
                <option key={n._id} value={n._id}>{n.title}</option>
              ))}
            </select>
            <button
              type="button"
              className="success"
              onClick={() =>
                runGraphEndpoint(
                  targetSeqNode
                    ? `learning-sequence?targetNodeId=${targetSeqNode}`
                    : 'learning-sequence'
                )
              }
            >
              Generate Learning Sequence
            </button>
          </div>
          {graphOutput && (
            <pre style={{ background: '#0f172a', color: '#e2e8f0', padding: '1rem', borderRadius: 8, overflowX: 'auto' }}>
              {JSON.stringify(graphOutput, null, 2)}
            </pre>
          )}
        </div>
      )}

      {tab === 'recommendations' && recommendations && (
        <div className="grid-2">
          <div className="card">
            <h3>Recommended Next Concepts</h3>
            {recommendations.recommendedNext.length === 0 ? (
              <p className="muted">No pending ready concepts.</p>
            ) : (
              recommendations.recommendedNext.map((item) => (
                <div className="list-item" key={item.node._id}>
                  <div>
                    <strong>{item.node.title}</strong>{' '}
                    <span className="badge ready">Ready</span>
                    <div className="muted">{item.reason}</div>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="card">
            <h3>Blocked (Missing Prerequisites)</h3>
            {recommendations.blockedConcepts.length === 0 ? (
              <p className="muted">No blocked concepts.</p>
            ) : (
              recommendations.blockedConcepts.map((item) => (
                <div className="list-item" key={item.node._id}>
                  <div>
                    <strong>{item.node.title}</strong>{' '}
                    <span className="badge locked">Locked</span>
                    <div className="muted">
                      Needs: {item.missingPrerequisites.map((p) => p.title).join(', ')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'collaboration' && (
        <div className="grid-2">
          <div className="card">
            <h3>Resources (PDF / Images)</h3>
            {resources.map((r) => (
              <div className="list-item" key={r._id}>
                <span>{r.originalName} ({Math.round(r.size / 1024)} KB)</span>
                <button type="button" onClick={() => handleDownload(r)}>Download</button>
              </div>
            ))}
            {['editor', 'owner'].includes(mapData?.effectiveRole) && (
              <form onSubmit={handleUpload} style={{ marginTop: '0.8rem' }}>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                />
                <button type="submit" disabled={!uploadFile}>Upload Resource</button>
              </form>
            )}

            <hr style={{ margin: '1rem 0' }} />
            <h3>Version Snapshots ({versions.length})</h3>
            {['editor', 'owner'].includes(mapData?.effectiveRole) && (
              <div className="row" style={{ marginBottom: '0.6rem' }}>
                <input
                  style={{ marginBottom: 0, flex: 1 }}
                  placeholder="Version summary..."
                  value={versionSummary}
                  onChange={(e) => setVersionSummary(e.target.value)}
                />
                <button
                  type="button"
                  onClick={async () => {
                    await api.post(`/versions/${mindMapId}`, { changeSummary: versionSummary || 'Snapshot' });
                    setVersionSummary('');
                    loadWorkspace();
                  }}
                >
                  Save Version
                </button>
              </div>
            )}
            {versions.map((v) => (
              <div className="list-item" key={v._id}>
                <span>v{v.versionNumber} — {v.changeSummary}</span>
              </div>
            ))}
          </div>

          <div className="card">
            <h3>Collaborators & Comments</h3>
            {collaborators.map((c) => (
              <div className="list-item" key={c.userId?._id || c.userId}>
                <span>{c.userId?.email || c.userId}</span>
                <span className="badge">{c.role}</span>
              </div>
            ))}
            {mapData?.effectiveRole === 'owner' && (
              <div className="row" style={{ marginBottom: '1rem' }}>
                <input
                  style={{ marginBottom: 0, flex: 1 }}
                  placeholder="Collaborator email..."
                  value={collabEmail}
                  onChange={(e) => setCollabEmail(e.target.value)}
                />
                <select
                  style={{ width: 110, marginBottom: 0 }}
                  value={collabRole}
                  onChange={(e) => setCollabRole(e.target.value)}
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await api.post(`/collaboration/${mindMapId}/collaborators`, {
                        email: collabEmail,
                        role: collabRole,
                      });
                      setCollabEmail('');
                      loadWorkspace();
                    } catch (err) {
                      setError(getErrorMessage(err));
                    }
                  }}
                >
                  Share
                </button>
              </div>
            )}

            <h4>Comments ({comments.length})</h4>
            <div className="row" style={{ marginBottom: '0.6rem' }}>
              <input
                style={{ marginBottom: 0, flex: 1 }}
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button
                type="button"
                onClick={async () => {
                  if (!commentText.trim()) return;
                  await api.post('/comments', { mindMapId, content: commentText });
                  setCommentText('');
                  loadWorkspace();
                }}
              >
                Post
              </button>
            </div>
            {comments.map((cm) => (
              <div className="list-item" key={cm._id}>
                <div>
                  <strong>{cm.userId?.name || 'User'}</strong>: {cm.content}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
