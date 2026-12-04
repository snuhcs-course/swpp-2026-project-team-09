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

  it("take a long conversation's turn first in every fourth draw of a side", () => {
    expect(drawn.filter(({ long, feature }) => long && feature === 'meal')).toHaveLength(2);
  });
});
