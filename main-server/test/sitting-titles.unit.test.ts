/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: one sitting or several; names none, shared, equal to the title, or different; starts in order, out of
// order, or missing.

import { sittingTitles } from '../src/global-events/sitting-titles.js';

const TITLE = '영어 스피치';

function at(day: number, hour = 10): Date {
  return new Date(Date.UTC(2026, 10, day, hour - 9));
}

describe('sittingTitles, of one sitting', () => {
  it.each([null, '1부 강연'])("is the post's title, with the name %s", (name) => {
    expect(sittingTitles(TITLE, [{ name, start: at(5) }])).toEqual([TITLE]);
  });
});

describe('sittingTitles, of several sittings without names', () => {
  it('counts them "(n회차)" by start order, not by the order given', () => {
    const sittings = [
      { name: null, start: at(12) },
      { name: null, start: at(5) },
    ];

    expect(sittingTitles(TITLE, sittings)).toEqual([`${TITLE} (2회차)`, `${TITLE} (1회차)`]);
  });

  it('puts a sitting with no start last', () => {
    const sittings = [
      { name: null, start: null },
      { name: null, start: at(5) },
    ];

    expect(sittingTitles(TITLE, sittings)).toEqual([`${TITLE} (2회차)`, `${TITLE} (1회차)`]);
  });

  it.each([
    ['every sitting shares one name', '오늘 배워 내일 바로 활용하는 영어 스피치'],
    ["the name is the post's title", TITLE],
  ])('counts them when %s', (_case, name) => {
    const sittings = [
      { name, start: at(5) },
      { name, start: at(6) },
    ];

    expect(sittingTitles(TITLE, sittings)).toEqual([`${TITLE} (1회차)`, `${TITLE} (2회차)`]);
  });
});

describe('sittingTitles, of several sittings with names that differ', () => {
  it('gives each "title · name"', () => {
    const sittings = [
      { name: '1부: 발성', start: at(5) },
      { name: '2부: 발표', start: at(6) },
    ];

    expect(sittingTitles(TITLE, sittings)).toEqual([`${TITLE} · 1부: 발성`, `${TITLE} · 2부: 발표`]);
  });

  it('counts the sittings without a name among themselves, by start order', () => {
    const sittings = [
      { name: null, start: at(7) },
      { name: '특강', start: at(5) },
      { name: null, start: at(6) },
    ];

    expect(sittingTitles(TITLE, sittings)).toEqual([`${TITLE} (2회차)`, `${TITLE} · 특강`, `${TITLE} (1회차)`]);
  });
});

// A period is published one event per day it is held (P05-129), so its days are sittings that share its name.
describe('sittingTitles, of the days of a period among other sittings', () => {
  it('counts the days of a named period "(n회차)" within its name, by start order', () => {
    const sittings = [
      { name: '토크콘서트', start: at(3) },
      { name: '부스행사', start: at(5) },
      { name: '부스행사', start: at(4) },
    ];

    expect(sittingTitles(TITLE, sittings)).toEqual([
      `${TITLE} · 토크콘서트`,
      `${TITLE} · 부스행사 (2회차)`,
      `${TITLE} · 부스행사 (1회차)`,
    ]);
  });

  it('counts the days of an unnamed period among the unnamed sittings, open days only', () => {
    const days = [at(13), at(15), at(16)].map((start) => ({ name: null, start }));

    expect(sittingTitles(TITLE, days)).toEqual([`${TITLE} (1회차)`, `${TITLE} (2회차)`, `${TITLE} (3회차)`]);
  });
});
