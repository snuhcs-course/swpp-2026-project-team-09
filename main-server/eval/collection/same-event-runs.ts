/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { type LanguageModelMiddleware, wrapLanguageModel } from 'ai';
import { z } from 'zod';
import { type Model } from '../../src/assistant/adapter.js';
import { addTokens, costOf, NO_TOKENS, type Prices, type Tokens } from '../cost.ts';
import { type GoldPair, labelledPlaces, type PairSide, savedPage, savedPosts } from './gold.ts';
import { type HangshaAnswer } from './hangsha-way.ts';
import { type SavedCalls, type StoredJudgement, storedChoicesSchema, storedJudgementSchema } from './model-calls.ts';
import { type ReadPost, readPost, workerParsers } from './read-post.ts';
import { isJudged, type PostReading, readingOf } from './reading.ts';
import { LABEL_FILES, readCollectionFile } from './sets.ts';
import { goldDSchema, setCSchema, setDSchema } from './sets-c.ts';

// What the comparison of same-event methods keeps between runs, and the readings it scores: every answer of a method in
// one file, read back before the model is asked again.

export const RESULTS = new URL('../results/same-event-methods/', import.meta.url);

// The set the run is over: set B's held-out part, or set D once the method is chosen.
export const SET = process.env.SAME_EVENT_SET === 'd' ? 'set-d-' : '';

export interface Kept {
  calls: SavedCalls;
  hangsha: Record<string, HangshaAnswer | null>;
  // What the model wrote, by post, as it came.
  raw: Record<string, string[]>;
  usage: { calls: number; tokens: Tokens; costUsd: number };
  modelIds: string[];
  // Milliseconds of each call, in the order asked. Files before 2026-12-03's k runs have none.
  ms?: number[];
}

const EMPTY: Kept = {
  calls: { judgements: {}, choices: {} },
  hangsha: {},
  raw: {},
  usage: { calls: 0, tokens: NO_TOKENS, costUsd: 0 },
  modelIds: [],
};

export function keptOf(name: string): Kept {
  const file = new URL(`${SET}answers-${name}.json`, RESULTS);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the run's own file, written by keep()
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Kept) : structuredClone(EMPTY);
}

export function keep(name: string, kept: Kept): void {
  writeFileSync(new URL(`${SET}answers-${name}.json`, RESULTS), `${JSON.stringify(kept, null, 1)}\n`);
}

const choicesSchema = z.record(z.string(), storedChoicesSchema);
const runFileSchema = z.object({
  calls: z.object({ judgements: z.record(z.string(), storedJudgementSchema), choices: choicesSchema }),
});

// Kept choices, read back with their dates.
export function parsedChoices(choices: unknown): SavedCalls['choices'] {
  return choicesSchema.parse(choices);
}

// The calls a run of one.run.ts saved.
export function savedRun(url: URL): SavedCalls {
  return runFileSchema.parse(JSON.parse(readFileSync(url, 'utf8'))).calls;
}

// The model, with what it wrote kept by the post being asked about, and what each call cost.
export function recording(model: Model, kept: Kept, current: { post: string }, prices: Prices): Model {
  const middleware: LanguageModelMiddleware = {
    specificationVersion: 'v3',
    wrapGenerate: async ({ doGenerate }) => {
      const startedAt = performance.now();
      const result = await doGenerate();
      kept.ms = [...(kept.ms ?? []), Math.round(performance.now() - startedAt)];
      const text = result.content.flatMap((part) => (part.type === 'text' ? [part.text] : [])).join('');
      kept.raw[current.post] = [...(kept.raw[current.post] ?? []), text];
      const { inputTokens, outputTokens } = result.usage;
      const tokens = addTokens(kept.usage.tokens, {
        inputTokens: inputTokens.total ?? null,
        outputTokens: outputTokens.total ?? null,
        cacheReadTokens: inputTokens.cacheRead ?? null,
        cacheWriteTokens: inputTokens.cacheWrite ?? null,
      });
      kept.usage = { calls: kept.usage.calls + 1, tokens, costUsd: costOf(tokens, prices) };
      const modelId = result.response?.modelId;
      if (modelId !== undefined && !kept.modelIds.includes(modelId)) {
        kept.modelIds.push(modelId);
      }
      return result;
    },
  };
  return wrapLanguageModel({ model, middleware });
}

export type JudgementOf = (post: ReadPost) => Promise<StoredJudgement | null>;

// Set B's reading: the saved Judgements of a run.
export function savedJudgements(url: URL): JudgementOf {
  const { judgements } = savedRun(url);
  return (post) => Promise.resolve(judgements[post.post] ?? null);
}

function raise(what: string): never {
  throw new Error(`${what} is not in the set's files`);
}

export async function readingsOf(pairs: GoldPair[], judgementOf: JudgementOf): Promise<Map<string, PostReading>> {
  const saved = savedPosts();
  const parsers = await workerParsers();
  const places = labelledPlaces();
  const posts = [...new Set(pairs.flatMap(({ a, b }) => [a.post, b.post]))].toSorted();
  const readings = new Map<string, PostReading>();
  for (const post of posts) {
    const read = readPost(saved.get(post) ?? raise(post), savedPage(post), parsers, places);
    // oxlint-disable-next-line no-await-in-loop -- one call at a time, so that the budget is checked between them
    const judgement = isJudged(read) ? await judgementOf(read) : null;
    readings.set(post, readingOf(read, judgement, places));
  }
  return readings;
}

// Set D (SET-C.md): pairs of set C's posts, read only once the method is chosen.
export function setDPairs(): GoldPair[] {
  const posts = new Map(readCollectionFile('set-c.yaml', setCSchema).map(({ id, post }) => [id, post]));
  const labels = new Map(readCollectionFile(LABEL_FILES.dGold, goldDSchema).items.map((item) => [item.id, item]));
  const side = (id: string): PairSide => ({ post: posts.get(id) ?? raise(id), session: null });
  return readCollectionFile('set-d.yaml', setDSchema).map(({ id, a, b, chosenAs }) => ({
    id,
    a: side(a),
    b: side(b),
    chosenAs,
    sameEvent: labels.get(id)?.sameEvent ?? raise(id),
  }));
}

// Set D's Judgements: the first of set C's three reads with the merged prompt, of its held-out and development parts
// (README, "Set D, the test run"). A post neither read holds is noted in `missing` and read with no Judgement.
const SET_C_READS = [
  new URL('../results/collection-c-held-out/held-out-merged-k1.json', import.meta.url),
  new URL('../results/collection-c-lab/A2-k1.json', import.meta.url),
];
const setCReadSchema = z.record(z.string(), z.object({ answer: z.unknown(), failure: z.string().nullable() }));

export function setCJudgements(missing: string[]): JudgementOf {
  const reads = new Map(
    SET_C_READS.flatMap((url) => Object.entries(setCReadSchema.parse(JSON.parse(readFileSync(url, 'utf8'))))),
  );
  return (post) => {
    const read = reads.get(post.post);
    if (read === undefined) {
      missing.push(post.post);
      return Promise.resolve(null);
    }
    return Promise.resolve(storedJudgementSchema.parse({ answer: read.answer, failure: read.failure, modelId: null }));
  };
}
