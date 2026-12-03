/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { wrapLanguageModel } from 'ai';
import { modelThrough } from '../../src/assistant/model-port.js';
import { checkedReading } from '../../src/timetable-reading/reading-checks.js';
import { type GridOptions } from '../../src/timetable-reading/grid-reading.js';
import { pictureGrid } from '../../src/timetable-reading/picture-grid.js';
import { MOST_BLOCKS } from '../../src/timetable-reading/reading-checks.js';
import { readAnswer } from '../../src/timetable-reading/timetable-reading.service.js';
import { blocksOf, gridOf } from './boxes.ts';
import { imageOf, namesOf, scoreReading, truthOf } from './score.ts';

// P15-52's experiment: reads each screenshot READS times (default 3) as the server does (`readAnswer`), with Claude
// Haiku 5.5 on the Anthropic API unless MODEL names another (or PROVIDER=openrouter, OpenRouter's
// anthropic/claude-haiku-5.5 as the server calls it), and saves each final answer in answers/<RUN>/<name>.<n>.json with
// its tokens, calls and time; prints each reading's score and the cost, and the reasoning tokens the provider reports,
// which show whether the model thought first.
//
//   READ_MODE=picture the new method (P06 ticket 213): the picture alone, the server finding the label-free grid on it
//   READ_MODE=phone   the method before it: the same finding run here, as the phone ran it, and its blocks sent as a
//                     client sends them (the finding's time is this computer's, not a phone's)
//   READ_MODE=grid    the phone's saved label-free grid is sent (grids/), the model reads labels, text and rough times
//   READ_MODE=blocks  the earlier design: blocks placed with ML Kit's labels (blocks/), the model reads their text
//   READ_MODE=whole   the picture alone
//   ONLY=snutt-1,snutt-4   some screenshots; SYNTHETIC=1 the synthetic ones too
//
// The key is ANTHROPIC_API_KEY (OPENROUTER_API_KEY with PROVIDER=openrouter), from the environment or from the .env
// file ENV_FILE names; it is never printed.
//
//   ENV_FILE=../path/.env RUN=g1 READ_MODE=grid pnpm eval:timetable

// USD per token, input and output (the claude-api reference, 2026-11-03).
const PRICES: Record<string, { input: number; output: number }> = {
  'claude-haiku-5-5': { input: 0.1e-6, output: 0.5e-6 },
  'claude-sonnet-5-5': { input: 2e-6, output: 10e-6 },
  // OpenRouter passes on the provider's price.
  'anthropic/claude-haiku-5.5': { input: 0.1e-6, output: 0.5e-6 },
};

const PROVIDER = process.env.PROVIDER === 'openrouter' ? 'openrouter' : 'anthropic';
const KEY_NAME = PROVIDER === 'openrouter' ? 'OPENROUTER_API_KEY' : 'ANTHROPIC_API_KEY';

const RUN = process.env.RUN ?? 'run';
const LIMITS = { timeoutMs: 120_000, maxOutputTokens: 6000 };
// LAYOUT_THINKING=0 PARALLEL=1 FADE_REASK=0: the ways of reading a grid measured against the default.
const OPTIONS: GridOptions = {
  layoutThinking: (process.env.LAYOUT_THINKING ?? '1') === '1',
  parallel: process.env.PARALLEL === '1',
  fadeReask: (process.env.FADE_REASK ?? '1') === '1',
};
const ANSWERS = new URL(`answers/${RUN}/`, import.meta.url);

function apiKey(): string {
  const file = process.env.ENV_FILE;
  const line =
    file === undefined
      ? undefined
      : readFileSync(file, 'utf8')
          .split('\n')
          .find((one) => one.startsWith(`${KEY_NAME}=`));
  return process.env[KEY_NAME] ?? line?.slice(`${KEY_NAME}=`.length).trim().replaceAll(/^"|"$/gu, '') ?? '';
}

function say(line: string): void {
  process.stdout.write(`${line}\n`);
  writeFileSync(new URL('log.txt', ANSWERS), `${line}\n`, { flag: 'a' });
}

interface Usage {
  input: number;
  output: number;
  // The output tokens the provider reports as reasoning, and the calls whose answer carried a reasoning part.
  reasoning: number;
  thought: number;
  calls: number;
}

// The model on the provider, adding each call's tokens to `usage`.
function countedModel(modelId: string, usage: Usage): ReturnType<typeof wrapLanguageModel> {
  return wrapLanguageModel({
    model: modelThrough(PROVIDER, apiKey(), modelId, 'off'),
    middleware: {
      wrapGenerate: async ({ doGenerate }) => {
        const result = await doGenerate();
        usage.input += result.usage.inputTokens.total ?? 0;
        usage.output += result.usage.outputTokens.total ?? 0;
        usage.reasoning += result.usage.outputTokens.reasoning ?? 0;
        usage.thought += result.content.some(({ type }) => type === 'reasoning') ? 1 : 0;
        usage.calls += 1;
        return result;
      },
    },
  });
}

interface Run {
  model: ReturnType<typeof wrapLanguageModel>;
  modelId: string;
  mode: string;
  usage: Usage;
  prices: { input: number; output: number };
  // Each reading's time, by stage.
  times: Times[];
}

interface Times {
  findingMs: number;
  modelMs: number;
  checksMs: number;
}

// What is sent with the picture in each mode: the grid the server finds on it, the phone's saved grid or blocks, or
// nothing.
async function foundFor(mode: string, name: string, picture: Uint8Array): Promise<Parameters<typeof readAnswer>[2]> {
  if (mode === 'picture' || mode === 'phone') {
    return { grid: (await pictureGrid(picture, MOST_BLOCKS))?.grid ?? null };
  }
  if (mode === 'grid') {
    return { grid: gridOf(name) };
  }
  return mode === 'blocks' ? { blocks: blocksOf(name) } : {};
}

function quantile(values: readonly number[], q: number): number {
  const sorted = values.toSorted((one, other) => one - other);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1))] ?? 0;
}

// The scorecard's times: each stage's median and 95th percentile over the run's readings. The finding is measured on
// this computer, not on a phone.
function stageLine(label: string, values: number[]): string {
  return `${label} median ${quantile(values, 0.5)} ms, p95 ${quantile(values, 0.95)} ms`;
}

function scorecardTimes(times: readonly Times[]): string {
  return [
    `Times over ${times.length} readings:`,
    stageLine(
      '  (a) decode and block finding, on this computer, not on a phone:',
      times.map(({ findingMs }) => findingMs),
    ),
    stageLine(
      '  (b) model calls:',
      times.map(({ modelMs }) => modelMs),
    ),
    stageLine(
      '  (c) checks and grouping:',
      times.map(({ checksMs }) => checksMs),
    ),
    stageLine(
      '  whole reading:',
      times.map(({ findingMs, modelMs, checksMs }) => findingMs + modelMs + checksMs),
    ),
  ].join('\n');
}

// One reading, timed by stage: the decoding and finding of the blocks (0 for a saved grid), the model's calls, and the
// checks and grouping.
async function timedReading(
  { model, mode }: Run,
  name: string,
  image: { data: Uint8Array; mediaType: string },
): Promise<Awaited<ReturnType<typeof readAnswer>> & { reading: ReturnType<typeof checkedReading>; times: Times }> {
  const started = performance.now();
  const found = await foundFor(mode, name, image.data);
  const finding = performance.now();
  const read = await readAnswer(model, image, found, LIMITS, OPTIONS);
  const modelled = performance.now();
  const reading = checkedReading(read.answer);
  const checked = performance.now();
  const times = {
    findingMs: Math.round(finding - started),
    modelMs: Math.round(modelled - finding),
    checksMs: Math.round(checked - modelled),
  };
  return { ...read, reading, times };
}

// One reading of one screenshot: saved, scored and logged; its cost in USD.
async function readOnce(
  run: Run,
  name: string,
  n: number,
  image: { data: Uint8Array; mediaType: string },
): Promise<number> {
  const { modelId, mode, usage, prices } = run;
  const before = { ...usage };
  const { answer, mapped, raw, reading, times } = await timedReading(run, name, image);
  const ms = times.findingMs + times.modelMs + times.checksMs;
  const [input, output, calls] = [usage.input - before.input, usage.output - before.output, usage.calls - before.calls];
  const [reasoning, thought] = [usage.reasoning - before.reasoning, usage.thought - before.thought];
  const spent = input * prices.input + output * prices.output;
  const saved = {
    options: OPTIONS,
    screenshot: name,
    model: modelId,
    mode,
    mapped,
    ms,
    times,
    inputTokens: input,
    outputTokens: output,
    reasoningTokens: reasoning,
    callsThatThought: thought,
    calls,
    answer,
    raw,
  };
  run.times.push(times);
  writeFileSync(new URL(`${name}.${n}.json`, ANSWERS), `${JSON.stringify(saved, null, 2)}\n`);
  const { wrong, ...counts } = scoreReading(reading, truthOf(name));
  const faults = wrong.length === 0 ? '' : `\n  ${wrong.join('\n  ')}`;
  say(
    `${name}.${n} ${ms} ms (finding ${times.findingMs}, model ${times.modelMs}, checks ${times.checksMs}), ${calls} calls (${thought} thought, ${reasoning} reasoning tokens), mapped ${String(mapped)}, ${input}/${output} tokens, USD ${spent.toFixed(5)}: ${JSON.stringify(counts)}${faults}`,
  );
  return spent;
}

it('reads the screenshots', async () => {
  const modelId = process.env.MODEL ?? (PROVIDER === 'openrouter' ? 'anthropic/claude-haiku-5.5' : 'claude-haiku-5-5');
  const prices = PRICES[modelId];
  expect(prices).toBeDefined();
  const usage = { input: 0, output: 0, reasoning: 0, thought: 0, calls: 0 };
  const run: Run = {
    model: countedModel(modelId, usage),
    modelId,
    mode: process.env.READ_MODE ?? 'grid',
    usage,
    times: [],
    prices: prices ?? { input: 0, output: 0 },
  };
  const reads = Number(process.env.READS ?? '3');
  const names = namesOf(process.env.SYNTHETIC === '1').filter(
    (name) => process.env.ONLY === undefined || process.env.ONLY.split(',').includes(name),
  );
  mkdirSync(ANSWERS, { recursive: true });
  let cost = 0;
  for (const name of names) {
    const image = imageOf(name);
    if (image === null) {
      say(`${name}: no PNG, skipped`);
      continue;
    }
    for (let n = 1; n <= reads; n += 1) {
      // oxlint-disable-next-line no-await-in-loop -- one reading after another, so that each is timed alone
      cost += await readOnce(run, name, n, image);
    }
  }
  say(scorecardTimes(run.times));
  say(`Total USD ${cost.toFixed(4)}`);
});
