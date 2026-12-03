/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { signInUser, TestUser } from './friends.js';
import { connectToDatabase, editSubQuest, getQuest, questFor, storeEvent } from './quests.js';
import { refused } from './signals.js';
import { startApp } from './start-app.js';

let app: INestApplication<Server>;
let prisma: PrismaClient;

beforeAll(async () => {
  app = await startApp(inject('settings'));
  prisma = connectToDatabase();
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

// P06 ticket 214: the event's step takes a time of the 파티's own on the event's day, its title and place the event's.
const conference = { startsAt: '2027-01-14T04:00:00.000Z', endsAt: '2027-01-14T09:00:00.000Z' };

async function atConference(): Promise<{ user: TestUser; questId: string; attendingId: string }> {
  const user = await signInUser(app);
  const event = await storeEvent(prisma, {
    startsAt: new Date(conference.startsAt),
    endsAt: new Date(conference.endsAt),
  });
  return { user, ...(await questFor(app, user, event.id)) };
}

describe('Editing the attending Sub Quest', () => {
  it('takes a time of its own on the event’s day, beside the event’s, and keeps the event’s title and place', async () => {
    const { user, questId, attendingId } = await atConference();
    const own = { title: '카페', startsAt: '2027-01-14T05:00:00.000Z', endsAt: '2027-01-14T07:00:00.000Z' };

    const response = await editSubQuest(app, user, { questId, subQuestId: attendingId }, own);

    expect(response.status).toBe(200);
    const step = {
      id: attendingId,
      attending: true,
      title: '지능형통신 연합전공 설명회',
      startsAt: own.startsAt,
      endsAt: own.endsAt,
      eventTime: conference,
      place: { label: '뉴미디어통신공동연구소 이충웅홀(132동 103호)' },
    };
    expect(response.body).toMatchObject(step);
    expect((await getQuest(app, user, questId)).body).toMatchObject({ subQuests: [step] });
  });

  it('follows the event again when its own time is sent back', async () => {
    const { user, questId, attendingId } = await atConference();
    const subQuest = { questId, subQuestId: attendingId };
    await editSubQuest(app, user, subQuest, { title: '설명회', startsAt: '2027-01-14T05:00:00.000Z', endsAt: null });

    const response = await editSubQuest(app, user, subQuest, { title: '설명회', ...conference });

    expect(response.body).toMatchObject(conference);
    expect(response.body).not.toHaveProperty('eventTime');
    expect(await prisma.subQuest.findUniqueOrThrow({ where: { id: attendingId } })).toMatchObject({
      startsAt: null,
      endsAt: null,
    });
  });

  it('is refused off the event’s day in Korea, and without a time', async () => {
    const { user, questId, attendingId } = await atConference();
    const subQuest = { questId, subQuestId: attendingId };

    const nextDay = await editSubQuest(app, user, subQuest, { title: '설명회', startsAt: '2027-01-14T15:00:00.000Z' });
    const none = await editSubQuest(app, user, subQuest, { title: '설명회' });

    expect(nextDay.body).toMatchObject(refused(409, 'NOT_EVENT_DAY'));
    expect(none.body).toMatchObject(refused(409, 'NOT_EVENT_DAY'));
  });
});
