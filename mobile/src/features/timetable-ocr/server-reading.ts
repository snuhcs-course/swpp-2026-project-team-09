/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ServerTimetableReading } from '@/api/timetable-reading-types';
import type { Place, Weekday } from '@/api/types';

import { buildingOf } from './building';
import type { ReadClass } from './classes';

// Why a block was left out of a reading rather than guessed.
export type LeftOutReason =
  // The block's end is cut: it runs under a bar or past the picture's end.
  | 'end-uncertain'
  // The block's top is cut by the picture's top or a bar over it, or fades in: the timetable was scrolled.
  | 'start-uncertain'
  // The block is one of two classes drawn side by side in one column, each narrower than it: they overlap in time.
  | 'too-narrow'
  // The main server's reader (P15-52) left it out: its day, time or name failed a check there.
  | 'unchecked';

export interface LeftOut {
  // Null for a block whose day was not read.
  weekday: Weekday | null;
  name: string;
  // The times as far as they were read, "13:00", or null.
  start: string | null;
  end: string | null;
  reason: LeftOutReason;
}

export type Reading =
  | { kind: 'read'; title: string | null; classes: ReadClass[]; leftOut: LeftOut[] }
  // No timetable in the picture.
  | { kind: 'none'; reason: 'no-hours' };

// P15-52: the main server's reading of a screenshot. The server finds the class blocks on the picture and counts those
// it did not read among what was left out (P06 ticket 213). Each room, read as printed, is linked to the building
// whose number leads it (`buildingOf`); a room no building leads keeps its printed text and links to none.

function reasonOf(reason: string): LeftOutReason {
  if (reason === 'cut') {
    return 'end-uncertain';
  }
  return reason === 'start-uncertain' || reason === 'too-narrow' ? reason : 'unchecked';
}

export function readingFromServer(server: ServerTimetableReading, places: readonly Place[]): Reading {
  if (server.kind === 'none') {
    return { kind: 'none', reason: 'no-hours' };
  }
  const classes: ReadClass[] = server.classes.map((lesson) => ({
    name: lesson.name,
    times: lesson.times.map(({ weekday, start, end, room }) => {
      const link = room === null ? null : buildingOf(room, places);
      return { weekday, start, end, room: link === null ? room : link.room, placeId: link?.placeId ?? null };
    }),
  }));
  const leftOut = server.leftOut.map(({ weekday, name, start, end, reason }): LeftOut => ({
    weekday,
    name,
    start,
    end,
    reason: reasonOf(reason),
  }));
  return { kind: 'read', title: server.title, classes, leftOut };
}
