import 'dotenv/config';
import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { streamQuiz, MODEL } from './gemini.js';

const app = express();
// Behind one proxy (Cloud Run / Render), req.ip is the visitor's address.
app.set('trust proxy', 1);

const MAX_NOTES_CHARS = 20000;
// Hosting (Vercel) caps a request at ~4.5 MB and base64 adds a third, so files
// must stay under 3 MB. The browser shrinks photos before sending them.
const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB
const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif', 'application/pdf'];
const DIFFICULTIES = ['easy', 'medium', 'hard', 'mixed'];
const MAX_AVOID = 30;

// Abuse limits for the public demo: each quiz is a paid Gemini call made with the
// server's key, so cap requests per visitor and per day. Counters live in memory:
// exact on one server; on Vercel each running instance keeps its own count.
const PER_IP_LIMIT = Number(process.env.RATE_LIMIT_PER_IP) || 10;    // quizzes per window
const PER_IP_WINDOW_MS = 10 * 60 * 1000;                              // 10 minutes
const DAILY_LIMIT = Number(process.env.RATE_LIMIT_DAILY) || 300;      // quizzes per day, all visitors

// Base64 makes files ~33% larger, so allow more than MAX_FILE_BYTES.
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: MODEL, keyConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

function validate(body) {
  const { notes = '', file, numQuestions = 5, difficulty = 'mixed', avoid = [] } = body ?? {};
  if (typeof notes !== 'string') return { error: 'Notes must be text.' };
  if (!notes.trim() && !file) return { error: 'Add some notes, a photo or a PDF first.' };
  if (notes.length > MAX_NOTES_CHARS) return { error: `Notes are too long (max ${MAX_NOTES_CHARS.toLocaleString()} characters).` };

  if (file) {
    if (typeof file.data !== 'string' || !ALLOWED_MIME.includes(file.mimeType)) {
      return { error: 'Use a PNG, JPEG, WEBP or HEIC photo, or a PDF.' };
    }
    if (Buffer.byteLength(file.data, 'base64') > MAX_FILE_BYTES) {
      return { error: 'That file is too large (max 3 MB).' };
    }
  }

  const n = Number(numQuestions);
  if (!Number.isInteger(n) || n < 3 || n > 10) return { error: 'Number of questions must be between 3 and 10.' };
  if (!DIFFICULTIES.includes(difficulty)) return { error: 'Invalid difficulty.' };

  if (!Array.isArray(avoid) || avoid.length > MAX_AVOID || avoid.some((q) => typeof q !== 'string' || q.length > 500)) {
    return { error: 'Invalid list of previous questions.' };
  }

  return { value: { notes, file, numQuestions: n, difficulty, avoid } };
}

const ipHits = new Map(); // ip -> timestamps of recent quizzes
let day = new Date().toDateString();
let dayCount = 0;

function checkRateLimit(ip) {
  const now = Date.now();
  if (new Date(now).toDateString() !== day) {
    day = new Date(now).toDateString();
    dayCount = 0;
    ipHits.clear();
  }
  if (dayCount >= DAILY_LIMIT) return 'QuizForge has reached its daily limit for the demo. Please try again tomorrow.';
  const recent = (ipHits.get(ip) ?? []).filter((t) => now - t < PER_IP_WINDOW_MS);
  if (recent.length >= PER_IP_LIMIT) {
    ipHits.set(ip, recent);
    return 'You have made a lot of quizzes in a short time. Wait a few minutes and try again.';
  }
  recent.push(now);
  ipHits.set(ip, recent);
  dayCount += 1;
  return null;
}

// Streams the model's JSON output as plain text so the UI can show it live.
app.post('/api/quiz', async (req, res) => {
  const { error, value } = validate(req.body);
  if (error) return res.status(400).json({ error });
  const limited = checkRateLimit(req.ip);
  if (limited) return res.status(429).json({ error: limited });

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
  if (/API key not valid|PERMISSION_DENIED|401|403/i.test(msg)) return "QuizForge can't connect right now (server key problem). Please tell the site owner.";
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(msg)) return 'Too many quizzes at once. Wait a minute and try again.';
  if (/UNAVAILABLE|503|high demand|overloaded/i.test(msg)) return 'QuizForge is busy right now. Wait a moment and try again.';
  if (/safety/i.test(msg)) return "These notes can't be used. Try different notes.";
  return "Something went wrong while building your quiz. Please try again.";
}

// In production on a normal Node host, serve the built React app
// (on Vercel the static files are served by Vercel itself).
const distDir = fileURLToPath(new URL('../dist/', import.meta.url));
if (!process.env.VERCEL && existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile('index.html', { root: distDir }));
}

export default app;
