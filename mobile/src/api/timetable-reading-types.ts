/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Weekday } from './types';

// The main server's reading of a timetable screenshot (P15-52, `POST /timetable/readings`), as
// `main-server/src/timetable-reading/reading-checks.ts` fixes it. Rooms come as printed; the app links them to
// buildings.

export interface ServerReadTime {
  weekday: Weekday;
  // "13:00".
  start: string;
  end: string;
  // "302-311-1", or null.
  room: string | null;
}

export interface ServerReadClass {
  name: string;
  times: ServerReadTime[];
}

export interface ServerLeftOut {
  weekday: Weekday | null;
  name: string;
  start: string | null;
  end: string | null;
  reason: string;
}

export type ServerTimetableReading =
  | {
      kind: 'read';
      title: string | null;
      classes: ServerReadClass[];
      leftOut: ServerLeftOut[];
      // Whether the blocks were placed on a grid; absent from an older server, read as false.
      usedGrid?: boolean;
      times?: ServerReadingTimes;
    }
  | { kind: 'none'; times?: ServerReadingTimes };

// Where the server's time went (P06 ticket 213), for the phone's timing log in a development build; absent from an
// older server.
export interface ServerReadingTimes {
  findingMs: number;
  modelMs: number;
  checksMs: number;
}
