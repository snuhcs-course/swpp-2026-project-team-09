/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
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

// Demo backlog row 12 (the user's phone, 2026-12-04): asked from the card of 천원의 식사 이용하기, a Quest the User made
// with the guide's 퀘스트에 넣기, "오늘 언제 갈 수 있어?" went as a 파티's question, and the Assistant searched the
// recruiting 파티, which never hold a Quest the User holds: "맞는 파티가 없어요". Partitions: a recruiting 파티 the User
// does not hold, a 파티 the User holds, a Quest held alone, and one made from the 새내기 가이드.
describe('A card of a Quest on the map', () => {
  const GUIDES = [
    { key: 'thousand-won-meals', title: '천원의 식사 이용하기' },
    { key: 'health-clinic', title: '보건진료소 이용하기' },
  ];
  const join = { label: '참여하기', action: 'join', questId: 'q1' } as const;
  const room = { label: '파티 열기', action: 'room', questId: 'q1' } as const;
  const route = { label: '길찾기', action: 'route' } as const;

  it('attaches a recruiting 파티 the User does not hold as a 파티', () => {
    expect(contextOfCard({ id: 'quest:q1', kind: 'party', title: '러닝 크루', primary: join }, GUIDES)).toEqual({
      kind: 'party',
      name: '러닝 크루',
      source: { card: 'quest:q1' },
    });
  });

  it.each([
    ['a 파티 the User holds', 'party', room],
    ['a closed 파티 the User holds', 'party', route],
    ['a Quest held with others', 'shared-quest', route],
    ['a 파티 just joined from its card', 'party', { ...join, done: true }],
  ] as const)('attaches %s as the User’s Quest', (_, kind, primary) => {
    expect(contextOfCard({ id: 'quest:q1', kind, title: '러닝 크루', primary }, GUIDES)).toEqual({
      kind: 'quest',
      name: '러닝 크루',
      source: { card: 'quest:q1' },
    });
  });

  it('attaches a Quest made from the 새내기 가이드 as its guide item, by its key', () => {
    const card = { id: 'quest:q1', kind: 'shared-quest', title: '천원의 식사 이용하기', primary: route } as const;

    expect(contextOfCard(card, GUIDES)).toEqual({
      kind: 'guide',
      name: '천원의 식사 이용하기',
      source: { card: 'quest:q1' },
      sent: { kind: 'guide', key: 'thousand-won-meals' },
    });
    expect(askedWith({ kind: 'guide', name: '천원의 식사 이용하기' }, '오늘 언제 갈 수 있어?')).toBe(
      '「천원의 식사 이용하기」(가이드)에 대해: 오늘 언제 갈 수 있어?',
    );
  });
});

describe('A question about a card', () => {
  it('goes with the card named in front, in the words of its kind', () => {
    expect(askedWith({ kind: 'study', name: '관정관' }, '지금 자리 있어?')).toBe(
      '「관정관」(공부공간)에 대해: 지금 자리 있어?',
    );
    expect(askedWith(null, '배고파')).toBe('배고파');
  });

  it.each(['study', 'dining', 'event', 'party', 'quest', 'guide', 'stop', 'building'] as ContextKind[])(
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
