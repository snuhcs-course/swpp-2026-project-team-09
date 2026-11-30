/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { stepItemsOn } from '../src/assistant/free-time/user-day.service.js';
import { itemKind } from '../src/assistant/free-time/item-words.js';
import { busyLabel } from '../src/assistant/gathering/meal-scene.js';

// The time axis and the lanes name an item by its kind, never its title (the user, 2026-11-30: "시간축에 표시해야 하는
// 것도 파티명 전체보다는 그냥 파티 등으로 해도 되고"): a Class 수업, a Quest with others 파티, one alone 일정 (P01
// ticket 52). Partitions: a step of a Quest with other Holders and of one alone; a Class with and without a Place.

const DATE = '2026-11-30';
const step = (withOthers: boolean): Parameters<typeof stepItemsOn>[0][number] => ({
  id: withOthers ? 'party' : 'alone',
  questTitle: '배드민턴 칠 사람 구해요',
  startsAt: `${DATE}T17:00:00+09:00`,
  endsAt: `${DATE}T18:00:00+09:00`,
  place: null,
  cancelled: false,
  attending: false,
  withOthers,
});

describe('A Quest’s step on the User’s day', () => {
  it('carries whether others hold it, and is called 파티 then, else 일정, never by its title', () => {
    const [party, alone] = stepItemsOn([step(true), step(false)], DATE, () => null);

    expect([party?.withOthers, alone?.withOthers]).toEqual([true, false]);
    expect(party === undefined ? null : busyLabel(party, () => '')).toBe('파티');
    expect(alone === undefined ? null : busyLabel(alone, () => '')).toBe('일정');
  });
});

describe('itemKind', () => {
  it('names a Class 수업, a Quest with others 파티, and one alone 일정', () => {
    expect(itemKind({ isClass: true })).toBe('수업');
    expect(itemKind({ isClass: false, withOthers: true })).toBe('파티');
    expect(itemKind({ isClass: false })).toBe('일정');
  });
});
