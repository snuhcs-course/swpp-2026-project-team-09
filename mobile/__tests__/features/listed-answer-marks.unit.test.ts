/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerReply, MapScene } from '@/api/assistant-types';
import { EVENTS_ANSWER } from '@/api/mock/data/events-answer';
import { MEAL_ANSWER } from '@/api/mock/data/meal-answer';
import { drawingOf } from '@/features/assistant/answer-marks';
import { withMealMenu } from '@/screens/main/answer-presses';
import { openCardDetail } from '@/screens/main/card-detail';
import { seen } from '../support/answer-marks';

jest.mock('@/screens/main/card-detail', () => ({ openCardDetail: jest.fn() }));

// The marks of an events or a 파티 answer, whose Plans the card lists (the user's phone, 2026-11-30): a candidate's tag
// carries no number of its own beside its numbered round, as a restaurant's and a study place's do not, and the pick
// opens no box of its title and basis over the map: a press on it opens the event or the 파티 (P05 ticket 117).

// The stored answer's first two events, each Plan's scene naming the other as the main server's listed candidates do
// (`listed-candidates.ts`): numbered as the list, each by its Plan's id.
function listed(answer: AnswerReply): AnswerReply {
  const plans = answer.plans.slice(0, 2);
  return {
    ...answer,
    plans: plans.map((plan, index) => {
      const places: MapScene['places'] = plans.map((other, at) => ({
        place: other.place,
        role: at === index ? 'pick' : 'candidate',
        tag: other.title,
        order: at + 1,
        planId: other.id,
      }));
      const rest = plan.scene.places.filter(({ role }) => role !== 'pick' && role !== 'candidate');
      return Object.assign({}, plan, { scene: Object.assign({}, plan.scene, { places: [...places, ...rest] }) });
    }),
  };
}

const EVENTS = listed(EVENTS_ANSWER);

// The second event moved two days on, as an answer for the week has it.
function laterSecond(answer: AnswerReply): AnswerReply {
  const later = { startAt: '2026-11-22T18:00:00+09:00', endAt: '2026-11-22T20:00:00+09:00' };
  return { ...answer, plans: answer.plans.map((plan, index) => (index === 1 ? Object.assign({}, plan, later) : plan)) };
}

// Partitions: a candidate with its own round; the pick. Expected values: the stored answer's second event.
describe("an events answer's candidate", () => {
  it('has its number on its round alone, not again in its tag', () => {
    const { symbol, label } = seen(drawingOf(EVENTS, 0), 'answer:candidate:두레문예관');

    expect(symbol).toMatchObject({ role: 'candidate', number: 2 });
    expect(label).toMatchObject({ title: '동아리 정기공연', number: null });
  });
});

describe("an events answer's pick", () => {
  it('ends with "›", for a press on it opens the event (P05 ticket 117)', () => {
    expect(seen(drawingOf(EVENTS, 0), 'answer:pick').label?.title).toBe('채용박람회 ›');
  });

  it('opens the event’s detail sheet at a press, no box over the map', () => {
    const onMark = jest.fn<undefined, []>();
    const control = {
      answer: { answer: EVENTS, plan: EVENTS.plans[0] ?? null, openMenu: jest.fn<undefined, [string]>() },
    };

    withMealMenu(control, onMark)('answer:pick', { latitude: 0, longitude: 0 });

    expect(onMark).not.toHaveBeenCalled();
    expect(control.answer.openMenu).not.toHaveBeenCalled();
    expect(openCardDetail).toHaveBeenCalledWith({ action: 'event', eventId: EVENTS.plans[0]?.id });
  });

  it('leaves the box of a meal answer without menus as it was', () => {
    const onMark = jest.fn<undefined, []>();
    const control = {
      answer: { answer: MEAL_ANSWER, plan: MEAL_ANSWER.plans[0] ?? null, openMenu: jest.fn<undefined, [string]>() },
    };

    withMealMenu(control, onMark)('answer:pick', { latitude: 0, longitude: 0 });

    expect(onMark).toHaveBeenCalled();
  });
});

// The user's phone, 2026-11-30 ("이번 주에 갈 만한 행사 있어?"): the camera framed two of three candidates, and the
// candidates' times named no day. Partitions: the camera's points, a candidate on another day. Expected values: the stored answer's places.
describe('the map of an events answer for the week', () => {
  it('keeps every candidate in the camera, as a meal answer does', () => {
    const drawing = drawingOf(EVENTS, 0);
    const second = EVENTS.plans[1]?.place;

    expect(drawing.keep).toEqual(
      expect.arrayContaining([{ latitude: second?.latitude, longitude: second?.longitude }]),
    );
  });

  it("writes a candidate's day before its time", () => {
    expect(seen(drawingOf(laterSecond(EVENTS), 0), 'answer:candidate:두레문예관').label).toMatchObject({
      line: '모레(일) 18:00',
    });
  });
});
