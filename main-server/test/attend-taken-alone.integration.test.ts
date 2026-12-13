/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { inject } from 'vitest';
import { z } from 'zod';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { signInUser, type TestUser } from './friends.js';
import { attend, connectToDatabase, storeEvent } from './quests.js';
import { startApp } from './start-app.js';

// Attending a Global Event taken alone (P06 ticket 190): `POST /quests` with `takenAlone: true`.

let app: INestApplication<Server>;
let prisma: PrismaClient;

beforeAll(async () => {
  app = await startApp(inject('settings'));
  prisma = connectToDatabase();
});

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await prisma.$disconnect();
  await app.close();
});

const ALONE = { takenAlone: true, capacity: 1, joinPolicy: 'closed' };
const GATHERING = { takenAlone: false, capacity: 4, joinPolicy: 'closed' };

// The usage events the server sends. Imported after startApp, so that it is the same class AppModule registers.
async function usageSpy(): Promise<ReturnType<typeof vi.fn>> {
  const { UsageService } = await import('../src/usage/usage.service.js');
  return vi.spyOn(app.get(UsageService), 'sent');
}

const idOf = (body: unknown): string => z.object({ id: z.string() }).parse(body).id;

async function attendedIn(user: TestUser, body: object = {}): Promise<{ globalEventId: string; questId: string }> {
  const { id: globalEventId } = await storeEvent(prisma);
  const response = await attend(app, user, globalEventId, body);
  expect(response.status).toBe(201);
  return { globalEventId, questId: idOf(response.body) };
}

describe('Attending a Global Event taken alone', () => {
  it('makes a Quest for one, taken alone, when the User holds none for it, which counts as no 파티 made', async () => {
    const user = await signInUser(app);
    const { id: globalEventId } = await storeEvent(prisma);
    const sent = await usageSpy();

    const response = await attend(app, user, globalEventId, { takenAlone: true });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ ...ALONE, globalEvent: { id: globalEventId }, holders: [{ id: user.id }] });
    const stored = await prisma.quest.findUniqueOrThrow({ where: { id: idOf(response.body) } });
    expect(stored).toMatchObject({ takenAlone: true, capacity: 1 });
    expect(sent).not.toHaveBeenCalledWith(user.id, 'party_creation_completed', expect.anything());
  });

  it('keeps a Quest the User took alone for it alone, the same Quest', async () => {
    const user = await signInUser(app);
    const { globalEventId, questId } = await attendedIn(user, { takenAlone: true });

    const again = await attend(app, user, globalEventId, { takenAlone: true });

    expect(again.status).toBe(201);
    expect(again.body).toMatchObject({ id: questId, ...ALONE });
    expect(await prisma.quest.findUniqueOrThrow({ where: { id: questId } })).toMatchObject({
      takenAlone: true,
      capacity: 1,
    });
  });

  it('hands back, as it is, a Quest the User holds for it that is not taken alone', async () => {
    const user = await signInUser(app);
    const { globalEventId, questId } = await attendedIn(user);

    const again = await attend(app, user, globalEventId, { takenAlone: true });

    expect(again.status).toBe(201);
    expect(again.body).toMatchObject({ id: questId, ...GATHERING });
  });
});

describe('Attending a Global Event without taking it alone', () => {
  it('makes a Quest that gathers others, which counts as a 파티 made', async () => {
    const user = await signInUser(app);
    const { id: globalEventId } = await storeEvent(prisma);
    const sent = await usageSpy();

    expect((await attend(app, user, globalEventId)).body).toMatchObject(GATHERING);
    expect(sent).toHaveBeenCalledWith(user.id, 'party_creation_completed', {
      visibility: 'private',
      invited_count: 0,
      global_event: true,
    });
  });

  it('turns a Quest the User took alone for it into one that gathers others, as before', async () => {
    const user = await signInUser(app);
    const { globalEventId, questId } = await attendedIn(user, { takenAlone: true });

    const again = await attend(app, user, globalEventId);

    expect(again.body).toMatchObject({ id: questId, ...GATHERING });
  });

  it('refuses a field it does not know', async () => {
    const user = await signInUser(app);
    const { id: globalEventId } = await storeEvent(prisma);

    const response = await attend(app, user, globalEventId, { alone: true });

    expect(response.status).toBe(400);
  });
});
