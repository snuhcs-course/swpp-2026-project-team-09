/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type CardView, cardId } from '@/features/map/adapter';
import { mergedMarks } from '@/features/map/place-groups';
import { cardAtPlace, nextOf, openingId, othersOf, shownCardOf } from '@/features/map/place-tabs';

// P06 ticket 92 (the user, 2026-11-30): one card for a place, a tab for each thing there, in the kinds' order.

type Place = Extract<CardView['mark'], { type: 'place' }>['place'];

const HALL = { latitude: 37.45016, longitude: 126.95259 };
const ELSEWHERE = { latitude: 37.46159, longitude: 126.95104 };

function placeCard(id: string, kind: CardView['kind'], place: Place, title: string, at = HALL): CardView {
  return {
    id,
    kind,
    mark: { type: 'place', place },
    marker: { name: title, short: title, count: 0, minutesOld: null },
    subLabel: '',
    title,
    lines: [],
    primary: null,
    secondary: null,
    position: at,
  };
}

const DINING = placeCard('dining:p74', 'dining', 'dining', '예술계식당');
const PARTY = placeCard('party:q1', 'party', 'party', '저녁 같이');
const EVENT = placeCard('event:e1', 'global-event', 'official', '동아리 박람회');
const INVITED: CardView = {
  ...placeCard(cardId.invitation('i1'), 'invitation', 'party', '같이 공부해요'),
  mark: { type: 'place', place: 'party', asks: true },
};
const ALONE = placeCard('dining:p113', 'dining', 'dining', '동원관식당', ELSEWHERE);

const CARDS = mergedMarks([DINING, INVITED, PARTY, EVENT, ALONE], null);
const GROUP = CARDS.find(({ kind }) => kind === 'place-group');

function selected(id: string): CardView | null {
  return CARDS.find((card) => card.id === id) ?? null;
}

describe('a place where several things stand', () => {
  it('opens on its first thing in the kinds’ order, a received invitation last', () => {
    const opened = openingId(CARDS, GROUP?.id ?? '');

    expect(opened).toBe(EVENT.id);
    const { shown, tabs } = shownCardOf(CARDS, selected(opened));
    expect(shown?.id).toBe(EVENT.id);
    expect(tabs?.choices.map(({ title }) => title)).toEqual([
      '동아리 박람회',
      '저녁 같이',
      '예술계식당',
      '같이 공부해요',
    ]);
    expect(tabs?.chosen).toBe(EVENT.id);
  });

  it('keeps its tabs on another thing, which is the one drawn', () => {
    const { shown, tabs } = shownCardOf(CARDS, selected(DINING.id));

    expect(shown?.id).toBe(DINING.id);
    expect(tabs?.chosen).toBe(DINING.id);
    expect(tabs?.choices).toHaveLength(4);
  });
});

// P06 ticket 106: the head's small rounds are the place's other things; the chosen one leaves the row, the rest keep
// the kinds' order.
describe("the place's other things", () => {
  it('leave out the chosen thing and keep the others in the kinds’ order, whichever is chosen', () => {
    const first = shownCardOf(CARDS, selected(EVENT.id)).tabs;
    const middle = shownCardOf(CARDS, selected(DINING.id)).tabs;

    expect(first === null ? null : othersOf(first).map(({ title }) => title)).toEqual([
      '저녁 같이',
      '예술계식당',
      '같이 공부해요',
    ]);
    expect(middle === null ? null : othersOf(middle).map(({ title }) => title)).toEqual([
      '동아리 박람회',
      '저녁 같이',
      '같이 공부해요',
    ]);
  });
});

describe('a thing alone at its place', () => {
  it('has no tabs', () => {
    expect(shownCardOf(CARDS, selected(ALONE.id))).toEqual({ shown: ALONE, tabs: null });
    expect(openingId(CARDS, ALONE.id)).toBe(ALONE.id);
  });
});

describe('a press on a building', () => {
  it('finds the place’s card at the building’s point, the one thing’s, or none', () => {
    expect(cardAtPlace(CARDS, HALL)?.id).toBe(GROUP?.id);
    expect(cardAtPlace(CARDS, ELSEWHERE)?.id).toBe(ALONE.id);
    expect(cardAtPlace(CARDS, { latitude: 37.4, longitude: 126.9 })).toBeUndefined();
  });
});

describe('a received invitation at the place of another 파티', () => {
  it('gives the one kind’s pin the invitation’s red dot', () => {
    const [group] = mergedMarks([PARTY, INVITED], null);

    expect(group?.kind).toBe('place-group');
    expect(group?.mark).toEqual({ type: 'place', place: 'party', asks: true });
  });
});

describe('"+n" on a place with more things than the head has cells', () => {
  it('brings every other thing in turn, going round past the one whose round shows', () => {
    const choices = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, kind: 'official' as const, title: id, detail: '' }));
    const seen: string[] = [];
    let chosen = 'a';
    for (let press = 0; press < 4; press += 1) {
      const tabs = { choices, chosen };
      chosen = nextOf(tabs, othersOf(tabs)[0]?.id) ?? chosen;
      seen.push(chosen);
    }

    // From a, whose own round then shows first: c, d, e, then b; a is always one press away on its round.
    expect(seen).toEqual(['c', 'd', 'e', 'b']);
  });
});

// P06-132: marks that overlap on the screen merge at every zoom, into a group over several places. A press on a
// building still finds what stands at its own point, and that card's tabs are its own place's things alone; the
// group, which stands between its places, is never what a building's press finds.
describe('a press on a building whose things are merged with a neighbour’s', () => {
  // About 33 m north of the hall: apart on the ground, one group while the whole campus is in view.
  const NEAR = { latitude: HALL.latitude + 0.0003, longitude: HALL.longitude };
  const NEIGHBOUR = placeCard('event:e9', 'global-event', 'official', '옆 건물 행사', NEAR);
  const MERGED = mergedMarks([DINING, PARTY, NEIGHBOUR], 15);
  const WHOLE = MERGED.find(({ kind }) => kind === 'place-group');

  it('are merged into one group over both places', () => {
    expect(WHOLE?.cluster).toEqual([HALL, HALL, NEAR]);
  });

  it('finds the first thing at the building’s point, whose tabs are that place’s things only', () => {
    const at = cardAtPlace(MERGED, HALL);

    expect(at?.id).toBe(PARTY.id);
    expect(shownCardOf(MERGED, at ?? null).tabs?.choices.map(({ id }) => id)).toEqual([PARTY.id, DINING.id]);
  });

  it('finds the one thing at a building where it stands alone, with no tabs', () => {
    const at = cardAtPlace(MERGED, NEAR);

    expect(at?.id).toBe(NEIGHBOUR.id);
    expect(shownCardOf(MERGED, at ?? null).tabs).toBeNull();
  });

  it('never finds the group itself, where it stands', () => {
    expect(cardAtPlace(MERGED, WHOLE?.position ?? HALL)).toBeUndefined();
  });
});
