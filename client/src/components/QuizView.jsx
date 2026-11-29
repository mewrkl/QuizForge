import { useState } from 'react';
import { AlertIcon, CheckIcon, CodeIcon, RefreshIcon, XIcon } from './icons.jsx';

const LETTERS = ['A', 'B', 'C', 'D'];
const DIFFICULTY_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

function scoreMessage(score, total) {
  if (score === total) return 'Perfect score. You know this topic well.';
  if (score / total >= 0.6) return 'Good work. Read the explanations for the ones you missed.';
  return 'Keep going. Read each explanation, then try again.';
}

export default function QuizView({ quiz }) {
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const questions = quiz.questions ?? [];

  if (quiz.status === 'rejected' || questions.length === 0) {
    return (
      <div className="alert notice" role="alert">
        <AlertIcon size={20} />
        <div>
          <h2>These notes can't be turned into a quiz</h2>
          <p>{quiz.rejection_reason || 'The notes did not contain enough STEM content to build a quiz.'}</p>
          <p>QuizForge works with STEM study material, such as math, physics, chemistry, biology, engineering or computer science notes.</p>
        </div>
      </div>
    );
  }

  const total = questions.length;
  const answered = Object.keys(answers).length;
  const score = questions.filter((q, i) => answers[i] === q.correct_index).length;

  function reset() {
    setAnswers({});
    setChecked(false);
  }

  return (
    <div className="quiz">
      <div className="card quiz-head">
        <div className="quiz-head-top">
          {quiz.subject_area && <span className="chip">{quiz.subject_area}</span>}
          <span className="hint">{total} questions</span>
        </div>
        <h2>{quiz.topic}</h2>

        {quiz.key_concepts?.length > 0 && (
          <div className="concepts">
            <span className="eyebrow">Key concepts</span>
            <ul>{quiz.key_concepts.map((c) => <li key={c} className="chip">{c}</li>)}</ul>
          </div>
        )}

        {checked && (
          <div className="score" role="status">
            <div className="score-num">{score}<span> / {total}</span></div>
            <div className="score-text">{scoreMessage(score, total)}</div>
          </div>
        )}
      </div>

      {quiz.input_quality && quiz.input_quality !== 'clear' && (
        <div className="alert notice">
          <AlertIcon size={20} />
          <div>
            <h2>Some of your notes were hard to read</h2>
            <p>{quiz.rejection_reason || 'Questions were made only from the parts that could be read. A clearer photo will give better questions.'}</p>
          </div>
        </div>
      )}

      {questions.map((q, i) => {
        const picked = answers[i];
        const isRight = picked === q.correct_index;
        return (
          <div key={i} className="card question" role="radiogroup" aria-labelledby={`q${i}-text`}>
            <div className="question-meta">
              <span className="eyebrow">Question {i + 1} of {total}</span>
              {q.difficulty && <span className="chip">{DIFFICULTY_LABEL[q.difficulty] ?? q.difficulty}</span>}
            </div>
            <h3 id={`q${i}-text`}>{q.question}</h3>

            <div className="choices">
              {q.choices.map((choice, c) => {
                let cls = 'choice';
                let mark = null;
                if (checked) {
                  cls += ' locked';
                  if (c === q.correct_index) { cls += ' correct'; mark = <CheckIcon size={18} />; }
                  else if (c === picked) { cls += ' wrong'; mark = <XIcon size={18} />; }
                  else cls += ' faded';
                } else if (c === picked) cls += ' picked';
                return (
                  <label key={c} className={cls}>
                    <input
                      type="radio"
                      name={`q${i}`}
                      checked={picked === c}
                      disabled={checked}
                      onChange={() => setAnswers({ ...answers, [i]: c })}
                    />
                    <span className="choice-letter">{LETTERS[c]}</span>
                    <span className="choice-text">{choice}</span>
                    {mark && (
                      <span className="choice-mark">
                        {mark}
                        <span className="sr-only">{c === q.correct_index ? 'Correct answer' : 'Your answer'}</span>
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            {checked && (
              <>
                <div className={`verdict ${isRight ? 'ok' : 'no'}`}>
                  {isRight ? <CheckIcon /> : <XIcon />}
                  {isRight ? 'Correct' : `Not quite. The answer is ${LETTERS[q.correct_index]}.`}
                </div>
                <div className="explain">
                  <span className="eyebrow">How to solve it</span>
                  <ol>{q.explanation_steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
                </div>
              </>
            )}
          </div>
        );
      })}

      <div className="quiz-footer">
        {!checked ? (
          <>
            <button type="button" className="btn btn-primary" disabled={answered < total} onClick={() => setChecked(true)}>
              {answered < total ? `Answer all questions (${answered}/${total})` : 'Check answers'}
            </button>
          </>
        ) : (
          <button type="button" className="btn" onClick={reset}>
            <RefreshIcon /> Try again
          </button>
        )}
        <button type="button" className="link" onClick={() => setShowRaw(!showRaw)}>
          {showRaw ? 'Hide' : 'Show'} JSON response
        </button>
      </div>

      {showRaw && (
        <div className="card card-body">
          <span className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CodeIcon /> Structured JSON from Gemini
          </span>
          <pre className="code">{JSON.stringify(quiz, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
