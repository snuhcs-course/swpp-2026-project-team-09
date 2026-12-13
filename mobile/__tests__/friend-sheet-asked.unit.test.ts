/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { newFriendOf } from '@/features/friends/friend-sheet-asked';
import type { Friend } from '@/api/types';

function friend(id: string, name: string): Friend {
  return {
    id,
    name,
    department: '경영학과',
    level: 'building',
    seen: 'building',
    sharing: true,
    visible: true,
    askedOff: false,
    askedPlan: false,
  };
}

const MIN_JUN = friend('f1', '김민준');
const OLD_JIN_YOUNG = friend('f2', '안진영');
const NEW_JIN_YOUNG = friend('f3', '안진영');

describe('the Friend an acceptance made', () => {
  it('is the one by that name who was not a Friend before', () => {
    expect(newFriendOf('안진영', ['f1', 'f2'], [MIN_JUN, OLD_JIN_YOUNG, NEW_JIN_YOUNG])).toBe(NEW_JIN_YOUNG);
  });

  it('is the only one by that name when the Friends were not read before', () => {
    expect(newFriendOf('안진영', null, [MIN_JUN, NEW_JIN_YOUNG])).toBe(NEW_JIN_YOUNG);
  });

  it('is none when two by that name could be it, or none is new', () => {
    expect(newFriendOf('안진영', null, [OLD_JIN_YOUNG, NEW_JIN_YOUNG])).toBeNull();
    expect(newFriendOf('안진영', ['f1', 'f2'], [MIN_JUN, OLD_JIN_YOUNG])).toBeNull();
  });
});
