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
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { stepEnd } from './step-end';
import type { JoinPolicy, LatLng, MyParty, Party, Quest, SubQuest } from '@/api/types';
import { dayAndClock, koreaCalendar, koreaClock, koreaDaysAfter, sameKoreaDay } from '@/korea-time';
import { placeWithRoom } from './booked-room';
import { requestFlagOf, requestLine, requestShortLine } from './room-request-flag';
import { undoable } from './done-mark';
import { KIND_WORDS } from './kind-words';

// What a row of the Quest list is drawn as, which gives its colour, by the Quest's own Join Policy: a class; `open`, a
// 공개 파티, an Open or an Approval Quest; `closed`, a 비공개 파티, a Closed Quest. Whether its Party is switched on
// changes neither.
export type QuestRowTone = 'class' | 'open' | 'closed' | 'alone';

// One row of the Quest list, on the map and on the whole screen.
export interface QuestRowView {
  id: string;
  // `party` is every Quest that is not a class or taken alone: the frames draw a Shared Quest as a Party. `quest` is
  // one taken alone, which is no 파티.
  kind: 'class' | 'party' | 'quest';
  // Also the row's round, which the design system's `QuestRound` draws: a clock for a class, a person for `open`, a
  // lock for `closed`.
  tone: QuestRowTone;
  // The Quest's own. Null for a class.
  joinPolicy: JoinPolicy | null;
  // "다음 강의 · 23분 후", "공개 파티 · 4명", "비공개 파티 · 김민준 외 2명" or "공개 파티 · 활성화 중", the list on
  // the map's.
  kicker: string;
  // The frames' word for its kind, the list on the whole screen's: "강의", "공개 파티" or "비공개 파티 · 김민준".
  label: string;
  // "자료구조"
  title: string;
  // "14:00 · 301동 118호", or for a booking party whose room request is out "오늘 15:00 · 동의 1/3 · 기다리는 중".
  meta: string;
  // A booking party's request with no day word, for the Quest list screen, whose rows sit under day headings.
  requestLine?: string;
  // A booking party whose room request of studying together is out: a press opens that answer again (P10 ticket 13).
  reopens?: true;
  // "301동 118호", or "" for a Quest without a place.
  place: string;
  // "14:00", the start of the Sub Quest it shows, "시간 미정" for a Quest whose time is not set, or "" for one that ended.
  // A start on an earlier day than today has its date, "11/29 19:00" (P06 ticket 87).
  time: string;
  // How many days of Korea's calendar its start is after today, or null without a start.
  daysAway: number | null;
  // Its step started on an earlier day than today and has no end still ahead: one without an end, or one whose end
  // passed. It stands under 지난 일정; a step going on now, such as an exhibition of weeks, stays today's (P06 ticket 87).
  pastDay: boolean;
  // Every Sub Quest of it ended or was cancelled.
  ended: boolean;
  // Done for the User (P06 ticket 190), by hand: the Quest list folds it under 완료, with an ended one. Never a class.
  done: boolean;
  // A press on its ✓ undoes the mark: one done by hand that has not ended by time, and one the Leader marked for
  // everyone only for the Leader (P06 ticket 190).
  undoable: boolean;
  // It is over by now: it ended, or the end of the Sub Quest it shows has passed, as a class in the morning is by the
  // afternoon. 오늘 folds such rows (A04 ticket 10).
  over: boolean;
  // Where the map goes on a press. Null for a Quest without a place.
  position: LatLng | null;
  // The Place it is at, whose card a Class's row opens. Null for words alone and a Quest without a place.
  placeId: string | null;
}

export interface QuestSources {
  quests: readonly Quest[];
  myParty: MyParty | null;
  parties: readonly Party[];
  // The User's own id, to leave the User out of the names of a Quest's Holders.
  meId: string;
  now: Date;
}

const MINUTE_MS = 60_000;

// The Sub Quest a row and a pin show: of those still to come, the one the User attends, or the first.
export function shownSubQuest(quest: Quest): SubQuest | null {
  const open = quest.subQuests.filter(({ cancelled, ended }) => !cancelled && !ended);
  return open.find(({ attending }) => attending) ?? open[0] ?? null;
}

// Where a Sub Quest's place is on the map. Null without a place, and for words alone, which have no point.
export function pointOf(place: SubQuest['place']): LatLng | null {
  return place === null || place.latitude === null || place.longitude === null
    ? null
    : { latitude: place.latitude, longitude: place.longitude };
}

export function positionOf(subQuest: SubQuest | null): LatLng | null {
  return pointOf(subQuest?.place ?? null);
}

// The Sub Quest that gives a Quest its time: the one it shows when that has a start, or else the first still to come
// that has one. A first step without a time, such as "모이기" before "저녁 19:00", does not leave the Quest untimed.
function timedSubQuest(quest: Quest): SubQuest | null {
  const shown = shownSubQuest(quest);
  if (shown === null || shown.startsAt !== null) {
    return shown;
  }
  return quest.subQuests.find(({ cancelled, ended, startsAt }) => !cancelled && !ended && startsAt !== null) ?? shown;
}

function startOf(quest: Quest): number {
  const start = timedSubQuest(quest)?.startsAt ?? null;
  return start === null ? Number.POSITIVE_INFINITY : new Date(start).getTime();
}

// Where the User goes next.
export interface NextQuestView {
  id: string;
  // "자료구조"
  title: string;
  position: LatLng;
}

// Whether a Quest is still ahead of the User today: it starts today in Korea's time and has not ended. One that is
// going on, such as a class in progress, is ahead until its end (`stepEnd`).
function aheadToday(quest: Quest, now: Date): boolean {
  const subQuest = shownSubQuest(quest);
  const start = subQuest?.startsAt ?? null;
  if (start === null || !sameKoreaDay(new Date(start), now)) {
    return false;
  }
  return subQuest !== null && (stepEnd(subQuest) ?? 0) > now.getTime();
}

// The User's next Quest by time: of today's Quests that have a place and have not ended, the one that starts first.
// Null when none is left today.
export function toNextQuest(quests: readonly Quest[], now: Date): NextQuestView | null {
  const later = quests
    .filter((quest) => aheadToday(quest, now))
    .toSorted((first, second) => startOf(first) - startOf(second));
  for (const quest of later) {
    const position = positionOf(shownSubQuest(quest));
    if (position !== null) {
      return { id: quest.id, title: quest.title, position };
    }
  }
  return null;
}

// The Party that is marked with a Quest: the User's own or a listed one. Null for a Quest that no Party names, which
// is a Shared Quest, such as a 비공개 파티 with a Friend, or a Quest the User holds alone.
export interface QuestParty {
  title: string;
  joinPolicy: JoinPolicy;
  // Whether it is the Party the User is in now.
  mine: boolean;
  memberCount: number;
  capacity: number;
}

export function partyOf(quest: Quest, myParty: MyParty | null, parties: readonly Party[]): QuestParty | null {
  if (myParty?.quest?.id === quest.id) {
    const { title, joinPolicy, members, capacity } = myParty;
    return { title, joinPolicy, mine: true, memberCount: members.length, capacity };
  }
  const listed = parties.find((party) => party.quest?.id === quest.id);
  if (listed === undefined) {
    return null;
  }
  const { title, joinPolicy, memberCount, capacity } = listed;
  return { title, joinPolicy, mine: false, memberCount, capacity };
}

// A Quest taken alone, as "여기로" and a booked seat make one: never a 파티 (P03 ticket 15).
export function heldAlone({ takenAlone }: Pick<Quest, 'takenAlone'>): boolean {
  return takenAlone === true;
}

// The names of a Quest's other Holders, "" when the User holds it alone.
export function otherHolders(quest: Quest, meId: string): string {
  return quest.holders
    .filter(({ id }) => id !== meId)
    .map(({ name }) => name)
    .join(', ');
}

export function waitWords(minutes: number): string {
  return minutes < 60 ? `${minutes}분 후` : `${Math.floor(minutes / 60)}시간 후`;
}

function classKicker(subQuest: SubQuest | null, next: boolean, now: Date): string {
  const start = subQuest?.startsAt ?? null;
  const end = subQuest?.endsAt ?? null;
  if (start === null) {
    return '강의';
  }
  const untilStart = new Date(start).getTime() - now.getTime();
  if (untilStart <= 0) {
    return end !== null && new Date(end).getTime() <= now.getTime() ? '강의' : '강의 · 수업 중';
  }
  return next ? `다음 강의 · ${waitWords(Math.ceil(untilStart / MINUTE_MS))}` : '강의';
}

// The frames' kicker of a Quest that is not a class, as `Main` draws it: while its Party is switched on, its kind and
// "활성화 중"; otherwise a 공개 파티 with how many hold it, and a 비공개 파티 with the first other Holder and how many
// more. The words are the frames'; the kinds stay the glossary's. A Quest held alone reads "혼자" (`KIND_WORDS`).
function sharedKicker(quest: Quest, switchedOn: boolean, meId: string): string {
  if (heldAlone(quest)) {
    return KIND_WORDS.alone;
  }
  const kind = quest.joinPolicy === 'closed' ? KIND_WORDS.closedParty : KIND_WORDS.openParty;
  if (switchedOn) {
    return `${kind} · 활성화 중`;
  }
  if (quest.joinPolicy !== 'closed') {
    return `${kind} · ${quest.holders.length}명`;
  }
  const [first, ...more] = quest.holders.filter(({ id }) => id !== meId);
  if (first === undefined) {
    return kind;
  }
  return more.length === 0 ? `${kind} · ${first.name}` : `${kind} · ${first.name} 외 ${more.length}명`;
}

// What a row says in place of a time for a Quest whose time is not set yet (P06 ticket 42).
export const UNTIMED = '시간 미정';

// "14:00 · 학생회관", with its day when it is not today ("내일 14:00 · 학생회관"), or "시간 미정 · 학생회관" for a Quest
// whose time is not set: the main screen's list has no day headers, and a Party tomorrow read as today's was gone to a
// day early.
function meta(subQuest: SubQuest | null, untimed: boolean, now: Date, bookedRoom: string | null | undefined): string {
  const label = placeWithRoom(subQuest?.place?.label ?? '', bookedRoom);
  const start = subQuest?.startsAt ?? null;
  const time = untimed ? UNTIMED : startWords(start, now);
  return [time, label].filter((part) => part !== '').join(' · ');
}

function startWords(start: string | null, now: Date): string {
  if (start === null) {
    return '';
  }
  return today(start, now) ? koreaClock(start) : dayAndClock(start, now);
}

// "19:00" today, and "11/29 19:00" for a start on an earlier day, which stands under 지난 일정 (P06 ticket 87).
function clockOf(start: string, now: Date): string {
  if (koreaDaysAfter(now, new Date(start)) >= 0) {
    return koreaClock(start);
  }
  const { month, date } = koreaCalendar(new Date(start));
  return `${String(month)}/${String(date)} ${koreaClock(start)}`;
}

function today(start: string | null, now: Date): boolean {
  return start !== null && koreaDaysAfter(now, new Date(start)) === 0;
}

// The frames' words for a kind on the whole screen: a class, a Party that others may join, and anything else, with
// whom the User holds it.
function kindLabel(tone: QuestRowTone, quest: Quest, meId: string): string {
  if (tone === 'class') {
    return KIND_WORDS.class;
  }
  if (tone === 'open') {
    return KIND_WORDS.openParty;
  }
  if (tone === 'alone') {
    return KIND_WORDS.alone;
  }
  const others = otherHolders(quest, meId);
  return others === '' ? KIND_WORDS.closedParty : `${KIND_WORDS.closedParty} · ${others}`;
}

function toneOf(quest: Quest): QuestRowTone {
  if (quest.classQuest) {
    return 'class';
  }
  if (heldAlone(quest)) {
    return 'alone';
  }
  return quest.joinPolicy === 'closed' ? 'closed' : 'open';
}

// Whether a Quest has a time: one of its Sub Quests still to come has a start, or, once every Sub Quest ended, one of
// them had.
function timed(quest: Quest): boolean {
  const subQuest = timedSubQuest(quest);
  return subQuest === null ? quest.subQuests.some(({ startsAt }) => startsAt !== null) : subQuest.startsAt !== null;
}

// Whether a Quest is on the list: one with a time, and one whose time is not set yet while a step of it is still to
// come or it has none (P06 ticket 42). An untimed Quest whose every step ended or was cancelled is over.
function onTheList(quest: Quest): boolean {
  return timed(quest) || timedSubQuest(quest) !== null || quest.subQuests.length === 0;
}

// The list's order: by start, and the Quests whose time is not set after every other, ended ones included, in the
// order they were made. Quests of the same start keep the order they came in.
function byStartThenMade(first: Quest, second: Quest): number {
  const firstUntimed = !timed(first);
  if (firstUntimed !== !timed(second)) {
    return firstUntimed ? 1 : -1;
  }
  if (firstUntimed) {
    return madeAt(first) - madeAt(second);
  }
  const byStart = startOf(first) - startOf(second);
  return Number.isNaN(byStart) ? 0 : byStart;
}

function madeAt(quest: Quest): number {
  return quest.createdAt === null ? Number.POSITIVE_INFINITY : Date.parse(quest.createdAt);
}

function kindOf(quest: Quest): QuestRowView['kind'] {
  if (quest.classQuest) {
    return 'class';
  }
  return heldAlone(quest) ? 'quest' : 'party';
}

// The rows of the Quest list, the earliest first, and the Quests whose time is not set last, as they were made.
export function toQuestRows(sources: QuestSources): QuestRowView[] {
  const { quests, myParty, parties, meId, now } = sources;
  const listed = quests.filter((quest) => onTheList(quest)).toSorted(byStartThenMade);
  const nextClass = listed.find((quest) => quest.classQuest && startOf(quest) > now.getTime());
  return listed.map((quest) => {
    const subQuest = timedSubQuest(quest);
    const tone = toneOf(quest);
    const start = subQuest?.startsAt ?? null;
    const request = requestFlagOf(quest, start, now);
    const untimed = !timed(quest);
    const row: QuestRowView = {
      id: quest.id,
      kind: kindOf(quest),
      tone,
      joinPolicy: quest.classQuest ? null : quest.joinPolicy,
      kicker: quest.classQuest
        ? classKicker(subQuest, quest === nextClass, now)
        : sharedKicker(quest, partyOf(quest, myParty, parties) !== null, meId),
      label: kindLabel(tone, quest, meId),
      title: quest.title,
      // The map's list says no day for today, as `meta` does, and only the request's fact: its row is narrow.
      meta:
        request === null
          ? meta(subQuest, untimed, now, quest.bookedRoom)
          : requestShortLine(request, !today(start, now)),
      place: placeWithRoom(subQuest?.place?.label ?? '', quest.bookedRoom),
      time: untimed ? UNTIMED : start === null ? '' : clockOf(start, now),
      daysAway: start === null ? null : koreaDaysAfter(now, new Date(start)),
      pastDay:
        start !== null &&
        koreaDaysAfter(now, new Date(start)) < 0 &&
        !(Date.parse(subQuest?.endsAt ?? '') > now.getTime()),
      ended: subQuest === null && quest.subQuests.length > 0,
      done: quest.done === true && !quest.classQuest,
      undoable: undoable(quest, subQuest === null && quest.subQuests.length > 0, meId),
      over: subQuest === null ? quest.subQuests.length > 0 : (stepEnd(subQuest) ?? Infinity) <= now.getTime(),
      position: positionOf(subQuest),
      placeId: subQuest?.place?.placeId ?? null,
    };
    if (request !== null) {
      row.reopens = true;
      row.requestLine = requestLine(request, false);
    }
    return row;
  });
}
