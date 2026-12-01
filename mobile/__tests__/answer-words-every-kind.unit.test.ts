/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerReply } from '@/api/assistant-types';
import { EVENTS_ANSWER } from '@/api/mock/data/events-answer';
import { MEET_ANSWER } from '@/api/mock/data/meet-answer';
import { NEW_QUEST_ANSWER } from '@/api/mock/data/new-quest-answer';
import { QUESTS_ANSWER } from '@/api/mock/data/quests-answer';
import { answerWordsOf } from '@/screens/main/answer/meal-words';

// Every answer starts with a sentence (P05 ticket 118): the model's words, else a line the app writes from the reply's
// own facts, the Plan on screen's name, never an invented fact. The main server's stand-in "아래에서 확인해 보세요." is
// no words of the model's.

function shownOf(answer: AnswerReply): {
  answer: AnswerReply;
  source: AnswerReply;
  plan: AnswerReply['plans'][number];
} {
  const plan = answer.plans[0];
  if (plan === undefined) {
    throw new Error('The stored answer has a Plan');
  }
  return { answer, source: answer, plan };
}

// Partitions: the model's words; none; the stand-in. Kinds: events, 파티, meet, new 파티. Expected values: the stored
// answers' first Plans.
describe('the sentence over an answer', () => {
  it.each([
    ['events', EVENTS_ANSWER],
    ['파티', QUESTS_ANSWER],
    ['meet', MEET_ANSWER],
    ['new 파티', NEW_QUEST_ANSWER],
  ])("is the model's words over an %s answer", (_kind, answer) => {
    expect(answerWordsOf('오늘은 이게 좋아요.', shownOf(answer))).toBe('오늘은 이게 좋아요.');
  });

  it.each([
    ['events', EVENTS_ANSWER, '채용박람회를 추천해요.'],
    ['파티', QUESTS_ANSWER, '배드민턴 한 게임을 추천해요.'],
    ['meet', MEET_ANSWER, '302동 앞에서 만나기를 추천해요.'],
    ['new 파티', NEW_QUEST_ANSWER, '체육관에서 배드민턴 파티를 모집할 수 있어요.'],
  ])('names the Plan of an %s answer without words, or with the stand-in', (_kind, answer, line) => {
    expect(answerWordsOf('', shownOf(answer))).toMatch(new RegExp(`${line}$`, 'u'));
    expect(answerWordsOf('아래에서 확인해 보세요.', shownOf(answer))).toMatch(new RegExp(`${line}$`, 'u'));
  });
});

// PR 961's review: the particle as the main server picks it, after a title's bracketed end, a Latin letter, or a digit.
describe('the particle after a title', () => {
  it.each([
    ['AI Summit', 'AI Summit을 추천해요.'],
    ['개발자 특강(온라인)', '개발자 특강(온라인)을 추천해요.'],
    ['채용박람회(온라인)', '채용박람회(온라인)를 추천해요.'],
    ['배드민턴 2', '배드민턴 2를 추천해요.'],
  ])('reads "%s" as the server does', (title, line) => {
    const { answer } = shownOf(EVENTS_ANSWER);
    const plans = answer.plans.map((plan, index) => (index === 0 ? { ...plan, title } : plan));
    const titled = { ...answer, plans };
    expect(answerWordsOf('', shownOf(titled))).toMatch(new RegExp(`${line.replaceAll(/[()]/gu, '\\$&')}$`, 'u'));
  });
});
