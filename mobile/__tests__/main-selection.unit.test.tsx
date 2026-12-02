/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, type RenderHookResult, renderHook } from '@testing-library/react-native';
import type { Place } from '@/api/types';
import type { CardView } from '@/features/map/adapter';
import { withFaceGroups } from '@/features/map/face-groups';
import { mergedMarks } from '@/features/map/place-groups';
import { type Selection, useSelection } from '@/screens/main/use-selection';

function friendCard(id: string, name: string): CardView {
  return {
    id: `friend:${id}`,
    kind: 'friend',
    mark: { type: 'person', id, name, photo: null, presence: 'on', stale: false },
    marker: { name, short: name, count: 0, minutesOld: null },
    subLabel: '컴퓨터공학부 22',
    title: name,
    lines: [],
    primary: { label: '파티 모집하기', action: 'not-ready' },
    secondary: null,
    position: { latitude: 37.4598, longitude: 126.9521 },
  };
}

const MIN_JUN = friendCard('f1', '김민준');
const JI_HO = friendCard('f3', '박지호');

describe('the selection of the main screen', () => {
  it('is dropped for good when its card leaves the map: the card does not open again on its return', async () => {
    const { result, rerender } = await renderHook(({ cards }: { cards: CardView[] }) => useSelection(cards, true), {
      initialProps: { cards: [MIN_JUN, JI_HO] },
    });
    await act(() => {
      result.current.select(MIN_JUN.id);
    });
    expect(result.current.selected?.title).toBe('김민준');

    // The Friend turns their location off, and on again.
    await rerender({ cards: [JI_HO] });
    expect(result.current.open).toBe(false);
    await rerender({ cards: [MIN_JUN, JI_HO] });

    expect(result.current.selected).toBeNull();
    expect(result.current.open).toBe(false);
  });

  // #975's review: a Friend in a pill of faces whose location goes off closes their card, as any Friend's; it never
  // becomes the card of another face in the pill.
  it('is dropped for good also for a Friend in a pill of faces', async () => {
    const SEO_YEON = friendCard('f2', '이서연');
    const { result, rerender } = await renderHook(({ cards }: { cards: CardView[] }) => useSelection(cards, true), {
      initialProps: { cards: withFaceGroups([MIN_JUN, JI_HO, SEO_YEON]) },
    });
    await act(() => {
      result.current.select(MIN_JUN.id);
    });

    await rerender({ cards: withFaceGroups([JI_HO, SEO_YEON]) });

    expect(result.current.selected).toBeNull();
    expect(result.current.open).toBe(false);
  });

  it('stays while its card is only worded anew', async () => {
    const { result, rerender } = await renderHook(({ cards }: { cards: CardView[] }) => useSelection(cards, true), {
      initialProps: { cards: [MIN_JUN] },
    });
    await act(() => {
      result.current.select(MIN_JUN.id);
    });

    await rerender({ cards: [{ ...MIN_JUN, subLabel: '컴퓨터공학부 23' }] });

    expect(result.current.selected?.subLabel).toBe('컴퓨터공학부 23');
  });
});

const ME = 'me';

// The selection over the two Friends' cards; `mine`: whether the User's own dot takes a press.
function render(initialProps: { mine: boolean }): Promise<RenderHookResult<Selection, { mine: boolean }>> {
  return renderHook(({ mine }: { mine: boolean }) => useSelection([MIN_JUN, JI_HO], true, mine), { initialProps });
}

// Partitions: the User's own dot taking a press and not.
describe("the User's own card in the selection", () => {
  it('opens from a press on the dot while the dot takes one, as no thing of the map', async () => {
    const { result } = await render({ mine: true });

    await act(() => {
      result.current.select(ME);
    });

    expect(result.current.mine).toBe(true);
    expect(result.current.open).toBe(true);
    expect(result.current.selected).toBeNull();
  });

  it('does not open while the dot takes no press', async () => {
    const { result } = await render({ mine: false });

    await act(() => {
      result.current.select(ME);
    });

    expect(result.current.mine).toBe(false);
    expect(result.current.open).toBe(false);
  });
});

// Partitions: another thing selected after it; the dot gone while it is open.
describe("the User's own card once open", () => {
  it("is replaced by a thing's card that is selected after it", async () => {
    const { result } = await render({ mine: true });
    await act(() => {
      result.current.select(ME);
    });

    await act(() => {
      result.current.select(MIN_JUN.id);
    });

    expect(result.current.mine).toBe(false);
    expect(result.current.selected?.title).toBe('김민준');
  });

  it('is closed for good once the dot no longer takes a press', async () => {
    const { result, rerender } = await render({ mine: true });
    await act(() => {
      result.current.select(ME);
    });

    await rerender({ mine: false });
    await rerender({ mine: true });

    expect(result.current.mine).toBe(false);
    expect(result.current.open).toBe(false);
  });
});

const STUDENT_HALL: Place = { id: 'p63', number: '63', name: '학생회관', latitude: 37.45932, longitude: 126.95058 };

// The selection over the two Friends' cards, where a building takes a press (P02 ticket 22).
function renderBuildings(): Promise<RenderHookResult<Selection, unknown>> {
  return renderHook(() => useSelection([MIN_JUN, JI_HO], true));
}

// Partitions: a building pressed with nothing open.
describe("a pressed building's card in the selection", () => {
  it('opens as no thing of the map', async () => {
    const { result } = await renderBuildings();

    await act(() => {
      result.current.selectPlace(STUDENT_HALL);
    });

    expect(result.current.place).toEqual(STUDENT_HALL);
    expect(result.current.open).toBe(true);
    expect(result.current.selected).toBeNull();
  });
});

// Partitions: a thing selected after it.
describe("a pressed building's card once open", () => {
  it("is replaced by a thing's card that is selected after it", async () => {
    const { result } = await renderBuildings();
    await act(() => {
      result.current.selectPlace(STUDENT_HALL);
    });

    await act(() => {
      result.current.select(MIN_JUN.id);
    });

    expect(result.current.place).toBeNull();
    expect(result.current.selected?.title).toBe('김민준');
  });
});

// P06 ticket 92: a thing that leaves its place gives way to the place's first; the place is that thing's alone.
const HALL = { latitude: 37.45932, longitude: 126.95058 };

function thingAt(id: string, place: 'dining' | 'party', title: string): CardView {
  return {
    id,
    kind: place === 'dining' ? 'dining' : 'party',
    mark: { type: 'place', place },
    marker: { name: title, short: title, count: 0, minutesOld: null },
    subLabel: '',
    title,
    lines: [],
    primary: null,
    secondary: null,
    position: HALL,
  };
}

const AT_HALL = mergedMarks(
  [thingAt('party:q1', 'party', '저녁 같이'), thingAt('dining:p63', 'dining', '학생회관식당')],
  null,
);

describe("a place's card once another card took its place", () => {
  it('does not come back when the User’s own card is closed for good', async () => {
    const { result, rerender } = await renderHook(({ mine }: { mine: boolean }) => useSelection(AT_HALL, true, mine), {
      initialProps: { mine: true },
    });
    const group = AT_HALL.find(({ kind }) => kind === 'place-group');

    await act(() => {
      result.current.select(group?.id ?? '');
    });
    expect(result.current.selected?.id).toBe('party:q1');
    await act(() => {
      result.current.select(ME);
    });
    await rerender({ mine: false });

    expect(result.current.open).toBe(false);
    expect(result.current.selected).toBeNull();
  });
});
