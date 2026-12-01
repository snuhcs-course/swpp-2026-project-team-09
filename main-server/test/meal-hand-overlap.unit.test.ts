/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { OVERLAP_RULE } from '../src/assistant/free-time/hand-overlap.js';
import { type AnswerPerson } from '../src/assistant/gathering/answer-words.js';
import { plannedWords } from '../src/assistant/gathering/meal-tool-words.js';
import { PLAN_RULES } from '../src/assistant/gathering/plan-rules.js';
import { askerItems, NO_ASKER_DAY } from '../src/assistant/steps/step-ahead.js';
import { answerOf, firstPlan, ME, me, minsu, person, time } from './meal-answers.js';
import { classAt, readWorld } from './worked-example.js';

// A lunch the User set by hand into their own 13:00 Class (the user, 2026-11-30): it is planned over the Class, the
// Class still drawn whole on their lane, and the band says what it costs. Partitions: a window into the next Class; the
// same day with no window, the Assistant's own. Expected values: worked by hand on the stored day (Classes 11:00–11:50
// and 13:00–13:50).

beforeAll(() => readWorld());

const WINDOW = { from: '12:20', until: '13:10' };
// The stored day's date, as the meal answers' times are written.
const DATE = time('00:00').slice(0, 10);

// The asker as the planners read them: their items cut by the window, and those items whole.
function cutAsker(window: typeof WINDOW | null): AnswerPerson {
  const asker = me();
  return { ...asker, ...askerItems(asker.items, { ...NO_ASKER_DAY, window }, DATE) };
}

describe('A lunch set by hand into the next Class', () => {
  // Its end leaves the walk to the Class, reached at 13:10, the end set: 10 minutes late.
  it('is planned to reach the Class at the end set, and its band says 수업에 10분 늦어요', () => {
    const { band } = firstPlan(answerOf([cutAsker(WINDOW), minsu()], { fixed: { window: WINDOW } }));

    expect(Date.parse(band.endAt)).toBeGreaterThan(Date.parse(time('12:20')));
    expect(band.overlap).toMatchObject({ text: '수업에 10분 늦어요', minutes: 10, side: 'late' });
  });

  it('still draws the Class whole on the asker’s lane', () => {
    const { band } = firstPlan(answerOf([cutAsker(WINDOW), minsu()], { fixed: { window: WINDOW } }));

    expect(band.lanes[0]?.busy).toContainEqual(
      expect.objectContaining({ startAt: time('13:00'), endAt: time('13:50') }),
    );
  });
});

describe('The same lunch with no window, the Assistant’s own', () => {
  it('keeps clear of the Class and says nothing', () => {
    const { band } = firstPlan(answerOf([cutAsker(null), minsu()]));

    expect(Date.parse(band.endAt)).toBeLessThanOrEqual(Date.parse(time('13:00')));
    expect(band.overlap).toBeUndefined();
  });
});

// The words the model is given say the same as the line, once (the orchestrator's addition, 2026-11-30): a time the User
// said ("1시부터") counts as his hand too, so the reply must not present the plan as free.
describe('What the model reads of the lunch set into the Class', () => {
  it('gives the first plan the line’s words as overlap', () => {
    const answer = answerOf([cutAsker(WINDOW), minsu()], { fixed: { window: WINDOW } });
    const words = JSON.stringify(plannedWords(answer, new Map(), { meal: 'lunch', kind: null }));

    expect(words).toContain('"overlap":"수업에 10분 늦어요"');
  });

  it('gives a plan clear of every item no overlap, and the meal rules the one line about it', () => {
    const words = JSON.stringify(
      plannedWords(answerOf([cutAsker(null), minsu()]), new Map(), { meal: 'lunch', kind: null }),
    );

    expect(words).not.toContain('"overlap"');
    expect(PLAN_RULES).toContain(OVERLAP_RULE);
  });
});

// The user's check, 2026-11-30 (picture 211): the end dragged to 13:10 past his 13:00 item, with no start, came back as
// 12:00–13:00: the meal starts at the earliest arrival and lasts an hour at most. A hand-set end is kept (P01 ticket
// 51), and moves the end alone (P01 ticket 57).
describe('A lunch whose end alone was dragged past the next Class', () => {
  const ENDED = { from: null, until: '13:10', byHand: true as const };

  function endAsker(): AnswerPerson {
    const asker = me();
    return { ...asker, ...askerItems(asker.items, { ...NO_ASKER_DAY, window: ENDED }, DATE) };
  }

  it('keeps the end it was dragged to, the start where it is with no hand, and says it runs into the Class', () => {
    const { band } = firstPlan(answerOf([endAsker(), minsu()], { fixed: { window: ENDED } }));
    const free = firstPlan(answerOf([me(), minsu()])).band;

    expect([band.startAt, band.endAt]).toEqual([free.startAt, time('13:10')]);
    expect(band.overlap).toMatchObject({ side: 'late' });
  });
});

// PR 884's review: the kept end is when the asker leaves, so their part says it, and an item the end did not reach still
// binds the meal.
describe('The asker’s part of a lunch whose end was kept', () => {
  const ENDED = { from: null, until: '13:10', byHand: true as const };

  it('leaves at the end kept, not a walk before the cut Class', () => {
    const asker = me();
    const cut = { ...asker, ...askerItems(asker.items, { ...NO_ASKER_DAY, window: ENDED }, DATE) };
    const [first] = answerOf([cut, minsu()], { fixed: { window: ENDED } }).plans;

    expect(first?.parts.find(({ me: mine }) => mine)?.leaveBy).toBe(time('13:10'));
  });

  it('ends a walk before a Class the end set did not reach', () => {
    const asker = person(ME, '유상', [
      classAt('11:15', '12:05', '제1공학관'),
      classAt('13:15', '14:05', '자연과학관6'),
    ]);
    const cut = { ...asker, ...askerItems(asker.items, { ...NO_ASKER_DAY, window: ENDED }, DATE) };
    const { band } = firstPlan(answerOf([cut, minsu()], { fixed: { window: ENDED } }));

    expect(Date.parse(band.endAt)).toBeLessThan(Date.parse(time('13:10')));
  });
});
