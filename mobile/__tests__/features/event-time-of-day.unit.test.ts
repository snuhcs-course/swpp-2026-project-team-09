/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of a Global Event's time of day on its card (P05-130): only its day known, known at 00:00, and left out by
// a main server before it.

import { eventHours, eventTime } from '@/features/events/adapter';

// 2026-10-06 (화) 12:00 in Korea.
const NOW = new Date('2026-10-06T03:00:00Z');

describe('eventHours of a Global Event whose time of day', () => {
  it.each([
    ['is not known', false, '시간 미정'],
    ['is known, at 00:00', true, '00:00'],
    ['is left out by an older main server', undefined, '00:00'],
  ])('%s → "%s"', (_, timeOfDayKnown, expected) => {
    expect(eventHours({ startsAt: '2026-11-23T00:00:00+09:00', endsAt: null, timeOfDayKnown })).toBe(expected);
  });
});

describe('eventTime of a day alone', () => {
  it('says its day, and 시간 미정 for its hours', () => {
    expect(eventTime({ startsAt: '2026-10-07T00:00:00+09:00', endsAt: null, timeOfDayKnown: false }, NOW)).toBe(
      '내일 시간 미정',
    );
  });
});
