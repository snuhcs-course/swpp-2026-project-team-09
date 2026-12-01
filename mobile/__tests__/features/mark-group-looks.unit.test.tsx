/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { renderHook } from '@testing-library/react-native';
import { HALL } from '../support/map-sources';
import type { CardView, PlaceKind } from '@/features/map/adapter';
import { mergedMarks } from '@/features/map/place-groups';
import type { ZoomDetail } from '@/map';
import { useThings } from '@/screens/main/use-things';

// How the everyday map draws a merged group (P06-132): one kind's own mark with the count, the restaurant and the
// study building included, at the far size with the whole campus in view as every mark (P06-169); the pill; the chosen member's group drawn chosen in its place; the star
// kept; a count above 9 drawn as "9+", so that the pictures a native map keeps stay few. Partitions: the kinds whose
// single mark has no count of its own (restaurant, study) and those whose has (event); a member chosen or none; a count
// up to 9 and over it.

const FAR_OUT = 15;

function card(id: string, place: PlaceKind, step: number, more: Partial<CardView> = {}): CardView {
  return {
    id,
    kind:
      place === 'dining' ? 'dining' : place === 'library' ? 'study' : place === 'official' ? 'global-event' : 'party',
    mark: { type: 'place', place },
    marker: { name: id, short: id, count: 0, minutesOld: null },
    subLabel: '',
    title: id,
    lines: [],
    primary: null,
    secondary: null,
    position: { latitude: HALL.latitude + step * 0.00005, longitude: HALL.longitude },
    ...more,
  };
}

function many(place: PlaceKind, count: number): CardView[] {
  return Array.from({ length: count }, (_, index) => card(`${place}:${index}`, place, index));
}

async function looks(
  cards: readonly CardView[],
  detail: ZoomDetail = 'overview',
  chosen: string | null = null,
): Promise<string[][]> {
  const { result } = await renderHook(() => useThings(mergedMarks(cards, FAR_OUT), detail, chosen));
  return result.current.markers.map(({ id, image }) => [id, image.look]);
}

describe("a group of one kind's things", () => {
  it.each<[PlaceKind, string]>([
    ['dining', 'restaurant:dot:3'],
    ['library', 'library:dot:3'],
    ['official', 'official:dot:3'],
  ])('of %s is drawn as that kind’s far mark with the count', async (place, look) => {
    expect((await looks(many(place, 3))).map(([, name]) => name)).toEqual([look]);
  });

  it('draws a count above 9 as "9+"', async () => {
    expect((await looks(many('dining', 12))).map(([, name]) => name)).toEqual(['restaurant:dot:9+']);
  });
});

describe('a pill', () => {
  it('has the count of all its things when they are more than its kinds', async () => {
    const cards = [...many('official', 2), card('party:p', 'party', 1), card('dining:d', 'dining', 2)];

    expect((await looks(cards)).map(([, name]) => name)).toEqual(['group:official+party+dining:dot:4']);
  });

  it('keeps the star of a Favorite Event among its things', async () => {
    const starred = card('official:s', 'official', 0, {
      mark: { type: 'place', place: 'official', starred: true },
      event: { id: 's', favorite: true },
    });

    expect((await looks([starred, card('party:p', 'party', 1)])).map(([, name]) => name)).toEqual([
      'group:official+party:dot:starred',
    ]);
  });
});

describe('a chosen thing within a group', () => {
  it('stays in the group, which is drawn chosen in its place', async () => {
    const cards = [card('official:e', 'official', 0), card('party:p', 'party', 1), card('dining:d', 'dining', 2)];
    const [group] = mergedMarks(cards, FAR_OUT);

    const drawn = await looks(cards, 'overview', 'party:p');

    expect(drawn).toEqual([[group?.id, 'group:official+party+dining:dot:selected']]);
  });
});
