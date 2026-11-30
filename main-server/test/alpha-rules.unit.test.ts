/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { NO_CONTEXT } from '../src/assistant/dto/answer.dto.js';
import { FRAME_SEARCH_RULES } from '../src/assistant/chat/chat-searches.js';
import { type ClientCapability, type Presented, type ToolContext } from '../src/assistant/feature.js';
import { FoundIds } from '../src/assistant/found-ids.js';
import { freeTimeEventRules } from '../src/assistant/free-time/free-time-rules.js';
import { findFreeFriends } from '../src/assistant/free-time/meal-tools.js';
import { friendsNamed } from '../src/assistant/tools/resolve-friend.js';

// The Alpha test's questions (P05 ticket 109): a named time is a window for a search to join as well as one to make;
// a new 파티 at 저녁 alone starts at 18:00; "수업 사이" with no Class left today says so and searches the rest of the
// day; a meal already over is said to be over, not answered as nobody free.

describe('A named time in a search', () => {
  it('is a window for every search, not only one before making a 파티', () => {
    const [top, making] = FRAME_SEARCH_RULES.split('- When the User asks to make or recruit a 파티');
    expect(top).toContain('저녁 17:00–22:00');
    expect(making).not.toContain('A named time is a window');
  });

  it('gives a new 파티 at 저녁 alone the start 18:00', () => {
    expect(FRAME_SEARCH_RULES).toMatch(/only 아침, 점심 or 저녁[^\n]*18:00[^\n]*planNewQuest/u);
  });
});

describe('"수업 사이" with no Class left today', () => {
  it('is said in a clause, and what is left of the day is searched', () => {
    for (const rules of [freeTimeEventRules(true), freeTimeEventRules(false)]) {
      expect(rules).toMatch(/수업 사이[^\n]*no item left today[^\n]*what is left of it/u);
    }
  });
});

describe('findFreeFriends for a meal already over today', () => {
  it('answers none, the meal over, not a found with nobody free', async () => {
    const presented: Presented = {
      mapButtons: [],
      cards: [],
      proposal: null,
      answer: null,
      lookup: null,
      refusal: null,
    };
    const context: ToolContext = {
      userId: 'me',
      now: new Date('2026-11-30T15:00:00+09:00'),
      context: NO_CONTEXT,
      capabilities: new Set<ClientCapability>(['answer']),
      found: new FoundIds(),
      shown: null,
      presented,
      judged: new Map(),
      restaurants: new Map(),
    };
    const tool = findFreeFriends({
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- stand-ins with the calls the tool makes
      days: { itemsOn: () => Promise.resolve([]) } as never,
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- stand-ins with the calls the tool makes
      friends: { list: () => Promise.resolve([{ id: 'f', name: '민수', department: '경영' }]) } as never,
    });

    const answer = await tool.run({ date: '2026-11-30', meal: 'lunch' }, context);

    expect(answer).toMatchObject({ result: 'none' });
    expect(JSON.stringify(answer)).toContain('over');
  });
});

describe('A Friend named with the 이 ending', () => {
  const friends = [
    { name: '김지은', department: '경영학과' },
    { name: '이영희', department: '경제학부' },
  ];

  it('is found without it, when nothing matches with it', () => {
    expect(friendsNamed(friends, '지은이').map(({ name }) => name)).toEqual(['김지은']);
  });

  it('keeps a name that ends in 이 when it matches as it is', () => {
    expect(friendsNamed([...friends, { name: '박지은이', department: '' }], '지은이').map(({ name }) => name)).toEqual([
      '박지은이',
    ]);
  });
});

// PR 890's review: a two-syllable name with 이 leaves one syllable, which matches someone else's name.
describe('A two-syllable name ending in 이', () => {
  it('is never cut to one syllable', () => {
    expect(friendsNamed([{ name: '이영희', department: '' }], '영이')).toEqual([]);
  });
});

// PR 890's review: "내일 수업 사이" is a gap of the day named, not today's.
describe('"수업 사이" on a day the User names', () => {
  it('is a gap of that day, today when none is named', () => {
    expect(freeTimeEventRules(true)).toMatch(/수업 사이[^\n]*that day \(today when none is named\)/u);
  });
});
