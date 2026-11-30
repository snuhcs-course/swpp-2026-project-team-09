/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { MID_SHARE } from '@/screens/main/answer/card-caps';
import { listsTop } from '@/screens/main/layout';
import { guideFitInsets, guideRoutePadding } from '@/screens/main/tutorial/use-guide-map';

// The guide's fit leaves the frame's card its room as the card opens, at the middle step (#854's review): it used to
// wait for a height the card never told, and fitted the places behind it.

describe("the guide's fit", () => {
  it('leaves the middle card its share of the screen at the bottom', () => {
    const insets = guideFitInsets({ stage: { width: 390, height: 760 } }, 40);

    expect(insets.bottom).toBeGreaterThanOrEqual((760 + 40) * MID_SHARE);
  });

  // #854's review: the map starts at the screen's top, under the status bar, which the lists' top does not count.
  it("leaves the status bar and the lists' top over the places", () => {
    const insets = guideFitInsets({ stage: { width: 390, height: 760 } }, 40);

    expect(insets.top).toBeGreaterThanOrEqual(40 + listsTop(40));
  });

  // A step at a place opens the sheet low (P06 ticket 120): the places fit over the low sheet, not the middle one.
  it('leaves the low sheet its room for an item that opens low', () => {
    const stage = { stage: { width: 390, height: 760 } };
    const low = guideFitInsets(stage, 40, { level: 'low', insetBottom: 24 });

    expect(low.bottom).toBeGreaterThanOrEqual(24 + 264);
    expect(low.bottom).toBeLessThan(guideFitInsets(stage, 40).bottom);
  });

  it('leaves a room of its own before the stage is laid out', () => {
    expect(guideFitInsets({ stage: null }, 40).bottom).toBeGreaterThan(0);
  });

  // #854's review: 길찾기's way was fitted as if the sheet were not there, its southern end behind it.
  it("fits 길찾기's way over the guide's low sheet", () => {
    expect(guideRoutePadding(24).bottom).toBeGreaterThanOrEqual(24 + 264);
  });
});
