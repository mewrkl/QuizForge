import { CheckIcon, PrintIcon, RefreshIcon, XIcon } from './icons.jsx';

const LETTERS = ['A', 'B', 'C', 'D'];

function message(score, total) {
  if (score === total) return 'Perfect score. You know this one well.';
  if (score / total >= 0.6) return 'Good work. Review the ones you missed, then retry them.';
  return 'Keep going. Read each explanation, then retry the ones you missed.';
}

export default function ResultsScreen({ quiz, questions, answers, roundLabel, canMakeNew, onRetryMissed, onNewQuiz, onHome }) {
  const total = questions.length;
  const score = questions.filter((q, i) => answers[i] === q.correct_index).length;
  const missed = total - score;

  return (
    <main className="page page-narrow">
      <section className="card results-card">
        <p className="results-eyebrow">{roundLabel || 'Quiz complete'}</p>
        <h1 className="results-topic">{quiz.topic}</h1>
        <p className="results-score"><span>{score}</span> / {total}</p>
        <p className="results-message">{message(score, total)}</p>

        <div className="results-actions no-print">
          {missed > 0 && (
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={onRetryMissed}>
              <RefreshIcon /> Retry missed ({missed})
            </button>
          )}
          {canMakeNew && (
            <button type="button" className={`btn btn-lg btn-block ${missed > 0 ? 'btn-soft' : 'btn-primary'}`} onClick={onNewQuiz}>
              New quiz from same notes
            </button>
          )}
          <div className="results-row">
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}><PrintIcon /> Print</button>
            <button type="button" className="btn btn-ghost" onClick={onHome}>Home</button>
          </div>
        </div>
      </section>

      <section className="review no-print" aria-labelledby="review-title">
        <h2 id="review-title" className="section-title">Review</h2>
        <ol className="review-list">
          {questions.map((q, i) => {
            const right = answers[i] === q.correct_index;
            return (
              <li key={i} className="review-item">
                <details>
                  <summary>
                    <span className={`review-mark ${right ? 'is-right' : 'is-wrong'}`} aria-label={right ? 'Correct' : 'Wrong'}>
                      {right ? <CheckIcon size={14} strokeWidth={3} /> : <XIcon size={14} strokeWidth={3} />}
                    </span>
                    <span className="review-q">{q.question_text}</span>
                  </summary>
                  <div className="review-body">
                    {!right && answers[i] != null && (
                      <p><strong>Your answer:</strong> {LETTERS[answers[i]]}. {q.choices[answers[i]]}</p>
                    )}
                    <p><strong>Answer:</strong> {LETTERS[q.correct_index]}. {q.choices[q.correct_index]}</p>
                    <ol className="review-steps">{q.explanation_steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
        <p className="results-note">Double-check answers against your notes.</p>
      </section>

      {/* Print / save as PDF: questions first, answer key at the end. */}
      <section className="print-only" aria-hidden="true">
        <h1>{quiz.topic}</h1>
        <ol className="print-questions">
          {questions.map((q, i) => (
            <li key={i}>
              <p>{q.question_text}</p>
              <ol type="A">{q.choices.map((c, k) => <li key={k}>{c}</li>)}</ol>
            </li>
          ))}
        </ol>
        <h2>Answer key</h2>
        <ol className="print-key">
          {questions.map((q, i) => (
            <li key={i}>
              <strong>{LETTERS[q.correct_index]}</strong>: {q.explanation_steps.join(' ')}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
