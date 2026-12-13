/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { itemClock } from '../free-time/item-words.js';
import { itemKind } from '../free-time/item-words.js';
import { type Position } from '../../common/geometry.js';
import { type PlaceDto } from '../../places/dto/place.dto.js';
import { type EventsInput, type MapScene, type PlacePoint, type TimeBand } from '../dto/answer.dto.js';
import { apartFrom, clockOf, type DayItem } from '../free-time/free-time.js';
import { type AnswerPerson, placeLabelOf, withAnd } from '../gathering/answer-words.js';
import { skippedBand } from '../free-time/left-out-classes.js';
import { busyIn, busyLabel } from '../gathering/meal-scene.js';
import { fixedRange } from '../free-time/band-range.js';
import { koreaDate, koreaTime, shortDate } from '../korea-time.js';
import { type EventPlan, type EventPlanning, type PlacedEvent, type Way } from './event-fit.js';
import { isDateOnly } from './event-times.js';

// What the map draws of an event's plan, its time band, and how its Places are called.

// What the naming, the scene, and the band read: who asks, when, and the Places.
export interface NamingArgs {
  now: Date;
  asker: AnswerPerson;
  placeOf: (placeId: string) => PlaceDto;
}

export interface EventAnswerArgs extends NamingArgs {
  input: EventsInput;
  planning: EventPlanning;
}

export const itemWord = (item: DayItem): string => itemKind(item);

export const byWord = ({ mode }: Way): string => (mode === 'shuttle' ? '셔틀로' : '걸어서');

// A route or a part says the shuttle, and nothing for a walk.
export const modeOf = (way: Way | null): { mode?: 'shuttle' } => (way?.mode === 'shuttle' ? { mode: 'shuttle' } : {});

// How Places are called: a Place by placeLabelOf, the event's by its own words.
export class EventNaming<Args extends NamingArgs = EventAnswerArgs> {
  constructor(readonly args: Args) {}

  placeLabel(placeId: string): string {
    return placeLabelOf(this.args.placeOf(placeId));
  }

  position(placeId: string): Position {
    const { latitude, longitude } = this.args.placeOf(placeId);
    return { latitude, longitude };
  }

  placePoint(placeId: string): PlacePoint {
    return { placeId, label: this.placeLabel(placeId), ...this.position(placeId) };
  }

  eventWords({ place, placeId }: PlacedEvent): string {
    return place ?? this.placeLabel(placeId);
  }

  eventPoint(event: PlacedEvent): PlacePoint {
    return { placeId: event.placeId, label: this.eventWords(event), ...this.position(event.placeId) };
  }
}

function scenePeople({ origin, there }: EventPlan, naming: EventNaming<NamingArgs>): MapScene['people'] {
  if (origin === null) {
    return [];
  }
  const { userId, name, position } = naming.args.asker;
  const exact = origin.basis === 'location' ? position : null;
  return [
    {
      userId,
      name,
      me: true,
      at: exact ?? naming.position(origin.placeId),
      source: exact === null ? 'timetable' : 'exact',
      tag: there !== null && there.minutes > 0 ? `나 · ${there.minutes}분` : '나',
    },
  ];
}

function scenePlaces({ event, next }: EventPlan, naming: EventNaming<NamingArgs>): MapScene['places'] {
  const places: MapScene['places'] = [{ place: naming.eventPoint(event), role: 'pick', tag: event.title }];
  const nextPlaceId = next?.item.placeId ?? null;
  if (next !== null && nextPlaceId !== null) {
    const clock = itemClock(clockOf(next.item.start), next.item);
    places.push({
      place: naming.placePoint(nextPlaceId),
      role: 'next',
      tag: `${clock} · ${naming.placeLabel(nextPlaceId)}`,
    });
  }
  return places;
}

// The asker's way there, and on to their next item.
function sceneRoutes({ event, origin, there, next }: EventPlan, naming: EventNaming<NamingArgs>): MapScene['routes'] {
  const { userId } = naming.args.asker;
  const to = naming.position(event.placeId);
  const routes: MapScene['routes'] = [];
  if (origin !== null && there !== null) {
    routes.push({
      userId,
      role: 'me',
      from: naming.position(origin.placeId),
      to,
      minutes: there.minutes,
      ...modeOf(there),
    });
  }
  const nextPlaceId = next?.item.placeId ?? null;
  if (next !== null && next.way !== null && nextPlaceId !== null) {
    const { way } = next;
    routes.push({
      userId,
      role: 'next',
      from: to,
      to: naming.position(nextPlaceId),
      minutes: way.minutes,
      ...modeOf(way),
    });
  }
  return routes.filter(({ minutes }) => minutes > 0);
}

// An event's own times: "06:00–08:00", "06:00 시작" with no end, and its day alone, "11/30(월)" or "11/06(금)–12/27(일)",
// on a day with no time of day (P05 ticket 103).
export function eventTimes(event: { start: Date; end: Date | null; span?: { start: Date; end: Date | null } }): string {
  const { start, end } = event;
  if (isDateOnly(event)) {
    const whole = event.span ?? event;
    const first = shortDate(koreaDate(whole.start));
    const last = whole.end === null ? first : shortDate(koreaDate(whole.end));
    return last === first ? first : `${first}–${last}`;
  }
  return end === null ? `${clockOf(start)} 시작` : `${clockOf(start)}–${clockOf(end)}`;
}

// The flag of an event under way gives its own times, not the asker's arrival, which would read as its start. The
// flag carries no day: the app writes the day beside the place's flag itself (P04 ticket 02), and the lines carry it.
// The pick's mark shows the title from its tag, so the flag is the second line: the time and the place, never the
// title again. A day with no time of day has no time on its flag: its place alone.
function flagText({ event, start }: EventPlan, naming: EventNaming<NamingArgs>): string {
  const place = naming.eventWords(event);
  if (isDateOnly(event)) {
    return place;
  }
  const times = event.start < start ? eventTimes(event) : clockOf(start);
  return `${times} · ${place}`;
}

export function sceneOf(plan: EventPlan, naming: EventNaming<NamingArgs>): MapScene {
  const { event } = plan;
  return {
    people: scenePeople(plan, naming),
    places: scenePlaces(plan, naming),
    routes: sceneRoutes(plan, naming),
    flags: [{ at: naming.position(event.placeId), text: flagText(plan, naming), role: 'place' }],
  };
}

// Around the event's time, which is fixed (`fixedRange`): the asker's lane, then the others', the asker's Classes left
// out, and the time they are there.
export function bandOf(
  plan: EventPlan,
  naming: EventNaming<NamingArgs>,
  others: readonly AnswerPerson[] = [],
): TimeBand {
  const { state, start, end, stayMinutes, clash } = plan;
  const { now, asker } = naming.args;
  const { from, until } = fixedRange(now, { start, end });
  const { event } = plan;
  // One with no end of its own is told as everywhere else (P05 ticket 103): its start alone, or its day.
  const span = event.end === null || isDateOnly(event) ? eventTimes(event) : `${clockOf(start)}–${clockOf(end)}`;
  return {
    range: { startAt: koreaTime(from), endAt: koreaTime(until) },
    now: koreaTime(now),
    lanes: [{ ...asker, name: '나' }, ...others].map(({ userId, name, items }) => ({
      userId,
      name,
      busy: busyIn(apartFrom(items, event.globalEventId), from, until, (placeId) => naming.placeLabel(placeId)),
    })),
    ...skippedBand(asker.skipped, (item) => busyLabel(item, (placeId) => naming.placeLabel(placeId))),
    startAt: koreaTime(start),
    endAt: koreaTime(end),
    text:
      state === 'clash' && clash !== null
        ? `${span} · ${withAnd(itemWord(clash))} 겹쳐요`
        : event.end === null || isDateOnly(event)
          ? span
          : `${span} · ${stayMinutes}분`,
  };
}
