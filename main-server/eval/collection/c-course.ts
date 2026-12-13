/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type GoldItemC, goldUnits, mayPublish } from './c-sittings.ts';
import { wilson } from './c-tables.ts';
import { expandedSittings, isRightFor, type SystemPost } from './score-c.ts';

// The course's figures for set C (SET-C.md, "How this follows the course"): a verdict per post and run, pass@k and
// pass^k over k runs, and latency percentiles with a bootstrap interval. Pure functions; c-course.run.ts reads the runs.

// A post is right in a run when every sitting it may publish is published right and nothing is published wrong. A post
// with nothing to publish is right when nothing of it is published.
export function postIsRight(item: GoldItemC, post: SystemPost | undefined, placeIds: Map<string, string>): boolean {
  const open = new Set(goldUnits(item).filter((unit) => mayPublish(unit, item.isEvent, 'time-and-place')));
  const published =
    post === undefined ? [] : expandedSittings(post).filter(({ published: isPublished }) => isPublished);
  for (const sitting of published) {
    const unit = [...open].find((candidate) => isRightFor(sitting, candidate, placeIds));
    if (unit === undefined) {
      return false;
    }
    open.delete(unit);
  }
  return open.size === 0;
}

export interface PassFigures {
  posts: number;
  runs: number;
  // The share of (post, run) verdicts that are right.
  p: number;
  // Measured: the share of posts right in at least one run, and in every run.
  passAtK: number;
  passHatK: number;
  // From p alone, as the lecture writes them.
  passAtKFromP: number;
  passHatKFromP: number;
  passHatKInterval: [number, number];
}

// `verdicts[post][run]`.
export function passFigures(verdicts: boolean[][]): PassFigures {
  const runs = verdicts[0]?.length ?? 0;
  const all = verdicts.flat();
  const p = all.filter(Boolean).length / Math.max(all.length, 1);
  const every = verdicts.filter((row) => row.every(Boolean)).length;
  const some = verdicts.filter((row) => row.some(Boolean)).length;
  return {
    posts: verdicts.length,
    runs,
    p,
    passAtK: some / Math.max(verdicts.length, 1),
    passHatK: every / Math.max(verdicts.length, 1),
    passAtKFromP: 1 - (1 - p) ** runs,
    passHatKFromP: p ** runs,
    passHatKInterval: wilson({ k: every, n: verdicts.length }),
  };
}

export function percentile(values: number[], q: number): number {
  const sorted = values.toSorted((a, b) => a - b);
  if (sorted.length === 0) {
    return 0;
  }
  return sorted[Math.min(sorted.length - 1, Math.ceil(q * sorted.length) - 1)];
}

// A 95% percentile-bootstrap interval of a percentile, from 2,000 resamples drawn with a fixed seed.
export function bootstrapInterval(values: number[], q: number, seed = 20_261_203): [number, number] {
  let state = seed;
  const random = (): number => {
    // oxlint-disable-next-line unicorn/prefer-math-trunc -- mulberry32 needs the 32-bit wrap of `| 0`, which Math.trunc drops
    state = (state + 0x6d_2b_79_f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  const estimates: number[] = [];
  for (let round = 0; round < 2000; round += 1) {
    const sample = values.map(() => values[Math.floor(random() * values.length)]);
    estimates.push(percentile(sample, q));
  }
  return [percentile(estimates, 0.025), percentile(estimates, 0.975)];
}
