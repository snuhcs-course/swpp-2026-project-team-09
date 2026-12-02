/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type UseQueryResult, useQueries } from '@tanstack/react-query';
import { useCallback } from 'react';
import {
  friendsQuery,
  globalEventAnnouncersQuery,
  globalEventsQuery,
  myPartyQuery,
  partiesQuery,
  positionsQuery,
  questsQuery,
  recruitingQuestsQuery,
} from '@/api/queries';
import { type ScreenData, askAgain, someFailed, somePending } from '@/api/screen-data';
import type { RecruitingQuest } from '@/api/party-types';
import type { Friend, ListedGlobalEvent, MyParty, Party, Position, Quest } from '@/api/types';
import { myUserId } from '@/auth/sign-in';
import { now } from '@/clock';
import { toFriendViews } from '@/features/friends/adapter';
import { useNow } from '@/hooks/use-now';
import { useStandingCard } from '@/navigation/map-visit';
import { POSITION_AGE_EVERY_MS } from '@/position';
import { type CardView, toCards } from './adapter';
import { useInterestMarks, withInterestMarks } from './use-interest-marks';

type Results = [
  UseQueryResult<ListedGlobalEvent[]>,
  UseQueryResult<{ eventId: string; announcer: string }[]>,
  UseQueryResult<Quest[]>,
  UseQueryResult<Party[]>,
  UseQueryResult<MyParty | null>,
  UseQueryResult<Friend[]>,
  UseQueryResult<Position[]>,
  UseQueryResult<RecruitingQuest[]>,
];

// A failed operation takes away only the cards that cannot be right without it, and the others stay:
// - a Party's card is worded by the Quest, the User's Party and the listed Parties, so it needs all three;
// - a Friend's card needs the Friends and the positions;
// - a card of a member of the User's Party also needs the Friends, to know that the member is not one.
// A Global Event's card without the recruiting Quests only lacks its line of them.
function cardsOf(results: Results, at: Date, forInterestMarks: boolean, standing: string | null): CardView[] {
  const [globalEvents, announcers, quests, parties, myParty, friends, positions, recruiting] = results;
  const cards = toCards({
    globalEvents: globalEvents.data ?? [],
    globalEventAnnouncers: announcers.data ?? [],
    recruiting: recruiting.data ?? [],
    // A Quest the User marked done leaves the map, its mark and its way (P06 ticket 190).
    quests: someFailed([myParty, parties]) ? [] : (quests.data ?? []).filter(({ done }) => done !== true),
    parties: parties.data ?? [],
    myParty: myParty.data ?? null,
    friends: toFriendViews(friends.data ?? [], positions.data ?? [], at),
    positions: positions.data ?? [],
    meId: myUserId(),
    now: at,
    forInterestMarks,
    standing,
  });
  return friends.isError ? cards.filter(({ kind }) => kind !== 'party-member') : cards;
}

// The phone's clock may be read later than the last look: a position that arrives is aged against it at once.
function agedAt(at: number): Date {
  return new Date(Math.max(now().getTime(), at));
}

// The announcers are the app's own, and the recruiting Quests only count, so neither fails the map. It runs again when an answer changes and when `at` does, which ages the positions.
function combine(
  results: Results,
  at: number,
  forInterestMarks: boolean,
  standing: string | null,
): ScreenData<CardView[]> {
  const [globalEvents, , quests, parties, myParty, friends, positions] = results;
  const isPending = somePending(results);
  return {
    data: isPending ? undefined : cardsOf(results, agedAt(at), forInterestMarks, standing),
    isPending,
    isError: someFailed([globalEvents, quests, parties, myParty, friends, positions]),
    refetch: askAgain(results),
  };
}

// Everything on the map that a press opens, each with its card: Global Events, the User's Parties, Friends and the
// members of the User's Party. After a failure `data` holds the cards that are still right and `isError` is true. The
// age of the people's positions is looked at again every 15 seconds: an Avatar dims at two minutes and goes at ten.
// The events and recruiting parties are those of the interest marks, which choose among every event; without the
// marks (a main server without the matches, or a failed read) the events are the Favorite Events (`event-pins.ts`).
export function useMapCards(): ScreenData<CardView[]> {
  const at = useNow(POSITION_AGE_EVERY_MS);
  const marks = useInterestMarks();
  const standing = useStandingCard();
  const combineAt = useCallback(
    (results: Results) =>
      withInterestMarks(combine(results, at, marks.marks !== null, standing), marks, agedAt(at), standing),
    [at, marks, standing],
  );
  return useQueries({
    queries: [
      globalEventsQuery,
      globalEventAnnouncersQuery,
      questsQuery,
      partiesQuery,
      myPartyQuery,
      friendsQuery,
      positionsQuery,
      recruitingQuestsQuery,
    ],
    combine: combineAt,
  });
}
