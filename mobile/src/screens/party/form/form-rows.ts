/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { SubQuest } from '@/api/types';
import { now } from '@/clock';
import { formPlanOf, shownPlace } from '@/features/party/form-steps';
import { type FormEvent, MEETING_TITLE, meetingOf, type PartyForm } from '@/features/party/making';
import type { PickedPlace } from '@/features/places/picked-place';
import { sameSentPlace } from '@/features/places/typed-place';
import { inPlanOrder } from '@/features/quests/plan-steps';
import type { PlanStepView } from '@/features/quests/room-adapter';
import { eventWhere } from './proposal-start';

// The rows of the form's `일정` (P06 tickets 180 and 199), worked out from what the form holds.

// The first step's id in the form, its time and place being the form's own.
export const FIRST = 'first';
const EVENT = 'event';
export const FIRST_HINT = '시간과 장소를 정해 주세요';

export interface FormWhere {
  words: string;
  picked: PickedPlace | null;
  setWords: (words: string) => void;
  setPicked: (place: PickedPlace | null) => void;
}

// The step of the chosen event: its own time and place, which the Quest follows.
// The event's own time, as the room and the 모집글 read it: no end is made up for an event without one (the user's
// phone, 2026-12-02).
export function eventStep(event: FormEvent): SubQuest {
  return {
    id: EVENT,
    attending: true,
    title: event.title,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    place:
      event.place === null
        ? null
        : { placeId: null, label: event.place, latitude: event.latitude, longitude: event.longitude },
    completion: 'by_time',
    cancelled: false,
    ended: false,
  };
}

// The first step without an event: the form's own time and place, under the Quest's title.
function firstStep(form: PartyForm, where: FormWhere): SubQuest {
  return {
    id: FIRST,
    attending: false,
    title: form.firstTitle ?? form.title,
    startsAt: form.startsAt,
    endsAt: form.endsAt,
    place: shownPlace(where.words.trim(), where.picked),
    completion: 'by_time',
    cancelled: false,
    ended: false,
  };
}

// The day a step's time gives the form while 날짜 is not set.
export function dayOf(held: PartyForm, startsAt: string | null): string | null {
  return held.day ?? startsAt;
}

export const MEETING = MEETING_TITLE;

// The first 일정's title: its own, else `모이기` before an event or the Quest's title (P06 ticket 197).
export function firstTitleOf(form: PartyForm, where: FormWhere): string {
  return form.firstTitle ?? (meets(form, where) ? MEETING : form.title);
}

// Whether the form makes `모이기` before its event (`meetingOf`): its time moved from the event's, or a place of its own
// (the review of PR 987: a step the form makes is a row of its 일정).
export function meets(form: PartyForm, where: FormWhere): boolean {
  return form.event !== null && meetingOf(form, !sameSentPlace(where, eventWhere(form.event))) !== null;
}

// The rows, in time order: a new Quest's first, or with an event `모이기` when the form makes one and the event's
// step, then the 일정 added; an edit's event step and its 일정 (P06 ticket 199).
export function formRows(form: PartyForm, where: FormWhere, first: boolean): PlanStepView[] {
  const meeting = { ...firstStep(form, where), title: form.firstTitle ?? MEETING };
  const own = first ? [firstStep(form, where)] : [];
  const leads = form.event === null ? own : [eventStep(form.event)];
  const ordered = inPlanOrder([
    ...(first && meets(form, where) ? [meeting] : []),
    ...leads,
    ...form.steps.map(({ shown }) => shown),
  ]);
  return formPlanOf(
    ordered.map((step) => ({
      content: { title: step.title, startsAt: step.startsAt, endsAt: step.endsAt },
      shown: step,
    })),
    now(),
  );
}

// A step's place shown as a link (P06 ticket 199): a Place of the list opens on the small map as a point does, where
// its position is known.
export function linked(row: PlanStepView): PlanStepView {
  const place = row.subQuest.place;
  if (place === null || place.placeId === null || place.latitude === null || place.longitude === null) {
    return row;
  }
  return { ...row, subQuest: { ...row.subQuest, place: { ...place, placeId: null } } };
}
