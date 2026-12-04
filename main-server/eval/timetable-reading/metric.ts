/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Weekday } from '../../src/timetable-reading/labels.ts';
import { type LeftOut, type TimetableReading } from '../../src/timetable-reading/reading-checks.ts';
import { comparedName, comparedRoom } from './compared.ts';
import { type TestTruth, type TruthBlock, WEEKEND_BLOCKS_SHOWN } from './test-set.ts';

// The timetable reading's metric on the frozen test set (P06 ticket 217): each block a reading serves is paired with
// a truth block, and each pair is judged field by field. The rules are the ticket's, declared before the metric run.

// A start or an end within this many minutes of the truth's is right.
export const TIME_TOLERANCE_MINUTES = 5;
// A block read is paired with a truth block of its day only when they overlap by more than this share of the time
// the two cover together.
export const LEAST_OVERLAP = 1 / 3;
export const READS = 3;

// The items by their key, in the order each key is first met (Map.groupBy, which the project's lib does not have).
export function groupBy<Item>(items: readonly Item[], key: (item: Item) => string): Map<string, Item[]> {
  const groups = new Map<string, Item[]>();
  for (const item of items) {
    const name = key(item);
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  return groups;
}

export interface ReadBlock {
  name: string;
  weekday: Weekday;
  start: string;
  end: string;
  room: string | null;
}

// How a reading went: placed on the grid the server found, the whole picture read after the grid's mapping was
// refused, the whole picture read with no grid found, or failed (the route's 503).
export type How = 'grid' | 'whole-after-refused' | 'whole-no-grid' | 'failed';

export interface Reading {
  picture: string;
  n: number;
  how: How;
  // The served reading; null when the reading failed.
  served: TimetableReading | null;
  cause?: string;
}

export const FAULT_KINDS = ['missed', 'time', 'name', 'room', 'invented'] as const;
export type FaultKind = (typeof FAULT_KINDS)[number];

export interface Fault {
  kind: FaultKind;
  cause: string;
  detail: string;
}

export interface Counts {
  found: number;
  startsRight: number;
  endsRight: number;
  timesRight: number;
  namesRight: number;
  roomsRight: number;
  allRight: number;
}

export interface ReadingScore extends Counts {
  picture: string;
  n: number;
  how: How;
  truthBlocks: number;
  invented: number;
  // Blocks read on Saturday or Sunday, set aside: their count and each said.
  setAside: number;
  weekend: string[];
  // Every truth block all right and nothing invented.
  whole: boolean;
  faults: Fault[];
}

function minutes(clock: string): number {
  const [hours = 0, mins = 0] = clock.split(':').map(Number);
  return hours * 60 + mins;
}

export function readBlocks(served: TimetableReading | null): ReadBlock[] {
  return served?.kind === 'read'
    ? served.classes.flatMap(({ name, times }) => times.map((time) => ({ name, ...time })))
    : [];
}

function overlap(read: ReadBlock, truth: TruthBlock): number {
  const [start, end] = [minutes(read.start), minutes(read.end)];
  const [truthStart, truthEnd] = [minutes(truth.start), minutes(truth.end)];
  const common = Math.min(end, truthEnd) - Math.max(start, truthStart);
  const covered = Math.max(end, truthEnd) - Math.min(start, truthStart);
  return covered <= 0 ? 0 : common / covered;
}

// Pairs of read and truth blocks, one to one: every pair of the same day overlapping by more than LEAST_OVERLAP, the
// largest overlap first, so that the order of the blocks read does not change the pairing.
export function paired(read: readonly ReadBlock[], truth: readonly TruthBlock[]): [number, number][] {
  const candidates = read
    .flatMap((one, readIndex) =>
      truth.map((time, truthIndex) => ({
        readIndex,
        truthIndex,
        share: one.weekday === time.weekday ? overlap(one, time) : 0,
      })),
    )
    .filter(({ share }) => share > LEAST_OVERLAP)
    .toSorted((a, b) => b.share - a.share || a.readIndex - b.readIndex || a.truthIndex - b.truthIndex);
  const [readTaken, truthTaken] = [new Set<number>(), new Set<number>()];
  const pairs: [number, number][] = [];
  for (const { readIndex, truthIndex } of candidates) {
    if (!readTaken.has(readIndex) && !truthTaken.has(truthIndex)) {
      readTaken.add(readIndex);
      truthTaken.add(truthIndex);
      pairs.push([readIndex, truthIndex]);
    }
  }
  return pairs;
}

const bare = (text: string): string => text.replaceAll(/\s+/gu, '');

function nameCause(read: string, truth: string): string {
  if (bare(read) === bare(truth)) {
    return 'only spaces differ';
  }
  if (bare(truth).startsWith(bare(read)) || bare(read).startsWith(bare(truth))) {
    return 'one is the start of the other';
  }
  return 'other text';
}

function roomCause(read: string | null, truth: string | null): string {
  if (read === null) {
    return 'no room served';
  }
  return truth === null ? 'a room where the picture prints none' : 'another room';
}

const HOW_MISSED: Record<How, string> = {
  grid: 'not served from the placed grid',
  'whole-after-refused': 'not served: the whole picture read after the grid mapping was refused',
  'whole-no-grid': 'not served: the whole picture read, no grid found',
  failed: 'the reading failed',
};

const count = (right: boolean): number => (right ? 1 : 0);

const said = (block: { name: string; weekday: string; start: string; end: string }): string =>
  `${block.name} ${block.weekday} ${block.start}–${block.end}`;

const within = (one: string, other: string): boolean =>
  Math.abs(minutes(one) - minutes(other)) <= TIME_TOLERANCE_MINUTES;

// One pair judged: which fields are right, and the faults of those that are not.
function judged(one: ReadBlock, time: TruthBlock): { counts: Counts; faults: Fault[] } {
  const what = `${said(time)} ${time.roomLine ?? '-'}`;
  const [startRight, endRight] = [within(one.start, time.start), within(one.end, time.end)];
  const nameRight = comparedName(one.name) === comparedName(time.name);
  const roomRight = comparedRoom(one.room) === comparedRoom(time.roomLine);
  const timeRight = startRight && endRight;
  const timeCause = startRight ? 'end off' : endRight ? 'start off' : 'start and end off';
  const faults: Fault[] = [
    ...(timeRight ? [] : [{ kind: 'time' as const, cause: timeCause, detail: `${what} read ${one.start}–${one.end}` }]),
    ...(nameRight
      ? []
      : [
          {
            kind: 'name' as const,
            cause: nameCause(comparedName(one.name), comparedName(time.name)),
            detail: `${what} read "${one.name}"`,
          },
        ]),
    ...(roomRight
      ? []
      : [
          {
            kind: 'room' as const,
            cause: roomCause(one.room, time.roomLine),
            detail: `${what} read ${one.room ?? '-'}`,
          },
        ]),
  ];
  return {
    counts: {
      found: 1,
      startsRight: count(startRight),
      endsRight: count(endRight),
      timesRight: count(timeRight),
      namesRight: count(nameRight),
      roomsRight: count(roomRight),
      allRight: count(timeRight && nameRight && roomRight),
    },
    faults,
  };
}

const NO_COUNTS: Counts = {
  found: 0,
  startsRight: 0,
  endsRight: 0,
  timesRight: 0,
  namesRight: 0,
  roomsRight: 0,
  allRight: 0,
};

function added(one: Counts, other: Counts): Counts {
  return {
    found: one.found + other.found,
    startsRight: one.startsRight + other.startsRight,
    endsRight: one.endsRight + other.endsRight,
    timesRight: one.timesRight + other.timesRight,
    namesRight: one.namesRight + other.namesRight,
    roomsRight: one.roomsRight + other.roomsRight,
    allRight: one.allRight + other.allRight,
  };
}

// The blocks read that pair with no truth block. On a picture that shows a weekend column its truth leaves out, as many
// blocks served on that day as the picture shows there are set aside: never right, never invented, counted on their
// own line. Every other is invented, a weekend block on a picture with no weekend column included.
function unpaired(
  picture: string,
  read: readonly ReadBlock[],
  taken: ReadonlySet<number>,
): { invented: ReadBlock[]; weekend: ReadBlock[] } {
  const shown = { ...WEEKEND_BLOCKS_SHOWN[picture] };
  const [invented, weekend]: [ReadBlock[], ReadBlock[]] = [[], []];
  for (const one of read.filter((_, index) => !taken.has(index))) {
    const day = one.weekday === 'saturday' || one.weekday === 'sunday' ? one.weekday : null;
    if (day !== null && (shown[day] ?? 0) > 0) {
      shown[day] = (shown[day] ?? 0) - 1;
      weekend.push(one);
    } else {
      invented.push(one);
    }
  }
  return { invented, weekend };
}

function missedCause(
  reading: Reading,
  time: TruthBlock,
  unpairedBlocks: readonly ReadBlock[],
  leftOut: readonly LeftOut[],
): string {
  if (reading.how !== 'failed' && unpairedBlocks.some(({ name }) => comparedName(name) === comparedName(time.name))) {
    return 'served at another day or time';
  }
  const dropped = leftOut.find(
    (one) =>
      (one.weekday === null || one.weekday === time.weekday) && (one.start === null || within(one.start, time.start)),
  );
  return dropped === undefined
    ? HOW_MISSED[reading.how]
    : `${HOW_MISSED[reading.how]}; a block there left out by the checks (${dropped.reason})`;
}

function inventedCause(picture: string, one: ReadBlock, truth: TestTruth): string {
  if (one.weekday === 'saturday' || one.weekday === 'sunday') {
    return (WEEKEND_BLOCKS_SHOWN[picture]?.[one.weekday] ?? 0) > 0
      ? 'beyond the weekend blocks the picture shows'
      : 'on a weekend day the picture does not show';
  }
  return truth.times.some(({ name }) => comparedName(name) === comparedName(one.name))
    ? 'a true class at another day or time'
    : 'a class not on the picture';
}

export function scoreReading(reading: Reading, truth: TestTruth): ReadingScore {
  const read = readBlocks(reading.served);
  const pairs = paired(read, truth.times);
  const judgements = pairs.flatMap(([readIndex, truthIndex]) => {
    const [one, time] = [read[readIndex], truth.times[truthIndex]];
    return one === undefined || time === undefined ? [] : [judged(one, time)];
  });
  const { invented, weekend } = unpaired(reading.picture, read, new Set(pairs.map(([readIndex]) => readIndex)));
  const truthTaken = new Set(pairs.map(([, truthIndex]) => truthIndex));
  const leftOut = reading.served?.kind === 'read' ? reading.served.leftOut : [];
  const missed = truth.times
    .filter((_, index) => !truthTaken.has(index))
    .map((time) => ({
      kind: 'missed' as const,
      cause: missedCause(reading, time, [...invented, ...weekend], leftOut),
      detail: said(time),
    }));
  const counts = judgements.reduce((sum, { counts: one }) => added(sum, one), NO_COUNTS);
  return {
    picture: reading.picture,
    n: reading.n,
    how: reading.how,
    truthBlocks: truth.times.length,
    ...counts,
    invented: invented.length,
    setAside: weekend.length,
    weekend: weekend.map((one) => `${said(one)} ${one.room ?? '-'}`),
    whole: counts.allRight === truth.times.length && invented.length === 0,
    faults: [
      ...missed,
      ...judgements.flatMap(({ faults }) => faults),
      ...invented.map((one) => ({
        kind: 'invented' as const,
        cause: inventedCause(reading.picture, one, truth),
        detail: `${said(one)} ${one.room ?? '-'}`,
      })),
    ],
  };
}
