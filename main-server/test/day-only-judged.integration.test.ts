/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// With DAY_ONLY_PUBLICATION and automatic Judgement both on, a day alone of a post the Judgement holds (called no event,
// or no answer to be had) stays a Draft, as the rules' timed sittings of such a post do (`holdsRulesReading`).

import { collectedPost, postNumbersFrom } from './global-events.js';
import { answer, JudgementWorld } from './judgements.js';
import { eventsOf } from './source-posts.js';

const world = new JudgementWorld();
const newPost = postNumbersFrom(987_000);

beforeAll(async () => {
  await world.start({ DAY_ONLY_PUBLICATION: 'on' });
});

afterEach(async () => {
  await world.finishEveryPost();
});

afterAll(async () => {
  await world.stop();
});

const dayAlone = (postNumber: number): Record<string, unknown> => collectedPost(postNumber, { start: '2099-10-13' });

describe('A day alone of a post the Judgement holds', () => {
  it('stays a Draft when the Judgement says the post is no event', async () => {
    world.scripted.script(answer([], false));
    const postNumber = newPost();

    await world.collected(dayAlone(postNumber));

    expect((await eventsOf(world.prisma, postNumber)).map(({ state }) => state)).toEqual(['draft']);
    expect(await world.judgementOf(postNumber)).toMatchObject({ outcome: 'no_event' });
  });

  it('stays a Draft when no Judgement could be made in two tries', async () => {
    const cutOff = { text: '{"isEvent":true,"sessions":[{"start":"2099-10-13T14:00","end":' };
    world.scripted.script(cutOff, cutOff);
    const postNumber = newPost();

    await world.collected(dayAlone(postNumber));
    await world.nextCollection();
    await world.finished(postNumber);

    expect((await eventsOf(world.prisma, postNumber)).map(({ state }) => state)).toEqual(['draft']);
    expect(await world.judgementOf(postNumber)).toMatchObject({ outcome: 'failed', attempts: 2 });
  });
});
