/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { plainRefusal, withDroppedRefusal } from '../src/assistant/refusals/refusals.js';

// A message that asks for two things, one answered on the map and one refused: the app draws no refusal beside an
// answer, and refuse tells the model to write nothing of it, so the refusal's first line follows the reply's words.

describe('A refusal the reply does not keep', () => {
  const homework = plainRefusal('general-work');

  it('adds its first line after the words of the answer beside it', () => {
    expect(withDroppedRefusal('301동식당을 추천해요.', homework, null)).toBe(
      '301동식당을 추천해요. 과제는 도와 드릴 수 없어요.',
    );
  });

  it('is the whole text when the model wrote none', () => {
    expect(withDroppedRefusal('', homework, null)).toBe('과제는 도와 드릴 수 없어요.');
  });

  it('adds nothing when the refusal is kept, or when there is none', () => {
    expect(withDroppedRefusal('무엇을 해 볼까요?', homework, homework)).toBe('무엇을 해 볼까요?');
    expect(withDroppedRefusal('301동식당을 추천해요.', null, null)).toBe('301동식당을 추천해요.');
  });
});
