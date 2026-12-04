/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { placeRefusal, plainRefusal, refusalOf, withDroppedRefusal } from '../src/assistant/refusals/refusals.js';

// A message that asks for two things, one answered on the map and one refused: the app draws no refusal beside an
// answer, and refuse tells the model to write nothing of it, so the refusal's words follow the reply's: the first line
// of a kind that declines in it, every line of a kind whose lines only make sense together, and none of a kind that
// declines nothing.

const MEAL = '301동식당을 추천해요.';

describe('A refusal the reply does not keep', () => {
  const homework = plainRefusal('general-work');

  it('adds the first line of a kind that declines in it after the words of the answer beside it', () => {
    expect(withDroppedRefusal(MEAL, homework, null)).toBe(`${MEAL} 과제는 도와 드릴 수 없어요.`);
    expect(withDroppedRefusal(MEAL, plainRefusal('off-campus'), null)).toBe(`${MEAL} 캠퍼스 안의 일만 도와 드려요.`);
  });

  it('is the whole text when the model wrote none', () => {
    expect(withDroppedRefusal('', homework, null)).toBe('과제는 도와 드릴 수 없어요.');
  });

  it('adds every line of a kind whose lines only make sense together', () => {
    expect(withDroppedRefusal(MEAL, placeRefusal('other-library', '법학도서관'), null)).toBe(
      `${MEAL} 앱이 예약하는 곳은 관정뿐이에요. 법학도서관은 그곳의 방식으로 예약해요.`,
    );
    const which = refusalOf('which-friend', { lines: ['민수가 두 명이에요.', '누구인가요?'], offers: [] });
    expect(withDroppedRefusal(MEAL, which, null)).toBe(`${MEAL} 민수가 두 명이에요. 누구인가요?`);
  });

  it('adds nothing of a kind that declines nothing', () => {
    expect(withDroppedRefusal(MEAL, plainRefusal('vague'), null)).toBe(MEAL);
    expect(withDroppedRefusal(MEAL, plainRefusal('not-understood'), null)).toBe(MEAL);
  });

  it('adds nothing when the refusal is kept, or when there is none', () => {
    expect(withDroppedRefusal('무엇을 해 볼까요?', homework, homework)).toBe('무엇을 해 볼까요?');
    expect(withDroppedRefusal(MEAL, null, null)).toBe(MEAL);
  });
});
