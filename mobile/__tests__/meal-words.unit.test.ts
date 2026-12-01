/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { MEAL_ANSWER_MENUS } from '@/api/mock/data/meal-answer-menus';
import { STUDY_PLAN_ANSWER } from '@/api/mock/data/study-plan-answer';
import { answerWordsOf } from '@/screens/main/answer/meal-words';

// The words over a meal answer's list, the first the low sheet shows (P04 ticket 61, the dock's rule of PR 477's
// review, back by PR 545's): the Assistant's words while the reply's own Plans are on screen, whichever of them is
// chosen (P04 ticket 79), else one plain sentence (P04 ticket 97; before it, the chosen place's own row). Expected values: the stored answer's first pick,
// 302동식당 at 12:15, and its second, 301동식당; 김민수 is its Friend.
const FIRST = {
  answer: MEAL_ANSWER_MENUS,
  source: MEAL_ANSWER_MENUS,
  index: 0,
  plan: MEAL_ANSWER_MENUS.plans[0] ?? null,
};
const SECOND = { ...FIRST, index: 1, plan: MEAL_ANSWER_MENUS.plans[1] ?? null };
const WORDS = '둘 다 가까운 302동식당을 추천해요.';

// Partitions: the first pick with the model's words and without; another place chosen; a kind chosen on the phone; the
// answer recalculated, at its first place and another; one Friend in the Plan and three; one place kept of many.
describe('the meal words', () => {
  it('are the Assistant’s words while its first pick is on screen', () => {
    expect(answerWordsOf(WORDS, FIRST)).toBe(WORDS);
  });

  it('are one plain sentence of the first pick, with its Friend, without the model’s words', () => {
    expect(answerWordsOf('아래에서 확인해 보세요.', FIRST)).toBe('김민수와 302동식당을 추천해요.');
  });

  it('stay the Assistant’s words once another of its places is chosen', () => {
    expect(answerWordsOf(WORDS, SECOND)).toBe(WORDS);
  });

  it('stay the Assistant’s words with a kind chosen on the phone, which keeps the reply’s Plans', () => {
    const korean = { ...MEAL_ANSWER_MENUS, input: { ...MEAL_ANSWER_MENUS.input, cuisine: '한식' as const } };

    expect(answerWordsOf(WORDS, { ...SECOND, answer: korean })).toBe(WORDS);
  });

  it('stay the Assistant’s words once the answer is recalculated at the place they name', () => {
    const recalculated = { ...MEAL_ANSWER_MENUS, plans: [...MEAL_ANSWER_MENUS.plans] };

    expect(answerWordsOf(WORDS, { ...FIRST, answer: recalculated })).toBe(WORDS);
    expect(answerWordsOf(WORDS, { ...FIRST, answer: recalculated })).not.toMatch(/ · 걸음 /u);
  });

  it('name the Plan’s Friends in the sentence, the first by name and the rest counted', () => {
    const person = MEAL_ANSWER_MENUS.chips.find(({ kind }) => kind === 'person');
    const three = {
      ...MEAL_ANSWER_MENUS,
      chips: person === undefined ? [] : [person, { ...person, text: '이서준' }, { ...person, text: '안진영' }],
    };

    expect(answerWordsOf('', { ...FIRST, answer: three })).toBe('김민수 외 2명과 302동식당을 추천해요.');
  });

  it('say that the one place kept alone fits the Friend’s time', () => {
    const [first, ...rest] = MEAL_ANSWER_MENUS.plans.slice(0, 3);
    const dropped = rest.map(({ place }) => ({ place, reason: '김민수는 10분밖에 못 있어요' }));
    const kept = { ...MEAL_ANSWER_MENUS, plans: first === undefined ? [] : [first], dropped };

    expect(answerWordsOf('', { answer: kept, source: MEAL_ANSWER_MENUS, plan: first ?? null })).toMatch(
      /^김민수와 시간이 맞는 곳은 302동식당뿐이에요 · \d{2}:\d{2}/u,
    );
  });
});

describe('the meal words once recalculated on another Plan than the first', () => {
  it('are about the Plan on screen once the answer is recalculated on another place (P01 ticket 56)', () => {
    const recalculated = { ...MEAL_ANSWER_MENUS, plans: [...MEAL_ANSWER_MENUS.plans] };

    expect(answerWordsOf(WORDS, { ...SECOND, answer: recalculated })).toMatch(
      /^\d{2}:\d{2}에 김민수와 301동식당을 추천해요\.$/u,
    );
  });
});

describe('the words over a study answer’s list', () => {
  it('never say a study place alone fits the time when the others were left out as open only to others (P05 ticket 97)', () => {
    const [first] = STUDY_PLAN_ANSWER.plans;
    const dropped = [{ place: first?.place ?? null, reason: '화학생물공학부 학생만 쓸 수 있어요' }];
    const kept = { ...STUDY_PLAN_ANSWER, plans: first === undefined ? [] : [first], dropped };

    expect(answerWordsOf('', { answer: kept, source: STUDY_PLAN_ANSWER, plan: first ?? null })).not.toMatch(
      /시간이 맞는 곳은/u,
    );
  });
});
