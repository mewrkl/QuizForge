import { useEffect, useRef, useState } from 'react';
import { CheckIcon, XIcon } from './icons.jsx';

const LETTERS = ['A', 'B', 'C', 'D'];
const DIFFICULTY = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

// Duolingo pattern: close + progress bar on top, one question, big answer
// tiles, and a bottom bar that turns green or red with the explanation.
export default function QuizScreen({ questions, roundLabel, onExit, onFinish }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState([]); // choice index per question
  const actionRef = useRef(null);

  const q = questions[index];
  const total = questions.length;
  const isRight = picked === q.correct_index;
  const progress = ((index + (checked ? 1 : 0)) / total) * 100;

  function check() {
    if (picked === null || checked) return;
    setChecked(true);
    setAnswers((a) => [...a, picked]);
  }

  function next() {
    if (index + 1 < total) {
      setIndex(index + 1);
      setPicked(null);
      setChecked(false);
    } else {
      onFinish(answers);
    }
  }

  // Keyboard: 1–4 or A–D picks a choice, Enter checks / continues.
  useEffect(() => {
    function onKey(e) {
      if (e.target.closest('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const n = '1234'.indexOf(k) !== -1 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
      if (n !== -1 && !checked) {
        setPicked(n);
      } else if (k === 'enter' && e.target === document.body) {
        // Without this, focus moves to the Continue button during this same
        // keypress and the browser "clicks" it, skipping the feedback.
        e.preventDefault();
        (checked ? next : check)();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Move focus to the action button after checking so Enter continues.
  useEffect(() => {
    if (checked) actionRef.current?.focus();
  }, [checked]);

  const state = checked ? (isRight ? 'is-right' : 'is-wrong') : '';
  const wrongReason = checked && !isRight ? q.wrong_choice_reasons?.[picked] : '';

  return (
    <div className="quiz-shell">
      <div className="quiz-top">
        <button type="button" className="icon-btn icon-btn-lg" onClick={onExit} aria-label="Close quiz">
          <XIcon size={22} />
        </button>
        <div className="progress progress-quiz" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + (checked ? 1 : 0)} aria-label="Quiz progress">
          <div className="progress-fill" style={{ '--pct': progress }} />
        </div>
        <span className="quiz-count">{index + 1} / {total}</span>
      </div>

      <main className="quiz-body">
        <p className="quiz-eyebrow">
          {roundLabel ? `${roundLabel} · ` : ''}Question {index + 1}{q.difficulty ? ` · ${DIFFICULTY[q.difficulty] ?? q.difficulty}` : ''}
        </p>
        <h1 className="quiz-question" id={`q-${index}`}>{q.question_text}</h1>

        <div className="tiles" role="radiogroup" aria-labelledby={`q-${index}`}>
          {q.choices.map((choice, c) => {
            let cls = 'tile';
            if (checked) {
              if (c === q.correct_index) cls += ' is-correct';
              else if (c === picked) cls += ' is-wrong';
              else cls += ' is-faded';
            } else if (c === picked) cls += ' is-picked';
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={picked === c}
                className={cls}
                disabled={checked}
                onClick={() => setPicked(c)}
              >
                <span className="tile-key">{LETTERS[c]}</span>
                <span className="tile-text">{choice}</span>
                {checked && c === q.correct_index && <CheckIcon className="tile-mark" />}
                {checked && c === picked && c !== q.correct_index && <XIcon className="tile-mark" />}
              </button>
            );
          })}
        </div>
      </main>

      <div className={`quiz-bar ${state}`}>
        <div className="quiz-bar-inner">
          {checked && (
            <div className="feedback" role="status">
              <p className="feedback-title">
                <span className="feedback-icon">{isRight ? <CheckIcon size={16} strokeWidth={3} /> : <XIcon size={16} strokeWidth={3} />}</span>
                {isRight ? 'Correct!' : `Not quite. The answer is ${LETTERS[q.correct_index]}.`}
              </p>
              {wrongReason && <p className="feedback-reason"><strong>Why {LETTERS[picked]} is wrong:</strong> {wrongReason}</p>}
              <p className="feedback-label">How to get it</p>
              <ol className="feedback-steps">
                {q.explanation_steps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>
          )}
          <button
            ref={actionRef}
            type="button"
            className={`btn btn-lg quiz-action ${checked ? (isRight ? 'btn-success' : 'btn-danger') : 'btn-primary'}`}
            disabled={picked === null}
            onClick={checked ? next : check}
          >
            {checked ? (index + 1 < total ? 'Continue' : 'See results') : 'Check'}
          </button>
        </div>
      </div>
    </div>
  );
}
