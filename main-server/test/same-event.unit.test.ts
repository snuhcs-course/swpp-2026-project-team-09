/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  linkedPosts,
  matchAmong,
  normalisedTitle,
  refusalOf,
  type Refusal,
  startsDiffer,
} from '../src/global-events/same-event.js';

const AT_TWO = new Date('2027-03-10T14:00:00+09:00');
const AT_THREE = new Date('2027-03-10T15:00:00+09:00');
const THE_DAY = new Date('2027-03-10T00:00:00+09:00');
const THE_NEXT_DAY = new Date('2027-03-11T14:00:00+09:00');

describe('A normalised title', () => {
  it.each([
    ['[중앙도서관] IEEE Authorship Seminar', 'ieee authorship seminar'],
    ['IEEE   Authorship-Seminar!', 'ieeeauthorship seminar'],
    ['【공지】ＩＥＥＥ Authorship Seminar (대면)', 'IEEE <온라인> Authorship Seminar'],
  ])('reads %s and %s as one', (first, second) => {
    expect(normalisedTitle(first)).toBe(normalisedTitle(second));
  });

  it('keeps what is bracketed when nothing else is left, so that two such titles stay apart', () => {
    expect(normalisedTitle('[특강]')).not.toBe(normalisedTitle('[설명회]'));
  });

  it('keeps words apart', () => {
    expect(normalisedTitle('진로 특강')).not.toBe(normalisedTitle('창업 특강'));
  });
});

describe('The refusing rules', () => {
  it.each<[string, string, Refusal]>([
    ['특강 1차', '특강 2차', 'different_rounds'],
    ['특강 1회차', '특강 2차', 'different_rounds'],
    ['특강 대면', '특강 비대면', 'different_modes'],
    ['행사 헬퍼', '행사 디자이너', 'different_roles'],
    ['멘토 모집', '멘티 모집', 'different_roles'],
    ['4차 산업혁명 특강 1회차', '4차 산업혁명 특강 2회차', 'different_rounds'],
    ['「SHINE AI」4회차 특강', '「SHINE AI」5회차 특강', 'different_rounds'],
    ['세미나 (１차)', '세미나 (2차)', 'different_rounds'],
    ['[비 대면] 특강', '[대면] 특강', 'different_modes'],
  ])('tell %s from %s', (first, second, refusal) => {
    expect(refusalOf({ title: first, startsAt: AT_TWO }, { title: second, startsAt: AT_TWO })).toBe(refusal);
  });

  it.each([
    ['특강 1차', '특강'],
    ['특강 1차', '특강 1차'],
    ['특강 대면', '특강'],
    ['대면/비대면 특강', '비대면 특강'],
    ['3차원 프린팅', '2차 프린팅'],
    ['학생용 특강', '일반용 특강'],
    ['멘토링 안내', '멘티 모집'],
    ['세미나 (1·2차)', '세미나 (1차)'],
    ['4차 산업혁명 특강', '2차 특강'],
  ])('do not tell %s from %s', (first, second) => {
    expect(refusalOf({ title: first, startsAt: AT_TWO }, { title: second, startsAt: AT_TWO })).toBeNull();
  });

  it('refuse two times of one day', () => {
    expect(refusalOf({ title: '특강', startsAt: AT_TWO }, { title: '특강', startsAt: AT_THREE })).toBe(
      'different_times',
    );
  });

  it('keep a day alone against a time of that day, and the day after', () => {
    expect(refusalOf({ title: '특강', startsAt: AT_TWO }, { title: '특강', startsAt: THE_DAY })).toBeNull();
    expect(refusalOf({ title: '특강', startsAt: AT_TWO }, { title: '특강', startsAt: THE_NEXT_DAY })).toBeNull();
  });
});

function at(iso: string): Date {
  return new Date(`${iso}+09:00`);
}

describe('The round a title is composed with', () => {
  it.each([
    ['알렉산더테크닉 2026년 11-12월 (2회차)', '알렉산더테크닉 2026년 11-12월 (1회차)'],
    ['특강 · 박진호 교수 (3회차)', '특강 (1회차)'],
    ['특강 (2회차)', '특강 1회차'],
  ])('is not read by the refusing rules: %s against %s', (first, second) => {
    expect(refusalOf({ title: first, startsAt: AT_TWO }, { title: second, startsAt: AT_TWO })).toBeNull();
  });

  it('leaves two composed titles of one start equal for the title rule', () => {
    expect(
      matchAmong({ title: '정리 수업 (2회차)', startsAt: AT_TWO }, [
        { id: 'other post', title: '정리 수업 (1회차)', startsAt: AT_TWO },
      ]),
    ).toEqual({ kind: 'one', globalEventId: 'other post' });
  });
});

describe('The day a title names', () => {
  it.each<[string, string, string, string]>([
    [
      '2026년 건강주간 행사 <잔디 위 태극권> 프로그램 (11월 4일 수요일)',
      '2026-11-05T15:30:00',
      '2026년 건강주간 행사 <잔디 위 태극권> 프로그램 (11월 5일 목요일)',
      '2026-11-05T15:30:00',
    ],
    ['[2시간, 10/19] 선배와의 대화', '2026-10-19T19:00:00', '특강', '2026-10-20T19:00:00'],
    ['2026.10.28(수) SNU AI.MED Talks', '2026-10-29T17:00:00', 'SNU AI.MED Talks', '2026-10-29T17:00:00'],
  ])('refuses %s at %s against %s at %s', (title, start, other, otherStart) => {
    expect(refusalOf({ title, startsAt: at(start) }, { title: other, startsAt: at(otherStart) })).toBe(
      'different_days',
    );
  });

  it.each<[string, string, string, string]>([
    [
      '[2시간, 10/19] 선배와의 대화: 언론&방송 취업 활동 특강 OpenLnL',
      '2026-10-19T19:00:00',
      '[LnL 학생만 신청가능-특강] 10/19 기자는 어떻게 일할까',
      '2026-10-19T19:00:00',
    ],
    [
      '취업역량강화특강 참여자 모집(~11/1)',
      '2026-11-04T16:00:00',
      '2026학년도 취업역량강화특강',
      '2026-11-04T16:00:00',
    ],
    [
      '2026년 서울대학교 건강주간 행사 알림(11.4.~11.6.)',
      '2026-11-05T11:40:00',
      '건강주간 필라테스',
      '2026-11-05T11:40:00',
    ],
    ['특강 11/3 또는 11/4', '2026-11-04T10:00:00', '특강', '2026-11-04T10:00:00'],
    ['면접 전략 특강 11월 20일까지 신청', '2026-11-25T10:00:00', '면접 전략 특강', '2026-11-25T10:00:00'],
  ])('says nothing of %s at %s against %s at %s', (title, start, other, otherStart) => {
    expect(refusalOf({ title, startsAt: at(start) }, { title: other, startsAt: at(otherStart) })).toBeNull();
  });
});

describe('The match among candidates', () => {
  const session = { title: '[도서관] 특강', startsAt: AT_TWO };

  it('is the one with an equal normalised title and an equal start', () => {
    expect(
      matchAmong(session, [
        { id: 'other title', title: '설명회', startsAt: AT_TWO },
        { id: 'other start', title: '특강', startsAt: THE_NEXT_DAY },
        { id: 'same', title: '특강', startsAt: AT_TWO },
      ]),
    ).toEqual({ kind: 'one', globalEventId: 'same' });
  });

  it('leaves out one a rule refuses, whatever its title normalises to', () => {
    expect(
      matchAmong({ title: '특강 (대면)', startsAt: AT_TWO }, [
        { id: 'remote', title: '특강 (비대면)', startsAt: AT_TWO },
      ]),
    ).toEqual({ kind: 'none' });
  });

  it('says so when several match', () => {
    expect(
      matchAmong(session, [
        { id: 'a', title: '특강', startsAt: AT_TWO },
        { id: 'b', title: '(재공지) 특강', startsAt: AT_TWO },
      ]),
    ).toEqual({ kind: 'several', globalEventIds: ['a', 'b'] });
  });
});

describe('Two starts', () => {
  it('differ by their times, or by their days when one is a day alone', () => {
    expect(startsDiffer(AT_TWO, AT_THREE)).toBe(true);
    expect(startsDiffer(AT_TWO, AT_TWO)).toBe(false);
    expect(startsDiffer(AT_TWO, THE_DAY)).toBe(false);
    expect(startsDiffer(THE_NEXT_DAY, THE_DAY)).toBe(true);
  });
});

describe('The posts a text links', () => {
  it('are read by each Source address, with or without a scheme, each once', () => {
    expect(
      linkedPosts(
        [
          '신청: extra.snu.ac.kr/ptfol/pgm/view.do?dataSeq=PGM012002382',
          'http://extra.snu.ac.kr/ptfol/pgm/view.do?dataSeq=PGM012002382',
          'https://www.snu.ac.kr/snunow/events?md=v&bbsidx=178226',
        ].join('\n'),
      ),
    ).toEqual([
      { source: 'snu_events', key: '178226' },
      { source: 'extra_snu', key: 'PGM012002382' },
    ]);
  });

  it("do not take another site's link with the same parameter", () => {
    expect(linkedPosts('https://example.com/view?dataSeq=PGM1 https://example.com/?bbsidx=1')).toEqual([]);
  });
});
