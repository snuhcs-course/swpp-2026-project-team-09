/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-05  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The check timesConsistent, on posts of a few lines written for these tests: each session quotes the first line, and the
// others are what the post writes besides.

import { type AnsweredSession, type JudgementCheck } from '../src/global-events/judgement-answer.js';
import { checkedSessions } from '../src/global-events/judgement-checks.js';
import { POST_SOURCES } from '../src/global-events/post-sources.js';
import { type PlaceDto } from '../src/places/dto/place.dto.js';

const PLACES: PlaceDto[] = [{ id: 'a', name: '제1공학관', number: '301', latitude: 37.45, longitude: 126.95 }];
const PLACE_LINE = '장소: 301동 117호';

function session(quoted: string, start: string, end: string | null): AnsweredSession {
  return {
    start,
    end,
    place: '301동 117호',
    name: null,
    period: null,
    lines: { start: [quoted], end: end === null ? [] : [quoted], place: [PLACE_LINE], name: [], period: [] },
  };
}

// The checks each session fails, on a post of `lines` and the place line.
function failing(lines: string[], sessions: AnsweredSession[]): JudgementCheck[][] {
  return checkedSessions(
    { announcesEvent: true, sessions },
    {
      post: { title: '공개 강연', text: [...lines, PLACE_LINE].join('\n') },
      source: POST_SOURCES.snu_events,
      places: PLACES,
      now: new Date('2026-11-01T12:00:00+09:00'),
      readStarts: [],
    },
  ).map(({ checks }) => checks.filter(({ passed }) => !passed).map(({ name }) => name));
}

function failingOne(lines: string[], start: string, end: string | null): JudgementCheck[] {
  return failing(lines, [session(lines[0] ?? '', start, end)])[0] ?? [];
}

describe('timesConsistent', () => {
  it('fails when another line gives the same day another start', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '본 강연은 11월 12일 18:00에 시작합니다.'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual(['timesConsistent']);
  });

  it('fails when another line gives the same day another end', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '11월 12일 15:00 ~ 18:30 진행'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual(['timesConsistent']);
  });

  it('passes a line with a start alone beside one with a start and an end, whose end the session has', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '11월 12일 15:00 개회'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });

  it('passes the start-only line quoted, with the end of the line that has one', () => {
    const lines = ['11월 12일 15:00 개회', '일시: 11월 12일(목) 15:00~17:00'];
    const answered = session(lines[0] ?? '', '2026-11-12T15:00', '2026-11-12T17:00');
    answered.lines = { ...answered.lines, end: [lines[1] ?? ''] };

    expect(failing(lines, [answered])[0]).toEqual([]);
  });

  it.each([
    ['오후 3시', '15:00'],
    ['오후 3시 반', '15:30'],
    ['3시', '15:00'],
  ])('passes %s against %s', (written, clock) => {
    const lines = [`일시: 11월 12일(목) ${clock}~17:00`, `11월 12일 ${written} 시작`];

    expect(failingOne(lines, `2026-11-12T${clock}`, '2026-11-12T17:00')).toEqual([]);
  });
});

describe('timesConsistent, on a line of several times for the day', () => {
  it.each(['※ 11월 12일 15:00 → 16:00으로 변경', '※ 11월 12일 16:00으로 변경 (기존 15:00)'])(
    "fails when a line lists the session's start among starts alone, %s",
    (notice) => {
      const lines = ['일시: 11월 12일(목) 15:00~17:00', notice];

      expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual(['timesConsistent']);
    },
  );

  it('fails on another time in a line that holds an application word after its day', () => {
    const lines = ['일시: 11월 12일(목) 19:00 시작', '11월 12일 14:00~16:00 (사전 예약제)'];

    expect(failingOne(lines, '2026-11-12T19:00', null)).toEqual(['timesConsistent']);
  });

  it('passes one of the sittings a line lists for the day', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '11월 12일(목) 10:00~12:00, 15:00~17:00 (같은 내용 2회)'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });

  it('passes a range written across its two days', () => {
    const lines = ['기간: 2026.11.12. 15:00 ~ 2026.11.12. 17:00'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });
});

describe('timesConsistent, on a day and its time written on two lines', () => {
  it.each([
    ['another start', '일정: 2026년 11월 12일 목요일', '진행 시간: 18:00 ~ 20:00'],
    ['another end', '날짜: 11월 12일(목)', '시간: 15:00-19:00'],
  ])('fails when a day line and the time line under it give %s', (_as, dayLine, timeLine) => {
    const lines = ['[1회차] 기간: 2026.11.12. 15:00 ~ 2026.11.12. 17:00 / 장소: 301동 117호', dayLine, timeLine];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual(['timesConsistent']);
  });

  it('passes a day line and the time line under it that agree', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '날짜: 11월 12일(목)', '시간: 오후 3시 ~ 5시'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });
});

describe('timesConsistent, on lines it does not compare', () => {
  it('does not read a break time under a day line', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '날짜: 11월 12일(목)', '휴식 시간: 16:00~16:10'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });

  it('does not read a running order under a day line', () => {
    const lines = [
      '일시: 11월 12일(목) 15:00~17:00',
      '11월 12일(목) · 1부',
      '15:00–16:00 기조 강연',
      '16:10–17:00 토론',
    ];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });

  it('does not read a time line under a line that writes a time too', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '15:30~16:00 질의응답'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });

  it('does not read a time line with no day', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '15:30~16:00 질의응답', '16:00 폐회'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });

  it('does not read a line for another day', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '예비 모임: 11월 10일 19:00'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });

  it('does not read an application period written over two lines', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '참가 신청 마감일: 11월 12일(목)', '마감 시각: 12:00'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });

  it('does not read an application period', () => {
    const lines = ['일시: 11월 12일(목) 15:00~17:00', '신청 마감: 11월 12일 12:00'];

    expect(failingOne(lines, '2026-11-12T15:00', '2026-11-12T17:00')).toEqual([]);
  });
});

describe('timesConsistent, on the worker’s session lines of extra.snu', () => {
  const lines = [
    '[1회차] 기간: 2026.11.12. 10:00 ~ 2026.11.12. 12:00 / 장소: 301동 117호',
    '[2회차] 기간: 2026.11.12. 14:00 ~ 2026.11.12. 16:00 / 장소: 301동 117호',
  ];

  it('compares a numbered line with its own session only', () => {
    const sessions = [
      session(lines[0] ?? '', '2026-11-12T10:00', '2026-11-12T12:00'),
      session(lines[1] ?? '', '2026-11-12T14:00', '2026-11-12T16:00'),
    ];

    expect(failing(lines, sessions)).toEqual([[], []]);
  });

  it('fails a session whose own numbered line gives another start than the line it quotes', () => {
    const post = [
      lines[0] ?? '',
      '[2회차] 기간: 2026.11.19. 14:30 ~ 2026.11.19. 16:00 / 장소: 301동 117호',
      '2회차: 11월 19일 14:00~16:00',
    ];
    const sessions = [
      session(post[0] ?? '', '2026-11-12T10:00', '2026-11-12T12:00'),
      session(post[2] ?? '', '2026-11-19T14:00', '2026-11-19T16:00'),
    ];

    expect(failing(post, sessions)).toEqual([[], ['timesConsistent']]);
  });

  it('takes the number of the line a quote with a zero-width space comes from', () => {
    const answered = session(lines[1] ?? '', '2026-11-12T14:00', '2026-11-12T16:00');
    answered.lines = { ...answered.lines, start: ['2026.11.12.\u200B 14:00'], end: ['2026.11.12. 16:00'] };

    expect(failing(lines, [answered])[0]).toEqual([]);
  });

  it('takes the number of the line a quote comes from', () => {
    const answered = session(lines[1] ?? '', '2026-11-12T14:00', '2026-11-12T16:00');
    answered.lines = { ...answered.lines, start: ['2026.11.12. 14:00'], end: ['2026.11.12. 16:00'] };

    expect(failing(lines, [answered])[0]).toEqual([]);
  });
});
