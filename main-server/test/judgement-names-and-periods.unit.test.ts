/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of a Judgement's name (none, quoted, not quoted, the post's title) and of its period (none; weekdays named,
// in a range, left out, not written; hours written or not; days left out written or not).

import { type AnsweredSession, type JudgedSession } from '../src/global-events/judgement-answer.js';
import { checkedSessions } from '../src/global-events/judgement-checks.js';
import { writtenWeekdays } from '../src/global-events/names-and-periods.js';
import { POST_SOURCES } from '../src/global-events/post-sources.js';

const PLACES = [{ id: 'b', name: '제1공학관', number: '301', latitude: 37.45, longitude: 126.95 }];
const PLACE_LINE = '- 장소: 301동 117호';
const TITLE = '장애인식개선주간';

function judged(postLines: string[], session: Partial<AnsweredSession>): JudgedSession {
  const [result] = checkedSessions(
    {
      announcesEvent: true,
      sessions: [
        {
          start: '2026-11-03T11:00',
          end: null,
          place: '301동 117호',
          name: null,
          period: null,
          lines: { start: [postLines[0] ?? ''], end: [], place: [PLACE_LINE], name: [], period: [] },
          ...session,
        },
      ],
    },
    {
      post: { title: TITLE, text: [...postLines, PLACE_LINE].join('\n') },
      source: POST_SOURCES.snu_events,
      places: PLACES,
      now: new Date('2026-10-20T12:00:00+09:00'),
      readStarts: [],
    },
  );
  if (result === undefined) {
    throw new Error('No session');
  }
  return result;
}

function failing(result: JudgedSession): string[] {
  return result.checks.filter(({ passed }) => !passed).map(({ name }) => name);
}

describe("checkedSessions: a session's name", () => {
  const line = '1. 토크콘서트 11/3(화) 11:00';

  it('passes when it is in its quoted line', () => {
    const lines = { start: [line], end: [], place: [PLACE_LINE], name: [line], period: [] };

    expect(failing(judged([line], { name: '토크콘서트', lines }))).toEqual([]);
  });

  it('fails nameInLines when its line does not write it', () => {
    const lines = { start: [line], end: [], place: [PLACE_LINE], name: [line], period: [] };

    expect(failing(judged([line], { name: '농문화특강', lines }))).toEqual(['nameInLines']);
  });

  it("fails nameInLines when it is the post's title", () => {
    const lines = { start: [line], end: [], place: [PLACE_LINE], name: [TITLE], period: [] };

    expect(failing(judged([line, TITLE], { name: TITLE, lines }))).toEqual(['nameInLines']);
  });

  it.each(['[1회차]', '1회차'])('fails nameInLines when it is only a round, %s', (name) => {
    const row = `${name} 기간: 2026.11.03. 11:00 ~ 2026.11.03. 12:00`;
    const lines = { start: [row], end: [], place: [PLACE_LINE], name: [row], period: [] };

    expect(failing(judged([row], { name, lines }))).toEqual(['nameInLines']);
  });

  it('fails linesInPost and nameInLines when no line is quoted for it', () => {
    expect(failing(judged([line], { name: '토크콘서트' }))).toEqual(['linesInPost', 'nameInLines']);
  });
});

describe('checkedSessions: a period with its weekdays and hours', () => {
  const span = '기간: 2026.10.08 ~ 2026.11.26';
  const weekly = '매주 목요일 19:00~22:00';
  const lines = { start: [span], end: [span], place: [PLACE_LINE], name: [], period: [weekly] };
  const thursdays = { weekdays: ['목' as const], hours: { start: '19:00', end: '22:00' }, except: [] };
  const period = { start: '2026-10-08', end: '2026-11-26', lines };

  it('passes when its lines write each weekday and hour, and is stored as over a period', () => {
    const result = judged([span, weekly], { ...period, period: thursdays });

    expect(failing(result)).toEqual([]);
    expect(result.overPeriod).toBe(true);
  });

  it.each([
    ['a weekday', { ...thursdays, weekdays: ['금' as const] }],
    ['an hour', { ...thursdays, hours: { start: '18:00', end: '22:00' } }],
    ['a day left out', { ...thursdays, except: ['2026-10-29'] }],
  ])('fails periodInLines with %s its lines do not write', (_case, changed) => {
    expect(failing(judged([span, weekly], { ...period, period: changed }))).toEqual(['periodInLines']);
  });

  it('fails periodInLines held every day when a line leaves a weekday out', () => {
    const closed = '월요일 휴관';
    const quoted = { ...lines, period: [closed] };
    const everyDay = { weekdays: null, hours: { start: null, end: null }, except: [] };

    expect(failing(judged([span, closed], { ...period, lines: quoted, period: everyDay }))).toEqual(['periodInLines']);
  });
});

describe('writtenWeekdays', () => {
  it.each([
    ['매주 목요일 19:00~22:00', ['목']],
    ['화~일 10:00~18:00', ['화', '수', '목', '금', '토', '일']],
    ['10:00~18:00 (월요일 휴관)', ['화', '수', '목', '금', '토', '일']],
    ['매주 월·수 18:00', ['월', '수']],
    ['평일 09:00~18:00', ['월', '화', '수', '목', '금']],
    ['2026. 11. 5.(목) 14:00', ['목']],
  ])('%s → %j', (line, open) => {
    expect([...writtenWeekdays(line).open].toSorted()).toEqual(open.toSorted());
  });

  it.each(['10월 13일 ~ 11월 22일', '2026.09.16. 00:00 ~ 2026.10.28. 00:00', '11월 5일 ~ 11월 30일 (11월 20일 휴관)'])(
    '%s → none',
    (line) => {
      expect(writtenWeekdays(line).open.size).toBe(0);
    },
  );
});
