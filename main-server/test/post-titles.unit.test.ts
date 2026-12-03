/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of an own event once a Judgement adds sittings: a Draft, one published in this step, one published before,
// one an Administrator edited; and a post the Judgement leaves with one sitting.

import { type OwnSitting, retitled } from '../src/global-events/post-titles.js';

const SINCE = new Date('2026-11-01T12:00:00Z');
const TITLE = 'LnL 스피치';

function sitting(id: string, day: number, changes: Partial<OwnSitting['globalEvent']> = {}): OwnSitting {
  return {
    name: null,
    globalEvent: {
      id,
      title: TITLE,
      startsAt: new Date(Date.UTC(2026, 10, day, 5)),
      state: 'draft',
      version: 1,
      publishedAt: null,
      ...changes,
    },
  };
}

describe('retitled, once a Judgement has read several sittings of a post', () => {
  it('counts a Draft and the events this step published by start order', () => {
    const sittings = [
      sitting('b', 12, { state: 'published', publishedAt: new Date('2026-11-01T12:00:01Z') }),
      sitting('a', 5),
    ];

    expect(retitled(TITLE, sittings, SINCE)).toEqual(
      new Map([
        ['b', `${TITLE} (2회차)`],
        ['a', `${TITLE} (1회차)`],
      ]),
    );
  });

  // A Judgement's new event used to copy the post's first Draft's title, "… (1회차)", and the first kept the post's own.
  it('corrects a title copied from another sitting', () => {
    const sittings = [sitting('a', 5), sitting('b', 12, { title: `${TITLE} (1회차)` })];

    expect(retitled(TITLE, sittings, SINCE).get('b')).toBe(`${TITLE} (2회차)`);
  });

  it.each([
    ['published before this step', { state: 'published' as const, publishedAt: new Date('2026-10-30T00:00:00Z') }],
    ['edited by an Administrator', { version: 2 }],
    ['discarded', { state: 'discarded' as const }],
  ])('leaves an event %s as it is, though it counts', (_case, changes) => {
    const sittings = [sitting('a', 5, changes), sitting('b', 12)];

    expect(retitled(TITLE, sittings, SINCE)).toEqual(new Map([['b', `${TITLE} (2회차)`]]));
  });
});

describe('retitled, of a post with one sitting', () => {
  it("gives the post's title back to a Draft that had another", () => {
    expect(retitled(TITLE, [sitting('a', 5, { title: `${TITLE} (1회차)` })], SINCE)).toEqual(new Map([['a', TITLE]]));
  });

  it('writes nothing when the title is already right', () => {
    expect(retitled(TITLE, [sitting('a', 5)], SINCE).size).toBe(0);
  });
});
