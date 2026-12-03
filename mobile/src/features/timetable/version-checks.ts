/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { ApiError } from '@/api/errors';
import type { ClassSave } from '@/api/types';

// The main server's rules for a class (`main-server/README.md`, "Timetable"), checked on the phone before a new
// version's classes reach it, and its refusals that no retry changes.

const MOST_CLASSES = 15;
const MOST_TIMES = 10;
// The most characters of a class's name (P06 ticket 211), which the form and both readers keep to.
export const CLASS_NAME_LENGTH = 100;
const ROOM_LENGTH = 20;
const CLOCK = /^(?:[01]\d|2[0-3]):[0-5]\d$/u;

type Time = ClassSave['times'][number];

// What a check left out: whole classes, and times of classes that were kept.
export interface Dropped {
  classes: number;
  times: number;
}

function validTime({ startTime, endTime }: Time): boolean {
  return CLOCK.test(startTime) && CLOCK.test(endTime) && startTime < endTime;
}

function crosses(one: Time, other: Time): boolean {
  return one.weekday === other.weekday && one.startTime < other.endTime && other.startTime < one.endTime;
}

const WEEKDAYS: readonly Time['weekday'][] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

// Whether two times are in no two rooms: one has none, or both the same.
function sameRoom(one: Time, other: Time): boolean {
  return one.room === null || other.room === null || one.room === other.room;
}

// Two crossing times of one class as one, from the earlier start to the later end, in the first one's room or else the
// second's.
function merged(one: Time, other: Time): Time {
  return {
    ...one,
    startTime: one.startTime < other.startTime ? one.startTime : other.startTime,
    endTime: one.endTime > other.endTime ? one.endTime : other.endTime,
    room: one.room ?? other.room,
    placeId: one.placeId ?? other.placeId,
  };
}

// A class's times that the main server takes: valid, at most 10, in order of the week. A time crossing an earlier one
// on the same weekday is merged with it when the two are one meeting read twice, in no two rooms; a time crossing one
// in another room is left out (PR 811's review). A room past 20 characters is left off its time (P05 ticket 92).
function keptTimes(times: readonly Time[]): { kept: Time[]; dropped: number } {
  const kept: Time[] = [];
  let dropped = 0;
  const ordered = times.toSorted(
    (one, other) =>
      WEEKDAYS.indexOf(one.weekday) - WEEKDAYS.indexOf(other.weekday) || one.startTime.localeCompare(other.startTime),
  );
  for (const time of ordered) {
    const room = time.room?.trim() ?? '';
    const cleaned = { ...time, room: room === '' || room.length > ROOM_LENGTH ? null : room };
    const crossed = kept.findIndex((other) => crosses(other, cleaned));
    const other = kept[crossed];
    if (!validTime(cleaned) || (other !== undefined && !sameRoom(other, cleaned))) {
      dropped += 1;
    } else if (other !== undefined) {
      kept[crossed] = merged(other, cleaned);
    } else if (kept.length < MOST_TIMES) {
      kept.push(cleaned);
    } else {
      dropped += 1;
    }
  }
  return { kept, dropped };
}

// The classes the main server takes, at most 15, each named in 1 to 100 characters with at least one time. The rest is
// left out, and counted, rather than refused, so that an import keeps what it can.
export function checkedClasses(classes: readonly ClassSave[]): { classes: ClassSave[]; dropped: Dropped } {
  const kept: ClassSave[] = [];
  const dropped: Dropped = { classes: 0, times: 0 };
  for (const lesson of classes) {
    // A name past 100 characters is cut to 100, as both readers cut it (P05 ticket 92).
    const courseName = Array.from(lesson.courseName.trim()).slice(0, CLASS_NAME_LENGTH).join('').trim();
    const { kept: times, dropped: timesDropped } = keptTimes(lesson.times);
    if (kept.length >= MOST_CLASSES || courseName === '' || times.length === 0) {
      dropped.classes += 1;
    } else {
      dropped.times += timesDropped;
      kept.push({ courseName, times });
    }
  }
  return { classes: kept, dropped };
}

// A refusal of one class that sending it again does not change: any 4xx but 401 (the sign-in handles it), 408 and 429.
export function refusedForGood(error: unknown): boolean {
  return (
    error instanceof ApiError && error.status >= 400 && error.status < 500 && ![401, 408, 429].includes(error.status)
  );
}
