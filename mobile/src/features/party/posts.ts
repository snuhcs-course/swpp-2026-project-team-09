/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { RecruitingQuest } from '@/api/party-types';
import type { MemberFace, QuestParts, ShownQuest } from '@/api/quest-parts-types';
import type { Board, JoinPolicy, Person, SubQuest } from '@/api/types';
import type { MyJoinRequest, NextSubQuest } from '@/api/waiting-types';
import { now } from '@/clock';
import { dayAndClock, stepWhen } from '@/korea-time';
import { type PointOnMap, pointOnMap } from '@/features/places/point-on-map';
import { shownSubQuest } from '@/features/quests/adapter';
import { stepsAhead } from '@/features/quests/plan-steps';

// A recruiting post, as 찾기's cards and 파티 모집글 show it: another's recruiting Quest, or one of the User's own
// Quests.

// How the post reads to the User: its Leader, another Holder, or one who may join an Open Quest or ask to join an
// Approval one, with the request that waits. `removed`: the Leader removed the User, so that even an Open Quest takes
// them back only by asking.
export type PostRole =
  | { kind: 'leader' }
  | { kind: 'holder' }
  | { kind: 'open' }
  | { kind: 'approval'; requestId: string | null; removed: boolean };

// A Friend of the User, as the posts know them.
export type KnownFriend = Pick<Person, 'id' | 'name'>;

export interface PostView {
  questId: string;
  title: string;
  description: string;
  leader: Person;
  event: string | null;
  // The Global Event's id, which the join sheet asks about the User's own Quest of it.
  eventId: string | null;
  board: Board | null;
  // How the User enters: Approval also for an Open Quest the Leader removed them from.
  joinPolicy: JoinPolicy;
  // "3/8명"
  fill: string;
  holders: number;
  capacity: number;
  // When the next Sub Quest starts, or null.
  startsAt: string | null;
  // "오늘 19:30", or "시간 미정".
  time: string;
  // "버들골 (100동) 입구", or "장소 미정".
  place: string;
  // The point of a place picked on the map, which its words open on a map; null for any other place.
  point: PointOnMap | null;
  // "최유나 외 2명 · 친구 1명 포함", "최유나 외 2명", or "최유나".
  members: string;
  createdAt: string;
  role: PostRole;
  // The mocked part (`@/api/quest-parts/`): up to three members' faces.
  faces: MemberFace[];
  // The names of the User's Friends among the members, the Leader first.
  friends: string[];
  // The steps ahead, in their order, for the 모집글's `일정` (P06 ticket 180).
  steps: SubQuest[];
}

type Next = Pick<SubQuest, 'startsAt' | 'endsAt' | 'place'> | null;

// "오늘 19:30", "내일 19:30", "10/8(목) 19:00": a 파티's time, as every 파티 screen says it (dayAndClock).
export function whenOf(instant: string): string {
  return dayAndClock(instant, now());
}

// When and where a Quest next meets, as its post and an invitation's card say it: "내일 19:30–20:30" or "시간 미정"
// (`stepWhen`), and "버들골 (100동) 입구" or "장소 미정".
export function planWords(next: Next): { time: string; place: string } {
  return {
    time: stepWhen(next?.startsAt ?? null, next?.endsAt ?? null, now()),
    place: next?.place?.label ?? '장소 미정',
  };
}

function membersOf(leader: string, holders: number, friends: number): string {
  const members = holders > 1 ? `${leader} 외 ${String(holders - 1)}명` : leader;
  return friends > 0 ? `${members} · 친구 ${String(friends)}명 포함` : members;
}

interface Head {
  questId: string;
  title: string;
  description: string;
  leader: Person;
  event: string | null;
  eventId: string | null;
  board: Board | null;
  joinPolicy: JoinPolicy;
  holders: number;
  capacity: number;
  createdAt: string;
  next: Next;
  role: PostRole;
  faces: MemberFace[];
  friends: string[];
  steps: SubQuest[];
}

function postOf({ next, ...head }: Head): PostView {
  return {
    ...head,
    fill: `${String(head.holders)}/${String(head.capacity)}명`,
    startsAt: next?.startsAt ?? null,
    ...planWords(next),
    point: pointOnMap(next?.place),
    members: membersOf(head.leader.name, head.holders, head.friends.length),
  };
}

// A step of the recruiting list, as the room's list draws a Sub Quest: the attending one follows the event.
function stepOf(step: NextSubQuest): SubQuest {
  return {
    ...step,
    attending: step.attending ?? false,
    completion: 'by_time',
    cancelled: false,
    done: false,
    ended: false,
  };
}

// A recruiting Quest, with its members' faces when the client added them: an answer's Plan carries none.
export type PostEntry = RecruitingQuest & Partial<QuestParts>;

// The Friends among a summary's members: its Leader by id, and the others its faces name, which only the mock build
// adds.
function friendsOfSummary({ leader, faces = [] }: PostEntry, friends: readonly KnownFriend[]): string[] {
  const ids = new Set(friends.map(({ id }) => id));
  const names = new Set(friends.map(({ name }) => name));
  const others = faces.slice(1).filter(({ name }) => names.has(name) && name !== leader.name);
  return [...(ids.has(leader.id) ? [leader.name] : []), ...others.map(({ name }) => name)];
}

// `removedIds`: the Quests the Leader removed the User from (GET /quest-removals).
export function entryPost(
  entry: PostEntry,
  requests: readonly MyJoinRequest[],
  friends: readonly KnownFriend[] = [],
  removedIds: readonly string[] = [],
): PostView {
  const waiting = requests.find(({ quest }) => quest.id === entry.id);
  const removed = removedIds.includes(entry.id);
  const asks = entry.joinPolicy === 'approval' || removed;
  return postOf({
    questId: entry.id,
    title: entry.title,
    description: entry.description,
    leader: entry.leader,
    event: entry.globalEvent?.title ?? null,
    eventId: entry.globalEvent?.id ?? null,
    board: entry.board,
    joinPolicy: asks ? 'approval' : entry.joinPolicy,
    holders: entry.holderCount,
    capacity: entry.capacity,
    createdAt: entry.createdAt,
    next: entry.nextSubQuest,
    role: asks ? { kind: 'approval', requestId: waiting?.id ?? null, removed } : { kind: 'open' },
    faces: entry.faces ?? [],
    friends: friendsOfSummary(entry, friends),
    steps: (entry.steps ?? [entry.nextSubQuest]).map((step) => stepOf(step)),
  });
}

// One of the User's Quests. A Class Quest has no post.
export function questPost(quest: ShownQuest, meId: string, friends: readonly KnownFriend[] = []): PostView | null {
  const { leader, createdAt } = quest;
  if (leader === null || createdAt === null) {
    return null;
  }
  const ids = new Set(friends.map(({ id }) => id));
  const holders = [leader, ...quest.holders.filter(({ id }) => id !== leader.id)];
  return postOf({
    questId: quest.id,
    title: quest.title,
    description: quest.description,
    leader,
    event: quest.globalEvent?.title ?? null,
    eventId: quest.globalEvent?.id ?? null,
    board: quest.board,
    joinPolicy: quest.joinPolicy,
    holders: quest.holders.length,
    capacity: quest.capacity,
    createdAt,
    next: shownSubQuest(quest),
    role: leader.id === meId ? { kind: 'leader' } : { kind: 'holder' },
    faces: quest.faces,
    friends: holders.filter(({ id }) => ids.has(id)).map(({ name }) => name),
    steps: stepsAhead(quest.subQuests, now()),
  });
}

// A post another User may still enter: its Holders are fewer than its capacity. The lists of recruiting posts leave the
// rest out, so that nobody presses 참여하기 to hear "자리가 다 찼어요".
export function hasRoom(post: Pick<PostView, 'holders' | 'capacity'>): boolean {
  return post.holders < post.capacity;
}
