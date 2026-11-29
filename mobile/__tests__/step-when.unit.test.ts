/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { stepWhen } from '@/korea-time';

// The user's decision of 2026-11-30 (A04 ticket 24): a step with a start always has an end on the same day, and every
// wide place that shows a step's or a Quest's time says it with one formatter, "오늘 15:00–16:00", "12/3(목) 15:00–16:00".
// A step with no end, old data or an event's, shows its start alone, with no "–" and no "부터"; one with no start says
// 시간 미정. An end that breaks the rule, on a later day or not after the start, shows the start alone too.
// Partitions: no start; today, tomorrow and another day with an end; no end; an end on the next day; an end at the start.

const NOW = new Date('2026-11-30T12:00:00+09:00');

describe("a step's time", () => {
  it('is 시간 미정 with no start', () => {
    expect(stepWhen(null, null, NOW)).toBe('시간 미정');
    expect(stepWhen(null, '2026-11-30T16:00:00+09:00', NOW)).toBe('시간 미정');
  });

  it('is its day and its start to its end', () => {
    expect(stepWhen('2026-11-30T15:00:00+09:00', '2026-11-30T16:00:00+09:00', NOW)).toBe('오늘 15:00–16:00');
    expect(stepWhen('2026-12-01T09:30:00+09:00', '2026-12-01T10:30:00+09:00', NOW)).toBe('내일 09:30–10:30');
    expect(stepWhen('2026-12-03T15:00:00+09:00', '2026-12-03T16:00:00+09:00', NOW)).toBe('12/3(목) 15:00–16:00');
  });

  it('is its start alone with no end, or with an end that breaks the rule', () => {
    expect(stepWhen('2026-11-30T15:00:00+09:00', null, NOW)).toBe('오늘 15:00');
    expect(stepWhen('2026-11-30T23:00:00+09:00', '2026-12-01T01:00:00+09:00', NOW)).toBe('오늘 23:00');
    expect(stepWhen('2026-11-30T15:00:00+09:00', '2026-11-30T15:00:00+09:00', NOW)).toBe('오늘 15:00');
  });
});
