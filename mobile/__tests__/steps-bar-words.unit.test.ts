/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReplyStep } from '@/api/assistant-types';
import { stepBarWords } from '@/features/assistant/steps-scene';
import { koreaDayWord } from '@/korea-time';

// The words of each step on the bar of several steps (P05 ticket 97): a word for what the User does, never a post
// title's last word, and the day of a step not on the bar's day.

const NOW = new Date('2026-11-30T10:00:00+09:00');

function step(kind: ReplyStep['kind'], title: string, startAt: string, endAt: string | null): ReplyStep {
  return {
    kind,
    title,
    place: null,
    from: null,
    startAt,
    endAt,
    status: 'shown',
    reason: null,
    shows: null,
  };
}

const TODAY = '';

describe('A step on the bar of several steps', () => {
  it('calls an event 행사 and a 파티 파티, whatever their titles end with', () => {
    const fair = step('events', '2026 채용박람회 개최 안내', '2026-11-30T13:00:00+09:00', '2026-11-30T17:00:00+09:00');
    const party = step('quests', '저녁 같이 먹을 사람', '2026-11-30T18:00:00+09:00', '2026-11-30T19:00:00+09:00');
    const made = step('new-quest', '보드게임 할 사람 구해요', '2026-11-30T20:00:00+09:00', null);

    expect(stepBarWords(fair, TODAY, NOW)).toBe('행사 13:00–17:00');
    expect(stepBarWords(party, TODAY, NOW)).toBe('파티 18:00–19:00');
    expect(stepBarWords(made, TODAY, NOW)).toBe('파티 20:00');
  });

  it('keeps a meal by its title and a seat as 공부', () => {
    const meal = step('meal', '302동식당에서 저녁', '2026-11-30T18:00:00+09:00', '2026-11-30T19:00:00+09:00');
    const seat = step('seat', '7층 제1열람실', '2026-11-30T19:30:00+09:00', '2026-11-30T21:30:00+09:00');

    expect(stepBarWords(meal, TODAY, NOW)).toBe('저녁 18:00–19:00');
    expect(stepBarWords(seat, TODAY, NOW)).toBe('공부 19:30–21:30');
  });

  it("says the day of a step that is not on the first step's day", () => {
    const tonight = step('seat', '7층 제1열람실', '2026-11-30T19:00:00+09:00', '2026-11-30T21:00:00+09:00');
    const lunch = step('meal', '302동식당에서 점심', '2026-12-01T12:00:00+09:00', '2026-12-01T13:00:00+09:00');
    const barDay = koreaDayWord(tonight.startAt ?? '', NOW);

    expect(stepBarWords(tonight, barDay, NOW)).toBe('공부 19:00–21:00');
    expect(stepBarWords(lunch, barDay, NOW)).toBe(`점심 ${koreaDayWord(lunch.startAt ?? '', NOW)} 12:00–13:00`);
    expect(stepBarWords(lunch, barDay, NOW)).toContain('내일');
  });
});
