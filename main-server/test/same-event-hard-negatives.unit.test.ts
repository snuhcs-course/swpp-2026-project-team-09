/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { refusalOf, type Refusal } from '../src/global-events/same-event.js';
import { candidateWindow } from '../src/global-events/same-event-candidates.js';

// Pairs of different events that set B lacks or has too few of, kept apart before the AI is asked: by the refusing rules,
// or because the other is no candidate at all (P05-144, P05-146). What reaches the AI is its to tell apart (ADR 0014).

function at(iso: string): Date {
  return new Date(`${iso}+09:00`);
}

describe('Different events the refusing rules keep apart', () => {
  it.each<[string, string, string, string, Refusal]>([
    [
      '2026년 건강주간 <잔디 위 태극권>',
      '2026-11-04T10:40',
      '2026년 건강주간 <잔디 위 건강댄스>',
      '2026-11-04T13:30',
      'different_times',
    ],
    ['잔디광장 버스킹 1부', '2026-05-20T12:00', '잔디광장 버스킹 2부', '2026-05-20T18:00', 'different_times'],
    ['906동 세미나실 특강', '2026-10-19T19:00', '906동 세미나실 특강', '2026-10-19T16:00', 'different_times'],
    ['면접 특강 오전반', '2026-11-20T10:00', '면접 특강 오후반', '2026-11-20T14:00', 'different_times'],
    ['태극권 (11월 4일 수요일)', '2026-11-05T15:30', '태극권 (11월 5일 목요일)', '2026-11-05T15:30', 'different_days'],
    ['[2시간, 10/19] 정리 수업', '2026-10-20T19:00', '정리 수업', '2026-10-20T19:00', 'different_days'],
    ['2026.10.28(수) AI.MED Talks 20th', '2026-10-29T17:00', 'AI.MED Talks', '2026-10-29T17:00', 'different_days'],
    ['「SHINE AI」 5회차 특강', '2026-10-23T10:30', '「SHINE AI」 6회차 특강', '2026-10-23T10:30', 'different_rounds'],
    ['글쓰기 클리닉 1차', '2026-09-10T14:00', '글쓰기 클리닉 2차', '2026-09-10T14:00', 'different_rounds'],
    ['진로 상담 1·2회차', '2026-09-10T14:00', '진로 상담 3회차', '2026-09-10T14:00', 'different_rounds'],
    ['생명의 지도 (대면 강의)', '2026-11-13T10:30', '생명의 지도 (비대면 강의)', '2026-11-13T10:30', 'different_modes'],
    ['[비대면] 알렉산더테크닉', '2026-11-12T11:00', '[대면] 알렉산더테크닉', '2026-11-12T11:00', 'different_modes'],
    ['축제 헬퍼 모집', '2026-05-20T12:00', '축제 디자이너 모집', '2026-05-20T12:00', 'different_roles'],
    ['멘토 오리엔테이션', '2026-03-05T18:00', '멘티 오리엔테이션', '2026-03-05T18:00', 'different_roles'],
    ['튜터 워크숍', '2026-03-05T18:00', '튜티 워크숍', '2026-03-05T18:00', 'different_roles'],
  ])('refuse %s at %s against %s at %s', (title, start, other, otherStart, refusal) => {
    expect(refusalOf({ title, startsAt: at(start) }, { title: other, startsAt: at(otherStart) })).toBe(refusal);
  });
});

function inside(start: Date, end: Date | null, other: Date): boolean {
  const { gte, lte } = candidateWindow(start, end);
  return other >= gte && other <= lte;
}

describe('The window of candidates', () => {
  it.each<[string, string, string | null, string]>([
    ['the same talk title a semester apart', '2026-03-16T19:00', null, '2026-09-14T19:00'],
    ["a weekly series' next round", '2026-10-23T10:30', '2026-10-23T11:45', '2026-10-30T10:30'],
    ['the next week of a programme read over six days', '2026-11-02T00:00', '2026-11-07T23:59', '2026-11-10T10:00'],
    [
      'a period that runs past a week, after its first week',
      '2026-09-01T00:00',
      '2026-12-20T23:59',
      '2026-09-20T10:00',
    ],
  ])('leaves out %s', (_, start, end, other) => {
    expect(inside(at(start), end === null ? null : at(end), at(other))).toBe(false);
  });

  it.each<[string, string, string | null, string]>([
    ['the same day', '2026-11-04T10:40', null, '2026-11-04T13:30'],
    ['within a day either side', '2026-11-04T10:40', null, '2026-11-03T12:00'],
    [
      "a period's last day, past a day from its start (set B, b-100)",
      '2026-11-04T00:00',
      '2026-11-05T23:59',
      '2026-11-05T11:40',
    ],
  ])('takes in %s', (_, start, end, other) => {
    expect(inside(at(start), end === null ? null : at(end), at(other))).toBe(true);
  });
});
