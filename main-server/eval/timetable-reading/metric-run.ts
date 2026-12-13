/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';
import { z } from 'zod';
import { pictureGrid } from '../../src/timetable-reading/picture-grid.ts';
import { checkedReading, MOST_BLOCKS } from '../../src/timetable-reading/reading-checks.ts';
import * as readingModel from '../../src/timetable-reading/reading-model.ts';
import { answerSchema } from '../../src/timetable-reading/reading-model.ts';
import { type How, type Reading, READS, type ReadingScore, scoreReading } from './metric.ts';
import { pictureOf, type TestPicture, testImageOf, testNames, testTruthOf } from './test-set.ts';

// The metric run's records (P06 ticket 217): what each reading saved, and the served reading made from it again with
// the checks as the server applies them, so that a run and a later scoring of its saved answers judge the same thing.

export const ANSWERS = new URL('answers/', import.meta.url);
export const RESULTS = new URL('results/', import.meta.url);

// The server's settings for a reading (`src/common/settings.ts`, the defaults Production runs with): one deadline over
// the whole reading, the finding of the blocks included, and the most output tokens of one call.
export const SERVER_LIMITS = { timeoutMs: 24_000, maxOutputTokens: 16_000 } as const;

// The prompt version: a hash of every instruction text the reading can send (`reading-model.ts`'s `*_INSTRUCTIONS`),
// in name order. The run prints it, and saves the hash of each system prompt it actually sent.
export function promptVersion(): { hash: string; names: string[] } {
  const entries = Object.entries(readingModel)
    .filter((entry): entry is [string, string] => entry[0].endsWith('_INSTRUCTIONS') && typeof entry[1] === 'string')
    .toSorted(([a], [b]) => a.localeCompare(b));
  const hash = createHash('sha256');
  for (const [name, text] of entries) {
    hash.update(`${name}\n${text}\n`);
  }
  return { hash: hash.digest('hex').slice(0, 12), names: entries.map(([name]) => name) };
}

export function textHash(text: string): string {
  return createHash('sha256').update(text).digest('hex').slice(0, 12);
}

// The commit the code is at, and whether tracked files differ from it.
function git(...args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8' }).trim();
}

export function codeVersion(): { commit: string; changed: boolean } {
  return { commit: git('rev-parse', 'HEAD'), changed: git('status', '--porcelain', '--untracked-files=no') !== '' };
}

// Writes a saved answer or a results file as the project's Prettier formats it, so that `pnpm format:check` passes on
// what a run commits.
export async function writeFormatted(file: URL, text: string): Promise<void> {
  const options = (await resolveConfig(file)) ?? {};
  writeFileSync(file, await format(text, { ...options, filepath: localPath(file) }));
}

const MAIN_SERVER = new URL('../../', import.meta.url);

// A file's path from `main-server/`, as logs and committed records name it: never this computer's own folders.
export function fromMainServer(file: URL): string {
  return relative(fileURLToPath(MAIN_SERVER), fileURLToPath(file));
}

// A file URL's path on this computer, decoded: a URL's `pathname` keeps a space or a Korean letter percent-encoded.
export function localPath(file: URL): string {
  return fileURLToPath(file);
}

export function koreaDate(now = new Date()): string {
  return now.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
}

export function howOf(mapped: boolean | null | undefined): How {
  return mapped === true ? 'grid' : mapped === false ? 'whole-after-refused' : 'whole-no-grid';
}

const sideSchema = z.enum(['left', 'right']).nullable();

// One model call of a reading: what each of its HTTP requests came to ("HTTP 200", "no HTTP status (TypeError,
// UND_ERR_SOCKET)", "aborted (TimeoutError)"), more than one when the server tried the call again, and how the call
// ended ("answered", or the log's cause). Saved from P06 ticket 218's run on.
const callRecordSchema = z.object({ requests: z.array(z.string()), ended: z.string() });

export type CallRecord = z.infer<typeof callRecordSchema>;

export const savedSchema = z.object({
  model: z.string().optional(),
  options: z.record(z.string(), z.unknown()).optional(),
  mode: z.string().optional(),
  mapped: z.boolean().nullable().optional(),
  // The side of each block of the grid the answer was placed on (null where it has none); missing in runs before
  // ticket 217, whose grids are found again from the picture.
  sides: z.array(sideSchema).optional(),
  failed: z.string().optional(),
  answer: z.unknown().optional(),
  ms: z.number().optional(),
  inputTokens: z.number().optional(),
  outputTokens: z.number().optional(),
  calls: z.number().optional(),
  modelIds: z.array(z.string()).optional(),
  platforms: z.array(z.string()).optional(),
  commit: z.string().optional(),
  reread: z.boolean().optional(),
  promptVersion: z.string().optional(),
  systemPrompts: z.array(z.string()).optional(),
  callLog: z.array(callRecordSchema).optional(),
});

export type Saved = z.infer<typeof savedSchema>;

// The sides of the blocks of the grid the server finds on the picture now, in its order.
export async function sidesFound(picture: string): Promise<(('left' | 'right') | null)[]> {
  const found = await pictureGrid(testImageOf(picture).data, MOST_BLOCKS).catch(() => null);
  return (found?.grid.blocks ?? []).map(({ side }) => side ?? null);
}

// A saved reading as the route serves it: `checkedReading` with the grid's placing and sides, as
// `TimetableReadingService.read` calls it.
export async function servedFrom(picture: string, n: number, saved: Saved): Promise<Reading> {
  if (saved.failed !== undefined) {
    return { picture, n, how: 'failed', served: null, cause: saved.failed };
  }
  const how = howOf(saved.mapped);
  const placed = how === 'grid';
  const sides = placed ? (saved.sides ?? (await sidesFound(picture))) : [];
  const served = checkedReading(answerSchema.parse(saved.answer), {
    placed,
    sides: sides.map((side) => side ?? undefined),
  });
  return { picture, n, how, served };
}

export function savedFile(run: string, picture: string, n: number): URL {
  return new URL(`${run}/${picture}.${n}.json`, ANSWERS);
}

export function readSaved(run: string, picture: string, n: number): Saved | null {
  const file = savedFile(run, picture, n);
  return existsSync(file) ? savedSchema.parse(JSON.parse(readFileSync(file, 'utf8'))) : null;
}

// Every reading of a run, scored: all READS readings of every picture must be saved.
export async function scoredRun(
  run: string,
  names: readonly string[] = testNames(),
): Promise<{ scores: ReadingScore[]; saved: Saved[] }> {
  const wanted = names.flatMap((picture) => Array.from({ length: READS }, (_, index) => ({ picture, n: index + 1 })));
  const found = wanted.map(({ picture, n }) => ({ picture, n, saved: readSaved(run, picture, n) }));
  const missing = found.filter(({ saved }) => saved === null).map(({ picture, n }) => `${picture}.${n}`);
  if (missing.length > 0) {
    throw new Error(`Run ${run} has no saved answer for ${missing.join(', ')}`);
  }
  const scores: ReadingScore[] = [];
  const saved: Saved[] = [];
  for (const { picture, n, saved: one } of found) {
    if (one === null) {
      continue;
    }
    // oxlint-disable-next-line no-await-in-loop -- a grid found again decodes a picture; one at a time
    const reading = await servedFrom(picture, n, one);
    scores.push(scoreReading(reading, testTruthOf(picture)));
    saved.push(one);
  }
  return { scores, saved };
}

// The readings REREAD names, as `<picture>.<n>`, trimmed and in NFC; an empty entry, an unknown picture or a reading
// past READS is refused before any call is made.
export function rereadList(value: string, names: readonly string[]): string[] {
  const entries = value.split(',').map((entry) => entry.normalize('NFC').trim());
  const wanted = new Set(names.flatMap((name) => Array.from({ length: READS }, (_, index) => `${name}.${index + 1}`)));
  if (entries.some((entry) => entry === '')) {
    throw new Error(`REREAD has an empty entry: "${value}"`);
  }
  const unknown = entries.filter((entry) => !wanted.has(entry));
  if (unknown.length > 0) {
    throw new Error(`REREAD names no reading of the set: ${unknown.join(', ')}`);
  }
  return entries;
}

// The one prompt version a run's readings saved, or null when none saved one; readings of two versions are refused.
export function onePromptVersion(saved: readonly Pick<Saved, 'promptVersion'>[]): string | null {
  const versions = [...new Set(saved.flatMap((one) => (one.promptVersion === undefined ? [] : [one.promptVersion])))];
  if (versions.length > 1) {
    throw new Error(`The readings were made with more than one prompt version: ${versions.join(', ')}`);
  }
  return versions[0] ?? null;
}

// Whether every reading recorded its calls' requests: a run at P06 ticket 218's code, where the server tries a
// reading's call once more when it got no HTTP status.
function recordsCalls(saved: readonly Saved[]): boolean {
  return saved.length > 0 && saved.every((one) => one.callLog !== undefined);
}

// The readings that failed, by kind, out of all: the route's 24 s deadline, a provider's call that returned no HTTP
// status, anything else; and the readings read again after a provider's failed call. A User meets a failed reading too
// (the route's 503), so it is a measure of its own. On the OpenRouter route the server retries a call on 429 or 529
// (`retriedOnce` in `adapter.ts`), and since ticket 218 a timetable reading's call that got no HTTP status too.
export function failedReadings(saved: readonly Saved[]): string[] {
  const failed = saved.flatMap((one) => (one.failed === undefined ? [] : [one.failed]));
  const deadline = failed.filter((cause) => cause.startsWith('TimeoutError')).length;
  const provider = failed.filter((cause) => cause.startsWith('APICallError') && cause.includes('HTTP none')).length;
  const reread = saved.filter((one) => one.reread === true).length;
  const retries = recordsCalls(saved)
    ? "the server tries a call once more on 429 or 529, and a timetable reading's call once more when it got no HTTP status, within the reading's deadline (ticket 218)"
    : 'the server retries a call only on 429 or 529';
  return [
    '## Failed readings',
    '',
    `Of ${saved.length} readings, ${failed.length} failed and count every block as missed: ${deadline} cut by the route's 24 s deadline, ${provider} stopped by a provider's call that returned no HTTP status, ${failed.length - deadline - provider} for another cause. ${reread} readings were read again once after a provider's failed call and are counted as read again (each marked \`reread\`). A User meets a failed reading too, as the route's 503; on this route ${retries}.`,
  ];
}

// The calls the server sent more than once (P06 ticket 218), by what the first request came to and how the call ended;
// nothing for a run that did not record its calls.
export function retriedCalls(saved: readonly Saved[]): string[] {
  if (!recordsCalls(saved)) {
    return [];
  }
  const calls = saved.flatMap((one) => one.callLog ?? []);
  const requests = calls.reduce((total, one) => total + one.requests.length, 0);
  const retried = calls.filter((one) => one.requests.length > 1);
  const kinds = new Map<string, number>();
  for (const one of retried) {
    const kind = `first ${one.requests[0] ?? '?'}, then ${one.requests.slice(1).join(', ')}; the call ${one.ended}`;
    kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  }
  const readings = saved.filter((one) => (one.callLog ?? []).some((call) => call.requests.length > 1)).length;
  const dropped = calls.filter((one) => one.requests.some((request) => request.startsWith('no HTTP status'))).length;
  return [
    '',
    '## Calls the server tried again',
    '',
    `${calls.length} model calls sent ${requests} HTTP requests. ${dropped} calls had a request that got no HTTP status. ${retried.length} calls, in ${readings} readings, were sent more than once:${retried.length === 0 ? ' none.' : ''}`,
    ...(retried.length === 0 ? [] : ['', ...[...kinds].map(([kind, count]) => `- ${count} × ${kind}`)]),
  ];
}

export interface ResultsKind {
  heading: string;
  note: string;
  // The end of the results file's name, after its date and commit.
  slug: string;
}

// What a results file is, from its saved readings, so that its heading, preface and name never claim more than it is:
// with readings read again after a provider's failed call, the metric under ticket 217's rule as changed on 2026-12-04
// after the first pass was seen; a metric run without them, the first pass under the rule declared before the run;
// readings no metric run saved (no prompt version), a scoring of saved answers.
export function resultsKind(run: string, saved: readonly Saved[]): ResultsKind {
  if (recordsCalls(saved) && saved.every((one) => one.reread !== true)) {
    return {
      heading:
        "Timetable reading metric: the server tries a dropped call once more (ticket 218), under ticket 217's rule as first declared",
      note: "**A new measurement of a changed product on a set already read (P06 ticket 218).** The server now tries a timetable reading's call once more when it got no HTTP status, within the reading's deadline. Scored under ticket 217's rule as first declared: every block of a failed reading counts as missed, and the runner reads nothing again. The pictures are the same frozen set that ticket 217's run read on 2026-12-04.",
      slug: 'dropped-call-retried',
    };
  }
  if (saved.some((one) => one.reread === true)) {
    return {
      heading:
        'Timetable reading metric: the metric (provider-failed readings read again once; rule changed after the first pass)',
      note: "**The metric under ticket 217's rule as changed on 2026-12-04, after the first pass was seen.** A reading stopped by a provider's call that returned no HTTP status is read again once; a reading the route's 24 s deadline cut stays failed. The change was made after the result was seen and raises the figure; the first pass as it came is reported beside it.",
      slug: 'metric',
    };
  }
  if (saved.length > 0 && saved.every((one) => one.promptVersion !== undefined)) {
    return {
      heading: 'Timetable reading metric: the first pass as it came (the rule declared before the run)',
      note: '**The first pass as it came, under the rule ticket 217 declared before the run:** every block of a failed reading counts as missed. The metric is the figure with the provider-failed readings read again once, under the rule changed after this pass was seen.',
      slug: 'first-pass',
    };
  }
  return {
    heading: `Saved answers of ${run}, scored again`,
    note: '**A scoring of saved answers, not a metric run.**',
    slug: `rescore-${run}`,
  };
}

export function picturesOf(names: readonly string[] = testNames()): Map<string, TestPicture> {
  return new Map(names.map((name) => [name, pictureOf(name)]));
}
