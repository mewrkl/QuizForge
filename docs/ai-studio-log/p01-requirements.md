# Prompt 1: Phase 1, requirements extraction

- Model: gemini-3.5-flash-lite (Google AI Studio), Thinking level: Minimal
- System instruction: none. Structured output: off. Grounding: off.
- Date: 2026-11-29
- AI Studio chat: https://aistudio.google.com/prompts/1xm8TsrQRWlh6F98Hjckweg2zRetf2ey9 (title: "AI-Powered Quiz Generator System Analysis")

## Input prompt

Act as a lead systems analyst. I am planning a web app for SDG 4: Quality Education.

Target users: students of the Department of Computer, Information Sciences and Mathematics (DCISM) at the University of San Carlos in Cebu, Philippines (Computer Science, Information Technology, Information Systems, ICT and Mathematics), though any student should be able to use it. Before exams they mostly reread their notes instead of testing themselves, because writing their own practice questions is slow and they already know the answers to questions they write. Professors share slides but few practice questions. Students study on their phones, often the night before an exam, and their notes are a mix of handwritten pages, photos of the board and PDF slides.

The app turns pasted notes, a photo or a PDF into a multiple-choice practice quiz with explanations using the Gemini API.

List:
1. 5 high-priority functional requirements
2. 5 user stories (As a..., I want..., so that...)
3. In-scope and out-of-scope features for a first release with no user accounts.

## Output (verbatim)

Hello! As your lead systems analyst, I'd be glad to help you scope out this application. Targeting the DCISM student body at the University of San Carlos (USC) is a fantastic initiative—especially given the heavy, logic-driven nature of CS, IT, IS, and Math curricula where active recall vastly outperforms passive reading.

Here is the structured systems analysis for your initial release (MVP) without user accounts.

### 1. 5 High-Priority Functional Requirements

**Multi-Modal Content Ingestion**
The system must accept and process multiple input formats—specifically pasted text, uploaded PDF documents, and image files (JPEG, PNG via camera capture or gallery)—extracting raw text cleanly to prepare it for the Gemini API payload.

**AI-Powered Quiz Generation**
The system must send the extracted content to the Gemini API with a structured prompt, instructing the model to generate multiple-choice questions (MCQs) complete with distractors (incorrect options) and correct answer explanations.

**Interactive Quiz Execution Interface**
The system must render the generated quiz one question at a time or in a scrollable format on mobile-optimized viewports, allowing users to select an answer and instantly view whether they are correct, alongside the AI-generated explanation.

**Instant Score Calculation and Breakdown**
Upon quiz submission, the system must immediately calculate the user's final score, display a percentage, and provide a question-by-question review highlighting correct answers versus user selections.

**Session State Management (Local)**
The system must utilize client-side storage (e.g., LocalStorage or SessionStorage) to preserve the current quiz session and progress, ensuring that if a student accidentally refreshes or closes their mobile browser late at night, they do not lose their active quiz.

### 2. 5 User Stories

- As a DCISM student studying for a Data Structures exam late at night on my phone, I want to upload a PDF of my professor's lecture slides, so that I can instantly generate a practice quiz without wasting time writing my own questions.
- As a student with messy handwritten notes and photos of the whiteboard from a Calculus class, I want to snap a photo and paste key definitions, so that the app can synthesize them into cohesive multiple-choice questions.
- As a student taking a generated practice quiz, I want to see an immediate explanation for why an answer is correct after I make a choice, so that I can correct my conceptual misunderstandings before the exam the next day.
- As a student reviewing complex algorithm logic, I want to take a quiz generated from my notes and see my final score and performance breakdown at the end, so that I know which specific topics I need to review further.
- As a commuter student using my phone on a jeepney on the way to Talamban campus, I want the app to load quickly and be fully responsive on my mobile browser, so that I can squeeze in last-minute quiz reviews on the go.

### 3. In-Scope and Out-of-Scope Features (No User Accounts / MVP)

**In-Scope (First Release / MVP)**
- Document/Media Upload: Support for PDF uploads, image uploads (board photos/handwritten notes), and direct text pasting.
- Gemini Integration: Prompt engineering pipeline to convert raw text into structured JSON MCQs (Question, 4 Options, Correct Answer, Explanation).
- Core Quiz UI: Mobile-first, responsive web interface for taking the quiz, selecting answers, and viewing immediate feedback/explanations.
- Scoring Engine: End-of-quiz summary screen displaying total score and review list.
- Anonymous Access: Fully functional application with zero friction (no sign-up, login, or database required).
- Session Persistence: Keeping active quiz state in browser LocalStorage so accidental refreshes don't wipe progress.

**Out-of-Scope (Deferred to Post-MVP / Future Releases)**
- User Accounts & Authentication: Student ID (USC email) login, password resets, and user profiles.
- Cloud History & Analytics: Saving past quiz scores, tracking long-term student performance trends, or identifying "weak spots" over multiple study sessions.
- Social/Collaborative Features: Sharing custom-generated quizzes with classmates (e.g., sharing a link to a specific quiz generated from a CS 130 notes set).
- Advanced Question Types: True/False, identification, coding snippet outputs, or math equation-matching (limiting MVP strictly to standard Multiple Choice).
- Professor Dashboard: A portal for USC faculty to upload official test banks or review AI-generated quizzes.

Next steps would typically involve drafting the UI wireframes for mobile and setting up the API integration pipeline with Gemini. Let me know how you'd like to proceed!
