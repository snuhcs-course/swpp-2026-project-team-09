/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { causeOf, type Model } from '../../src/assistant/adapter.js';
import { modelThrough } from '../../src/assistant/model-port.js';
import { type TopicsLimits } from '../../src/interests/topics.js';
import { addTokens, costOf, NO_TOKENS, type Prices } from '../cost.ts';
import { EVAL_KEYS } from '../options.ts';
import { Recorder } from '../recorder.ts';
import { type Answer, embedded } from './methods.ts';
import { type Efficiency } from './runs.ts';

// The calls of the interest-fit run and their saved answers (README.md, Running): every answer is saved under the run
// folder with what the model answered, its tokens and its time, and a saved answer is read back instead of asked
// again, so a rerun costs nothing.

export const RUN = new URL('../results/interests/', import.meta.url);
// The held-out read's answers, kept apart so that its spend is counted on its own.
export const HELD_OUT_RUN = new URL('../results/interests-held-out/', import.meta.url);
export const PROVIDER = 'openrouter';
// The server's own model for OpenRouter (src/common/llm-keys.ts), and its limits (src/common/settings.ts). No
// temperature or seed is passed, as the server passes none: the provider's defaults.
export const MODEL = 'anthropic/claude-haiku-5.5';
export const LIMITS: TopicsLimits = { timeoutMs: 30_000, maxOutputTokens: 4000 };
// OpenRouter's listed prices on 2026-12-03, USD per token, for prompts under 100K tokens.
const PRICES: Prices = {
  input: 0.1e-6,
  output: 0.5e-6,
  cacheRead: 0.01e-6,
  cacheWrite: 0.125e-6,
  source: 'openrouter',
};
const EMBEDDING_USD_PER_TOKEN = 0.02e-6;
export const K = 3;
export const SEED = 20_261_203;
export const IN_USE_MAX = 200;
const METHODS = ['today', 'list', 'judge', 'score', 'embed', 'score-v1'] as const;

interface Saved {
  value: unknown;
  raw: unknown;
  failure: string | null;
  costUsd: number;
  ms: number;
  inputTokens?: number;
  outputTokens?: number;
}

type SavedFile = Record<string, Saved>;

function fileOf(folder: URL, name: string): URL {
  return new URL(`${name}.json`, folder);
}

function readSaved(folder: URL, name: string): SavedFile {
  const file = fileOf(folder, name);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the run's own file, written below
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as SavedFile) : {};
}

// Run 1 keeps the plain key the first run saved under; later runs add their number.
export function keyOf(key: string, run: number): string {
  return run === 1 ? key : `${key}#${run}`;
}

// The calls of the run, one saved file per method.
export class Asking {
  private readonly recorder = new Recorder({ temperature: null, topP: null });
  private readonly model: Model | null;
  private readonly files = new Map<string, SavedFile>();

  constructor(
    private readonly key: string,
    private readonly budget: number,
    private readonly folder: URL = RUN,
  ) {
    this.model = key === '' ? null : this.recorder.wrap(modelThrough(PROVIDER, key, MODEL, 'off'));
  }

  spent(): number {
    return METHODS.reduce(
      (sum, name) => sum + Object.values(this.saved(name)).reduce((total, { costUsd }) => total + costUsd, 0),
      0,
    );
  }

  entries(name: string): [string, Saved][] {
    return Object.entries(this.saved(name));
  }

  // A failed call answers `none`, as the product's own reading answers no topics.
  async ask<Value>(
    name: string,
    key: string,
    none: Value,
    call: (model: Model) => Promise<Answer<Value>>,
  ): Promise<Value> {
    const before = this.saved(name)[key];
    if (before !== undefined) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- saved by this method for this key
      return before.value as Value;
    }
    if (this.model === null) {
      throw new Error(`No ${EVAL_KEYS[PROVIDER]}, and no saved answer for ${name} ${key}`);
    }
    if (this.spent() > this.budget) {
      throw new Error(`The budget of USD ${this.budget} is spent`);
    }
    this.recorder.begin();
    const startedAt = Date.now();
    let entry: Pick<Saved, 'value' | 'raw' | 'failure'>;
    try {
      const { value, raw } = await call(this.model);
      entry = { value, raw, failure: null };
    } catch (error) {
      entry = { value: none, raw: null, failure: causeOf(error) };
    }
    const ms = Date.now() - startedAt;
    let tokens = NO_TOKENS;
    for (const { usage } of this.recorder.take()) {
      tokens = addTokens(tokens, usage ?? {});
    }
    this.record(name, key, {
      ...entry,
      costUsd: costOf(tokens, PRICES),
      ms,
      inputTokens: tokens.inputTokens,
      outputTokens: tokens.outputTokens,
    });
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the value just answered, or `none`
    return entry.value as Value;
  }

  // Embeddings: one call for all texts not saved yet.
  async embeddings(texts: Map<string, string>): Promise<Map<string, number[]>> {
    const file = this.saved('embed');
    const missing = [...texts].filter(([key]) => file[key] === undefined);
    if (missing.length > 0) {
      if (this.key === '') {
        throw new Error(`No ${EVAL_KEYS[PROVIDER]}, and no saved embeddings`);
      }
      const startedAt = Date.now();
      const { vectors, tokens } = await embedded(
        this.key,
        missing.map(([, text]) => text),
      );
      const ms = Date.now() - startedAt;
      const share = 1 / missing.length;
      for (const [index, [key]] of missing.entries()) {
        file[key] = {
          value: vectors[index] ?? [],
          raw: null,
          failure: null,
          costUsd: tokens * EMBEDDING_USD_PER_TOKEN * share,
          ms: ms * share,
          inputTokens: tokens * share,
          outputTokens: 0,
        };
      }
      writeFileSync(fileOf(this.folder, 'embed'), `${JSON.stringify(file)}\n`);
    }
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- saved by this method
    return new Map([...texts.keys()].map((key) => [key, (file[key]?.value ?? []) as number[]]));
  }

  private record(name: string, key: string, saved: Saved): void {
    const file = this.saved(name);
    file[key] = saved;
    writeFileSync(fileOf(this.folder, name), `${JSON.stringify(file, null, 1)}\n`);
  }

  private saved(name: string): SavedFile {
    const file = this.files.get(name) ?? readSaved(this.folder, name);
    this.files.set(name, file);
    return file;
  }
}

function quantile(values: number[], share: number): number | null {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted.length === 0 ? null : (sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))] ?? null);
}

function mean(values: number[]): number | null {
  return values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length;
}

// Calls, tokens and time per item reading (the interests' readings counted apart), over every saved call.
export function efficiencyOf(asking: Asking, name: string, itemIds: ReadonlySet<string>): Efficiency {
  const all = asking.entries(name);
  const perItem = all.filter(([key]) => itemIds.has(key.split('#')[0] ?? key)).map(([, saved]) => saved);
  const withTokens = perItem.filter(({ inputTokens }) => inputTokens !== undefined);
  return {
    calls: all.length,
    failures: all.filter(([, { failure }]) => failure !== null).length,
    costUsd: all.reduce((sum, [, { costUsd }]) => sum + costUsd, 0),
    inputTokensPerItem: mean(withTokens.map(({ inputTokens }) => inputTokens ?? 0)),
    outputTokensPerItem: mean(withTokens.map(({ outputTokens }) => outputTokens ?? 0)),
    tokensCounted: withTokens.length,
    p50Ms: quantile(
      perItem.map(({ ms }) => ms),
      0.5,
    ),
    p95Ms: quantile(
      perItem.map(({ ms }) => ms),
      0.95,
    ),
  };
}
