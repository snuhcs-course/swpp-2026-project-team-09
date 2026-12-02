/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  askedWith,
  contextOfCard,
  type ContextKind,
  contextPlaceholder,
  readAsked,
} from '@/features/assistant/card-context';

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

  it('sends a Global Event card with the event’s id, for the Assistant to read that event whole', () => {
    const event = { id: '3f1c2b9e-8d4a-4f6b-9c1e-2a7d5e8f0b13', favorite: false };

    expect(contextOfCard({ id: 'c1', kind: 'global-event', title: '해외탐방 설명회', event })).toEqual({
      kind: 'event',
      name: '해외탐방 설명회',
      source: { card: 'c1' },
      sent: { kind: 'event', key: event.id },
    });
  });

  it.each(['friend', 'party-member', 'shuttle-vehicle'] as const)('attaches nothing for a %s card', (kind) => {
    expect(contextOfCard({ id: 'c1', kind, title: '김민준' })).toBeNull();
  });
});

describe('A question about a card', () => {
  it('goes with the card named in front, in the words of its kind', () => {
    expect(askedWith({ kind: 'study', name: '관정관' }, '지금 자리 있어?')).toBe(
      '「관정관」(공부공간)에 대해: 지금 자리 있어?',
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
    expect(readAsked('「민수」(친구)에 대해: 뭐해?')).toEqual({ kind: null, words: '「민수」(친구)에 대해: 뭐해?' });
    expect(readAsked('관정관(공부공간)에 대해: 뭐해?')).toEqual({
      kind: null,
      words: '관정관(공부공간)에 대해: 뭐해?',
    });
  });
});

// The user's phone (2026-11-30): with a 파티 titled "가나다라마바사아다차카타파하" open, the input's hint wrapped to a second
// line, cut at the input's bottom edge. The hint stays on one line: the name is cut with "…", never "에 대해 물어보세요".
// Partitions: a short name and a long one; font scale 1.0 and 1.3; a narrow phone and a wide one.
describe('The input’s hint about an open card', () => {
  const LONG = '가나다라마바사아다차카타파하';

  it('keeps a short name whole', () => {
    expect(contextPlaceholder({ name: '관정관' }, { width: 360, fontScale: 1 })).toBe('관정관에 대해 물어보세요');
  });

  it.each([
    [360, 1, 5],
    [360, 1.3, 2],
    [412, 1, 9],
  ])('cuts a long name to fit one line at a width of %d and a font scale of %d', (width, fontScale, kept) => {
    expect(contextPlaceholder({ name: LONG }, { width, fontScale })).toBe(`${LONG.slice(0, kept)}…에 대해 물어보세요`);
  });
});
