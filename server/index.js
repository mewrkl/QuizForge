// Local / single-server entry point. On Vercel, api/index.js imports the app instead.
import app from './app.js';
import { MODEL } from './gemini.js';

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`QuizForge server on http://localhost:${PORT} (model: ${MODEL})`);
  if (!process.env.GEMINI_API_KEY) console.warn('Warning: GEMINI_API_KEY is not set (see .env.example).');
});
