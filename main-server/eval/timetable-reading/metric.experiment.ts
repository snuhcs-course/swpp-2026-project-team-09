/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { AsyncLocalStorage } from 'node:async_hooks';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { wrapLanguageModel } from 'ai';
import { causeOf } from '../../src/assistant/adapter.ts';
import { modelThrough } from '../../src/assistant/model-port.ts';
import { MODEL_IDS } from '../../src/common/llm-keys.ts';
import { pictureGrid } from '../../src/timetable-reading/picture-grid.ts';
import { MOST_BLOCKS } from '../../src/timetable-reading/reading-checks.ts';
import { imageTypeOf, MOST_IMAGE_BYTES, readAnswer } from '../../src/timetable-reading/timetable-reading.service.ts';
import { groupBy, READS } from './metric.ts';
import { resultsMarkdown } from './metric-report.ts';
import {
  ANSWERS,
  codeVersion,
  koreaDate,
  picturesOf,
  onePromptVersion,
  promptVersion,
  readSaved,
  rereadList,
  RESULTS,
  type CallRecord,
  type Saved,
  SERVER_LIMITS,
  savedFile,
  scoredRun,
  textHash,
  writeFormatted,
  fromMainServer,
  failedReadings,
  retriedCalls,
  resultsKind,
} from './metric-run.ts';
import { testImageOf, testNames } from './test-set.ts';

// The timetable reading's metric run (P06 ticket 217): reads each picture of the frozen test set READS times as the
// server does (`READ_MODE=picture`: the server finds the grid on the picture, `readAnswer` with the server's grid
// options, limits and deadline), saves every answer in answers/<RUN>/, scores the run and writes
// results/<date>-<commit>.md. It calls Claude Haiku 5.5 through OpenRouter (`anthropic/claude-haiku-5.5`), the route of
// the server's `default` key, which `llm.key` names unless an Administrator chooses another, with the key
// OPENROUTER_API_KEY from the environment or from the .env file ENV_FILE names; the key is never printed. It refuses to start on a tree with
// uncommitted changes to tracked files, so that the commit named is the code that ran.
//
//   ENV_FILE=../path/.env pnpm eval:timetable-metric

const PRICES = { input: 0.1e-6, output: 0.5e-6 };
// The server's cache mode by default (`MODEL_CACHE`); OpenRouter's requests cache nothing, as on the server.
const CACHE = 'breakpoints';
const KEY = 'OPENROUTER_API_KEY';

function apiKey(): string {
  const file = process.env.ENV_FILE;
  const line =
    file === undefined
      ? undefined
      : readFileSync(file, 'utf8')
          .split('\n')
          .find((one) => one.startsWith(`${KEY}=`));
  return process.env[KEY] ?? line?.slice(`${KEY}=`.length).trim().replaceAll(/^"|"$/gu, '') ?? '';
}

interface Calls {
  input: number;
  output: number;
  calls: number;
  modelIds: string[];
  // The platform OpenRouter routed each call to (ADR 0013), as its response names it.
  platforms: string[];
  systemPrompts: string[];
  // Each model call's HTTP requests, more than one when the server tried it again (P06 ticket 218), and its end.
  callLog: CallRecord[];
}

// The model call whose HTTP requests the fetch records, through the call's async context.
const currentCall = new AsyncLocalStorage<CallRecord>();

// What one HTTP request of a call came to: its status, or why it got none. Never a body, header or message.
function requestFailure(error: unknown): string {
  const name = error instanceof Error ? error.name : typeof error;
  if (name === 'AbortError' || name === 'TimeoutError') {
    return `aborted (${name})`;
  }
  const cause: unknown = error instanceof Error ? error.cause : undefined;
  const code = cause instanceof Error && 'code' in cause && typeof cause.code === 'string' ? cause.code : null;
  return `no HTTP status (${name}${code === null ? '' : `, ${code}`})`;
}

const recordingFetch = async (...request: Parameters<typeof fetch>): Promise<Response> => {
  const call = currentCall.getStore();
  try {
    const response = await fetch(...request);
    call?.requests.push(`HTTP ${response.status}`);
    return response;
  } catch (error) {
    call?.requests.push(requestFailure(error));
    throw error;
  }
};

function countedModel(calls: Calls): ReturnType<typeof wrapLanguageModel> {
  return wrapLanguageModel({
    model: modelThrough('openrouter', apiKey(), MODEL_IDS.openrouter, CACHE, recordingFetch),
    middleware: {
      wrapGenerate: async ({ doGenerate, params }) => {
        const system = params.prompt.flatMap((message) => (message.role === 'system' ? [message.content] : []));
        calls.systemPrompts.push(textHash(system.join('\n')));
        calls.calls += 1;
        const call: CallRecord = { requests: [], ended: 'answered' };
        calls.callLog.push(call);
        let result: Awaited<ReturnType<typeof doGenerate>>;
        try {
          result = await currentCall.run(call, doGenerate);
        } catch (error) {
          call.ended = causeOf(error);
          throw error;
        }
        calls.input += result.usage.inputTokens.total ?? 0;
        calls.output += result.usage.outputTokens.total ?? 0;
        calls.modelIds.push(result.response?.modelId ?? 'not reported');
        const platform = result.providerMetadata?.openrouter?.provider;
        calls.platforms.push(typeof platform === 'string' && platform !== '' ? platform : 'not reported');
        return result;
      },
    },
  });
}

function say(line: string, log: URL): void {
  process.stdout.write(`${line}\n`);
  writeFileSync(log, `${line}\n`, { flag: 'a' });
}

// One reading as `TimetableReadingService.read` makes it, with its deadline over the finding and the calls; a reading
// that throws is saved as failed, as the route answers 503.
async function readOnce(picture: string, calls: Calls): Promise<Record<string, unknown>> {
  const image = testImageOf(picture);
  const mediaType = imageTypeOf(image.data);
  if (mediaType === null || image.data.length > MOST_IMAGE_BYTES) {
    return { failed: 'unreadable picture (the route answers 422)' };
  }
  const started = performance.now();
  const signal = AbortSignal.timeout(SERVER_LIMITS.timeoutMs);
  try {
    const found = await pictureGrid(image.data, MOST_BLOCKS).catch(() => null);
    const grid = found?.grid ?? null;
    const finding = performance.now();
    const { answer, mapped, raw } = await readAnswer(
      countedModel(calls),
      { data: image.data, mediaType },
      { grid },
      { ...SERVER_LIMITS, signal },
    );
    const sides = mapped === true ? (grid?.blocks ?? []).map(({ side }) => side ?? null) : [];
    const modelMs = Math.round(performance.now() - finding);
    return { mode: 'picture', mapped, sides, findingMs: Math.round(finding - started), modelMs, answer, raw };
  } catch (error) {
    return { failed: causeOf(error) };
  }
}

interface Run {
  name: string;
  commit: string;
  prompt: { hash: string; names: string[] };
  log: URL;
}

// Reads one picture once and saves the answer with its calls, tokens and time; `reread` marks a reading made again.
async function readAndSave(run: Run, picture: string, n: number, reread: boolean): Promise<void> {
  const calls: Calls = {
    input: 0,
    output: 0,
    calls: 0,
    modelIds: [],
    platforms: [],
    systemPrompts: [],
    callLog: [],
  };
  const started = performance.now();
  const record = await readOnce(picture, calls);
  const ms = Math.round(performance.now() - started);
  const saved = {
    screenshot: picture,
    model: MODEL_IDS.openrouter,
    modelIds: [...new Set(calls.modelIds)],
    platforms: calls.platforms,
    systemPrompts: [...new Set(calls.systemPrompts)],
    promptVersion: run.prompt.hash,
    commit: run.commit,
    ms,
    inputTokens: calls.input,
    outputTokens: calls.output,
    calls: calls.calls,
    callLog: calls.callLog,
    ...(reread ? { reread: true } : {}),
    ...record,
  };
  await writeFormatted(savedFile(run.name, picture, n), JSON.stringify(saved));
  const outcome = 'failed' in record ? `failed: ${String(record.failed)}` : `mapped ${String(record.mapped)}`;
  say(`${picture}.${n} ${ms} ms, ${calls.calls} calls, ${calls.input}/${calls.output} tokens, ${outcome}`, run.log);
}

function at(sorted: readonly number[], q: number): number {
  return sorted[Math.min(sorted.length - 1, Math.ceil(q * sorted.length) - 1)] ?? 0;
}

function platformLine(saved: readonly Saved[]): string {
  const platforms = saved.flatMap((one) => one.platforms ?? []);
  const unrecorded = saved.filter((one) => one.platforms === undefined).length;
  const counts = [...groupBy(platforms, (one) => one)].map(([name, list]) => `${name} ×${list.length}`).join(', ');
  return `- Platforms OpenRouter routed the calls to: ${counts === '' ? 'none recorded' : counts}${unrecorded === 0 ? '' : `; not recorded for ${unrecorded} readings, made before the runner recorded it`}.`;
}

function setupLines(run: Run, saved: readonly Saved[], pictures: number): string[] {
  const reported = [...new Set(saved.flatMap((one) => one.modelIds ?? []))].join(', ');
  const sent = [...new Set(saved.flatMap((one) => one.systemPrompts ?? []))].join(', ');
  const sum = (field: 'inputTokens' | 'outputTokens' | 'calls'): number =>
    saved.reduce((total, one) => total + (one[field] ?? 0), 0);
  const usage = { input: sum('inputTokens'), output: sum('outputTokens'), calls: sum('calls') };
  const cost = usage.input * PRICES.input + usage.output * PRICES.output;
  const sorted = saved.map((one) => one.ms ?? 0).toSorted((a, b) => a - b);
  return [
    `- Model: \`${MODEL_IDS.openrouter}\` (Claude Haiku 5.5) through OpenRouter, as the server calls it with its \`default\` key (\`modelThrough('openrouter', …)\`): no temperature, top-p or top-k, the provider's default thinking and effort, OpenRouter's \`require_parameters\` and \`data_collection: deny\`; OpenRouter reported the model as ${reported === '' ? 'nothing' : reported}.`,
    `- Reading: \`READ_MODE=picture\`, the server's \`DEFAULT_GRID_OPTIONS\` (layout thinking, text in parallel, a fading end asked again), at most 7 calls, one deadline of ${SERVER_LIMITS.timeoutMs} ms over the finding and the calls, ${SERVER_LIMITS.maxOutputTokens} output tokens a call; a reading that fails counts as no block read.`,
    platformLine(saved),
    `- Prompt version: \`${run.prompt.hash}\` over ${run.prompt.names.join(', ')}; the system prompts sent, by hash: ${sent}.`,
    `- k = ${READS} readings per picture, one after another; ${pictures} pictures.`,
    `- Usage: ${usage.calls} calls, ${usage.input} input and ${usage.output} output tokens, USD ${cost.toFixed(4)} at USD 0.10 and 0.50 per million, the provider's price OpenRouter passes on; a reading's median ${at(sorted, 0.5)} ms, p90 ${at(sorted, 0.9)} ms, on this computer's network.`,
    `- Command: \`ENV_FILE=<.env with OPENROUTER_API_KEY> pnpm eval:timetable-metric\` in \`main-server/\`; scored again with \`RUN=${run.name} pnpm eval:timetable-metric:score\`.`,
  ];
}

// REREAD=<picture>.<n>,… with RUN=<run> reads those readings again after a technical failure, into a new folder that
// starts as a copy of the run, so the run's own answers are never overwritten. Everything is checked before any call.
function rereadFolder(from: string | undefined, commit: string, prompt: string, names: readonly string[]): string {
  expect(from, 'REREAD needs RUN, the run whose readings are read again').toBeDefined();
  const run = from ?? '';
  expect(existsSync(new URL(`${run}/`, ANSWERS)), `answers/${run}/ does not exist`).toBe(true);
  const saved = names.flatMap((picture) => [1, 2, 3].flatMap((n) => readSaved(run, picture, n) ?? []));
  expect(onePromptVersion(saved), 'the run was made with another prompt version').toBe(prompt);
  const name = `${run}-read-again-${commit.slice(0, 8)}`;
  expect(existsSync(new URL(`${name}/`, ANSWERS)), `answers/${name}/ exists already`).toBe(false);
  cpSync(new URL(`${run}/`, ANSWERS), new URL(`${name}/`, ANSWERS), { recursive: true });
  return name;
}

it('reads the frozen test set for the metric', { timeout: 4 * 60 * 60 * 1000 }, async () => {
  const { commit, changed } = codeVersion();
  expect(changed, 'the metric runs on committed code: commit or stash the changes first').toBe(false);
  expect(apiKey(), `${KEY}, or ENV_FILE naming a file with it`).not.toBe('');
  const date = koreaDate();
  const names = testNames();
  const prompt = promptVersion();
  const reread = process.env.REREAD === undefined ? null : rereadList(process.env.REREAD, names);
  const from = process.env.RUN;
  const name =
    reread === null
      ? (from ?? `test-2026-12-${date}-${commit.slice(0, 8)}`)
      : rereadFolder(from, commit, prompt.hash, names);
  mkdirSync(new URL(`${name}/`, ANSWERS), { recursive: true });
  const run: Run = { name, commit, prompt, log: new URL(`${name}/log.txt`, ANSWERS) };
  say(`Run ${name} at ${commit}, prompt version ${run.prompt.hash} (${run.prompt.names.join(', ')})`, run.log);
  for (const picture of names) {
    for (let n = 1; n <= READS; n += 1) {
      if (reread === null || reread.includes(`${picture}.${n}`)) {
        // oxlint-disable-next-line no-await-in-loop -- one reading after another, as one User's would be, each timed alone
        await readAndSave(run, picture, n, reread !== null);
      }
    }
  }
  const { scores, saved } = await scoredRun(name, names);
  onePromptVersion(saved);
  const kind = resultsKind(name, saved);
  const markdown = resultsMarkdown({
    heading: kind.heading,
    preface: [
      kind.note,
      '',
      `Every picture of \`test-2026-12/\` read ${READS} times as the server reads it, the answers in \`answers/${name}/\`, at commit ${[...new Set(saved.map((one) => `\`${one.commit ?? '?'}\``))].join(' and ')}.${reread === null ? '' : ` The readings ${reread.join(', ')} were read again at \`${commit}\` after a technical failure, into this folder, a copy of \`answers/${from ?? ''}/\`; each is marked \`reread\` in its file.`}`,
    ],
    setup: setupLines(run, saved, names.length),
    sections: [...failedReadings(saved), ...retriedCalls(saved)],
    scores,
    pictures: picturesOf(names),
  });
  mkdirSync(RESULTS, { recursive: true });
  const file = new URL(`${date}-${commit.slice(0, 8)}-${kind.slug}.md`, RESULTS);
  await writeFormatted(file, markdown);
  say(`Wrote ${fromMainServer(file)}`, run.log);
});
