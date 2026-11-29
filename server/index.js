import 'dotenv/config';
import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { streamQuiz, MODEL } from './gemini.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const MAX_NOTES_CHARS = 20000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];
const DIFFICULTIES = ['easy', 'medium', 'hard', 'mixed'];

// Base64 makes images ~33% larger, so allow a bit more than MAX_IMAGE_BYTES.
app.use(express.json({ limit: '12mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: MODEL, keyConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

function validate(body) {
  const { notes = '', image, numQuestions = 5, difficulty = 'mixed' } = body ?? {};
  if (typeof notes !== 'string') return { error: 'Notes must be text.' };
  if (!notes.trim() && !image) return { error: 'Add some notes or upload a photo of your notes.' };
  if (notes.length > MAX_NOTES_CHARS) return { error: `Notes are too long (max ${MAX_NOTES_CHARS} characters).` };

  if (image) {
    if (typeof image.data !== 'string' || !ALLOWED_MIME.includes(image.mimeType)) {
      return { error: 'Image must be PNG, JPEG, WEBP or HEIC.' };
    }
    if (Buffer.byteLength(image.data, 'base64') > MAX_IMAGE_BYTES) {
      return { error: 'Image is too large (max 8 MB).' };
    }
  }

  const n = Number(numQuestions);
  if (!Number.isInteger(n) || n < 3 || n > 10) return { error: 'Number of questions must be between 3 and 10.' };
  if (!DIFFICULTIES.includes(difficulty)) return { error: 'Invalid difficulty.' };

  return { value: { notes, image, numQuestions: n, difficulty } };
}

// Streams the model's JSON output as plain text so the UI can show it live.
app.post('/api/quiz', async (req, res) => {
  const { error, value } = validate(req.body);
  if (error) return res.status(400).json({ error });

  let started = false;
  try {
    for await (const text of streamQuiz(value)) {
      if (!started) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        started = true;
      }
      res.write(text);
    }
    res.end();
  } catch (err) {
    console.error('Gemini error:', err.message);
    const message = friendlyError(err);
    if (!started) return res.status(502).json({ error: message });
    // Headers already sent: append a marker the client recognises.
    res.end(`\n[[STREAM_ERROR]]${message}`);
  }
});

function friendlyError(err) {
  const msg = String(err?.message || err);
  if (msg.includes('GEMINI_API_KEY')) return msg;
  if (/API key not valid|PERMISSION_DENIED|401|403/i.test(msg)) return 'The Gemini API key is invalid or not allowed.';
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(msg)) return 'Rate limit reached. Wait a minute and try again.';
  if (/UNAVAILABLE|503|high demand|overloaded/i.test(msg)) return 'Gemini is busy right now. Wait a moment and try again.';
  if (/safety/i.test(msg)) return msg;
  return 'The AI service failed to generate a quiz. Please try again.';
}

// In production, serve the built React app.
const distDir = fileURLToPath(new URL('../dist/', import.meta.url));
if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile('index.html', { root: distDir }));
}

app.listen(PORT, () => {
  console.log(`QuizForge server on http://localhost:${PORT} (model: ${MODEL})`);
  if (!process.env.GEMINI_API_KEY) console.warn('Warning: GEMINI_API_KEY is not set (see .env.example).');
});
