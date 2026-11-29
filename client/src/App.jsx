import { useEffect, useRef, useState } from 'react';
import { generateQuiz, fileToBase64 } from './api.js';
import { loadRecent, saveRecent } from './lib/recent.js';
import Header from './components/Header.jsx';
import HomeScreen from './components/HomeScreen.jsx';
import BuildingScreen from './components/BuildingScreen.jsx';
import QuizScreen from './components/QuizScreen.jsx';
import ResultsScreen from './components/ResultsScreen.jsx';
import { AlertIcon } from './components/icons.jsx';

const EMPTY_FORM = { tab: 'text', notes: '', photo: null, pdf: null, numQuestions: 5, difficulty: 'mixed' };
const MAX_AVOID = 30;

export default function App() {
  const [screen, setScreen] = useState('home'); // home | building | ready | quiz | results
  const [form, setForm] = useState(EMPTY_FORM);
  const [notice, setNotice] = useState(null);
  const [streamText, setStreamText] = useState('');
  const [buildError, setBuildError] = useState('');
  const [quiz, setQuiz] = useState(null);
  const [round, setRound] = useState(null); // { id, questions, label }
  const [answers, setAnswers] = useState([]);
  const [recent, setRecent] = useState(loadRecent);
  const [request, setRequest] = useState(null); // last payload, for retry and "new quiz from same notes"
  const abortRef = useRef(null);
  const recentRef = useRef(null);
  const seenRef = useRef([]); // question texts already shown for the current notes

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, round?.id]);

  async function build(payload) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setRequest(payload);
    setStreamText('');
    setBuildError('');
    setNotice(null);
    setScreen('building');

    try {
      const result = await generateQuiz(payload, setStreamText, controller.signal);
      if (result.status === 'rejected' || !result.questions?.length) {
        setNotice({
          title: "These notes can't be turned into a quiz",
          body: result.reason || 'Try notes from a class, a textbook, or your slides.',
        });
        setScreen('home');
        return;
      }
      seenRef.current = [...seenRef.current, ...result.questions.map((q) => q.question_text)].slice(-MAX_AVOID);
      setQuiz(result);
      setRound({ id: Date.now(), questions: result.questions, label: '' });
      setScreen(result.readability && result.readability !== 'clear' ? 'ready' : 'quiz');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setBuildError(err.message || 'Something went wrong. Please try again.');
    }
  }

  async function startFromForm() {
    const { tab, notes, photo, pdf, numQuestions, difficulty } = form;
    seenRef.current = [];
    let file;
    if (tab !== 'text') {
      try {
        file = await fileToBase64(tab === 'photo' ? photo : pdf);
      } catch (err) {
        setNotice({ title: "Couldn't read that file", body: err.message });
        return;
      }
    }
    build({ notes: tab === 'text' ? notes : '', file, numQuestions, difficulty, avoid: [] });
  }

  function goHome() {
    abortRef.current?.abort();
    setScreen('home');
  }

  function finish(roundAnswers) {
    setAnswers(roundAnswers);
    if (!round.label) {
      const score = round.questions.filter((q, i) => roundAnswers[i] === q.correct_index).length;
      setRecent(saveRecent({
        id: round.recentId ?? String(round.id),
        topic: quiz.topic,
        subject: quiz.subject,
        score,
        total: round.questions.length,
        date: new Date().toISOString(),
        quiz,
      }));
    }
    setScreen('results');
  }

  function retryMissed() {
    const missed = round.questions.filter((q, i) => answers[i] !== q.correct_index);
    setRound({ id: Date.now(), questions: missed, label: 'Retry missed' });
    setScreen('quiz');
  }

  function newQuizSameNotes() {
    build({ ...request, avoid: seenRef.current });
  }

  function openRecent(item) {
    setQuiz(item.quiz);
    setRequest(null);
    seenRef.current = item.quiz.questions.map((q) => q.question_text);
    // Retaking updates the same Recent entry instead of adding a duplicate.
    setRound({ id: Date.now(), questions: item.quiz.questions, label: '', recentId: item.id });
    setScreen('quiz');
  }

  function showRecent() {
    goHome();
    requestAnimationFrame(() => {
      recentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      recentRef.current?.focus({ preventScroll: true });
    });
  }

  function newQuiz() {
    setForm((f) => ({ ...EMPTY_FORM, tab: f.tab, numQuestions: f.numQuestions, difficulty: f.difficulty }));
    setNotice(null);
    goHome();
  }

  if (screen === 'quiz') {
    return (
      <QuizScreen
        key={round.id}
        questions={round.questions}
        roundLabel={round.label}
        onExit={goHome}
        onFinish={finish}
      />
    );
  }

  return (
    <div className="app">
      <Header onHome={goHome} onRecent={showRecent} onNewQuiz={newQuiz} />

      {screen === 'home' && (
        <HomeScreen
          form={form}
          setForm={setForm}
          onSubmit={startFromForm}
          recent={recent}
          onOpenRecent={openRecent}
          recentRef={recentRef}
          notice={notice}
        />
      )}

      {screen === 'building' && (
        <BuildingScreen
          streamText={streamText}
          total={request?.numQuestions ?? 5}
          error={buildError}
          onCancel={goHome}
          onRetry={() => build(request)}
          onBack={goHome}
        />
      )}

      {screen === 'ready' && (
        <main className="page page-narrow">
          <div className="card state-card">
            <span className="state-icon state-icon-warn"><AlertIcon size={22} /></span>
            <h1 className="state-title">Some of your notes were hard to read</h1>
            <p className="state-body">{quiz.reason || 'The questions only cover the parts that could be read. A clearer photo gives better questions.'}</p>
            <div className="state-actions">
              <button type="button" className="btn btn-primary" onClick={() => setScreen('quiz')}>
                Start quiz ({round.questions.length} questions)
              </button>
              <button type="button" className="btn btn-ghost" onClick={goHome}>Use different notes</button>
            </div>
          </div>
        </main>
      )}

      {screen === 'results' && (
        <ResultsScreen
          quiz={quiz}
          questions={round.questions}
          answers={answers}
          roundLabel={round.label}
          canMakeNew={Boolean(request)}
          onRetryMissed={retryMissed}
          onNewQuiz={newQuizSameNotes}
          onHome={goHome}
        />
      )}
    </div>
  );
}
