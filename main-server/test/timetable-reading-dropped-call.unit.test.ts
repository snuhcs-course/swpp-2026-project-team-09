/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { APICallError, generateText, wrapLanguageModel } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';
import { type Model, openRouterModel, retriedOnce } from '../src/assistant/adapter.js';
import { askForTimetable, type ReadingLimits } from '../src/timetable-reading/reading-model.js';

// P06 ticket 218: a call of the timetable reading that fails with no HTTP status, as the SDK reports a dropped
// connection, is tried once more by the same rule that tries 429 and 529 once more (`retriedOnce`), within the
// reading's deadline. Nothing else is tried again, and other callers' calls are not. No request leaves the test.

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// What the provider's fetch handling throws when the connection is lost before any answer (`handleFetchError` in
// @openrouter/ai-sdk-provider and @ai-sdk/provider-utils): an APICallError with no status.
function dropped(): APICallError {
  return new APICallError({
    message: 'Cannot connect to API: other side closed',
    url: OPENROUTER_URL,
    requestBodyValues: {},
    isRetryable: true,
  });
}

function providerError(statusCode: number): APICallError {
  return new APICallError({ message: 'refused', url: OPENROUTER_URL, requestBodyValues: {}, statusCode });
}

type Result = Awaited<ReturnType<MockLanguageModelV4['doGenerate']>>;

const TIMETABLE = { title: null, axis: ['9', '10'], blocks: [] };

function answerOf(text: string): Result {
  return {
    content: [{ type: 'text', text }],
    finishReason: { unified: 'stop', raw: undefined },
    usage: {
      inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
      outputTokens: { total: 1, text: 1, reasoning: undefined },
    },
    warnings: [],
  };
}

type Step = Error | Result | ((abortSignal: AbortSignal | undefined) => Error);

// A model behind the retry that does each step in turn, a step of a function failing with what it returns, and answers
// with the timetable after them.
function model(...steps: Step[]): { model: Model; calls: () => number } {
  const queue = [...steps];
  const inner = new MockLanguageModelV4({
    doGenerate: ({ abortSignal }): Promise<Result> => {
      const step = queue.shift() ?? answerOf(JSON.stringify(TIMETABLE));
      if (typeof step === 'function') {
        return Promise.reject(step(abortSignal));
      }
      return step instanceof Error ? Promise.reject(step) : Promise.resolve(step);
    },
  });
  return {
    model: wrapLanguageModel({ model: inner, middleware: retriedOnce(1000) }),
    calls: () => inner.doGenerateCalls.length,
  };
}

const IMAGE = { data: new Uint8Array([0x89, 0x50, 0x4e, 0x47]), mediaType: 'image/png' };

function limits(signal?: AbortSignal): ReadingLimits {
  return { timeoutMs: 24_000, maxOutputTokens: 1000, ...(signal === undefined ? {} : { signal }) };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("A timetable reading's model call that is dropped", () => {
  it('dropped with no HTTP status is tried once more, after the wait, and its answer is used', async () => {
    const { model: reading, calls } = model(dropped());

    const asked = askForTimetable(reading, IMAGE, limits());
    await vi.advanceTimersByTimeAsync(999);
    expect(calls()).toBe(1);
    await vi.advanceTimersByTimeAsync(1);

    expect((await asked).answer).toEqual(TIMETABLE);
    expect(calls()).toBe(2);
  });

  it('dropped twice fails with the second drop, as a failed call did before', async () => {
    const second = dropped();
    const { model: reading, calls } = model(dropped(), second);

    const failed = expect(askForTimetable(reading, IMAGE, limits())).rejects.toBe(second);
    await vi.advanceTimersByTimeAsync(1000);

    await failed;
    expect(calls()).toBe(2);
  });
});

describe("A timetable reading's model call that is dropped near the deadline", () => {
  it("dropped once the reading's deadline has passed is not tried again", async () => {
    const deadline = new AbortController();
    const { model: reading, calls } = model(() => {
      deadline.abort(new DOMException('The time ran out', 'TimeoutError'));
      return dropped();
    });

    const failed = expect(askForTimetable(reading, IMAGE, limits(deadline.signal))).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(2000);

    await failed;
    expect(calls()).toBe(1);
  });

  it('dropped, with the deadline passing during the wait, is not tried again', async () => {
    const deadline = new AbortController();
    const { model: reading, calls } = model(dropped());

    const failed = expect(askForTimetable(reading, IMAGE, limits(deadline.signal))).rejects.toMatchObject({
      name: 'TimeoutError',
    });
    await vi.advanceTimersByTimeAsync(500);
    deadline.abort(new DOMException('The time ran out', 'TimeoutError'));
    await vi.advanceTimersByTimeAsync(1000);

    await failed;
    expect(calls()).toBe(1);
  });
});

describe("A timetable reading's model call that is not dropped", () => {
  it.each([
    ['an answer not of the schema', answerOf('not a timetable')],
    ['an answer cut at its tokens', { ...answerOf('{"title":'), finishReason: { unified: 'length', raw: undefined } }],
  ] as const)('that the model answered, with %s, is never asked again', async (_as, answer) => {
    const { model: reading, calls } = model(answer);

    const failed = expect(askForTimetable(reading, IMAGE, limits())).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(2000);

    await failed;
    expect(calls()).toBe(1);
  });

  it.each([
    ['500', providerError(500)],
    ['503', providerError(503)],
    ['200 whose answer could not be read', providerError(200)],
    ['an error of no provider', new Error('The network went away')],
  ])('that fails with %s is not tried again', async (_as, error) => {
    const { model: reading, calls } = model(error);

    const failed = expect(askForTimetable(reading, IMAGE, limits())).rejects.toBe(error);
    await vi.advanceTimersByTimeAsync(2000);

    await failed;
    expect(calls()).toBe(1);
  });
});

describe("A timetable reading's model call that fails with 429 or 529", () => {
  it.each([429, 529])('that fails with %i is tried once more and answers, as before', async (status) => {
    const { model: reading, calls } = model(providerError(status));

    const asked = askForTimetable(reading, IMAGE, limits());
    await vi.advanceTimersByTimeAsync(1000);

    expect((await asked).answer).toEqual(TIMETABLE);
    expect(calls()).toBe(2);
  });

  it('that fails with 429, then is dropped, is not tried a third time', async () => {
    const second = dropped();
    const { model: reading, calls } = model(providerError(429), second);

    const failed = expect(askForTimetable(reading, IMAGE, limits())).rejects.toBe(second);
    await vi.advanceTimersByTimeAsync(3000);

    await failed;
    expect(calls()).toBe(2);
  });
});

describe('Another caller’s model call', () => {
  it('dropped with no HTTP status is not tried again, as before', async () => {
    const error = dropped();
    const { model: chat, calls } = model(error);

    await expect(generateText({ model: chat, prompt: '안녕', maxRetries: 0 })).rejects.toBe(error);
    expect(calls()).toBe(1);
  });
});

const reply = (): Response =>
  Response.json({
    id: 'gen-1',
    object: 'chat.completion',
    created: 1_800_000_000,
    model: 'anthropic/claude-haiku-5.5',
    choices: [{ index: 0, message: { role: 'assistant', content: JSON.stringify(TIMETABLE) }, finish_reason: 'stop' }],
    usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
  });

function socketClosed(): TypeError {
  return new TypeError('fetch failed', {
    cause: Object.assign(new Error('other side closed'), { code: 'UND_ERR_SOCKET' }),
  });
}

// The SDK's own error for a lost connection, through the OpenRouter model the server builds: the fetch fails as Node's
// does when the other side closes the socket, then answers.
describe('The OpenRouter model of the server', () => {
  it("tries a reading's call once more when the connection is lost, and sends nothing of the retry rule", async () => {
    const bodies: string[] = [];
    let sent = 0;
    const fetch = (...[, init]: Parameters<typeof globalThis.fetch>): Promise<Response> => {
      sent += 1;
      bodies.push(typeof init?.body === 'string' ? init.body : '');
      return sent === 1 ? Promise.reject(socketClosed()) : Promise.resolve(reply());
    };

    const asked = askForTimetable(openRouterModel('test-key', 'anthropic/claude-haiku-5.5', fetch), IMAGE, limits());
    await vi.advanceTimersByTimeAsync(1000);

    expect((await asked).answer).toEqual(TIMETABLE);
    expect(sent).toBe(2);
    expect(bodies[1]).not.toContain('dropped');
  });

  it("does not try another caller's call again when the connection is lost", async () => {
    let sent = 0;
    const fetch = (): Promise<Response> => {
      sent += 1;
      return Promise.reject(socketClosed());
    };

    const chat = generateText({
      model: openRouterModel('test-key', 'anthropic/claude-haiku-5.5', fetch),
      prompt: '안녕',
      maxRetries: 0,
    });
    const failed = expect(chat).rejects.toMatchObject({ name: 'AI_APICallError', statusCode: undefined });
    await vi.advanceTimersByTimeAsync(2000);

    await failed;
    expect(sent).toBe(1);
  });
});
