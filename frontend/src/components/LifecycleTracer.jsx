import { useState } from 'react';

/**
 * LifecycleTracer — Live Visual Request Lifecycle Panel
 *
 * Shows students the exact 8-step journey of a single HTTP request:
 * React (Dining Room) -> Axios -> routes/api.php (Receptionist) ->
 * Controller (Head Chef) -> Eloquent Model (Pantry Manager) ->
 * MySQL (Vault) -> JSON Response (Plated Dish) -> React UI
 */
const LIFECYCLE_STEPS = [
  { step: 1, title: 'React UI', role: 'Dining Room' },
  { step: 2, title: 'HTTP / Axios', role: 'Order Ticket' },
  { step: 3, title: 'routes/api.php', role: 'Receptionist' },
  { step: 4, title: 'Controller', role: 'Head Chef' },
  { step: 5, title: 'Eloquent Model', role: 'Pantry Manager' },
  { step: 6, title: 'MySQL Vault', role: 'webdev2_app' },
  { step: 7, title: 'JSON Response', role: 'Plated Dish' },
  { step: 8, title: 'React Render', role: 'Served to User' },
];

function getStatusBadgeClass(status) {
  if (status === 200) return 'badge-200';
  if (status === 201) return 'badge-201';
  if (status === 422) return 'badge-422';
  if (status >= 200 && status < 300) return 'badge-200';
  return 'badge-err';
}

export default function LifecycleTracer({ trace }) {
  const [showRawJson, setShowRawJson] = useState(false);

  // If Laravel returned 422, the Head Chef (Step 4) stopped the request BEFORE touching MySQL (Steps 5-6)
  const stoppedAtValidation = trace?.status === 422;

  return (
    <section className="card tracer-card" aria-label="Live Request Lifecycle Tracer">
      <div className="tracer-header">
        <div>
          <span className="eyebrow">LIVE REQUEST LIFECYCLE TRACER</span>
          <h2 className="section-title">Restaurant Kitchen Flow (8 Steps)</h2>
        </div>

        {trace && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowRawJson((prev) => !prev)}
          >
            {showRawJson ? 'Hide Raw JSON Response' : 'Inspect Raw JSON Response'}
          </button>
        )}
      </div>

      {/* 8-Step Visual Pipeline */}
      <div className="pipeline-grid">
        {LIFECYCLE_STEPS.map((item) => {
          let stateClass = 'step-idle';

          if (trace) {
            if (trace.status === 0) {
              stateClass = item.step <= 2 ? 'step-error' : 'step-skipped';
            } else if (stoppedAtValidation) {
              if (item.step <= 3) stateClass = 'step-active';
              else if (item.step === 4) stateClass = 'step-blocked';
              else if (item.step === 5 || item.step === 6) stateClass = 'step-skipped';
              else stateClass = 'step-blocked';
            } else {
              stateClass = 'step-active';
            }
          }

          return (
            <div key={item.step} className={`pipeline-step ${stateClass}`}>
              <span className="step-num">{item.step}</span>
              <strong className="step-title">{item.title}</strong>
              <span className="step-role">{item.role}</span>
            </div>
          );
        })}
      </div>

      {/* Live Request Telemetry Bar */}
      {!trace ? (
        <div className="tracer-empty">
          Waiting for the first HTTP request from React to Laravel...
        </div>
      ) : (
        <div className="telemetry-bar">
          <div className="telemetry-main">
            <span className={`method-pill method-${trace.method.toLowerCase()}`}>
              {trace.method}
            </span>
            <code className="request-url">{trace.url}</code>
          </div>

          <div className="telemetry-meta">
            <span className={`status-badge ${getStatusBadgeClass(trace.status)}`}>
              {trace.status === 0 ? 'ERR' : trace.status} {trace.statusText}
            </span>
            <span className="latency-pill" title="Round-trip response time">
              {trace.durationMs} ms
            </span>
            <span className="timestamp-text">{trace.timestamp}</span>
          </div>
        </div>
      )}

      {stoppedAtValidation && (
        <div className="tracer-callout callout-danger">
          <strong>Validation Guard (422):</strong> The Head Chef (
          <code>ProductController@store</code>) rejected invalid ingredients{' '}
          <em>before</em> touching MySQL!
        </div>
      )}

      {showRawJson && trace && (
        <div className="json-viewer">
          <div className="json-viewer-header">
            <span>Plated Dish — Raw JSON Payload from Laravel</span>
            <span>Open F12 → Network → Fetch/XHR to compare</span>
          </div>
          <pre className="json-pre">{JSON.stringify(trace.data, null, 2)}</pre>
        </div>
      )}
    </section>
  );
}
