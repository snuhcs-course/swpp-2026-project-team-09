/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { describe, expect, it } from 'vitest';
import { type AnswerReply } from '../src/assistant/dto/answer.dto.js';
import { wordlessStudySentence } from '../src/assistant/lookup/study-plan-words.js';
import { STUDY_ANSWER } from './fixtures/study-answer.js';

// The study answer's one sentence, which the model is given as `why` and the app says when the model writes none.

// Every walk is unknown, so no place is the nearest.
const unplaced = (answer: AnswerReply): AnswerReply => ({
  ...answer,
  plans: answer.plans.map((plan) => ({
    ...plan,
    parts: plan.parts.map((part) => ({ ...part, walkMinutes: null })),
  })),
});

describe('A study answer whose start is not known (P05 ticket 96)', () => {
  it('never calls the first place the nearest', () => {
    const unknown: AnswerReply = { ...STUDY_ANSWER, plans: STUDY_ANSWER.plans.slice(3) };

    expect(wordlessStudySentence(unplaced(STUDY_ANSWER))).toBe(
      '어디서 출발하는지 몰라서 열려 있는 곳 중 공대 신양학술정보관을 추천해요.',
    );
    expect(wordlessStudySentence(unplaced(unknown))).toBe('여는 시간은 모르지만 인문대 신양학술정보관을 추천해요.');
  });
});
