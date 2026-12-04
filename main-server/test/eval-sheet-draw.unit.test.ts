/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Drawable, drawBalanced, random } from '../eval/i5/sheet-parts.ts';

// The answers a person marks (eval/i5/sheets-cli.ts): as many the rules passed as they failed, each side drawn over
// every feature, so that the person's agreement with the rules is not read on one side's features only.

const FEATURES = ['meal', 'study', 'events', 'shuttle'];

const items: Drawable[] = FEATURES.flatMap((feature) =>
  [true, false].flatMap((passed) =>
    [0, 1, 2].map((index) => ({ id: `${feature}-${passed}-${index}`, feature, passed, long: index === 2 })),
  ),
);

const longFeatures = (seed: number): string[] =>
  drawBalanced(items, FEATURES, 4, random(seed))
    .filter(({ long }) => long)
    .map(({ feature }) => feature)
    .toSorted();

const fewest = (seed: number): string => {
  const drawn3 = drawBalanced(items, FEATURES, 3, random(seed)).filter(({ passed }) => passed);
  return FEATURES.find((feature) => !drawn3.some((item) => item.feature === feature)) ?? '';
};

describe('The answers drawn for a person', () => {
  const drawn = drawBalanced(items, FEATURES, 4, random(1));

  it('take as many the rules passed as they failed, one per case', () => {
    expect(drawn.filter(({ passed }) => passed)).toHaveLength(4);
    expect(drawn.filter(({ passed }) => !passed)).toHaveLength(4);
    expect(new Set(drawn.map(({ id }) => id)).size).toBe(8);
  });

  it('cover every feature on each side', () => {
    for (const passed of [true, false]) {
      expect(new Set(drawn.filter((item) => item.passed === passed).map(({ feature }) => feature))).toEqual(
        new Set(FEATURES),
      );
    }
  });

  it('take long conversations on features the seed chooses, not on fixed ones', () => {
    const seen = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => longFeatures(seed).join(',')));
    expect(seen.size).toBeGreaterThan(1);
  });

  it('leave a different feature with fewer answers by the seed when the features do not divide the draws', () => {
    expect(new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => fewest(seed))).size).toBeGreaterThan(1);
  });
});
