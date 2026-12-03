/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of a poster's reading (P05-134): two readings that agree or not, on a Place or elsewhere, a sitting the
// rules read, a day alone; and what the text's answer leaves to the posters.

import {
  type AnsweredSession,
  type JudgedSession,
  type JudgementAnswer,
} from '../src/global-events/judgement-answer.js';
import { POST_SOURCES } from '../src/global-events/post-sources.js';
import { agreedPosterSessions, needsPosters, withPosterSessions } from '../src/global-events/poster-reading.js';

const PLACES = [{ id: 'p17', name: '법학관2', number: '17', latitude: 37.46, longitude: 126.95 }];
const CONTEXT = { source: POST_SOURCES.snu_events, places: PLACES, readStarts: [] };

function session(changes: Partial<AnsweredSession> = {}): AnsweredSession {
  return {
    start: '2026-11-24T12:30',
    end: '2026-11-24T14:30',
    place: '서울대학교 17동 6층 서암홀, 온라인 병행',
    name: null,
    period: null,
    lines: { start: [], end: [], place: [], name: [], period: [] },
    ...changes,
  };
}

function answer(...sessions: AnsweredSession[]): JudgementAnswer {
  return { isEvent: true, sessions };
}

function failing({ checks }: JudgedSession): string[] {
  return checks.filter(({ passed }) => !passed).map(({ name }) => name);
}

describe('agreedPosterSessions', () => {
  it('passes a sitting both readings give at the same time and Place, marked as read from the poster', () => {
    const [agreed] = agreedPosterSessions(answer(session()), answer(session()), CONTEXT, []);

    expect(agreed === undefined ? null : [failing(agreed), agreed.fromPoster, agreed.placeId]).toEqual([
      [],
      true,
      'p17',
    ]);
  });

  it.each([
    ['another start', session({ start: '2026-11-24T13:30' })],
    ['another end', session({ end: '2026-11-24T15:00' })],
    ['another place', session({ place: '서울대학교 83동 101호' })],
  ])('fails postersAgree and every check of a quoted line when the second gives %s', (_case, other) => {
    const [read] = agreedPosterSessions(answer(session()), answer(other), CONTEXT, []);

    expect(read === undefined ? [] : failing(read)).toContain('postersAgree');
    expect(read === undefined ? [] : failing(read)).toContain('linesInPost');
  });

  it.each([
    ['a place off the campus', session({ place: '인천 네스트호텔' }), 'placeMatches'],
    ['a day alone', session({ start: '2026-11-24', end: null }), 'hasTimeOfDay'],
  ])('fails on %s, though both agree', (_case, both, check) => {
    const [read] = agreedPosterSessions(answer(both), answer(both), CONTEXT, []);

    expect(read === undefined ? [] : failing(read)).toContain(check);
  });

  it('is not new at a start the rules read', () => {
    const [read] = agreedPosterSessions(answer(session()), answer(session()), CONTEXT, [
      new Date('2026-11-24T12:30:00+09:00'),
    ]);

    expect(read === undefined ? [] : failing(read)).toEqual(['newSession']);
  });
});

describe('needsPosters', () => {
  it.each([
    ['no session', answer(), true],
    ['a session without its place', answer(session({ place: null })), true],
    ['a session with a day alone', answer(session({ start: '2026-11-24' })), true],
    ['a session with both', answer(session()), false],
    ['no event', { isEvent: false, sessions: [] }, false],
  ])('%s → %s', (_case, read, needed) => {
    expect(needsPosters(read)).toBe(needed);
  });
});

describe('withPosterSessions', () => {
  it("replaces the text's failing session of the poster's day, and keeps the rest", () => {
    const posters = agreedPosterSessions(answer(session()), answer(session()), CONTEXT, []);
    const text = posters.map((poster) => ({ ...poster, start: '2026-11-24', passed: false, fromPoster: false }));
    const other = text.map((each) => ({ ...each, start: '2026-11-25' }));

    expect(withPosterSessions([...text, ...other], posters).map(({ start }) => start)).toEqual([
      '2026-11-25',
      '2026-11-24T12:30',
    ]);
  });
});
