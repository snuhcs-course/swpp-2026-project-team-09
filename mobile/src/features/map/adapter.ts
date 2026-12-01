/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LibrarySpace } from '@/api/assistant-types';
import type { RecruitingQuest } from '@/api/party-types';
import type { LatLng, ListedGlobalEvent, MyParty, Party, Position, Presence, Quest } from '@/api/types';
import { type FriendView, keptPositions, minutesOld } from '@/features/friends/adapter';
import { heldAlone, otherHolders, partyOf, positionOf, type QuestParty } from '@/features/quests/adapter';
import { shownWhileOn } from '@/features/quests/kept-step';
import { type RequestFlag, requestFlagOf, requestWords } from '@/features/quests/room-request-flag';
import { type Shown, whenWhereWho } from './card-lines';
import { eventCards } from './event-cards';
import { placeGroupId } from './place-groups';
import { givenName, shortTitle, withParticle } from './short-name';
import { ROUTE_BUTTON } from '@/features/map/route-words';
import type { CardChoice, GroupFace } from './card-faces';
export type { CardChoice, GroupFace } from './card-faces';

// The icons a card's lines use, by their names in the design system.
export type CardIcon = 'clock' | 'pin' | 'users' | 'info' | 'route' | 'meal';

// How a person's face shows their position. `stale`: the position is over two minutes old, and the face is dimmed.
type PersonSeen = { stale: boolean };

// What stands for the thing, at the head of its card and as its marker on the map:
// - a person: the Avatar, with the status for a Friend; `presence` is null for a member of the User's Party who is
//   no Friend, whose marker has the Party's colour; `id` is the person's own, which stays while what is shown of
//   them changes;
// - a place: the icon and the colour of its kind in the design system. The frames draw a Shared Quest as a Party, and a
//   shuttle's vehicle as its stops;
// - a group: the kinds of the things merged into one mark, in the order `mark-groups.ts` draws them.
// `starred` is a Favorite Event's star on a place's or a group's pin: the event, or one of the events in the group.
export type CardMark =
  | ({ type: 'person'; id: string; name: string; photo: string | null; presence: Presence | null } & PersonSeen)
  // `asks`: a received invitation's mark, which carries a red dot and a halo (A04 ticket 22).
  | { type: 'place'; place: PlaceKind; starred?: boolean; asks?: boolean }
  | { type: 'group'; kinds: readonly PlaceKind[]; starred?: boolean }
  // Friends at exactly one point, as at one building they share only (P06-176): their faces, in the map's order.
  | { type: 'faces'; faces: readonly GroupFace[] };

// The kinds of a place in the design system.
export type PlaceKind = 'official' | 'party' | 'quest' | 'class' | 'dining' | 'shuttle' | 'library';

// The thing's marker on the map, beside its `mark` and its `position`.
export interface CardMarker {
  // What a screen reader says for it: "김민준 · 공강 · 중앙도서관 근처 · 15:00까지 비어 있어요", "공식 행사 · AI 커리어 설명회".
  name: string;
  // A person's given name, "민준", or a place's title cut at a word's end within 8 characters, "AI 커리어". The
  // everyday map draws neither under a mark: no words stand under a person or a place (P06-176).
  short: string;
  // On a place's pin: a Party's members; the Quests that gather for a Global Event, when they are more than one; the
  // things of a group of one kind; the things of a group of several kinds when they are more than its kinds. 0 for none
  // and for a person.
  count: number;
  // For a person whose position is old: how many minutes ago it was measured. The marker is dimmed and its short
  // name says so. Null otherwise.
  minutesOld: number | null;
}

// What a card shows for anything pressed on the map. Its id is also the id of the marker or the Avatar.
export interface CardView {
  id: string;
  // `shared-quest` is a Quest of the User's that no Party names, such as a dinner with a Friend. `dining` is the Place
  // of restaurants with menus today, `shuttle-stop` and `shuttle-vehicle` the shuttle's, while their layer is on.
  // `place-group` is two or more things whose marks merged into one (`mark-groups.ts`), which its card lists. `study` is
  // a building of the 공부공간 layer. `invitation` is an
  // invitation the User received: marked at its next step's place when it has one, and its card is the invitee's own
  // way. `made-quest` is the flag of a Quest made from a Plan, whose marker's name is the flag's words and whose card is
  // the one after inviting.
  kind:
    | 'global-event'
    | 'place-group'
    | 'party'
    | 'shared-quest'
    | 'friend'
    | 'party-member'
    | 'dining'
    | 'shuttle-stop'
    | 'shuttle-vehicle'
    | 'study'
    | 'invitation'
    | 'made-quest'
    | 'class';
  mark: CardMark;
  marker: CardMarker;
  // "공식 행사 · 컴퓨터공학부 공지"
  subLabel: string;
  title: string;
  lines: { icon: CardIcon; text: string }[];
  // `route` draws the way there; `room` opens the Quest's room; `join` asks to join a recruiting 파티 the User does not
  // hold and joins in place, `done` once it went; `active-party` opens the room of the User's Party's
  // Quest; `recruit` opens the sheet of the Quests gathering for the Global Event, or 파티 만들기 for it when
  // `recruiting` is 0; `private-party` opens it as 비공개 with the Friend invited.
  // `menu` opens the menu panel at the restaurant. `shuttle-line` shows the shuttle's whole line. `library-seats` shows
  // 관정관's seats in the app's own turn of the chat, with nothing sent to the Assistant. `not-ready` says "준비 중이에요":
  // the feature belongs to another task. Null for a card without one.
  primary:
    | { label: string; action: 'route' | 'active-party' | 'not-ready' | 'shuttle-line' | 'library-seats' }
    | { label: string; action: 'menu'; restaurant: string }
    | { label: string; action: 'room'; questId: string }
    | { label: string; action: 'join'; questId: string; done?: boolean; busy?: boolean }
    | { label: string; action: 'recruit'; eventId: string; recruiting: number }
    | { label: string; action: 'private-party'; userId: string }
    | null;
  secondary: { label: string; action: 'not-ready' } | null;
  position: LatLng;
  // For a thing that glides on the map other than a person, how long its glide to a new position takes. A person's
  // Avatar glides as the positions come.
  glideMs?: number;
  // For a thing at a place with others: the id of the place's card, whose marker stands for the thing. The thing has
  // no marker of its own, and its card opens from the place's. For a Quest made from a Plan: the id of its flag.
  within?: string;
  // For the flag of a Quest made from a Plan: its two lines, the start and the step over the day and the count.
  flag?: { title: string; line: string };
  // For a booking party whose room request of studying together is out: its flag's words (P10 ticket 13). A press
  // opens that answer again, and it stands apart from the place groups.
  request?: RequestFlag;
  // For a place with several things: the things, each with its card's id, its kind, its title and a line of its card,
  // such as its time.
  // `favorite` marks a Favorite Event's row with ★.
  // A person among faces at one point (P06-176) is a choice of the kind `person`, with their face.
  choices?: CardChoice[];
  // For a building of the 공부공간 layer: its Study Spaces, and 관정관's seat sectors.
  study?: StudyDetail;
  // For a group over several places: where each of its things stands, which a press brings into view.
  cluster?: readonly LatLng[];
  // Drawn in a translucent grey: a building none of whose Study Spaces the User may use.
  muted?: boolean;
  // For a Global Event's card: the event, and whether the User starred it, which its ☆ shows and changes.
  event?: { id: string; favorite: boolean };
  // For a Global Event or a 파티: what its card's 자세히 보기 and a press on its name open.
  detail?: CardDetail;
}

// An event's detail sheet, as the 행사 tab opens it; a 파티's 모집글 (`post`), or the room of one the User holds that has
// none (`room`).
export type CardDetail = { action: 'event'; eventId: string } | { action: 'post' | 'room'; questId: string };

// One Study Space as its building's card lists it. `refusal` is what a press on a space the User may not use says,
// "경영대학 학생만 사용할 수 있어요"; null for one the User may use.
export interface StudyRow {
  key: string;
  name: string;
  // "07:00–23:00", or "운영 시간 확인 필요".
  hours: string;
  link: string | null;
  refusal: string | null;
}

export interface StudyDetail {
  rows: StudyRow[];
  // 관정관's seat sectors the User may book, which the phone reads through the Library Session; null elsewhere.
  sectors: readonly LibrarySpace[] | null;
}

const FRIEND_CARD = 'friend:';
const MEMBER_CARD = 'party-member:';
const INVITATION_CARD = 'invitation:';

// A card's id from the id of what it shows, for a part of a screen that holds the thing and not its card.
export const cardId = {
  globalEvent: (eventId: string): string => `event:${eventId}`,
  placeGroup: placeGroupId,
  quest: (questId: string): string => `party:${questId}`,
  friend: (userId: string): string => `${FRIEND_CARD}${userId}`,
  partyMember: (userId: string): string => `${MEMBER_CARD}${userId}`,
  dining: (placeId: string): string => `dining:${placeId}`,
  shuttleStop: (stopId: string): string => `shuttle-stop:${stopId}`,
  shuttleVehicle: (carId: string): string => `shuttle-vehicle:${carId}`,
  study: (placeId: string): string => `study:${placeId}`,
  invitation: (invitationId: string): string => `${INVITATION_CARD}${invitationId}`,
  madeQuest: (questId: string): string => `made-quest:${questId}`,
  class: (questId: string): string => `class:${questId}`,
} as const;

// The Friend's user id of a card's id, which a marker or an Avatar on the map carries, or null for anything else.
export function friendIdOf(id: string): string | null {
  return id.startsWith(FRIEND_CARD) ? id.slice(FRIEND_CARD.length) : null;
}

// The user id of a 파티 member's card's id, or null for anything else.
export function memberIdOf(id: string): string | null {
  return id.startsWith(MEMBER_CARD) ? id.slice(MEMBER_CARD.length) : null;
}

// The invitation's id of a card's id, or null for anything else.
export function invitationIdOf(id: string): string | null {
  return id.startsWith(INVITATION_CARD) ? id.slice(INVITATION_CARD.length) : null;
}

type Line = CardView['lines'][number];

export function line(icon: CardIcon, text: string): Line {
  return { icon, text };
}

export interface MapSources {
  globalEvents: readonly ListedGlobalEvent[];
  globalEventAnnouncers: readonly { eventId: string; announcer: string }[];
  recruiting: readonly RecruitingQuest[];
  quests: readonly Quest[];
  parties: readonly Party[];
  myParty: MyParty | null;
  friends: readonly FriendView[];
  positions: readonly Position[];
  meId: string;
  now: Date;
  // The interest marks choose the events (`event-pins.ts`): every event's card is made, for the marks to keep some.
  forInterestMarks?: boolean;
}

// A Party that others may join: its members and how to join, in the Quest's room. Its size is the 파티's, Holders over
// the Quest's capacity, as the room shows it (P06 ticket 30).
function openPartyCard(
  quest: Pick<Quest, 'id' | 'holders' | 'capacity' | 'takenAlone' | 'bookedRoom'>,
  party: QuestParty,
  shown: Shown,
): Omit<CardView, 'id' | 'position'> {
  return {
    kind: 'party',
    mark: { type: 'place', place: 'party' },
    marker: {
      name: `파티 · ${party.title}`,
      short: shortTitle(party.title),
      count: party.memberCount,
      minutesOld: null,
    },
    subLabel: `파티 · ${String(quest.holders.length)}/${String(quest.capacity)}명`,
    title: party.title,
    lines: whenWhereWho(quest, shown),
    primary: { label: '파티 열기', action: 'room', questId: quest.id },
    secondary: null,
    detail: { action: 'post', questId: quest.id },
  };
}

// A Party that others may join shows its members and how to join. A closed Party and a Shared Quest that is no
// Party's show when and where, and the way there; the frames word both as a "비공개 파티" and draw both as a Party. A
// Quest the User holds alone is worded and drawn as a Quest, and one taken alone with "여기로" is never called a 파티.
function partyCard(
  quest: Quest,
  party: QuestParty | null,
  others: string,
  { now, meId }: { now: Date; meId: string },
): Omit<CardView, 'id' | 'position'> {
  const subQuest = shownWhileOn(quest, party !== null);
  const shown = {
    start: subQuest?.startsAt ?? null,
    end: subQuest?.endsAt ?? null,
    label: subQuest?.place?.label ?? '',
    now,
    meId,
  };
  if (party !== null && quest.joinPolicy !== 'closed') {
    return openPartyCard(quest, party, shown);
  }
  const alone = party === null && others === '';
  // Worded as the Quest list words the same Quest, by its own Join Policy: "공개 파티 · 4명", or "비공개 파티" with
  // whom the User holds it.
  const kindWords =
    quest.joinPolicy === 'closed'
      ? `비공개 파티${others === '' ? '' : ` · ${withParticle(others)}`}`
      : `공개 파티 · ${quest.holders.length}명`;
  const title = party?.title ?? quest.title;
  return {
    kind: party === null ? 'shared-quest' : 'party',
    mark: { type: 'place', place: alone ? 'quest' : 'party' },
    marker: { name: `${alone ? '퀘스트' : '파티'} · ${title}`, short: shortTitle(title), count: 0, minutesOld: null },
    subLabel: heldAlone(quest) ? '퀘스트' : kindWords,
    title,
    lines: [
      ...whenWhereWho(quest, shown),
      ...(party === null && !alone ? [line('info', '활성화에 참여하면 서로 위치가 공유돼요')] : []),
    ],
    primary: { label: ROUTE_BUTTON, action: 'route' },
    secondary: null,
    ...(alone ? {} : { detail: { action: 'room', questId: quest.id } as const }),
  };
}

// A class of the User's Timetable, as the Quest list has it (P06-177): its building marked by the list's round for a
// class, the grey clock; when and where, and the way there.
function classCard(
  quest: Quest,
  subQuest: ReturnType<typeof shownWhileOn>,
  { now, meId }: { now: Date; meId: string },
): Omit<CardView, 'id' | 'position'> {
  const shown = {
    start: subQuest?.startsAt ?? null,
    end: subQuest?.endsAt ?? null,
    label: subQuest?.place?.label ?? '',
    now,
    meId,
  };
  return {
    kind: 'class',
    mark: { type: 'place', place: 'class' },
    marker: { name: `강의 · ${quest.title}`, short: shortTitle(quest.title), count: 0, minutesOld: null },
    subLabel: '강의',
    title: quest.title,
    lines: whenWhereWho(quest, shown),
    primary: { label: ROUTE_BUTTON, action: 'route' },
    secondary: null,
  };
}

// A Party is where and when its Quest is, and the User reads only the Quests the User holds. So what stands on the
// map is the User's own Quests with a place; a listed Party of others has no place to stand on.
function questCards({ quests, myParty, parties, meId, now }: MapSources): CardView[] {
  return quests.flatMap((quest): CardView[] => {
    const party = partyOf(quest, myParty, parties);
    const shown = shownWhileOn(quest, party !== null);
    const position = positionOf(shown);
    if (position === null) {
      return [];
    }
    if (quest.classQuest) {
      return [{ id: cardId.class(quest.id), ...classCard(quest, shown, { now, meId }), position }];
    }
    const card = partyCard(quest, party, otherHolders(quest, meId), { now, meId });
    const request = requestFlagOf(quest, shown?.startsAt ?? null, now);
    if (request !== null) {
      const marker = { ...card.marker, name: `${requestWords(request)} · ${request.state}` };
      return [{ id: cardId.quest(quest.id), ...card, marker, request, position }];
    }
    return [{ id: cardId.quest(quest.id), ...card, position }];
  });
}

// How old a person's last position is, in minutes, once it is old enough to dim: null while it is fresh, and
// `Infinity` once it is too old to show.
function staleMinutes({ positions, now }: MapSources, userId: string): number | null {
  const position = positions.find((one) => one.userId === userId);
  if (position === undefined) {
    return null;
  }
  return keptPositions([position], now).length === 0 ? Number.POSITIVE_INFINITY : minutesOld(position, now);
}

export function staleLine(minutes: number): Line {
  return line('info', `마지막 위치 ${minutes}분 전`);
}

// A Friend whose position is unknown, or older than ten minutes, has no marker and no card.
function friendCards(sources: MapSources): CardView[] {
  return sources.friends.flatMap(({ id, name, department, presence, detail, walk, photo, position }): CardView[] => {
    const stale = staleMinutes(sources, id);
    if (position === null || stale === Number.POSITIVE_INFINITY) {
      return [];
    }
    const info = stale === null ? (detail === '' ? [] : [line('info', detail)]) : [staleLine(stale)];
    return [
      {
        id: cardId.friend(id),
        kind: 'friend',
        mark: { type: 'person', id, name, photo, presence, stale: stale !== null },
        marker: {
          name: detail === '' ? name : `${name} · ${detail}`,
          short: givenName(name),
          count: 0,
          minutesOld: stale,
        },
        subLabel: department,
        title: name,
        lines: [...info, ...(walk === '' ? [] : [line('route', walk)])],
        primary: { label: '파티 만들기', action: 'private-party', userId: id },
        secondary: null,
        position,
      },
    ];
  });
}

const SHARING_MEMBER = '활성 파티 멤버 · 위치 공유 중';

// The members of the User's Party who are on the map and are not Friends: a Friend is on it already.
function partyMemberCards(sources: MapSources): CardView[] {
  const { myParty, friends, positions, meId } = sources;
  return (myParty?.members ?? []).flatMap(({ id, name, department, visible }): CardView[] => {
    const position = positions.find(({ userId }) => userId === id);
    const stale = staleMinutes(sources, id);
    if (
      id === meId ||
      !visible ||
      position === undefined ||
      stale === Number.POSITIVE_INFINITY ||
      friends.some((friend) => friend.id === id)
    ) {
      return [];
    }
    return [
      {
        id: cardId.partyMember(id),
        kind: 'party-member',
        mark: { type: 'person', id, name, photo: null, presence: null, stale: stale !== null },
        marker: { name: `${name} · ${SHARING_MEMBER}`, short: givenName(name), count: 0, minutesOld: stale },
        subLabel: `${department} · 친구 아님`,
        title: name,
        lines: [stale === null ? line('info', SHARING_MEMBER) : staleLine(stale)],
        primary: { label: '파티 열기', action: 'active-party' },
        secondary: null,
        position: { latitude: position.latitude, longitude: position.longitude },
      },
    ];
  });
}

// One card for each thing on the map that a press opens, before things at one place are grouped.
export function toCards(sources: MapSources): CardView[] {
  return [...eventCards(sources), ...questCards(sources), ...friendCards(sources), ...partyMemberCards(sources)];
}
