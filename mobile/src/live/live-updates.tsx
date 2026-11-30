/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-20  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type QueryClient, type QueryKey, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import {
  FRIEND_REQUESTS_KEY,
  FRIENDS_KEY,
  GLOBAL_EVENTS_KEY,
  interestMatchesQuery,
  JOIN_REQUESTS_KEY,
  MY_JOIN_REQUESTS_KEY,
  MY_PARTY_KEY,
  NOTIFICATIONS_KEY,
  PARTIES_KEY,
  POSITIONS_KEY,
  QUEST_INVITATIONS_KEY,
  QUESTS_KEY,
  RECRUITING_KEY,
  SENT_INVITATIONS_KEY,
  SHUTTLE_VEHICLES_KEY,
} from '@/api/queries';
import { ROOM_INBOX_KEY, ROOM_REQUEST_KEY } from '@/api/room-requests';
import { renewSession } from '@/api/server/http';
import { asksMainServer, socketServerUrl } from '@/api/servers';
import type { ShuttleVehicle } from '@/api/shuttle-types';
import type { Friend, MyParty, Position } from '@/api/types';
import { heldTokens } from '@/auth/tokens';
import { useSession } from '@/session/session';
import { endSession } from '@/session/session-events';
import { openLiveConnection } from './connection';
import { tellInvitationAnswer } from './invitation-answers';
import { tellLateReport } from './late-reports';

// What each signal of the main server makes the app fetch again.
export const REFETCH: Record<string, readonly QueryKey[]> = {
  'friends-changed': [FRIENDS_KEY, POSITIONS_KEY, FRIEND_REQUESTS_KEY],
  // The Quests' key also holds the open room's Quest.
  'quests-changed': [
    QUESTS_KEY,
    QUEST_INVITATIONS_KEY,
    JOIN_REQUESTS_KEY,
    SENT_INVITATIONS_KEY,
    RECRUITING_KEY,
    MY_JOIN_REQUESTS_KEY,
  ],
  // Who is in the User's Party changes whom the User sees. A Party's end also takes its Quest off the list when every
  // step of it ended (P06 ticket 97), for every Holder, not only the phone that turned it off.
  'party-changed': [MY_PARTY_KEY, PARTIES_KEY, POSITIONS_KEY, QUESTS_KEY],
  // A new event or party that matches the User's interests comes with a `notice`, and its mark with the matches.
  'global-events-changed': [GLOBAL_EVENTS_KEY, QUESTS_KEY, interestMatchesQuery.queryKey],
  'room-requests-changed': [ROOM_INBOX_KEY, ROOM_REQUEST_KEY],
  notice: [NOTIFICATIONS_KEY, interestMatchesQuery.queryKey],
  'invitation-accepted': [QUESTS_KEY, SENT_INVITATIONS_KEY],
  'invitation-declined': [QUESTS_KEY, SENT_INVITATIONS_KEY],
  late: [QUESTS_KEY],
  'plan-changed': [QUESTS_KEY, QUEST_INVITATIONS_KEY],
};

// The lists of what waits for the User and the Notifications kept for them, which 알림 and the badge on 파티 show.
export const WAITING: readonly QueryKey[] = [
  PARTIES_KEY,
  FRIEND_REQUESTS_KEY,
  QUEST_INVITATIONS_KEY,
  JOIN_REQUESTS_KEY,
  NOTIFICATIONS_KEY,
];

// What is fetched again when the connection opens again: what may have changed while it was closed. The shuttle's
// vehicles are fetched only while the layer that shows them is on.
const SHOWN: readonly QueryKey[] = [
  FRIENDS_KEY,
  FRIEND_REQUESTS_KEY,
  POSITIONS_KEY,
  QUESTS_KEY,
  MY_PARTY_KEY,
  GLOBAL_EVENTS_KEY,
  SHUTTLE_VEHICLES_KEY,
  RECRUITING_KEY,
  MY_JOIN_REQUESTS_KEY,
  SENT_INVITATIONS_KEY,
  ROOM_INBOX_KEY,
  ...WAITING,
];

function refetch(queryClient: QueryClient, keys: readonly QueryKey[]): void {
  for (const queryKey of keys) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

// A position replaces the User's one before, which the Avatar glides from. One without a level keeps the level of the
// one before, which GET /positions gave. The socket's carries no `nearPlace` or `walkMinutes`: those of the one before
// stay until the next fetch of the positions (`positionsQuery`), but only while the level and the Place are unchanged,
// so a Friend who lowers their level or moves to another building shows no old Place.
export function withPosition(positions: readonly Position[], position: Position): Position[] {
  const before = positions.find(({ userId }) => userId === position.userId);
  const level = position.level ?? before?.level;
  const same = before !== undefined && before.level === level && before.placeId === position.placeId;
  const moved = same ? { nearPlace: before.nearPlace, walkMinutes: before.walkMinutes, ...position } : position;
  return [
    ...positions.filter(({ userId }) => userId !== position.userId),
    level === undefined ? moved : { ...moved, level },
  ];
}

// A position that arrives for a Friend or a member whom the answers say the User cannot see means that those answers
// are old: the Friend turned sharing on, say. They are fetched again, so that the Avatar appears.
function refetchIfUnseen(queryClient: QueryClient, userId: string): void {
  const friend = queryClient.getQueryData<Friend[]>(FRIENDS_KEY)?.find(({ id }) => id === userId);
  if (friend !== undefined && !friend.visible) {
    refetch(queryClient, [FRIENDS_KEY]);
  }
  const member = queryClient.getQueryData<MyParty | null>(MY_PARTY_KEY)?.members.find(({ id }) => id === userId);
  if (member !== undefined && !member.visible) {
    refetch(queryClient, [MY_PARTY_KEY]);
  }
}

function openFor(queryClient: QueryClient): () => void {
  return openLiveConnection(socketServerUrl(), {
    accessToken: () => heldTokens()?.accessToken ?? null,
    renew: renewSession,
    onConnect: (again) => {
      refetch(queryClient, again ? SHOWN : [POSITIONS_KEY]);
    },
    onSessionEnded: (replaced) => {
      void endSession(replaced);
    },
    onPosition: (position) => {
      // Before the first answer there is nothing to add to: the answer brings the position.
      queryClient.setQueryData<Position[]>(POSITIONS_KEY, (positions) =>
        positions === undefined ? undefined : withPosition(positions, position),
      );
      refetchIfUnseen(queryClient, position.userId);
    },
    onPositionRemoved: (userId) => {
      queryClient.setQueryData<Position[]>(POSITIONS_KEY, (positions) =>
        positions?.filter((position) => position.userId !== userId),
      );
    },
    onShuttleVehicles: (vehicles) => {
      // Kept only while the shuttle layer is on: a set that comes while it is off is dropped.
      if (queryClient.getQueryCache().find({ queryKey: SHUTTLE_VEHICLES_KEY })?.isActive() === true) {
        queryClient.setQueryData<ShuttleVehicle[]>(SHUTTLE_VEHICLES_KEY, vehicles);
      }
    },
    onSignal: (name, payload) => {
      refetch(queryClient, REFETCH[name] ?? []);
      tellInvitationAnswer(name, payload);
      tellLateReport(name, payload);
    },
  });
}

// Keeps the one connection to the socket server open while a signed-in User is past the sign-in and Onboarding, in a
// build that asks the main server. When the app comes back to the front, the positions are fetched again, the Quests,
// whose rows word their times against the phone's clock, and the lists of what waits for the User and the
// Notifications kept for them. Draws nothing.
export function LiveUpdates(): null {
  const queryClient = useQueryClient();
  const { status } = useSession();
  const live = status === 'ready' && asksMainServer() && socketServerUrl() !== '';
  useEffect((): (() => void) | void => {
    if (!live) {
      return;
    }
    const close = openFor(queryClient);
    const watch = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refetch(queryClient, [POSITIONS_KEY, QUESTS_KEY, ...WAITING]);
      }
    });
    return () => {
      watch.remove();
      close();
    };
  }, [live, queryClient]);
  return null;
}
