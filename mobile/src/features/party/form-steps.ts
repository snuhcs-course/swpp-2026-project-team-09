/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { SubQuestContent, SubQuestPlace } from '@/api/room-types';
import type { Quest, SubQuest } from '@/api/types';
import type { PickedPlace } from '@/features/places/picked-place';
import type { PlanStepView } from '@/features/quests/room-adapter';
import { stepWhen } from '@/korea-time';
import { eventNoteOf } from '@/features/quests/event-step';
import type { EventStepTime, FormStep, PartyForm, PlanChange } from './making';
import { storedEnd } from './stored-end';

// The 일정 that 파티 만들기 holds below its time and place until the 파티 is posted (P06 ticket 161).

export function shownPlace(words: string, picked: PickedPlace | null): SubQuest['place'] {
  if (picked !== null) {
    return { placeId: picked.placeId, label: words, ...picked.position };
  }
  return words === '' ? null : { placeId: null, label: words, latitude: null, longitude: null };
}

// The most 일정 a 파티 is made with, the first among them (`MAX_STEPS` of the main server's `makeQuestSchema`).
export const MOST_STEPS = 20;

export function canAddStep(steps: readonly FormStep[]): boolean {
  return steps.length + 1 < MOST_STEPS;
}

// The step as its row shows it and its sheet opens it again, by the id it keeps in the form.
export function formStepOf(
  id: string,
  content: SubQuestContent,
  where: { words: string; picked: PickedPlace | null },
): FormStep {
  return {
    content,
    shown: {
      id,
      attending: false,
      title: content.title,
      startsAt: content.startsAt,
      endsAt: content.endsAt,
      place: shownPlace(where.words, where.picked),
      completion: 'by_time',
      cancelled: false,
      ended: false,
    },
  };
}

// The steps with `step` in place of the one of its id, or after them as a new one.
export function withStep(steps: readonly FormStep[], step: FormStep): FormStep[] {
  const at = steps.findIndex(({ shown }) => shown.id === step.shown.id);
  return at === -1 ? [...steps, step] : steps.map((held, index) => (index === at ? step : held));
}

export function withoutStep(steps: readonly FormStep[], id: string): FormStep[] {
  return steps.filter(({ shown }) => shown.id !== id);
}

// The rows of the steps not yet posted: none is next or behind.
export function formPlanOf(steps: readonly FormStep[], now: Date): PlanStepView[] {
  return steps.map(({ shown }) => ({
    subQuest: shown,
    time: shown.startsAt === null ? '' : stepWhen(shown.startsAt, shown.endsAt, now),
    place: shown.place?.label ?? '',
    next: false,
    over: false,
  }));
}

// A stored step's place sent back as it is, as replacing the step keeps only what is sent.
export function keptPlaceOf(place: SubQuest['place']): SubQuestPlace | undefined {
  if (place === null) {
    return undefined;
  }
  if (place.placeId !== null) {
    return { placeId: place.placeId };
  }
  if (place.latitude !== null && place.longitude !== null) {
    return { latitude: place.latitude, longitude: place.longitude, label: place.label };
  }
  return { label: place.label };
}

// A stored step as the form sends it back unchanged: its own end, none made up (PR 841's review).
export function storedContentOf(subQuest: SubQuest): SubQuestContent {
  const place = keptPlaceOf(subQuest.place);
  return {
    title: subQuest.title,
    startsAt: subQuest.startsAt,
    endsAt: storedEnd(subQuest.startsAt, subQuest.endsAt),
    ...(place === undefined ? {} : { place }),
  };
}

// The steps of an edited Quest the form changes (P06 ticket 199): every one not the event's, which follows the event,
// nor cancelled.
function ownSteps(quest: Pick<Quest, 'subQuests'>): SubQuest[] {
  return quest.subQuests.filter(({ attending, cancelled }) => !attending && !cancelled);
}

export function storedStepsOf(quest: Pick<Quest, 'subQuests'>): FormStep[] {
  return ownSteps(quest).map((subQuest) => ({ content: storedContentOf(subQuest), shown: subQuest }));
}

function instant(at: string | null): number | null {
  return at === null ? null : Date.parse(at);
}

// Whether a step sends as it is stored: its times as instants, whatever their spelling.
function sameContent(one: SubQuestContent, other: SubQuestContent): boolean {
  return (
    one.title === other.title &&
    instant(one.startsAt) === instant(other.startsAt) &&
    instant(one.endsAt) === instant(other.endsAt) &&
    JSON.stringify(one.place) === JSON.stringify(other.place)
  );
}

// A step added, changed, or cancelled by an edit.
export type StepChange = PlanChange | { cancel: string };

// What an edit's 일정 send (P06 ticket 199): the steps added, then those changed, such as moved to another 날짜, then
// those taken away, last, so that a Quest never stands without a step (the main server's LAST_SUB_QUEST).
export function stepChangesOf(quest: Pick<Quest, 'subQuests'>, steps: readonly FormStep[]): StepChange[] {
  const stored = ownSteps(quest);
  const ids = new Set(stored.map(({ id }) => id));
  const added = steps.filter(({ shown }) => !ids.has(shown.id)).map(({ content }) => ({ subQuestId: null, content }));
  const changed = steps.flatMap(({ shown, content }) => {
    const was = stored.find(({ id }) => id === shown.id);
    return was === undefined || sameContent(storedContentOf(was), content) ? [] : [{ subQuestId: was.id, content }];
  });
  const cancelled = stored
    .filter(({ id }) => !steps.some(({ shown }) => shown.id === id))
    .map(({ id }) => ({ cancel: id }));
  return [...added, ...changed, ...cancelled];
}

// The event's step of an edited Quest (P06 ticket 214), the one not cancelled.
function attendingOf(quest: Pick<Quest, 'subQuests'>): SubQuest | null {
  return quest.subQuests.find(({ attending, cancelled }) => attending && !cancelled) ?? null;
}

// The time the event's step of an edited Quest shows: none while its event gives only the day and none was set.
export function storedEventTimeOf(quest: Pick<Quest, 'subQuests'>): EventStepTime | null {
  const step = attendingOf(quest);
  if (step === null || step.startsAt === null || eventNoteOf(step).needsTime) {
    return null;
  }
  return { startsAt: step.startsAt, endsAt: step.endsAt };
}

// The time of the event's step sent by an edit, when the form changed it: its title and place stay the event's.
export function eventTimeChangeOf(quest: Pick<Quest, 'subQuests'>, form: Pick<PartyForm, 'eventTime'>): PlanChange[] {
  const step = attendingOf(quest);
  const time = form.eventTime;
  const was = storedEventTimeOf(quest);
  if (step === null || time === null) {
    return [];
  }
  if (
    was !== null &&
    instant(was.startsAt) === instant(time.startsAt) &&
    instant(was.endsAt) === instant(time.endsAt)
  ) {
    return [];
  }
  return [{ subQuestId: step.id, content: { title: step.title, startsAt: time.startsAt, endsAt: time.endsAt } }];
}

// The time of the event's step a new Quest sends after attending: none while it is the event's own.
export function ownEventTimeOf(form: Pick<PartyForm, 'event' | 'eventTime'>): EventStepTime | null {
  const { event, eventTime } = form;
  if (event === null || eventTime === null) {
    return null;
  }
  const same =
    instant(eventTime.startsAt) === instant(event.startsAt) && instant(eventTime.endsAt) === instant(event.endsAt);
  return same && event.timeOfDayKnown !== false ? null : eventTime;
}
