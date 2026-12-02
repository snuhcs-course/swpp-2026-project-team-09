/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Injectable } from '@nestjs/common';
import { PlaceLookup } from '../../places/place-lookup.js';
import { QuestsService } from '../../quests/quests.service.js';
import { TimetableService } from '../../timetable/timetable.service.js';
import { koreaDate } from '../korea-time.js';
import { type SubQuestContent } from '../../quests/dto/quest.dto.js';
import { busyEnd, dateOf, type DayItem, onDay, startOfDay, weekdayOf } from './free-time.js';

// The timed Sub Quests of the Quests a User holds that are on a day (P05 ticket 102). A step of the User's own is busy
// for its whole time, however long, and one that started the day before and runs into the day is on it from the day's
// start. The attending step follows its Global Event: it is on the day it starts, and busy for 30 minutes when it is
// longer than 3 hours or has no end (`busyEnd`). An own step with a start and no end, from before P06 ticket 86, is
// busy for 30 minutes too.
export function stepItemsOn(
  subQuests: readonly SubQuestContent[],
  date: string,
  placeIdOf: (place: SubQuestContent['place']) => string | null,
): DayItem[] {
  const dayStart = startOfDay(date);
  return subQuests.flatMap(
    ({ id, questTitle, startsAt, endsAt, place, cancelled, attending, withOthers, globalEventId }) => {
      const start = dateOf(startsAt);
      const stored = dateOf(endsAt);
      if (cancelled || start === null) {
        return [];
      }
      const item = {
        id,
        name: questTitle,
        placeId: placeIdOf(place),
        isClass: false,
        withOthers: withOthers === true,
        ...(globalEventId === undefined ? {} : { globalEventId }),
      };
      if (attending || stored === null) {
        return koreaDate(start) === date ? [{ ...item, start, end: busyEnd(start, stored) }] : [];
      }
      if (koreaDate(start) === date) {
        return [{ ...item, start, end: stored }];
      }
      return start < dayStart && stored > dayStart ? [{ ...item, start: dayStart, end: stored }] : [];
    },
  );
}

// The items of any User's day, read from their Timetable and the Quests they hold.
@Injectable()
export class UserDayService {
  constructor(
    private readonly timetable: TimetableService,
    private readonly quests: QuestsService,
    private readonly places: PlaceLookup,
  ) {}

  async itemsOn(userId: string, date: string): Promise<DayItem[]> {
    const [meetings, subQuests] = await Promise.all([this.classesOn(userId, date), this.quests.heldSubQuests(userId)]);
    return [...meetings, ...stepItemsOn(subQuests, date, (place) => this.places.placeIdOf(place))];
  }

  // The Class meetings of the day, read from the Timetable alone.
  async classesOn(userId: string, date: string): Promise<DayItem[]> {
    const weekday = weekdayOf(date);
    return (await this.timetable.classesOf(userId)).flatMap(({ courseName, times }) =>
      times
        .filter((time) => time.weekday === weekday)
        .map(({ id, startTime, endTime, placeId }) => ({
          id,
          name: courseName,
          start: onDay(date, startTime),
          end: onDay(date, endTime),
          placeId,
          isClass: true,
        })),
    );
  }
}
