/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { describe, expect, it } from 'vitest';
import { nextSubQuestOf, stepsAheadOf } from '../src/quests/dto/quest.dto.js';

// P05 ticket 98: the 파티's scene shows one who has not joined a recruiting Quest its steps, as an invitation's card
// shows its invitee. Partitions of a Sub Quest: passed, under way, ahead with a time, and with no time; the attending
// one of a cancelled Global Event is left out by the event's state, which these steps do not have.

type Stored = Parameters<typeof stepsAheadOf>[0]['subQuests'][number];

const NOW = new Date('2026-12-01T09:00:00+09:00');

function step(id: string, title: string, startsAt: string | null, endsAt: string | null): Stored {
  return {
    id,
    questId: 'q1',
    attending: false,
    title,
    startsAt: startsAt === null ? null : new Date(startsAt),
    endsAt: endsAt === null ? null : new Date(endsAt),
    placeId: null,
    place: null,
    latitude: null,
    longitude: null,
    placeLabel: '교수회관 근처',
    createdAt: NOW,
  };
}

const STEPS = [
  step('s1', '어제 모이기', '2026-11-30T18:00:00+09:00', '2026-11-30T19:00:00+09:00'),
  step('s2', '자료 조사', '2026-12-01T08:30:00+09:00', '2026-12-01T10:00:00+09:00'),
  step('s3', '회의', '2026-12-01T17:30:00+09:00', '2026-12-01T19:00:00+09:00'),
  step('s4', '뒤풀이', null, null),
];

describe('The steps a recruiting Quest shows one who has not joined', () => {
  it('are its Sub Quests not passed, in order, the one under way first', () => {
    const steps = stepsAheadOf({ globalEvent: null, subQuests: STEPS }, NOW);

    expect(steps.map(({ id, title }) => [id, title])).toEqual([
      ['s2', '자료 조사'],
      ['s3', '회의'],
      ['s4', '뒤풀이'],
    ]);
    expect(steps[0]).toMatchObject({ startsAt: '2026-11-30T23:30:00.000Z', place: { label: '교수회관 근처' } });
  });

  it('begin with the Quest’s next Sub Quest', () => {
    expect(nextSubQuestOf({ globalEvent: null, subQuests: STEPS }, NOW)).toEqual(
      stepsAheadOf({ globalEvent: null, subQuests: STEPS }, NOW)[0],
    );
  });

  it('are none once every Sub Quest has passed', () => {
    expect(stepsAheadOf({ globalEvent: null, subQuests: STEPS.slice(0, 1) }, NOW)).toEqual([]);
    expect(nextSubQuestOf({ globalEvent: null, subQuests: STEPS.slice(0, 1) }, NOW)).toBeNull();
  });
});
