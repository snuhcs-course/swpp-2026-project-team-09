/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { rowPressOf } from '@/screens/main/quest-list-rows';

// The user, 2026-11-30: "메인 UI에서 퀘스트 목록에 있는 퀘스트를 눌러도 방으로 가지 않고 지도위에 띄우면 좋을듯". A press on a
// row of the Quest list, on the map or on the whole screen. Partitions: a 파티, a Quest taken alone, a Class, and a booking
// party whose room request is out.

describe('A press on a row of the Quest list', () => {
  it.each([
    ['a 파티', { kind: 'party' as const }],
    ['a Quest taken alone', { kind: 'quest' as const }],
  ])('opens the scene of %s on the map, not its room', (_, row) => {
    expect(rowPressOf(row)).toBe('scene');
  });

  it('brings the map to a Class, as it did', () => {
    expect(rowPressOf({ kind: 'class' })).toBe('class');
  });

  it('opens again the answer of a booking party whose room request is out, as it did', () => {
    expect(rowPressOf({ kind: 'party', reopens: true })).toBe('reopen');
  });
});
