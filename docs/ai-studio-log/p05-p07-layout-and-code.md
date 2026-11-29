# Prompts 5–7: Phase 3 (layout code) and Phase 4 (SDK code)

- AI Studio chat: https://aistudio.google.com/prompts/1VZch0lNAskS5EAz0W-XhVkkRONVaH0y- ("QuizForge React Component Implementation")
- Model: gemini-3.5-flash-lite, Thinking level Minimal, no system instruction, structured output off
- Date: 2026-11-29
- Full outputs: `outputs/p05-home-layout.jsx`, `outputs/p06-quiz-screen.jsx`, `outputs/p07-node-stream.js`

## Prompt 5: home screen and loading state layout

Input: see the approved text in the plan (sticky 64px header, #F6F7FB page, Text/Photo/PDF tabs, pill toggles, 48px #4255FF "Make quiz" button, Recent quizzes, "Building your quiz…" loading state).

Output summary: one React component (about 15.5k characters) with plain CSS in a `<style>` string. It followed every measurement.

Modifications made in `client/src/components/HomeScreen.jsx`, `BuildingScreen.jsx`, `RecentList.jsx`, `Header.jsx`, `styles.css`:
- Emoji icons (⚡ 📁 📄 ✨) replaced with SVG icons.
- The simulated stream (setInterval with fixed fake "concepts") replaced with the real Gemini stream. The topic, key ideas and "n of N ready" are read from the partial JSON (`client/src/lib/streamProgress.js`).
- Hard-coded fake recent quizzes replaced with real ones saved on the device (`client/src/lib/recent.js`).
- `alert()` for a file over 10 MB replaced with an inline error. Wrong file types are also caught.
- AI-sounding label "Extracting Concepts" changed to "Key ideas".
- Pills changed from "5 questions" to "5", with an even 4-column row on phones.
- Accessibility added: tab roles, radiogroup/radio for pills, labelled progress bar.
- Font set to Hurme Geometric Sans 2 (Quizlet's font), with a system fallback.

## Prompt 6: quiz screen rendering logic

Output summary: a one-question-at-a-time React component with a progress bar, A–D tiles with a raised bottom edge, Check → Continue, and a results screen.

Modifications made in `client/src/components/QuizScreen.jsx` and `ResultsScreen.jsx`:
- The feedback was a separate card above the bar. It now sits inside the bottom bar, which turns green or red (as specified, Duolingo pattern).
- "Retry missed" only restarted the whole quiz (the generated code said so in a comment). It now replays only the missed questions.
- "New quiz from same notes" did the same as retry. It now sends a new request with the list of questions already seen (`avoid`), which the system instruction's no-repeat rule uses.
- `alert()` on Close/Home replaced with real navigation.
- Red text #FF4D4D (contrast about 3.3:1 on white) replaced with #C12F2F for text.
- Results list no longer cuts questions off at 220px. Each row expands to show your answer, the correct answer and the explanation.
- Added keyboard support (1–4 / A–D to pick, Enter to check and continue) and a print/save-as-PDF layout with an answer key.

## Prompt 7: Node.js SDK streaming code

Input: "Generate Node.js boilerplate code using @google/genai to stream a quiz from text notes plus a base64 image or PDF, using my system instruction and JSON schema."

Output summary: a `streamQuiz()` function using `ai.models.generateContentStream` with `responseMimeType: 'application/json'`, a `Type`-based schema, and inline base64 data for the file.

Modifications made in `server/gemini.js` and `server/index.js`:
- Model `gemini-2.5-flash` changed to `gemini-3.5-flash-lite` (the model configured and tested in AI Studio).
- Its short placeholder system instruction replaced with our approved instruction, loaded from `server/prompts/system-instruction.md`.
- Its schema left out status, reason, topic, subject, readability and key_concepts, so it was replaced with the approved schema file (`responseJsonSchema`).
- Safety settings added (missing in the output), matching the AI Studio sliders.
- It printed chunks to the console, so it now yields chunks to an Express route that streams them to the browser.
- Added input validation (size, type, count, difficulty, avoid list), friendly error messages, and the `avoid` list for new quizzes.

## AI Studio "Get code" export (configured chat)

Saved as `docs/ai-studio-export.ts`. It confirms that the AI Studio configuration matches the server code: model `gemini-3.5-flash-lite`, Thinking level MINIMAL, the system instruction, the response schema, and safety thresholds BLOCK_LOW_AND_ABOVE ×3 / BLOCK_MEDIUM_AND_ABOVE for dangerous content.
