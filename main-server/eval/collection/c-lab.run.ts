/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readFileSync, writeFileSync } from 'node:fs';
import { isElsewhere } from '../../src/global-events/named-place.js';
import { type GoldItemC, POLICIES } from './c-sittings.ts';
import { folderOf, HAIKU, Lab, LAB, type LabAnswer, type LabContext, OPUS, SONNET, type Variant } from './c-lab.ts';
import { summaryOf, type VariantResult, wrongOf } from './c-lab-report.ts';
import { labelledPlaces, savedPage, savedPosts } from './gold.ts';
import { type ReadPost, readPost, workerParsers } from './read-post.ts';
import { isJudged, type OutputSession, readingOf } from './reading.ts';
import { scoreSteps, type SystemPost } from './score-c.ts';
import { LABEL_FILES, readCollectionFile } from './sets.ts';
import { goldCSchema, setCSchema } from './sets-c.ts';

// Set C's lab on the DEVELOPMENT part (SET-C.md, "The lab"), and the held-out reads (`held-out-*`, refused until
// thresholds-c.yaml is ruled): `pnpm eval:collection:c-lab` with LAB_VARIANTS, a
// comma-separated list of the names below, and LAB_BUDGET_USD. Each variant reads the post as today's code does, the
// rules first and the Judgement where they miss, with the production checks; it changes only what the model is asked.
// A name `x+y` is the self-check of two variants: a sitting is published only when both publish it.

export const VARIANTS: Variant[] = [
  { name: 'A-today', model: HAIKU, prompt: 'base' },
  { name: 'B1-criterion', model: HAIKU, prompt: 'criterion' },
  { name: 'B2-examples', model: HAIKU, prompt: 'examples' },
  { name: 'B3-effort', model: HAIKU, prompt: 'criterion', effort: 'medium' },
  { name: 'B4-screening', model: HAIKU, prompt: 'screening' },
  { name: 'C1-place-list', model: HAIKU, prompt: 'criterion', place: 'list' },
  { name: 'C2-place-tool', model: HAIKU, prompt: 'criterion', place: 'tool' },
  { name: 'E1-two-calls', model: HAIKU, prompt: 'criterion', twoCalls: true },
  // E2: a second, independent call of B2's prompt, for the self-check `B2-examples+E2-second`.
  { name: 'E2-second', model: HAIKU, prompt: 'examples' },
  { name: 'G-rules-hints', model: HAIKU, prompt: 'criterion', hints: true },
  // k = 3 independent runs of the baseline and of the chosen variant, with tokens and the prompt's hash recorded.
  { name: 'A-k1', model: HAIKU, prompt: 'base' },
  { name: 'A-k2', model: HAIKU, prompt: 'base' },
  { name: 'A-k3', model: HAIKU, prompt: 'base' },
  { name: 'B1-k1', model: HAIKU, prompt: 'criterion' },
  { name: 'B1-k2', model: HAIKU, prompt: 'criterion' },
  { name: 'B1-k3', model: HAIKU, prompt: 'criterion' },
  // Repeats, to see how much one run of the same prompt differs from another.
  { name: 'A-today-r2', model: HAIKU, prompt: 'base' },
  { name: 'A-today-r3', model: HAIKU, prompt: 'base' },
  { name: 'B1-criterion-r2', model: HAIKU, prompt: 'criterion' },
  { name: 'B2-examples-r3', model: HAIKU, prompt: 'examples' },
  { name: 'F-haiku-posters', model: HAIKU, prompt: 'examples', posters: true },
  { name: 'F-sonnet', model: SONNET, prompt: 'examples' },
  { name: 'F-sonnet-posters', model: SONNET, prompt: 'examples', posters: true },
  { name: 'F-opus', model: OPUS, prompt: 'examples' },
  { name: 'F-opus-posters', model: OPUS, prompt: 'examples', posters: true },
  // The product prompt after its wording fix of 2026-12-04 (an event only online or not yet placed is still one), on
  // the development part, k = 3, against A-k1..A-k3 of the prompt before it.
  { name: 'A2-k1', model: HAIKU, prompt: 'base' },
  { name: 'A2-k2', model: HAIKU, prompt: 'base' },
  { name: 'A2-k3', model: HAIKU, prompt: 'base' },
  // The first read of the held-out part (2026-12-04, after the user ruled the thresholds): the product's Judgement, as A,
  // k = 3 as on the development part. Kept in eval/results/collection-c-held-out/.
  { name: 'held-out-A-k1', model: HAIKU, prompt: 'base', part: 'held-out' },
  { name: 'held-out-A-k2', model: HAIKU, prompt: 'base', part: 'held-out' },
  { name: 'held-out-A-k3', model: HAIKU, prompt: 'base', part: 'held-out' },
  // A second read of the same held-out posts with the prompt as merged (hash 240535135647, after the wording fix above),
  // so that the figure reported belongs to the prompt the product runs. Same model, route, rules and checks.
  { name: 'held-out-merged-k1', model: HAIKU, prompt: 'base', part: 'held-out' },
  { name: 'held-out-merged-k2', model: HAIKU, prompt: 'base', part: 'held-out' },
  { name: 'held-out-merged-k3', model: HAIKU, prompt: 'base', part: 'held-out' },
  // The fixes of SET-C.md, "Fixes by cause", each on the development part, k = 3, with the product as it is at that fix.
  { name: 'fix1-k1', model: HAIKU, prompt: 'base' },
  { name: 'fix1-k2', model: HAIKU, prompt: 'base' },
  { name: 'fix1-k3', model: HAIKU, prompt: 'base' },
  { name: 'fix2-k1', model: HAIKU, prompt: 'base' },
  { name: 'fix2-k2', model: HAIKU, prompt: 'base' },
  { name: 'fix2-k3', model: HAIKU, prompt: 'base' },
  // Before and after the fixes on the development posts added for them (c-301–c-330), and the whole development part.
  { name: 'before-k1', model: HAIKU, prompt: 'merged', rulesBefore: true },
  { name: 'before-k2', model: HAIKU, prompt: 'merged', rulesBefore: true },
  { name: 'before-k3', model: HAIKU, prompt: 'merged', rulesBefore: true },
  { name: 'after-k1', model: HAIKU, prompt: 'base' },
  { name: 'after-k2', model: HAIKU, prompt: 'base' },
  { name: 'after-k3', model: HAIKU, prompt: 'base' },
  // After fix 2b, which narrows fix 2's definition (SET-C.md, "Fixes by cause").
  { name: 'after2-k1', model: HAIKU, prompt: 'base' },
  { name: 'after2-k2', model: HAIKU, prompt: 'base' },
  { name: 'after2-k3', model: HAIKU, prompt: 'base' },
  // After fix 3 as well: a building's name alone names its 본관.
  { name: 'after3-k1', model: HAIKU, prompt: 'base' },
  { name: 'after3-k2', model: HAIKU, prompt: 'base' },
  { name: 'after3-k3', model: HAIKU, prompt: 'base' },
  // The product with the fixes: once on the fresh held-out part, frozen before this read, and again on the first held-out
  // part, which was analysed before the fixes and so gives no test figure.
  { name: 'held-out-fresh-k1', model: HAIKU, prompt: 'base', part: 'held-out-fresh' },
  { name: 'held-out-fresh-k2', model: HAIKU, prompt: 'base', part: 'held-out-fresh' },
  { name: 'held-out-fresh-k3', model: HAIKU, prompt: 'base', part: 'held-out-fresh' },
  { name: 'held-out-rerun-k1', model: HAIKU, prompt: 'base', part: 'held-out' },
  { name: 'held-out-rerun-k2', model: HAIKU, prompt: 'base', part: 'held-out' },
  { name: 'held-out-rerun-k3', model: HAIKU, prompt: 'base', part: 'held-out' },
  // The same answers scored again after review narrowed fix 3 and the selection signs (SET-C.md, "After review"): each
  // starts as a copy of the run above it, so only a post that now needs a Judgement it had no answer for is asked.
  { name: 'final-k1', model: HAIKU, prompt: 'base' },
  { name: 'final-k2', model: HAIKU, prompt: 'base' },
  { name: 'final-k3', model: HAIKU, prompt: 'base' },
  { name: 'held-out-fresh-final-k1', model: HAIKU, prompt: 'base', part: 'held-out-fresh' },
  { name: 'held-out-fresh-final-k2', model: HAIKU, prompt: 'base', part: 'held-out-fresh' },
  { name: 'held-out-fresh-final-k3', model: HAIKU, prompt: 'base', part: 'held-out-fresh' },
  { name: 'held-out-rerun-final-k1', model: HAIKU, prompt: 'base', part: 'held-out' },
  { name: 'held-out-rerun-final-k2', model: HAIKU, prompt: 'base', part: 'held-out' },
  { name: 'held-out-rerun-final-k3', model: HAIKU, prompt: 'base', part: 'held-out' },
  // Fixes 4 and 5 (SET-C.md, "A third sample"): the rules hold what they read until the Judgement takes the post for an
  // event, and the Judgement's limits are the product's new defaults. On development, then the third held-out sample
  // once, and both earlier held-out parts again as reruns.
  { name: 'fix45-k1', model: HAIKU, prompt: 'base', holdsRules: true },
  { name: 'fix45-k2', model: HAIKU, prompt: 'base', holdsRules: true },
  { name: 'fix45-k3', model: HAIKU, prompt: 'base', holdsRules: true },
  { name: 'held-out-3-k1', model: HAIKU, prompt: 'base', holdsRules: true, part: 'held-out-3' },
  { name: 'held-out-3-k2', model: HAIKU, prompt: 'base', holdsRules: true, part: 'held-out-3' },
  { name: 'held-out-3-k3', model: HAIKU, prompt: 'base', holdsRules: true, part: 'held-out-3' },
  { name: 'held-out-fresh-rerun-k1', model: HAIKU, prompt: 'base', holdsRules: true, part: 'held-out-fresh' },
  { name: 'held-out-fresh-rerun-k2', model: HAIKU, prompt: 'base', holdsRules: true, part: 'held-out-fresh' },
  { name: 'held-out-fresh-rerun-k3', model: HAIKU, prompt: 'base', holdsRules: true, part: 'held-out-fresh' },
  { name: 'held-out-rerun2-k1', model: HAIKU, prompt: 'base', holdsRules: true, part: 'held-out' },
  { name: 'held-out-rerun2-k2', model: HAIKU, prompt: 'base', holdsRules: true, part: 'held-out' },
  { name: 'held-out-rerun2-k3', model: HAIKU, prompt: 'base', holdsRules: true, part: 'held-out' },
];

function thresholdsRuled(): boolean {
  return /^status: ruled$/mu.test(readFileSync(new URL('thresholds-c.yaml', import.meta.url), 'utf8'));
}

const labels = labelledPlaces();
const ids = new Map(labels.map(({ label, id }) => [label, id]));

let postersRead: Map<string, Buffer[]> | null = null;

function postersOf(): Map<string, Buffer[]> {
  if (postersRead !== null) return postersRead;
  const posters = new Map<string, Buffer[]>();
  postersRead = posters;
  const text = readFileSync(new URL('posters.yaml', import.meta.url), 'utf8');
  for (const [, post, file] of text.matchAll(/post: (\S+)\n\s+file: (\S+)/gu)) {
    posters.set(post, [...(posters.get(post) ?? []), readFileSync(new URL(file, import.meta.url))]);
  }
  return posters;
}

// C: a session the checks refused only for its place is taken at the Place the model named, when the line it quoted for
// the place writes that Place's number ("63동") or name, and no other campus or place.
function withNamedPlaces(outputs: OutputSession[], asked: LabAnswer): OutputSession[] {
  const sessions = asked.answer?.sessions ?? [];
  return outputs.map((output) => {
    const index = sessions.findIndex(({ place, name }) => place === output.place && name === output.name);
    const label = asked.placeLabels[index] ?? null;
    if (output.via !== 'judgement' || label === null || output.failedChecks.join() !== 'placeMatches') {
      return output;
    }
    const quoted = (sessions[index]?.lines.place ?? []).join(' ');
    const [number] = label.split(' ');
    const name = label.replace(/^[\d-]+ /u, '').replaceAll(/\s|\(.*?\)/gu, '');
    const written =
      quoted.includes(`${number}동`) || (name.length >= 2 && quoted.replaceAll(/\s/gu, '').includes(name));
    return written && !isElsewhere(quoted) && ids.has(label)
      ? { ...output, placeId: ids.get(label) ?? null, passed: true, failedChecks: [] }
      : output;
  });
}

function rulesLines(read: ReadPost): string[] {
  return read.sessions
    .filter(({ startsAt }) => startsAt !== null)
    .map(({ startsAt, place }) => `- start ${startsAt?.toISOString() ?? ''}, place ${place ?? 'none'}`);
}

// What the step reads of one post: the rules alone, or with the Judgement the lab asks for.
async function outputsOf(
  variant: Variant,
  lab: Lab,
  read: ReadPost,
  post: string,
): Promise<{ outputs: OutputSession[]; announces: boolean | null; asked: LabAnswer | null }> {
  if (!isJudged(read)) {
    return { outputs: readingOf(read, null, labels).outputs, announces: null, asked: null };
  }
  const context: LabContext = {
    labels: labels.map(({ label }) => label),
    posters: postersOf().get(post) ?? null,
    rules: rulesLines(read),
  };
  const asked = await lab.ask(variant, read, context);
  const judgement = { answer: asked.answer, failure: asked.failure, modelId: null };
  const outputs = readingOf(read, judgement, labels, variant.holdsRules === true).outputs;
  return {
    outputs: variant.place === undefined ? outputs : withNamedPlaces(outputs, asked),
    announces: asked.answer?.isEvent ?? null,
    asked,
  };
}

async function runVariant(variant: Variant, lab: Lab): Promise<VariantResult> {
  const parsers = await workerParsers();
  const saved = savedPosts();
  const posts: SystemPost[] = [];
  const costs: number[] = [];
  const times: number[] = [];
  let failures = 0;
  const wanted = variant.part ?? 'development';
  if (wanted !== 'development' && !thresholdsRuled()) {
    throw new Error('The held-out part is read only once the user has ruled thresholds-c.yaml');
  }
  for (const { id, post } of readCollectionFile('set-c.yaml', setCSchema).filter(({ part }) => part === wanted)) {
    const record = saved.get(post);
    if (record === undefined) throw new Error(`${post} has no saved page`);
    const read = readPost(record, savedPage(post), parsers, labels, variant.rulesBefore === true);
    // oxlint-disable-next-line no-await-in-loop -- one call at a time, so that the budget stops the run in time
    const { outputs, announces, asked } = await outputsOf(variant, lab, read, post);
    if (asked !== null) {
      costs.push(asked.costUsd);
      times.push(asked.ms);
      failures += asked.answer === null ? 1 : 0;
    }
    const sittings = outputs.map(({ start, end, placeId, overPeriod, passed, title }) => ({
      start,
      end,
      placeId,
      overPeriod,
      published: passed,
      title,
    }));
    const taken = announces ?? sittings.some(({ published }) => published);
    posts.push({ id, title: read.title, takenAsEvent: taken, sittings });
  }
  return { name: variant.name, model: variant.model, posts, costs, times, failures };
}

const sittingKey = (s: { start: Date | null; placeId: string | null }): string =>
  `${s.start?.toISOString()}|${s.placeId}`;
const added = (a: number[], b: number[]): number[] => a.map((value, index) => value + (b[index] ?? 0));

// The self-check: what both publish, as the first reads it.
function agreed(first: VariantResult, second: VariantResult): VariantResult {
  const posts = first.posts.map((post) => {
    const other = new Set(
      (second.posts.find(({ id }) => id === post.id)?.sittings ?? [])
        .filter((s) => s.published)
        .map((s) => sittingKey(s)),
    );
    return {
      ...post,
      sittings: post.sittings.map((s) => ({ ...s, published: s.published && other.has(sittingKey(s)) })),
    };
  });
  return {
    ...first,
    name: `${first.name}+${second.name}`,
    posts,
    costs: added(first.costs, second.costs),
    failures: first.failures + second.failures,
  };
}

it("runs set C's lab on the development part, or a held-out read", async () => {
  const lab = new Lab(Number(process.env.LAB_BUDGET_USD ?? '1'));
  const byName = new Map(VARIANTS.map((variant) => [variant.name, variant]));
  const gold = readCollectionFile(LABEL_FILES.cGold, goldCSchema).items;
  const names = (process.env.LAB_VARIANTS ?? 'A-today').split(',');
  for (const name of names) {
    const parts = name.split('+').map((part) => {
      const variant = byName.get(part);
      if (variant === undefined) throw new Error(`no variant ${part}`);
      return variant;
    });
    // oxlint-disable-next-line no-await-in-loop -- the variants one after another, within one budget
    const results = await Promise.all(parts.map((part) => runVariant(part, lab)));
    const result = results.length === 2 ? agreed(results[0], results[1]) : results[0];
    // By the post's key: the posts added after c-200 hold both Sources again.
    const keys = new Map(readCollectionFile('set-c.yaml', setCSchema).map(({ id, post }) => [id, post]));
    const sources = new Map(
      result.posts.map(({ id }) => [id, keys.get(id)?.startsWith('extra-') === true ? 'extra_snu' : 'snu_events']),
    );
    const items = gold.filter(({ id }) => sources.has(id));
    const groups: [string, GoldItemC[]][] = [
      ['SNU Now', items.filter(({ id }) => sources.get(id) === 'snu_events')],
      ['extra.snu', items.filter(({ id }) => sources.get(id) === 'extra_snu')],
      ['Both', items],
    ];
    const scores = POLICIES.map((policy) => ({
      policy,
      groups: groups.map(([group, members]) => ({ group, steps: scoreSteps(members, result.posts, policy, ids) })),
    }));
    const record = { ...result, scores, wrong: wrongOf(items, result.posts, ids) };
    writeFileSync(new URL(`${result.name}.result.json`, folderOf(parts[0])), JSON.stringify(record, null, 1));
  }
  if (!names.every((name) => name.startsWith('held-out-'))) {
    writeFileSync(new URL('summary.md', LAB), summaryOf(lab.spentUsd()));
  }
  expect(lab.spentUsd()).toBeLessThanOrEqual(Number(process.env.LAB_BUDGET_USD ?? '1') + 1);
});
