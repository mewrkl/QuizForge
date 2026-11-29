import { useEffect, useRef } from 'react';

// Shows the live JSON stream from Gemini while the quiz is being generated.
export default function StreamBox({ text }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [text]);

  return (
    <div className="stream">
      <div className="loader" role="status">
        <span className="spinner" aria-hidden="true" />
        {text ? 'Gemini is writing your quiz…' : 'Reading your notes…'}
      </div>
      <pre ref={ref} className="stream-box" aria-live="polite">
        {text || ' '}
      </pre>
    </div>
  );
}
