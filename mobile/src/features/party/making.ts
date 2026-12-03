/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { QuestProposal } from '@/api/assistant-types';
import type { QuestChange, QuestMaking } from '@/api/party-types';
import type { ShownQuest } from '@/api/quest-parts-types';
import type { SubQuestContent, SubQuestPlace } from '@/api/room-types';
import type { Board, GlobalEvent, Quest, SubQuest } from '@/api/types';
import { now as clockNow } from '@/clock';
import { heldAlone } from '@/features/quests/adapter';
import { stepsAhead } from '@/features/quests/plan-steps';
import { startingTimeOf } from '@/features/quests/event-step';
import { storedEventTimeOf, storedStepsOf } from './form-steps';
import { storedEnd } from './stored-end';
import { rangeWithEnd } from './time-range';

// What 파티 만들기 sends: a new Quest, or the change to one, from what the form holds.

export type Visibility = 'public' | 'private';

// The Global Event of `관련 행사`, with who announced it where the app knows.
export type FormEvent = GlobalEvent & { source: string | null };

export interface PartyForm {
  title: string;
  description: string;
  // 2 to 8 under 공개, which recruits someone besides the User, and 1 to 8 under 비공개: the main server's limits.
  capacity: number;
  visibility: Visibility;
  // Under 공개: `바로 참여` or `승인 후 참여`.
  policy: 'open' | 'approval';
  board: Board | null;
  // Both or neither: a start always has its end (P06 ticket 88).
  startsAt: string | null;
  endsAt: string | null;
  place: SubQuestPlace | undefined;
  event: FormEvent | null;
  // The Quest's one day (P06 ticket 180), an instant on it: every step's time is on it, and an event's sets it.
  day: string | null;
  // The 일정 after the first, which the time and place above are (P06 ticket 161).
  steps: FormStep[];
  // The first 일정's own title, set in its sheet (P06 ticket 197); left out, the Quest's title, or `모이기` before an
  // event.
  firstTitle?: string;
  // The time of the event's own step (P06 ticket 214): the event's at first, an end an hour after a start without one;
  // null while the event gives only its day and the User has not set one.
  eventTime: EventStepTime | null;
}

export interface EventStepTime {
  startsAt: string;
  endsAt: string | null;
}

// An 일정 added below the time and place: what is sent, and the step as its row shows it until then.
export interface FormStep {
  content: SubQuestContent;
  shown: SubQuest;
}

export const MIN_CAPACITY = 1;
const MIN_PUBLIC_CAPACITY = 2;
export const MAX_CAPACITY = 8;

function leastOf(visibility: Visibility): number {
  return visibility === 'public' ? MIN_PUBLIC_CAPACITY : MIN_CAPACITY;
}

// Choosing 공개 범위 changes it alone: 공개's least of 2 is a floor the form shows (`leastCapacity`), not the User's own
// 인원, so going back to 비공개 shows what the User set, and a 인원 raised for Friends never becomes the User's own (PR
// 820's review).
export function withVisibility(visibility: Visibility): Partial<PartyForm> {
  return { visibility };
}

export function emptyForm(): PartyForm {
  return {
    title: '',
    description: '',
    capacity: 4,
    visibility: 'public',
    policy: 'open',
    board: null,
    startsAt: null,
    endsAt: null,
    place: undefined,
    event: null,
    day: null,
    steps: [],
    eventTime: null,
  };
}

// Who announced each Global Event, as the app lists them.
export interface Announcer {
  eventId: string;
  announcer: string;
}

// `어디서` with an event chosen and no place given: the event's place, as choosing it in the form fills it.
function eventPlace(event: GlobalEvent): SubQuestPlace | undefined {
  return event.place === null
    ? undefined
    : { latitude: event.latitude, longitude: event.longitude, label: event.place };
}

// The form a Proposal of the Assistant's fills: 공개 with 바로 참여 for an Open Quest and 승인 후 참여 for an Approval
// one, 비공개 for a Closed one, with its Place, else its event's place, and its event with who announced it, as the
// form's picker gives it. The time is the Proposal's: the event's start, or a meeting before it. The Friends to invite
// are the Proposal's `invitees`, which the form keeps apart.
export function proposalForm(proposal: QuestProposal, announcers: readonly Announcer[] = []): PartyForm {
  const { title, description, joinPolicy, board, capacity, startsAt, place, globalEvent } = proposal;
  const event =
    globalEvent === null
      ? null
      : { ...globalEvent, source: announcers.find(({ eventId }) => eventId === globalEvent.id)?.announcer ?? null };
  return {
    ...emptyForm(),
    title,
    description,
    capacity,
    visibility: joinPolicy === 'closed' ? 'private' : 'public',
    policy: joinPolicy === 'approval' ? 'approval' : 'open',
    board,
    eventTime: event === null ? null : startingTimeOf(event),
    // At the event's start, the event's own time, which makes no 모이기.
    ...(event !== null && startsAt === event.startsAt
      ? rangeWithEnd(event.startsAt, event.endsAt)
      : rangeWithEnd(startsAt, null)),
    place: place === null ? (event === null ? undefined : eventPlace(event)) : { placeId: place.id },
    event,
    day: event?.startsAt ?? startsAt,
  };
}

// The Sub Quest that editing changes the time and place of: the first step not grey (`plan-steps`) that is not the
// event itself, whose time and place the main server keeps as the event's.
export function editedSubQuest(quest: Quest, now: Date = clockNow()): SubQuest | null {
  return stepsAhead(quest.subQuests, now).find(({ attending }) => !attending) ?? null;
}

// The time and place `언제` and `어디서` show when editing: the edited Sub Quest's, else the event's.
export function shownSubQuest(quest: Quest, now: Date = clockNow()): SubQuest | null {
  return editedSubQuest(quest, now) ?? stepsAhead(quest.subQuests, now)[0] ?? null;
}

// A step's time as the form holds it: an old step with a start and no end gets one an hour later, which 수정 완료
// saves.
function timeOf(step: SubQuest | null): Pick<PartyForm, 'startsAt' | 'endsAt'> {
  const startsAt = step?.startsAt ?? null;
  return startsAt === null ? { startsAt: null, endsAt: null } : rangeWithEnd(startsAt, step?.endsAt ?? null);
}

export { storedEnd } from './stored-end';

// The time a step is sent with: both, or neither for 시간 미정.
function timeToSend(form: PartyForm): Pick<SubQuestContent, 'startsAt' | 'endsAt'> {
  return form.startsAt === null ? { startsAt: null, endsAt: null } : rangeWithEnd(form.startsAt, form.endsAt);
}

// The form of a Quest the Leader edits, with its event as the picker knows it when it does. A 공개 파티 stored for one,
// before 공개 was for two or more, shows 2. Its steps are all in `steps` (P06 ticket 199): an edit has no first step
// of the form's own.
export function formOf(quest: ShownQuest, event: FormEvent | null): PartyForm {
  const closed = quest.joinPolicy === 'closed';
  const visibility = closed ? 'private' : 'public';
  return {
    ...emptyForm(),
    title: quest.title,
    description: quest.description,
    capacity: Math.min(Math.max(quest.capacity, leastOf(visibility)), MAX_CAPACITY),
    visibility,
    policy: quest.joinPolicy === 'approval' ? 'approval' : 'open',
    board: quest.board,
    event,
    day: quest.subQuests.find(({ startsAt }) => startsAt !== null)?.startsAt ?? null,
    steps: storedStepsOf(quest),
    eventTime: storedEventTimeOf(quest),
  };
}

// The least `인원`: 2 under 공개, and the Holders now, at least the User, and the Friends invited in the form, so that
// each of them has a place and a form opened from a Friend's card can always be sent.
export function leastCapacity(holders: number, invited: number, visibility: Visibility): number {
  return Math.min(Math.max(Math.max(holders, 1) + invited, leastOf(visibility)), MAX_CAPACITY);
}

// A required field left empty, which the form marks when its button is pressed.
export type Missing = 'title' | 'description' | 'board' | 'time';

// Whether any 일정 of the form has a time: its first or one added.
function timed(form: PartyForm): boolean {
  return form.startsAt !== null || form.steps.some(({ content }) => content.startsAt !== null);
}

// What the form still waits for, in the page's order: 파티 올리기 and a public Quest's 수정 완료 for a title, a
// description and a board; under 비공개 a title alone, with or without a Friend (P06 ticket 67; spec story 16).
export function missingOf(form: PartyForm): Missing[] {
  const title: Missing[] = form.title.trim() === '' ? ['title'] : [];
  // A Quest has no day without a time (the owner, 2026-12-02): 날짜 alone asks for an 일정's time, in a new Quest and
  // in an edit alike (P06 ticket 199).
  const dayAlone = form.event === null ? form.day !== null && !timed(form) : form.eventTime === null;
  const time: Missing[] = dayAlone ? ['time'] : [];
  if (form.visibility === 'private') {
    return [...title, ...time];
  }
  return [
    ...title,
    ...(form.description.trim() === '' ? (['description'] as const) : []),
    ...time,
    ...(form.board === null ? (['board'] as const) : []),
  ];
}

export function isReady(form: PartyForm): boolean {
  return missingOf(form).length === 0;
}

// Whether the form makes, or keeps, a Quest taken alone (P06 ticket 67, the user on 2026-11-28): 비공개 with 인원 1 and
// nobody invited (ticket 74), for a new one with or without an event (P06 ticket 190: attending takes `takenAlone`),
// or an edited one already taken alone, until a Friend is invited, 인원 raised or 공개 chosen.
export function staysAlone(form: PartyForm, friends: number, quest: Quest | null): boolean {
  if (form.visibility !== 'private' || friends > 0 || form.capacity > 1) {
    return false;
  }
  return quest === null || heldAlone(quest);
}

// The Quest the form asks for; `alone`, a Quest taken alone, Closed and for one (`staysAlone`).
export function makingOf(form: PartyForm, alone = false): QuestMaking {
  const title = form.title.trim();
  const subQuest = {
    title: (form.firstTitle ?? title).trim(),
    ...(form.startsAt === null ? {} : timeToSend(form)),
    ...(form.place === undefined ? {} : { place: form.place }),
  };
  const description = form.description.trim();
  // One step goes as `subQuest`, as before the steps after it; all of them as `subQuests`, made in one go.
  const steps =
    form.steps.length === 0 ? { subQuest } : { subQuests: [subQuest, ...form.steps.map(({ content }) => content)] };
  if (alone) {
    return { title, description, capacity: 1, joinPolicy: 'closed', takenAlone: true, ...steps };
  }
  if (form.visibility === 'private') {
    return { title, description, capacity: form.capacity, joinPolicy: 'closed', ...steps };
  }
  return {
    title,
    description,
    capacity: form.capacity,
    joinPolicy: form.policy,
    ...(form.board === null ? {} : { board: form.board }),
    ...steps,
  };
}

// What changed against the Quest: PATCH sends only that. A Quest that stays taken alone keeps its 인원 of one.
export function changeOf(quest: Quest, form: PartyForm, alone = false): QuestChange {
  const wanted = makingOf(form, alone);
  const change: QuestChange = {};
  if (wanted.title !== quest.title) {
    change.title = wanted.title;
  }
  if (wanted.description !== quest.description) {
    change.description = wanted.description;
  }
  if (wanted.joinPolicy !== quest.joinPolicy) {
    change.joinPolicy = wanted.joinPolicy;
  }
  if (wanted.capacity !== quest.capacity) {
    change.capacity = wanted.capacity;
  }
  if (wanted.board !== undefined && wanted.board !== quest.board) {
    change.board = wanted.board;
  }
  return change;
}

// How many Friends may be invited: the free places.
export function invitable(form: PartyForm, holders: number): number {
  return Math.max(form.capacity - holders, 0);
}

// The title attending the event is asked for: none when it is the event's own, which the main server gives.
export function attendingTitleOf(form: PartyForm): string | undefined {
  const title = form.title.trim();
  return title === form.event?.title ? undefined : title;
}

// The PATCH after attending the event: everything the form sets, and the title when the attended Quest has another,
// as a Quest the User already held for the event does. Its 인원 takes at least the Holders it already has.
export function recruitingOf(attended: Quest, form: PartyForm): QuestChange {
  const { title, subQuest: _subQuest, ...change } = makingOf(form);
  const capacity = Math.min(Math.max(change.capacity, attended.holders.length), MAX_CAPACITY);
  return title === attended.title ? { ...change, capacity } : { title, ...change, capacity };
}

// The Sub Quest `모이기`, when `언제` moved from the event's time, its start or its end (PR 841's review), or when the User
// set a place of their own (`elsewhere`), which the attended Quest would otherwise lose: the event's own step keeps the
// event's. At the event's own time it goes without an end, as the one made up may have passed.
export const MEETING_TITLE = '모이기';

export function meetingOf(form: PartyForm, elsewhere = false): SubQuestContent | null {
  if (form.event === null || form.startsAt === null) {
    return null;
  }
  const own = rangeWithEnd(form.event.startsAt, form.event.endsAt);
  const timeSet = form.startsAt !== own.startsAt || form.endsAt !== own.endsAt;
  if (!timeSet && !elsewhere) {
    return null;
  }
  const time = timeSet ? timeToSend(form) : { startsAt: form.startsAt, endsAt: null };
  return {
    title: (form.firstTitle ?? MEETING_TITLE).trim(),
    ...time,
    ...(form.place === undefined ? {} : { place: form.place }),
  };
}

// The change to the plan an edit makes: the time and place of the Sub Quest still to come, or a first one with them.
export interface PlanChange {
  subQuestId: string | null;
  content: SubQuestContent;
}

// What editing `언제` and `어디서` changes, or null when neither changed. A time the User set is sent with its end, as the
// main server erases one left out (P06 ticket 88); a time left as it was is sent as stored, so that an edit of 어디서
// alone makes up no end (PR 841's review). A step with no time keeps none: a place added to it is sent alone (the phone
// check of 2026-11-28). A Quest whose only step is its event gets `모이기` before it, as making one does: the event's own
// time is the main server's, and the meeting at it goes without an end.
export function planChangeOf(quest: Quest, form: PartyForm, placeChanged: boolean): PlanChange | null {
  const shown = shownSubQuest(quest);
  const opened = timeOf(shown);
  const timeSet = form.startsAt !== opened.startsAt || form.endsAt !== opened.endsAt;
  if (!timeSet && !placeChanged) {
    return null;
  }
  const edited = editedSubQuest(quest);
  const title = edited?.title ?? (shown === null ? form.title.trim() : '모이기');
  const kept = shown?.startsAt ?? null;
  const asStored = { startsAt: kept, endsAt: storedEnd(kept, edited?.endsAt ?? null) };
  const content = {
    title,
    ...(timeSet ? timeToSend(form) : asStored),
    ...(form.place === undefined ? {} : { place: form.place }),
  };
  return { subQuestId: edited?.id ?? null, content };
}
