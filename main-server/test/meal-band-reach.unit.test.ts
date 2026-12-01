/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerPerson } from '../src/assistant/gathering/answer-words.js';
import { askerItems, NO_ASKER_DAY } from '../src/assistant/steps/step-ahead.js';
import { answerOf, firstPlan, me, ME, person, time } from './meal-answers.js';
import { answerFor, readUnmetWorld } from './unmet-answers.js';
import { classAt, myDay, readWorld, restaurants } from './worked-example.js';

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

// PR 943's review.
describe('A lunch set past every Restaurant’s serving, their hours known', () => {
  beforeAll(() => readUnmetWorld());

  it('drops each Restaurant with its reason, not saying the User has no free time', () => {
    const window = { from: '15:30', until: null, byHand: true as const };
    const hours = restaurants().map(() => ({ opensAt: '11:00', closesAt: '14:00' }));
    const answer = answerFor({ people: [me()], clock: '11:50', window, hours });

    expect(answer.plans).toEqual([]);
    expect(answer.dropped.length).toBeGreaterThan(0);
    expect(JSON.stringify(answer.noPlan)).not.toContain('비는 시간이 없어요');
  });
});

describe('A lunch’s band with nothing planned, set past the serving', () => {
  it('keeps the span the User set, and a range that holds it', () => {
    const window = { from: '15:30', until: '16:30', byHand: true as const };
    const band = answerOf([cutAsker(window)], { fixed: { window } }).noPlan?.band;

    expect([band?.startAt, band?.endAt]).toEqual([time('15:30'), time('16:30')]);
    expect(Date.parse(band?.range.endAt ?? '')).toBeGreaterThanOrEqual(Date.parse(time('16:30')));
  });
});

describe('The lanes of a lunch’s band', () => {
  it('run over its reach, so that what lies past the serving is drawn when the range widens', () => {
    const later = person(ME, '유상', [...myDay(), classAt('15:00', '16:15', '제1공학관')]);
    const { band } = firstPlan(answerOf([later]));

    expect(band.lanes[0]?.busy).toContainEqual(
      expect.objectContaining({ startAt: time('15:00'), endAt: time('16:15') }),
    );
  });
});

// PR 943's review: `handSpanOf` gave the span as it was set, so a start that had passed came back as a bar in the past.
// A start set to 11:50, asked again at 13:05 with nothing serving: the bar ran 11:50–12:50, ending before now.
describe('A lunch’s band with nothing planned, its start set by hand and passed', () => {
  beforeAll(() => readUnmetWorld());

  it('starts at now, as a passed start counts as now, and keeps the longest meal after it', () => {
    const window = { from: '11:50', until: null, byHand: true as const };
    const hours = restaurants().map(() => ({ opensAt: '11:00', closesAt: '13:00' }));
    const band = answerFor({ people: [me()], clock: '13:05', window, hours }).noPlan?.band;

    expect(band?.startAt).toBe(time('13:05'));
    expect(Date.parse(band?.endAt ?? '')).toBeGreaterThan(Date.parse(time('13:05')));
  });
});
