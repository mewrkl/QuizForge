const ERROR_MARKER = '[[STREAM_ERROR]]';

/**
 * Calls the backend and streams the model's JSON text.
 * @param {object} payload - { notes, image, numQuestions, difficulty }
 * @param {(fullText: string) => void} onChunk - called with the text so far
 * @param {AbortSignal} signal
 * @returns {Promise<object>} the parsed quiz
 */
export async function generateQuiz(payload, onChunk, signal) {
  const res = await fetch('/api/quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status}).`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onChunk(text.split(ERROR_MARKER)[0]);
  }

  const markerAt = text.indexOf(ERROR_MARKER);
  if (markerAt !== -1) throw new Error(text.slice(markerAt + ERROR_MARKER.length).trim());

  try {
    return JSON.parse(text);
  } catch {
    throw new Error('The AI response was incomplete. Please try again.');
  }
}

/** Reads a File as { data: base64, mimeType }. */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ data: String(reader.result).split(',')[1], mimeType: file.type });
    reader.onerror = () => reject(new Error('Could not read the image.'));
    reader.readAsDataURL(file);
  });
}
