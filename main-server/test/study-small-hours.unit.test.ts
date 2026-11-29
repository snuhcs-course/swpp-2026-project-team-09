/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { describe, expect, it } from 'vitest';
import { untilPastMidnight } from '../src/assistant/lookup/study-plan-tools.js';

// The end the model gives planStudy as HH:MM, written as the window writes a clock past midnight (P05 ticket 97): a
// small-hours end before a start by day or in the evening is hours past 24, and every other end stays as it is, an end that has passed
// included, so that the plan, its chips, the time card and a drag all read the same end.

describe('An end the User said for a study place', () => {
  it('is past midnight when it is in the small hours and before a start by day or in the evening', () => {
    expect(untilPastMidnight('01:00', '23:30')).toBe('25:00');
    expect(untilPastMidnight('05:30', '18:00')).toBe('29:30');
    // "저녁 먹고 새벽 1시까지 공부할 곳" at 17:00: the start is now's, before the dinner the step comes after.
    expect(untilPastMidnight('01:00', '17:00')).toBe('25:00');
  });

  it('stays in the small hours when the start is in them too', () => {
    expect(untilPastMidnight('01:00', '00:30')).toBe('01:00');
    expect(untilPastMidnight('01:00', '02:00')).toBe('01:00');
  });

  it('stays as it is when it has simply passed, or is asked by day, or with no start known', () => {
    expect(untilPastMidnight('14:00', '14:05')).toBe('14:00');
    expect(untilPastMidnight('15:00', '13:30')).toBe('15:00');
    expect(untilPastMidnight('08:00', '09:00')).toBe('08:00');
    expect(untilPastMidnight('01:00', null)).toBe('01:00');
    expect(untilPastMidnight(null, '23:30')).toBeNull();
  });
});
