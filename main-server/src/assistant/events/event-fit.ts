/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { SHORTEST_STAY_SECONDS } from '../../travel/judgement-constants.js';
import { shownMinutes, type TravelMode, type TravelProvider } from '../../travel/travel.js';
import {
  apartFrom,
  byStart,
  clockOf,
  type DayItem,
  type FreeInterval,
  freeTimeOf,
  onDay,
} from '../free-time/free-time.js';
import { earliest, latest } from '../free-time/meal-fit.js';
import { MINUTE_MS, minutesBetween, originOf, type PersonPart } from '../gathering/gathering.js';
import { STEP_LENGTH_SECONDS } from '../../quests/step-end.js';
import { isDateOnly, overAt } from './event-times.js';

// Which Global Events of a day the asker can attend between their items, and how. A way counts its shown minutes, as
// a meal's plan does, so every time of a plan is a whole minute when the event's are.

export interface DayEvent {
  id: string;
  title: string;
  start: Date;
  end: Date | null;
  // Null when the event's place is no Place of the list.
  placeId: string | null;
  // The event's own words for its place.
  place: string | null;
  // An event over several days on one of them (`openOn`): its whole span, while start and end are that day's hours.
  span?: { start: Date; end: Date | null };
  // A 파티's step read as an event (quest-fit.ts), which keeps a step's reading: with no end it lasts the shortest stay
  // from its start and is under way after it, not a Global Event's start alone.
  step?: true;
  // The Global Event it is, or a 파티's step is for, whose steps of the asker's own are left out of their day
  // (`apartFrom`); absent for a step of a Quest of one's own.
  globalEventId?: string;
}

export type PlacedEvent = DayEvent & { placeId: string };

export interface Way {
  minutes: number;
  mode: TravelMode;
}

export interface EventPlan {
  event: PlacedEvent;
  // Under way when the asker can first be there, not started then, or lying over one of their items.
  state: 'under-way' | 'not-started' | 'clash';
  // When the asker is there.
  start: Date;
  end: Date;
  stayMinutes: number;
  origin: PersonPart['origin'];
  // The way there and when they set out, null when the origin is unknown.
  there: Way | null;
  leaveAt: Date | null;
  // The item after and the way on to its Place, null when it has none. Null when nothing follows, and for a clash.
  next: { item: DayItem; way: Way | null } | null;
  leaveBy: Date | null;
  // The item it lies over.
  clash: DayItem | null;
}

export type DropReason = { kind: 'late'; arriveAt: Date } | { kind: 'short'; minutes: number };

export interface EventDrop {
  event: PlacedEvent;
  reason: DropReason;
}

export interface EventDay {
  items: readonly DayItem[];
  date: string;
  // A whole minute.
  now: Date;
  locationPlaceId: string | null;
  events: readonly DayEvent[];
}

export interface EventPlanning {
  // Where the asker sets out from now or next, and the item that ends that stretch, for the chips.
  first: { origin: PersonPart['origin']; next: DayItem | null } | null;
  plans: EventPlan[];
  dropped: EventDrop[];
}

const SHORTEST_STAY_MINUTES = SHORTEST_STAY_SECONDS / 60;

export const plusMinutes = (at: Date, count: number): Date => new Date(at.getTime() + count * MINUTE_MS);

// An event with no end of its own (P05 ticket 103): a start alone, or a day with no time of day. It is attended for up
// to an hour, as a step with a start alone lasts (P06 ticket 86), from its start or when the asker is there.
const hasNoEnd = (event: DayEvent): boolean => event.step !== true && (event.end === null || isDateOnly(event));
const STAY_MINUTES = STEP_LENGTH_SECONDS / 60;

// Until when the asker stays when there from `start`: its end, else an hour.
function stayEnd(event: DayEvent, start: Date): Date {
  if (hasNoEnd(event)) {
    return plusMinutes(start, STAY_MINUTES);
  }
  return event.end ?? plusMinutes(event.start, SHORTEST_STAY_MINUTES);
}

// When it is over: a step with no end at the end of its shortest stay, else as the one rule says.
const overOf = (event: DayEvent): Date => (event.step === true ? stayEnd(event, event.start) : overAt(event));

// Whether the event is over at `now`, which no plan can then attend: one with a start alone is over only with its day.
export const hasEnded = (event: DayEvent, now: Date): boolean => overOf(event) <= now;

export function wayAt(from: string, to: string, departure: Date, travel: TravelProvider): Way {
  if (from === to) {
    return { minutes: 0, mode: 'walk' };
  }
  const { seconds, mode } = travel.travel(from, to, departure);
  return { minutes: shownMinutes(seconds), mode };
}

// The way to be somewhere by a time: the shuttle or the walk of a departure by which the walk would still be in time.
export function wayBy(from: string, to: string, arriveBy: Date, travel: TravelProvider): Way {
  return wayAt(from, to, new Date(arriveBy.getTime() - travel.walkingSeconds(from, to) * 1000), travel);
}

export interface Attempt extends Omit<EventPlan, 'clash'> {
  arriveAt: Date;
  fits: boolean;
}

function nextOf(event: PlacedEvent, item: DayItem | null, travel: TravelProvider): EventPlan['next'] {
  if (item === null) {
    return null;
  }
  return { item, way: item.placeId === null ? null : wayBy(event.placeId, item.placeId, item.start, travel) };
}

// How the asker could attend the event from one stretch of Free Time.
export function attempt(event: PlacedEvent, stretch: FreeInterval, day: EventDay, travel: TravelProvider): Attempt {
  const origin = originOf({ locationPlaceId: day.locationPlaceId, ownQuests: true }, stretch, day.now);
  const first = origin === null ? null : wayAt(origin.placeId, event.placeId, stretch.start, travel);
  const arriveAt = plusMinutes(stretch.start, first?.minutes ?? 0);
  const late = arriveAt > event.start;
  // One with no end of its own is never under way: it is told by its start or its day alone.
  const underWay = late && !hasNoEnd(event);
  // Before the start they set out as late as still has them there at the start.
  const there = origin === null || late ? first : wayBy(origin.placeId, event.placeId, event.start, travel);
  const next = nextOf(event, stretch.next, travel);
  const leaveBy = next === null ? null : plusMinutes(next.item.start, -(next.way?.minutes ?? 0));
  const start = late ? arriveAt : event.start;
  const end = earliest([stayEnd(event, start), overOf(event), leaveBy ?? stretch.end]);
  const stayMinutes = Math.floor(minutesBetween(start, end));
  const fits = late || event.end === null || hasNoEnd(event) ? stayMinutes >= SHORTEST_STAY_MINUTES : stayMinutes > 0;
  return {
    event,
    state: underWay ? 'under-way' : 'not-started',
    start,
    end,
    stayMinutes,
    origin,
    there,
    leaveAt: there === null ? null : late ? stretch.start : plusMinutes(event.start, -there.minutes),
    next,
    leaveBy,
    arriveAt,
    fits,
  };
}

// The first item that lies over what is left of the event.
// A day with no time of day lies over nothing: it can be seen whenever the asker is free.
function clashOf(event: PlacedEvent, { items, now }: EventDay): DayItem | null {
  if (hasNoEnd(event) && isDateOnly(event)) {
    return null;
  }
  const from = latest([event.start, now]);
  const until = stayEnd(event, event.start);
  return items.toSorted(byStart).find(({ start, end }) => start < until && end > from) ?? null;
}

// A clash is planned as if the asker went from where they are now or next.
function clashPlan(
  event: PlacedEvent,
  clash: DayItem,
  first: FreeInterval | undefined,
  day: EventDay,
  travel: TravelProvider,
): EventPlan {
  const origin =
    first === undefined ? null : originOf({ locationPlaceId: day.locationPlaceId, ownQuests: true }, first, day.now);
  const start = latest([event.start, day.now]);
  const end = stayEnd(event, start);
  const there = origin === null ? null : wayBy(origin.placeId, event.placeId, start, travel);
  return {
    event,
    state: 'clash',
    start,
    end,
    stayMinutes: Math.floor(minutesBetween(start, end)),
    origin,
    there,
    leaveAt: there === null ? null : plusMinutes(start, -there.minutes),
    next: null,
    leaveBy: null,
    clash,
  };
}

function dropOf(event: PlacedEvent, best: Attempt | undefined): EventDrop {
  if (best !== undefined && best.state === 'under-way' && event.end === null) {
    return { event, reason: { kind: 'late', arriveAt: best.arriveAt } };
  }
  return { event, reason: { kind: 'short', minutes: Math.max(0, best?.stayMinutes ?? 0) } };
}

function fitOne(
  event: PlacedEvent,
  stretches: readonly FreeInterval[],
  day: EventDay,
  travel: TravelProvider,
): EventPlan | EventDrop {
  const attempts = stretches
    .filter(({ start, end }) => start < overOf(event) && end > event.start)
    .map((stretch) => attempt(event, stretch, day, travel));
  const best = attempts.toSorted((a, b) => Number(b.fits) - Number(a.fits) || b.stayMinutes - a.stayMinutes)[0];
  if (best !== undefined && best.fits) {
    const { arriveAt: _arriveAt, fits: _fits, ...plan } = best;
    return { ...plan, clash: null };
  }
  const clash = clashOf(event, day);
  return clash === null ? dropOf(event, best) : clashPlan(event, clash, stretches[0], day, travel);
}

const byTitle = (a: EventPlan, b: EventPlan): number =>
  a.event.title < b.event.title ? -1 : Number(a.event.title > b.event.title);

// An event that runs over more than one day, such as an exhibition of weeks: it can be seen at any time of its hours,
// so it comes after the events of the day, which have their own time.
// It is over several days when it lasts a day or more: an evening event that ends after midnight is of its day
// (PR 828's review).
const runsOver = (event: DayEvent): boolean => {
  const { start, end } = event.span ?? event;
  return end !== null && end.getTime() - start.getTime() >= DAY_MS;
};

const DAY_MS = 24 * 60 * MINUTE_MS;

// The event as it is open on that day. One over several days is open each day within its hours, read from its start's
// and its end's clock (an exhibition published 11/06 10:00 to 11/27 18:00 is open 10:00 to 18:00), and keeps its whole
// span; one whose hours cross midnight, or of one day, is as it is. Null when it is not open that day at all.
// Daily hours hold for one that spans a working day, opening before noon (a fair 10:00 to 18:00 over two days); one that
// opens later, such as a hackathon from 18:00 to 20:00 the next day, runs on through the night (PR 828's review).
export function openOn(event: DayEvent, date: string): DayEvent | null {
  const { start, end } = event;
  // Beyond two days the length tells; up to two, only an opening before noon does (PR 828's review).
  const long = end !== null && end.getTime() - start.getTime() > 2 * DAY_MS;
  if (end === null || !runsOver(event) || (!long && clockOf(start) >= '12:00') || clockOf(end) <= clockOf(start)) {
    return event;
  }
  const from = latest([start, onDay(date, clockOf(start))]);
  const until = earliest([end, onDay(date, clockOf(end))]);
  return until > from ? { ...event, start: from, end: until, span: { start, end } } : null;
}

// The plans that fit, read as a day is read: the events of the day by when the asker is there, soonest first, then
// those that run over several days the same way; at one time the longer stay first, then the title. Those that clash
// come last, by start.
function byOrder(a: EventPlan, b: EventPlan): number {
  const clashing = Number(a.state === 'clash') - Number(b.state === 'clash');
  const over = a.state === 'clash' ? 0 : Number(runsOver(a.event)) - Number(runsOver(b.event));
  const sooner = a.start.getTime() - b.start.getTime();
  const longer = a.state === 'clash' ? 0 : b.stayMinutes - a.stayMinutes;
  return clashing || over || sooner || longer || byTitle(a, b);
}

export function fitEvents(day: EventDay, travel: TravelProvider): EventPlanning {
  const stretches = freeTimeOf(day.items, day.date, day.now);
  // Each event over the asker's day apart from their own steps for it, which an event they attend would lie over.
  const fitApart = (event: PlacedEvent): EventPlan | EventDrop => {
    const items = apartFrom(day.items, event.globalEventId);
    const own = items === day.items ? stretches : freeTimeOf(items, day.date, day.now);
    return fitOne(event, own, { ...day, items }, travel);
  };
  const fitted = day.events
    .flatMap((event) => openOn(event, day.date) ?? [])
    .filter((event): event is PlacedEvent => event.placeId !== null && !hasEnded(event, day.now))
    .map((event) => fitApart(event));
  const [stretch] = stretches;
  return {
    first:
      stretch === undefined
        ? null
        : {
            origin: originOf({ locationPlaceId: day.locationPlaceId, ownQuests: true }, stretch, day.now),
            next: stretch.next,
          },
    plans: fitted.filter((each): each is EventPlan => 'state' in each).toSorted(byOrder),
    dropped: fitted.filter((each): each is EventDrop => !('state' in each)),
  };
}
