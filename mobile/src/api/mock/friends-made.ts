/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Friend } from '@/api/types';
import type { KeptNotification } from '@/api/waiting-types';
import { now } from '@/clock';
import { FRIENDS } from './data/friends';

// When the mock first listed each Friend made since the start, by User id: 오늘's record of each friendship on the
// User's side, as the main server keeps `friends-made` (P06 ticket 182).
const madeAt = new Map<string, string>();

export function forgetFriendsMade(): void {
  madeAt.clear();
}

// The records of the Friends who were not among the mock's Friends at the start. What the two see is said by the
// Master Switch the mock holds when they are listed. The User accepted every one of them and saw the friend sheet, so
// each is kept read, as the main server keeps the accepter's (P06 ticket 205).
export function friendsMadeRecords(friends: readonly Friend[], masterOn: boolean): KeptNotification[] {
  const line = masterOn ? '지금 있는 건물까지 서로 보여요' : '시간표만 서로 보여요';
  const made = friends.filter(({ id }) => !FRIENDS.some((first) => first.id === id));
  return made.map(({ id, name }) => {
    const at = madeAt.get(id) ?? now().toISOString();
    madeAt.set(id, at);
    return {
      id: `friends-made:${id}`,
      kind: 'friends-made',
      title: `${name}님과 친구가 됐어요`,
      line,
      at,
      url: `/main?card=friend:${id}`,
      read: true,
    };
  });
}
