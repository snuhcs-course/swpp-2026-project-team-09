/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The 일정 that 파티 만들기 holds after its time and place (P06 ticket 161): how a row shows one, how the list changes,
// and how they are sent with the 파티.

import { canAddStep, formStepOf, MOST_STEPS, withoutStep, withStep } from '@/features/party/form-steps';
import { emptyForm, makingOf } from '@/features/party/making';

const CAFE = { title: '카페에서 쉬기', startsAt: null, endsAt: null };
const DINNER = { title: '저녁 먹기', startsAt: null, endsAt: null, place: { label: '녹두 거리' } };

describe('formStepOf', () => {
  it('shows a place picked on the map with its point, words alone without one, and none as none', () => {
    const picked = { placeId: 'place-301', position: { latitude: 37.45, longitude: 126.95 }, words: '301동' };

    expect(formStepOf('a', CAFE, { words: '301동', picked }).shown.place).toEqual({
      placeId: 'place-301',
      label: '301동',
      latitude: 37.45,
      longitude: 126.95,
    });
    expect(formStepOf('b', DINNER, { words: '녹두 거리', picked: null }).shown.place).toEqual({
      placeId: null,
      label: '녹두 거리',
      latitude: null,
      longitude: null,
    });
    expect(formStepOf('c', CAFE, { words: '', picked: null }).shown.place).toBeNull();
  });
});

describe('withStep and withoutStep', () => {
  it('adds a new step last, replaces an edited one where it was, and takes one out by its id', () => {
    const none = { words: '', picked: null };
    const cafe = formStepOf('a', CAFE, none);
    const dinner = formStepOf('b', DINNER, none);
    const edited = formStepOf('a', { ...CAFE, title: '카페 가기' }, none);

    const both = withStep(withStep([], cafe), dinner);
    expect(both.map(({ shown }) => shown.title)).toEqual(['카페에서 쉬기', '저녁 먹기']);
    expect(withStep(both, edited).map(({ shown }) => shown.title)).toEqual(['카페 가기', '저녁 먹기']);
    expect(withoutStep(both, 'a').map(({ shown }) => shown.title)).toEqual(['저녁 먹기']);
  });
});

describe('makingOf with 일정', () => {
  it('sends one step as `subQuest`, as before, and more as `subQuests` in their order', () => {
    const form = { ...emptyForm(), title: '보드게임', visibility: 'private' as const };
    const none = { words: '', picked: null };

    expect(makingOf(form)).toEqual(expect.objectContaining({ subQuest: { title: '보드게임' } }));
    expect(makingOf(form).subQuests).toBeUndefined();
    const made = makingOf({ ...form, steps: [formStepOf('a', CAFE, none), formStepOf('b', DINNER, none)] });
    expect(made.subQuest).toBeUndefined();
    expect(made.subQuests).toEqual([{ title: '보드게임' }, CAFE, DINNER]);
  });
});

function stepsOf(count: number): ReturnType<typeof formStepOf>[] {
  return Array.from({ length: count }, (_, at) => formStepOf(String(at), CAFE, { words: '', picked: null }));
}

describe('canAddStep', () => {
  it('stops at the main server’s most, the first 일정 above the rows among them', () => {
    expect(MOST_STEPS).toBe(20);
    expect(canAddStep(stepsOf(18))).toBe(true);
    expect(canAddStep(stepsOf(19))).toBe(false);
  });
});
