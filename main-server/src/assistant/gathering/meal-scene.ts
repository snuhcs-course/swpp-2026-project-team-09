/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { itemClock, itemKind } from '../free-time/item-words.js';
import { type MapScene, type TimeBand } from '../dto/answer.dto.js';
import { byStart, clockOf, type DayItem } from '../free-time/free-time.js';
import { type Interval, mealWindow } from '../free-time/meal-fit.js';
import { bandRange, mealBounds, mealReach, windowHolds } from '../free-time/band-range.js';
import { overlapBand, ownStart, planOverlaps } from '../free-time/hand-overlap.js';
import { keptSpan, leaveOf } from '../free-time/kept-span.js';
import { handFromOf } from './plan-conditions.js';
import { koreaTime } from '../korea-time.js';

const MINUTE_MS = 60_000;
import {
  type GatheringNaming,
  itemAt,
  mergingLegs,
  modeOf,
  type Naming,
  type OtherFriend,
  wayOn,
  withAnd,
} from './answer-words.js';
import { type GatheringFit, minutesSaid, type PersonPart } from './gathering.js';
import { freedReach } from './meal-plan-parts.js';
import { skippedBand } from '../free-time/left-out-classes.js';
import { type SetOut, setOutOf } from './other-friends.js';

// What the map draws of a plan, and its time band.

function scenePerson({ personId, origin, walkMinutes }: PersonPart, naming: GatheringNaming): MapScene['people'] {
  if (origin === null) {
    return [];
  }
  const person = naming.personOf(personId);
  const located = origin.basis === 'location';
  // A Friend the asker sees only at the building has a location Place and no position.
  const exact = located ? person.position : null;
  const label = person.me ? '나' : person.name;
  return [
    {
      userId: person.userId,
      name: person.name,
      me: person.me,
      at: exact ?? naming.position(origin.placeId),
      source: exact === null ? (located ? 'building' : 'timetable') : 'exact',
      tag: walkMinutes !== null && walkMinutes > 0 ? `${label} · ${walkMinutes}분` : label,
    },
  ];
}

function scenePlaces(fit: GatheringFit, naming: GatheringNaming): MapScene['places'] {
  const { gathering } = naming.args;
  const places: MapScene['places'] = [
    { place: naming.labelledPoint(fit.placeId, fit.key), role: 'pick', tag: fit.key },
  ];
  for (const other of gathering.fits) {
    if (other !== fit) {
      places.push({ place: naming.labelledPoint(other.placeId, other.key), role: 'candidate', tag: other.key });
    }
  }
  for (const drop of gathering.dropped) {
    const tag = `${drop.key} · ${naming.dropReason(drop)}`;
    places.push({ place: naming.labelledPoint(drop.placeId, drop.key), role: 'dropped', tag });
  }
  const next = fit.parts[0]?.next ?? null;
  if (next !== null && next.placeId !== null) {
    const clock = itemClock(
      clockOf(shownStartOf(naming, next)),
      itemAt(naming.asker.items, next) ?? { isClass: false },
    );
    const tag = `${clock} · ${naming.placeLabel(next.placeId)}`;
    places.push({ place: naming.placePoint(next.placeId), role: 'next', tag });
  }
  if (fit.meeting !== null) {
    places.push({ place: naming.placePoint(fit.meeting.placeId), role: 'meeting', tag: null });
  }
  return places;
}

// A merging Friend to the meeting, the asker on to the place, a Friend who does not merge to the place, and the asker
// on to their next item.
function routes({ placeId, meeting, parts }: GatheringFit, naming: GatheringNaming): MapScene['routes'] {
  const [mine, ...theirs] = parts;
  const to = naming.position(placeId);
  const ways: MapScene['routes'] = [];
  for (const part of theirs) {
    const { personId, origin } = part;
    const legs = mergingLegs(part, meeting);
    if (legs !== null && meeting !== null && origin !== null) {
      const [from, meetAt] = [naming.position(origin.placeId), naming.position(meeting.placeId)];
      ways.push({ userId: personId, role: 'friend', from, to: meetAt, minutes: legs.toMeeting });
    }
  }
  if (mine !== undefined && mine.origin !== null && mine.walkMinutes !== null) {
    const from = naming.position(meeting?.placeId ?? mine.origin.placeId);
    ways.push({ userId: mine.personId, role: 'me', from, to, minutes: mine.walkMinutes, ...modeOf(mine) });
  }
  for (const part of theirs) {
    const { personId, origin, walkMinutes } = part;
    if (mergingLegs(part, meeting) === null && origin !== null && walkMinutes !== null) {
      const from = naming.position(origin.placeId);
      ways.push({ userId: personId, role: 'friend', from, to, minutes: walkMinutes, ...modeOf(part) });
    }
  }
  const onward = wayOn(mine);
  if (mine !== undefined && onward !== null) {
    ways.push({
      userId: mine.personId,
      role: 'next',
      from: to,
      to: naming.position(onward.placeId),
      minutes: onward.minutes,
      ...modeOf(onward),
    });
  }
  return ways.filter(({ minutes }) => minutes > 0);
}

// `word` is what the people gather for: the meal, or 만남.
function flags({ placeId, start, meeting }: GatheringFit, naming: GatheringNaming, word: string): MapScene['flags'] {
  const all: MapScene['flags'] = [{ at: naming.position(placeId), text: `${clockOf(start)} ${word}`, role: 'place' }];
  if (meeting !== null) {
    const names = meeting.personIds.slice(1).map((personId) => naming.personOf(personId).name);
    const last = names.pop() ?? '';
    const met = [...names, withAnd(last)].join(', ');
    all.push({ at: naming.position(meeting.placeId), text: `${clockOf(meeting.at)} ${met} 만남`, role: 'meeting' });
  }
  return all;
}

export function sceneOf(fit: GatheringFit, naming: GatheringNaming, word: string): MapScene {
  return {
    people: fit.parts.flatMap((part) => scenePerson(part, naming)),
    places: scenePlaces(fit, naming),
    routes: routes(fit, naming),
    flags: flags(fit, naming, word),
  };
}

// What a busy stretch is, never its name: a Class by its Place, a Class without one, or a Sub Quest.
export function busyLabel(item: DayItem, placeLabel: (placeId: string) => string): string {
  return item.isClass && item.placeId !== null ? `${placeLabel(item.placeId)} ${itemKind(item)}` : itemKind(item);
}

type Busy = TimeBand['lanes'][number]['busy'];

// A lane's items in the range, cut to it, without their names. A Plan's band labels each by what it is. Items that
// overlap, such as a Class and a Quest's step from the same time, are one stretch, with the later end and the first
// one's label, so that no two share a start; ones that only touch stay apart, each with its label.
export function busyIn(
  items: readonly DayItem[],
  from: Date,
  until: Date,
  placeLabel?: (placeId: string) => string,
): Busy {
  const stretches = items
    .filter((item) => item.start < until && item.end > from)
    .toSorted(byStart)
    .map((item) => {
      const startAt = koreaTime(item.start < from ? from : item.start);
      const endAt = koreaTime(item.end > until ? until : item.end);
      return placeLabel === undefined ? { startAt, endAt } : { startAt, endAt, label: busyLabel(item, placeLabel) };
    });
  const merged: Busy = [];
  for (const stretch of stretches) {
    const last = merged.at(-1);
    if (last === undefined || stretch.startAt >= last.endAt) {
      merged.push(stretch);
    } else if (stretch.endAt > last.endAt) {
      last.endAt = stretch.endAt;
    }
  }
  return merged;
}

// How long the meal lasts. It ends when someone must leave, at the end the User set, or an hour after its start, so it
// is always said in minutes. A Restaurant's closing is when it last serves, which ends no meal (P05 ticket 46).
export function mealSpan({ togetherMinutes }: GatheringFit): string {
  return `식사 ${togetherMinutes}분`;
}

// Each person's lane over the range, the asker's named 나.
export function lanesOf(naming: GatheringNaming, from: Date, until: Date): TimeBand['lanes'] {
  return naming.args.people.map(({ userId, name, me, items, whole }) => ({
    userId,
    name: me ? '나' : name,
    busy: busyIn(whole ?? items, from, until, (placeId) => naming.placeLabel(placeId)),
  }));
}

// The asker's other Friends over the same range as the lanes, each with their walk to the Plan's Place from where they
// set out for it (`setOutOf`), and the item they set out after, said as a lane's busy stretch (P04 ticket 68).
export function othersOf(
  naming: GatheringNaming,
  { placeId, start, end }: Pick<GatheringFit, 'placeId' | 'start' | 'end'>,
  from: Date,
  until: Date,
): Pick<TimeBand, 'others'> {
  const { others, input, now } = naming.args;
  if (others === undefined) {
    return {};
  }
  const label = (id: string): string => naming.placeLabel(id);
  const at = { date: input.date, now, placeId };
  return {
    others: others.map((other) => otherLane(other, setOutOf(other, { start, end }, at), { from, until, label })),
  };
}

export function otherLane(
  { userId, name, items }: OtherFriend,
  { walkMinutes, after }: SetOut,
  { from, until, label }: { from: Date; until: Date; label: (placeId: string) => string },
): NonNullable<TimeBand['others']>[number] {
  const busy = busyIn(items, from, until, label);
  return after === null
    ? { userId, name, busy, walkMinutes }
    : { userId, name, busy, walkMinutes, after: busyLabel(after, label) };
}

// The asker's Classes left out of the plan, whole, labelled as a lane's busy stretch.
export function skippedOf(items: readonly DayItem[], naming: Naming): NonNullable<TimeBand['skipped']> {
  return skippedBand(items, (item) => busyLabel(item, (placeId) => naming.placeLabel(placeId))).skipped ?? [];
}

// The meal's window, wider where the plan's Restaurant serves longer; never narrower, as the Restaurant's own window may
// be the one the User fixed.
function servedWindow(meal: Interval, own: Interval | undefined): Interval {
  return own === undefined
    ? meal
    : { start: own.start < meal.start ? own.start : meal.start, end: own.end > meal.end ? own.end : meal.end };
}

// The one range of a time card (`bandRange`) between a meal's own bounds (`mealBounds`, P01 ticket 46): the stretch the
// asker can eat the meal in, between their items and while it is served, so that a lunch can be dragged anywhere it can
// be eaten that day. It reaches out to the window the User fixed, and over the time a Class left out frees. `now` is
// given as it is, even outside the range.
// What a gathering Plan's own times cost of the asker's items a window set by hand cut (P01 ticket 50): from when they
// leave for the Plan's place to when they reach their next item, each by its walk.
export function gatheringOverlap(fit: GatheringFit, naming: GatheringNaming): Pick<TimeBand, 'overlap' | 'sides'> {
  const { whole, cutIds } = naming.asker;
  const mine = fit.parts[0];
  if (cutIds === undefined || mine === undefined) {
    return {};
  }
  const leaveAt = askerLeave(fit, naming);
  const arriveAt = new Date(fit.end.getTime() + (mine.next?.walkMinutes ?? 0) * MINUTE_MS);
  return overlapBand(planOverlaps(whole, cutIds, { leaveAt, arriveAt }), mine.walkMinutes);
}

// When the asker leaves for a gathering Plan's place (P01 ticket 57): the start they set by hand, else a walk before
// the start.
export function askerLeave(fit: Pick<GatheringFit, 'start' | 'parts'>, naming: GatheringNaming): Date {
  const { input, now } = naming.args;
  return leaveOf(fit.start, fit.parts[0]?.walkMinutes ?? null, { handFrom: handFromOf(input), now });
}

// A gathering Plan's band span, from the asker's leave to its end, and its words: the two clocks, then the length the
// Plan's own stay has, as `length` writes it.
export function gatheringSpan(
  fit: GatheringFit,
  naming: GatheringNaming,
  length: string | null,
): Pick<TimeBand, 'startAt' | 'endAt' | 'arriveAt' | 'walkMinutes' | 'text'> {
  const leave = askerLeave(fit, naming);
  return {
    ...keptSpan(leave, { arrival: fit.start, end: fit.end, walkMinutes: fit.parts[0]?.walkMinutes ?? null }),
    text: `${clockOf(leave)}–${clockOf(fit.end)}${length === null ? '' : ` · ${length}`}`,
  };
}

// The start of the asker's next item as they know it, before a window set by hand cut it.
export function shownStartOf(naming: GatheringNaming, next: { start: Date; placeId: string | null }): Date {
  const item = itemAt(naming.asker.items, next);
  return item === null ? next.start : ownStart(item);
}

export function bandOf(fit: GatheringFit, naming: Naming): TimeBand {
  const { end, togetherMinutes } = fit;
  const { now, input } = naming.args;
  const { items, skipped = [] } = naming.asker;
  const meal = mealWindow(input.date, input.meal);
  const freed = skipped.length > 0 ? [freedReach(items, skipped, meal.end)] : [];
  // From the leave, so that the bar's own start lies in its range (PR 939's review).
  const span = { start: askerLeave(fit, naming), end };
  const holds = [...windowHolds(input.date, input.window), ...freed];
  const bounds = mealBounds(span, servedWindow(meal, fit.window));
  const asked = { now, date: input.date, span, bounds, holds };
  const { from, until } = bandRange(asked);
  const reach = mealReach(asked, { from, until });
  // The lanes run over the reach, so that what lies past the range shows once it widens (PR 943's review).
  const lanesUntil = reach.reach === undefined ? until : new Date(reach.reach.endAt);
  return {
    range: { startAt: koreaTime(from), endAt: koreaTime(until) },
    ...reach,
    now: koreaTime(now),
    lanes: lanesOf(naming, from, lanesUntil),
    ...othersOf(naming, fit, from, lanesUntil),
    ...(skipped.length === 0 ? {} : { skipped: skippedOf(skipped, naming) }),
    ...gatheringOverlap(fit, naming),
    ...gatheringSpan(fit, naming, minutesSaid(fit) ? `식사 ${togetherMinutes}분` : null),
  };
}
