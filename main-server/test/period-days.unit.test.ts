/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of a session a Judgement reads over several days: held on some weekdays or every day, with days left out,
// with hours or none, with hours past midnight, failing a check, and with a day the rules already read.

import { type AnsweredSession, type JudgedSession } from '../src/global-events/judgement-answer.js';
import { checkedSessions } from '../src/global-events/judgement-checks.js';
import { POST_SOURCES } from '../src/global-events/post-sources.js';

const PLACES = [{ id: 'b', name: '제1공학관', number: '301', latitude: 37.45, longitude: 126.95 }];
const PLACE_LINE = '- 장소: 301동 117호';

// Set C's c-113: a class on Thursdays from 10/8 to 11/19.
const SPAN = '기간: 2026.10.08 ~ 2026.11.19';
const WEEKLY = '매주 목요일 19:00~22:00';

function judged(postLines: string[], session: Partial<AnsweredSession>, readStarts: Date[] = []): JudgedSession[] {
  return checkedSessions(
    {
      isEvent: true,
      sessions: [
        {
          start: '2026-10-08',
          end: '2026-11-19',
          place: '301동 117호',
          name: null,
          period: { weekdays: ['목'], hours: { start: '19:00', end: '22:00' }, except: [] },
          lines: { start: [SPAN], end: [SPAN], place: [PLACE_LINE], name: [], period: [WEEKLY] },
          ...session,
        },
      ],
    },
    {
      post: { title: '스토리텔링 동화책 프로젝트', text: [...postLines, PLACE_LINE].join('\n') },
      source: POST_SOURCES.extra_snu,
      places: PLACES,
      now: new Date('2026-10-01T12:00:00+09:00'),
      readStarts,
    },
  );
}

describe('checkedSessions: a passing session over a period', () => {
  it('becomes one sitting a day it is held, at its hours, each within one day', () => {
    const days = judged([SPAN, WEEKLY], {});

    expect(days.map(({ start, end, overPeriod, passed }) => [start, end, overPeriod, passed])).toEqual(
      ['10-08', '10-15', '10-22', '10-29', '11-05', '11-12', '11-19'].map((day) => [
        `2026-${day}T19:00`,
        `2026-${day}T22:00`,
        false,
        true,
      ]),
    );
  });

  it('leaves out the days its lines leave out', () => {
    const closed = '10월 29일은 휴강합니다.';
    const lines = { start: [SPAN], end: [SPAN], place: [PLACE_LINE], name: [], period: [WEEKLY, closed] };
    const period = { weekdays: ['목' as const], hours: { start: '19:00', end: '22:00' }, except: ['2026-10-29'] };

    const days = judged([SPAN, WEEKLY, closed], { lines, period });

    expect(days.map(({ start }) => start?.slice(5, 10))).toEqual([
      '10-08',
      '10-15',
      '10-22',
      '11-05',
      '11-12',
      '11-19',
    ]);
  });

  it('holds every day of its span when it names no weekday', () => {
    const span = '전시 기간: 2026.11.05 ~ 2026.11.07';
    const hours = '관람 시간: 10:00~18:00';
    const lines = { start: [span], end: [span], place: [PLACE_LINE], name: [], period: [hours] };
    const period = { weekdays: null, hours: { start: '10:00', end: '18:00' }, except: [] };

    const days = judged([span, hours], { start: '2026-11-05', end: '2026-11-07', lines, period });

    expect(days.map(({ start }) => start)).toEqual(['2026-11-05T10:00', '2026-11-06T10:00', '2026-11-07T10:00']);
  });

  it('keeps a day the rules already read from being a new session', () => {
    const days = judged([SPAN, WEEKLY], {}, [new Date('2026-10-15T19:00:00+09:00')]);

    expect(days.filter(({ passed }) => !passed).map(({ start }) => start)).toEqual(['2026-10-15T19:00']);
  });
});

describe('checkedSessions: a period whose hours run past midnight', () => {
  it('ends each day on the next, across a month too', () => {
    const span = '주점 기간: 2026.11.29 ~ 2026.12.01';
    const hours = '운영 시간: 18:00~02:00';
    const lines = { start: [span], end: [span], place: [PLACE_LINE], name: [], period: [hours] };
    const period = { weekdays: null, hours: { start: '18:00', end: '02:00' }, except: [] };

    const days = judged([span, hours], { start: '2026-11-29', end: '2026-12-01', lines, period });

    expect(days.map(({ start, end }) => [start, end])).toEqual([
      ['2026-11-29T18:00', '2026-11-30T02:00'],
      ['2026-11-30T18:00', '2026-12-01T02:00'],
      ['2026-12-01T18:00', '2026-12-02T02:00'],
    ]);
  });
});

describe('checkedSessions: a session over a period that is not split', () => {
  it('stays one session, a Draft, when it has no hours: its days would have no time of day', () => {
    const lines = { start: [SPAN], end: [SPAN], place: [PLACE_LINE], name: [], period: [] };
    const period = { weekdays: null, hours: { start: null, end: null }, except: [] };

    const sessions = judged([SPAN], { lines, period });

    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.checks.filter(({ passed }) => !passed).map(({ name }) => name)).toEqual(['hasTimeOfDay']);
  });
});
