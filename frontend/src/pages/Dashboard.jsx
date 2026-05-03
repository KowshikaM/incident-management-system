import IncidentCard from '../components/IncidentCard.jsx';

export default function Dashboard({ incidents, onSelect }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Live Incident Feed</h2>
          <p>Active incidents sorted by severity.</p>
        </div>
      </div>
      <div className="grid">
        {incidents.length === 0 ? <p className="muted">No active incidents yet. Send sample signals to create incidents.</p> : null}
        {incidents.map((incident) => (
          <IncidentCard key={incident.id} incident={incident} onSelect={onSelect} />
        ))}
      </div>
    </section>
  );
}
