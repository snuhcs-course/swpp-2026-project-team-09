/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Caps, heightsOf } from '@/screens/main/answer/card-caps';

// The user's phone (2026-11-30): a 파티 scene opened from a row of the Quest list stood tall for a moment, then dropped.
// A sheet that fits its content (no fixed steps) stood at its caps on its first frame, before its content was measured.
// Until then it is its header alone, as an empty content is, and takes the content's height once it is known.

const FIT: Caps = { low: 240, mid: 480, high: 700, room: 700, band: 0, fixedSteps: false };
const STEPPED: Caps = { ...FIT, fixedSteps: true };
const PADS = { padTop: 12, under: 20 };

describe('a sheet that fits its content', () => {
  it('stands at no step’s cap before its content is measured', () => {
    expect(heightsOf(FIT, null, PADS)).toEqual({ low: 0, mid: 0, high: 0 });
  });

  it('takes the content’s height, up to each cap, once it is measured', () => {
    expect(heightsOf(FIT, 150, PADS)).toEqual({ low: 170, mid: 170, high: 170 });
  });
});

describe('a stepped sheet', () => {
  it('stands at its caps whatever its content, measured or not', () => {
    expect(heightsOf(STEPPED, null, PADS)).toEqual({ low: 240, mid: 480, high: 700 });
  });
});
