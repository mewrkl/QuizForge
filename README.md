# QuizForge

**An AI study buddy that turns lecture notes into practice quizzes.**
Built for **SDG 4: Quality Education** · Powered by **Google AI Studio (Gemini API)**

Students paste their notes, take a photo of handwritten notes or the whiteboard, or upload PDF slides. Gemini returns a multiple-choice quiz with step-by-step explanations and a reason why each wrong choice is wrong. The student answers one question at a time with instant feedback, then can retry only the questions they missed.

- Live demo: https://quiz-forge-nu-tawny.vercel.app
- Video walkthrough: _add your video link here_
- SDLC & AI Studio Prompt Engineering Report: [`docs/QuizForge-SDLC-Report.pdf`](docs/QuizForge-SDLC-Report.pdf) (source: [`docs/documentation-draft.md`](docs/documentation-draft.md))
- AI Studio prompt log: [`docs/ai-studio-log/`](docs/ai-studio-log/)

## Features

- **Text, photo or PDF input.** Multimodal Gemini reads typed notes, photos of notes or the board, and PDF slides. Photos are resized in the browser before upload; PDFs can be up to 3 MB.
- **Structured JSON output.** Every response follows [`server/prompts/quiz.schema.json`](server/prompts/quiz.schema.json).
- **Live streaming.** The quiz JSON streams into the UI as Gemini writes it (`generateContentStream`).
- **Interactive quiz.** One question at a time, instant feedback, retry missed questions, or a new quiz from the same notes without repeats. Recent quizzes are saved on the device.
- **Safety boundaries.** The system instruction rejects off-topic input and ignores prompt injection; safety filters are set to strict.
- **Input validation.** File type/size and note length are checked on both the client and the server.
- **Rate limits.** Each visitor can make 10 quizzes every 10 minutes and the whole site 300 per day, so a public demo cannot drain the API key.
- **Secure API key.** The key lives only in a server-side `.env` file and never reaches the browser or GitHub.

## Architecture

```
Browser (React + Vite)
  │  POST /api/quiz  { notes, image (base64), numQuestions, difficulty }
  ▼
Node.js / Express backend  (server/index.js)
  │  - validates input, applies rate limits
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
  src/components/         HomeScreen, BuildingScreen (live stream), QuizScreen,
                          ResultsScreen, RecentList, Header
  src/lib/                recent quizzes (localStorage), stream progress parsing
server/
  app.js                  Express API: validation, rate limits, streaming, error handling
  index.js                local entry point (starts the server)
  gemini.js               Gemini SDK call: model, parameters, safety settings
  prompts/
    system-instruction.md the system instruction (same text as in AI Studio)
    quiz.schema.json      the structured output schema (same as in AI Studio)
docs/                     report (Markdown, Word, PDF), AI Studio prompt log, screenshots
Dockerfile                production image (builds the React app, runs Express)
api/index.js              Vercel serverless entry (wraps the Express app)
vercel.json               Vercel build and routing settings
scripts/deploy-cloudrun.sh  alternative: deploy to Google Cloud Run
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

## Deployment (Vercel)

1. Merge your work into `main` on GitHub.
2. Sign in at [vercel.com](https://vercel.com) with GitHub → **Add New… → Project** → import this repository. Vercel reads `vercel.json`, so leave the build settings as they are.
3. Under **Environment Variables**, add `GEMINI_API_KEY` (your key) and `GEMINI_MODEL` = `gemini-3.5-flash-lite`.
4. Click **Deploy**. Every push to `main` redeploys automatically.

On Vercel, the built React app is served as static files, and `api/index.js` runs the Express app as a serverless function. Vercel limits a request to about 4.5 MB, so photos are resized in the browser and PDFs are capped at 3 MB. Rate limits are kept in memory per running instance, so they are approximate on Vercel.

The licensed font files are not in the repository, so the deployed app uses the system font.

### Alternative: Google Cloud Run

`bash scripts/deploy-cloudrun.sh` builds the `Dockerfile` and deploys to Cloud Run (Singapore). It stores `GEMINI_API_KEY` from your local `.env` in Google Secret Manager and runs at most one instance. Never commit `.env`.
