import { useState } from 'react';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizView({ quiz, rawText }) {
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const questions = quiz.questions ?? [];

  if (quiz.status === 'rejected' || questions.length === 0) {
    return (
      <div className="alert" role="alert">
        <strong>No quiz this time.</strong>{' '}
        {quiz.rejection_reason || 'The notes did not contain enough STEM content to build a quiz.'}
      </div>
    );
  }

  const score = questions.filter((q, i) => answers[i] === q.correct_index).length;
  const allAnswered = Object.keys(answers).length === questions.length;

  return (
    <div className="quiz">
      <div className="quiz-head">
        <h2>{quiz.topic}</h2>
        <span className="badge">{quiz.subject_area}</span>
      </div>

      {quiz.input_quality !== 'clear' && (
        <div className="alert small">
          Some of your notes were hard to read ({quiz.input_quality}). {quiz.rejection_reason}
        </div>
      )}

      {quiz.key_concepts?.length > 0 && (
        <div className="concepts">
          <strong>Key concepts:</strong>
          <ul>{quiz.key_concepts.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      )}

      <ol className="questions">
        {questions.map((q, i) => {
          const picked = answers[i];
          return (
            <li key={i} className="question">
              <p>
                {q.question} <span className={`pill ${q.difficulty}`}>{q.difficulty}</span>
              </p>
              <div className="choices">
                {q.choices.map((choice, c) => {
                  let cls = 'choice';
                  if (checked && c === q.correct_index) cls += ' correct';
                  else if (checked && c === picked) cls += ' wrong';
                  else if (c === picked) cls += ' picked';
                  return (
                    <label key={c} className={cls}>
                      <input
                        type="radio"
                        name={`q${i}`}
                        checked={picked === c}
                        disabled={checked}
                        onChange={() => setAnswers({ ...answers, [i]: c })}
                      />
                      <b>{LETTERS[c]}.</b> {choice}
                    </label>
                  );
                })}
              </div>
              {checked && (
                <details className="explain" open={picked !== q.correct_index}>
                  <summary>Explanation</summary>
                  <ol>{q.explanation_steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
                </details>
              )}
            </li>
          );
        })}
      </ol>

      <div className="actions">
        {!checked ? (
          <button className="primary" disabled={!allAnswered} onClick={() => setChecked(true)}>
            {allAnswered ? 'Check answers' : `Answer all ${questions.length} questions`}
          </button>
        ) : (
          <>
            <div className="score">Score: {score} / {questions.length}</div>
            <button onClick={() => { setAnswers({}); setChecked(false); }}>Try again</button>
          </>
        )}
        <button className="link" onClick={() => setShowRaw(!showRaw)}>
          {showRaw ? 'Hide' : 'Show'} raw JSON
        </button>
      </div>
      {showRaw && <pre className="stream-box">{JSON.stringify(quiz, null, 2) || rawText}</pre>}
    </div>
  );
}
