/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { type GoldItemC, goldUnits, mayPublish } from './c-sittings.ts';
import { folderOf, type LabAnswer } from './c-lab.ts';
import { wilson } from './c-tables.ts';
import { bootstrapInterval, passFigures, percentile, postIsRight } from './c-course.ts';
import { labelledPlaces } from './gold.ts';
import { scoreSteps, type Steps, type SystemPost } from './score-c.ts';
import { LABEL_FILES, readCollectionFile } from './sets.ts';
import { goldCSchema, setCSchema } from './sets-c.ts';

// The course's figures for set C's development part (SET-C.md, "How this follows the course"), from runs already saved
// by the lab: no model is called. `pnpm eval:collection:c-course` prints them into eval/results/collection-c-course.md.
// COURSE_SETS names each variant's k runs, as `A=A-k1,A-k2,A-k3;B1=B1-k1,B1-k2,B1-k3` (those two read the 60
// development posts before c-301). COURSE_PART=held-out or held-out-fresh prints that part instead, into
// eval/results/collection-c-<part>-course.md, or COURSE_OUT when given.

const PARTS = ['development', 'held-out', 'held-out-fresh', 'held-out-3'] as const;
const PART = PARTS.find((part) => part === process.env.COURSE_PART) ?? 'development';
const FOLDER = folderOf({ part: PART });
const placeIds = new Map(labelledPlaces().map(({ label, id }) => [label, id]));

interface Run {
  name: string;
  posts: SystemPost[];
  scores: { policy: string; groups: { group: string; steps: Steps }[] }[];
}

function date(value: Date | string | null): Date | null {
  return value === null ? null : new Date(value);
}

function readRun(name: string): { run: Run; answers: Record<string, LabAnswer> } {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the lab's own files
  const saved = JSON.parse(readFileSync(new URL(`${name}.result.json`, FOLDER), 'utf8')) as Run;
  const posts = saved.posts.map((post) => ({
    ...post,
    sittings: post.sittings.map((sitting) => ({ ...sitting, start: date(sitting.start), end: date(sitting.end) })),
  }));
  const run = { ...saved, posts };
  const file = new URL(`${name}.json`, FOLDER);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the lab's own files
  const answers = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, LabAnswer>) : {};
  return { run, answers };
}

function rate(k: number, n: number): string {
  const [low, high] = wilson({ k, n });
  return `${k}/${n} = ${(k / Math.max(n, 1)).toFixed(3)} [${low.toFixed(2)}, ${high.toFixed(2)}]`;
}

interface Threshold {
  id: string;
  measure: string;
  comparator: string;
  value: number;
}

interface ThresholdFile {
  status?: string;
  ruledOn?: string;
  thresholds: Threshold[];
}

function thresholdFile(): ThresholdFile {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the file's own shape
  return parse(readFileSync(new URL('thresholds-c.yaml', import.meta.url), 'utf8')) as ThresholdFile;
}

function thresholds(): Threshold[] {
  return thresholdFile().thresholds.filter(({ value }) => typeof value === 'number');
}

function measured(id: string, steps: Steps): { k: number; n: number } | null {
  if (id.startsWith('c.published-right')) return steps.published.right;
  if (id.startsWith('c.found')) return steps.published.found;
  if (id.startsWith('c.events-recall')) return steps.events.recall;
  if (id.startsWith('c.events-precision')) return steps.events.precision;
  return null;
}

function runRows(runs: Run[]): string[] {
  return runs.map(({ name, scores }) => {
    const steps = scores[0]?.groups.find(({ group }) => group === 'Both')?.steps;
    if (steps === undefined) return '';
    const verdicts = thresholds().map(({ id, comparator, value }) => {
      const got = measured(id, steps);
      if (got === null) return `${id} —`;
      const share = got.k / Math.max(got.n, 1);
      const passes = comparator === '>=' ? share >= value : share <= value;
      return `${id} ${passes ? 'pass' : 'FAIL'} (${share.toFixed(3)} vs ${value})`;
    });
    return `| ${name} | ${rate(steps.published.found.k, steps.published.found.n)} | ${rate(steps.published.right.k, steps.published.right.n)} | ${verdicts.join('; ')} |`;
  });
}

// Each Source apart: reported, not judged (c.per-source.diagnostic). Computed here from each run's published sittings,
// by the post's key, so that every run is grouped by one rule (runs saved before 7bc5cda8f grouped by id).
function sourceRows(runs: Run[], items: GoldItemC[]): string[] {
  const keys = new Map(readCollectionFile('set-c.yaml', setCSchema).map(({ id, post }) => [id, post]));
  const sources: [string, GoldItemC[]][] = [
    ['SNU Now', items.filter(({ id }) => keys.get(id)?.startsWith('snu-') === true)],
    ['extra.snu', items.filter(({ id }) => keys.get(id)?.startsWith('extra-') === true)],
  ];
  return runs.flatMap(({ name, posts }) =>
    sources.map(([group, members]) => {
      const steps = scoreSteps(members, posts, 'time-and-place', placeIds);
      return `| ${name} | ${group} | ${rate(steps.published.found.k, steps.published.found.n)} | ${rate(steps.published.right.k, steps.published.right.n)} | ${rate(steps.events.recall.k, steps.events.recall.n)} | ${rate(steps.events.precision.k, steps.events.precision.n)} |`;
    }),
  );
}

function sourceTable(runs: Run[], items: GoldItemC[]): string[] {
  return [
    '## Each Source (diagnostic, not judged)',
    '',
    '| Run | Source | ③ Found | ③ Published right | ① Events recall | ① Events precision |',
    '| --- | --- | --- | --- | --- | --- |',
    ...sourceRows(runs, items),
    '',
  ];
}

function balanceOf(items: GoldItemC[]): string {
  const publishes = items.filter((item) =>
    goldUnits(item).some((unit) => mayPublish(unit, item.isEvent, 'time-and-place')),
  );
  const notEvents = items.filter(({ isEvent }) => !isEvent);
  const chosen = notEvents.filter(({ note }) => /chosen|선정|screening/u.test(note ?? ''));
  const eventsNothing = items.filter((item) => item.isEvent && !publishes.includes(item));
  return `${items.length} posts: ${publishes.length} should publish at least one sitting; ${items.length - publishes.length} should publish none (${notEvents.length} not events, ${chosen.length} of them programmes for those chosen; ${eventsNothing.length} events with no sitting that may be published: online, no Place, or a day alone).`;
}

function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / Math.max(values.length, 1);
}

function efficiencyOf(name: string, answers: Record<string, LabAnswer>[]): string {
  const all = answers.flatMap((each) => Object.values(each));
  const ms = all.map(({ ms: time }) => time);
  const input = all.map(({ tokens }) => tokens?.input ?? 0);
  const output = all.map(({ tokens }) => tokens?.output ?? 0);
  const calls = all.reduce((sum, { tokens }) => sum + (tokens?.calls ?? 0), 0);
  const [p50Low, p50High] = bootstrapInterval(ms, 0.5);
  const [p95Low, p95High] = bootstrapInterval(ms, 0.95);
  return `| ${name} | ${all.length} | ${calls} | ${mean(input).toFixed(0)} | ${mean(output).toFixed(0)} | ${(percentile(ms, 0.5) / 1000).toFixed(1)} s [${(p50Low / 1000).toFixed(1)}, ${(p50High / 1000).toFixed(1)}] | ${(percentile(ms, 0.95) / 1000).toFixed(1)} s [${(p95Low / 1000).toFixed(1)}, ${(p95High / 1000).toFixed(1)}] | $${all.reduce((sum, { costUsd }) => sum + costUsd, 0).toFixed(3)} | ${[...new Set(all.map(({ promptHash }) => promptHash ?? '—'))].join(', ')} |`;
}

function passRow(label: string, runs: { run: Run }[], items: GoldItemC[]): string {
  const verdicts = items.map((item) =>
    runs.map(({ run }) =>
      postIsRight(
        item,
        run.posts.find(({ id }) => id === item.id),
        placeIds,
      ),
    ),
  );
  const f = passFigures(verdicts);
  const interval = `[${f.passHatKInterval[0].toFixed(2)}, ${f.passHatKInterval[1].toFixed(2)}]`;
  return `| ${label} | ${f.posts} | ${f.runs} | ${f.p.toFixed(3)} | ${f.passAtK.toFixed(3)} (${f.passAtKFromP.toFixed(3)}) | ${f.passHatK.toFixed(3)} ${interval} (${f.passHatKFromP.toFixed(3)}) |`;
}

const DEFAULT_SETS = {
  // The 90 development posts since c-301–c-330 were added: before the fixes and with them (SET-C.md, "Fixes by cause").
  development:
    'before=before-k1,before-k2,before-k3;fixed=after3-k1,after3-k2,after3-k3;after review=final-k1,final-k2,final-k3',
  'held-out': 'A=held-out-A-k1,held-out-A-k2,held-out-A-k3',
  'held-out-fresh': 'fixed=held-out-fresh-k1,held-out-fresh-k2,held-out-fresh-k3',
  'held-out-3': 'fixed=held-out-3-k1,held-out-3-k2,held-out-3-k3',
}[PART];

function partItems(): GoldItemC[] {
  const inPart = new Set(
    readCollectionFile('set-c.yaml', setCSchema)
      .filter(({ part }) => part === PART)
      .map(({ id }) => id),
  );
  return readCollectionFile(LABEL_FILES.cGold, goldCSchema).items.filter(({ id }) => inPart.has(id));
}

it("prints the course's figures for set C's development part or its held-out read", () => {
  const sets = (process.env.COURSE_SETS ?? DEFAULT_SETS).split(';').map((entry) => {
    const [label, names] = entry.split('=');
    return { label, runs: names.split(',').map((name) => readRun(name)) };
  });
  const items = partItems();
  const file = thresholdFile();
  const ruled = file.status === 'ruled' ? `ruled on ${file.ruledOn ?? '?'}` : 'the draft, all `proposed`';
  const judged = sets[0]?.runs[0]?.answers === undefined ? 0 : Object.keys(sets[0].runs[0].answers).length;
  const pass = sets.map(({ label, runs }) => passRow(label, runs, items));
  const allRuns = sets.flatMap(({ runs }) => runs.map(({ run }) => run));
  const markdown = [
    `# Set C, ${PART} part: the course's figures`,
    '',
    `Balance: ${balanceOf(items)}`,
    '',
    '## Repeated runs (a post is right when all it may publish is published right and nothing wrong)',
    '',
    '| Variant | Posts | k | p | pass@k measured (from p) | pass^k measured [95% CI] (from p) |',
    '| --- | --- | --- | --- | --- | --- |',
    ...pass,
    '',
    `## Each run against the thresholds (thresholds-c.yaml, ${ruled})`,
    '',
    '| Run | ③ Found | ③ Published right | Thresholds |',
    '| --- | --- | --- | --- |',
    ...runRows(allRuns),
    '',
    ...sourceTable(allRuns, items),
    `## Efficiency per call (calls of the Judgement: the ${judged} posts the rules do not fully read, per run)`,
    '',
    '| Variant | Calls | API calls | Input tokens (mean) | Output tokens (mean) | Latency p50 [95% CI] | p95 [95% CI] | Cost | Prompt hash |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...sets.map(({ label, runs }) =>
      efficiencyOf(
        label,
        runs.map(({ answers }) => answers),
      ),
    ),
    '',
  ];
  const out =
    process.env.COURSE_OUT ?? (PART === 'development' ? 'collection-c-course.md' : `collection-c-${PART}-course.md`);
  writeFileSync(new URL(`../results/${out}`, import.meta.url), markdown.join('\n'));
  expect(pass).toHaveLength(sets.length);
});
