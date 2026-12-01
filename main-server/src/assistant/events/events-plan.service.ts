/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Inject, Injectable } from '@nestjs/common';
import { type Position } from '../../common/geometry.js';
import { type PublishedGlobalEventDto } from '../../global-events/dto/global-event.dto.js';
import { GlobalEventsService } from '../../global-events/global-events.service.js';
import { type PlaceDto } from '../../places/dto/place.dto.js';
import { PlaceLookup } from '../../places/place-lookup.js';
import { TRAVEL_PROVIDER, type TravelProvider } from '../../travel/travel.js';
import { UsersService } from '../../users/users.service.js';
import { type AnswerReply, type EventsInput, type LeftOutClass } from '../dto/answer.dto.js';
import { byStart, dateOf, type DayItem, endOfDay, onDay, startOfDay } from '../free-time/free-time.js';
import { idsOn, skippedOut } from '../free-time/left-out-classes.js';
import { UserDayService } from '../free-time/user-day.service.js';
import { earliest } from '../free-time/meal-fit.js';
import { MINUTE_MS } from '../gathering/gathering.js';
import { koreaDate } from '../korea-time.js';
import { eventAnswer } from './event-answer.js';
import { type DayEvent, type EventPlanning, fitEvents, hasEnded, openOn } from './event-fit.js';

// The step before the events, as an item of the day from its start to its end at its Place, so that the asker sets out
// from there then (PR 828: an event open for hours planned after the meal before it).
function withStepBefore(items: readonly DayItem[], { date, after }: EventsInput): readonly DayItem[] {
  if (after === undefined) {
    return items;
  }
  const before = { id: 'step-before', name: '', start: startOfDay(date), end: onDay(date, after.time) };
  return [...items, { ...before, placeId: after.placeId, isClass: false }].toSorted(byStart);
}

// Whether the event is over for the day: ended, or past its hours of that day.
function overOn(event: DayEvent, date: string, now: Date): boolean {
  const open = openOn(event, date);
  return open === null || hasEnded(open, now);
}

interface PlanAt {
  now: Date;
  location: Position | null;
  // The conversation's Classes left out (P05 ticket 70).
  skipped?: readonly LeftOutClass[];
}

// The one place that gathers what an answer of a day's events needs: the asker's day, the day's published Global Events,
// and the Places, for the tool and the recalculation alike.
@Injectable()
export class EventsPlanService {
  constructor(
    private readonly days: UserDayService,
    private readonly users: UsersService,
    private readonly globalEvents: GlobalEventsService,
    private readonly places: PlaceLookup,
    @Inject(TRAVEL_PROVIDER) private readonly travel: TravelProvider,
  ) {}

  async plan(askerId: string, input: EventsInput, at: PlanAt): Promise<AnswerReply> {
    return (await this.planned(askerId, input, at)).answer;
  }

  // The asker's Classes of the day, among which a tool names a Class to leave out (P05 ticket 70).
  readonly classesOn = (askerId: string, date: string): Promise<DayItem[]> => this.days.classesOn(askerId, date);

  // The answer, and the calculation it words, in the same order. The asker's Classes left out are free.
  async planned(
    askerId: string,
    input: EventsInput,
    at: PlanAt,
  ): Promise<{ answer: AnswerReply; planning: EventPlanning; overToday: boolean }> {
    const now = new Date(Math.ceil(at.now.getTime() / MINUTE_MS) * MINUTE_MS);
    const { date, eventIds } = input;
    const [asker, day, published] = await Promise.all([
      this.users.findById(askerId),
      this.days.itemsOn(askerId, date),
      // From the day's start, so that an event of today already over is known, and then left out by the fit.
      this.globalEvents.searchPublished(
        { period: { from: startOfDay(date), to: endOfDay(date) } },
        earliest([now, startOfDay(date)]),
      ),
    ]);
    const { items: own, skipped } = skippedOut(day, idsOn(at.skipped ?? [], date));
    const items = withStepBefore(own, input);
    const wanted = eventIds === null ? published : published.filter(({ id }) => eventIds.includes(id));
    const dayEvents = wanted.flatMap((event) => this.dayEvent(event) ?? []);
    const planning = fitEvents(
      {
        items,
        date,
        now,
        locationPlaceId: at.location === null ? null : (this.places.at(at.location)?.place.id ?? null),
        events: dayEvents,
      },
      this.travel,
    );
    const answer = eventAnswer({
      input,
      now,
      asker: {
        userId: askerId,
        name: asker.name,
        me: true,
        items,
        ...(skipped === undefined ? {} : { skipped }),
        position: at.location,
      },
      planning,
      placeOf: (placeId) => this.placeOf(placeId),
    });
    // Today's events asked for once every one of them has ended.
    const ended = date === koreaDate(now) && dayEvents.length > 0 && dayEvents.every((one) => overOn(one, date, now));
    return { answer, planning, overToday: ended };
  }

  // A published event has a start; the search leaves out any without one.
  private dayEvent({
    id,
    title,
    startsAt,
    endsAt,
    place,
    latitude,
    longitude,
  }: PublishedGlobalEventDto): DayEvent | null {
    const start = dateOf(startsAt);
    if (start === null) {
      return null;
    }
    const placeId = this.places.placeIdOf({ placeId: null, label: place ?? '', latitude, longitude });
    return { id, title, start, end: dateOf(endsAt), placeId, place, globalEventId: id };
  }

  private placeOf(placeId: string): PlaceDto {
    const place = this.places.byId(placeId);
    if (place === null) {
      throw new Error(`No Place ${placeId}`);
    }
    return place;
  }
}
