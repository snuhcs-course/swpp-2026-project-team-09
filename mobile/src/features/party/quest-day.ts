/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { SubQuestContent, SubQuestPlace } from '@/api/room-types';
import type { Quest, SubQuest } from '@/api/types';
import { now } from '@/clock';
import { onDayOf } from '@/features/quests/plan-days';
import { koreaDaysAfter } from '@/korea-time';
import { type FormEvent, type PartyForm, type PlanChange, storedEnd } from './making';
import { rangeWithEnd } from './time-range';

// A Quest's one day (P06 ticket 180): an event's day for the form, the form moved to another 날짜, and the steps an
// edit moves there.

// The Quest's day for an event: its first day, or today for one already going on, as the events list keeps an event
// until it ends (the review of PR 987): a Quest on a day that has passed would be over at once.
function eventDay(event: FormEvent, today: Date): string {
  return koreaDaysAfter(today, new Date(event.startsAt)) < 0 ? today.toISOString() : event.startsAt;
}

// A chosen event gives its start and its day, to which the steps added move, and leaves the title to the User.
// Taking the event away clears the time, except in an edit, and keeps the day.
export function withEvent(form: PartyForm, event: FormEvent | null, editing = false, today = now()): PartyForm {
  if (event === null) {
    return editing ? { ...form, event } : { ...form, event, startsAt: null, endsAt: null };
  }
  if (editing) {
    return { ...form, event, ...rangeWithEnd(event.startsAt, event.endsAt) };
  }
  return { ...withDay(form, eventDay(event, today)), event, ...rangeWithEnd(event.startsAt, event.endsAt) };
}

function moved(instant: string | null, dayAt: string): string | null {
  return instant === null ? null : onDayOf(instant, dayAt);
}

// The form on another day (P06 ticket 180): its time and every step's move there, at the same clock.
export function withDay(form: PartyForm, dayAt: string): PartyForm {
  return {
    ...form,
    day: dayAt,
    startsAt: moved(form.startsAt, dayAt),
    endsAt: moved(form.endsAt, dayAt),
    steps: form.steps.map(({ content, shown }) => ({
      content: { ...content, startsAt: moved(content.startsAt, dayAt), endsAt: moved(content.endsAt, dayAt) },
      shown: { ...shown, startsAt: moved(shown.startsAt, dayAt), endsAt: moved(shown.endsAt, dayAt) },
    })),
  };
}

// 날짜 taken away (P06 ticket 192): the day goes, and with it the times on it, of the form and of every step added. A
// new Quest with a day needs a time, so a day picked by mistake needs a way out.
export function withoutDay(form: PartyForm): PartyForm {
  return {
    ...form,
    day: null,
    startsAt: null,
    endsAt: null,
    steps: form.steps.map(({ content, shown }) => ({
      content: { ...content, startsAt: null, endsAt: null },
      shown: { ...shown, startsAt: null, endsAt: null },
    })),
  };
}

function endOn(instant: string | null, dayAt: string): string | null {
  return instant === null ? null : onDayOf(instant, dayAt);
}

// The steps an edit moves when 날짜 changed (P06 ticket 180): each timed one not the event's, which keeps the event's.
export function dayMovesOf(quest: Pick<Quest, 'subQuests'>, dayAt: string | null): PlanChange[] {
  const first = quest.subQuests.find(({ startsAt }) => startsAt !== null)?.startsAt ?? null;
  if (dayAt === null || first === null || Date.parse(onDayOf(first, dayAt)) === Date.parse(first)) {
    return [];
  }
  return quest.subQuests.flatMap((subQuest) => {
    if (subQuest.attending || subQuest.startsAt === null || subQuest.cancelled) {
      return [];
    }
    const { startsAt, endsAt } = subQuest;
    const place = keptPlaceOf(subQuest.place);
    const content: SubQuestContent = {
      title: subQuest.title,
      startsAt: onDayOf(startsAt, dayAt),
      endsAt: endOn(storedEnd(startsAt, endsAt), dayAt),
      ...(place === undefined ? {} : { place }),
    };
    return [{ subQuestId: subQuest.id, content }];
  });
}

// A stored step's place sent back as it is, as replacing the step keeps only what is sent.
function keptPlaceOf(place: SubQuest['place']): SubQuestPlace | undefined {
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
