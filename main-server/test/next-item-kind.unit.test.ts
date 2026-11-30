/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type AnswerReply } from '../src/assistant/dto/answer.dto.js';
import { type DayItem } from '../src/assistant/free-time/free-time.js';
import { itemKind } from '../src/assistant/free-time/item-words.js';
import { type GatheringPlace } from '../src/assistant/gathering/gathering.js';
import { orderWords } from '../src/assistant/gathering/plan-order.js';
import { wordlessMealSentence } from '../src/assistant/gathering/plan-reply.js';
import { answerOf, ME, person } from './meal-answers.js';
import { at, classAt, id, readWorld } from './worked-example.js';

// What bounds a meal is named by its kind (P05 ticket 95). Reported on 2026-11-30: "배고파", and the reply read
// "13:00 140동 수업까지 가장 덜 걷는 동원관식당을 추천해요" while the 13:00 item was a 파티, a Quest the User holds. The
// order the model is told named it "13:00 140동" with no kind, and the rules' example is a Class's ("15:30 302동
// 수업까지"). Partitions: the next item a Class and a Quest; the order told and the sentence written without the model.

beforeAll(() => readWorld());

const lunches = (): GatheringPlace[] => [
  { key: '301동식당', placeId: id('제1공학관'), window: { start: at('11:30'), end: at('13:30') } },
  { key: '학생회관식당', placeId: id('학생회관'), window: { start: at('11:00'), end: at('14:30') } },
];

const questAt = (start: string, end: string, placeName: string): DayItem => ({
  ...classAt(start, end, placeName),
  name: '세미나 같이 가요',
  isClass: false,
});

// The asker alone with no position at 11:30, their next item at 15:30 in 302동.
const fromHome = (next: DayItem): AnswerReply =>
  answerOf([person(ME, '유상', [classAt('09:30', '10:45', '제1공학관'), next])], {
    now: at('11:30'),
    candidates: lunches(),
  });

const questNext = (): AnswerReply => fromHome(questAt('15:30', '17:00', '제2공학관'));

describe('The next item a Quest', () => {
  it('is told to the model as 일정, never 수업', () => {
    const { order } = orderWords(questNext().plans);

    expect(order).toContain("the User's next item, 15:30 302동 일정 (a Quest: never call it 수업)");
  });

  it('is written 일정 in the sentence made without the model', () => {
    expect(wordlessMealSentence(questNext())).toContain('15:30 302동 일정까지');
  });
});

describe('The next item a Class', () => {
  it('is told to the model as 수업', () => {
    const { order } = orderWords(fromHome(classAt('15:30', '16:45', '제2공학관')).plans);

    expect(order).toContain("the User's next item, 15:30 302동 수업.");
  });
});

describe('itemKind', () => {
  it('names a Class 수업 and every other item 일정', () => {
    expect(itemKind({ isClass: true })).toBe('수업');
    expect(itemKind({ isClass: false })).toBe('일정');
  });
});

// The user's check, 2026-11-30 (picture 196): his own 공개 파티 at 13:00 read "13:00 140동" on the map and "13:00 140동
// 일정까지" in the sentence. A Quest with others is named 파티 on both (P01 ticket 52).
const party = (): AnswerReply => fromHome({ ...questAt('15:30', '17:00', '제2공학관'), withOthers: true });

describe('The next item a 파티', () => {
  it('is marked on the map by its time and kind', () => {
    const [first] = party().plans;

    expect(first?.scene.places.find(({ role }) => role === 'next')?.tag).toBe('15:30 파티 · 302동');
  });

  it('is told to the model and written as 파티', () => {
    expect(orderWords(party().plans).order).toContain("the User's next item, 15:30 302동 파티 (a Quest");
    expect(wordlessMealSentence(party())).toContain('15:30 302동 파티까지');
  });
});
