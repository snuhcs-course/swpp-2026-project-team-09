/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ItemKind, itemKind } from '../free-time/item-words.js';
import { type DayItem, freeTimeOf, type FreeInterval, startOfDay } from '../free-time/free-time.js';
import { MINUTE_MS, originOf } from '../gathering/gathering.js';
import { clockOfMinutes, minutesOfClock } from './booking-rules.js';
import { type LibrarySpace } from './catalogue.js';

// The time of a seat asked for today without a start, filled from when the User arrives at 관정관.

export interface SeatFacts {
  // Today in Korea.
  date: string;
  now: Date;
  items: readonly DayItem[];
  // The Place of the position the request holds, or null.
  locationPlaceId: string | null;
  // Null when 관정관 is not among the Places.
  kwanjeongPlaceId: string | null;
  // Whole minutes on foot between two Places.
  walkingMinutes: (fromPlaceId: string, toPlaceId: string) => number;
}

export type SeatSpace = Pick<LibrarySpace, 'stepMinutes' | 'minMinutes' | 'maxMinutes'> & {
  hours: NonNullable<LibrarySpace['hours']>;
};

export interface NamedLength {
  minutes?: number | undefined;
  end?: string | undefined;
}

export interface Arrival {
  at: string;
  // The space's opening, which an arrival before it waits for.
  opensAt: string;
  fromPlaceId: string | null;
  walkMinutes: number | null;
}

export interface SeatFill {
  arrival: Arrival;
  start: string;
  minutes?: number;
  end?: string;
  note: string;
}

export interface LeaveBy {
  at: string;
  for: ItemKind;
  start: string;
}

// A filled seat's arrival on its card: when the User reaches 관정관, their walk, and the label of the Place they set out
// from.
export interface SeatArrival {
  at: string;
  walkMinutes: number;
  from: string;
}

// Minutes of the day in Korea, a part of a minute counted as a whole one.
function minutesOfDay(date: string, at: Date): number {
  return Math.ceil((at.getTime() - startOfDay(date).getTime()) / MINUTE_MS);
}

function arrivalIn(
  { date, now, locationPlaceId, kwanjeongPlaceId, walkingMinutes }: SeatFacts,
  interval: FreeInterval,
  opensAt: string,
): Arrival {
  const ready = minutesOfDay(date, interval.start);
  const origin = originOf({ locationPlaceId, ownQuests: true }, interval, now);
  if (origin === null || kwanjeongPlaceId === null) {
    return { at: clockOfMinutes(ready), opensAt, fromPlaceId: null, walkMinutes: null };
  }
  const walk = origin.placeId === kwanjeongPlaceId ? 0 : walkingMinutes(origin.placeId, kwanjeongPlaceId);
  return { at: clockOfMinutes(ready + walk), opensAt, fromPlaceId: origin.placeId, walkMinutes: walk };
}

// The seat's start for an arrival: the arrival on the space's step, not before it opens.
function startFor(arrival: Arrival, { hours, stepMinutes }: SeatSpace): number {
  return Math.max(minutesOfClock(hours.open), Math.ceil(minutesOfClock(arrival.at) / stepMinutes) * stepMinutes);
}

// Whether the shortest booking starting then fits before the space closes, before an end the User named, and before the
// User leaves 관정관 for the item that ends the free time.
function usableIn(
  { date, kwanjeongPlaceId, walkingMinutes }: SeatFacts,
  interval: FreeInterval,
  start: number,
  { hours, minMinutes }: SeatSpace,
  end: string | undefined,
): boolean {
  const { next } = interval;
  const bounds = [minutesOfClock(hours.close), ...(end === undefined ? [] : [minutesOfClock(end)])];
  if (next !== null) {
    const walk =
      next.placeId === null || kwanjeongPlaceId === null || next.placeId === kwanjeongPlaceId
        ? 0
        : walkingMinutes(kwanjeongPlaceId, next.placeId);
    bounds.push(minutesOfDay(date, interval.end) - walk);
  }
  return start + minMinutes <= Math.min(...bounds);
}

// The arrival in the first free time in which the seat can be used: a gap shorter than the shortest booking before the
// next item, such as 15 minutes between two Classes, is passed over, as is a free time past an end the User named. With
// none usable, the first free time, or now: a named end then keeps the seat in the first gap, as the User asked.
function arrivalOf(facts: SeatFacts, space: SeatSpace, end: string | undefined): Arrival {
  const opensAt = space.hours.open;
  const free = freeTimeOf(facts.items, facts.date, facts.now);
  const usable = free.find((interval) =>
    usableIn(facts, interval, startFor(arrivalIn(facts, interval, opensAt), space), space, end),
  );
  const first: FreeInterval = usable ?? free[0] ?? { start: facts.now, end: facts.now, previous: null, next: null };
  return arrivalIn(facts, first, opensAt);
}

function beforeOpening({ at, opensAt }: Arrival): boolean {
  return minutesOfClock(at) < minutesOfClock(opensAt);
}

// When the User sits down: the arrival, or the opening for an arrival before it.
export function seatedAt({ arrival }: Pick<SeatFill, 'arrival'>): string {
  return beforeOpening(arrival) ? arrival.opensAt : arrival.at;
}

// With no Place to set out from, the seat fills from now, or after an item without a Place from the seat's own start,
// the next step after the item's end (PR 848's reviews: "지금부터" for a seat filled from 15:00, and "13:45부터" over a
// seat from 14:00).
function noteOf(arrival: Arrival, named: boolean, nowMinutes: number, start: string): string {
  const ready = minutesOfClock(arrival.at) > nowMinutes ? `${start}부터` : '지금부터';
  const from = beforeOpening(arrival)
    ? `${arrival.opensAt} 열 때부터`
    : arrival.fromPlaceId === null
      ? ready
      : `${arrival.at} 도착에 맞춰`;
  return `${from} ${named ? '' : '최대 시간으로 '}채웠어요`;
}

export function fillSeat(facts: SeatFacts, space: SeatSpace, { minutes, end }: NamedLength): SeatFill {
  const arrival = arrivalOf(facts, space, end);
  const { stepMinutes } = space;
  const start = startFor(arrival, space);
  const named = minutes !== undefined || end !== undefined;
  const note = noteOf(arrival, named, minutesOfDay(facts.date, facts.now), clockOfMinutes(start));
  if (named) {
    return { arrival, start: clockOfMinutes(start), ...(minutes === undefined ? { end } : { minutes }), note };
  }
  const untilClose = Math.min(space.maxMinutes, minutesOfClock(space.hours.close) - start);
  // A start too late for the shortest booking keeps that length, so that the hours refuse it.
  const longest = Math.max(space.minMinutes, Math.floor(untilClose / stepMinutes) * stepMinutes);
  return { arrival, start: clockOfMinutes(start), minutes: longest, note };
}

// When to leave 관정관 for the first item with a Place that starts at or after the arrival and before the booking ends.
// None when that time is not later than the arrival: the seat could not be used before the item.
export function leaveByOf(facts: SeatFacts, arrival: string, bookingEnd: string): LeaveBy | null {
  const { date, items, kwanjeongPlaceId, walkingMinutes } = facts;
  const from = minutesOfClock(arrival);
  const until = minutesOfClock(bookingEnd);
  const next = items
    .flatMap(({ start, placeId, isClass }) => {
      const minutes = minutesOfDay(date, start);
      return placeId !== null && minutes >= from && minutes < until ? [{ minutes, placeId, isClass }] : [];
    })
    .toSorted((a, b) => a.minutes - b.minutes)[0];
  if (next === undefined || kwanjeongPlaceId === null) {
    return null;
  }
  const walk = next.placeId === kwanjeongPlaceId ? 0 : walkingMinutes(kwanjeongPlaceId, next.placeId);
  if (next.minutes - walk <= from) {
    return null;
  }
  return {
    at: clockOfMinutes(next.minutes - walk),
    for: itemKind(next),
    start: clockOfMinutes(next.minutes),
  };
}

// The card's arrival; none when where the User sets out from is not known, the seat then being filled from now.
export function cardArrival(
  { arrival }: Pick<SeatFill, 'arrival'>,
  placeLabel: (placeId: string) => string | null,
): SeatArrival | null {
  const from = arrival.fromPlaceId === null ? null : placeLabel(arrival.fromPlaceId);
  if (from === null || arrival.walkMinutes === null) {
    return null;
  }
  return { at: arrival.at, walkMinutes: arrival.walkMinutes, from };
}

// The words of a filled seat: when the User arrives and the booking starts, and when to leave for what follows. The
// booking runs past that time, so the words say how to end it then, and the two times do not read as a contradiction.
export function filledWords(fill: SeatFill, leaveBy: LeaveBy | null, end: string): string {
  const { arrival, start } = fill;
  const arriving = beforeOpening(arrival)
    ? `${arrival.opensAt} 열 때부터예요. `
    : arrival.at === start
      ? `${arrival.at}에 도착해요. `
      : `${arrival.at}에 도착해 ${start}부터예요. `;
  if (leaveBy === null) {
    return arriving;
  }
  return `${arriving}${leaveBy.start} ${leaveBy.for}이라 ${leaveBy.at}엔 나서요. ${end}까지 쓰지 않으면 끝 시간을 당겨요. `;
}
