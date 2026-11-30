/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerPerson } from '../src/assistant/gathering/answer-words.js';
import { askerItems, NO_ASKER_DAY } from '../src/assistant/steps/step-ahead.js';
import { answerOf, firstPlan, me, time } from './meal-answers.js';
import { readWorld } from './worked-example.js';

// A lunch has no right limit at the end of its serving (P01 ticket 58, the user's "2 나", 2026-12-01: a Restaurant
// added later may serve between lunch and dinner): its band may be widened on the card to the day's limit, `reach`,
// while its drawn range stays the serving window an older app shows. A time past a Restaurant's serving drops it as a
// dropped row; with none left, the answer is the one with no plan, whose band reaches as far. Partitions: a lunch's
// Plan; a start set by hand past every Restaurant's serving. Expected values: the stored day, its lunch served
// 11:00–14:30; the day's limit 23:30 (`bandRange`).

beforeAll(() => readWorld());

const DATE = time('00:00').slice(0, 10);

function cutAsker(window: { from: string | null; until: string | null; byHand: true } | null): AnswerPerson {
  const asker = me();
  return { ...asker, ...askerItems(asker.items, { ...NO_ASKER_DAY, window }, DATE) };
}

describe('A lunch’s band', () => {
  it('reaches to the day’s limit, its range still the serving window', () => {
    const { band } = firstPlan(answerOf([cutAsker(null)]));

    expect(band.range.endAt).toBe(time('14:30'));
    expect(band.reach).toEqual({ startAt: band.range.startAt, endAt: time('23:30') });
  });
});

describe('A lunch whose start was set by hand past every Restaurant’s serving', () => {
  const window = { from: '15:30', until: null, byHand: true as const };

  it('is the answer with no plan, each Restaurant a dropped row, its band reaching as far', () => {
    const answer = answerOf([cutAsker(window)], { fixed: { window } });

    expect(answer.plans).toEqual([]);
    expect(answer.dropped.length).toBeGreaterThan(0);
    expect(answer.noPlan?.band?.reach?.endAt).toBe(time('23:30'));
  });
});
