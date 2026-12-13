/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback } from 'react';
import { noteEventParty } from '@/telemetry';
import { questsQuery } from '@/api/queries';
import { useToast } from '@/design-system';
import { OWN_PARTY_WORDS, type OwnParty, ownPartyFor, ownPartyHref } from '@/features/events/own-party';

// Goes to the User's own 파티 of an event: its edit form when held alone, its room with a toast when held with others.
// The 행사 tab's "+ 파티 모집", the map card's "같이 갈 사람 찾기" and 관련 행사 고르기 all lead here.
export function useOpenOwnParty(): (own: OwnParty) => void {
  const showToast = useToast();
  return useCallback(
    (own: OwnParty) => {
      router.push(ownPartyHref(own));
      if (own.kind === 'shared') {
        showToast(OWN_PARTY_WORDS.shared);
      }
    },
    [showToast],
  );
}

// Opens 파티 만들기 with a Global Event chosen (`/party-form?eventId=…`), or the User's own 파티 of it. A Quest taken
// alone ("여기로") still opens the blank form, which attending turns into a 파티. `readsAgain: false` where the screen
// already holds the Quests' read, so that mounting it asks the main server nothing (a map card).
export function useOpenPartyCreate({ readsAgain = true }: { readsAgain?: boolean } = {}): (eventId: string) => void {
  const quests = useQuery({ ...questsQuery, refetchOnMount: readsAgain }).data ?? [];
  const openOwnParty = useOpenOwnParty();
  return useCallback(
    (eventId: string) => {
      const own = ownPartyFor(quests, eventId);
      noteEventParty(own === null ? 'make' : 'own');
      if (own === null) {
        router.push({ pathname: '/party-form', params: { eventId } });
      } else {
        openOwnParty(own);
      }
    },
    [quests, openOwnParty],
  );
}
