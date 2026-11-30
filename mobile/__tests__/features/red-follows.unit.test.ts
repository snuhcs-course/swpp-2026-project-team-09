/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// While a time is dragged by hand, the part of the span over the User's own items follows the finger, drawn from the
// lanes the card has; only the words wait for the new answer (P01 ticket 50). Partitions: a whole move; a handle dragged
// or held after its let-go; nothing moved. Expected values: the span the red is drawn against.

import { followed } from '@/screens/main/answer/band-body';

const at = (clock: string): string => `2026-11-18T${clock}:00+09:00`;
const PLAN = { startAt: at('12:00'), endAt: at('12:40') };
const DRAGGED = { startAt: at('12:00'), endAt: at('13:10') };

describe('followed', () => {
  it('is the band moved whole', () => {
    expect(followed(DRAGGED, { shown: PLAN, bound: null })).toBe(DRAGGED);
  });

  it('is the band where a handle has it, while dragged or held', () => {
    expect(followed(null, { shown: DRAGGED, bound: 'until' })).toBe(DRAGGED);
    expect(followed(undefined, { shown: DRAGGED, bound: 'until' })).toBe(DRAGGED);
  });

  it('is none when nothing is moved', () => {
    expect(followed(null, { shown: PLAN, bound: null })).toBeNull();
  });
});
