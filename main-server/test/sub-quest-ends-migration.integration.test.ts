/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { randomUUID } from 'node:crypto';
import { inject } from 'vitest';
import { type PrismaClient } from '../src/generated/prisma/client.js';
import { connect, migrate } from './containers.js';
import { insert, insertSteps, migrateBefore, stamp } from './old-schema.js';

const THE_MIGRATION = '20261130120000_fill_sub_quest_ends';

let shared: PrismaClient;
let prisma: PrismaClient;
let name: string;

const at = (clock: string, date = '2026-12-01'): Date => new Date(`${date}T${clock}:00+09:00`);

// The steps kept before it, by title, with their start and end.
const STEPS: { title: string; startsAt: Date | null; endsAt: Date | null }[] = [
  { title: 'start alone', startsAt: at('14:00'), endsAt: null },
  { title: 'late evening', startsAt: at('23:30'), endsAt: null },
  { title: 'just before midnight', startsAt: at('23:57'), endsAt: null },
  // 00:30 in Korea is still the previous day in UTC: its day is Korea's.
  { title: 'after midnight', startsAt: at('00:30'), endsAt: null },
  { title: 'with an end', startsAt: at('14:00'), endsAt: at('14:20') },
  { title: 'no time', startsAt: null, endsAt: null },
];

// Each step's end, by title, after the migration.
async function endsByTitle(): Promise<Record<string, Date | null>> {
  const rows = await prisma.subQuest.findMany({ select: { title: true, endsAt: true } });
  return Object.fromEntries(rows.map(({ title, endsAt }) => [title ?? '', endsAt]));
}

beforeAll(async () => {
  shared = connect(inject('settings').DATABASE_URL);
  name = `migration_${randomUUID().replaceAll('-', '')}`;
  await shared.$executeRawUnsafe(`CREATE DATABASE "${name}"`);
  const url = new URL(inject('settings').DATABASE_URL);
  url.pathname = `/${name}`;
  migrateBefore(url.toString(), THE_MIGRATION);
  prisma = connect(url.toString());
  const leaderId = await insert(
    prisma,
    `INSERT INTO users (google_subject, email, friend_id) VALUES ('100000000000000000301', 'e@snu.ac.kr', 'EEEEEEEE')`,
  );
  const questId = await insert(prisma, `INSERT INTO quests (title, leader_id) VALUES ('스터디', '${leaderId}')`);
  await prisma.$executeRawUnsafe(`INSERT INTO quest_holders (quest_id, user_id) VALUES ('${questId}', '${leaderId}')`);
  await insertSteps(prisma, questId, STEPS);
  // A 파티 for an event that began days before, whose 모이기 at the event's own start keeps a null end on purpose, and a
  // step of it at another time (PR 838 review).
  const eventId = await insert(
    prisma,
    `INSERT INTO global_events (title, description, starts_at, state)
     VALUES ('전시', '', ${stamp(at('10:00', '2026-11-25'))}, 'published')`,
  );
  const partyId = await insert(
    prisma,
    `INSERT INTO quests (title, leader_id, global_event_id) VALUES ('전시 같이', '${leaderId}', '${eventId}')`,
  );
  await insertSteps(prisma, partyId, [
    { title: 'event meeting', startsAt: at('10:00', '2026-11-25'), endsAt: null },
    { title: 'event later', startsAt: at('16:00', '2026-11-25'), endsAt: null },
  ]);
  // One with an end and no start, which only a direct write ever kept.
  await prisma.$executeRawUnsafe(
    `INSERT INTO sub_quests (quest_id, title, ends_at) SELECT id, 'end alone', now() FROM quests`,
  );

  migrate(url.toString());
});

afterAll(async () => {
  await prisma.$disconnect();
  await shared.$executeRawUnsafe(`DROP DATABASE "${name}" WITH (FORCE)`);
  await shared.$disconnect();
});

describe('The migration that gives each step with a start an end', () => {
  it('ends a step with a start alone an hour later, stopped at 23:55 of its day in Korea, but one at its event’s start, and clears an end with no start', async () => {
    expect(await endsByTitle()).toEqual({
      'start alone': at('15:00'),
      'late evening': at('23:55'),
      'just before midnight': at('00:00', '2026-12-02'),
      'after midnight': at('01:30'),
      'with an end': at('14:20'),
      'no time': null,
      'end alone': null,
      'event meeting': null,
      'event later': at('17:00', '2026-11-25'),
    });
  });
});
