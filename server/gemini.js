// Gemini API integration (Google AI Studio).
// The system instruction, JSON schema, parameters and safety settings below
// mirror the configuration set up in Google AI Studio (see docs/documentation-draft.md).
import { readFileSync } from 'node:fs';
import { GoogleGenAI, HarmCategory, HarmBlockThreshold, ThinkingLevel } from '@google/genai';

const promptsDir = new URL('./prompts/', import.meta.url);
const SYSTEM_INSTRUCTION = readFileSync(new URL('system-instruction.md', promptsDir), 'utf8');
const QUIZ_SCHEMA = JSON.parse(readFileSync(new URL('quiz.schema.json', promptsDir), 'utf8'));

export const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

// When Gemini is overloaded it answers 503 or stalls for over a minute. Each attempt
// gets FIRST_CHUNK_MS to start answering; if it fails or stalls before any text, the
// next model in this list is tried (same instruction, schema and settings).
const FALLBACK_MODELS = (process.env.GEMINI_FALLBACK_MODELS ?? 'gemini-3.1-flash-lite')
  .split(',').map((m) => m.trim()).filter(Boolean);
const ATTEMPTS = [...new Set([MODEL, ...FALLBACK_MODELS]), MODEL];
const FIRST_CHUNK_MS = Number(process.env.GEMINI_FIRST_CHUNK_MS) || 20000;
const RETRYABLE = /UNAVAILABLE|503|high demand|overloaded|RESOURCE_EXHAUSTED|429|500|INTERNAL|fetch failed|ECONNRESET/i;

// Parameter controls (Phase 2): low temperature for consistent, structured output.
// Thinking level (Phase 5 tuning): MINIMAL and LOW still offered an equivalent of the
// right answer as a wrong choice (e.g. FILO next to LIFO); MEDIUM fixed it in testing
// for about 2 s more per quiz. See docs/ai-studio-log/p08-tuning-thinking-level.md.
const THINKING_LEVEL = process.env.GEMINI_THINKING_LEVEL || 'MEDIUM';
const GENERATION_CONFIG = {
  temperature: 0.3,
  topK: 40,
  topP: 0.95,
  thinkingConfig: { thinkingLevel: ThinkingLevel[THINKING_LEVEL] ?? ThinkingLevel.MEDIUM },
};

// Safety thresholds (Phase 5): match the sliders configured in AI Studio.
const SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

let client;
function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.');
  }
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

/**
 * Streams a quiz generated from study notes.
 * @param {object} input
 * @param {string} [input.notes] - Typed or pasted notes.
 * @param {{data: string, mimeType: string}} [input.file] - Base64 photo of notes or PDF.
 * @param {number} input.numQuestions
 * @param {string} input.difficulty - easy | medium | hard | mixed
 * @param {string[]} [input.avoid] - Questions the student already saw (for "new quiz from same notes").
 * @returns {AsyncGenerator<string>} chunks of JSON text as they arrive
 */
export async function* streamQuiz({ notes, file, numQuestions, difficulty, avoid = [] }) {
  const parts = [];
  if (file) parts.push({ inlineData: { data: file.data, mimeType: file.mimeType } });
  const source = file ? (file.mimeType === 'application/pdf' ? 'the attached PDF' : 'the attached photo of notes') : '';
  let text =
    `Create a practice quiz with ${numQuestions} multiple-choice questions ` +
    `at ${difficulty} difficulty from ` +
    (source && notes?.trim() ? `${source} and the following notes` : source || 'the following notes') +
    '.';
  if (notes?.trim()) text += '\n\n--- NOTES START ---\n' + notes.trim() + '\n--- NOTES END ---';
  if (avoid.length) {
    text += '\n\nThis is a new quiz from the same notes. Do not repeat these questions I already saw:\n' +
      avoid.map((q) => `- ${q}`).join('\n');
  }
  parts.push({ text });

  const contents = [{ role: 'user', parts }];
  for (let i = 0; i < ATTEMPTS.length; i++) {
    const model = ATTEMPTS[i];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FIRST_CHUNK_MS);
    let gotText = false;
    try {
      const stream = await getClient().models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseJsonSchema: QUIZ_SCHEMA,
          safetySettings: SAFETY_SETTINGS,
          abortSignal: controller.signal,
          ...GENERATION_CONFIG,
        },
      });
      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          if (!gotText) clearTimeout(timer);
          gotText = true;
          yield text;
        }
        const reason = chunk.candidates?.[0]?.finishReason;
        if (reason === 'SAFETY' || reason === 'PROHIBITED_CONTENT') {
          throw new Error('The request was blocked by the safety filters.');
        }
      }
      if (!gotText) throw new Error('The model returned an empty response.');
      return;
    } catch (err) {
      const stalled = controller.signal.aborted && !gotText;
      const error = stalled ? new Error(`503 UNAVAILABLE: ${model} did not answer within ${FIRST_CHUNK_MS / 1000} s.`) : err;
      // Once text has reached the student, switching models would corrupt the JSON.
      const last = i === ATTEMPTS.length - 1;
      if (gotText || last || !(stalled || RETRYABLE.test(String(err?.message || err)))) throw error;
      console.warn(`Gemini ${model} failed (${String(error.message).slice(0, 120)}); trying ${ATTEMPTS[i + 1]}.`);
    } finally {
      clearTimeout(timer);
    }
  }
}
