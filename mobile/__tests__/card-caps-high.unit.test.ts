/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { heightsOf } from '@/screens/main/answer/card-caps';

// A stepped sheet that stops its high step at its content (`capHigh`, P06 ticket 147): the guide's short list or step
// left half its high sheet empty (the emulator shots of 2026-12-01, 08 and 25). Low and middle keep their fixed steps.

const caps = { low: 120, mid: 400, high: 650, room: 650, band: 0, fixedSteps: true } as const;
const room = { padTop: 12, under: 12 };

describe('a stepped sheet that stops at its content', () => {
  it('stops high at the content and the room under it', () => {
    expect(heightsOf(caps, 500, { ...room, capHigh: true })).toEqual({ low: 120, mid: 400, high: 512 });
  });

  it('never stops high under its middle step', () => {
    expect(heightsOf(caps, 200, { ...room, capHigh: true })).toEqual({ low: 120, mid: 400, high: 400 });
  });

  it('keeps high at its cap for a long content, and every step fixed without the option', () => {
    expect(heightsOf(caps, 900, { ...room, capHigh: true }).high).toBe(650);
    expect(heightsOf(caps, 200, room)).toEqual({ low: 120, mid: 400, high: 650 });
  });
});
