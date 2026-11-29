import { LogoMark } from './icons.jsx';

// Quizlet pattern: sticky 64px bar on the page background, logo left, actions right.
export default function Header({ onHome, onRecent, onNewQuiz }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a
          href="/"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            onHome();
          }}
        >
          <span className="brand-mark"><LogoMark /></span>
          QuizForge
        </a>
        <nav className="topbar-actions" aria-label="Main">
          <button type="button" className="link-btn" onClick={onRecent}>Recent</button>
          <button type="button" className="btn btn-soft btn-sm" onClick={onNewQuiz}>New quiz</button>
        </nav>
      </div>
    </header>
  );
}
