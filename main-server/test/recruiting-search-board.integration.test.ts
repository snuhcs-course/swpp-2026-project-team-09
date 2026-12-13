/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { type RecruitingService } from '../src/quests/recruiting.service.js';
import { signInUser } from './friends.js';
import { connectToDatabase, ownQuest } from './quests.js';
import { startApp } from './start-app.js';

// P06 ticket 200: the Assistant's search of recruiting Quests goes by the board's rule (`onBoard`) before it is cut, so
// that a post the board leaves out takes no place among the candidates and is not counted.

let app: INestApplication<Server>;
let prisma: PrismaClient;
let recruiting: RecruitingService;

beforeAll(async () => {
  app = await startApp(inject('settings'));
  prisma = connectToDatabase();
  // The app's own, loaded after its settings.
  recruiting = app.get((await import('../src/quests/recruiting.service.js')).RecruitingService);
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

const DAY_MS = 24 * 60 * 60 * 1000;

describe('The search of recruiting Quests', () => {
  it('leaves out a post the board leaves out before it is cut, and does not count it', async () => {
    const [leader, reader] = await Promise.all([signInUser(app), signInUser(app)]);
    // The stale post holds both words, so that it ranks first; the fresh one holds one of them.
    const [word, other] = [randomUUID().slice(0, 8), randomUUID().slice(0, 8)];
    const untimed = { joinPolicy: 'open', subQuest: { title: '산책' } };
    const stale = await ownQuest(app, leader, { ...untimed, title: `${word} ${other}` });
    const fresh = await ownQuest(app, leader, { ...untimed, title: word });
    await prisma.quest.update({ where: { id: stale }, data: { createdAt: new Date(Date.now() - 8 * DAY_MS) } });

    const found = await recruiting.search(reader.id, { words: [word, other], take: 1 });
    const counts = await recruiting.searchCounts(reader.id, { words: [word, other] });

    expect(found.map(({ quest }) => quest.id)).toEqual([fresh]);
    // The words only rank, so `total` counts every listed Quest of the shared database; the words' counts are this test's.
    expect(counts).toMatchObject({ word: { [word]: 1, [other]: 0 } });
  });
});
