/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-04  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service.js';
import { JoinPolicy, Prisma, Weekday } from '../generated/prisma/client.js';
import { StoredClass } from '../timetable/dto/timetable.dto.js';
import { TimetableService } from '../timetable/timetable.service.js';
import { classmatesOf, FriendSession } from './classmates.js';
import { HOLDER_SELECT, HolderDto, QuestDto, SubQuestDto } from './dto/quest.dto.js';
import { conflict } from './refusals.js';

// Asia/Seoul keeps +09:00 all year.
const SEOUL_OFFSET_MS = 9 * 60 * 60 * 1000;

// The date in Asia/Seoul as `YYYY-MM-DD`, and its weekday.
function seoulDay(now: Date): { date: string; weekday: Weekday | undefined } {
  const seoul = new Date(now.getTime() + SEOUL_OFFSET_MS);
  // getUTCDay counts from Sunday, Weekday from Monday.
  return { date: seoul.toISOString().slice(0, 10), weekday: Object.values(Weekday)[(seoul.getUTCDay() + 6) % 7] };
}

// A Class Quest is never taken alone, nor a seat's stay.
const NOT_ALONE = { takenAlone: false, seatStay: false } as const;

// A time of the class on `date`.
function toClassSubQuestDto(
  { id, startTime, endTime, place, room }: StoredClass['times'][number],
  courseName: string,
  date: string,
  now: Date,
): SubQuestDto {
  const endsAt = new Date(`${date}T${endTime}:00+09:00`);
  return {
    id,
    attending: false,
    title: courseName,
    startsAt: new Date(`${date}T${startTime}:00+09:00`).toISOString(),
    endsAt: endsAt.toISOString(),
    place:
      place === null
        ? null
        : {
            placeId: place.id,
            label: room === null ? place.name : `${place.name} ${room}`,
            latitude: place.latitude,
            longitude: place.longitude,
          },
    completion: 'by_time',
    cancelled: false,
    done: false,
    ended: endsAt <= now,
  };
}

// The class with its times on `date`.
function toClassQuestDto(
  { id, courseName }: StoredClass,
  times: StoredClass['times'],
  holder: HolderDto,
  friendTimes: readonly FriendSession[],
  date: string,
  now: Date,
): QuestDto {
  const subQuests = times.map((time) => toClassSubQuestDto(time, courseName, date, now));
  return {
    id,
    title: courseName,
    globalEvent: null,
    leader: null,
    capacity: 1,
    joinPolicy: JoinPolicy.closed,
    board: null,
    description: '',
    createdAt: null,
    holders: [holder],
    subQuests,
    done: false,
    classQuest: true,
    classmates: classmatesOf(times, friendTimes),
    ...NOT_ALONE,
    waitingJoinRequests: 0,
    members: [],
    roomRequest: null,
    bookedRoom: null,
  };
}

// Class Quests are computed from the timetable each time they are read, and never stored (README.md: Quests).
@Injectable()
export class ClassQuestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly timetable: TimetableService,
  ) {}

  // A Class Quest for each of the User's classes with a time today, in the order of their first start, each with a Sub
  // Quest for each of its times today.
  async todayFor(userId: string, now: Date): Promise<QuestDto[]> {
    const { date, weekday } = seoulDay(now);
    const today = (await this.timetable.classesOf(userId))
      .flatMap((one) => {
        const times = one.times.filter((time) => time.weekday === weekday);
        return times.length === 0 ? [] : [{ one, times }];
      })
      .toSorted(
        (a, b) =>
          (a.times[0]?.startTime ?? '').localeCompare(b.times[0]?.startTime ?? '') || a.one.id.localeCompare(b.one.id),
      );
    if (today.length === 0 || weekday === undefined) {
      return [];
    }
    const [holder, friendTimes] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: HOLDER_SELECT }),
      this.friendTimesOn(userId, weekday),
    ]);
    return today.map(({ one, times }) => toClassQuestDto(one, times, holder, friendTimes, date, now));
  }

  // Every accepted Friend's class times on the weekday that have a Place and a room, in one query. Every Friend sees at
  // least the other's Timetable, so no level or Master Switch hides them.
  private async friendTimesOn(userId: string, weekday: Weekday): Promise<FriendSession[]> {
    const accepted = { acceptedAt: { not: null } };
    const rows = await this.prisma.classTime.findMany({
      where: {
        weekday,
        placeId: { not: null },
        room: { not: null },
        class: {
          user: {
            OR: [
              { friendshipsAsA: { some: { userBId: userId, ...accepted } } },
              { friendshipsAsB: { some: { userAId: userId, ...accepted } } },
            ],
          },
        },
      },
      select: {
        weekday: true,
        startTime: true,
        endTime: true,
        placeId: true,
        room: true,
        class: { select: { user: { select: HOLDER_SELECT } } },
      },
    });
    return rows.map(({ weekday: day, startTime, endTime, placeId, room, class: { user } }) => ({
      weekday: day,
      startTime,
      endTime,
      placeId,
      room,
      user,
    }));
  }

  // The Class Quest with this identifier, or null when it is none of the User's today.
  async todayOne(userId: string, questId: string, now: Date): Promise<QuestDto | null> {
    return (await this.todayFor(userId, now)).find(({ id }) => id === questId) ?? null;
  }

  // Refuses an identifier of one of the User's classes, on any day. Asked once no stored Quest answered it, so that
  // stored Quests are served as before.
  async refuse(userId: string, questId: string, db: Prisma.TransactionClient = this.prisma): Promise<void> {
    if (await this.timetable.isClassOf(userId, questId, db)) {
      throw conflict('CLASS_QUEST', 'A Class Quest comes from the timetable and cannot be changed, joined or led.');
    }
  }
}
