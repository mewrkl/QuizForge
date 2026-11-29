import { ChevronIcon } from './icons.jsx';
import { formatWhen } from '../lib/recent.js';

// React 19 passes `ref` to function components as a normal prop.
export default function RecentList({ items, onOpen, ref }) {
  return (
    <section className="recent" ref={ref} aria-labelledby="recent-title" tabIndex={-1}>
      <h2 id="recent-title" className="section-title">Recent quizzes</h2>
      {items.length === 0 ? (
        <p className="recent-empty">Quizzes you finish show up here, so you can take them again later.</p>
      ) : (
        <ul className="recent-list">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" className="recent-item" onClick={() => onOpen(item)}>
                <span className="recent-main">
                  <span className="recent-topic">{item.topic}</span>
                  <span className="recent-meta">{[item.subject, formatWhen(item.date)].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="recent-score">{item.score}/{item.total}</span>
                <ChevronIcon className="recent-chevron" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
