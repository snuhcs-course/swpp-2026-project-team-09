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
import { insert, insertSteps, migrateBefore } from './old-schema.js';

const THE_MIGRATION = '20261130130000_cap_later_day_ends';

let shared: PrismaClient;
let prisma: PrismaClient;
let name: string;

const at = (clock: string, date = '2026-12-01'): Date => new Date(`${date}T${clock}:00+09:00`);

// The steps kept before it, by title, with their start and end.
const STEPS = [
  { title: 'exhibition', startsAt: at('14:00'), endsAt: at('18:00', '2026-12-05') },
  { title: 'late', startsAt: at('23:57'), endsAt: at('01:00', '2026-12-02') },
  { title: 'same day', startsAt: at('14:00'), endsAt: at('15:00') },
  { title: 'midnight', startsAt: at('22:00'), endsAt: at('00:00', '2026-12-02') },
];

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
    `INSERT INTO users (google_subject, email, friend_id) VALUES ('100000000000000000302', 'f@snu.ac.kr', 'FFFFFFFF')`,
  );
  const questId = await insert(prisma, `INSERT INTO quests (title, leader_id) VALUES ('전시', '${leaderId}')`);
  await insertSteps(prisma, questId, STEPS);

  migrate(url.toString());
});

afterAll(async () => {
  await prisma.$disconnect();
  await shared.$executeRawUnsafe(`DROP DATABASE "${name}" WITH (FORCE)`);
  await shared.$disconnect();
});

describe('The migration that keeps each end on its start’s day (P06 ticket 95)', () => {
  it('pulls an end on a later day to 23:55 of the start’s day, 24:00 after 23:55, and leaves the others', async () => {
    const rows = await prisma.subQuest.findMany({ select: { title: true, endsAt: true } });

    expect(Object.fromEntries(rows.map(({ title, endsAt }) => [title ?? '', endsAt]))).toEqual({
      exhibition: at('23:55'),
      late: at('00:00', '2026-12-02'),
      'same day': at('15:00'),
      midnight: at('00:00', '2026-12-02'),
    });
  });
});
