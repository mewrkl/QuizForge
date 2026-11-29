// Gemini API integration (Google AI Studio).
// The system instruction, JSON schema, parameters and safety settings below
// mirror the configuration set up in Google AI Studio (see docs/REPORT.md).
import { readFileSync } from 'node:fs';
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from '@google/genai';

const promptsDir = new URL('./prompts/', import.meta.url);
const SYSTEM_INSTRUCTION = readFileSync(new URL('system-instruction.md', promptsDir), 'utf8');
const QUIZ_SCHEMA = JSON.parse(readFileSync(new URL('quiz.schema.json', promptsDir), 'utf8'));

export const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

// Parameter controls (Phase 2): low temperature for consistent, structured output.
const GENERATION_CONFIG = {
  temperature: 0.3,
  topK: 40,
  topP: 0.95,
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
 * Streams a quiz generated from lecture notes.
 * @param {object} input
 * @param {string} [input.notes] - Typed lecture notes.
 * @param {{data: string, mimeType: string}} [input.image] - Base64 photo of notes.
 * @param {number} input.numQuestions
 * @param {string} input.difficulty - easy | medium | hard | mixed
 * @returns {AsyncGenerator<string>} chunks of JSON text as they arrive
 */
export async function* streamQuiz({ notes, image, numQuestions, difficulty }) {
  const parts = [];
  if (image) parts.push({ inlineData: { data: image.data, mimeType: image.mimeType } });
  parts.push({
    text:
      `Create a practice quiz with ${numQuestions} multiple-choice questions ` +
      `at ${difficulty} difficulty from the following lecture notes` +
      (image ? ' and the attached image of notes' : '') +
      '.\n\n--- NOTES START ---\n' +
      (notes?.trim() || '(no typed notes; use the image)') +
      '\n--- NOTES END ---',
  });

  const stream = await getClient().models.generateContentStream({
    model: MODEL,
    contents: [{ role: 'user', parts }],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: 'application/json',
      responseJsonSchema: QUIZ_SCHEMA,
      safetySettings: SAFETY_SETTINGS,
      ...GENERATION_CONFIG,
    },
  });

  let gotText = false;
  for await (const chunk of stream) {
    const text = chunk.text;
    if (text) {
      gotText = true;
      yield text;
    }
    const reason = chunk.candidates?.[0]?.finishReason;
    if (reason === 'SAFETY' || reason === 'PROHIBITED_CONTENT') {
      throw new Error('The request was blocked by the safety filters.');
    }
  }
  if (!gotText) throw new Error('The model returned an empty response.');
}
