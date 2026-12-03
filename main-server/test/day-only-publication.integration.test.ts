/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// A sitting whose day is known and not its time (P05-130): with DAY_ONLY_PUBLICATION on and no Judgement, the step
// publishes it as the rules' own, its time of day not known; with the setting off it stays a Draft.

import { INestApplication } from '@nestjs/common';
import { Server } from 'node:http';
import { type PrismaClient } from '../src/generated/prisma/client.js';
import { collectedPost, eventsMessage, postNumbersFrom } from './global-events.js';
import { collected, onlyEventOf, type PostsWorld, startPostsWorld } from './source-posts.js';
import { startApp } from './start-app.js';

let world: PostsWorld;
let prisma: PrismaClient;
const newPost = postNumbersFrom(986_000);

beforeAll(async () => {
  world = await startPostsWorld();
  ({ prisma } = world);
});

afterAll(async () => {
  await world.stop();
});

const DAY_ALONE = { start: '2099-10-13' };

// The world's own app first: the step's class is looked up from the app started last.
describe('With day-only publication off', () => {
  it("leaves a day alone from the post's own time line a Draft, its time of day not known", async () => {
    const postNumber = newPost();

    await collected(world, eventsMessage([collectedPost(postNumber, DAY_ALONE)]));

    expect(await onlyEventOf(prisma, postNumber)).toMatchObject({ state: 'draft', timeOfDayKnown: false });
  });
});

describe('With day-only publication on and no Judgement', () => {
  let dayOnly: INestApplication<Server>;

  beforeAll(async () => {
    dayOnly = await startApp({ ...world.settings, DAY_ONLY_PUBLICATION: 'on' });
  });

  afterAll(async () => {
    await dayOnly.close();
  });

  it("publishes a day alone from the post's own time line as the rules' own, its time of day not known", async () => {
    const postNumber = newPost();

    await collected({ app: dayOnly, prisma }, eventsMessage([collectedPost(postNumber, DAY_ALONE)]));

    expect(await onlyEventOf(prisma, postNumber)).toMatchObject({
      state: 'published',
      publicationRoute: 'rule',
      startsAt: new Date('2099-10-13T00:00:00+09:00'),
      timeOfDayKnown: false,
    });
  });

  it.each([
    ["from the header's date", { ...DAY_ALONE, readFrom: 'header' }],
    ['at no Place', { ...DAY_ALONE, place: '온라인 (Zoom)' }],
    ['over several days', { start: '2099-10-13', end: '2099-10-20' }],
  ])('leaves a day alone %s a Draft', async (_case, changes) => {
    const postNumber = newPost();

    await collected({ app: dayOnly, prisma }, eventsMessage([collectedPost(postNumber, changes)]));

    expect((await onlyEventOf(prisma, postNumber)).state).toBe('draft');
  });
});
