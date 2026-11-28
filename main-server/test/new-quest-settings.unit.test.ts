/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { z } from 'zod';
import { type NewQuestInput } from '../src/assistant/dto/answer.dto.js';
import { onDay } from '../src/assistant/free-time/free-time.js';
import { newQuestAnswer, newQuestSettings } from '../src/assistant/recruiting/new-quest-answer.js';
import { fitNewQuest } from '../src/assistant/recruiting/new-quest-fit.js';
import { newQuestToolInput } from '../src/assistant/recruiting/new-quest-tools.js';
import { DATE, id, myDay, NOW, placeOf, readExample, travel } from './events-example.js';

// How many a new 파티 is posted for and who may join, as the User said them ("6명", "승인제로"), which the proposal
// card took and the new 파티 answer now takes: one rule for the answer's words, the model's words and the Quest made.
// Unsaid, as before: as many as the plan has, at least 4, and open.

beforeAll(() => readExample());

type Said = Pick<NewQuestInput, 'capacity' | 'joinPolicy'>;

// The job fair in 문화관 from 10:00 to 17:00, asked on Friday at 13:50, alone.
function firstLine(said: Said): string {
  const asker = { userId: 'me', name: '유상', me: true, items: myDay(), position: null };
  const event = { start: onDay(DATE, '10:00'), end: onDay(DATE, '17:00') };
  const input: NewQuestInput = {
    kind: 'new-quest',
    date: DATE,
    globalEventId: 'job-fair',
    title: null,
    placeId: null,
    time: null,
    people: [{ userId: 'me', constraints: [] }],
    ...said,
  };
  const placeId = id('문화관');
  const planning = fitNewQuest(
    {
      date: DATE,
      now: NOW,
      placeId,
      event,
      time: null,
      people: [{ userId: 'me', items: asker.items, locationPlaceId: null }],
      others: [],
    },
    travel,
  );
  const answer = newQuestAnswer({
    input,
    now: NOW,
    asker,
    people: [asker],
    others: [],
    planning,
    title: '채용박람회',
    placeId,
    placeWords: '문화관',
    placeOf,
    event,
  });
  return (answer.plans[0]?.lines[0] ?? []).map(({ text }) => text).join('');
}

describe('The first line of a new 파티', () => {
  it.each([
    [{}, '14:00 문화관 · 4명 공개 모집'],
    [{ capacity: 6 }, '14:00 문화관 · 6명 공개 모집'],
    [{ joinPolicy: 'approval' as const }, '14:00 문화관 · 4명 승인 모집'],
    [{ capacity: 2, joinPolicy: 'approval' as const }, '14:00 문화관 · 2명 승인 모집'],
  ])('said %j, reads "%s"', (said, line) => {
    expect(firstLine(said)).toBe(line);
  });
});

describe('The settings of a new 파티', () => {
  it.each([
    [{}, 1, { capacity: 4, joinPolicy: 'open' }],
    [{}, 6, { capacity: 6, joinPolicy: 'open' }],
    [{ capacity: 2 }, 3, { capacity: 3, joinPolicy: 'open' }],
    [{ capacity: 8, joinPolicy: 'approval' as const }, 2, { capacity: 8, joinPolicy: 'approval' }],
    // The plan's people win over a smaller number said; they are never more than 8, as a plan's input holds.
    [{ capacity: 2 }, 8, { capacity: 8, joinPolicy: 'open' }],
  ])('said %j with %i people, are %j', (said, people, expected) => {
    expect(newQuestSettings(said, people)).toEqual(expected);
  });
});

describe('A number of people said beyond what a 파티 holds ("10명")', () => {
  it('is refused by the tool’s input, whose description tells the model to give 8 and say so', () => {
    const input = newQuestToolInput;
    const asked = { date: DATE, title: '배드민턴', time: '18:00' };

    expect(input.safeParse({ ...asked, capacity: 10 }).success).toBe(false);
    expect(input.safeParse({ ...asked, capacity: 8 }).success).toBe(true);
    expect(JSON.stringify(z.toJSONSchema(input, { unrepresentable: 'any' }))).toContain('for more give 8 and say so');
  });
});
