/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { collectedPost } from './global-events.js';
import { answer, type AnsweredSession } from './judgements.js';
import { linkTo, PLACE, type Post } from './same-event.js';
import { QueueWorld } from './same-event-queue.js';

// A Draft whose time a Judgement read and its checks let it compare, though its place named no Place, is a candidate of
// a later post (P05-141): in evaluation B, 16 of the 32 true pairs met no candidate because the first post was such a
// Draft. A later session that would be published is published, and takes the Draft's session.

const world = new QueueWorld(983_000);

const START = '2085-11-05T14:00:00+09:00';
const TIME_LINE = '- 일시: 2085. 11. 5.(월) 14:00~16:00';
const NOWHERE = '마을 공방 2층 작업실';

function placeLine(place: string): string {
  return `- 장소: ${place}`;
}

function session(place: string): AnsweredSession {
  return {
    start: '2085-11-05T14:00',
    end: '2085-11-05T16:00',
    place,
    name: null,
    period: null,
    lines: { start: [TIME_LINE], end: [TIME_LINE], place: [placeLine(place)], name: [], period: [] },
  };
}

// What makes the rules leave a post a Draft at the header's date, with the lines a Judgement reads.
function judged(place: string): Post {
  return { readFrom: 'header', start: '2085-11-05', place: null, description: `${TIME_LINE}\n${placeLine(place)}` };
}

// A programme of extra.snu whose place names no Place: its session stays a Draft at the time the Judgement read.
async function unplacedProgramme(title: string): Promise<Post> {
  const programme = world.programme(title, judged(NOWHERE));
  world.scripted.script(answer([session(NOWHERE)]));
  await world.collectedOf('extra_snu', programme);
  expect(await world.onlySession('extra_snu', programme)).toMatchObject({
    attachedBy: 'own',
    globalEvent: { state: 'draft', startsAt: new Date(START) },
  });
  return programme;
}

beforeAll(async () => {
  await world.start({ AUTOMATIC_JUDGEMENT: 'on' });
});

afterEach(async () => {
  vi.restoreAllMocks();
  await world.clear();
});

afterAll(async () => {
  await world.stop();
});

describe('A Draft whose time a Judgement read', () => {
  it("takes a later post's session of its title and start that may not be published either", async () => {
    const title = world.uniqueTitle();
    const programme = await unplacedProgramme(title);
    const { globalEventId } = await world.onlySession('extra_snu', programme);
    const post = collectedPost(world.postNumber(), { title, ...judged(NOWHERE) });
    world.scripted.script(answer([session(NOWHERE)]));

    await world.collectedOf('snu_events', post);

    expect(await world.onlySession('snu_events', post)).toMatchObject({
      globalEventId,
      attachedBy: 'rule',
      reason: 'equal_title_and_start_without_place',
    });
  });

  it('goes to the event of a later session that is published, which then holds both posts', async () => {
    const title = world.uniqueTitle();
    const programme = await unplacedProgramme(title);
    const { globalEventId: draftId } = await world.onlySession('extra_snu', programme);
    const post = collectedPost(world.postNumber(), { title, ...judged(PLACE) });
    world.scripted.script(answer([session(PLACE)]));

    await world.collectedOf('snu_events', post);

    const own = await world.onlySession('snu_events', post);
    expect(own).toMatchObject({ attachedBy: 'own', globalEvent: { state: 'published', place: PLACE } });
    expect(await world.onlySession('extra_snu', programme)).toMatchObject({
      globalEventId: own.globalEventId,
      attachedBy: 'rule',
      reason: 'equal_title_and_start',
      ownDraft: { title, place: null },
    });
    expect(await world.prisma.globalEvent.count({ where: { id: draftId } })).toBe(0);
  });
});

describe('A post the rules read that links a Draft a Judgement read', () => {
  // The link rule attached it to the Draft, which is never published, and the post was hidden with it (review of #1009).
  it('is published, and takes the Draft, as the comparison would have it', async () => {
    const title = world.uniqueTitle();
    const programme = await unplacedProgramme(title);
    const { globalEventId: draftId } = await world.onlySession('extra_snu', programme);
    const post = world.snuPost(title, { start: START, readFrom: 'body', place: PLACE, description: linkTo(programme) });

    await world.collectedOf('snu_events', post);

    const own = await world.onlySession('snu_events', post);
    expect(own).toMatchObject({ attachedBy: 'own', globalEvent: { state: 'published' } });
    expect(await world.onlySession('extra_snu', programme)).toMatchObject({ globalEventId: own.globalEventId });
    expect(await world.prisma.globalEvent.count({ where: { id: draftId } })).toBe(0);
  });
});

describe('Two new posts of one Collection, the first a Draft a Judgement read', () => {
  it('end as one event: the first stays, and the second comes to it', async () => {
    const title = world.uniqueTitle();
    const [first, second] = [world.programme(title, judged(NOWHERE)), world.programme(title, judged(NOWHERE))];
    world.scripted.script(answer([session(NOWHERE)]), answer([session(NOWHERE)]));

    await world.collectedOf('extra_snu', first, second);

    const own = await world.onlySession('extra_snu', first);
    expect(own).toMatchObject({ attachedBy: 'own', globalEvent: { state: 'draft' } });
    expect(await world.onlySession('extra_snu', second)).toMatchObject({
      globalEventId: own.globalEventId,
      attachedBy: 'rule',
    });
  });
});
