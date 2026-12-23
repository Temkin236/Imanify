/**
 * Plays the AI providers for the browser tests, so they need no key and no network.
 * The words in the question decide what happens. It says nothing about the real providers:
 * backend/src/__tests__/integration/aiProviders.live.test.ts asks those.
 */
const realFetch = globalThis.fetch;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const groq = (text, finish) => ({ choices: [{ delta: { content: text }, ...(finish && { finish_reason: finish }) }] });
const gemini = (text, finish) => ({ candidates: [{ content: { parts: [{ text }] }, ...(finish && { finishReason: finish }) }] });

function stream(chunks, { delay = 5, breakAfter = Infinity, signal } = {}) {
  const encoder = new TextEncoder();
  return new Response(new ReadableStream({
    async start(controller) {
      for (const [i, chunk] of chunks.entries()) {
        if (signal?.aborted) break;
        if (i === breakAfter) return controller.error(new Error('connection lost'));
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
        await wait(delay);
      }
      controller.close();
    }
  }), { headers: { 'content-type': 'text/event-stream' } });
}

globalThis.fetch = async (input, init) => {
  const url = String(input instanceof Request ? input.url : input);
  const isGroq = url.startsWith('https://api.groq.com/');
  const isGemini = url.startsWith('https://generativelanguage.googleapis.com/');
  if (!isGroq && !isGemini) return realFetch(input, init);

  const body = JSON.parse(init.body);
  const question = isGroq ? body.messages.at(-1).content : body.contents.at(-1).parts[0].text;
  const { signal } = init;
  if (question.includes('DOWN')) return new Response('{}', { status: 503 });
  if (isGemini) return stream([gemini('The second helper '), gemini('answers.', 'STOP')], { signal });
  if (question.includes('BUSY')) return new Response('{}', { status: 503 });
  if (question.includes('SLOW')) return stream(Array.from({ length: 200 }, (_, i) => groq(`word${i} `)), { delay: 100, signal });
  if (question.includes('BREAK')) return stream([groq('Half of '), groq('an answer'), groq(' never sent')], { delay: 50, breakAfter: 2, signal });
  if (question.includes('INVENT')) return stream([groq('As in Quran 200:1 and Sahih al-Bukhari 99999.', 'stop')], { signal });
  return stream([groq('Patience '), groq('is **sabr**.', 'stop')], { signal });
};
