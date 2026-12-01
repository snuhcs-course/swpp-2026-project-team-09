/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { inject } from 'vitest';
import { find, LIBRARY, libraryCards, LibraryStage } from './library.js';
import { type TestUser } from './friends.js';

// A room other than a group study room asked for today with no time, for an app that draws answers, is filled as a
// seat is, from when the User can be at 관정관, and its card lets the User change the time (P05 ticket 123). On the
// user's phone (2026-12-01) a room asked for bare got only a question back. The stage's clock stands at Wednesday
// 2026-11-04 10:05; the User has no Classes and sends no location, so the room fills from the next half hour.

const ANSWER = { clientCapabilities: ['library', 'answer'] };
const TODAY = '2026-11-04';

const stage = new LibraryStage();
let user: TestUser;

beforeAll(async () => {
  await stage.start(inject('settings'));
  user = await stage.user();
});

afterAll(() => stage.stop());

const bare = (spaceId: string): { tool: string; input: object } => ({
  tool: 'proposeLibraryBooking',
  input: { spaceId, date: TODAY },
});

describe('A room asked for today with no time', () => {
  it.each([
    ['6F-studio', '스튜디오 A', 'book:6F-studio:2026-11-04:1030:180'],
    ['6F-media-carrel', '미디어캐럴', 'book:6F-media-carrel:2026-11-04:1030:'],
  ])('fills %s ("%s") from the next half hour, the longest it may be booked', async (spaceId, words, key) => {
    const response = await stage.send(user, [find([spaceId], words), bare(spaceId), { text: '…' }], ANSWER);

    expect(stage.model.toolResults().at(-1)).toMatchObject({ result: 'shown' });
    expect(libraryCards(response.body)[0]?.key.startsWith(key)).toBe(true);
  });

  it('leaves a group study room unfilled, for the answer together counts its people', async () => {
    await stage.send(user, [find(['4F-group-6'], '스터디룸'), bare('4F-group-6'), { text: '…' }], ANSWER);

    expect(stage.model.toolResults().at(-1)).toMatchObject({ result: 'refused' });
  });

  it('is filled for no app that does not draw answers', async () => {
    await stage.send(user, [find(['6F-studio'], '스튜디오 A'), bare('6F-studio'), { text: '…' }], LIBRARY);

    expect(stage.model.toolResults().at(-1)).toMatchObject({ result: 'refused' });
  });
});
