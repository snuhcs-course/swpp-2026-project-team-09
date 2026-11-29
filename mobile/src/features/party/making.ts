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
 ******************************************************************************/

import type { QuestProposal } from '@/api/assistant-types';
import type { QuestChange, QuestMaking } from '@/api/party-types';
import type { ShownQuest } from '@/api/quest-parts-types';
import type { SubQuestContent, SubQuestPlace } from '@/api/room-types';
import type { Board, GlobalEvent, Quest, SubQuest } from '@/api/types';
import { now as clockNow } from '@/clock';
import type { PickedPlace } from '@/features/places/picked-place';
import { heldAlone } from '@/features/quests/adapter';
import { stepsAhead } from '@/features/quests/plan-steps';

// What 파티 만들기 sends: a new Quest, or the change to one, from what the form holds.

export type Visibility = 'public' | 'private';

// The Global Event of `관련 행사`, with who announced it where the app knows.
export type FormEvent = GlobalEvent & { source: string | null };

// A step of a new 파티's 일정, in the order entered, with the place's words and the place picked as the form shows them.
export interface FormStep {
  key: string;
  content: SubQuestContent;
  words: string;
  picked: PickedPlace | null;
}

export interface PartyForm {
  title: string;
  description: string;
  // 2 to 8 under 공개, which recruits someone besides the User, and 1 to 8 under 비공개: the main server's limits.
  capacity: number;
  visibility: Visibility;
  // Under 공개: `바로 참여` or `승인 후 참여`.
  policy: 'open' | 'approval';
  board: Board | null;
  startsAt: string | null;
  place: SubQuestPlace | undefined;
  event: FormEvent | null;
  // A new one's 일정 (P06 ticket 83); an edit keeps `startsAt` and `place` alone.
  steps: FormStep[];
}

export const MIN_CAPACITY = 1;
const MIN_PUBLIC_CAPACITY = 2;
export const MAX_CAPACITY = 8;

function leastOf(visibility: Visibility): number {
  return visibility === 'public' ? MIN_PUBLIC_CAPACITY : MIN_CAPACITY;
}

// Choosing 공개 raises an `인원` of 1 to 2.
export function withVisibility(form: PartyForm, visibility: Visibility): Partial<PartyForm> {
  return { visibility, capacity: Math.max(form.capacity, leastOf(visibility)) };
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
    place: undefined,
    event: null,
    steps: [],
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
    startsAt,
    place: place === null ? (event === null ? undefined : eventPlace(event)) : { placeId: place.id },
    event,
  };
}

// In an edit a chosen event gives its start, which `언제` may move to a meeting before it; a new one's 일정 shows the
// event's own row instead. The title is left to the User. Taking the event away clears the time, except in an edit.
export function withEvent(form: PartyForm, event: FormEvent | null, editing = false): PartyForm {
  if (event === null) {
    return { ...form, event, startsAt: editing ? form.startsAt : null };
  }
  return { ...form, event, startsAt: editing ? event.startsAt : form.startsAt };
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

// The form of a Quest the Leader edits, with its event as the picker knows it when it does. A 공개 파티 stored for one,
// before 공개 was for two or more, shows 2.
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
    startsAt: shownSubQuest(quest)?.startsAt ?? null,
    event,
  };
}

// The least `인원`: 2 under 공개, and the Holders now, at least the User, and the Friends invited in the form, so that
// each of them has a place and a form opened from a Friend's card can always be sent.
export function leastCapacity(holders: number, invited: number, visibility: Visibility): number {
  return Math.min(Math.max(Math.max(holders, 1) + invited, leastOf(visibility)), MAX_CAPACITY);
}

// A required field left empty, which the form marks when its button is pressed.
export type Missing = 'title' | 'description' | 'board';

// What the form still waits for, in the page's order: 파티 올리기 and a public Quest's 수정 완료 for a title, a
// description and a board; under 비공개 a title alone, with or without a Friend (P06 ticket 67; spec story 16).
export function missingOf(form: PartyForm): Missing[] {
  const missing: Missing[] = form.title.trim() === '' ? ['title'] : [];
  if (form.visibility === 'private') {
    return missing;
  }
  return [
    ...missing,
    ...(form.description.trim() === '' ? (['description'] as const) : []),
    ...(form.board === null ? (['board'] as const) : []),
  ];
}

export function isReady(form: PartyForm): boolean {
  return missingOf(form).length === 0;
}

// Whether the form makes, or keeps, a Quest taken alone (P06 ticket 67, the user on 2026-11-28): 비공개 with 인원 1 and
// nobody invited (ticket 74), for a new one with no event, which attending would make a 파티, or an edited one already
// taken alone, its event too ("여기로" on an events Plan), until a Friend is invited, 인원 raised or 공개 chosen.
export function staysAlone(form: PartyForm, friends: number, quest: Quest | null): boolean {
  if (form.visibility !== 'private' || friends > 0 || form.capacity > 1) {
    return false;
  }
  return quest === null ? form.event === null : heldAlone(quest);
}

// A step as `POST /quests/own` takes it: no time and no place left out.
function sentStep({
  title,
  startsAt,
  place,
}: Partial<SubQuestContent> & { title: string }): QuestMaking['subQuests'][0] {
  return {
    title,
    ...(startsAt === null || startsAt === undefined ? {} : { startsAt }),
    ...(place === undefined ? {} : { place }),
  };
}

// The Quest the form asks for; `alone`, a Quest taken alone, Closed and for one (`staysAlone`). Its steps are the
// 일정's in order, else one of the title with the time and place the form holds, as a chat's Proposal made at once has.
export function makingOf(form: PartyForm, alone = false): QuestMaking {
  const title = form.title.trim();
  const subQuests =
    form.steps.length > 0
      ? form.steps.map(({ content }) => sentStep(content))
      : [sentStep({ title, startsAt: form.startsAt, place: form.place })];
  const description = form.description.trim();
  if (alone) {
    return { title, description, capacity: 1, joinPolicy: 'closed', takenAlone: true, subQuests };
  }
  if (form.visibility === 'private') {
    return { title, description, capacity: form.capacity, joinPolicy: 'closed', subQuests };
  }
  return {
    title,
    description,
    capacity: form.capacity,
    joinPolicy: form.policy,
    ...(form.board === null ? {} : { board: form.board }),
    subQuests,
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
  const { title, subQuests: _subQuests, ...change } = makingOf(form);
  const capacity = Math.min(Math.max(change.capacity, attended.holders.length), MAX_CAPACITY);
  return title === attended.title ? { ...change, capacity } : { title, ...change, capacity };
}

// The Sub Quest `모이기` of a form with no 일정 of its own, as a chat's Proposal made at once is: when `언제` moved from
// the event's start to a meeting before it, or when the User set a place of their own (`elsewhere`), which the attended
// Quest would otherwise lose: the event's own step keeps the event's.
export function meetingOf(form: PartyForm, elsewhere = false): SubQuestContent | null {
  if (form.event === null || form.startsAt === null || (form.startsAt === form.event.startsAt && !elsewhere)) {
    return null;
  }
  return { title: '모이기', startsAt: form.startsAt, ...(form.place === undefined ? {} : { place: form.place }) };
}

// The change to the plan an edit makes: the time and place of the Sub Quest still to come, or a first one with them.
export interface PlanChange {
  subQuestId: string | null;
  content: SubQuestContent;
}

// What editing `언제` and `어디서` changes, or null when neither changed. A step with no time keeps none: a place added
// to it is sent alone (the phone check of 2026-11-28). A Quest whose only step is its event gets `모이기` before it, as
// making one does: the event's own time is the main server's.
export function planChangeOf(quest: Quest, form: PartyForm, placeChanged: boolean): PlanChange | null {
  const shown = shownSubQuest(quest);
  if (form.startsAt === (shown?.startsAt ?? null) && !placeChanged) {
    return null;
  }
  const edited = editedSubQuest(quest);
  const title = edited?.title ?? (shown === null ? form.title.trim() : '모이기');
  const content = {
    title,
    startsAt: form.startsAt,
    ...(form.place === undefined ? {} : { place: form.place }),
  };
  return { subQuestId: edited?.id ?? null, content };
}
