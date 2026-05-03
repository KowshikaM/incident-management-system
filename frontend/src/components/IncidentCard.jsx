import StatusBadge from './StatusBadge.jsx';

export default function IncidentCard({ incident, onSelect }) {
  return (
    <button className="incident-card" onClick={() => onSelect(incident.id)}>
      <div className="card-top">
        <span className={`severity severity-${incident.severity?.toLowerCase()}`}>{incident.severity}</span>
        <StatusBadge value={incident.status} />
      </div>
      <h3>{incident.component_id}</h3>
      <p>{incident.component_type} · {incident.alert_type}</p>
      <p className="muted">Owner: {incident.owner || 'Unassigned'}</p>
      <p className="muted">Signals linked: {incident.signal_count}</p>
      {incident.mttr_seconds ? <p className="muted">MTTR: {Math.round(incident.mttr_seconds / 60)} min</p> : null}
    </button>
  );
}
