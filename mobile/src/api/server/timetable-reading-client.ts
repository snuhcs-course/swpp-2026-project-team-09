/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ApiClient } from '@/api/client';
import type {
  ServerLeftOut,
  ServerReadClass,
  ServerReadTime,
  ServerTimetableReading,
} from '@/api/timetable-reading-types';
import type { Weekday } from '@/api/types';
import { isText, isTextOrNull } from './answers';
import { call } from './http';

// P15-52: the main server reads a timetable screenshot (`POST /timetable/readings`). Every field is checked, since the
// import saves what it reads; an answer of another shape is no answer, and the phone reads the picture itself.

const WEEKDAYS = new Set<unknown>(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']);
const CLOCK = /^\d{2}:\d{2}$/u;

function field(value: unknown, name: string): unknown {
  return typeof value === 'object' && value !== null ? Reflect.get(value, name) : undefined;
}

function isWeekday(value: unknown): value is Weekday {
  return WEEKDAYS.has(value);
}

function isClock(value: unknown): value is string {
  return typeof value === 'string' && CLOCK.test(value);
}

function isClockOrNull(value: unknown): value is string | null {
  return value === null || isClock(value);
}

function isReadTime(value: unknown): value is ServerReadTime {
  return (
    isWeekday(field(value, 'weekday')) &&
    isClock(field(value, 'start')) &&
    isClock(field(value, 'end')) &&
    isTextOrNull(field(value, 'room'))
  );
}

function isReadClass(value: unknown): value is ServerReadClass {
  const times = field(value, 'times');
  return isText(field(value, 'name')) && Array.isArray(times) && times.every((time) => isReadTime(time));
}

function isLeftOut(value: unknown): value is ServerLeftOut {
  const weekday = field(value, 'weekday');
  return (
    (weekday === null || isWeekday(weekday)) &&
    isText(field(value, 'name')) &&
    isClockOrNull(field(value, 'start')) &&
    isClockOrNull(field(value, 'end')) &&
    isText(field(value, 'reason'))
  );
}

// `usedGrid` is a boolean, or absent from a server before it was added.
function isUsedGrid(value: unknown): value is boolean | undefined {
  return value === undefined || typeof value === 'boolean';
}

// `times` holds three numbers, or is absent from a server before P06 ticket 213.
function isTimes(value: unknown): boolean {
  return (
    value === undefined || ['findingMs', 'modelMs', 'checksMs'].every((name) => typeof field(value, name) === 'number')
  );
}

export function isTimetableReading(value: unknown): value is ServerTimetableReading {
  const kind = field(value, 'kind');
  if (!isTimes(field(value, 'times'))) {
    return false;
  }
  if (kind === 'none') {
    return true;
  }
  const classes = field(value, 'classes');
  const leftOut = field(value, 'leftOut');
  return (
    kind === 'read' &&
    isTextOrNull(field(value, 'title')) &&
    isUsedGrid(field(value, 'usedGrid')) &&
    Array.isArray(classes) &&
    classes.every((lesson) => isReadClass(lesson)) &&
    Array.isArray(leftOut) &&
    leftOut.every((out) => isLeftOut(out))
  );
}

// How long the phone waits for the server's reading before it says the timetable cannot be read now (P15-52 review,
// P06 ticket 212): above the server's own deadline over all its model calls (24 s, `TIMETABLE_READING_TIMEOUT_MS`), so
// that a slow provider never keeps the User on the sheet longer.
export const READING_TIMEOUT_MS = 25_000;

export const timetableReadingClient: Pick<ApiClient, 'readTimetableImage'> = {
  readTimetableImage: (image) =>
    call('POST', '/timetable/readings', isTimetableReading, { body: { image }, timeoutMs: READING_TIMEOUT_MS }),
};
