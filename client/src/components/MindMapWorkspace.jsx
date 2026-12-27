import { useEffect, useRef, useState } from 'react';
import api, { getErrorMessage } from '../api/client';

const TABS = [
  { key: 'concepts', label: 'Concepts' },
  { key: 'graph', label: 'Graph Engine' },
  { key: 'recommendations', label: 'Recommendations' },
  { key: 'collaboration', label: 'Collaboration' },
];

export default function MindMapWorkspace({ mindMapId, onBack }) {
  const [tab, setTab] = useState('concepts');
  const [mapData, setMapData] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [connections, setConnections] = useState([]);
  const [progress, setProgress] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [graphOutput, setGraphOutput] = useState(null);
  const [graphTitle, setGraphTitle] = useState('');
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
  const fileInputRef = useRef(null);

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
  const canEdit = ['editor', 'owner'].includes(mapData?.effectiveRole);
  const pct = progress?.progressPercentage ?? 0;

  const handleAddNode = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await api.post('/nodes', { mindMapId, title: nodeTitle, difficulty: nodeDiff });
      setNodeTitle('');
      setStatusMsg('Concept node added.');
      await loadWorkspace();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAddConnection = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await api.post('/connections', {
        mindMapId,
        sourceNodeId: srcNode,
        targetNodeId: tgtNode,
        relationshipType: relType,
      });
      setSrcNode('');
      setTgtNode('');
      setStatusMsg('Connection created.');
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

  const runGraphEndpoint = async (path, label) => {
    setError('');
    try {
      const res = await api.get(`/graph/${mindMapId}/${path}`);
      setGraphTitle(label);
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
      if (fileInputRef.current) fileInputRef.current.value = '';
      setStatusMsg('Resource uploaded successfully.');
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

  const sequenceSteps = Array.isArray(graphOutput?.sequence)
    ? graphOutput.sequence
    : Array.isArray(graphOutput?.order)
    ? graphOutput.order
    : null;

  return (
    <div>
      <div className="workspace-header">
        <div className="row between" style={{ marginBottom: mapData ? '0.85rem' : 0 }}>
          <button type="button" className="secondary sm" onClick={onBack}>
            &larr; Dashboard
          </button>
          {mapData && (
            <div className="row">
              <span className="badge">{mapData.effectiveRole}</span>
              <span className="badge ready">{pct}% complete</span>
            </div>
          )}
        </div>
        {mapData && (
          <div>
            <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
              {mapData.title}
            </h2>
            {mapData.description && (
              <p className="muted" style={{ margin: '0 0 0.85rem' }}>{mapData.description}</p>
            )}
            <div className="progress-track">
              <div
                className={`progress-fill ${pct >= 100 ? 'success' : ''}`}
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="alert">
          <span>{error}</span>
          <button type="button" className="ghost sm" onClick={() => setError('')}>✕</button>
        </div>
      )}
      {statusMsg && (
        <div className="alert info">
          <span>{statusMsg}</span>
          <button type="button" className="ghost sm" onClick={() => setStatusMsg('')}>✕</button>
        </div>
      )}

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`tab-btn ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'concepts' && (
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Concepts ({nodes.length})</h3>
            <p className="card-subtitle">Track completion as you master each topic.</p>

            {nodes.length === 0 ? (
              <div className="empty-state">No concepts yet. Add your first concept node below.</div>
            ) : (
              nodes.map((n) => {
                const done = completedSet.has(n._id);
                return (
                  <div className={`list-item ${done ? 'completed' : ''}`} key={n._id}>
                    <div>
                      <strong style={{ display: 'block', marginBottom: '0.2rem' }}>{n.title}</strong>
                      <span className={`badge ${n.difficulty}`}>{n.difficulty}</span>
                    </div>
                    <button
                      type="button"
                      className={`sm ${done ? 'success' : 'secondary'}`}
                      onClick={() => toggleComplete(n._id)}
                    >
                      {done ? '✓ Completed' : 'Mark Complete'}
                    </button>
                  </div>
                );
              })
            )}

            {canEdit && (
              <>
                <hr className="divider" />
                <form onSubmit={handleAddNode}>
                  <h4 style={{ marginTop: 0 }}>Add Concept Node</h4>
                  <label>Title</label>
                  <input
                    required
                    placeholder="e.g., Superposition"
                    value={nodeTitle}
                    onChange={(e) => setNodeTitle(e.target.value)}
                  />
                  <label>Difficulty</label>
                  <select value={nodeDiff} onChange={(e) => setNodeDiff(e.target.value)}>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <button type="submit">+ Add Concept</button>
                </form>
              </>
            )}
          </div>

          <div className="card">
            <h3 className="card-title">Connections ({connections.length})</h3>
            <p className="card-subtitle">Prerequisite and semantic edges linking your concepts.</p>

            {connections.length === 0 ? (
              <div className="empty-state">Add at least two concepts to connect prerequisites.</div>
            ) : (
              connections.map((c) => {
                const s = nodes.find((n) => n._id === c.sourceNodeId);
                const t = nodes.find((n) => n._id === c.targetNodeId);
                return (
                  <div className="list-item" key={c._id}>
                    <span style={{ fontSize: '0.9rem' }}>
                      <span className="muted">{s?.title || c.sourceNodeId}</span>
                      <span style={{ margin: '0 0.45rem', color: 'var(--primary)', fontWeight: 700 }}>&rarr;</span>
                      <strong>{t?.title || c.targetNodeId}</strong>
                    </span>
                    <span className="badge">{c.relationshipType.replace('_', ' ')}</span>
                  </div>
                );
              })
            )}

            {canEdit && nodes.length >= 2 && (
              <>
                <hr className="divider" />
                <form onSubmit={handleAddConnection}>
                  <h4 style={{ marginTop: 0 }}>Add Relationship</h4>
                  <label>Source (Prerequisite)</label>
                  <select required value={srcNode} onChange={(e) => setSrcNode(e.target.value)}>
                    <option value="">Select source concept...</option>
                    {nodes.map((n) => (
                      <option key={n._id} value={n._id}>{n.title}</option>
                    ))}
                  </select>
                  <label>Target Concept</label>
                  <select required value={tgtNode} onChange={(e) => setTgtNode(e.target.value)}>
                    <option value="">Select target concept...</option>
                    {nodes.map((n) => (
                      <option key={n._id} value={n._id}>{n.title}</option>
                    ))}
                  </select>
                  <label>Relationship Type</label>
                  <select value={relType} onChange={(e) => setRelType(e.target.value)}>
                    <option value="prerequisite">Prerequisite</option>
                    <option value="related">Related</option>
                    <option value="subtopic">Subtopic</option>
                    <option value="builds_on">Builds On</option>
                  </select>
                  <button type="submit">Connect Nodes</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'graph' && (
        <div className="card">
          <h3 className="card-title">Knowledge Graph Engine</h3>
          <p className="card-subtitle">Run live traversals, cycle detection, and prerequisite ordering on this map.</p>

          <div className="row" style={{ marginBottom: '1.15rem' }}>
            <button type="button" className="secondary" onClick={() => runGraphEndpoint('cycles', 'Cycle Detection')}>
              Check Cycles
            </button>
            <button type="button" className="secondary" onClick={() => runGraphEndpoint('topological-sort', 'Topological Sort')}>
              Topological Sort
            </button>
            <button type="button" className="secondary" onClick={() => runGraphEndpoint('bfs', 'Breadth-First Search (BFS)')}>
              Run BFS
            </button>
            <button type="button" className="secondary" onClick={() => runGraphEndpoint('dfs', 'Depth-First Search (DFS)')}>
              Run DFS
            </button>
          </div>

          <div className="list-item" style={{ marginBottom: '1.25rem' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label style={{ marginBottom: '0.25rem' }}>Target Concept for Learning Sequence</label>
              <select
                style={{ marginBottom: 0 }}
                value={targetSeqNode}
                onChange={(e) => setTargetSeqNode(e.target.value)}
              >
                <option value="">Full Map Sequence</option>
                {nodes.map((n) => (
                  <option key={n._id} value={n._id}>{n.title}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="success"
              onClick={() =>
                runGraphEndpoint(
                  targetSeqNode
                    ? `learning-sequence?targetNodeId=${targetSeqNode}`
                    : 'learning-sequence',
                  'Learning Sequence'
                )
              }
            >
              Generate Sequence &rarr;
            </button>
          </div>

          {graphOutput ? (
            <div>
              {graphTitle && <h4 style={{ marginTop: 0 }}>{graphTitle}</h4>}

              {sequenceSteps && sequenceSteps.length > 0 && (
                <div className="step-timeline">
                  {sequenceSteps.map((step, idx) => {
                    const title = step.title || step.node?.title || 'Concept';
                    const difficulty = step.difficulty || step.node?.difficulty;
                    const key = step.node?._id || step._id || idx;
                    return (
                      <div className="step-row" key={key}>
                        <div className="step-num">{step.step || idx + 1}</div>
                        <div style={{ flex: 1 }}>
                          <strong>{title}</strong>
                          {difficulty && (
                            <span className={`badge ${difficulty}`} style={{ marginLeft: '0.5rem' }}>
                              {difficulty}
                            </span>
                          )}
                        </div>
                        {step.status && (
                          <span className={`badge ${step.status === 'locked' ? 'locked' : 'ready'}`}>
                            {step.status}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <pre className="code-panel">{JSON.stringify(graphOutput, null, 2)}</pre>
            </div>
          ) : (
            <div className="empty-state">Choose a graph algorithm above to inspect its live result.</div>
          )}
        </div>
      )}

      {tab === 'recommendations' && recommendations && (
        <div className="grid-2">
          <div className="card">
            <h3 className="card-title">Recommended Next Concepts</h3>
            <p className="card-subtitle">Unlocked topics whose prerequisites are satisfied.</p>
            {recommendations.recommendedNext.length === 0 ? (
              <div className="empty-state">No pending ready concepts — great progress!</div>
            ) : (
              recommendations.recommendedNext.map((item) => (
                <div className="list-item completed" key={item.node._id}>
                  <div>
                    <strong>{item.node.title}</strong>{' '}
                    <span className="badge ready">Ready</span>
                    <div className="muted" style={{ marginTop: '0.2rem' }}>{item.reason}</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="card">
            <h3 className="card-title">Blocked Concepts</h3>
            <p className="card-subtitle">Complete the listed prerequisites to unlock these.</p>
            {recommendations.blockedConcepts.length === 0 ? (
              <div className="empty-state">Nothing is currently blocked.</div>
            ) : (
              recommendations.blockedConcepts.map((item) => (
                <div className="list-item" key={item.node._id}>
                  <div>
                    <strong>{item.node.title}</strong>{' '}
                    <span className="badge locked">Locked</span>
                    <div className="muted" style={{ marginTop: '0.2rem' }}>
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
            <h3 className="card-title">Resources ({resources.length})</h3>
            <p className="card-subtitle">Upload PDFs or images and stream them directly from the server.</p>

            {resources.length === 0 ? (
              <div className="empty-state" style={{ marginBottom: '0.9rem' }}>No resources uploaded yet.</div>
            ) : (
              resources.map((r) => (
                <div className="list-item" key={r._id}>
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>{r.originalName}</strong>
                    <div className="muted">{Math.round(r.size / 1024)} KB</div>
                  </div>
                  <button type="button" className="secondary sm" onClick={() => handleDownload(r)}>
                    Download
                  </button>
                </div>
              ))
            )}

            {canEdit && (
              <form onSubmit={handleUpload} style={{ marginTop: '0.8rem' }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                />
                <button type="submit" disabled={!uploadFile}>Upload Resource</button>
              </form>
            )}

            <hr className="divider" />
            <h3 className="card-title">Version Snapshots ({versions.length})</h3>
            {canEdit && (
              <div className="row" style={{ marginBottom: '0.8rem' }}>
                <input
                  style={{ marginBottom: 0, flex: 1 }}
                  placeholder="Describe this snapshot..."
                  value={versionSummary}
                  onChange={(e) => setVersionSummary(e.target.value)}
                />
                <button
                  type="button"
                  onClick={async () => {
                    setError('');
                    try {
                      await api.post(`/versions/${mindMapId}`, { changeSummary: versionSummary || 'Snapshot' });
                      setVersionSummary('');
                      setStatusMsg('Snapshot saved.');
                      await loadWorkspace();
                    } catch (err) {
                      setError(getErrorMessage(err));
                    }
                  }}
                >
                  Save Snapshot
                </button>
              </div>
            )}
            {versions.length === 0 ? (
              <p className="muted">No snapshots saved yet.</p>
            ) : (
              versions.map((v) => (
                <div className="list-item" key={v._id}>
                  <span>
                    <span className="badge" style={{ marginRight: '0.5rem' }}>v{v.versionNumber}</span>
                    {v.changeSummary}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="card">
            <h3 className="card-title">Collaborators ({collaborators.length})</h3>
            <p className="card-subtitle">Manage view and edit access for your team.</p>

            {collaborators.length === 0 ? (
              <p className="muted">Only you have access right now.</p>
            ) : (
              collaborators.map((c) => (
                <div className="list-item" key={c.userId?._id || c.userId}>
                  <span style={{ fontSize: '0.9rem' }}>{c.userId?.email || c.userId}</span>
                  <span className="badge">{c.role}</span>
                </div>
              ))
            )}

            {mapData?.effectiveRole === 'owner' && (
              <div className="row" style={{ marginTop: '0.6rem', marginBottom: '1rem' }}>
                <input
                  style={{ marginBottom: 0, flex: 1 }}
                  placeholder="Collaborator email..."
                  value={collabEmail}
                  onChange={(e) => setCollabEmail(e.target.value)}
                />
                <select
                  style={{ width: 115, marginBottom: 0 }}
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
                      setStatusMsg('Collaborator added.');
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

            <hr className="divider" />
            <h3 className="card-title">Comments ({comments.length})</h3>
            <div className="row" style={{ marginBottom: '0.8rem' }}>
              <input
                style={{ marginBottom: 0, flex: 1 }}
                placeholder="Write a comment or note..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
              />
              <button
                type="button"
                onClick={async () => {
                  if (!commentText.trim()) return;
                  setError('');
                  try {
                    await api.post('/comments', { mindMapId, content: commentText });
                    setCommentText('');
                    await loadWorkspace();
                  } catch (err) {
                    setError(getErrorMessage(err));
                  }
                }}
              >
                Post
              </button>
            </div>
            {comments.length === 0 ? (
              <p className="muted">No comments yet. Start the discussion!</p>
            ) : (
              comments.map((cm) => (
                <div className="list-item" key={cm._id} style={{ justifyContent: 'flex-start' }}>
                  <div className="avatar sm">{(cm.userId?.name || 'U').slice(0, 1).toUpperCase()}</div>
                  <div>
                    <strong style={{ fontSize: '0.86rem' }}>{cm.userId?.name || 'User'}</strong>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{cm.content}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
