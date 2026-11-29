# QuizForge

**An AI study buddy that turns lecture notes into practice quizzes.**
Built for **SDG 4: Quality Education** · Powered by **Google AI Studio (Gemini API)**

Students paste their notes or upload a photo of them (handwritten notes, slides, a whiteboard). Gemini returns a multiple-choice quiz with step-by-step explanations, which the student answers in the app and gets scored on.

- Live demo: _add your deployed URL here_
- Video walkthrough: _add your video link here_
- SDLC & prompt engineering report: [`docs/REPORT.md`](docs/REPORT.md)

## Features

- **Text or photo input.** Multimodal Gemini reads typed notes and images.
- **Structured JSON output.** Every response follows [`server/prompts/quiz.schema.json`](server/prompts/quiz.schema.json).
- **Live streaming.** The quiz JSON streams into the UI as Gemini writes it (`generateContentStream`).
- **Interactive quiz.** Answer, check, see your score and step-by-step explanations.
- **Safety boundaries.** The system instruction rejects off-topic input and ignores prompt injection; safety filters are set to strict.
- **Input validation.** File type/size and note length are checked on both the client and the server.
- **Secure API key.** The key lives only in a server-side `.env` file and never reaches the browser or GitHub.

## Architecture

```
Browser (React + Vite)
  │  POST /api/quiz  { notes, image (base64), numQuestions, difficulty }
  ▼
Node.js / Express backend  (server/index.js)
  │  - validates input
  │  - reads GEMINI_API_KEY from .env
  │  - @google/genai  ai.models.generateContentStream(...)
  ▼
Google Gemini API (configured in Google AI Studio)
  │  system instruction + JSON schema + temperature/topK/topP + safety settings
  ▼
Streamed JSON text  →  backend  →  browser renders live, then parses into the quiz UI
```

## Project structure

```
client/                   React front end
  src/App.jsx             page layout and app state
  src/api.js              calls the backend and reads the stream
  src/components/         NoteInput, StreamBox (live output), QuizView
server/
  index.js                Express API: validation, streaming, error handling
  gemini.js               Gemini SDK call: model, parameters, safety settings
  prompts/
    system-instruction.md the system instruction (same text as in AI Studio)
    quiz.schema.json      the structured output schema (same as in AI Studio)
docs/REPORT.md            SDLC & AI Studio prompt engineering report
.env.example              template for your API key
```

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env      # then open .env and paste your Gemini API key
npm run dev               # opens the app on http://localhost:5173
```

Get a free API key at [aistudio.google.com](https://aistudio.google.com) → **Get API key**.
Set `GEMINI_MODEL` in `.env` to the model you chose in AI Studio.

### Production build

```bash
npm run build             # builds the React app into dist/
npm start                 # Express serves the API and the built app on PORT (default 3001)
```

## Deployment

The app is a single Node.js server, so it deploys to any Node host (for example Render, Railway or Google Cloud Run):

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL`

Set the key in the host's environment variable settings. Never commit `.env`.
