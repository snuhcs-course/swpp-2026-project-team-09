/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Href } from 'expo-router';
import type { Quest } from '@/api/types';
import { partyHeldAloneFor, sharedQuestFor } from './adapter';

// The 파티 the User already holds for a Global Event, which every way of making one for it leads to instead (P06 ticket
// 133): one person holds one Quest per event, so a new 파티 for it would only change this one. `alone`: no one else
// holds it, and it opens to be edited; `shared`: its room. A Quest taken alone ("여기로") is none, and making a 파티
// for its event turns it into one.
export interface OwnParty {
  kind: 'alone' | 'shared';
  quest: Quest;
}

export const OWN_PARTY_WORDS = {
  shared: '이 행사에 함께 가는 파티가 이미 있어요',
  alone: '이 행사에 내 파티가 이미 있어요',
} as const;

export function ownPartyFor(quests: readonly Quest[], eventId: string): OwnParty | null {
  const alone = partyHeldAloneFor(quests, eventId);
  if (alone !== null) {
    return { kind: 'alone', quest: alone };
  }
  const shared = sharedQuestFor(quests, eventId);
  return shared === null ? null : { kind: 'shared', quest: shared };
}

export function ownPartyHref({ kind, quest }: OwnParty): Href {
  return kind === 'alone' ? { pathname: '/party-form', params: { questId: quest.id } } : `/room/${quest.id}`;
}
