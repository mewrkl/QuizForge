import React, { useState, useEffect } from 'react';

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

  /* App Layout */
  .qf-app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  /* Sticky Header */
  .qf-header {
    position: sticky;
    top: 0;
    height: 64px;
    background-color: #F6F7FB;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    z-index: 100;
  }

  .qf-logo {
    font-size: 1.25rem;
    font-weight: 700;
    color: #4255FF;
    text-decoration: none;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .qf-header-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .qf-nav-link {
    background: none;
    border: none;
    color: #282E3E;
    font-size: 0.95rem;
    font-weight: 500;
    cursor: pointer;
  }

  .qf-btn-header {
    background-color: #EAEFF8;
    color: #4255FF;
    border: none;
    padding: 8px 14px;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
  }

  /* Main Container */
  .qf-main {
    flex: 1;
    width: 100%;
    max-width: 800px;
    margin: 0 auto;
    padding: 16px;
    padding-bottom: 48px;
  }

  /* Card */
  .qf-card {
    background-color: #FFFFFF;
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 4px 20px rgba(40, 46, 62, 0.04);
    margin-bottom: 24px;
  }

  .qf-card-title {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 16px;
  }

  /* Tabs */
  .qf-tabs {
    display: flex;
    background-color: #F6F7FB;
    padding: 4px;
    border-radius: 12px;
    margin-bottom: 16px;
  }

  .qf-tab {
    flex: 1;
    background: none;
    border: none;
    padding: 8px;
    font-size: 0.9rem;
    font-weight: 600;
    color: #7A8194;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .qf-tab.active {
    background-color: #FFFFFF;
    color: #282E3E;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }

  /* Textarea & Upload */
  .qf-textarea {
    width: 100%;
    height: 140px;
    padding: 12px;
    border: 1px solid #E1E4ED;
    border-radius: 12px;
    font-size: 0.95rem;
    color: #282E3E;
    resize: none;
    outline: none;
    margin-bottom: 20px;
  }

  .qf-textarea:focus {
    border-color: #4255FF;
  }

  .qf-upload-area {
    border: 2px dashed #E1E4ED;
    border-radius: 12px;
    padding: 32px 16px;
    text-align: center;
    cursor: pointer;
    margin-bottom: 20px;
    background-color: #FAFAFC;
    transition: border-color 0.2s;
  }

  .qf-upload-area:hover {
    border-color: #4255FF;
  }

  .qf-upload-text {
    font-size: 0.9rem;
    color: #7A8194;
    margin-top: 8px;
  }

  .qf-file-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: #F6F7FB;
    padding: 10px 14px;
    border-radius: 10px;
    margin-bottom: 20px;
    font-size: 0.9rem;
    font-weight: 500;
  }

  .qf-file-remove {
    background: none;
    border: none;
    color: #FF4D4D;
    font-weight: 600;
    cursor: pointer;
  }

  /* Toggles section */
  .qf-section-label {
    font-size: 0.85rem;
    font-weight: 600;
    color: #7A8194;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 8px;
  }

  .qf-pill-group {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
    overflow-x: auto;
    padding-bottom: 4px;
  }

  .qf-pill {
    background-color: #F6F7FB;
    border: 1px solid #E1E4ED;
    padding: 6px 16px;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 500;
    color: #282E3E;
    cursor: pointer;
    white-space: nowrap;
  }

  .qf-pill.active {
    background-color: #EAEFF8;
    border-color: #4255FF;
    color: #4255FF;
    font-weight: 600;
  }

  /* Make Quiz Button */
  .qf-make-btn {
    width: 100%;
    height: 48px;
    background-color: #4255FF;
    color: #FFFFFF;
    border: none;
    border-radius: 24px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s;
  }

  .qf-make-btn:disabled {
    background-color: #E1E4ED;
    color: #9499A8;
    cursor: not-allowed;
  }

  /* Recent Quizzes List */
  .qf-recent-title {
    font-size: 1.1rem;
    font-weight: 700;
    margin-bottom: 12px;
  }

  .qf-recent-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .qf-recent-item {
    background-color: #FFFFFF;
    padding: 14px 16px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-shadow: 0 2px 8px rgba(40, 46, 62, 0.02);
  }

  .qf-recent-info h4 {
    font-size: 0.95rem;
    font-weight: 600;
    margin-bottom: 2px;
  }

  .qf-recent-info span {
    font-size: 0.8rem;
    color: #7A8194;
  }

  .qf-recent-score {
    font-size: 0.9rem;
    font-weight: 700;
    color: #2E9563;
    background-color: #EAF7F0;
    padding: 4px 10px;
    border-radius: 8px;
  }

  /* Loading State Overlay / Card */
  .qf-loading-card {
    background-color: #FFFFFF;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 4px 20px rgba(40, 46, 62, 0.04);
    margin-bottom: 24px;
    text-align: center;
  }

  .qf-loading-title {
    font-size: 1.15rem;
    font-weight: 700;
    margin-bottom: 16px;
    color: #4255FF;
  }

  .qf-progress-bar-bg {
    width: 100%;
    height: 8px;
    background-color: #EAEFF8;
    border-radius: 4px;
    overflow: hidden;
    margin-bottom: 12px;
  }

  .qf-progress-bar-fill {
    height: 100%;
    background-color: #4255FF;
    transition: width 0.3s ease;
  }

  .qf-progress-text {
    font-size: 0.85rem;
    color: #7A8194;
    margin-bottom: 20px;
  }

  .qf-streamed-ideas {
    text-align: left;
    background-color: #F6F7FB;
    padding: 12px 16px;
    border-radius: 12px;
    max-height: 150px;
    overflow-y: auto;
  }

  .qf-streamed-title {
    font-size: 0.8rem;
    font-weight: 600;
    color: #7A8194;
    text-transform: uppercase;
    margin-bottom: 6px;
  }

  .qf-streamed-item {
    font-size: 0.9rem;
    margin-bottom: 4px;
    animation: fadeIn 0.3s ease forwards;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Responsive tweaks */
  @media(min-width: 600px) {
    .qf-main {
      padding: 24px;
    }
  }
`;

// --- COMPONENT ---
export default function QuizForgeHome() {
  const [activeTab, setActiveTab] = useState('Text'); // 'Text' | 'Photo' | 'PDF'
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState(null);
  
  const [questionsCount, setQuestionsCount] = useState(5);
  const [difficulty, setDifficulty] = useState('Mixed');

  // Loading / Streaming State
  const [isBuilding, setIsBuilding] = useState(false);
  const [streamProgress, setStreamProgress] = useState(0);
  const [streamedIdeas, setStreamedIdeas] = useState([]);

  // Mock data for recent quizzes
  const recentQuizzes = [
    { id: 1, topic: 'Photosynthesis & Cellular Respiration', score: '90%', date: 'Yesterday' },
    { id: 2, topic: 'Introduction to Macroeconomics', score: '80%', date: '3 days ago' },
    { id: 3, topic: 'World War II Timeline & Key Treaties', score: '100%', date: 'Oct 12' },
  ];

  // Helper to check if form is valid
  const hasContent = notes.trim().length > 0 || file !== null;

  // Handle file mock upload
  const handleFileUpload = (e) => {
    const uploaded = e.target.files[0];
    if (uploaded) {
      if (uploaded.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10 MB limit.');
        return;
      }
      setFile(uploaded);
    }
  };

  // Simulate streaming build process
  const handleMakeQuiz = () => {
    if (!hasContent) return;
    setIsBuilding(true);
    setStreamProgress(0);
    setStreamedIdeas([]);

    const totalSteps = questionsCount;
    const mockTopicsList = [
      "Identifying core definitions",
      "Analyzing primary mechanisms",
      "Evaluating edge-case scenarios",
      "Synthesizing comparative outcomes",
      "Reviewing historical context",
      "Calculating derived metrics",
      "Interpreting structural diagrams",
      "Distinguishing correlated variables",
      "Formulating practical applications",
      "Finalizing diagnostic breakdown"
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep += 1;
      setStreamProgress(currentStep);
      
      const nextIdea = mockTopicsList[(currentStep - 1) % mockTopicsList.length];
      setStreamedIdeas(prev => [...prev, nextIdea]);

      if (currentStep >= totalSteps) {
        clearInterval(interval);
        setTimeout(() => {
          setIsBuilding(false);
          // Reset states optionally here
        }, 1000);
      }
    }, 600);
  };

  return (
    <div className="qf-app">
      <style>{styles}</style>

      {/* Sticky 64px Header */}
      <header className="qf-header">
        <a href="#" className="qf-logo">
          ⚡ QuizForge
        </a>
        <div className="qf-header-right">
          <button className="qf-nav-link" onClick={() => window.scrollTo({top: 500, behavior: 'smooth'})}>
            Recent
          </button>
          <button className="qf-btn-header" onClick={() => { setNotes(''); setFile(null); setIsBuilding(false); }}>
            New quiz
          </button>
        </div>
      </header>

      {/* Main Content Column (Max 800px) */}
      <main className="qf-main">
        
        {/* Conditional Rendering: Main Generator Card vs Loading Card */}
        {!isBuilding ? (
          <div className="qf-card">
            <h1 className="qf-card-title">Make a practice quiz</h1>

            {/* Tabs */}
            <div className="qf-tabs">
              <button 
                className={`qf-tab ${activeTab === 'Text' ? 'active' : ''}`}
                onClick={() => setActiveTab('Text')}
              >
                Text
              </button>
              <button 
                className={`qf-tab ${activeTab === 'Photo' ? 'active' : ''}`}
                onClick={() => setActiveTab('Photo')}
              >
                Photo
              </button>
              <button 
                className={`qf-tab ${activeTab === 'PDF' ? 'active' : ''}`}
                onClick={() => setActiveTab('PDF')}
              >
                PDF
              </button>
            </div>

            {/* Tab Content: Text */}
            {activeTab === 'Text' && (
              <textarea
                className="qf-textarea"
                placeholder="Paste your study notes, lecture transcript, or chapter summary here..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            )}

            {/* Tab Content: Photo / PDF */}
            {(activeTab === 'Photo' || activeTab === 'PDF') && (
              <>
                {!file ? (
                  <label className="qf-upload-area">
                    <input 
                      type="file" 
                      accept={activeTab === 'Photo' ? 'image/*' : '.pdf'} 
                      style={{ display: 'none' }}
                      onChange={handleFileUpload}
                    />
                    <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>📁</div>
                    <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>
                      Upload {activeTab === 'Photo' ? 'an image' : 'a PDF'}
                    </div>
                    <div className="qf-upload-text">Drag & drop or tap to browse (max 10 MB)</div>
                  </label>
                ) : (
                  <div className="qf-file-info">
                    <span>📄 {file.name}</span>
                    <button className="qf-file-remove" onClick={() => setFile(null)}>Remove</button>
                  </div>
                )}
              </>
            )}

            {/* Questions Pill Toggles */}
            <div className="qf-section-label">Questions</div>
            <div className="qf-pill-group">
              {[3, 5, 7, 10].map((num) => (
                <button
                  key={num}
                  className={`qf-pill ${questionsCount === num ? 'active' : ''}`}
                  onClick={() => setQuestionsCount(num)}
                >
                  {num} questions
                </button>
              ))}
            </div>

            {/* Difficulty Pill Toggles */}
            <div className="qf-section-label">Difficulty</div>
            <div className="qf-pill-group">
              {['Mixed', 'Easy', 'Medium', 'Hard'].map((lvl) => (
                <button
                  key={lvl}
                  className={`qf-pill ${difficulty === lvl ? 'active' : ''}`}
                  onClick={() => setDifficulty(lvl)}
                >
                  {lvl}
                </button>
              ))}
            </div>

            {/* Full-width Make Quiz Button */}
            <button 
              className="qf-make-btn"
              disabled={!hasContent}
              onClick={handleMakeQuiz}
            >
              Make quiz
            </button>
          </div>
        ) : (
          /* Loading Stream State */
          <div className="qf-loading-card">
            <h2 className="qf-loading-title">Building your quiz...</h2>
            
            <div className="qf-progress-bar-bg">
              <div 
                className="qf-progress-bar-fill" 
                style={{ width: `${(streamProgress / questionsCount) * 100}%` }}
              ></div>
            </div>

            <div className="qf-progress-text">
              {streamProgress} of {questionsCount} ready
            </div>

            <div className="qf-streamed-ideas">
              <div className="qf-streamed-title">Extracting Concepts</div>
              {streamedIdeas.map((idea, index) => (
                <div key={index} className="qf-streamed-item">
                  ✨ {idea}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Below the Card: Recent Quizzes */}
        <section>
          <h3 className="qf-recent-title">Recent quizzes</h3>
          <div className="qf-recent-list">
            {recentQuizzes.map((quiz) => (
              <div key={quiz.id} className="qf-recent-item">
                <div className="qf-recent-info">
                  <h4>{quiz.topic}</h4>
                  <span>{quiz.date}</span>
                </div>
                <div className="qf-recent-score">
                  {quiz.score}
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}