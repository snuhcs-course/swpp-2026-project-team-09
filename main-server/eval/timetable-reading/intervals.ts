/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The 95% intervals of the timetable reading's metric (P06 ticket 217).

export const BOOTSTRAP_RESAMPLES = 10_000;
export const BOOTSTRAP_SEED = 20_261_204;

// Mulberry32: a small seeded generator, so that a run's intervals are the same each time it is scored.
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d_2b_79_f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export interface Estimate {
  value: number;
  low: number;
  high: number;
  // How many blocks, readings or pictures the share is of, and how many pictures it is counted over.
  denominator: number;
  pictures: number;
}

function quantile(sorted: readonly number[], q: number): number {
  const position = (sorted.length - 1) * q;
  const below = Math.floor(position);
  const low = sorted.at(below) ?? Number.NaN;
  const high = sorted.at(Math.ceil(position)) ?? low;
  return low + (high - low) * (position - below);
}

export interface Part {
  numerator: number;
  denominator: number;
}

function resampled(perPicture: readonly Part[], random: () => number): number | null {
  let [top, bottom] = [0, 0];
  for (let index = 0; index < perPicture.length; index += 1) {
    const one = perPicture[Math.floor(random() * perPicture.length)];
    top += one?.numerator ?? 0;
    bottom += one?.denominator ?? 0;
  }
  return bottom > 0 ? top / bottom : null;
}

// A share counted over pictures' readings or blocks (Σ numerator / Σ denominator), with a 95% percentile bootstrap
// interval that draws whole pictures with replacement: the blocks of one picture, and its readings, are not
// independent of each other.
export function clusteredShare(
  perPicture: readonly Part[],
  resamples = BOOTSTRAP_RESAMPLES,
  seed = BOOTSTRAP_SEED,
): Estimate {
  const numerator = perPicture.reduce((sum, one) => sum + one.numerator, 0);
  const denominator = perPicture.reduce((sum, one) => sum + one.denominator, 0);
  const random = seeded(seed);
  const shares: number[] = [];
  for (let draw = 0; draw < resamples && perPicture.length > 0; draw += 1) {
    const share = resampled(perPicture, random);
    if (share !== null) {
      shares.push(share);
    }
  }
  const sorted = shares.toSorted((a, b) => a - b);
  return {
    value: denominator === 0 ? Number.NaN : numerator / denominator,
    low: quantile(sorted, 0.025),
    high: quantile(sorted, 0.975),
    denominator,
    pictures: perPicture.length,
  };
}

const Z = 1.959_963_984_540_054;

// A share of pictures, each counted once (pass@k, pass^k), with the 95% Wilson score interval, which stays inside
// 0 to 1 and is not empty when every picture passes.
export function wilson(passed: number, pictures: number): Estimate {
  if (pictures === 0) {
    return { value: Number.NaN, low: Number.NaN, high: Number.NaN, denominator: 0, pictures: 0 };
  }
  const share = passed / pictures;
  const spread = 1 + (Z * Z) / pictures;
  const centre = (share + (Z * Z) / (2 * pictures)) / spread;
  const half = (Z * Math.sqrt((share * (1 - share)) / pictures + (Z * Z) / (4 * pictures * pictures))) / spread;
  return {
    value: share,
    low: Math.max(0, centre - half),
    high: Math.min(1, centre + half),
    denominator: pictures,
    pictures,
  };
}
