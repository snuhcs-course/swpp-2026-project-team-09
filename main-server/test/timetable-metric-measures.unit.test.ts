/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { clusteredShare, wilson } from '../eval/timetable-reading/intervals.ts';
import { measures } from '../eval/timetable-reading/measures.ts';
import { type ReadingScore } from '../eval/timetable-reading/metric.ts';
import {
  failedReadings,
  fromMainServer,
  localPath,
  onePromptVersion,
  rereadList,
  resultsKind,
  retriedCalls,
  servedFrom,
} from '../eval/timetable-reading/metric-run.ts';
import { pictureOf, testNames } from '../eval/timetable-reading/test-set.ts';

// P06 ticket 217: the metric's measures and intervals, the test set's pictures, and a saved answer served again.

const OTHER = 'snutt-r01-shot-light-android-기본';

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
    weekend: [],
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

describe('a file the run writes', () => {
  // Prettier finds the project's settings only from the real folder; a percent-encoded one does not exist.
  it('is named by its decoded path, spaces and Korean letters as they are', () => {
    expect(localPath(new URL('file:///tmp/a%20run/%EA%B8%B0%EB%B3%B8.1.json'))).toBe('/tmp/a run/기본.1.json');
  });
});

describe('the readings REREAD names', () => {
  const names = ['snutt-s09-shot-light-ios-기본', 'snutt-s12-save-light-ios-기본'];

  it('are trimmed and normalised to NFC', () => {
    const value = ` snutt-s09-shot-light-ios-기본.1 ,${'snutt-s12-save-light-ios-기본'.normalize('NFD')}.3`;
    expect(rereadList(value, names)).toEqual(['snutt-s09-shot-light-ios-기본.1', 'snutt-s12-save-light-ios-기본.3']);
  });

  it('refuse an unknown picture, a reading past k, or an empty entry', () => {
    expect(() => rereadList('snutt-s99-shot-light-ios-기본.1', names)).toThrow(/snutt-s99/u);
    expect(() => rereadList('snutt-s09-shot-light-ios-기본.4', names)).toThrow(/\.4/u);
    expect(() => rereadList('snutt-s09-shot-light-ios-기본.1,', names)).toThrow(/empty/u);
    expect(() => rereadList('', names)).toThrow(/empty/u);
  });
});

describe('the prompt version of a run', () => {
  it('is the one version its readings saved', () => {
    expect(onePromptVersion([{ promptVersion: 'a' }, { promptVersion: 'a' }])).toBe('a');
    expect(onePromptVersion([{}])).toBeNull();
  });

  it('refuses readings of two versions', () => {
    expect(() => onePromptVersion([{ promptVersion: 'a' }, { promptVersion: 'b' }])).toThrow(/a, b/u);
  });
});

describe('a path the run logs', () => {
  it('is from main-server/, with no folder of this computer', () => {
    const file = new URL('../eval/timetable-reading/results/2026-12-04-21ed4b02.md', import.meta.url);
    expect(fromMainServer(file)).toBe('eval/timetable-reading/results/2026-12-04-21ed4b02.md');
  });
});

describe('what a results file says it is', () => {
  it('is the metric when readings were read again after a provider’s failed call', () => {
    const kind = resultsKind('run', [{ promptVersion: 'a' }, { promptVersion: 'a', reread: true }]);
    expect([kind.slug, kind.heading]).toEqual([
      'metric',
      'Timetable reading metric: the metric (provider-failed readings read again once; rule changed after the first pass)',
    ]);
  });

  it('is the first pass for a metric run with nothing read again', () => {
    expect(resultsKind('run', [{ promptVersion: 'a' }]).slug).toBe('first-pass');
  });

  it('is the run of ticket 218 when every reading recorded its calls', () => {
    const kind = resultsKind('run', [{ promptVersion: 'a', callLog: [] }]);
    expect(kind.slug).toBe('dropped-call-retried');
    expect(kind.note).toContain('every block of a failed reading counts as missed');
  });

  it('is a scoring of saved answers for readings no metric run saved', () => {
    expect(resultsKind('test-2026-12-t1', [{}]).slug).toBe('rescore-test-2026-12-t1');
  });
});

describe('the failed readings', () => {
  it('are counted by kind, with the readings read again', () => {
    const [, , line] = failedReadings([
      { failed: 'TimeoutError: the time per message ran out' },
      { failed: 'APICallError: HTTP none from OpenRouter' },
      { reread: true },
      {},
    ]);
    expect(line).toContain('Of 4 readings, 2 failed');
    expect(line).toContain("1 cut by the route's 24 s deadline, 1 stopped by a provider's call");
    expect(line).toContain('1 readings were read again once');
  });
});

describe('the calls the server tried again', () => {
  const answered = { requests: ['HTTP 200'], ended: 'answered' };
  const droppedThenAnswered = {
    requests: ['no HTTP status (TypeError, UND_ERR_SOCKET)', 'HTTP 200'],
    ended: 'answered',
  };

  it('are counted by what the first request came to and how the call ended', () => {
    const lines = retriedCalls([{ callLog: [answered, droppedThenAnswered] }, { callLog: [droppedThenAnswered] }]);
    expect(lines).toContain(
      '3 model calls sent 5 HTTP requests. 2 calls had a request that got no HTTP status. 2 calls, in 2 readings, were sent more than once:',
    );
    expect(lines).toContain('- 2 × first no HTTP status (TypeError, UND_ERR_SOCKET), then HTTP 200; the call answered');
  });

  it('are not reported for a run that did not record its calls', () => {
    expect(retriedCalls([{ callLog: [answered] }, {}])).toEqual([]);
  });

  it("make the failed readings say the server's rule of ticket 218", () => {
    const [, , line] = failedReadings([{ callLog: [answered] }]);
    expect(line).toContain("a timetable reading's call once more when it got no HTTP status");
  });
});
