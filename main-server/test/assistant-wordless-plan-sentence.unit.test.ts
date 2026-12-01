/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { describe, expect, it } from 'vitest';
import type { AnswerReply, Plan } from '../src/assistant/dto/answer.dto.js';
import type { Presented } from '../src/assistant/feature.js';
import { FIXED_SENTENCE, wordlessText } from '../src/assistant/wordless-reply.js';

// Every answer starts with a sentence (P05 ticket 118): when no step of the model wrote any text over an events, a 파티,
// a new 파티 or a meet answer with Plans, the reply says one sentence made from its first Plan's own title and place,
// as a meal's and a study's do, not the fixed stand-in; with no Plan, the stand-in stays.

const USER = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const OTHER = '1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed';
const BAND = {
  range: { startAt: '2027-03-02T17:00:00+09:00', endAt: '2027-03-02T20:00:00+09:00' },
  now: '2027-03-02T09:00:00+09:00',
  lanes: [],
  startAt: '2027-03-02T18:00:00+09:00',
  endAt: '2027-03-02T19:00:00+09:00',
  text: '18:00–19:00',
};

function planOf(title: string, place: string): Plan {
  return {
    id: title,
    title,
    place: { placeId: OTHER, label: place, latitude: 0, longitude: 0 },
    startAt: '2027-03-02T18:00:00+09:00',
    endAt: '2027-03-02T19:00:00+09:00',
    togetherMinutes: 60,
    meeting: null,
    parts: [],
    subQuests: [],
    lines: [],
    basis: [],
    scene: { people: [], places: [], routes: [], flags: [] },
    band: BAND,
  };
}

function answerOf(input: AnswerReply['input'], plans: Plan[]): AnswerReply {
  return { input, chips: [], plans, dropped: [], noPlan: plans.length === 0 ? { reason: 'no-fit', lines: [] } : null };
}

function presented(answer: AnswerReply): Presented {
  return { mapButtons: [], cards: [], proposal: null, answer, lookup: null, refusal: null };
}

const EVENTS: AnswerReply['input'] = { kind: 'events', date: '2027-03-02', eventIds: null };
const QUESTS: AnswerReply['input'] = { kind: 'quests', globalEventId: null, questIds: [OTHER] };
const MEET: AnswerReply['input'] = {
  kind: 'meet',
  date: '2027-03-02',
  people: [
    { userId: USER, constraints: [] },
    { userId: OTHER, constraints: [] },
  ],
  window: { from: null, until: null },
  placeId: null,
};
const NEW_QUEST: AnswerReply['input'] = {
  kind: 'new-quest',
  date: '2027-03-02',
  globalEventId: null,
  title: '배드민턴',
  placeId: null,
  time: null,
  people: [{ userId: USER, constraints: [] }],
};

// Partitions: events, 파티, meet, new 파티 with a Plan; an events answer with none. Expected values: the first Plan's
// title, and its place for a new 파티.
describe('the sentence of a wordless reply', () => {
  it.each([
    ['events', EVENTS, planOf('채용박람회', '학생회관'), '채용박람회를 추천해요.'],
    ['파티', QUESTS, planOf('배드민턴 한 게임', '체육관'), '배드민턴 한 게임을 추천해요.'],
    ['meet', MEET, planOf('302동 앞에서 만나기', '302동 앞'), '302동 앞에서 만나기를 추천해요.'],
    ['new 파티', NEW_QUEST, planOf('배드민턴', '체육관'), '체육관에서 배드민턴 파티를 모집할 수 있어요.'],
  ])('names the first Plan of a %s answer', (_kind, input, plan, sentence) => {
    expect(wordlessText(presented(answerOf(input, [plan])))).toBe(sentence);
  });

  // PR 961's review: the particle as the app picks it, after a title's bracketed end, a Latin letter, or a digit.
  it.each([
    ['AI Summit', 'AI Summit을 추천해요.'],
    ['개발자 특강(온라인)', '개발자 특강(온라인)을 추천해요.'],
    ['채용박람회(온라인)', '채용박람회(온라인)를 추천해요.'],
    ['배드민턴 2', '배드민턴 2를 추천해요.'],
  ])('reads the particle of "%s" as the app does', (title, sentence) => {
    expect(wordlessText(presented(answerOf(EVENTS, [planOf(title, '학생회관')])))).toBe(sentence);
  });

  it('keeps the fixed sentence over an answer with no Plan', () => {
    expect(wordlessText(presented(answerOf(EVENTS, [])))).toBe(FIXED_SENTENCE);
  });
});
