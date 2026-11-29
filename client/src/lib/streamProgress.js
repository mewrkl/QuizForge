// Reads useful pieces out of the quiz JSON while it is still streaming
// (the text is incomplete, so JSON.parse would fail until the end).

const STRING = '"((?:[^"\\\\]|\\\\.)*)"';

function unescape(s) {
  try {
    return JSON.parse(`"${s}"`);
  } catch {
    return s;
  }
}

/**
 * @param {string} text - partial JSON text received so far
 * @returns {{ topic: string, keyIdeas: string[], ready: number, rejected: boolean }}
 */
export function readProgress(text) {
  const topicMatch = text.match(new RegExp(`"topic"\\s*:\\s*${STRING}`));
  const topic = topicMatch ? unescape(topicMatch[1]) : '';

  let keyIdeas = [];
  const kcStart = text.search(/"key_concepts"\s*:\s*\[/);
  if (kcStart !== -1) {
    const rest = text.slice(kcStart);
    const body = rest.slice(rest.indexOf('[') + 1, rest.includes(']') ? rest.indexOf(']') : undefined);
    keyIdeas = [...body.matchAll(new RegExp(STRING, 'g'))].map((m) => unescape(m[1]));
  }

  // A question is "ready" once its last field (difficulty) has been written.
  const finished = (text.match(/"difficulty"\s*:\s*"(easy|medium|hard)"/g) || []).length;
  const started = (text.match(/"question_text"\s*:/g) || []).length;
  const ready = Math.max(finished, started - 1, 0);

  const rejected = /"status"\s*:\s*"rejected"/.test(text);
  return { topic, keyIdeas, ready, rejected };
}
