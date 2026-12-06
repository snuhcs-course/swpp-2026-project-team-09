/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { APICallError, RetryError } from 'ai';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NoAnswerError, type RunObserver, type StepEnd } from '../src/assistant/adapter.js';
import { failedOutcome, RunRecord } from '../src/assistant/run-record.js';
import { POLICY } from '../src/usage/usage-events.js';

// A run's record (P08 ticket 19): what it counts from what a run tells it, what it leaves out, and how a failed run
// is named. The clock is the test's.

const TOOLS = new Set(['getMenus', 'showOnMap', 'findParties']);

function step(more: Partial<StepEnd> = {}): StepEnd {
  return {
    finishReason: 'tool-calls',
    toolErrors: [],
    inputTokens: undefined,
    outputTokens: undefined,
    cacheReadTokens: undefined,
    cacheWriteTokens: undefined,
    ...more,
  };
}

function recordAt(clock: { now: number }, also?: RunObserver): RunRecord {
  return new RunRecord('anthropic', TOOLS, 2, also, () => clock.now);
}

// The gates on the run's model and on its steps, on for the tests of what the record counts.
function counted(): void {
  POLICY.runModel = true;
  POLICY.runSteps = true;
}

afterEach(() => {
  POLICY.tokens = false;
  POLICY.toolNames = false;
  POLICY.runModel = false;
  POLICY.runSteps = false;
});

describe("A run record, while the policy names only the outcome, the time and the question's number", () => {
  it('sends those three and nothing else of the run', () => {
    const clock = { now: 1000 };
    const record = recordAt(clock);

    record.toolEnded({ callId: 'a', name: 'getMenus', input: { meal: 'lunch' }, ms: 30.2, result: ['김치찌개'] });
    record.stepEnded(step());
    record.stepEnded(step({ finishReason: 'stop', inputTokens: 1200, outputTokens: 40 }));
    clock.now = 4321.6;

    expect(record.properties('answered')).toEqual({ user_messages: 2, total_ms: 3322, outcome: 'answered' });
  });

  it.each([
    ['runModel', ['model', 'via']],
    ['runSteps', ['steps', 'tool_calls', 'tool_errors', 'tool_ms', 'finish']],
    ['toolNames', ['tools']],
    ['tokens', ['input_tokens', 'output_tokens', 'cache_read_tokens', 'cache_write_tokens']],
  ] as const)('POLICY.%s alone adds %j', (gate, names) => {
    POLICY[gate] = true;

    const properties = recordAt({ now: 0 }).properties('answered');

    expect(Object.keys(properties).toSorted()).toEqual(['outcome', 'total_ms', 'user_messages', ...names].toSorted());
  });

  it('still gives the log line its counts', () => {
    const clock = { now: 0 };
    const record = recordAt(clock);

    record.toolEnded({ callId: 'a', name: 'getMenus', input: {}, ms: 30.2, result: 'ok' });
    record.stepEnded(step({ finishReason: 'stop' }));
    clock.now = 100;

    expect(record.counts()).toEqual({ steps: 1, toolCalls: 1, totalMs: 100, toolMs: 30 });
  });
});

describe('A run record', () => {
  it('counts the steps, the tool calls and their time, and names each tool once, in order', () => {
    POLICY.toolNames = true;
    counted();
    const clock = { now: 1000 };
    const record = recordAt(clock);

    record.toolEnded({ callId: 'a', name: 'showOnMap', input: { layer: 'dining' }, ms: 12.4, result: 'ok' });
    record.toolEnded({ callId: 'b', name: 'getMenus', input: { meal: 'lunch' }, ms: 30.2, result: ['김치찌개'] });
    record.stepEnded(step());
    record.toolEnded({ callId: 'c', name: 'getMenus', input: { meal: 'dinner' }, ms: 20, error: new Error('down') });
    record.stepEnded(step({ toolErrors: [{ callId: 'c', name: 'getMenus', error: new Error('down') }] }));
    record.stepEnded(step({ finishReason: 'stop' }));
    clock.now = 4321.6;

    expect(record.properties('answered')).toEqual({
      model: 'claude-haiku-5-5',
      via: 'anthropic',
      steps: 3,
      user_messages: 2,
      tools: ['getMenus', 'showOnMap'],
      tool_calls: 3,
      tool_errors: 1,
      total_ms: 3322,
      tool_ms: 63,
      finish: 'stop',
      outcome: 'answered',
    });
  });

  it('names no tool while the policy does not name them, and still counts the calls', () => {
    counted();
    const record = recordAt({ now: 0 });

    record.toolEnded({ callId: 'a', name: 'getMenus', input: { meal: 'lunch' }, ms: 1, result: 'ok' });
    record.stepEnded(step({ finishReason: 'stop' }));

    const properties = record.properties('answered');
    expect(properties).not.toHaveProperty('tools');
    expect(properties).toMatchObject({ tool_calls: 1, tool_errors: 0 });
    expect(JSON.stringify(properties)).not.toContain('getMenus');
  });
});

describe("A run record's tool names", () => {
  it('holds nothing a tool was given or gave back, and no name the model made up', () => {
    POLICY.toolNames = true;
    counted();
    const record = recordAt({ now: 0 });

    record.toolEnded({ callId: 'a', name: 'getMenus', input: { place: '학생회관' }, ms: 1, result: '김치찌개 5000원' });
    // A call the SDK refused before it ran: a tool that does not exist, by a name only the model wrote.
    record.stepEnded(
      step({ toolErrors: [{ callId: 'b', name: '학생회관 메뉴 알려줘', error: new Error('no tool') }] }),
    );

    const properties = record.properties('no_answer');
    expect(properties.tools).toEqual(['getMenus']);
    expect(properties).toMatchObject({ tool_calls: 2, tool_errors: 1 });
    expect(JSON.stringify(properties)).not.toMatch(/학생회관|김치찌개|no tool/u);
  });

  it('a run that ended before its first step did has finish none', () => {
    POLICY.toolNames = true;
    counted();
    expect(recordAt({ now: 0 }).properties('timeout')).toMatchObject({ steps: 0, finish: 'none', tools: [] });
  });
});

describe("A run record's token counts, and the benchmark's observer", () => {
  it('gives a finish reason it does not know as other', () => {
    counted();
    const record = recordAt({ now: 0 });
    record.stepEnded(step({ finishReason: 'a new reason' }));
    expect(record.properties('answered').finish).toBe('other');
  });

  it('sums the token counts, and sends them only once the policy names them', () => {
    const record = recordAt({ now: 0 });
    record.stepEnded(step({ inputTokens: 1200, outputTokens: 40, cacheReadTokens: 1000, cacheWriteTokens: 150 }));
    record.stepEnded(step({ inputTokens: 1500, outputTokens: 90, cacheReadTokens: 1150 }));

    expect(record.tokensUsed()).toEqual({ input: 2700, output: 130, cacheRead: 2150, cacheWrite: 150 });
    expect(record.properties('answered')).not.toHaveProperty('input_tokens');

    POLICY.tokens = true;
    expect(record.properties('answered')).toMatchObject({
      input_tokens: 2700,
      output_tokens: 130,
      cache_read_tokens: 2150,
      cache_write_tokens: 150,
    });
  });

  it("tells the benchmark's observer all it was told", () => {
    const also = { toolEnded: vi.fn(), stepEnded: vi.fn(), replied: vi.fn() };
    const record = recordAt({ now: 0 }, also);
    const call = { callId: 'a', name: 'showOnMap', input: {}, ms: 1, result: 'ok' };
    const ended = step();
    const reply = { modelText: '안녕하세요.', approvalLine: false };

    record.toolEnded(call);
    record.stepEnded(ended);
    record.replied(reply);

    expect(also.toolEnded).toHaveBeenCalledExactlyOnceWith(call);
    expect(also.stepEnded).toHaveBeenCalledExactlyOnceWith(ended);
    expect(also.replied).toHaveBeenCalledExactlyOnceWith(reply);
  });
});

describe('failedOutcome', () => {
  it.each([
    ['no answer inside the steps', new NoAnswerError('No answer within 8 steps'), 'no_answer'],
    ['the time ran out', new DOMException('The operation timed out', 'TimeoutError'), 'timeout'],
    [
      "the provider's refusal",
      new APICallError({ message: 'overloaded', url: 'https://example.test', requestBodyValues: {}, statusCode: 529 }),
      'model_error',
    ],
    [
      'a call the library gave up retrying',
      new RetryError({ message: 'gave up', reason: 'maxRetriesExceeded', errors: [new Error('overloaded')] }),
      'model_error',
    ],
    ['anything else', new TypeError('boom'), 'error'],
    ['a thrown value that is no error', 'boom', 'error'],
  ])('%s → %s', (_case, error, outcome) => {
    expect(failedOutcome(error)).toBe(outcome);
  });
});

// ADR 0005: in src/assistant only adapter.ts knows the model library, so that moving the Assistant replaces that file.
describe('The model library', () => {
  const ASSISTANT = join(import.meta.dirname, '../src/assistant');
  // The library's packages, each whole or by a subpath (`ai/test`), named in any of TypeScript's ways to bring a
  // module in: after `from` (an import, a type-only import, a re-export), after `import` alone (a bare import), in
  // `import(…)` (a dynamic import, and a type's `import('ai').X`) and in `require(…)` (pull request 1045's review).
  const LIBRARY = /(?:\bfrom|\bimport|\brequire)\s*\(?\s*['"`](?:ai|@ai-sdk|@openrouter)(?:\/[^'"`]*)?['"`]/u;
  const importsLibrary = (source: string): boolean => LIBRARY.test(source);

  it('is imported by adapter.ts alone among the files of src/assistant', () => {
    const files = readdirSync(ASSISTANT, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.ts'));

    const importing = files.filter((file) => importsLibrary(readFileSync(join(ASSISTANT, file), 'utf8')));

    expect(files.length).toBeGreaterThan(10);
    expect(importing).toEqual(['adapter.ts']);
  });

  // The guard itself, on planted lines rather than on the server's code.
  it.each([
    ['an import', "import { generateText } from 'ai';"],
    ['a type-only import', "import type { ModelMessage } from 'ai';"],
    ['an import over several lines', "import {\n  generateText,\n  stepCountIs,\n} from 'ai';"],
    ['a re-export', "export { tool } from 'ai';"],
    ['a bare import', "import 'ai';"],
    ['a dynamic import', "const library = await import('ai');"],
    ['a dynamic import over two lines', "const library = await import(\n  'ai'\n);"],
    ['a type-position import', "let model: import('ai').LanguageModel;"],
    ['a subpath of the library', "import { MockLanguageModelV3 } from 'ai/test';"],
    ['an internal subpath, dynamically', "await import('ai/internal');"],
    ["a provider's package", "import { createAnthropic } from '@ai-sdk/anthropic';"],
    ["a provider's package by a subpath", "import type { X } from '@ai-sdk/provider-utils/test';"],
    ["OpenRouter's package, with double quotes", 'import { createOpenRouter } from "@openrouter/ai-sdk-provider";'],
    ['a require', "const { generateText } = require('ai');"],
    ['a dynamic import in a template string', 'await import(`ai`);'],
  ])('the guard finds %s', (_case, line) => {
    expect(importsLibrary(line)).toBe(true);
  });

  it.each([
    ["the adapter, which is this server's own file", "import { type Model } from './adapter.js';"],
    ['a package whose name only starts the same', "import { aim } from 'aimless';"],
    ['a file whose name only starts the same', "import { tools } from './ai/tools.js';"],
    ['a scope whose name only starts the same', "import { x } from '@ai-sdk-like/anthropic';"],
    ['the word in a string that brings nothing in', "const attachedBy = kind === 'ai' ? 'ai' : 'own';"],
  ])('the guard passes %s', (_case, line) => {
    expect(importsLibrary(line)).toBe(false);
  });
});
