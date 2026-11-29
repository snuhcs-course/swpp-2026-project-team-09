/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { DAY_RULES } from '../src/assistant/lookup/day-tools.js';
import { MealPlanStage } from './meal-plan.js';
import { z } from 'zod';
import { type PrismaClient } from '../src/generated/prisma/client.js';
import { enter, partyOf } from './parties.js';
import { addSubQuest, attend, connectToDatabase, ownQuest, storeEvent } from './quests.js';
import { befriend } from './friends.js';
import { invite } from './quest-recruiting.js';

// "내 파티 일정 알려줘": a Party has no time or place of its own; its Quest has. The model reads, beside what is ahead,
// a line naming the Party the User is in, its Quest's ref and that Quest's next step, so that it shows the step with
// findDay as any Quest of the User's is shown, or says that the User is in no 파티.

const stage = new MealPlanStage();

let prisma: PrismaClient;
const events: string[] = [];

beforeAll(async () => {
  await stage.start();
  prisma = connectToDatabase();
});

afterAll(async () => {
  await prisma.quest.deleteMany({ where: { globalEventId: { in: events } } });
  await prisma.globalEvent.deleteMany({ where: { id: { in: events } } });
  await prisma.$disconnect();
  await stage.stop();
});

const ANSWER_APP = { clientCapabilities: ['library', 'answer', 'events', 'meet'] };

const sentPrompt = (): string => JSON.stringify(stage.model.received()[0]?.prompt);

// A recruiting Quest of the asker's with one step at that time, and the Party opened on it.
async function partyAt(startsAt: string): Promise<string> {
  const questId = await ownQuest(stage.app, stage.asker, {
    title: '배드민턴 한 게임',
    subQuest: { title: '배드민턴', startsAt },
    joinPolicy: 'open',
    capacity: 6,
  });
  await partyOf(stage.app, stage.asker, { questId, title: '배드민턴 파티' });
  return questId;
}

describe('The Party the User is in', () => {
  it('is a line naming it, its Quest’s ref and the Quest’s next step', async () => {
    const date = '2089-10-24';
    await stage.asking(date, '10:30');
    const questId = await partyAt(`${date}T18:00:00+09:00`);

    await stage.send([{ text: '…' }], ANSWER_APP, '내 파티 일정 알려줘');

    expect(sentPrompt()).toContain('[In a 파티: <data label=\\"party.title\\">배드민턴 파티</data>');
    expect(sentPrompt()).toContain(`(ref ${questId.slice(0, 8)}), next 18:00 at `);
  });

  it('gives the day of a step not today', async () => {
    await stage.asking('2089-10-31', '10:30');
    const questId = await partyAt('2089-11-12T19:30:00+09:00');

    await stage.send([{ text: '…' }], ANSWER_APP, '우리 파티 언제 만나?');

    expect(sentPrompt()).toContain(`(ref ${questId.slice(0, 8)}), next 11/12 19:30 at `);
  });

  it('is no line for a User in no Party', async () => {
    await stage.asking('2089-11-07', '10:30');

    await stage.send([{ text: '…' }], ANSWER_APP, '내 파티 일정 알려줘');

    expect(sentPrompt()).not.toMatch(/\[In a 파티: [^…]/u);
  });
});

// PR 828's review: a member of a Party who does not hold its Quest is told the 파티's name alone, never its time,
// place or ref; and a 파티 for a Global Event reads its attending step from the event.
describe('The Party the User is in, by what they may read', () => {
  it('gives a member who does not hold the Party’s Quest its name alone', async () => {
    await stage.asking('2089-11-14', '10:30');
    const leader = await stage.friend('민수');
    const questId = await ownQuest(stage.app, leader, {
      title: '민수의 비공개 일정',
      subQuest: { title: '모이기', startsAt: '2089-11-14T18:00:00+09:00' },
      joinPolicy: 'closed',
    });
    // Another Friend of 민수's invited, so that the Quest is not taken alone (PR 834), which a Party may not be opened
    // on; the asker is neither invited nor a Holder.
    const other = await stage.friend('지은');
    await befriend(stage.app, leader, other);
    expect((await invite(stage.app, leader, questId, other.id)).status).toBe(204);
    const partyId = await partyOf(stage.app, leader, { questId, title: '민수네 파티', joinPolicy: 'open' });
    await enter(stage.app, stage.asker, partyId);

    await stage.send([{ text: '…' }], ANSWER_APP, '내 파티 일정 알려줘');

    expect(sentPrompt()).toContain('[In a 파티: <data label=\\"party.title\\">민수네 파티</data>]');
    expect(sentPrompt()).not.toContain(`ref ${questId.slice(0, 8)}`);
    expect(sentPrompt()).not.toContain('18:00 at');
  });

  it('reads the next step of a 파티 for a Global Event from the event', async () => {
    const date = '2089-11-21';
    await stage.asking(date, '10:30');
    const { latitude, longitude } = await stage.numbered('73');
    const event = await storeEvent(prisma, {
      title: '채용박람회',
      startsAt: new Date(`${date}T14:00:00+09:00`),
      endsAt: new Date(`${date}T17:00:00+09:00`),
      place: '문화관',
      latitude,
      longitude,
    });
    events.push(event.id);
    const made = await attend(stage.app, stage.asker, event.id).expect(201);
    const { id: questId } = z.object({ id: z.string() }).parse(made.body);
    await partyOf(stage.app, stage.asker, { questId, title: '박람회 파티' });

    await stage.send([{ text: '…' }], ANSWER_APP, '우리 파티 언제 만나?');

    expect(sentPrompt()).toContain(`(ref ${questId.slice(0, 8)}), next 14:00 at `);
  });
});

// PR 828's review: the steps are read attending first, so the earliest ahead must be found by its start.
describe('A 파티 for a Global Event that meets before it', () => {
  it('gives the gathering at 17:30 as the next step, not the event at 18:00', async () => {
    const date = '2089-11-28';
    await stage.asking(date, '10:30');
    const { latitude, longitude } = await stage.numbered('73');
    const event = await storeEvent(prisma, {
      title: '정기공연',
      startsAt: new Date(`${date}T18:00:00+09:00`),
      endsAt: new Date(`${date}T20:00:00+09:00`),
      place: '문화관',
      latitude,
      longitude,
    });
    events.push(event.id);
    const made = await attend(stage.app, stage.asker, event.id).expect(201);
    const { id: questId } = z.object({ id: z.string() }).parse(made.body);
    const place = { placeId: (await stage.numbered('73')).id };
    await addSubQuest(stage.app, stage.asker, questId, {
      title: '모이기',
      startsAt: `${date}T17:30:00+09:00`,
      place,
    }).expect(201);
    await partyOf(stage.app, stage.asker, { questId, title: '공연 파티' });

    await stage.send([{ text: '…' }], ANSWER_APP, '우리 파티 언제 만나?');

    expect(sentPrompt()).toContain(`(ref ${questId.slice(0, 8)}), next 17:30 at `);
  });
});

describe('The rule of a 파티’s 일정', () => {
  it('sends the question to findDay with the Party’s Quest, and says so when the User is in none', () => {
    const line = DAY_RULES.split('\n').find((each) => each.includes('내 파티 일정'));

    expect(line).toContain('[In a 파티: …]');
    expect(line).toContain('findDay');
    expect(line).toContain('questIds');
    // PR 828's review: 파티 to a User are mostly Quests several hold, which [Ahead: …] lists.
    expect(line).toContain('[Ahead: …]');
    expect(line).not.toContain('the User is in no 파티');
    expect(line).toContain('its name alone');
    // PR 828's review: findDay does not find a 파티 whose step is its event's; the line's time is said instead.
    expect(line).toContain('When findDay answers none for that ref');
  });
});
