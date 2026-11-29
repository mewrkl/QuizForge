import { readProgress } from '../lib/streamProgress.js';
import { AlertIcon, RefreshIcon } from './icons.jsx';

// Live view of the quiz being written: topic and key ideas appear as they
// stream in, and the bar counts finished questions. No question spoilers.
export default function BuildingScreen({ streamText, total, error, onCancel, onRetry, onBack }) {
  if (error) {
    return (
      <main className="page page-narrow">
        <div className="card state-card" role="alert">
          <span className="state-icon state-icon-error"><AlertIcon size={22} /></span>
          <h1 className="state-title">We couldn't build your quiz</h1>
          <p className="state-body">{error}</p>
          <div className="state-actions">
            <button type="button" className="btn btn-primary" onClick={onRetry}><RefreshIcon /> Try again</button>
            <button type="button" className="btn btn-ghost" onClick={onBack}>Edit notes</button>
          </div>
        </div>
      </main>
    );
  }

  const { topic, keyIdeas, ready } = readProgress(streamText);
  const shown = Math.min(ready, total);
  const pct = Math.round((shown / total) * 100);

  return (
    <main className="page page-narrow">
      <div className="card building-card" aria-live="polite" aria-busy="true">
        <h1 className="building-title">Building your quiz…</h1>

        <dl className="building-facts">
          <div className={`fact${topic ? '' : ' is-pending'}`}>
            <dt>Topic</dt>
            <dd>{topic || <span className="sk sk-line" />}</dd>
          </div>
          <div className={`fact${keyIdeas.length ? '' : ' is-pending'}`}>
            <dt>Key ideas</dt>
            <dd>
              {keyIdeas.length ? (
                <ul className="chips">
                  {keyIdeas.map((k) => <li key={k} className="chip">{k}</li>)}
                </ul>
              ) : (
                <span className="sk sk-chips"><span /><span /><span /></span>
              )}
            </dd>
          </div>
        </dl>

        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={shown} aria-label="Questions ready">
          <div className="progress-fill" style={{ '--pct': Math.max(pct, 4) }} />
        </div>
        <p className="building-count"><strong>{shown} of {total}</strong> ready</p>

        <button type="button" className="btn btn-ghost building-cancel" onClick={onCancel}>Cancel</button>
      </div>
    </main>
  );
}
