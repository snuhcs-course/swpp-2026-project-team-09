/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { causeOf, type Model } from '../../src/assistant/adapter.js';
import { modelThrough } from '../../src/assistant/model-port.js';
import { askForTopics, normalisedTopics, type TopicsLimits } from '../../src/interests/topics.js';
import { labelledPlaces, savedPage, savedPosts } from '../collection/gold.ts';
import { readPost, workerParsers } from '../collection/read-post.ts';
import { addTokens, costOf, NO_TOKENS, pricesOf, type Prices } from '../cost.ts';
import { dotEnv, EVAL_KEYS } from '../options.ts';
import { Recorder } from '../recorder.ts';
import { type Answer, judgedFits, listTopicsOfItem, listTopicsOfWords, type ListTopic } from './methods.ts';
import { report, type MethodResult } from './report.ts';
import { type Cells, cellsOf } from './score.ts';
import {
  eventsSchema,
  FILES,
  goldSchema,
  partiesSchema,
  readInterestsFile,
  thresholdsSchema,
  topicsSchema,
  wordsSchema,
} from './sets.ts';

// The interest-fit run (README.md, Running), which `pnpm eval:interests` starts. It reads the DEVELOPMENT parts only.
// Every answer is saved under the run folder with what the model answered, and a saved answer is read back instead of
// asked again, so a rerun costs nothing. INTERESTS_BUDGET_USD caps the spend of all runs together, USD 5 unless it says
// otherwise.

const RUN = new URL('../results/interests/', import.meta.url);
const PROVIDER = 'openrouter';
// The server's own model for OpenRouter (src/common/llm-keys.ts), and its limits (src/common/settings.ts).
const MODEL = 'anthropic/claude-haiku-5.5';
const LIMITS: TopicsLimits = { timeoutMs: 30_000, maxOutputTokens: 4000 };
const SEED = 20_261_203;
const IN_USE_MAX = 200;

interface Saved {
  value: string[];
  raw: unknown;
  failure: string | null;
  costUsd: number;
  ms: number;
}

type SavedFile = Record<string, Saved>;

function fileOf(name: string): URL {
  return new URL(`${name}.json`, RUN);
}

function readSaved(name: string): SavedFile {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the run's own file, written below
  return existsSync(fileOf(name)) ? (JSON.parse(readFileSync(fileOf(name), 'utf8')) as SavedFile) : {};
}

// The calls of the run, one saved file per method.
class Asking {
  private readonly recorder = new Recorder({ temperature: null, topP: null });
  private readonly model: Model | null;
  private readonly files = new Map<string, SavedFile>();

  constructor(
    key: string,
    private readonly prices: Prices,
    private readonly budget: number,
  ) {
    this.model = key === '' ? null : this.recorder.wrap(modelThrough(PROVIDER, key, MODEL, 'off'));
  }

  spent(): number {
    return [...this.names()].reduce(
      (sum, name) => sum + Object.values(this.saved(name)).reduce((s, { costUsd }) => s + costUsd, 0),
      0,
    );
  }

  calls(name: string): Saved[] {
    return Object.values(this.saved(name));
  }

  // A failed call answers nothing, as the product's own reading does.
  async ask(name: string, key: string, call: (model: Model) => Promise<Answer<string[]>>): Promise<string[]> {
    const file = this.saved(name);
    const before = file[key];
    if (before !== undefined) {
      return before.value;
    }
    if (this.model === null) {
      throw new Error(`No ${EVAL_KEYS[PROVIDER]}, and no saved answer for ${name} ${key}`);
    }
    if (this.spent() > this.budget) {
      throw new Error(`The budget of USD ${this.budget} is spent`);
    }
    this.recorder.begin();
    const startedAt = Date.now();
    let entry: Omit<Saved, 'costUsd' | 'ms'>;
    try {
      const { value, raw } = await call(this.model);
      entry = { value, raw, failure: null };
    } catch (error) {
      entry = { value: [], raw: null, failure: causeOf(error) };
    }
    const ms = Date.now() - startedAt;
    let tokens = NO_TOKENS;
    for (const { usage } of this.recorder.take()) {
      tokens = addTokens(tokens, usage ?? {});
    }
    file[key] = { ...entry, costUsd: costOf(tokens, this.prices), ms };
    writeFileSync(fileOf(name), `${JSON.stringify(file, null, 1)}\n`);
    return file[key].value;
  }

  private *names(): Iterable<string> {
    yield* ['today', 'list', 'judge'];
  }

  private saved(name: string): SavedFile {
    const file = this.files.get(name) ?? readSaved(name);
    this.files.set(name, file);
    return file;
  }
}

interface Item {
  id: string;
  text: string;
}

// A fixed shuffle of the items, so that today's topics in use grow as events and 파티 come in mixed.
function shuffled<Value>(values: readonly Value[], seed: number): Value[] {
  let state = seed;
  const next = (): number => {
    state = Math.imul(state + 0x6d_2b_79_f5, 1);
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
  const out = [...values];
  for (let index = out.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1));
    [out[index], out[other]] = [out[other], out[index]];
  }
  return out;
}

async function developmentItems(): Promise<{ events: Item[]; parties: Item[] }> {
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const saved = savedPosts();
  const events = readInterestsFile(FILES.events, eventsSchema)
    .events.filter(({ part }) => part === 'development')
    .map(({ id, post }) => {
      const record = saved.get(post);
      if (record === undefined) {
        throw new Error(`No saved post ${post}`);
      }
      const read = readPost(record, savedPage(post), parsers, places);
      // As the topics step reads a published event: its title and description.
      return { id, text: `${read.title}\n${read.description}` };
    });
  const parties = readInterestsFile(FILES.parties, partiesSchema)
    .parties.filter(({ part }) => part === 'development')
    // As the topics step reads a recruiting Quest: its title and description.
    .map(({ id, title, description }) => ({ id, text: `${title}\n${description}` }));
  return { events, parties };
}

// Today: each item is read in turn with the topics in use so far, the most used first; the interests are read after
// all, as a User watching them now would be, and match by an equal topic.
async function today(asking: Asking, items: Item[], interests: string[]): Promise<MethodResult> {
  const uses = new Map<string, number>();
  const inUse = (): string[] =>
    [...uses]
      .toSorted(([a, x], [b, y]) => y - x || a.localeCompare(b))
      .slice(0, IN_USE_MAX)
      .map(([topic]) => topic);
  const itemTopics = new Map<string, string[]>();
  for (const { id, text } of shuffled(items, SEED)) {
    const used = inUse();
    // oxlint-disable-next-line no-await-in-loop -- each reading is given the topics the ones before it added
    const topics = await asking.ask('today', id, async (model) => {
      const value = await askForTopics(model, text, used, LIMITS);
      return { value, raw: { inUse: used.length, topics: value } };
    });
    itemTopics.set(id, topics);
    for (const topic of topics) {
      uses.set(topic, (uses.get(topic) ?? 0) + 1);
    }
  }
  const used = inUse();
  const interestTopics = new Map<string, string[]>();
  for (const words of interests) {
    // oxlint-disable-next-line no-await-in-loop -- one call at a time
    const read = await asking.ask('today', `interest:${words}`, async (model) => {
      const value = await askForTopics(model, words, used, LIMITS);
      return { value, raw: { inUse: used.length, topics: value } };
    });
    // As InterestsService.watch keeps it when the reading gives nothing.
    interestTopics.set(words, read.length === 0 ? normalisedTopics([words]) : read);
  }
  return { method: 'today', itemTopics, interestTopics, judged: null };
}

async function list(asking: Asking, items: Item[], topics: ListTopic[], words: string[]): Promise<MethodResult> {
  const itemTopics = new Map<string, string[]>();
  for (const { id, text } of items) {
    // oxlint-disable-next-line no-await-in-loop -- one call at a time
    itemTopics.set(id, await asking.ask('list', id, (model) => listTopicsOfItem(model, text, topics, LIMITS)));
  }
  const interestTopics = new Map<string, string[]>(topics.map(({ name }) => [name, [name]]));
  for (const word of words) {
    // oxlint-disable-next-line no-await-in-loop -- one call at a time
    const mapped = await asking.ask('list', `word:${word}`, (model) => listTopicsOfWords(model, word, topics, LIMITS));
    interestTopics.set(word, mapped);
  }
  return { method: 'list', itemTopics, interestTopics, judged: null };
}

async function judge(asking: Asking, items: Item[], topics: ListTopic[], words: string[]): Promise<MethodResult> {
  const interests = [
    ...topics.map(({ name, meaning }) => ({ name, meaning })),
    ...words.map((name) => ({ name, meaning: null })),
  ];
  const judged = new Map<string, Set<string>>();
  for (const { id, text } of items) {
    // oxlint-disable-next-line no-await-in-loop -- one call at a time
    const fits = await asking.ask('judge', id, (model) => judgedFits(model, text, interests, LIMITS));
    judged.set(id, new Set(fits));
  }
  return { method: 'judge', itemTopics: null, interestTopics: null, judged };
}

function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

function goldCells(interests: string[]): Cells {
  const items = [
    ...readInterestsFile(FILES.eventsGold, goldSchema).items,
    ...readInterestsFile(FILES.partiesGold, goldSchema).items,
  ];
  return cellsOf({ labeller: 'claude-agents', labelledOn: '2026-12-03', items }, interests);
}

function callsOf(asking: Asking): Record<string, { calls: number; failures: number; costUsd: number }> {
  return Object.fromEntries(
    ['today', 'list', 'judge'].map((name) => {
      const made = asking.calls(name);
      const failures = made.filter(({ failure }) => failure !== null).length;
      return [name, { calls: made.length, failures, costUsd: made.reduce((sum, { costUsd }) => sum + costUsd, 0) }];
    }),
  );
}

test('the interest-fit run on the development parts', async () => {
  mkdirSync(RUN, { recursive: true });
  const env = dotEnv();
  const budget = Number(process.env.INTERESTS_BUDGET_USD ?? '5');
  const asking = new Asking(env[EVAL_KEYS[PROVIDER]] ?? '', await pricesOf(PROVIDER, MODEL), budget);
  const topics = readInterestsFile(FILES.topics, topicsSchema).topics;
  const words = readInterestsFile(FILES.words, wordsSchema).words;
  const names = topics.map(({ name }) => name);
  const { events, parties } = await developmentItems();
  const items = [...events, ...parties];
  const results = [
    await today(asking, items, [...names, ...words]),
    await list(asking, items, topics, words),
    await judge(asking, items, topics, words),
  ];
  const interests = [...names, ...words];
  const { markdown, json } = report({
    results,
    cells: goldCells(interests),
    events: events.map(({ id }) => id),
    parties: parties.map(({ id }) => id),
    topics: names,
    words,
    thresholds: readInterestsFile(FILES.thresholds, thresholdsSchema).thresholds,
    meta: {
      date: new Date().toISOString(),
      commit: git('rev-parse', 'HEAD'),
      model: `${PROVIDER} ${MODEL}`,
      spentUsd: asking.spent(),
      calls: callsOf(asking),
    },
  });
  writeFileSync(new URL('report.md', RUN), markdown);
  writeFileSync(new URL('report.json', RUN), `${JSON.stringify(json, null, 1)}\n`);
});
