/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Party, Quest } from '@/api/types';
import type { FriendRequests, JoinRequest, KeptNotification, QuestInvitation } from '@/api/waiting-types';
import { isWaitingCopy } from '@/api/kept-notifications-client';
import { koreaCalendar, koreaClock, koreaDaysAfter, sameKoreaDay } from '@/korea-time';
import { readCardAddress } from '@/push/card-address';
import { cardAddress } from './address';

// The kinds of the Notifications the main server keeps; `notice` stands for a kind this app does not know yet.
const KEPT_KINDS = [
  'accepted',
  'declined',
  'join-accepted',
  'join-declined',
  'join-asked',
  'party-ended',
  'party-removed',
  'join-cancelled',
  'invitation-cancelled',
  'became-leader',
  'party-activated',
  'leave-by',
  'room-declined',
  'room-agreed',
  'room-ending',
  'room-window',
  'interest-new',
  'step-changed',
  'arrived',
  'late',
  'holder-note',
  'friends-made',
] as const;
type KeptKind = (typeof KEPT_KINDS)[number] | 'notice';

// What a row of 알림 is about. Every kind but `friend-request` concerns 파티.
export type NoticeKind = 'party' | 'friend-request' | 'invitation' | 'join-requests' | KeptKind;

// One row of 알림.
export interface NoticeView {
  key: string;
  kind: NoticeKind;
  // In the row's round, by its name in the design system.
  icon: 'pin' | 'user' | 'calendar' | 'users' | 'clock' | 'chat';
  // "김민준님의 친구 요청"
  title: string;
  // "산업공학과"
  sub: string;
  // The Quest whose room the row opens: a running Party's, or the one others ask to join. The time to leave's opens
  // its card, and names the Quest whose Party it turns on. Null for the others.
  questId: string | null;
  // The card's address the row opens, `/main?card=<kind>:<id>`. Null for a row that leads elsewhere.
  address: string | null;
  // A kept Notification's time, "11:58" today in Korea and "11월 16일" before. Null for a row of what waits for the User.
  time: string | null;
  // The same time as an instant, by which the rows are grouped. Null for a row of what waits.
  at: string | null;
  // The kept Notification's identity, by which a swipe deletes it. Null for a row of what waits, which leaves when it
  // is answered.
  keptId: string | null;
}

// The lists 알림 is composed from. A list that failed is null and gives no rows.
export interface NoticeSources {
  parties: readonly Party[] | null;
  friendRequests: FriendRequests | null;
  invitations: readonly NoticedInvitation[] | null;
  // Each Quest the User leads that others ask to join, with its requests.
  joinRequests: readonly { quest: Quest; requests: readonly JoinRequest[] }[] | null;
  kept: readonly KeptNotification[] | null;
  // The moment a kept Notification's time is worded against.
  now: Date;
}

function keptKind(kind: string): KeptKind {
  return KEPT_KINDS.find((known) => known === kind) ?? 'notice';
}

// A time comes with the clock; a room request's companion out with a person, and all agreed with the group. A party's
// changed step has the calendar, a member's arrival the pin, a member's lateness the clock and a member's 한마디 the
// chat bubble.
const KEPT_ICONS: Partial<Record<KeptKind, NoticeView['icon']>> = {
  'leave-by': 'clock',
  arrived: 'pin',
  late: 'clock',
  'holder-note': 'chat',
  'room-ending': 'clock',
  'room-declined': 'user',
  'room-agreed': 'users',
  'join-accepted': 'users',
  'join-declined': 'user',
  'party-ended': 'users',
  'party-removed': 'user',
  'join-cancelled': 'users',
  'invitation-cancelled': 'calendar',
  'became-leader': 'user',
  'friends-made': 'users',
};

// A new match of a watched interest has the look of what it opens: a recruiting party's people, or an event's calendar.
function keptIcon({ kind, url }: KeptNotification): NoticeView['icon'] {
  if (kind === 'interest-new') {
    return readCardAddress(url)?.kind === 'party' ? 'users' : 'calendar';
  }
  return KEPT_ICONS[keptKind(kind)] ?? 'calendar';
}

function timeOf(at: string, now: Date): string {
  const instant = new Date(at);
  if (sameKoreaDay(instant, now)) {
    return koreaClock(at);
  }
  const { month, date } = koreaCalendar(instant);
  return `${month}월 ${date}일`;
}

// The pushes' copies of what waits are left out, so that nothing shows or counts twice.
function shownKept(kept: readonly KeptNotification[]): KeptNotification[] {
  return kept.filter((notification) => !isWaitingCopy(notification));
}

// The key of a kept Notification's row.
export function keptKey(id: string): string {
  return `notice-${id}`;
}

function keptNotices(kept: readonly KeptNotification[], now: Date): NoticeView[] {
  return shownKept(kept)
    .toSorted((one, other) => Date.parse(other.at) - Date.parse(one.at))
    .map((notification) => ({
      key: keptKey(notification.id),
      kind: keptKind(notification.kind),
      icon: keptIcon(notification),
      title: notification.title,
      sub: notification.line,
      questId: notification.kind === 'leave-by' ? (readCardAddress(notification.url)?.id ?? null) : null,
      address: notification.url,
      time: timeOf(notification.at, now),
      at: notification.at,
      keptId: notification.id,
    }));
}

// A Party running for a Quest the User holds, which the User is not in: `GET /parties` lists no Party of the User's.
function partyNotices(parties: readonly Party[]): NoticeView[] {
  return parties
    .filter(({ holdsQuest }) => holdsQuest)
    .map(({ id, title, leader, quest }) => ({
      key: `party-${id}`,
      kind: 'party',
      icon: 'pin',
      title: leader === undefined ? '파티가 활성화됐어요' : `${leader.name}님이 파티를 활성화했어요`,
      sub: `${title} · 참여하면 위치를 공유해요`,
      questId: quest?.id ?? null,
      address: null,
      time: null,
      at: null,
      keptId: null,
    }));
}

function friendRequestNotices({ received }: FriendRequests): NoticeView[] {
  return received.map(({ id, sender }) => ({
    key: `friend-request-${id}`,
    kind: 'friend-request',
    icon: 'user',
    title: `${sender.name}님의 친구 요청`,
    sub: sender.department,
    questId: null,
    address: null,
    time: null,
    at: null,
    keptId: null,
  }));
}

// What an invitation's row reads: it names the Leader who sent it.
type NoticedInvitation = Pick<QuestInvitation, 'id' | 'quest' | 'invitedBy'>;

function invitationNotices(invitations: readonly NoticedInvitation[]): NoticeView[] {
  return invitations.map(({ id, quest, invitedBy }) => ({
    key: `invitation-${id}`,
    kind: 'invitation',
    icon: 'calendar',
    title: `${invitedBy.name}님의 파티 초대`,
    sub: quest.title,
    questId: null,
    address: cardAddress('invitation', id),
    time: null,
    at: null,
    keptId: null,
  }));
}

function joinRequestNotices(joinRequests: NonNullable<NoticeSources['joinRequests']>): NoticeView[] {
  return joinRequests
    .filter(({ requests }) => requests.length > 0)
    .map(({ quest, requests }) => ({
      key: `join-requests-${quest.id}`,
      kind: 'join-requests',
      icon: 'users',
      title: `참여 신청 ${requests.length}명`,
      sub: quest.title,
      questId: quest.id,
      address: null,
      time: null,
      at: null,
      keptId: null,
    }));
}

// The rows of 알림: the kept Notifications, the latest first, then today's in the `Profile` frame's order: the Parties
// opened, the Friend Requests, the invitations to 파티, and the requests to join.
export function toNotices({
  parties,
  friendRequests,
  invitations,
  joinRequests,
  kept,
  now,
}: NoticeSources): NoticeView[] {
  return [
    ...(kept === null ? [] : keptNotices(kept, now)),
    ...(parties === null ? [] : partyNotices(parties)),
    ...(friendRequests === null ? [] : friendRequestNotices(friendRequests)),
    ...(invitations === null ? [] : invitationNotices(invitations)),
    ...(joinRequests === null ? [] : joinRequestNotices(joinRequests)),
  ];
}

// The rows of what waits for the User, which the bell and the badge on 파티 count: the kept Notifications are left out.
export function waitingNotices(notices: readonly NoticeView[]): NoticeView[] {
  return notices.filter(({ time }) => time === null);
}

// The kept Notifications the bell counts beside what waits: those shown whose time has come and that the User has not
// read. One without `read`, from a main server that keeps no read state, is read.
export function unreadKept(kept: readonly KeptNotification[], now: Date): KeptNotification[] {
  return shownKept(kept).filter(({ read, at }) => read === false && Date.parse(at) <= now.getTime());
}

// The kept Notifications 오늘's number counts: the unread ones, but not the record of a new friendship, which tells what
// happened and asks nothing (P06 ticket 182).
export function countedKept(kept: readonly KeptNotification[], now: Date): KeptNotification[] {
  return unreadKept(kept, now).filter(({ kind }) => kind !== 'friends-made');
}

// 알림's groups, by the Korea day of each row's time against `now`.
export type NoticeDayTitle = '오늘' | '어제' | '이전';

export interface NoticeDay {
  title: NoticeDayTitle;
  notices: NoticeView[];
}

function dayOf({ at }: NoticeView, now: Date): NoticeDayTitle {
  if (at === null) {
    return '오늘';
  }
  const days = koreaDaysAfter(now, new Date(at));
  return days >= 0 ? '오늘' : days === -1 ? '어제' : '이전';
}

// The rows under 오늘, 어제 and 이전, the latest first in each. What waits has no time and stands at the top of 오늘, in
// the order given. A group with no rows is left out.
export function noticeDays(notices: readonly NoticeView[], now: Date): NoticeDay[] {
  const titles: NoticeDayTitle[] = ['오늘', '어제', '이전'];
  const instantOf = ({ at }: NoticeView): number => (at === null ? Infinity : Date.parse(at));
  return titles
    .map((title) => ({
      title,
      // Stable: what waits keeps its order, above every row with a time.
      notices: notices
        .filter((notice) => dayOf(notice, now) === title)
        .toSorted((one, other) => (one.at === other.at ? 0 : instantOf(other) - instantOf(one))),
    }))
    .filter(({ notices: rows }) => rows.length > 0);
}

// Whether others ask the User to let them into the Quest: the User leads it, and it is Approval, or Open, which takes
// requests from Users the Leader removed.
export function takesJoinRequests(quest: Quest, meId: string): boolean {
  return !quest.classQuest && quest.joinPolicy !== 'closed' && quest.leader?.id === meId;
}
