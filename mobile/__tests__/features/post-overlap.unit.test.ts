/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: a step during a Class, outside one, an untimed step, and an unread timetable. Expected values: P06
// ticket 180's picture 5, in Korea's time.

import type { TimetableClass } from '@/api/types';
import { overlapOf } from '@/features/party/finding';

describe('overlapOf', () => {
  // Wednesday 10:00–11:15.
  const CLASSES: TimetableClass[] = [
    {
      id: 'c1',
      courseName: '고급컴퓨터구조',
      times: [{ id: 't1', weekday: 'wednesday', startTime: '10:00', endTime: '11:15', placeId: null, room: null }],
      overlaps: [],
    },
  ];

  it('the first step that starts during a Class', () => {
    const steps = [{ startsAt: '2026-12-02T09:50:00+09:00' }, { startsAt: '2026-12-02T10:00:00+09:00' }];
    expect(overlapOf(steps, CLASSES)).toBe('10:00 고급컴퓨터구조 수업과 겹쳐요');
  });

  it('none during a Class, an untimed step, or an unread timetable', () => {
    expect(overlapOf([{ startsAt: '2026-12-02T11:15:00+09:00' }, { startsAt: null }], CLASSES)).toBeNull();
    expect(overlapOf([{ startsAt: '2026-12-02T10:00:00+09:00' }], null)).toBeNull();
  });
});
