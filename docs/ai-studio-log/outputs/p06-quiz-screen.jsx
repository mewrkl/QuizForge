import React, { useState } from 'react';

// --- STYLES (Plain CSS injected into document head) ---
const styles = `
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  }

  body {
    background-color: #F6F7FB;
    color: #282E3E;
  }

  .qs-app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    max-width: 800px;
    margin: 0 auto;
    padding: 16px;
    padding-bottom: 96px; /* space for sticky bottom bar */
  }

  /* Top Bar */
  .qs-topbar {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;
    padding-top: 8px;
  }

  .qs-close-btn {
    background: none;
    border: none;
    font-size: 1.25rem;
    font-weight: 700;
    color: #7A8194;
    cursor: pointer;
    padding: 4px 8px;
  }

  .qs-progress-container {
    flex: 1;
    height: 16px;
    background-color: #EAEFF8;
    border-radius: 8px;
    overflow: hidden;
  }

  .qs-progress-bar {
    height: 100%;
    background-color: #4255FF;
    border-radius: 8px;
    transition: width 0.3s ease;
  }

  /* Question Area */
  .qs-question-text {
    font-size: 1.2rem;
    font-weight: 700;
    line-height: 1.4;
    margin-bottom: 24px;
  }

  /* Choice Tiles */
  .qs-choices-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 24px;
  }

  .qs-choice-tile {
    display: flex;
    align-items: center;
    background-color: #FFFFFF;
    border: 2px solid #E1E4ED;
    /* Raised look via bottom border / shadow */
    border-bottom-width: 6px;
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    text-align: left;
    transition: all 0.15s ease;
    position: relative;
  }

  .qs-choice-tile:hover:not(:disabled) {
    border-color: #C5CBDA;
    background-color: #FAFAFC;
  }

  .qs-choice-tile.selected {
    border-color: #4255FF;
    background-color: #EAEFF8;
  }

  .qs-choice-tile.correct {
    border-color: #2E9563 !important;
    background-color: #EAF7F0 !important;
    color: #164D33;
  }

  .qs-choice-tile.incorrect {
    border-color: #FF4D4D !important;
    background-color: #FDF2F2 !important;
    color: #8C1D1D;
  }

  .qs-choice-label {
    width: 28px;
    height: 28px;
    background-color: #F6F7FB;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 0.85rem;
    margin-right: 14px;
    flex-shrink: 0;
    color: #7A8194;
  }

  .qs-choice-tile.selected .qs-choice-label {
    background-color: #4255FF;
    color: #FFFFFF;
  }

  .qs-choice-tile.correct .qs-choice-label {
    background-color: #2E9563;
    color: #FFFFFF;
  }

  .qs-choice-tile.incorrect .qs-choice-label {
    background-color: #FF4D4D;
    color: #FFFFFF;
  }

  .qs-choice-body {
    font-size: 1rem;
    font-weight: 500;
    flex: 1;
  }

  /* Explanation / Feedback Panel */
  .qs-feedback-panel {
    background-color: #FFFFFF;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 24px;
    box-shadow: 0 4px 20px rgba(40, 46, 62, 0.04);
    animation: fadeIn 0.3s ease forwards;
  }

  .qs-feedback-header {
    font-size: 1.1rem;
    font-weight: 700;
    margin-bottom: 12px;
  }

  .qs-feedback-header.correct { color: #2E9563; }
  .qs-feedback-header.incorrect { color: #FF4D4D; }

  .qs-reason-box {
    font-size: 0.95rem;
    font-weight: 500;
    margin-bottom: 16px;
    padding: 10px 14px;
    background-color: #FDF2F2;
    border-left: 4px solid #FF4D4D;
    border-radius: 4px;
    color: #8C1D1D;
  }

  .qs-steps-title {
    font-size: 0.85rem;
    font-weight: 600;
    color: #7A8194;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 8px;
  }

  .qs-steps-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-left: 18px;
    font-size: 0.95rem;
    color: #282E3E;
  }

  /* Bottom Sticky Action Bar */
  .qs-bottom-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: #FFFFFF;
    padding: 16px;
    border-top: 1px solid #E1E4ED;
    display: flex;
    justify-content: center;
    z-index: 100;
  }

  .qs-action-inner {
    width: 100%;
    max-width: 800px;
  }

  .qs-action-btn {
    width: 100%;
    height: 48px;
    background-color: #4255FF;
    color: #FFFFFF;
    border: none;
    border-radius: 24px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s;
  }

  .qs-action-btn.correct-state {
    background-color: #2E9563;
  }

  .qs-action-btn.incorrect-state {
    background-color: #FF4D4D;
  }

  .qs-action-btn:disabled {
    background-color: #E1E4ED;
    color: #9499A8;
    cursor: not-allowed;
  }

  /* Results Screen */
  .qs-results-card {
    background-color: #FFFFFF;
    border-radius: 16px;
    padding: 24px;
    text-align: center;
    box-shadow: 0 4px 20px rgba(40, 46, 62, 0.04);
    margin-bottom: 24px;
  }

  .qs-score-badge {
    font-size: 2.5rem;
    font-weight: 800;
    color: #4255FF;
    margin-bottom: 8px;
  }

  .qs-results-title {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 20px;
  }

  .qs-results-breakdown {
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 24px;
  }

  .qs-result-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    background-color: #F6F7FB;
    border-radius: 10px;
    font-size: 0.9rem;
  }

  .qs-result-item.correct { border-left: 4px solid #2E9563; }
  .qs-result-item.incorrect { border-left: 4px solid #FF4D4D; }

  .qs-results-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .qs-btn-secondary {
    width: 100%;
    height: 48px;
    background-color: #EAEFF8;
    color: #4255FF;
    border: none;
    border-radius: 24px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
  }

  .qs-btn-outline {
    width: 100%;
    height: 48px;
    background-color: transparent;
    color: #7A8194;
    border: 1px solid #E1E4ED;
    border-radius: 24px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;

// --- SAMPLE DATA ---
const sampleQuizData = {
  questions: [
    {
      question_text: "What is the primary energy currency of the cell produced during cellular respiration?",
      choices: ["Glucose", "ATP", "NADH", "Pyruvate"],
      correct_index: 1,
      explanation_steps: [
        "Cellular respiration breaks down glucose in multiple stages.",
        "Glycolysis and the Krebs cycle harvest electrons.",
        "The electron transport chain drives ATP synthase to produce large amounts of ATP."
      ],
      wrong_choice_reasons: [
        "Glucose is the starting fuel molecule, not the direct energy currency utilized by cellular machinery.",
        "",
        "NADH acts as an electron carrier rather than the primary direct energy source for work.",
        "Pyruvate is an intermediate breakdown product created during glycolysis before entering the mitochondria."
      ]
    },
    {
      question_text: "Which organelle is commonly referred to as the powerhouse of the eukaryotic cell?",
      choices: ["Endoplasmic Reticulum", "Golgi Apparatus", "Mitochondria", "Ribosome"],
      correct_index: 2,
      explanation_steps: [
        "Eukaryotic cells contain specialized compartments called organelles.",
        "The mitochondria houses the machinery for oxidative phosphorylation.",
        "It generates nearly all of the cell's supply of ATP."
      ],
      wrong_choice_reasons: [
        "The endoplasmic reticulum is responsible for protein and lipid synthesis.",
        "The Golgi apparatus modifies, sorts, and packages proteins for secretion.",
        "",
        "Ribosomes are responsible for translating mRNA into polypeptide chains (protein synthesis)."
      ]
    }
  ]
};

// --- COMPONENT ---
export default function QuizScreen({ quizData = sampleQuizData }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]); // Stores { questionIdx, choiceIdx, isCorrect }
  const [isFinished, setIsFinished] = useState(false);

  const currentQ = quizData.questions[currentIndex];
  const progressPercent = ((currentIndex) / quizData.questions.length) * 100;

  // Handle selecting an option
  const handleSelect = (index) => {
    if (isSubmitted) return;
    setSelectedChoice(index);
  };

  // Handle Action Button click ('Check' -> 'Continue')
  const handleActionClick = () => {
    if (!isSubmitted) {
      // Submit / Check phase
      setIsSubmitted(true);
      const correct = selectedChoice === currentQ.correct_index;
      setUserAnswers(prev => [...prev, { questionIdx: currentIndex, choiceIdx: selectedChoice, isCorrect: correct }]);
    } else {
      // Continue phase
      if (currentIndex + 1 < quizData.questions.length) {
        setCurrentIndex(prev => prev + 1);
        setSelectedChoice(null);
        setIsSubmitted(false);
      } else {
        setIsFinished(true);
      }
    }
  };

  // Restart / Reset options
  const handleRetryMissed = () => {
    // For simplicity in prototype, just restarts the quiz
    setCurrentIndex(0);
    setSelectedChoice(null);
    setIsSubmitted(false);
    setUserAnswers([]);
    setIsFinished(false);
  };

  const labels = ['A', 'B', 'C', 'D'];

  if (isFinished) {
    const correctCount = userAnswers.filter(a => a.isCorrect).length;
    const scorePercentage = Math.round((correctCount / quizData.questions.length) * 100);

    return (
      <div className="qs-app">
        <style>{styles}</style>
        <div className="qs-results-card">
          <div className="qs-score-badge">{scorePercentage}%</div>
          <h2 className="qs-results-title">Quiz Completed!</h2>

          <div className="qs-results-breakdown">
            {quizData.questions.map((q, idx) => {
              const ans = userAnswers[idx];
              const isCorrect = ans ? ans.isCorrect : false;
              return (
                <div key={idx} className={`qs-result-item ${isCorrect ? 'correct' : 'incorrect'}`}>
                  <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '220px' }}>
                    {idx + 1}. {q.question_text}
                  </span>
                  <span style={{ fontWeight: 700, color: isCorrect ? '#2E9563' : '#FF4D4D' }}>
                    {isCorrect ? 'Right' : 'Wrong'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="qs-results-actions">
            <button className="qs-action-btn" onClick={handleRetryMissed}>
              Retry missed
            </button>
            <button className="qs-btn-secondary" onClick={handleRetryMissed}>
              New quiz from same notes
            </button>
            <button className="qs-btn-outline" onClick={() => window.print()}>
              Print results
            </button>
            <button className="qs-btn-outline" onClick={() => alert('Returning home...')}>
              Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="qs-app">
      <style>{styles}</style>

      {/* Top Bar: Close button & Progress Bar */}
      <div className="qs-topbar">
        <button className="qs-close-btn" onClick={() => alert('Exit quiz?')}>✕</button>
        <div className="qs-progress-container">
          <div className="qs-progress-bar" style={{ width: `${progressPercent}%` }}></div>
        </div>
      </div>

      {/* Question Text */}
      <h2 className="qs-question-text">{currentQ.question_text}</h2>

      {/* Choice Tiles */}
      <div className="qs-choices-list">
        {currentQ.choices.map((choice, index) => {
          let tileStateClass = '';
          if (isSubmitted) {
            if (index === currentQ.correct_index) {
              tileStateClass = 'correct';
            } else if (index === selectedChoice) {
              tileStateClass = 'incorrect';
            }
          } else if (selectedChoice === index) {
            tileStateClass = 'selected';
          }

          return (
            <button
              key={index}
              className={`qs-choice-tile ${tileStateClass}`}
              onClick={() => handleSelect(index)}
              disabled={isSubmitted}
            >
              <div className="qs-choice-label">{labels[index]}</div>
              <div className="qs-choice-body">{choice}</div>
            </button>
          );
        })}
      </div>

      {/* Explanation & Feedback Panel (Appears after Check) */}
      {isSubmitted && (
        <div className="qs-feedback-panel">
          <div className={`qs-feedback-header ${selectedChoice === currentQ.correct_index ? 'correct' : 'incorrect'}`}>
            {selectedChoice === currentQ.correct_index ? 'Correct!' : 'Incorrect'}
          </div>

          {selectedChoice !== currentQ.correct_index && currentQ.wrong_choice_reasons[selectedChoice] && (
            <div className="qs-reason-box">
              {currentQ.wrong_choice_reasons[selectedChoice]}
            </div>
          )}

          <div className="qs-steps-title">Explanation</div>
          <ol className="qs-steps-list">
            {currentQ.explanation_steps.map((step, sIdx) => (
              <li key={sIdx}>{step}</li>
            ))}
          </ol>
        </div>
      )}

      {/* Sticky Bottom Action Bar */}
      <div className="qs-bottom-bar">
        <div className="qs-action-inner">
          <button
            className={`qs-action-btn ${
              isSubmitted 
                ? (selectedChoice === currentQ.correct_index ? 'correct-state' : 'incorrect-state') 
                : ''
            }`}
            disabled={selectedChoice === null}
            onClick={handleActionClick}
          >
            {!isSubmitted ? 'Check' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}