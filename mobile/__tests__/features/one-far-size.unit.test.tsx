/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { renderHook } from '@testing-library/react-native';
import { HALL } from '../support/map-sources';
import { type CardView, cardId, type PlaceKind } from '@/features/map/adapter';
import { mergedMarks } from '@/features/map/place-groups';
import type { ZoomDetail } from '@/map';
import { useThings } from '@/screens/main/use-things';
import { groupPillBox } from '@/design-system/map-group-pin';

// One size rule for the everyday map (P06-169): with the whole campus in view every mark is the far look, 24, and
// closer the near look, 32, whatever its kind and whatever it carries (a count, the star, an invitation's red dot).
// A shuttle stop is the stop's square at every level. Partitions: the kinds with their own part (restaurant, study
// building, the shuttle's vehicle) and the map tag's (행사, 파티, 퀘스트); a mark with a badge or none; a single
// mark and a merged group; far and close.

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
    position: { latitude: HALL.latitude + step * 0.01, longitude: HALL.longitude },
    ...more,
  };
}

const starred = card('official:s', 'official', 1, {
  mark: { type: 'place', place: 'official', starred: true },
  event: { id: 's', favorite: true },
});
const invited = card('party:i', 'party', 2, { mark: { type: 'place', place: 'party', asks: true } });
const vehicle = card('shuttle-vehicle:1', 'shuttle', 3, { kind: 'shuttle-vehicle', glideMs: 0 });
const stop = card('shuttle-stop:1', 'shuttle', 4, { kind: 'shuttle-stop' });

async function looks(cards: readonly CardView[], detail: ZoomDetail): Promise<Record<string, string>> {
  const { result } = await renderHook(() => useThings(mergedMarks(cards, FAR_OUT), detail, null));
  const { markers, avatars } = result.current;
  return Object.fromEntries([...markers, ...avatars].map(({ id, image }) => [id, image.look]));
}

describe('a single mark', () => {
  it.each<[string, CardView, string, string]>([
    ['a restaurant', card('dining:1', 'dining', 0), 'restaurant:dot', 'restaurant:pin'],
    ['a study building', card('study:1', 'library', 0), 'library:dot', 'library:pin'],
    ['a 파티', card('party:1', 'party', 0), 'party:dot', 'party:pin'],
    ['a Favorite Event', starred, 'official:dot:starred', 'official:pin:starred'],
    ['a received invitation', invited, 'party:dot:asks', 'party:pin:asks'],
    ["the shuttle's vehicle", vehicle, 'shuttle:dot', 'shuttle:pin'],
  ])('%s is the far look with the whole campus in view and the near look closer', async (_, one, far, close) => {
    expect((await looks([one], 'overview'))[one.id]).toBe(far);
    expect((await looks([one], 'pins'))[one.id]).toBe(close);
  });

  it('a shuttle stop is its square at every level', async () => {
    expect((await looks([stop], 'overview'))[stop.id]).toBe('stop');
    expect((await looks([stop], 'pins'))[stop.id]).toBe('stop');
  });
});

// A thing a few metres from the hall, so that it merges with another there.
function near(id: string, place: PlaceKind, step: number): CardView {
  return { ...card(id, place, 0), position: { latitude: HALL.latitude + step * 0.00005, longitude: HALL.longitude } };
}

describe('a merged group', () => {
  it("of one kind is that kind's far look with its count, and its near look closer", async () => {
    const cards = [near('dining:a', 'dining', 0), near('dining:b', 'dining', 1)];

    expect(Object.values(await looks(cards, 'overview'))).toEqual(['restaurant:dot:2']);
    expect(Object.values(await looks(cards, 'pins'))).toEqual(['restaurant:pin:2']);
  });

  it('of several kinds is the far pill, the star kept', async () => {
    const cards = [{ ...starred, position: near('x', 'official', 0).position }, near('party:p', 'party', 1)];

    expect(Object.values(await looks(cards, 'overview'))).toEqual(['group:official+party:dot:starred']);
  });
});

describe('a shuttle stop under a mark', () => {
  it('is drawn under the marks, so a pill or a round that covers it stays whole', async () => {
    const { result } = await renderHook(() =>
      useThings(mergedMarks([stop, card('dining:1', 'dining', 0)], FAR_OUT), 'overview', null),
    );
    const order = Object.fromEntries(result.current.markers.map(({ id, order: at }) => [id, at ?? 0]));

    expect(order[stop.id]).toBeLessThan(order['dining:1'] ?? 0);
  });
});

describe("a pill's halo", () => {
  it('fits the far pill with the whole campus in view', async () => {
    const asking: CardView = {
      ...near(cardId.invitation('i1'), 'party', 0),
      kind: 'invitation',
      mark: { type: 'place', place: 'party', asks: true },
    };
    const cards = mergedMarks([asking, near('dining:b', 'dining', 1)], FAR_OUT);
    const { result } = await renderHook(() => useThings(cards, 'overview', null));

    expect(result.current.asking.map(({ box }) => box)).toEqual([groupPillBox(2, { far: true })]);
  });
});
