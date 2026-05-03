/*
import { useEffect, useState } from 'react';
import { Activity, Send } from 'lucide-react';
import Dashboard from './pages/Dashboard.jsx';
import IncidentDetail from './pages/IncidentDetail.jsx';
import RCAForm from './pages/RCAForm.jsx';
import { getIncidents, getIncident, updateStatus, updateOwner, submitRCA, sendSignal } from './api.js';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadIncidents = async () => {
    try {
      const data = await getIncidents();
      setIncidents(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadDetail = async (id) => {
    if (!id) return;
    try {
      const data = await getIncident(id);
      setDetail(data);
      setSelectedId(id);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadIncidents();
    const timer = setInterval(loadIncidents, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (selectedId) loadDetail(selectedId);
  }, [selectedId]);

  const handleStatus = async (status) => {
    try {
      await updateStatus(selectedId, status);
      setMessage(`Status updated to ${status}`);
      setError('');
      await loadIncidents();
      await loadDetail(selectedId);
    } catch (err) {
      setMessage('');
      setError(err.message);
    }
  };

  const handleOwner = async (owner) => {
    try {
      await updateOwner(selectedId, owner);
      setMessage(`Owner assigned to ${owner}`);
      setError('');
      await loadIncidents();
      await loadDetail(selectedId);
    } catch (err) {
      setMessage('');
      setError(err.message);
    }
  };

  const handleRCA = async (payload) => {
    try {
      const data = await submitRCA(selectedId, payload);
      setMessage(`RCA submitted. MTTR: ${Math.round(data.mttr_seconds / 60)} minutes`);
      setError('');
      await loadIncidents();
      await loadDetail(selectedId);
    } catch (err) {
      setMessage('');
      setError(err.message);
    }
  };

  const createDemoSignal = async () => {
    try {
      await sendSignal({
        component_id: 'CACHE_CLUSTER_01',
        component_type: 'CACHE',
        message: 'Cache node not responding',
        metadata: { source: 'frontend-demo' },
      });
      setMessage('Demo signal sent. Wait a few seconds for worker processing.');
      setError('');
      setTimeout(loadIncidents, 2500);
    } catch (err) {
      setMessage('');
      setError(err.message);
    }
  };

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <h1><Activity size={28} /> Incident Management System</h1>
          <p>FastAPI · Kafka · PostgreSQL · Redis · React</p>
        </div>
        <button className="primary" onClick={createDemoSignal}><Send size={16} /> Send Demo Signal</button>
      </header>
      {message ? <div className="success top-message">{message}</div> : null}
      {error ? <div className="error top-message">{error}</div> : null}
      <div className="layout">
        <Dashboard incidents={incidents} onSelect={loadDetail} />
        <IncidentDetail detail={detail} onStatus={handleStatus} onOwner={handleOwner} error={error} />
        <RCAForm selectedId={selectedId} detail={detail} onSubmit={handleRCA} message={message} />
      </div>
    </main>
  );
}
*/
import { useEffect, useMemo, useState } from "react";
import "./style.css";

const API_BASE = "http://localhost:8000";

function getSeverityClass(severity) {
  if (severity === "P0") return "sev-p0";
  if (severity === "P1") return "sev-p1";
  if (severity === "P2") return "sev-p2";
  return "sev-p3";
}

function getStatusClass(status) {
  const value = (status || "").toLowerCase();
  return `status-${value}`;
}

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [incidentDetail, setIncidentDetail] = useState(null);
  const [owner, setOwner] = useState("");
  const [isEditingOwner, setIsEditingOwner] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [rcaForm, setRcaForm] = useState({
    root_cause_category: "Infrastructure",
    summary: "",
    start_time: "",
    end_time: "",
    fix_applied: "",
    prevention_steps: "",
  });

  const loadIncidents = async () => {
    try {
      const res = await fetch(`${API_BASE}/incidents`);
      const data = await res.json();
      setIncidents(data);

      if (!selectedIncident && data.length > 0) {
        setSelectedIncident(data[0]);
      }
    } catch (err) {
      setError("Failed to load incidents.");
    }
  };

  const loadIncidentDetail = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/incidents/${id}`);
      const data = await res.json();
      setIncidentDetail(data);
      if (!isEditingOwner) {
  setOwner(data?.incident?.owner || "");
}
    } catch (err) {
      setError("Failed to load incident detail.");
    }
  };

  useEffect(() => {
    loadIncidents();
    const timer = setInterval(loadIncidents, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (selectedIncident?.id) {
      loadIncidentDetail(selectedIncident.id);
    }
  }, [selectedIncident]);

  const handleSelectIncident = (incident) => {
    setSelectedIncident(incident);
    setMessage("");
    setError("");
  };

  const handleStatusUpdate = async (status) => {
    if (!selectedIncident) return;

    try {
      const res = await fetch(`${API_BASE}/incidents/${selectedIncident.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Failed to update status.");
        return;
      }

      setMessage(`Status updated to ${status}`);
      setError("");
      await loadIncidents();
      await loadIncidentDetail(selectedIncident.id);
    } catch (err) {
      setError("Failed to update incident status.");
    }
  };

  const handleAssignOwner = async () => {
    if (!selectedIncident) return;

    try {
      const res = await fetch(`${API_BASE}/incidents/${selectedIncident.id}/owner`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Failed to assign owner.");
        return;
      }

      setMessage("Owner assigned successfully");
      setError("");
      setIsEditingOwner(false);
      await loadIncidents();
      await loadIncidentDetail(selectedIncident.id);
    } catch (err) {
      setError("Failed to assign owner.");
    }
  };

  const handleRcaChange = (e) => {
    const { name, value } = e.target;
    setRcaForm((prev) => ({ ...prev, [name]: value }));
  };

const handleSubmitRca = async (e) => {
  e.preventDefault();

  if (!selectedIncident) {
    setError("Please select an incident first.");
    return;
  }

  try {
    const payload = {
      ...rcaForm,
      start_time: new Date(rcaForm.start_time).toISOString(),
      end_time: new Date(rcaForm.end_time).toISOString(),
    };

    const res = await fetch(`${API_BASE}/incidents/${selectedIncident.id}/rca`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.detail || "Failed to submit RCA.");
      setMessage("");
      return;
    }

    setMessage(`RCA submitted successfully. MTTR: ${Math.round(data.mttr_seconds / 60)} minutes`);
    setError("");

    await loadIncidents();
    await loadIncidentDetail(selectedIncident.id);
  } catch (err) {
    setError("Failed to submit RCA. Please check start time, end time, and required fields.");
    setMessage("");
  }
};

  const handleSendDemoSignal = async () => {
    try {
      await fetch(`${API_BASE}/signals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          component_id: "CACHE_CLUSTER_01",
          component_type: "CACHE",
          message: "Cache node not responding",
        }),
      });

      setMessage("Demo signal sent");
      setTimeout(() => loadIncidents(), 1200);
    } catch (err) {
      setError("Failed to send demo signal.");
    }
  };

  const detailIncident = incidentDetail?.incident;
  const rawSignals = incidentDetail?.raw_signals || [];
  const timeline = incidentDetail?.status_history || [];
  const rca = incidentDetail?.rca || null;

  return (
    <div className="app-shell">
      <div className="topbar">
        <div>
          <h1>Incident Management System</h1>
          <p>Real-time incident operations dashboard for tracking alerts, ownership, RCA, and closure workflow.</p>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={handleSendDemoSignal}>
            Send Demo Signal
          </button>
        </div>
      </div>

      {message && <div className="banner-success">{message}</div>}
      {error && <div className="banner-error">{error}</div>}

      <div className="layout">
        <div className="left-column">
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Live Incident Feed</h2>
                <p className="panel-subtitle">Active incidents sorted by severity.</p>
              </div>
            </div>

            <div className="feed-list">
              {incidents.length === 0 ? (
                <div className="empty-state">No incidents yet. Send a signal to start testing the dashboard.</div>
              ) : (
                incidents.map((incident) => (
                  <div
                    key={incident.id}
                    className={`incident-card ${selectedIncident?.id === incident.id ? "active" : ""}`}
                    onClick={() => handleSelectIncident(incident)}
                  >
                    <div className="card-top">
                      <span className={`severity-pill ${getSeverityClass(incident.severity)}`}>{incident.severity}</span>
                      <span className={`badge ${getStatusClass(incident.status)}`}>{incident.status}</span>
                    </div>

                    <h3 className="card-title">{incident.component_id}</h3>

                    <div className="card-meta">
                      <div>{incident.component_type} • {incident.alert_type || "ALERT"}</div>
                      <div>Owner: {incident.owner || "Unassigned"}</div>
                      <div>Signals linked: {incident.signal_count}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">RCA Form</h2>
                <p className="panel-subtitle">Complete the RCA before closing the incident.</p>
              </div>
            </div>

            <form className="form-grid" onSubmit={handleSubmitRca}>
              <label className="form-label">
                Root Cause Category
                <select
                  name="root_cause_category"
                  value={rcaForm.root_cause_category}
                  onChange={handleRcaChange}
                >
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Application">Application</option>
                  <option value="Database">Database</option>
                  <option value="Network">Network</option>
                  <option value="Capacity">Capacity</option>
                </select>
              </label>

              <label className="form-label">
                RCA Summary
                <textarea
                  name="summary"
                  value={rcaForm.summary}
                  onChange={handleRcaChange}
                  placeholder="Brief summary of what happened and why..."
                />
              </label>

              <div className="form-row-2">
                <label className="form-label">
                  Incident Start Time
                  <input
                    type="datetime-local"
                    name="start_time"
                    value={rcaForm.start_time}
                    onChange={handleRcaChange}
                  />
                </label>

                <label className="form-label">
                  Incident End Time
                  <input
                    type="datetime-local"
                    name="end_time"
                    value={rcaForm.end_time}
                    onChange={handleRcaChange}
                  />
                </label>
              </div>

              <label className="form-label">
                Fix Applied
                <textarea
                  name="fix_applied"
                  value={rcaForm.fix_applied}
                  onChange={handleRcaChange}
                  placeholder="Describe the fix that was applied..."
                />
              </label>

              <label className="form-label">
                Prevention Steps
                <textarea
                  name="prevention_steps"
                  value={rcaForm.prevention_steps}
                  onChange={handleRcaChange}
                  placeholder="Describe actions to prevent recurrence..."
                />
              </label>

              <button className="btn btn-primary" type="submit">
                Submit RCA
              </button>
            </form>
          </section>
        </div>

        <div className="right-column">
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Incident Detail</h2>
                <p className="panel-subtitle">Detailed view, ownership, status actions, signals, and timeline.</p>
              </div>
            </div>

            {!detailIncident ? (
              <div className="empty-state">Select an incident from the live feed to view details.</div>
            ) : (
              <>
                <div className="details-grid">
                  <div className="detail-item">
                    <span className="detail-item-label">Incident ID</span>
                    <div className="detail-item-value">{detailIncident.id}</div>
                  </div>

                  <div className="detail-item">
                    <span className="detail-item-label">Component</span>
                    <div className="detail-item-value">{detailIncident.component_id}</div>
                  </div>

                  <div className="detail-item">
                    <span className="detail-item-label">Type</span>
                    <div className="detail-item-value">{detailIncident.component_type}</div>
                  </div>

                  <div className="detail-item">
                    <span className="detail-item-label">Severity</span>
                    <div className="detail-item-value">
                      {detailIncident.severity} / {detailIncident.alert_type || "ALERT"}
                    </div>
                  </div>

                  <div className="detail-item">
                    <span className="detail-item-label">Status</span>
                    <div className="detail-item-value">
                      <span className={`badge ${getStatusClass(detailIncident.status)}`}>
                        {detailIncident.status}
                      </span>
                    </div>
                  </div>

                  <div className="detail-item">
                    <span className="detail-item-label">MTTR</span>
                    <div className="detail-item-value">
                      {detailIncident.mttr_seconds ? `${detailIncident.mttr_seconds} seconds` : "Not calculated"}
                    </div>
                  </div>
                </div>

                <div className="owner-row">
                 <input
                    type="text"
                    placeholder="Assign owner (example: SRE Team)"
                    value={owner}
                    onFocus={() => setIsEditingOwner(true)}
                    onChange={(e) => {
                      setIsEditingOwner(true);
                      setOwner(e.target.value);
                    }}
                />
                  <button className="btn btn-primary" onClick={handleAssignOwner}>
                    Assign Owner
                  </button>
                </div>

                <div className="action-row">
                  <button className="btn btn-secondary" onClick={() => handleStatusUpdate("ACKNOWLEDGED")}>
                    Acknowledge
                  </button>
                  <button className="btn btn-warning" onClick={() => handleStatusUpdate("INVESTIGATING")}>
                    Move to Investigating
                  </button>
                  <button className="btn btn-success" onClick={() => handleStatusUpdate("RESOLVED")}>
                    Move to Resolved
                  </button>
                  <button className="btn btn-danger" onClick={() => handleStatusUpdate("CLOSED")}>
                    Close
                  </button>
                </div>

                <h3 className="section-title">Timeline History</h3>
                <div className="timeline-list">
                  {timeline.length === 0 ? (
                    <div className="timeline-item">
                      <div className="timeline-main">No timeline history yet</div>
                    </div>
                  ) : (
                    timeline.map((item, index) => (
                      <div key={index} className="timeline-item">
                        <div className="timeline-main">
                          {item.old_status || "NONE"} → {item.new_status}
                        </div>
                        <div className="timeline-sub">{item.changed_at}</div>
                      </div>
                    ))
                  )}
                </div>

                <h3 className="section-title">Raw Signals</h3>
                <div className="signal-list">
                  {rawSignals.length === 0 ? (
                    <div className="signal-item">No raw signals found.</div>
                  ) : (
                    rawSignals.map((signal) => (
                      <div key={signal.id} className="signal-item">
                        <div className="timeline-main">{signal.component_id}</div>
                        <div className="signal-sub">{signal.message}</div>
                      </div>
                    ))
                  )}
                </div>

                {rca && (
                  <>
                    <h3 className="section-title">Submitted RCA</h3>
                    <div className="signal-item">
                      <div className="timeline-main">{rca.root_cause_category}</div>
                      <div className="signal-sub">{rca.summary}</div>
                    </div>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}