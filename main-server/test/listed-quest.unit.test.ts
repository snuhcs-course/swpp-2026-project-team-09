/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { isListed } from '../src/quests/listed-quest.js';

// A Quest whose last step ended stays in GET /quests while its Party is on (P06 ticket 95): 19:00–20:00 with the
// Party still on at 20:30. One that ended today in Korea stays as well (P06 ticket 190).

interface Step {
  ended: boolean;
  cancelled: boolean;
  endsAt: string | null;
}

const step = (ended: boolean, endsAt: string | null = '2026-12-01T20:00:00+09:00', cancelled = false): Step => ({
  ended,
  cancelled,
  endsAt,
});

const quest = (...subQuests: Step[]): { classQuest: boolean; subQuests: Step[] } => ({ classQuest: false, subQuests });

// The next day in Korea, after the steps of 2026-12-01 ended.
const NEXT_DAY = new Date('2026-12-02T08:00:00+09:00');

describe('A Quest in GET /quests', () => {
  it('is listed while a step has not ended, Party or not', () => {
    expect(isListed(quest(step(true), step(false)), false, NEXT_DAY)).toBe(true);
  });

  it('past its last end, is listed while its Party is on, and not once the Party is off', () => {
    expect(isListed(quest(step(true)), true, NEXT_DAY)).toBe(true);
    expect(isListed(quest(step(true)), false, NEXT_DAY)).toBe(false);
  });
});

describe('A Quest that ended today in Korea', () => {
  it('is listed until the day in Korea changes', () => {
    const ended = quest(step(true, '2026-12-01T13:00:00+09:00'), step(true, '2026-12-01T20:00:00+09:00'));

    expect(isListed(ended, false, new Date('2026-12-01T23:59:00+09:00'))).toBe(true);
    expect(isListed(ended, false, new Date('2026-12-02T00:00:00+09:00'))).toBe(false);
  });

  it('goes by the Korean day, not the UTC one', () => {
    // 08:00 in Korea is 23:00 of the day before in UTC.
    const ended = quest(step(true, '2026-12-02T08:00:00+09:00'));

    expect(isListed(ended, false, new Date('2026-12-02T09:30:00+09:00'))).toBe(true);
  });

  it('goes by its last end, not by an earlier step that ended today', () => {
    const ended = quest(step(true, '2026-12-01T20:00:00+09:00'), step(true, '2026-12-02T01:00:00+09:00'));

    expect(isListed(ended, false, new Date('2026-12-02T09:00:00+09:00'))).toBe(true);
    expect(isListed(ended, false, new Date('2026-12-03T09:00:00+09:00'))).toBe(false);
  });

  it('is not listed when its steps were all cancelled today, or when it is a Class Quest', () => {
    const today = new Date('2026-12-01T21:00:00+09:00');

    expect(isListed(quest(step(true, '2026-12-01T20:00:00+09:00', true)), false, today)).toBe(false);
    expect(isListed(quest(step(true, null, true)), false, today)).toBe(false);
    expect(isListed({ ...quest(step(true)), classQuest: true }, false, today)).toBe(false);
  });
});
