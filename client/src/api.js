const ERROR_MARKER = '[[STREAM_ERROR]]';

/**
 * Calls the backend and streams the quiz JSON text as it is written.
 * @param {object} payload - { notes, file, numQuestions, difficulty, avoid }
 * @param {(textSoFar: string) => void} onChunk - called with the text so far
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
    // Defense-in-depth: a proxy/network failure has no JSON body, so give a readable message.
    throw new Error(body.error || "QuizForge couldn't reach the server. Check your connection and try again.");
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
    throw new Error('The quiz came back incomplete. Please try again.');
  }
}

/** Reads a File as { data: base64, mimeType }. */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ data: String(reader.result).split(',')[1], mimeType: file.type });
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });
}

// Hosting limits a request to about 4.5 MB, and base64 adds a third, so files must
// stay under ~3 MB. Photos are shrunk here (which also saves mobile data); 2048 px on
// the long side keeps handwriting and whiteboard text readable for Gemini.
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const MAX_SIDE = 2048;

async function shrinkPhoto(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return null; // e.g. HEIC outside Safari: the browser can't decode it
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  return blob && blob.size < file.size ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file;
}

/** Shrinks photos if needed and returns { data: base64, mimeType } for the API. */
export async function prepareFile(file) {
  let upload = file;
  if (file.type.startsWith('image/')) upload = (await shrinkPhoto(file)) ?? file;
  if (upload.size > MAX_UPLOAD_BYTES) {
    throw new Error(file.type.startsWith('image/')
      ? "That photo is too large to send. Try a JPEG or PNG, or a smaller photo."
      : 'That PDF is too large (max 3 MB). Try exporting fewer slides.');
  }
  return fileToBase64(upload);
}
