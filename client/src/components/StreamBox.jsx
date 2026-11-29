import { useEffect, useRef } from 'react';
import { ChevronIcon, CodeIcon } from './icons.jsx';

// Loading state: real progress from the streamed JSON, the live stream itself,
// and skeleton cards shaped like the quiz that is coming.
export default function StreamBox({ text, requested }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [text]);

  const written = Math.min((text.match(/"question"\s*:/g) || []).length, requested);
  const status = !text
    ? 'Reading your notes…'
    : written === 0
      ? 'Finding the key concepts…'
      : `Writing question ${written} of ${requested}…`;

  return (
    <div>
      <div className="card progress-card" role="status">
        <div className="progress-head">
          <span className="spinner" aria-hidden="true" />
          {status}
          <span className="hint">{written}/{requested}</span>
        </div>
        <div className="bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${Math.max(0.04, written / requested)})` }} />
        </div>

        <details className="live" open>
          <summary>
            <ChevronIcon className="chev" />
            <CodeIcon /> Live response from Gemini
          </summary>
          <pre ref={ref} className="code">{text || 'Waiting for the first response…'}</pre>
        </details>
      </div>

      <div className="skeleton-list" aria-hidden="true">
        {[0, 1].map((i) => (
          <div key={i} className="card skeleton-card">
            <div className="sk" style={{ width: '30%' }} />
            <div className="sk title" />
            <div className="sk row" />
            <div className="sk row" />
            <div className="sk row" />
          </div>
        ))}
      </div>
    </div>
  );
}
