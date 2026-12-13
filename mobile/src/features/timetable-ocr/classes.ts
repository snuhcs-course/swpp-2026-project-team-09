/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ClassSave, Weekday } from '@/api/types';

// A class read from a screenshot, with its times.

export interface ReadTime {
  weekday: Weekday;
  // "10:00", Korea's time as the screenshot shows it.
  start: string;
  end: string;
  // "311-1", the part after the building, or null.
  room: string | null;
  placeId: string | null;
}

export interface ReadClass {
  name: string;
  times: ReadTime[];
}

const WEEK: Weekday[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export function compareTimes(one: ReadTime, other: ReadTime): number {
  return WEEK.indexOf(one.weekday) - WEEK.indexOf(other.weekday) || one.start.localeCompare(other.start);
}

// The classes as the main server takes them: P13-03's `checkedClasses` reads these.
export function classSaves(classes: readonly ReadClass[]): ClassSave[] {
  return classes.map((lesson) => ({
    courseName: lesson.name,
    times: lesson.times.map((time) => ({
      weekday: time.weekday,
      startTime: time.start,
      endTime: time.end,
      placeId: time.placeId,
      room: time.room,
    })),
  }));
}
