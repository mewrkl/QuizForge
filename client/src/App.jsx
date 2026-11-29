import { useRef, useState } from 'react';
import { generateQuiz, fileToBase64 } from './api.js';
import NoteInput from './components/NoteInput.jsx';
import StreamBox from './components/StreamBox.jsx';
import QuizView from './components/QuizView.jsx';
import { AlertIcon, LogoMark, RefreshIcon } from './components/icons.jsx';

const SAMPLE_NOTES = `Ideal Gas Law: PV = nRT
P = pressure (atm), V = volume (L), n = moles, R = 0.0821 L·atm/(mol·K), T = temperature in kelvin (K = °C + 273).
Boyle's law: at constant n and T, P1V1 = P2V2, so pressure and volume are inversely proportional.
Charles's law: at constant n and P, V1/T1 = V2/T2.
At STP (0 °C, 1 atm), one mole of an ideal gas occupies 22.4 L.`;

export default function App() {
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [streamText, setStreamText] = useState('');
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState('');
  const [requested, setRequested] = useState(5);
  const abortRef = useRef(null);
  const lastRequestRef = useRef(null);
  const resultsRef = useRef(null);

  async function handleGenerate(request) {
    lastRequestRef.current = request;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setStreamText('');
    setQuiz(null);
    setError('');
    setRequested(request.numQuestions);

    // On phones the results sit below the form: bring them into view.
    if (window.matchMedia('(max-width: 900px)').matches) {
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ block: 'start' }));
    }

    try {
      const image = request.imageFile ? await fileToBase64(request.imageFile) : undefined;
      const result = await generateQuiz(
        { notes: request.notes, image, numQuestions: request.numQuestions, difficulty: request.difficulty },
        setStreamText,
        controller.signal,
      );
      setQuiz(result);
      setStatus('done');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message || 'Something went wrong.');
      setStatus('error');
    }
  }

  function handleCancel() {
    abortRef.current?.abort();
    setStatus(quiz ? 'done' : 'idle');
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark"><LogoMark /></span>
            QuizForge
          </div>
          <span className="chip">SDG 4 · Quality Education</span>
          <span className="topbar-meta">Powered by Gemini in Google AI Studio</span>
        </div>
      </header>

      <main className="page">
        <div className="page-head">
          <h1>Turn your lecture notes into a practice quiz</h1>
          <p>Paste your notes or add a photo of them. Gemini writes multiple-choice questions with step-by-step explanations, then checks your answers.</p>
        </div>

        <div className="layout">
          <div className="input-col">
            <NoteInput
              notes={notes}
              onNotesChange={setNotes}
              onSubmit={handleGenerate}
              onCancel={handleCancel}
              loading={status === 'loading'}
              hasQuiz={status === 'done' && quiz?.status === 'ok'}
            />
          </div>

          <section className="results" ref={resultsRef} aria-live="polite" aria-label="Quiz">
            {status === 'idle' && !quiz && (
              <div className="state-box">
                <h2>No quiz yet</h2>
                <p>Add your notes and select Generate quiz. Your questions and explanations appear here.</p>
                <button type="button" className="btn" onClick={() => setNotes(SAMPLE_NOTES)}>
                  Try sample notes
                </button>
                <div className="steps">
                  <div className="step"><b>1</b><span>Paste notes or add a photo</span></div>
                  <div className="step"><b>2</b><span>Answer the questions</span></div>
                  <div className="step"><b>3</b><span>Check your score and read why</span></div>
                </div>
              </div>
            )}

            {status === 'loading' && <StreamBox text={streamText} requested={requested} />}

            {status === 'error' && (
              <div className="alert" role="alert">
                <AlertIcon size={20} />
                <div>
                  <h2>Couldn't create a quiz</h2>
                  <p>{error}</p>
                  <button type="button" className="btn" onClick={() => handleGenerate(lastRequestRef.current)}>
                    <RefreshIcon /> Try again
                  </button>
                </div>
              </div>
            )}

            {quiz && status !== 'loading' && <QuizView quiz={quiz} />}
          </section>
        </div>
      </main>

      <footer className="footer">
        QuizForge uses Gemini through Google AI Studio. AI can make mistakes, so check answers against your notes.
      </footer>
    </>
  );
}
