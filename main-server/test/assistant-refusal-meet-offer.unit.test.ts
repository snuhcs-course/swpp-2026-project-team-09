/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { friendRefusal } from '../src/assistant/refusals/refusals.js';

// P06 ticket 137: the offer to meet a Friend reads "만나기", as the app's button on a Friend's card does, and asks in the
// same word. Partitions: a name ending in a vowel and in a final consonant; each refusal that offers it.

const seen = [{ text: '지금 302동', strong: false }];

describe('The offer to meet a Friend', () => {
  it.each(['past-location', 'course-and-room', 'not-watched-friend'] as const)('reads 만나기 under %s', (kind) => {
    expect(friendRefusal(kind, { name: '민수', seen }).offers[0]).toEqual({
      kind: 'ask',
      label: '만나기',
      text: '민수랑 만나기',
    });
  });

  it('asks with 이랑 after a final consonant', () => {
    expect(friendRefusal('past-location', { name: '지은', seen }).offers[0]).toMatchObject({ text: '지은이랑 만나기' });
  });
});
