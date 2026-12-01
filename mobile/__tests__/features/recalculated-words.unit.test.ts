/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerReply } from '@/api/assistant-types';
import { MEAL_ANSWER_ALONE } from '@/api/mock/data/meal-answers';
import { recalculatedWords } from '@/features/assistant/recalculated-words';
import { objectParticle } from '@/features/map/short-name';
import { koreaClock } from '@/korea-time';

// The words over an answer once it is recalculated, for every kind (P04 ticket 97). The user's phone on 2026-11-28: a
// meal answer whose bar he moved read "302동식당 · 11:30 · 걸음 4분 · 목살김치찌개 외 5 · 6,500원", the list's row
// again, in place of a sentence. The stored answer for the User alone: its first pick 301동식당 at 11:50, its second
// another Restaurant.

const [FIRST, SECOND] = MEAL_ANSWER_ALONE.plans;
if (FIRST === undefined || SECOND === undefined) {
  throw new Error('The stored answer has fewer than two Plans');
}
const SAID = `${FIRST.place.label}을 추천해요.`;
const shown = (answer: AnswerReply): { answer: AnswerReply; source: AnswerReply } => ({
  answer,
  source: MEAL_ANSWER_ALONE,
});
const recalculatedTo = (plans: AnswerReply['plans']): AnswerReply => ({ ...MEAL_ANSWER_ALONE, plans });
const at = (startAt: string): AnswerReply['plans'][number] => ({ ...FIRST, startAt });

// Partitions: not recalculated; recalculated with the same first place; with another first place the sentence names;
// with a sentence that names none; with the first's time moved, named or not; no words at all; no Plan.
describe('The words of a recalculated answer', () => {
  it('are the reply’s sentence while the answer is the reply’s', () => {
    expect(recalculatedWords(SAID, { answer: MEAL_ANSWER_ALONE, source: MEAL_ANSWER_ALONE })).toBe(SAID);
  });

  it('stay the reply’s sentence when the recalculated answer keeps its first place', () => {
    expect(recalculatedWords(SAID, shown(recalculatedTo([FIRST, SECOND])))).toBe(SAID);
  });

  it('are one plain sentence of the new first place, with its time, when the reply’s sentence names another', () => {
    const place = SECOND.place.label;

    // It starts at another time than the reply's first did, so the sentence says when.
    expect(recalculatedWords(SAID, shown(recalculatedTo([SECOND, FIRST])))).toBe(
      `${koreaClock(SECOND.startAt)}에 ${place}${objectParticle(place)} 추천해요.`,
    );
    expect(recalculatedWords(SAID, shown(recalculatedTo([SECOND, FIRST])))).not.toContain(' · ');
  });

  it('stay a sentence that names no place', () => {
    expect(recalculatedWords('점심을 짰어요.', shown(recalculatedTo([SECOND, FIRST])))).toBe('점심을 짰어요.');
  });

  it('say the new time when the first moved and the sentence named the old one', () => {
    const moved = recalculatedTo([at('2026-10-07T12:30:00+09:00')]);

    expect(recalculatedWords(`11:50에 ${SAID}`, shown(moved))).toBe(`12:30에 ${SAID}`);
    expect(recalculatedWords(SAID, shown(moved))).toBe(SAID);
  });

  it('are the plain sentence of the first place without the model’s words', () => {
    expect(recalculatedWords('', { answer: MEAL_ANSWER_ALONE, source: MEAL_ANSWER_ALONE })).toBe(SAID);
  });

  it('are the reply’s sentence for an answer with no Plan', () => {
    expect(recalculatedWords('없어요.', shown(recalculatedTo([])))).toBe('없어요.');
  });
});

// Partitions: the Plan on screen not the first, with the sentence of another place or without words; a sentence of
// the Plan on screen, whose time is kept.
describe('The words of a recalculated answer on another Plan than the first', () => {
  it('are about the Plan on screen, not the first, once recalculated (P01 ticket 56)', () => {
    // Picture 286: dragged on 수의대식당, the first after the drag 동원관식당 at 13:33; the sentence named the first.
    const kept = { ...SECOND, startAt: '2026-10-07T13:40:00+09:00' };
    const first = { ...FIRST, startAt: '2026-10-07T13:33:00+09:00' };
    const place = SECOND.place.label;

    expect(recalculatedWords(SAID, { ...shown(recalculatedTo([first, kept])), plan: kept })).toBe(
      `13:40에 ${place}${objectParticle(place)} 추천해요.`,
    );
    expect(recalculatedWords('', { ...shown(recalculatedTo([first, kept])), plan: kept })).toBe(
      `13:40에 ${place}${objectParticle(place)} 추천해요.`,
    );
  });

  it('stay the reply’s sentence when it names the Plan on screen, which kept its time', () => {
    const said = `${SECOND.place.label}도 좋아요.`;

    expect(recalculatedWords(said, { ...shown(recalculatedTo([FIRST, SECOND])), plan: SECOND })).toBe(said);
  });
});

// PR 932's review: a sentence that names the first Plan by its time but not by its label ("학생회관 식당" for
// 학생회관식당, an event's title) stayed over another Plan moved elsewhere.
describe('The words of a recalculated answer that name another Plan by its time', () => {
  it('are the Plan on screen’s, when the sentence holds a time of the reply’s that is not its own now', () => {
    const first = { ...FIRST, startAt: '2026-10-07T12:15:00+09:00' };
    const second = { ...SECOND, startAt: '2026-10-07T12:30:00+09:00' };
    const reply = { ...MEAL_ANSWER_ALONE, plans: [first, second] };
    const moved = { ...second, startAt: '2026-10-07T13:40:00+09:00' };
    const place = SECOND.place.label;

    expect(
      recalculatedWords('12:15에 가까운 식당을 추천해요.', {
        answer: { ...MEAL_ANSWER_ALONE, plans: [first, moved] },
        source: reply,
        plan: moved,
      }),
    ).toBe(`13:40에 ${place}${objectParticle(place)} 추천해요.`);
  });
});

// The orchestrator's addition to PR 932's review: a place named with a space or without its suffix ("학생회관 식당",
// "학생회관" for 학생회관식당) is still that place.
describe('The words of a recalculated answer that name another Plan’s place loosely', () => {
  it('are the Plan on screen’s, for the place written with a space before its suffix', () => {
    const loose = FIRST.place.label.replace(/식당$/u, ' 식당');
    const place = SECOND.place.label;

    expect(loose).not.toBe(FIRST.place.label);
    expect(
      recalculatedWords(`가까운 ${loose}을 추천해요.`, { ...shown(recalculatedTo([FIRST, SECOND])), plan: SECOND }),
    ).toBe(`${koreaClock(SECOND.startAt)}에 ${place}${objectParticle(place)} 추천해요.`);
  });

  it('stay the sentence that names the Plan on screen loosely', () => {
    const loose = SECOND.place.label.replace(/식당$/u, ' 식당');
    const said = `가까운 ${loose}을 추천해요.`;

    expect(recalculatedWords(said, { ...shown(recalculatedTo([FIRST, SECOND])), plan: SECOND })).toBe(said);
  });
});

// PR 939's review: a short name ("3식당", whose stem is a single letter) was never caught, and a building's number
// ("302동" of 302동식당) was taken for that Restaurant where the sentence spoke of a Class there.
describe('The words of a recalculated answer and a Restaurant’s short or numbered name', () => {
  const named = (plan: typeof FIRST, label: string): typeof FIRST => ({ ...plan, place: { ...plan.place, label } });
  const three = named(FIRST, '3식당');
  const building = named(SECOND, '302동식당');
  const reply = { ...MEAL_ANSWER_ALONE, plans: [three, building] };
  const recalculated = { ...MEAL_ANSWER_ALONE, plans: [three, building] };

  it('are the Plan on screen’s, for a sentence that names 3식당 over 302동식당', () => {
    expect(
      recalculatedWords('가장 덜 걷는 3식당을 추천해요.', { answer: recalculated, source: reply, plan: building }),
    ).toBe(`${koreaClock(building.startAt)}에 302동식당을 추천해요.`);
  });

  it('stay a sentence over 3식당 that names a Class in 302동', () => {
    const said = '15:30 302동 수업까지 가장 덜 걷는 3식당을 추천해요.';

    expect(recalculatedWords(said, { answer: recalculated, source: reply, plan: three })).toBe(said);
  });
});
