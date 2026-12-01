/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerReply } from '../src/assistant/dto/answer.dto.js';
import { type AnswerPerson } from '../src/assistant/gathering/answer-words.js';
import { meetWindow } from '../src/assistant/gathering/meet-gathering.js';
import { windowOf } from '../src/assistant/gathering/plan-conditions.js';
import { askerItems, NO_ASKER_DAY } from '../src/assistant/steps/step-ahead.js';
import { answerOf, firstPlan, me, time } from './meal-answers.js';
import * as meet from './meet-example.js';
import { asked, readStudySeed } from './study-plan-example.js';
import { classAt, TUESDAY } from './way-example.js';
import { readWorld } from './worked-example.js';

// The time card's bar is the time the User keeps free (P01 ticket 57, the user's "1 가", 2026-12-01): its start is when
// they leave, its end when they leave the place, the walk and the meal inside it. A start set by hand is that leave,
// kept where it was dropped (picture 286: 13:30 came back as 13:40); an end set by hand moves the end alone. Partitions:
// a lunch with no hand, its start set by hand in free time and inside a Class, its end alone, its end past the next
// Class; a meet's start set by hand; a study's span. Expected values: the stored day's Classes 11:00–11:50 and
// 13:00–13:50 (meal); the meet example's 11:00–11:50 and 13:00–13:50 (meet).

type Plan = AnswerReply['plans'][number];
const MINUTE = 60_000;
const DATE = time('00:00').slice(0, 10);

function cutAsker(window: { from: string | null; until: string | null; byHand: true } | null): AnswerPerson {
  const asker = me();
  return { ...asker, ...askerItems(asker.items, { ...NO_ASKER_DAY, window }, DATE) };
}

const lunch = (window: { from: string | null; until: string | null; byHand: true } | null): Plan =>
  firstPlan(answerOf([cutAsker(window)], window === null ? {} : { fixed: { window } }));

const walkOf = (plan: Plan): number => plan.parts[0]?.walkMinutes ?? 0;

describe('A lunch’s bar with nothing set by hand', () => {
  beforeAll(() => readWorld());

  it('starts when the User leaves, a walk before the meal, and says the meal’s own length', () => {
    const plan = lunch(null);
    const walk = walkOf(plan);

    expect(Date.parse(plan.band.startAt)).toBe(Date.parse(plan.startAt) - walk * MINUTE);
    expect(plan.band.text).toMatch(/ · 식사 \d+분$/u);
    expect(plan.band.text).toContain(`식사 ${String(plan.togetherMinutes)}분`);
  });
});

describe('A lunch whose start was set by hand', () => {
  beforeAll(() => readWorld());

  it('keeps the start where it was dropped in free time, the meal a walk after it', () => {
    const plan = lunch({ from: '12:00', until: null, byHand: true });

    expect(plan.band.startAt).toBe(time('12:00'));
    expect(Date.parse(plan.startAt)).toBe(Date.parse(time('12:00')) + walkOf(plan) * MINUTE);
    expect(plan.band.text.startsWith('12:00–')).toBe(true);
  });

  it('says no late arrival when the User arrives a walk after the start they set', () => {
    const plan = lunch({ from: '13:20', until: null, byHand: true });

    expect(JSON.stringify(plan.lines)).not.toContain('에야 도착해요');
  });

  it('keeps a start dropped inside the 13:00 Class, and says the User leaves it then, with the walk', () => {
    const plan = lunch({ from: '13:20', until: null, byHand: true });

    expect(plan.band.startAt).toBe(time('13:20'));
    expect(plan.band.sides).toEqual({ leaving: { walkMinutes: walkOf(plan) } });
  });
});

describe('A lunch whose end alone was set by hand', () => {
  beforeAll(() => readWorld());

  it('moves the end alone: the start is the one with no hand, the meal as long as the end leaves it', () => {
    const free = lunch(null);
    const plan = lunch({ from: null, until: '12:30', byHand: true });

    expect([plan.startAt, plan.endAt]).toEqual([free.startAt, time('12:30')]);
  });

  it('says how late it reaches the 13:00 Class when the end runs past it', () => {
    const plan = lunch({ from: '12:00', until: '13:10', byHand: true });

    expect(plan.band.sides?.late?.minutes).toBe(plan.band.overlap?.minutes);
    expect(plan.band.sides?.late?.minutes).toBeGreaterThanOrEqual(10);
  });
});

describe('A meet whose start was set by hand', () => {
  beforeAll(() => meet.readMeetWorld());

  it('keeps the start where it was dropped, as a meal does', () => {
    const window = { from: '12:30', until: null, byHand: true as const };
    const [plan] = meet.meetOf([meet.me(), meet.minsu()], { window }).plans;

    expect(plan?.band.startAt).toBe(meet.time('12:30'));
    expect(plan?.band.arriveAt ?? plan?.band.startAt).toBe(plan?.startAt);
  });
});

describe('A study’s bar', () => {
  beforeAll(() => readStudySeed());

  it('starts when the User leaves for the place, a walk before arriving', () => {
    const [plan] = asked({ clock: '12:00', items: [classAt(TUESDAY, '13:00', '13:50', '자연과학관6')] }).plans;
    const walk = plan?.parts[0]?.walkMinutes ?? 0;

    expect(walk).toBeGreaterThan(0);
    expect(Date.parse(plan?.band.startAt ?? '')).toBe(Date.parse(plan?.startAt ?? '') - walk * MINUTE);
    expect(plan?.band.arriveAt).toBe(plan?.startAt);
  });
});

// PR 939's review.
describe('A start set by hand, for what else reads it', () => {
  beforeAll(() => readWorld());

  it('still starts the window the bands and the steps read, for a meal and a meet', () => {
    const window = { from: '13:10', until: '14:10', byHand: true as const };
    const meal = answerOf([cutAsker(null)]).input;

    expect(meal.kind === 'meal' && windowOf({ ...meal, window }).start.toISOString()).toBe(
      new Date(time('13:10')).toISOString(),
    );
    expect(meetWindow({ date: meet.DATE, window }).start).toEqual(meet.at('13:10'));
  });

  it('is now once it has passed, the bar never starting before now', () => {
    const plan = lunch({ from: '11:00', until: null, byHand: true });

    expect(Date.parse(plan.band.startAt)).toBeGreaterThanOrEqual(Date.parse(time('11:50')));
    expect(JSON.stringify(plan.lines)).not.toContain('에야 도착해요');
  });
});

describe('The late note’s item', () => {
  beforeAll(() => readWorld());

  it('is named by its start, so that the app finds it on the lane', () => {
    const plan = lunch({ from: '12:00', until: '13:10', byHand: true });

    expect(plan.band.sides?.late?.startAt).toBe(time('13:00'));
  });
});

describe('A bar with a walk before an opening', () => {
  beforeAll(() => meet.readMeetWorld());

  it('lies inside its range, which runs from the leave', () => {
    const [plan] = meet.meetOf([meet.me([]), meet.minsu()], {}, meet.at('08:30')).plans;

    expect(Date.parse(plan?.band.range.startAt ?? '')).toBeLessThanOrEqual(Date.parse(plan?.band.startAt ?? ''));
  });

  it('says the asker’s own walk beside the arrival', () => {
    const [plan] = meet.meetOf([meet.me([]), meet.minsu()], {}, meet.at('08:30')).plans;

    expect(plan?.band.walkMinutes).toBe(plan?.parts[0]?.walkMinutes);
  });
});
