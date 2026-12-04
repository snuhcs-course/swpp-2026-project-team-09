/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of an end a post writes only roughly ("오후 1시경 종료 예정", set C's c-048, c-091, c-096) against one it
// writes exactly, and against another start on the same day.

import { type AnsweredSession, type JudgedSession } from '../src/global-events/judgement-answer.js';
import { checkedSessions } from '../src/global-events/judgement-checks.js';
import { POST_SOURCES } from '../src/global-events/post-sources.js';

const PLACES = [{ id: 'p57', name: '행정대학원', number: '57', latitude: 37.46, longitude: 126.95 }];
const DAY = '일시: 2026년 12월 1일(화)';
const PLACE = '장소: 서울대학교 행정대학원 57동 203호(하이브리드 진행)';

function judged(time: string, changes: Partial<AnsweredSession> = {}): JudgedSession {
  const [result] = checkedSessions(
    {
      isEvent: true,
      sessions: [
        {
          start: '2026-12-01T11:50',
          end: '2026-12-01T13:00',
          place: '서울대학교 행정대학원 57동 203호(하이브리드 진행)',
          name: null,
          period: null,
          lines: { start: [DAY, time], end: [time], place: [PLACE], name: [], period: [] },
          ...changes,
        },
      ],
    },
    {
      post: { title: '「정책&지식」포럼', text: [DAY, time, PLACE].join('\n') },
      source: POST_SOURCES.snu_events,
      places: PLACES,
      now: new Date('2026-11-20T12:00:00+09:00'),
      readStarts: [],
    },
  );
  if (result === undefined) {
    throw new Error('No session');
  }
  return result;
}

function failing({ checks }: JudgedSession): string[] {
  return checks.filter(({ passed }) => !passed).map(({ name }) => name);
}

describe('checkedSessions: an end written only roughly', () => {
  const rough = '시간: 오전 11시 50분 발제 시작 / 오후 1시경 종료 예정';

  it('passes, its start kept and its end dropped', () => {
    const session = judged(rough);

    expect(failing(session)).toEqual([]);
    expect([session.start, session.end]).toEqual(['2026-12-01T11:50', null]);
  });

  it.each(['쯤', '무렵'])('passes with %s', (word) => {
    expect(failing(judged(rough.replace('1시경', `1시${word}`)))).toEqual([]);
  });
});

describe('checkedSessions: an end written exactly, or another start', () => {
  it('keeps an exact end', () => {
    expect(judged('시간: 오전 11시 50분 ~ 오후 1시').end).toBe('2026-12-01T13:00');
  });

  it('still fails timesConsistent when the day has another start', () => {
    const other = '시간: 오전 11시 50분 시작 / 오후 1시 시작(변경)';

    expect(failing(judged(other, { end: null }))).toContain('timesConsistent');
  });
});

// Set C's c-091 and c-096: the second revision of the prompt quoted only the time field, not the day line above it.
describe('checkedSessions: a time field quoted without the day line above it', () => {
  it('reads the day from that line, as timesConsistent does', () => {
    const time = '시간: 오전 11시 50분 ~ 오후 1시';
    const lines = { start: [time], end: [time], place: [PLACE], name: [], period: [] };

    expect(failing(judged(time, { lines }))).toEqual([]);
  });
});
