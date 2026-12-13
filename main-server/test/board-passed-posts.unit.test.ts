/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { describe, expect, it } from 'vitest';
import { type GlobalEvent, GlobalEventState } from '../src/generated/prisma/client.js';
import { type StoredQuest, subQuestContentsOf } from '../src/quests/dto/quest.dto.js';
import { onBoard } from '../src/quests/on-board.js';

// P06 ticket 200: the 파티 board leaves a recruiting Quest out once every timed Sub Quest has passed, an untimed one
// remaining or not, and a Quest with no timed Sub Quest 7 days after it was made. A step with a start and no end has
// passed when its start's day in Korea is over; a cancelled step has passed.

type StoredStep = StoredQuest['subQuests'][number];

const NOW = new Date('2026-12-03T12:00:00+09:00');
const DAY_MS = 24 * 60 * 60 * 1000;

function step(id: string, startsAt: string | null, endsAt: string | null, attending = false): StoredStep {
  return {
    id,
    questId: 'q1',
    attending,
    title: attending ? null : id,
    startsAt: startsAt === null ? null : new Date(startsAt),
    endsAt: endsAt === null ? null : new Date(endsAt),
    placeId: null,
    place: null,
    latitude: null,
    longitude: null,
    placeLabel: null,
    createdAt: NOW,
  };
}

function event(
  startsAt: string,
  endsAt: string | null,
  state: GlobalEventState = GlobalEventState.published,
): GlobalEvent {
  return {
    id: 'e1',
    title: '음악회',
    description: '',
    startsAt: new Date(startsAt),
    endsAt: endsAt === null ? null : new Date(endsAt),
    timeOfDayKnown: true,
    place: '문화관',
    latitude: 37.46,
    longitude: 126.95,
    state,
    version: 1,
    publicationRoute: null,
    needsAdministrator: false,
    retiredPostNumber: null,
    retiredSourceUrl: null,
    publishedAt: null,
    topicsReadAt: null,
    topics: [],
    topicsTries: 0,
  };
}

interface Posted {
  subQuests: StoredStep[];
  createdAt: Date;
  globalEvent: GlobalEvent | null;
}

function quest(
  subQuests: StoredStep[],
  { createdAt = NOW, globalEvent = null }: { createdAt?: Date; globalEvent?: GlobalEvent | null } = {},
): Posted {
  return { subQuests, createdAt, globalEvent };
}

// As the list reads it: each Sub Quest's content, the attending one's from its Global Event.
const listed = ({ subQuests, createdAt, globalEvent }: Posted, now = NOW): boolean =>
  onBoard(subQuestContentsOf({ title: '파티', subQuests, globalEvent, holders: [] }), createdAt, now);
const daysAgo = (days: number): Date => new Date(NOW.getTime() - days * DAY_MS);

describe('The board and a Quest with timed Sub Quests', () => {
  it('keeps it while a timed step has not ended, an untimed one beside it', () => {
    const stored = quest([
      step('저녁', '2026-12-03T18:00:00+09:00', '2026-12-03T19:00:00+09:00'),
      step('뒤풀이', null, null),
    ]);

    expect(listed(stored)).toBe(true);
  });

  it('leaves it out once its only timed step has passed, though an untimed one remains', () => {
    const stored = quest([
      step('점심', '2026-12-03T11:00:00+09:00', '2026-12-03T11:30:00+09:00'),
      step('카페', null, null),
    ]);

    expect(listed(stored)).toBe(false);
  });

  it('leaves it out at the end itself, not a moment later', () => {
    const stored = quest([step('점심', '2026-12-03T11:00:00+09:00', '2026-12-03T12:00:00+09:00')]);

    expect(listed(stored, new Date(NOW.getTime() - 1))).toBe(true);
    expect(listed(stored)).toBe(false);
  });

  it('counts a cancelled step as passed: the attending step of a cancelled Global Event', () => {
    const cancelled = event('2026-12-05T19:00:00+09:00', '2026-12-05T21:00:00+09:00', GlobalEventState.cancelled);
    const stored = quest([step('a', null, null, true), step('카페', null, null)], { globalEvent: cancelled });

    expect(listed(stored)).toBe(false);
  });
});

describe('The board and a step with a start and no end', () => {
  it('keeps it through its start’s day in Korea, and leaves it out at 24:00 there', () => {
    const stored = quest([step('모이기', '2026-12-02T19:00:00+09:00', null)]);

    expect(listed(stored, new Date('2026-12-02T23:59:59+09:00'))).toBe(true);
    expect(listed(stored, new Date('2026-12-03T00:00:00+09:00'))).toBe(false);
  });

  it('reads the day in Korea, not in UTC: 08:00 there is the day before in UTC', () => {
    const stored = quest([step('아침', '2026-12-03T08:00:00+09:00', null)]);

    expect(listed(stored, new Date('2026-12-03T23:30:00+09:00'))).toBe(true);
    expect(listed(stored, new Date('2026-12-04T00:00:00+09:00'))).toBe(false);
  });

  it('goes by the Global Event for the attending step of an event with no end', () => {
    const stored = quest([step('a', null, null, true)], {
      globalEvent: event('2026-11-20T00:00:00+09:00', null),
      createdAt: daysAgo(20),
    });

    expect(listed(stored, new Date('2026-11-20T23:00:00+09:00'))).toBe(true);
    expect(listed(stored)).toBe(false);
  });

  it('keeps a Quest for an event weeks away, made long ago', () => {
    const stored = quest([step('a', null, null, true)], {
      globalEvent: event('2026-12-24T00:00:00+09:00', null),
      createdAt: daysAgo(30),
    });

    expect(listed(stored)).toBe(true);
  });
});

describe('The board and a Quest with no timed Sub Quest', () => {
  it('keeps one made 6 days ago and leaves out one made 8 days ago', () => {
    const steps = [step('산책', null, null), step('카페', null, null)];

    expect(listed(quest(steps, { createdAt: daysAgo(6) }))).toBe(true);
    expect(listed(quest(steps, { createdAt: daysAgo(8) }))).toBe(false);
  });

  it('leaves it out exactly 7 days after it was made', () => {
    const stored = quest([step('산책', null, null)], { createdAt: daysAgo(7) });

    expect(listed(stored, new Date(NOW.getTime() - 1))).toBe(true);
    expect(listed(stored)).toBe(false);
  });

  it('leaves out one with no Sub Quest at all', () => {
    expect(listed(quest([]))).toBe(false);
  });
});
