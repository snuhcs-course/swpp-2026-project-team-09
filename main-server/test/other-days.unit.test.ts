/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of a post whose every session the rules read: its text names no other day, another day of the event
// (set C's c-075), or another day only as an application period.

import { waitsForAJudgement } from '../src/global-events/judgements.service.js';
import { namesOtherDays } from '../src/global-events/other-days.js';

const READ = [new Date('2026-12-02T10:00:00+09:00')];

describe('namesOtherDays', () => {
  it('is true when the text gives a day the rules did not read', () => {
    const text = ['- 전시 기간: 2026년 12월 2일(수) – 12월 3일(목)', '- 일시: 2026년 12월 2일(수) 오전 10시'].join(
      '\n',
    );

    expect(namesOtherDays(text, READ)).toBe(true);
  });

  it('is false when it gives only the day read', () => {
    expect(namesOtherDays('- 일시: 2026년 12월 2일(수) 오전 10시\n- 장소: 68동', READ)).toBe(false);
  });

  it('is false when the other day is an application period', () => {
    const text = ['- 일시: 2026년 12월 2일(수) 오전 10시', '- 신청 기간: 2026년 11월 20일(금)까지'].join('\n');

    expect(namesOtherDays(text, READ)).toBe(false);
  });

  it('is false when the rules read nothing', () => {
    expect(namesOtherDays('- 전시 기간: 12월 2일 – 12월 3일', [])).toBe(false);
  });
});

function post(description: string): Parameters<typeof waitsForAJudgement>[0] {
  const globalEvent = { startsAt: READ[0], description, state: 'published', version: 1 };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- only the fields the step reads
  return { sessions: [{ readByRules: true, heldFor: null, globalEvent }] } as unknown as Parameters<
    typeof waitsForAJudgement
  >[0];
}

describe('waitsForAJudgement, of a post whose every session the rules read', () => {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a Judgement not yet tried
  const untried = { outcome: null, attempts: 0 } as unknown as Parameters<typeof waitsForAJudgement>[1];

  it('waits for one when its text names another day', () => {
    expect(waitsForAJudgement(post('- 전시 기간: 2026년 12월 2일(수) – 12월 3일(목)'), untried)).toBe(true);
  });

  it('does not when it names only the day read', () => {
    expect(waitsForAJudgement(post('- 일시: 2026년 12월 2일(수) 오전 10시'), untried)).toBe(false);
  });
});
