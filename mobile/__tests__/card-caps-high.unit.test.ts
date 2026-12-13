/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { space } from '@/design-system';
import { heightsOf, MAIN_FOOTER } from '@/screens/main/answer/card-caps';
import { OPEN_EDGE } from '@/screens/main/answer/frame-card-parts';
import { AI_INPUT } from '@/screens/main/layout';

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

// #986's review (P06-187): AnswerFrame keeps OPEN_EDGE (16) over the footer (`barRoom = inputTop + OPEN_EDGE`), and the
// caps counted 12 there, so low lost its second line of words and the band over the main button doubled.
describe("the caps' footer", () => {
  it('counts the same room over the main button as the frame keeps, OPEN_EDGE', () => {
    expect(MAIN_FOOTER).toBe(AI_INPUT.bottom + AI_INPUT.height + space[2] + 50 + OPEN_EDGE);
  });
});
