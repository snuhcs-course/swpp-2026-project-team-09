/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { clusteredShare, wilson } from '../eval/timetable-reading/intervals.ts';
import { measures } from '../eval/timetable-reading/measures.ts';
import { comparedName, comparedRoom } from '../eval/timetable-reading/compared.ts';
import {
  paired,
  type ReadBlock,
  type Reading,
  type ReadingScore,
  scoreReading,
} from '../eval/timetable-reading/metric.ts';
import { servedFrom } from '../eval/timetable-reading/metric-run.ts';
import { pictureOf, testNames, type TestTruth } from '../eval/timetable-reading/test-set.ts';
import { type TimetableReading } from '../src/timetable-reading/reading-checks.js';
import { type Weekday } from '../src/timetable-reading/labels.js';

// P06 ticket 217: the metric's rules on the frozen timetable test set, on readings and truth written here.

const S09 = 'snutt-s09-shot-light-ios-기본';
const OTHER = 'snutt-r01-shot-light-android-기본';

function truthOf(...times: [Weekday, string, string, string, string | null][]): TestTruth {
  return {
    title: null,
    times: times.map(([weekday, start, end, name, roomLine]) => ({ weekday, start, end, name, roomLine })),
  };
}

function served(...blocks: ReadBlock[]): TimetableReading {
  return {
    kind: 'read',
    title: null,
    classes: blocks.map(({ name, ...time }) => ({ name, times: [time] })),
    leftOut: [],
  };
}

function block(weekday: Weekday, start: string, end: string, name: string, room: string | null): ReadBlock {
  return { weekday, start, end, name, room };
}

function readingOf(picture: string, ...blocks: ReadBlock[]): Reading {
  return { picture, n: 1, how: 'grid', served: served(...blocks) };
}

const ONE = truthOf(['monday', '09:30', '10:45', '운영체제', '301-203']);

describe('a block’s times', () => {
  it('are right within 5 minutes of the truth, start and end each', () => {
    const score = scoreReading(readingOf(OTHER, block('monday', '09:35', '10:40', '운영체제', '301-203')), ONE);
    expect([score.startsRight, score.endsRight, score.allRight, score.whole]).toEqual([1, 1, 1, true]);
  });

  it('are wrong past 5 minutes, and the block is still found', () => {
    const score = scoreReading(readingOf(OTHER, block('monday', '09:30', '10:55', '운영체제', '301-203')), ONE);
    expect([score.found, score.startsRight, score.endsRight, score.allRight]).toEqual([1, 1, 0, 0]);
    expect(score.faults).toEqual([expect.objectContaining({ kind: 'time', cause: 'end off' })]);
  });
});

describe('a block’s name', () => {
  it('is compared after NFC, trimming and one space for each run of white space', () => {
    expect(comparedName('  공학수학   1 ')).toBe('공학수학 1');
    expect(comparedName('운영체제'.normalize('NFD'))).toBe('운영체제');
  });

  it('is wrong when a space is added inside a word', () => {
    const score = scoreReading(readingOf(OTHER, block('monday', '09:30', '10:45', '운영 체제', '301-203')), ONE);
    expect(score.namesRight).toBe(0);
    expect(score.faults).toEqual([expect.objectContaining({ kind: 'name', cause: 'only spaces differ' })]);
  });

  // The truth keeps the "…" printed on a cut name; the app stores it without the mark (`completedNames`).
  it('is right when the truth’s cut mark "…" is the only difference', () => {
    const truth = truthOf(['tuesday', '15:30', '16:45', '대학 글쓰기 2: 과학기술글쓰…', '1-101']);
    const score = scoreReading(
      readingOf(OTHER, block('tuesday', '15:30', '16:45', '대학 글쓰기 2: 과학기술글쓰', '1-101')),
      truth,
    );
    expect(score.namesRight).toBe(1);
  });

  it('is wrong when the served name is cut shorter than the printed one', () => {
    const truth = truthOf(['tuesday', '15:30', '16:45', '대학 글쓰기 2: 과학기술글쓰…', '1-101']);
    const score = scoreReading(readingOf(OTHER, block('tuesday', '15:30', '16:45', '대학 글쓰기 2', '1-101')), truth);
    expect(score.faults).toEqual([expect.objectContaining({ kind: 'name', cause: 'one is the start of the other' })]);
  });
});

describe('a block’s room', () => {
  it('is compared without spaces around hyphens and without a note in brackets, closed or cut', () => {
    expect(comparedRoom('11-215(무선랜제공)')).toBe('11-215');
    expect(comparedRoom('36-106A(무선')).toBe('36-106A');
    expect(comparedRoom(' 302 - 311-1 ')).toBe('302-311-1');
    expect(comparedRoom(null)).toBeNull();
    expect(comparedRoom('')).toBeNull();
  });

  it('is right when both have none, and wrong when the picture prints one and none is served', () => {
    const none = truthOf(['monday', '09:30', '10:45', '운영체제', null]);
    expect(scoreReading(readingOf(OTHER, block('monday', '09:30', '10:45', '운영체제', null)), none).roomsRight).toBe(
      1,
    );
    const score = scoreReading(readingOf(OTHER, block('monday', '09:30', '10:45', '운영체제', null)), ONE);
    expect(score.faults).toEqual([expect.objectContaining({ kind: 'room', cause: 'no room served' })]);
  });
});

describe('missed and invented blocks', () => {
  it('counts a block served on the wrong day as invented and the true one as missed', () => {
    const score = scoreReading(readingOf(OTHER, block('tuesday', '09:30', '10:45', '운영체제', '301-203')), ONE);
    expect([score.found, score.invented, score.whole]).toEqual([0, 1, false]);
    expect(score.faults.map(({ kind, cause }) => `${kind}: ${cause}`)).toEqual([
      'missed: served at another day or time',
      'invented: a true class at another day or time',
    ]);
  });
});

describe('the pairing', () => {
  it('pairs a block only when it overlaps the truth by more than a third', () => {
    const third = scoreReading(readingOf(OTHER, block('monday', '10:20', '11:30', '운영체제', '301-203')), ONE);
    expect([third.found, third.invented]).toEqual([0, 1]);
  });

  // Two classes drawn side by side over each other's times. Taken in the order read, the first block would take B
  // (its larger overlap) and leave the second, B itself, unpaired.
  it('pairs the largest overlaps first, whatever the order read', () => {
    const truth = truthOf(['monday', '09:00', '10:00', 'A', null], ['monday', '09:30', '10:30', 'B', null]);
    const near = block('monday', '09:20', '10:20', 'A', null);
    const exact = block('monday', '09:30', '10:30', 'B', null);
    expect(paired([near, exact], truth.times).toSorted(([one], [other]) => one - other)).toEqual([
      [0, 0],
      [1, 1],
    ]);
    for (const order of [
      [near, exact],
      [exact, near],
    ]) {
      const score = scoreReading(readingOf(OTHER, ...order), truth);
      expect([score.found, score.namesRight, score.invented]).toEqual([2, 2, 0]);
    }
  });
});

describe('a block missed', () => {
  it('counts every truth block missed when the reading failed', () => {
    const failed: Reading = { picture: OTHER, n: 1, how: 'failed', served: null, cause: 'timeout' };
    const score = scoreReading(failed, ONE);
    expect([score.found, score.whole]).toEqual([0, false]);
    expect(score.faults).toEqual([
      { kind: 'missed', cause: 'the reading failed', detail: '운영체제 monday 09:30–10:45' },
    ]);
  });

  it('names the check that left out a block the truth has', () => {
    const left: Reading = {
      picture: OTHER,
      n: 1,
      how: 'whole-after-refused',
      served: {
        kind: 'read',
        title: null,
        classes: [],
        leftOut: [{ weekday: null, name: '운영체제', start: '09:30', end: '10:45', reason: 'no-day' }],
      },
    };
    expect(scoreReading(left, ONE).faults[0]?.cause).toContain('left out by the checks (no-day)');
  });
});

describe('a Saturday block', () => {
  const s09 = truthOf(['monday', '09:30', '10:45', '딥러닝의 기초', '301-118']);
  const monday = block('monday', '09:30', '10:45', '딥러닝의 기초', '301-118');
  const saturday = block('saturday', '09:00', '10:50', '(공유)학부생 연구 인턴', null);

  // s09's picture shows one Saturday block, which its truth leaves out (the set covers Monday to Friday).
  it('read on s09 is set aside, neither right nor invented', () => {
    const score = scoreReading(readingOf(S09, monday, saturday), s09);
    expect([score.allRight, score.invented, score.setAside, score.whole]).toEqual([1, 0, 1, true]);
  });

  it('read twice on s09 is invented the second time', () => {
    const other = block('saturday', '13:00', '14:50', '(공유)학부생 연구 인턴', null);
    const score = scoreReading(readingOf(S09, monday, saturday, other), s09);
    expect([score.setAside, score.invented]).toEqual([1, 1]);
  });

  it('read on a picture that shows none is invented', () => {
    const score = scoreReading(readingOf(OTHER, monday, saturday), s09);
    expect([score.invented, score.whole]).toEqual([1, false]);
  });
});

function scoreOf(picture: string, n: number, whole: boolean, allRight: number): ReadingScore {
  return {
    picture,
    n,
    how: 'grid',
    truthBlocks: 10,
    found: 10,
    startsRight: 10,
    endsRight: 10,
    timesRight: 10,
    namesRight: allRight,
    roomsRight: 10,
    allRight,
    invented: 0,
    setAside: 0,
    whole,
    faults: [],
  };
}

describe('pass@3 and pass^3', () => {
  it('counts pass@3 as a picture read whole right once, and pass^3 as every time', () => {
    const scores = [
      ...[1, 2, 3].map((n) => scoreOf('a', n, true, 10)),
      ...[1, 2, 3].map((n) => scoreOf('b', n, n === 2, n === 2 ? 10 : 9)),
      ...[1, 2, 3].map((n) => scoreOf('c', n, false, 9)),
    ];
    const result = measures(scores);
    expect([result.passAtK.value, result.passHatK.value]).toEqual([2 / 3, 1 / 3]);
    expect(result.fields.allRight.value).toBeCloseTo(85 / 90);
    expect(result.wholeTimetables.value).toBeCloseTo(4 / 9);
    expect([result.pictures, result.readings, result.truthBlocks]).toEqual([3, 9, 90]);
  });
});

describe('the intervals', () => {
  it('gives a bootstrap interval that holds the share and draws whole pictures', () => {
    const estimate = clusteredShare([
      { numerator: 30, denominator: 30 },
      { numerator: 0, denominator: 30 },
      { numerator: 27, denominator: 30 },
    ]);
    expect(estimate.value).toBeCloseTo(57 / 90);
    expect(estimate.low).toBeLessThan(estimate.value);
    expect(estimate.high).toBeGreaterThan(estimate.value);
    expect(estimate.low).toBeGreaterThanOrEqual(0);
    expect(estimate.high).toBeLessThanOrEqual(1);
    expect(clusteredShare([{ numerator: 5, denominator: 10 }]).low).toBe(0.5);
  });

  it('gives a Wilson interval that is not empty when every picture passes', () => {
    const all = wilson(40, 40);
    expect([all.value, all.high]).toEqual([1, 1]);
    expect(all.low).toBeCloseTo(0.912, 3);
  });
});

describe('the test set', () => {
  it('has 40 pictures, ten of them tuned', () => {
    const names = testNames();
    expect(names).toHaveLength(40);
    expect(names.filter((name) => pictureOf(name).tuned)).toHaveLength(10);
  });

  it('reads app, timetable and capture from a picture’s name', () => {
    expect(pictureOf('everytime-s10-shot-dark-android-기본')).toEqual({
      name: 'everytime-s10-shot-dark-android-기본',
      app: '에브리타임',
      timetable: 's10',
      capture: 'shot',
      mode: 'dark',
      device: 'android',
      tuned: true,
    });
  });
});

describe('a saved answer, served', () => {
  // A 12-hour axis on which "8:00" is no label: placed from the pixels it is that time (`offAxisMinutes`), read on
  // the whole picture it stays unread. The server passes `placed`; the experiment's scoring did not.
  const answer = {
    title: null,
    axis: ['9', '10', '11', '12', '1', '2', '3', '4', '5', '6'],
    blocks: [
      { day: '월', start: '8:00', end: '9:15', nameLines: ['운영체제'], name: '운영체제', room: null, cut: false },
    ],
  };

  it('is checked as placed when the grid’s mapping held, as the route does', async () => {
    const one = await servedFrom(OTHER, 1, { mapped: true, sides: [null], answer });
    expect(one.served?.kind === 'read' ? one.served.classes : []).toEqual([
      { name: '운영체제', times: [{ weekday: 'monday', start: '08:00', end: '09:15', room: null }] },
    ]);
  });

  it('is checked as read on the whole picture otherwise', async () => {
    const one = await servedFrom(OTHER, 1, { mapped: false, answer });
    expect(one.how).toBe('whole-after-refused');
    expect(one.served?.kind === 'read' ? one.served.classes : []).toEqual([]);
  });

  it('is a failed reading when the run saved a failure', async () => {
    const one = await servedFrom(OTHER, 1, { failed: 'APICallError: HTTP 529' });
    expect([one.how, one.served, one.cause]).toEqual(['failed', null, 'APICallError: HTTP 529']);
  });
});
