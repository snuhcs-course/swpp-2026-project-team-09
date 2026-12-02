/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Board, JoinPolicy, Person, SubQuest, UserSummary } from './types';

// The main server's lists of what waits for the User, which 알림 and the badge on 파티 are composed from.

// GET /friend-requests: the waiting requests sent to the User and those the User sent, the newest first.
// The other User's `id` tells a 파티's member rows who was asked; a main server before P06-08 sends none.
export interface FriendRequests {
  received: { id: string; sender: RequestUser; sentAt: string }[];
  sent: { id: string; receiver: RequestUser; sentAt: string }[];
}

export type RequestUser = UserSummary & { id?: string };

// A Quest as the lists of what waits and the list of recruiting Quests show it, as it is now.
export interface QuestSummary {
  id: string;
  title: string;
  globalEvent: { id: string; title: string } | null;
  leader: Person;
  holderCount: number;
  capacity: number;
  joinPolicy: JoinPolicy;
  board: Board | null;
  description: string;
  createdAt: string;
}

// GET /quest-invitations, the newest first: the Leader's invitations into a Quest.
export interface QuestInvitation {
  id: string;
  quest: QuestSummary;
  sentAt: string;
  // When and where its Quest next meets: the first Sub Quest ahead, as the recruiting list carries it. Null for a Quest
  // with none ahead, which the main server leaves out of the list.
  nextSubQuest: NextSubQuest | null;
  // The Leader who sent it, who may no longer lead the Quest; the Quest's Leader for one that kept no sender.
  invitedBy: Person;
}

// The first Sub Quest ahead of a Quest, in the Quest's order, which tells one who does not hold it when and where it
// meets: in an invitation and in the recruiting list.
// `attending` marks the step a Global Event gives; absent from an older main server.
export type NextSubQuest = Pick<SubQuest, 'id' | 'title' | 'startsAt' | 'endsAt' | 'place'> &
  Partial<Pick<SubQuest, 'attending'>>;

// GET /quest-join-requests, the newest first: the User's waiting requests to join an Approval Quest.
export interface MyJoinRequest {
  id: string;
  quest: QuestSummary;
  sentAt: string;
}

// GET /quests/:questId/join-requests: the requests to join a Quest the User leads.
export interface JoinRequest {
  id: string;
  user: Person;
  sentAt: string;
  // On a request to join: the Leader removed its User from the Quest before. Never on an invitation.
  removedBefore?: boolean;
}

// GET /quest-removals: the Quests the Leader removed the User from, which the User comes back to only by asking.
export interface QuestRemoval {
  questId: string;
  removedAt: string;
}

// GET /notifications, the latest first: the Notifications the main server keeps for the User. `at` is Korea's time with
// its offset, and `url` the card's address, `/main?card=<kind>:<id>`. Kinds: `accepted`, `declined` and `leave-by`, with
// more to come.
export interface KeptNotification {
  id: string;
  kind: string;
  title: string;
  // The title while `at` is still to come, which 알림 never shows: it lists a Notification once its time has come.
  ahead?: string | null;
  line: string;
  at: string;
  url: string;
  // Whether the User has read it in 알림. Absent from an older main server, which keeps no read state: read.
  read?: boolean;
}
