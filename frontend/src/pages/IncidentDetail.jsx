import { useState } from 'react';
import StatusBadge from '../components/StatusBadge.jsx';

const NEXT_ACTIONS = {
  OPEN: [{ label: 'Acknowledge', value: 'ACKNOWLEDGED' }],
  ACKNOWLEDGED: [{ label: 'Move to Investigating', value: 'INVESTIGATING' }],
  INVESTIGATING: [{ label: 'Move to Resolved', value: 'RESOLVED' }],
  RESOLVED: [{ label: 'Close', value: 'CLOSED' }],
  CLOSED: [],
};

export default function IncidentDetail({ detail, onStatus, onOwner, error }) {
  const [owner, setOwner] = useState('');

  if (!detail) {
    return <section className="panel"><p className="muted">Select an incident to view details.</p></section>;
  }

  const incident = detail.incident;
  const actions = NEXT_ACTIONS[incident.status] || [];

  const assignOwner = (event) => {
    event.preventDefault();
    onOwner(owner || 'SRE Team');
    setOwner('');
  };

  return (
    <section className="panel">
      <h2>Incident Detail</h2>
      {error ? <div className="error">{error}</div> : null}
      <div className="detail-box">
        <p><b>ID:</b> {incident.id}</p>
        <p><b>Component:</b> {incident.component_id}</p>
        <p><b>Type:</b> {incident.component_type}</p>
        <p><b>Severity:</b> {incident.severity} / {incident.alert_type}</p>
        <p><b>Status:</b> <StatusBadge value={incident.status} /></p>
        <p><b>Owner:</b> {incident.owner || 'Unassigned'}</p>
        <p><b>Signal Count:</b> {incident.signal_count}</p>
        <p><b>MTTR:</b> {incident.mttr_seconds ? `${Math.round(incident.mttr_seconds / 60)} minutes` : 'Not calculated'}</p>
      </div>

      <form className="owner-row" onSubmit={assignOwner}>
        <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Assign owner, e.g., SRE Team" />
        <button type="submit">Assign Owner</button>
      </form>

      <div className="actions">
        {actions.map((action) => (
          <button key={action.value} onClick={() => onStatus(action.value)}>{action.label}</button>
        ))}
      </div>

      <h3>Timeline History</h3>
      <div className="timeline-list">
        {(detail.status_history || []).length === 0 ? <p className="muted">No timeline events yet.</p> : null}
        {(detail.status_history || []).map((item) => (
          <div className="timeline-row" key={item.id}>
            <span>{item.old_status} → {item.new_status}</span>
            <small>{item.changed_at ? new Date(item.changed_at).toLocaleString() : ''}</small>
          </div>
        ))}
      </div>

      <h3>Raw Signals</h3>
      <div className="signals-list">
        {(detail.raw_signals || []).map((signal) => (
          <div className="signal-row" key={signal.id}>
            <b>{signal.component_id}</b>
            <span>{signal.message}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
