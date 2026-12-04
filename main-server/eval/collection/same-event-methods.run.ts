/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mkdirSync, writeFileSync } from 'node:fs';
import { type Model } from '../../src/assistant/adapter.js';
import { modelThrough } from '../../src/assistant/model-port.js';
import { type LlmProvider, MODEL_IDS } from '../../src/common/llm-keys.ts';
import { type SameEventQuestion, type SessionChoice } from '../../src/global-events/same-event-choice.js';
import { type Prices, pricesOf } from '../cost.ts';
import { dotEnv, EVAL_KEYS, evalProviderOf } from '../options.ts';
import { type GoldPair, goldPairs } from './gold.ts';
import { hangshaStep, namesExtraSnu } from './hangsha-way.ts';
import { ModelCalls } from './model-calls.ts';
import { type PostReading } from './reading.ts';
import { METHODS, type Method } from './same-event-method-list.ts';
import { type NewPost, type SessionFate } from './same-event-step.ts';
import {
  keep,
  type Kept,
  keptOf,
  parsedChoices,
  readingsOf,
  recording,
  RESULTS,
  savedJudgements,
  savedRun,
  SET,
  setCJudgements,
  setDPairs,
} from './same-event-runs.ts';
import { efficiency, passTable } from './same-event-passk.ts';
import { type ScoreB, scoreB, storedAndNew } from './score-b.ts';

// The methods of the same-event step compared on set B's held-out part, over one saved reading (the Anthropic Judgement
// of A02's baseline), each AI answer asked once and kept in eval/results/same-event-methods/. A method whose answers are
// all kept asks nothing; one without asks the model within the budget. README.md, "Same-event misses".
//
// `pnpm eval:collection:same-event` with SAME_EVENT_METHODS (comma-separated names, all by default), SAME_EVENT_BUDGET
// (USD, 3 by default), SAME_EVENT_PROVIDER (as --provider) and SAME_EVENT_SET=d for set D, once.

const READING = new URL(
  '../results/collection-held-out-judgement-anthropic-cachebreakpoints-edd356ae.json',
  import.meta.url,
);

// The provider's path, and its models by id when a key is given.
interface Path {
  provider: LlmProvider;
  modelOf: ((modelId: string) => Model) | null;
}

interface Scored {
  name: string;
  score: ScoreB;
  dropped: { truePairs: string[]; otherPairs: string[] };
  unasked: number;
  kept: Kept;
}

interface Asking {
  kept: Kept;
  model: Model | null;
  mayAsk: () => boolean;
  current: { post: string };
  unasked: number;
}

// The AI's choice, from kept answers or the model. With no model, a question no kept answer covers is counted, and left
// with no answer.
function askerOf(
  method: Method,
  asking: Asking,
  prices: Prices,
): (post: string, question: SameEventQuestion) => Promise<SessionChoice[]> {
  const kept = {
    ...(method.reads === undefined ? {} : savedRun(method.reads).choices),
    ...parsedChoices(asking.kept.calls.choices),
  };
  const calls = new ModelCalls(
    {
      model: asking.model,
      asksForJudgements: false,
      limits: { timeoutMs: 60_000, maxOutputTokens: 4000 },
      prices,
      budgetUsd: Number.POSITIVE_INFINITY,
      ...(method.instructions === undefined ? {} : { sameEventInstructions: method.instructions }),
    },
    { judgements: {}, choices: kept },
  );
  return async (post, question) => {
    asking.current.post = post;
    if (!asking.mayAsk()) {
      throw new Error('The budget is spent');
    }
    try {
      return await calls.sameEvent(post, question);
    } catch (error) {
      if (asking.model !== null) {
        throw error;
      }
      asking.unasked += 1;
      return [];
    } finally {
      asking.kept.calls.choices = { ...asking.kept.calls.choices, ...calls.saved().choices };
    }
  };
}

async function scored(
  method: Method,
  pairs: GoldPair[],
  readings: Map<string, PostReading>,
  path: Path,
  budget: { left: () => number },
): Promise<Scored> {
  const kept = keptOf(method.name);
  const before = kept.usage.costUsd;
  const current = { post: '' };
  const modelId = method.modelId ?? MODEL_IDS[path.provider];
  const prices = await pricesOf(path.provider, modelId);
  const recorded = path.modelOf === null ? null : recording(path.modelOf(modelId), kept, current, prices);
  const asking: Asking = {
    kept,
    model: recorded,
    mayAsk: () => kept.usage.costUsd - before < budget.left(),
    current,
    unasked: 0,
  };
  const dropped = new Set<string>();
  const step =
    method.hangsha === true
      ? (newPost: NewPost): Promise<SessionFate[]> => {
          if (newPost.reading.post.source === 'snu_events' && namesExtraSnu(newPost.reading)) {
            dropped.add(newPost.reading.post.post);
            return Promise.resolve([]);
          }
          current.post = newPost.reading.post.post;
          return hangshaStep(newPost, kept.hangsha, asking.mayAsk() ? recorded : null);
        }
      : undefined;
  const score = await scoreB(pairs, readings, method.mode, askerOf(method, asking, prices), {
    ...method.options,
    step,
  });
  const ofDropped = pairs.filter((pair) => dropped.has(storedAndNew(pair).fresh.post));
  return {
    name: method.name,
    score,
    dropped: {
      truePairs: ofDropped.filter(({ sameEvent }) => sameEvent).map(({ id }) => id),
      otherPairs: ofDropped.filter(({ sameEvent }) => !sameEvent).map(({ id }) => id),
    },
    unasked: asking.unasked,
    kept,
  };
}

function rowOf({ name, score, dropped, unasked, kept }: Scored, posts: number): string {
  const truths = score.pairs.filter(({ sameEvent }) => sameEvent);
  const merged = truths.filter(({ result }) => result === 'attached').map(({ id }) => id);
  const caught = [...new Set([...merged, ...dropped.truePairs])];
  const queued = truths.filter(({ result, id }) => result === 'held' && !caught.includes(id)).length;
  const wrong = score.d1 + dropped.otherPairs.length;
  const perPost = kept.usage.costUsd / posts;
  return `| ${name} | ${caught.length}/${truths.length} | ${caught.length + queued}/${truths.length} | ${wrong} | ${score.d3.k}/${score.d3.n} | ${score.d4.k}/${score.d4.n} | ${kept.usage.calls} | ${perPost.toFixed(5)} | ${unasked === 0 ? '' : `${unasked} not asked`} |`;
}

// p, pass@3 and pass^3 of the chosen method, when its three runs are in this run.
function writePassK(pairs: GoldPair[], chosenRuns: Scored[]): void {
  if (chosenRuns.length !== 3) {
    return;
  }
  const posts = new Set(pairs.map((pair) => storedAndNew(pair).fresh.post)).size;
  const table = `${passTable(
    pairs,
    chosenRuns.map(({ score }) => score),
  )}\n\n${efficiency(
    chosenRuns.map(({ kept }) => kept),
    posts,
  )}\n`;
  writeFileSync(new URL(`${SET}passk.md`, RESULTS), table);
  console.log(table);
}

// The provider the command names, and its models when the command's environment or main-server/.env gives its key.
function pathOf(): Path {
  const provider = evalProviderOf(process.env.SAME_EVENT_PROVIDER);
  const key = dotEnv()[EVAL_KEYS[provider]] ?? '';
  const cache = provider === 'anthropic' ? 'breakpoints' : 'off';
  return { provider, modelOf: key === '' ? null : (id: string): Model => modelThrough(provider, key, id, cache) };
}

it('compares the methods on set B', async () => {
  const path = pathOf();
  const names = (process.env.SAME_EVENT_METHODS ?? '').split(',').filter((name) => name !== '');
  const methods = names.length === 0 ? METHODS : METHODS.filter(({ name }) => names.includes(name));
  const budget = Number(process.env.SAME_EVENT_BUDGET ?? '3');
  mkdirSync(RESULTS, { recursive: true });
  const pairs = SET === '' ? goldPairs('held-out') : setDPairs();
  const missing: string[] = [];
  const judgements = SET === '' ? savedJudgements(READING) : setCJudgements(missing);
  const readings = await readingsOf(pairs, judgements);
  if (missing.length > 0) {
    console.log(`Read with no Judgement, none saved: ${missing.join(', ')}`);
  }
  const spentBefore = [...METHODS.map(({ name }) => name), 'judgements'].reduce(
    (sum, name) => sum + keptOf(name).usage.costUsd,
    0,
  );
  const spending = { now: 0 };
  const left = { left: (): number => budget - spentBefore - spending.now };
  const rows: string[] = [];
  const chosenRuns: Scored[] = [];
  for (const method of methods) {
    const earlier = keptOf(method.name).usage.costUsd;
    // oxlint-disable-next-line no-await-in-loop -- one method at a time, so that the budget is checked between them
    const result = await scored(method, pairs, readings, path, left);
    spending.now += result.kept.usage.costUsd - earlier;
    keep(method.name, result.kept);
    if (method.name.startsWith('chosen-r')) {
      chosenRuns.push(result);
    }
    const posts = new Set(pairs.map((pair) => storedAndNew(pair).fresh.post)).size;
    rows.push(rowOf(result, posts));
    writeFileSync(
      new URL(`${SET}pairs-${method.name}.json`, RESULTS),
      `${JSON.stringify({ pairs: result.score.pairs, rows: result.score.rows, dropped: result.dropped, d4: result.score.d4 }, null, 1)}\n`,
    );
  }
  writePassK(pairs, chosenRuns);
  const header = [
    '| Method | True pairs merged | Merged or queued | Wrong merges | Reached (D3) | Queue (D4) | Calls | USD per new post | Note |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ];
  writeFileSync(new URL(`${SET}table.md`, RESULTS), `${[...header, ...rows].join('\n')}\n`);
  console.log([...header, ...rows].join('\n'));
  console.log(`Spent USD ${(spentBefore + spending.now).toFixed(4)} in all`);
});
