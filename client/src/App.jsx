import { useRef, useState } from 'react';
import { generateQuiz, fileToBase64 } from './api.js';
import NoteInput from './components/NoteInput.jsx';
import StreamBox from './components/StreamBox.jsx';
import QuizView from './components/QuizView.jsx';

export default function App() {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [streamText, setStreamText] = useState('');
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState('');
  const abortRef = useRef(null);

  async function handleGenerate({ notes, imageFile, numQuestions, difficulty }) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setStreamText('');
    setQuiz(null);
    setError('');

    try {
      const image = imageFile ? await fileToBase64(imageFile) : undefined;
      const result = await generateQuiz(
        { notes, image, numQuestions, difficulty },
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
    setStatus('idle');
  }

  return (
    <div className="app">
      <header className="header">
        <h1>QuizForge</h1>
        <p>Turn your lecture notes into practice quizzes with step-by-step explanations.</p>
        <span className="badge">SDG 4 · Quality Education</span>
      </header>

      <main className="layout">
        <section className="panel">
          <NoteInput onSubmit={handleGenerate} onCancel={handleCancel} loading={status === 'loading'} />
        </section>

        <section className="panel">
          {status === 'idle' && !quiz && (
            <div className="empty">Your quiz will appear here. Paste notes or upload a photo to start.</div>
          )}
          {status === 'loading' && <StreamBox text={streamText} />}
          {status === 'error' && (
            <div className="alert" role="alert">
              <strong>Couldn't make a quiz.</strong> {error}
            </div>
          )}
          {quiz && <QuizView quiz={quiz} rawText={streamText} />}
        </section>
      </main>

      <footer className="footer">Powered by Google AI Studio (Gemini API). AI can make mistakes, so check answers against your notes.</footer>
    </div>
  );
}
