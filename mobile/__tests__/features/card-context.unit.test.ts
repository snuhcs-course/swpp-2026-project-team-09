/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { askedWith, contextOfCard, type ContextKind, readAsked } from '@/features/assistant/card-context';

// P06 ticket 85: what a card of the map attaches as the chat's context, the words the question goes with, and those
// words read back for the screen. Partitions: each card kind; each context kind; a question asked about no card.

describe('A card of the map', () => {
  it.each([
    ['study', 'study'],
    ['dining', 'dining'],
    ['global-event', 'event'],
    ['party', 'party'],
    ['shared-quest', 'party'],
    ['shuttle-stop', 'stop'],
    ['place-group', 'building'],
  ] as const)('attaches a %s card as its kind', (kind, context) => {
    expect(contextOfCard({ id: 'c1', kind, title: '관정관' })).toEqual({
      kind: context,
      name: '관정관',
      source: { card: 'c1' },
    });
  });

  it.each(['friend', 'party-member', 'shuttle-vehicle', 'study-cluster', 'event-cluster'] as const)(
    'attaches nothing for a %s card',
    (kind) => {
      expect(contextOfCard({ id: 'c1', kind, title: '김민준' })).toBeNull();
    },
  );
});

describe('A question about a card', () => {
  it('goes with the card named in front, in the words of its kind', () => {
    expect(askedWith({ kind: 'study', name: '관정관' }, '지금 자리 있어?')).toBe(
      '관정관(공부공간)에 대해: 지금 자리 있어?',
    );
    expect(askedWith(null, '배고파')).toBe('배고파');
  });

  it.each(['study', 'dining', 'event', 'party', 'stop', 'building'] as ContextKind[])(
    'reads back as its kind and the User’s own words: %s',
    (kind) => {
      expect(readAsked(askedWith({ kind, name: '정문 (2)' }, '언제 와?'))).toEqual({ kind, words: '언제 와?' });
    },
  );

  it('reads a question asked about no card as it is', () => {
    expect(readAsked('배고파')).toEqual({ kind: null, words: '배고파' });
    expect(readAsked('민수(친구)에 대해: 뭐해?')).toEqual({ kind: null, words: '민수(친구)에 대해: 뭐해?' });
  });
});
