/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type DayItem, onDay } from '../src/assistant/free-time/free-time.js';
import { busyIn } from '../src/assistant/gathering/meal-scene.js';

// A lane's busy stretches, which every Plan's band builds with `busyIn`: two items of one person that overlap, such as
// a Class and a Quest's step both from 16:30, are one stretch, so that the app never draws two with one start (the
// user's phone, 2026-11-30: "two children with the same key, busy-2026-11-30T16:30:00+09:00").

const DATE = '2026-11-30';

const item = (start: string, end: string, isClass: boolean, placeId: string | null = null): DayItem => ({
  id: `${start} ${end}`,
  name: isClass ? '소프트웨어 개발의 원리와 실제' : '스터디',
  start: onDay(DATE, start),
  end: onDay(DATE, end),
  placeId,
  isClass,
});

const at = (clock: string): string => `${DATE}T${clock}:00+09:00`;

describe('The busy stretches of a lane', () => {
  it('are one where two items start together, the longer end and the first one’s label kept', () => {
    const busy = busyIn(
      [item('16:30', '17:00', false), item('16:30', '17:45', true)],
      onDay(DATE, '13:00'),
      onDay(DATE, '22:00'),
      () => '301동',
    );

    expect(busy).toEqual([{ startAt: at('16:30'), endAt: at('17:45'), label: '일정' }]);
  });

  it('are one where an item starts inside another, and stay apart where one ends as the next begins', () => {
    const busy = busyIn(
      [item('15:30', '16:45', true), item('16:30', '17:00', false), item('17:00', '18:00', false)],
      onDay(DATE, '13:00'),
      onDay(DATE, '22:00'),
    );

    expect(busy).toEqual([
      { startAt: at('15:30'), endAt: at('17:00') },
      { startAt: at('17:00'), endAt: at('18:00') },
    ]);
  });
});
