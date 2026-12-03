/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Gold } from './sets.ts';

// The interest-fit score (README.md, The metric): for each interest, of the items a method shows, the share that fits
// (precision); of the items that fit, the share shown (recall). A cell the gold calls unclear is left out and counted.

export type Verdict = 'fits' | 'does not fit' | 'unclear';

// The gold verdict of every interest for every item, by item id and then interest.
export type Cells = Map<string, Map<string, Verdict>>;

export function cellsOf(gold: Gold, interests: readonly string[]): Cells {
  return new Map(
    gold.items.map(({ id, fits, unclear }) => [
      id,
      new Map(
        interests.map((interest): [string, Verdict] => [
          interest,
          interest in fits ? 'fits' : interest in unclear ? 'unclear' : 'does not fit',
        ]),
      ),
    ]),
  );
}

export interface Counts {
  shownFit: number;
  shownNotFit: number;
  notShownFit: number;
  // Cells left out: unclear in the gold, shown or not.
  unclearShown: number;
  unclearNotShown: number;
}

export const NO_COUNTS: Counts = { shownFit: 0, shownNotFit: 0, notShownFit: 0, unclearShown: 0, unclearNotShown: 0 };

export function added(a: Counts, b: Counts): Counts {
  return {
    shownFit: a.shownFit + b.shownFit,
    shownNotFit: a.shownNotFit + b.shownNotFit,
    notShownFit: a.notShownFit + b.notShownFit,
    unclearShown: a.unclearShown + b.unclearShown,
    unclearNotShown: a.unclearNotShown + b.unclearNotShown,
  };
}

// Null when nothing was shown, or when nothing fits.
export function precisionOf({ shownFit, shownNotFit }: Counts): number | null {
  return shownFit + shownNotFit === 0 ? null : shownFit / (shownFit + shownNotFit);
}

export function recallOf({ shownFit, notShownFit }: Counts): number | null {
  return shownFit + notShownFit === 0 ? null : shownFit / (shownFit + notShownFit);
}

// The counts of one interest over the given items, `shown` being the ids of the items the method shows for it.
export function countsOf(cells: Cells, items: readonly string[], interest: string, shown: ReadonlySet<string>): Counts {
  const counts = { ...NO_COUNTS };
  for (const id of items) {
    const verdict = cells.get(id)?.get(interest);
    if (verdict === undefined) {
      throw new Error(`The gold has no verdict of ${interest} for ${id}`);
    }
    const isShown = shown.has(id);
    if (verdict === 'unclear') {
      counts[isShown ? 'unclearShown' : 'unclearNotShown'] += 1;
    } else if (verdict === 'fits') {
      counts[isShown ? 'shownFit' : 'notShownFit'] += 1;
    } else if (isShown) {
      counts.shownNotFit += 1;
    }
  }
  return counts;
}

export interface Score {
  counts: Counts;
  precision: number | null;
  recall: number | null;
}

export function scoreOf(counts: Counts): Score {
  return { counts, precision: precisionOf(counts), recall: recallOf(counts) };
}

// The mean of the interests' values that are not null, and how many there were.
export function macro(values: readonly (number | null)[]): { mean: number | null; n: number } {
  const given = values.filter((value): value is number => value !== null);
  return {
    mean: given.length === 0 ? null : given.reduce((sum, value) => sum + value, 0) / given.length,
    n: given.length,
  };
}

// Topics shared after the product's normalising: the matching of today's code and of the fixed list alike.
export function shownBy(
  itemTopics: ReadonlyMap<string, readonly string[]>,
  interestTopics: readonly string[],
): Set<string> {
  const wanted = new Set(interestTopics);
  return new Set([...itemTopics].filter(([, topics]) => topics.some((topic) => wanted.has(topic))).map(([id]) => id));
}

// Cohen's kappa of two labellers' verdicts over the same cells, with the share they agree on.
export function agreementOf(pairs: readonly [Verdict, Verdict][]): {
  n: number;
  observed: number;
  kappa: number | null;
} {
  const n = pairs.length;
  if (n === 0) {
    return { n, observed: 0, kappa: null };
  }
  const verdicts: Verdict[] = ['fits', 'does not fit', 'unclear'];
  const observed = pairs.filter(([a, b]) => a === b).length / n;
  const share = (side: 0 | 1, verdict: Verdict): number => pairs.filter((pair) => pair[side] === verdict).length / n;
  const expected = verdicts.reduce((sum, verdict) => sum + share(0, verdict) * share(1, verdict), 0);
  return { n, observed, kappa: expected === 1 ? null : (observed - expected) / (1 - expected) };
}
