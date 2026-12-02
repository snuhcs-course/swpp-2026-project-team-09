/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-04  Opus 5.5   prompted by fyoon46
 * 2026-10-05  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  GlobalEvent,
  GlobalEventState,
  JoinPolicy,
  Place,
  Prisma,
  QuestBoard,
  SubQuest,
} from '../../generated/prisma/client.js';
import { onBoard } from '../on-board.js';
import { aloneOf } from '../taken-alone.js';
import { type QuestRoomRequestDto, type QuestRooms } from './quest-rooms.dto.js';

// A Place from the list, with its id, a point with the label the app showed, or the label alone without a position.
// The attending Sub Quest's is the Global Event's position and place text.
export interface SubQuestPlaceDto {
  placeId: string | null;
  label: string;
  latitude: number | null;
  longitude: number | null;
}

export interface SubQuestDto {
  id: string;
  // Follows the Global Event: no Holder edits or cancels it.
  attending: boolean;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  place: SubQuestPlaceDto | null;
  // How it ends: by its end time passing, or, without an end time, never by itself.
  completion: 'by_time' | 'by_hand';
  // Only the attending Sub Quest is ever cancelled, with its Global Event.
  cancelled: boolean;
  // Always false: kept only for apps from before P06 ticket 190, whose answer check requires it. Nothing sets it.
  done: false;
  // For the User who reads it.
  ended: boolean;
}

export interface HolderDto {
  id: string;
  name: string;
  department: string;
}

export type MemberState = 'invited' | 'accepted' | 'late' | 'declined';

export interface HolderNoteDto {
  text: string;
  notedAt: string;
}

export interface QuestMemberDto {
  user: HolderDto;
  state: MemberState;
  // Set with 'late' only.
  lateMinutes: number | null;
  // A Holder's only.
  holderNote: HolderNoteDto | null;
}

export interface QuestDto {
  id: string;
  title: string;
  globalEvent: { id: string; title: string } | null;
  // Null for a Class Quest only.
  leader: HolderDto | null;
  capacity: number;
  joinPolicy: JoinPolicy;
  // Null for a Closed Quest.
  board: QuestBoard | null;
  description: string;
  // Null for a Class Quest only.
  createdAt: string | null;
  // In the order they entered.
  holders: HolderDto[];
  subQuests: SubQuestDto[];
  // Done as the User who reads it reads it: marked done by the Leader for every Holder, or by the reader alone. It does
  // not end the Quest, and a done Quest is still listed. False for a Class Quest.
  done: boolean;
  // Marked done by the Leader for every Holder, which only the Leader undoes. False for a Class Quest.
  doneForAll: boolean;
  // Computed from the timetable and never stored (class-quests.service.ts).
  classQuest: boolean;
  // For a Class Quest, the User's Friends with a time today at the same Place and room, from the same start to the same
  // end, as one of its times, each once and by name; a time without a Place or a room matches nobody. [] otherwise.
  classmates: HolderDto[];
  // Taken alone, from a Plan for one person or a booked seat: never a 파티.
  takenAlone: boolean;
  // A booked seat's stay at 관정관, one person's booking: the one Quest taken alone that never gathers, so its room offers
  // no 수정 and no invitation (P05 ticket 89). False for every other Quest, a Class Quest's included.
  seatStay: boolean;
  // The requests to join waiting for the Leader's answer, when the User who reads it leads it; 0 otherwise.
  waitingJoinRequests: number;
  // The Holders in the order they entered, then the Users whose invitation waits, by when it was sent, then the Users
  // who declined, by when they declined. None for a Class Quest.
  members: QuestMemberDto[];
  // The room request a booking party was made for, for the map's Quest tag ("동의 1/3"); null for every other Quest.
  roomRequest: QuestRoomRequestDto | null;
  // The room the library booked for the Quest's booked room request, as the booker's phone reported it ("G412"), for
  // its Holders, the only Users a Quest is shown to (P05 ticket 68); null for every other Quest.
  bookedRoom: string | null;
}

// A Quest as a User who does not hold it reads it: in the list of recruiting Quests, in a request to join it and in an
// invitation into it.
export interface QuestSummaryDto {
  id: string;
  title: string;
  globalEvent: { id: string; title: string } | null;
  leader: HolderDto;
  holderCount: number;
  capacity: number;
  joinPolicy: JoinPolicy;
  board: QuestBoard | null;
  description: string;
  createdAt: string;
}

// The first Sub Quest ahead of a Quest, which tells one who does not hold it when and where it meets.
export type NextSubQuestDto = Pick<SubQuestDto, 'id' | 'attending' | 'title' | 'startsAt' | 'endsAt' | 'place'>;

// A Quest in the list of recruiting Quests.
export interface RecruitingQuestDto extends QuestSummaryDto {
  nextSubQuest: NextSubQuestDto;
  // Its Sub Quests that have not passed, in order, `nextSubQuest` first: the steps the 파티's scene shows one who has not
  // joined yet (P05 ticket 98), as a received invitation's card shows its invitee.
  steps: NextSubQuestDto[];
}

// A Sub Quest's content, the attending one's read from its Global Event, with its Quest's title.
export type SubQuestContent = Pick<SubQuestDto, 'id' | 'startsAt' | 'endsAt' | 'place' | 'cancelled' | 'attending'> & {
  questTitle: string;
  // Its Quest has other Holders: a 파티, which the User's day calls 파티, else 일정 (P01 ticket 52).
  withOthers?: boolean;
  // The Global Event its Quest is for; absent for a Quest of the User's own.
  globalEventId?: string;
};

export const SUB_QUEST_INCLUDE = {
  place: true,
} satisfies Prisma.SubQuestInclude;

export const HOLDER_SELECT = { id: true, name: true, department: true } satisfies Prisma.UserSelect;

export const QUEST_SUMMARY_INCLUDE = {
  globalEvent: true,
  leader: { select: HOLDER_SELECT },
  holders: { select: { id: true } },
} satisfies Prisma.QuestInclude;

export const QUEST_INCLUDE = {
  globalEvent: true,
  leader: { select: HOLDER_SELECT },
  holders: { include: { user: { select: HOLDER_SELECT } }, orderBy: [{ joinedAt: 'asc' }, { id: 'asc' }] },
  subQuests: { include: SUB_QUEST_INCLUDE, orderBy: [{ attending: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }] },
  invitations: { include: { user: { select: HOLDER_SELECT } }, orderBy: [{ sentAt: 'asc' }, { id: 'asc' }] },
  declines: { include: { user: { select: HOLDER_SELECT } }, orderBy: [{ declinedAt: 'asc' }, { id: 'asc' }] },
  _count: { select: { joinRequests: true } },
} satisfies Prisma.QuestInclude;

type StoredSubQuest = Prisma.SubQuestGetPayload<{ include: typeof SUB_QUEST_INCLUDE }>;

export type StoredQuest = Prisma.QuestGetPayload<{ include: typeof QUEST_INCLUDE }>;

// The content of the attending Sub Quest is the Global Event's as it is now.
function contentOf(
  subQuest: StoredSubQuest,
  globalEvent: GlobalEvent | null,
): Pick<SubQuestDto, 'title' | 'startsAt' | 'endsAt' | 'place' | 'cancelled'> {
  if (subQuest.attending && globalEvent !== null) {
    const { latitude, longitude } = globalEvent;
    return {
      title: globalEvent.title,
      startsAt: globalEvent.startsAt?.toISOString() ?? null,
      endsAt: globalEvent.endsAt?.toISOString() ?? null,
      place:
        latitude === null || longitude === null
          ? null
          : { placeId: null, label: globalEvent.place ?? '', latitude, longitude },
      cancelled: globalEvent.state !== GlobalEventState.published,
    };
  }
  return {
    title: subQuest.title ?? '',
    startsAt: subQuest.startsAt?.toISOString() ?? null,
    endsAt: subQuest.endsAt?.toISOString() ?? null,
    place: toPlaceDto(subQuest),
    cancelled: false,
  };
}

// The stored Place, or the stored label with its point if it has one, or null when there is neither.
export function toPlaceDto({
  place,
  latitude,
  longitude,
  placeLabel,
}: Pick<SubQuest, 'latitude' | 'longitude' | 'placeLabel'> & { place: Place | null }): SubQuestPlaceDto | null {
  if (place !== null) {
    return { placeId: place.id, label: place.name, latitude: place.latitude, longitude: place.longitude };
  }
  return placeLabel === null ? null : { placeId: null, label: placeLabel, latitude, longitude };
}

export function subQuestContentsOf({
  title,
  subQuests,
  globalEvent,
  holders,
}: Pick<StoredQuest, 'title' | 'subQuests' | 'globalEvent' | 'holders'>): SubQuestContent[] {
  const held = { withOthers: holders.length > 1, ...(globalEvent === null ? {} : { globalEventId: globalEvent.id }) };
  return subQuests.map((subQuest) => {
    const { title: _eventTitle, ...content } = contentOf(subQuest, globalEvent);
    return { id: subQuest.id, questTitle: title, ...content, attending: subQuest.attending, ...held };
  });
}

// Ended for every Holder alike: cancelled, or its end time has passed by `now`.
function passed({ cancelled, endsAt }: Pick<SubQuestDto, 'cancelled' | 'endsAt'>, now: Date): boolean {
  return cancelled || (endsAt !== null && new Date(endsAt) <= now);
}

// Ended is computed at `now` and never stored, the same for every Holder.
export function toSubQuestDto(subQuest: StoredSubQuest, globalEvent: GlobalEvent | null, now: Date): SubQuestDto {
  const content = contentOf(subQuest, globalEvent);
  return {
    id: subQuest.id,
    attending: subQuest.attending,
    ...content,
    completion: content.endsAt === null ? 'by_hand' : 'by_time',
    done: false,
    ended: passed(content, now),
  };
}

// Whether a Sub Quest of the Quest has not passed for every Holder. A Holder's mark of done on the Quest does not count.
export function hasSubQuestsAhead(quest: StoredQuest, now: Date): boolean {
  return quest.subQuests.some((subQuest) => !passed(contentOf(subQuest, quest.globalEvent), now));
}

// The Quests that hasSubQuestsAhead holds for, as a query's where; the two change together.
export function subQuestsAheadWhere(now: Date): Prisma.QuestWhereInput {
  const notPassed = { OR: [{ endsAt: null }, { endsAt: { gt: now } }] };
  return {
    OR: [
      { subQuests: { some: { attending: false, ...notPassed } } },
      // The attending Sub Quest stores no time: it goes by the Global Event.
      {
        subQuests: { some: { attending: true } },
        globalEvent: { is: { state: GlobalEventState.published, ...notPassed } },
      },
    ],
  };
}

// What only a Holder has, in a member who is none.
const NO_HOLDER = { lateMinutes: null, holderNote: null };

export function toQuestDto(quest: StoredQuest, userId: string, now: Date, rooms: QuestRooms): QuestDto {
  const { globalEvent, _count } = quest;
  return {
    id: quest.id,
    title: quest.title,
    globalEvent: globalEvent === null ? null : { id: globalEvent.id, title: globalEvent.title },
    leader: quest.leader,
    capacity: quest.capacity,
    joinPolicy: quest.joinPolicy,
    board: quest.board,
    description: quest.description,
    createdAt: quest.createdAt.toISOString(),
    holders: quest.holders.map(({ user }) => user),
    subQuests: quest.subQuests.map((subQuest) => toSubQuestDto(subQuest, globalEvent, now)),
    done: quest.doneAt !== null || quest.holders.some((holder) => holder.userId === userId && holder.doneAt !== null),
    doneForAll: quest.doneAt !== null,
    classQuest: false,
    classmates: [],
    ...aloneOf(quest),
    waitingJoinRequests: quest.leaderId === userId ? _count.joinRequests : 0,
    members: [
      ...quest.holders.map(({ user, lateMinutes, note, notedAt }): QuestMemberDto => ({
        user,
        state: lateMinutes === null ? 'accepted' : 'late',
        lateMinutes,
        holderNote: note === null || notedAt === null ? null : { text: note, notedAt: notedAt.toISOString() },
      })),
      ...quest.invitations.map(({ user }): QuestMemberDto => ({ user, state: 'invited', ...NO_HOLDER })),
      ...quest.declines.map(({ user }): QuestMemberDto => ({ user, state: 'declined', ...NO_HOLDER })),
    ],
    roomRequest: rooms.request,
    bookedRoom: rooms.booked,
  };
}

// The Quest's Sub Quests, in QUEST_INCLUDE's order, that have not passed at `now`.
export function stepsAheadOf(
  { globalEvent, subQuests }: { globalEvent: GlobalEvent | null; subQuests: StoredSubQuest[] },
  now: Date,
): NextSubQuestDto[] {
  return subQuests.flatMap((subQuest) => {
    const { cancelled, ...content } = contentOf(subQuest, globalEvent);
    return passed({ cancelled, endsAt: content.endsAt }, now)
      ? []
      : [{ id: subQuest.id, attending: subQuest.attending, ...content }];
  });
}

// The first of the Quest's Sub Quests, in QUEST_INCLUDE's order, that has not passed at `now`; null when none is ahead.
export function nextSubQuestOf(
  quest: { globalEvent: GlobalEvent | null; subQuests: StoredSubQuest[] },
  now: Date,
): NextSubQuestDto | null {
  return stepsAheadOf(quest, now)[0] ?? null;
}

// Null for a Quest the board leaves out (`onBoard`).
export function toRecruitingQuestDto(quest: StoredQuest, now: Date): RecruitingQuestDto | null {
  const steps = stepsAheadOf(quest, now);
  const [nextSubQuest] = steps;
  return nextSubQuest === undefined || !onBoard(subQuestContentsOf(quest), quest.createdAt, now)
    ? null
    : { ...toQuestSummaryDto(quest), nextSubQuest, steps };
}

export function toQuestSummaryDto(
  quest: Prisma.QuestGetPayload<{ include: typeof QUEST_SUMMARY_INCLUDE }>,
): QuestSummaryDto {
  const { globalEvent } = quest;
  return {
    id: quest.id,
    title: quest.title,
    globalEvent: globalEvent === null ? null : { id: globalEvent.id, title: globalEvent.title },
    leader: quest.leader,
    holderCount: quest.holders.length,
    capacity: quest.capacity,
    joinPolicy: quest.joinPolicy,
    board: quest.board,
    description: quest.description,
    createdAt: quest.createdAt.toISOString(),
  };
}
