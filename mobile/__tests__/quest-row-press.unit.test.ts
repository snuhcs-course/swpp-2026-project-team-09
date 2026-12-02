/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { rowPressOf } from '@/screens/main/quest-list-rows';

// The user, 2026-11-30: "메인 UI에서 퀘스트 목록에 있는 퀘스트를 눌러도 방으로 가지 않고 지도위에 띄우면 좋을듯". A press on a
// row of the Quest list, on the map or on the whole screen. The owner, 2026-12-03 (P06-206): a Quest's row opens its card
// on the map, as a Class's does, and the card's 일정 보기 leads on to the scene; a Quest with no place opens its room.
// Partitions: a 파티 and a Quest taken alone, each with and without a place; a Class; and a booking party whose room
// request is out.

const AT = { latitude: 37.45, longitude: 126.95 };

describe('A press on a row of the Quest list', () => {
  it.each([
    ['a 파티', { kind: 'party' as const, position: AT }],
    ['a Quest taken alone', { kind: 'quest' as const, position: AT }],
  ])('opens the card of %s on the map, not its scene', (_, row) => {
    expect(rowPressOf(row)).toBe('card');
  });

  it.each([
    ['a 파티', { kind: 'party' as const, position: null }],
    ['a Quest taken alone', { kind: 'quest' as const, position: null }],
  ])('opens the room of %s with no place on the map', (_, row) => {
    expect(rowPressOf(row)).toBe('room');
  });

  it('brings the map to a Class, as it did', () => {
    expect(rowPressOf({ kind: 'class', position: AT })).toBe('class');
  });

  it('opens again the answer of a booking party whose room request is out, as it did', () => {
    expect(rowPressOf({ kind: 'party', reopens: true, position: AT })).toBe('reopen');
  });
});
