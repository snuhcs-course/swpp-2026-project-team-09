/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { now } from '@/clock';
import { onDayOf } from '@/features/quests/plan-days';
import { startingTimeOf } from '@/features/quests/event-step';
import { koreaDaysAfter } from '@/korea-time';
import type { FormEvent, PartyForm } from './making';
import { rangeWithEnd } from './time-range';

// A Quest's one day (P06 ticket 180): an event's day for the form, and the form moved to another 날짜 with its steps.

// The Quest's day for an event: its first day, or today for one already going on, as the events list keeps an event
// until it ends (the review of PR 987): a Quest on a day that has passed would be over at once.
function eventDay(event: FormEvent, today: Date): string {
  return koreaDaysAfter(today, new Date(event.startsAt)) < 0 ? today.toISOString() : event.startsAt;
}

// A chosen event gives its start and its day, to which the steps added move, and its step's time (P06 ticket 214), and
// leaves the title to the User.
// Taking the event away clears the time, except in an edit, and keeps the day.
export function withEvent(form: PartyForm, event: FormEvent | null, editing = false, today = now()): PartyForm {
  if (event === null) {
    return editing ? { ...form, event } : { ...form, event, startsAt: null, endsAt: null, eventTime: null };
  }
  if (editing) {
    return { ...form, event, ...rangeWithEnd(event.startsAt, event.endsAt) };
  }
  const eventTime = startingTimeOf(event);
  return { ...withDay(form, eventDay(event, today)), event, ...rangeWithEnd(event.startsAt, event.endsAt), eventTime };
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
