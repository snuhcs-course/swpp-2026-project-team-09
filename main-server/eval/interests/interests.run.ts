/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { LIST_TOPICS, type ListTopic } from '../../src/interests/list.js';
import { listTopicsOfItem, listTopicsOfWords, normalisedTopics } from '../../src/interests/topics.js';
import { dotEnv, EVAL_KEYS } from '../options.ts';
import {
  Asking,
  efficiencyOf,
  HELD_OUT_RUN,
  IN_USE_MAX,
  K,
  keyOf,
  LIMITS,
  MODEL,
  PROVIDER,
  RUN,
  SEED,
} from './asking.ts';
import { cosine, EMBEDDING_MODEL, type Interest, judgedFits, scoredFits } from './methods.ts';
import { report, type Method, type ScoredMethod } from './report.ts';
import { atThreshold } from './runs.ts';
import { goldCells, type Item, itemsOf, type Part, shuffled } from './items.ts';
import { FILES, readInterestsFile, thresholdsSchema, wordsSchema } from './sets.ts';
import { askForTopics } from './today.ts';

// The interest-fit run (README.md, Running), which `pnpm eval:interests` starts. It reads the DEVELOPMENT parts, or
// with INTERESTS_PART=held-out the held-out parts, once the user has ruled the thresholds and the methods that read
// them (thresholds.yaml). Each model method runs K times. Every answer is saved under the run folder with what the model answered, its tokens
// and its time, and a saved answer is read back instead of asked again, so a rerun costs nothing.
// INTERESTS_BUDGET_USD caps the spend of all runs together, USD 5 unless it says otherwise.

interface TopicRun {
  itemTopics: Map<string, string[]>;
  interestTopics: Map<string, string[]>;
}

// Today, one run: each item is read in turn with the topics in use so far, the most used first; the interests are
// read after all, as a User watching them now would be, and match by an equal topic.
async function todayRun(asking: Asking, items: Item[], interests: string[], run: number): Promise<TopicRun> {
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
    const topics = await asking.ask('today', keyOf(id, run), [] as string[], async (model) => {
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
    const read = await asking.ask('today', keyOf(`interest:${words}`, run), [] as string[], async (model) => {
      const value = await askForTopics(model, words, used, LIMITS);
      return { value, raw: { inUse: used.length, topics: value } };
    });
    // As InterestsService.watch keeps it when the reading gives nothing.
    interestTopics.set(words, read.length === 0 ? normalisedTopics([words]) : read);
  }
  return { itemTopics, interestTopics };
}

async function listRun(
  asking: Asking,
  items: Item[],
  topics: ListTopic[],
  words: string[],
  run: number,
): Promise<TopicRun> {
  const itemTopics = new Map<string, string[]>();
  for (const { id, text } of items) {
    // oxlint-disable-next-line no-await-in-loop -- one call at a time
    const chosen = await asking.ask('list', keyOf(id, run), [] as string[], (model) =>
      listTopicsOfItem(model, text, topics, LIMITS),
    );
    itemTopics.set(id, chosen);
  }
  const interestTopics = new Map<string, string[]>(topics.map(({ name }) => [name, [name]]));
  for (const word of words) {
    // oxlint-disable-next-line no-await-in-loop -- one call at a time
    const mapped = await asking.ask('list', keyOf(`word:${word}`, run), [] as string[], (model) =>
      listTopicsOfWords(model, word, topics, LIMITS),
    );
    interestTopics.set(word, mapped);
  }
  return { itemTopics, interestTopics };
}

async function judgeRun(
  asking: Asking,
  items: Item[],
  interests: Interest[],
  run: number,
): Promise<Map<string, Set<string>>> {
  const judged = new Map<string, Set<string>>();
  for (const { id, text } of items) {
    // oxlint-disable-next-line no-await-in-loop -- one call at a time
    const fits = await asking.ask('judge', keyOf(id, run), [] as string[], (model) =>
      judgedFits(model, text, interests, LIMITS),
    );
    judged.set(id, new Set(fits));
  }
  return judged;
}

// A 0–100 score of every interest for every item, from one call per item.
async function scoreRun(
  asking: Asking,
  items: Item[],
  interests: Interest[],
  run: number,
): Promise<Map<string, Map<string, number>>> {
  const scores = new Map<string, Map<string, number>>();
  for (const { id, text } of items) {
    // oxlint-disable-next-line no-await-in-loop -- one call at a time
    const given = await asking.ask('score', keyOf(id, run), [] as number[], (model) =>
      scoredFits(model, text, interests, LIMITS),
    );
    scores.set(id, new Map(interests.map(({ name }, index) => [name, given[index] ?? 0])));
  }
  return scores;
}

// The cosine of the item's embedding and the interest's: a list topic as its name and meaning, a word as typed.
async function embedScores(
  asking: Asking,
  items: Item[],
  interests: Interest[],
): Promise<Map<string, Map<string, number>>> {
  const texts = new Map<string, string>([
    ...items.map(({ id, text }): [string, string] => [id, text]),
    ...interests.map(({ name, meaning }): [string, string] => [
      `interest:${name}`,
      meaning === null ? name : `${name}: ${meaning}`,
    ]),
  ]);
  const vectors = await asking.embeddings(texts);
  const interestVector = (name: string): number[] => vectors.get(`interest:${name}`) ?? [];
  return new Map(
    items.map(({ id }) => [
      id,
      new Map(interests.map(({ name }) => [name, cosine(vectors.get(id) ?? [], interestVector(name))])),
    ]),
  );
}

function interestsOf(topics: ListTopic[], words: string[]): Interest[] {
  return [...topics.map(({ name, meaning }) => ({ name, meaning })), ...words.map((name) => ({ name, meaning: null }))];
}

function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

const RUNS = Array.from({ length: K }, (_, index) => index + 1);

async function methodsOf(
  asking: Asking,
  items: Item[],
  topics: ListTopic[],
  words: string[],
  withJudge: boolean,
): Promise<Method[]> {
  const names = topics.map(({ name }) => name);
  const interests = interestsOf(topics, words);
  const today: TopicRun[] = [];
  const list: TopicRun[] = [];
  const judge: Map<string, Set<string>>[] = [];
  for (const run of RUNS) {
    // oxlint-disable-next-line no-await-in-loop -- runs one after another, so a budget stop leaves whole runs
    today.push(await todayRun(asking, items, [...names, ...words], run));
    // oxlint-disable-next-line no-await-in-loop -- as above
    list.push(await listRun(asking, items, topics, words, run));
    if (withJudge) {
      // oxlint-disable-next-line no-await-in-loop -- as above
      judge.push(await judgeRun(asking, items, interests, run));
    }
  }
  const ids = new Set(items.map(({ id }) => id));
  return [
    {
      method: 'today',
      runs: today.map(({ itemTopics, interestTopics }) => ({ itemTopics, interestTopics, judged: null })),
      efficiency: efficiencyOf(asking, 'today', ids),
    },
    {
      method: 'list',
      runs: list.map(({ itemTopics, interestTopics }) => ({ itemTopics, interestTopics, judged: null })),
      efficiency: efficiencyOf(asking, 'list', ids),
    },
    ...(withJudge
      ? [
          {
            method: 'judge',
            runs: judge.map((judged) => ({ itemTopics: null, interestTopics: null, judged })),
            efficiency: efficiencyOf(asking, 'judge', ids),
          },
        ]
      : []),
  ];
}

async function scoreOf(asking: Asking, items: Item[], interests: Interest[]): Promise<ScoredMethod> {
  const score: Map<string, Map<string, number>>[] = [];
  for (const run of RUNS) {
    // oxlint-disable-next-line no-await-in-loop -- runs one after another
    score.push(await scoreRun(asking, items, interests, run));
  }
  const ids = new Set(items.map(({ id }) => id));
  return { method: 'score', unit: 'score 0–100', runs: score, efficiency: efficiencyOf(asking, 'score', ids) };
}

async function scoredOf(asking: Asking, items: Item[], topics: ListTopic[], words: string[]): Promise<ScoredMethod[]> {
  const interests = interestsOf(topics, words);
  const ids = new Set(items.map(({ id }) => id));
  return [
    await scoreOf(asking, items, interests),
    {
      method: 'embed',
      unit: `cosine, ${EMBEDDING_MODEL}`,
      runs: [await embedScores(asking, items, interests)],
      efficiency: efficiencyOf(asking, 'embed', ids),
    },
  ];
}

// The held-out read covers only the methods the user ruled, the score at the threshold the development parts chose.
async function heldOutMethods(asking: Asking, items: Item[], topics: ListTopic[], words: string[]): Promise<Method[]> {
  const { status, heldOut } = readInterestsFile(FILES.thresholds, thresholdsSchema);
  if (status !== 'ruled' || heldOut === undefined || heldOut.runs !== K) {
    throw new Error('The held-out parts are read only as thresholds.yaml rules');
  }
  const unsupported = heldOut.methods.filter((method) => !['today', 'list', 'score'].includes(method));
  if (unsupported.length > 0) {
    throw new Error(`The held-out read does not run ${unsupported.join(', ')}`);
  }
  const listed = await methodsOf(asking, items, topics, words, false);
  const score = heldOut.methods.includes('score') ? await scoreOf(asking, items, interestsOf(topics, words)) : null;
  return [
    ...listed.filter(({ method }) => heldOut.methods.some((name) => name === method)),
    ...(score === null
      ? []
      : [
          {
            method: `score ≥ ${heldOut.scoreThreshold}`,
            runs: score.runs.map((scores) => atThreshold(scores, heldOut.scoreThreshold)),
            efficiency: score.efficiency,
          },
        ]),
  ];
}

test('the interest-fit run', async () => {
  const part: Part = process.env.INTERESTS_PART === 'held-out' ? 'held-out' : 'development';
  const folder = part === 'held-out' ? HELD_OUT_RUN : RUN;
  mkdirSync(folder, { recursive: true });
  const budget = Number(process.env.INTERESTS_BUDGET_USD ?? '5');
  const asking = new Asking(dotEnv()[EVAL_KEYS[PROVIDER]] ?? '', budget, folder);
  const topics = [...LIST_TOPICS];
  const words = readInterestsFile(FILES.words, wordsSchema).words;
  const { events, parties } = await itemsOf(part);
  const items = [...events, ...parties];
  const methods =
    part === 'held-out'
      ? await heldOutMethods(asking, items, topics, words)
      : await methodsOf(asking, items, topics, words, true);
  const scored = part === 'held-out' ? [] : await scoredOf(asking, items, topics, words);
  const names = topics.map(({ name }) => name);
  const { markdown, json } = report({
    part,
    methods,
    scored,
    cells: goldCells([...names, ...words]),
    events: events.map(({ id }) => id),
    parties: parties.map(({ id }) => id),
    topics: names,
    words,
    thresholds: readInterestsFile(FILES.thresholds, thresholdsSchema).thresholds,
    meta: {
      date: new Date().toISOString(),
      commit: git('rev-parse', 'HEAD'),
      command: `${part === 'held-out' ? 'INTERESTS_PART=held-out ' : ''}pnpm eval:interests (in main-server, with OPENROUTER_API_KEY)`,
      model: `${PROVIDER} ${MODEL}; provider defaults for temperature and top-p, no seed; at most ${LIMITS.maxOutputTokens} output tokens, ${LIMITS.timeoutMs} ms`,
      prompts: `src/interests/topics.ts ${git('rev-parse', '--short', 'HEAD:main-server/src/interests/topics.ts')}, eval/interests/methods.ts ${git('rev-parse', '--short', 'HEAD:main-server/eval/interests/methods.ts')}`,
      embeddings: EMBEDDING_MODEL,
      runs: K,
      spentUsd: Number(asking.spent().toFixed(4)),
    },
  });
  writeFileSync(new URL('report.md', folder), markdown);
  writeFileSync(new URL('report.json', folder), `${JSON.stringify(json, null, 1)}\n`);
});
