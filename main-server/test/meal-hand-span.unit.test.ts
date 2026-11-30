/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerPerson } from '../src/assistant/gathering/answer-words.js';
import { askerItems, NO_ASKER_DAY } from '../src/assistant/steps/step-ahead.js';
import { answerOf, firstPlan, me, time } from './meal-answers.js';
import { readWorld } from './worked-example.js';

// A meal whose two ends were both set on the time card by hand keeps the span as set, however long (P05 ticket 112;
// the user's phone, 2026-11-30: the end dragged to 19:20 after the start to 17:46 snapped the start to 18:20). With
// the end alone set by hand, the end is kept and moves the end alone, the start where it is with no hand (P01 ticket 57,
// which replaces ticket 53's start following the end an hour before). Partitions:
// both ends; the end alone. Expected values: worked by hand on the stored day (Classes 11:00–11:50 and 13:00–13:50),
// for the asker alone, the window running into the 13:00 Class.

beforeAll(() => readWorld());

const DATE = time('00:00').slice(0, 10);

function cutAsker(window: { from: string | null; until: string | null; byHand: true }): AnswerPerson {
  const asker = me();
  return { ...asker, ...askerItems(asker.items, { ...NO_ASKER_DAY, window }, DATE) };
}

describe('A lunch set by hand at both ends', () => {
  it('keeps the span as set, past an hour, and says its real length', () => {
    const window = { from: '12:00', until: '13:20', byHand: true as const };
    const plan = firstPlan(answerOf([cutAsker(window)], { fixed: { window } }));

    expect([plan.startAt, plan.endAt, plan.togetherMinutes]).toEqual([time('12:00'), time('13:20'), 80]);
  });
});

describe('A lunch with its end alone set by hand', () => {
  it('keeps the end, its start where it is with no hand (P01 ticket 57)', () => {
    const window = { from: null, until: '13:20', byHand: true as const };
    const plan = firstPlan(answerOf([cutAsker(window)], { fixed: { window } }));

    expect([plan.startAt, plan.endAt]).toEqual([time('11:50'), time('13:20')]);
  });
});
