/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { MENUS } from '@/api/mock/data/menus';
import { PLACES } from '@/api/mock/data/places';
import { CAREER_GATHERING, MY_PARTY, PARTIES, QUESTS } from '@/api/mock/data/quests';
import { STUDY_BUILDINGS } from '@/api/mock/data/study-spaces';
import type { CardView } from '@/features/map/adapter';
import { eventCards } from '@/features/map/event-cards';
import { classCards, questCards } from '@/features/map/quest-cards';
import { toDiningCards } from '@/features/dining/adapter';
import { toStudyCards } from '@/features/study/adapter';
import { routeOnLine } from '@/screens/main/place-line';
import { ROUTED } from '@/screens/main/thing-card';
import { event, NOW, sources } from './support/map-sources';

// Every card kind with 길찾기 (P06-193), as its own adapter makes it from the mock's data: each asks its building's
// way, and each has the place line the way's line stands under, with "길찾기 ›" at the way line's end.
function cardsOfEveryKind(): CardView[] {
  const mapSources = sources({
    quests: QUESTS,
    parties: PARTIES,
    myParty: MY_PARTY,
    globalEvents: [event('e-hall', { place: '301동 대강당', favorite: true })],
    recruiting: [CAREER_GATHERING],
    meId: 'me',
    now: NOW,
  });
  const noParty = sources({ quests: QUESTS, meId: 'me', now: NOW });
  return [
    ...eventCards({ ...mapSources, forInterestMarks: false }),
    ...questCards(mapSources),
    ...questCards(noParty),
    ...classCards(mapSources),
    ...toDiningCards(MENUS['2026-10-06'] ?? [], PLACES),
    ...toStudyCards(STUDY_BUILDINGS),
  ];
}

const KINDS = ['global-event', 'party', 'shared-quest', 'dining', 'study', 'class'] as const;

describe('every card kind with 길찾기 (P06-193)', () => {
  it.each(KINDS)('%s asks its building’s way and has a place line for it', (kind) => {
    const cards = cardsOfEveryKind().filter((card) => card.kind === kind);

    expect(ROUTED.has(kind)).toBe(true);
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.filter((card) => !routeOnLine(card, { routes: true })).map(({ title }) => title)).toEqual([]);
  });

  it('puts 길찾기 on the way line of a card without a place line, such as an event with no place words', () => {
    const [unplaced] = eventCards({
      ...sources({ globalEvents: [event('e1', { favorite: true })] }),
      forInterestMarks: false,
    });
    const way = [{ icon: 'route' as const, text: '걸어서 7분 · 18:50 도착', strong: false, userId: null }];

    expect(unplaced === undefined ? null : routeOnLine(unplaced, { routes: true })).toBe(false);
    expect(unplaced === undefined ? null : routeOnLine(unplaced, { routes: true, way })).toBe(true);
  });

  it('are all the kinds that have it', () => {
    // The guide's card (the tutorial's branch) has 길찾기 too, and asks its building's way the same way.
    expect([...ROUTED].toSorted()).toEqual([...KINDS, 'guide'].toSorted());
  });
});
