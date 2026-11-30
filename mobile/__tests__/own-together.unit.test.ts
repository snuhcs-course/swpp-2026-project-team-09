/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { ownTogetherOf } from '@/screens/main/use-quest-scene';

// The user's phone on 2026-11-30: the 같이 row of one's own 파티 named the User alone. Partitions: a 파티 of one, a
// 파티 with others, and a Quest taken alone. Expected values: the others as chips, the count taking in the User.

const ME = { id: 'me', name: '유상', department: '컴퓨터공학부' };
const MINSU = { id: 'minsu', name: '민수', department: '경영학과' };

describe('The 같이 row of one’s own scene', () => {
  it('names nobody for a 파티 of one, and counts the User', () => {
    expect(ownTogetherOf({ holders: [ME], capacity: 4 }, 'me')).toEqual({ holders: [], count: 1, capacity: 4 });
  });

  it('names the others, and counts the User with them', () => {
    expect(ownTogetherOf({ holders: [ME, MINSU], capacity: 4 }, 'me')).toEqual({
      holders: [MINSU],
      count: 2,
      capacity: 4,
    });
  });

  it('is none for a Quest taken alone', () => {
    expect(ownTogetherOf({ holders: [ME], capacity: 1, takenAlone: true }, 'me')).toBeNull();
  });
});
