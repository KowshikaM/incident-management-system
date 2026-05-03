import { useEffect, useState } from 'react';

function toLocalInputValue(date = new Date()) {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export default function RCAForm({ selectedId, detail, onSubmit, message }) {
  const [form, setForm] = useState({
    root_cause_category: 'Infrastructure',
    summary: 'Repeated failure signals were correlated into one incident and investigated by the owner.',
    fix_applied: 'Restarted affected service and verified recovery.',
    prevention_steps: 'Added monitoring alert and documented runbook steps.',
    start_time: toLocalInputValue(new Date(Date.now() - 30 * 60000)),
    end_time: toLocalInputValue(new Date()),
  });

  useEffect(() => {
    if (detail?.incident?.start_time) {
      setForm((current) => ({
        ...current,
        start_time: toLocalInputValue(new Date(detail.incident.start_time)),
      }));
    }
  }, [detail?.incident?.id]);

  const update = (key, value) => setForm({ ...form, [key]: value });

  const submit = (event) => {
    event.preventDefault();
    onSubmit({
      ...form,
      start_time: new Date(form.start_time).toISOString(),
      end_time: new Date(form.end_time).toISOString(),
    });
  };

  return (
    <section className="panel">
      <h2>RCA Form</h2>
      <p className="muted">Incident must have complete RCA before closing.</p>
      {message ? <div className="success">{message}</div> : null}
      {!selectedId ? <p className="muted">Select an incident first.</p> : null}
      <form onSubmit={submit} className="form">
        <label>Root Cause Category
          <select value={form.root_cause_category} onChange={(e) => update('root_cause_category', e.target.value)}>
            <option>Infrastructure</option>
            <option>Database</option>
            <option>Cache</option>
            <option>Application</option>
            <option>Network</option>
          </select>
        </label>
        <label>RCA Summary
          <textarea value={form.summary} onChange={(e) => update('summary', e.target.value)} />
        </label>
        <label>Incident Start Time
          <input type="datetime-local" value={form.start_time} onChange={(e) => update('start_time', e.target.value)} />
        </label>
        <label>Incident End Time
          <input type="datetime-local" value={form.end_time} onChange={(e) => update('end_time', e.target.value)} />
        </label>
        <label>Fix Applied
          <textarea value={form.fix_applied} onChange={(e) => update('fix_applied', e.target.value)} />
        </label>
        <label>Prevention Steps
          <textarea value={form.prevention_steps} onChange={(e) => update('prevention_steps', e.target.value)} />
        </label>
        <button type="submit" disabled={!selectedId}>Submit RCA</button>
      </form>
    </section>
  );
}
