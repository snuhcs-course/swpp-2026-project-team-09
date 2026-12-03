/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { walkSeconds } from '../../src/travel/walking-graph.js';

// The measures of the walking comparison: estimates against the stopwatch, as a distribution and with bootstrap
// intervals over the walks.

export interface Timed {
  pair: string;
  kind: string;
  walked: number;
  // Seconds by each estimate, by its name; NaN where it has none.
  estimates: Record<string, number>;
}

export const ABSOLUTE_MINUTES = [1, 2, 3, 5] as const;
export const RELATIVE_SHARES = [0.1, 0.2, 0.3] as const;

// mulberry32 over a 32-bit hash of the seed text.
export function random(seed: string): () => number {
  let state = 2_166_136_261;
  for (let index = 0; index < seed.length; index += 1) {
    state = Math.imul(state ^ (seed.codePointAt(index) ?? 0), 16_777_619) >>> 0;
  }
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

// The path's length behind a table time, inverting Tobler's function between the two ends as the builder applies it.
export function pathMetres(seconds: number, rise: number): number {
  let low = 1;
  let high = 50_000;
  for (let step = 0; step < 80; step += 1) {
    const middle = (low + high) / 2;
    if (walkSeconds(middle, rise) < seconds) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return low;
}

export interface Measures {
  n: number;
  mae: number;
  // Within ±m minutes, for each of ABSOLUTE_MINUTES.
  withinMinutes: number[];
  // Within that share of the walked time, for each of RELATIVE_SHARES.
  withinShare: number[];
  // Shown shorter than walked by more than a minute: the User arrives late.
  shownShorter: number;
  // Shown longer than walked by more than a minute.
  shownLonger: number;
  bias: number;
}

export function measure(walked: readonly number[], estimated: readonly number[]): Measures {
  const errors = estimated.map((seconds, index) => seconds - (walked[index] ?? Number.NaN));
  const n = errors.length;
  const share = (holds: (error: number, index: number) => boolean): number =>
    errors.filter((error, index) => holds(error, index)).length / n;
  return {
    n,
    mae: errors.reduce((sum, error) => sum + Math.abs(error), 0) / n,
    withinMinutes: ABSOLUTE_MINUTES.map((minutes) => share((error) => Math.abs(error) <= minutes * 60)),
    withinShare: RELATIVE_SHARES.map((part) =>
      share((error, index) => Math.abs(error) <= part * (walked[index] ?? Number.NaN)),
    ),
    shownShorter: share((error) => error < -60),
    shownLonger: share((error) => error > 60),
    bias: errors.reduce((sum, error) => sum + error, 0) / n,
  };
}

export interface Interval {
  low: number;
  high: number;
}

// A 95% percentile bootstrap interval of each measure, resampling the walks with replacement.
export function bootstrap(
  walked: readonly number[],
  estimated: readonly number[],
  pick: (measures: Measures) => number,
  seed: string,
  rounds = 10_000,
): Interval {
  const next = random(seed);
  const values: number[] = [];
  for (let round = 0; round < rounds; round += 1) {
    const indices = walked.map(() => Math.floor(next() * walked.length));
    values.push(
      pick(
        measure(
          indices.map((index) => walked[index] ?? Number.NaN),
          indices.map((index) => estimated[index] ?? Number.NaN),
        ),
      ),
    );
  }
  values.sort((a, b) => a - b);
  return {
    low: values[Math.floor(0.025 * rounds)] ?? Number.NaN,
    high: values[Math.ceil(0.975 * rounds) - 1] ?? Number.NaN,
  };
}

// The share of walks whose |error| is at most x minutes, from 0 to `upTo`, for each estimate: an SVG of plain lines.
export function cumulativeSvg(series: { name: string; colour: string; errors: readonly number[] }[], upTo = 6): string {
  const width = 560;
  const height = 300;
  const left = 50;
  const bottom = 40;
  const top = 20;
  const right = 150;
  const x = (minutes: number): number => left + (minutes / upTo) * (width - left - right);
  const y = (share: number): number => top + (1 - share) * (height - top - bottom);
  const steps = Array.from({ length: upTo * 12 + 1 }, (_, index) => index / 12);
  const lines = series.map(({ name, colour, errors }, index) => {
    const points = steps
      .map((minutes) => {
        const share = errors.filter((error) => Math.abs(error) <= minutes * 60).length / errors.length;
        return `${x(minutes).toFixed(1)},${y(share).toFixed(1)}`;
      })
      .join(' ');
    return (
      `<polyline fill="none" stroke="${colour}" stroke-width="2" points="${points}"/>` +
      `<text x="${width - right + 10}" y="${top + 16 + index * 18}" fill="${colour}" font-size="12">${name}</text>`
    );
  });
  const ticks = Array.from({ length: upTo + 1 }, (_, minutes) => minutes)
    .map(
      (minutes) =>
        `<text x="${x(minutes)}" y="${height - bottom + 16}" font-size="11" text-anchor="middle">${minutes}</text>`,
    )
    .join('');
  const shares = [0, 0.25, 0.5, 0.7, 1]
    .map(
      (share) =>
        `<line x1="${left}" x2="${width - right}" y1="${y(share)}" y2="${y(share)}" stroke="#ddd"/>` +
        `<text x="${left - 6}" y="${y(share) + 4}" font-size="11" text-anchor="end">${Math.round(share * 100)}%</text>`,
    )
    .join('');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" font-family="sans-serif">`,
    `<rect width="${width}" height="${height}" fill="#fff"/>`,
    shares,
    `<line x1="${x(2)}" x2="${x(2)}" y1="${top}" y2="${height - bottom}" stroke="#999" stroke-dasharray="4 3"/>`,
    `<text x="${x(2) + 4}" y="${top + 12}" font-size="11" fill="#666">±2 min (threshold)</text>`,
    ...lines,
    ticks,
    `<text x="${(left + width - right) / 2}" y="${height - 6}" font-size="12" text-anchor="middle">|estimate − walked|, minutes</text>`,
    '</svg>',
  ].join('\n');
}
