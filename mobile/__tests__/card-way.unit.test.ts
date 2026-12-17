/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import type * as React from 'react';
import type { LookupAction } from '@/api/lookup-types';
import { usePlaceGuide } from '@/features/assistant/use-place-guide';
import type { CardView } from '@/features/map/adapter';
import { shuttleWayOf, useCardWay, useKeptWay } from '@/screens/main/use-card-way';

// A card's "길찾기" on the everyday map (the owner's phone, 2026-12-14): a class's card walked to 301동 while the
// building's own card, and the Assistant, took the shuttle. One rule: the walk at once, then the main server's way.

jest.mock('@/features/assistant/use-place-guide');
// The screen's focus, which the hook follows, stood in for: it comes with the hook, and `leftAndCameBack` takes it away
// and gives it back, as another screen pushed over the map and closed again does.
const mockFocus: { effect: (() => (() => void) | undefined) | null; leave: (() => void) | undefined } = {
  effect: null,
  leave: undefined,
};
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => (() => void) | undefined): void => {
    jest.requireActual<typeof React>('react').useEffect(() => {
      mockFocus.effect = effect;
      mockFocus.leave = effect();
      return (): void => {
        mockFocus.leave?.();
        mockFocus.leave = undefined;
      };
    }, [effect]);
  },
}));

function leftAndCameBack(): void {
  mockFocus.leave?.();
  mockFocus.leave = mockFocus.effect?.();
}

type GuideAction = Extract<LookupAction, { kind: 'guide' }>;
type Answer = () => Promise<GuideAction | null>;

const HERE = { latitude: 37.4591, longitude: 126.9519 };
const BOARD = { placeId: 'stop-a', label: '자연대 정류장', latitude: 37.4597, longitude: 126.9512 };
const ALIGHT = { placeId: 'stop-b', label: '302동 정류장', latitude: 37.4489, longitude: 126.9524 };
const PLACE = { placeId: 'p301', label: '301동', latitude: 37.45, longitude: 126.9527 };
const BY_SHUTTLE: GuideAction = { kind: 'guide', to: PLACE, ride: { board: BOARD, alight: ALIGHT } };
const ON_FOOT: GuideAction = { kind: 'guide', to: PLACE };

const CLASS: CardView = {
  id: 'class:q1',
  kind: 'class',
  mark: { type: 'place', place: 'class' },
  marker: { name: '강의 · 고급컴퓨터구조', short: '고급컴퓨터구조', count: 0, minutesOld: null },
  subLabel: '강의',
  title: '고급컴퓨터구조',
  lines: [],
  primary: { label: '길찾기', action: 'route' },
  secondary: null,
  position: HERE,
  placeId: 'p301',
};
const NO_PLACE: CardView = { ...CLASS, id: 'class:q2' };
delete NO_PLACE.placeId;

const byShuttle: Answer = () => Promise.resolve(BY_SHUTTLE);
const onFoot: Answer = () => Promise.resolve(ON_FOOT);
const none: Answer = () => Promise.resolve(null);
const failing: Answer = () => Promise.reject(new Error('no answer'));

function asked(answer: Answer): jest.Mock {
  const guideTo = jest.fn(answer);
  jest.mocked(usePlaceGuide).mockReturnValue(guideTo);
  return guideTo;
}

function noop(): void {
  // Replaced by the promise's resolve.
}

// Presses the card's 길찾기 and lets the answer come.
async function pressed(routeTo: jest.Mock, shown: CardView): Promise<void> {
  const { result } = await renderHook(() => useCardWay({ routeTo }, useKeptWay(CLASS.id)));
  await act(async () => {
    result.current(shown);
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe("a card's way by the shuttle", () => {
  it("ends at the card's own point, by the ride the main server's way gives", () => {
    expect(shuttleWayOf(CLASS, BY_SHUTTLE)).toEqual({
      title: '고급컴퓨터구조',
      position: HERE,
      ride: {
        board: { latitude: BOARD.latitude, longitude: BOARD.longitude },
        alight: { latitude: ALIGHT.latitude, longitude: ALIGHT.longitude },
      },
    });
  });

  it('is none for a way on foot, and for no way', () => {
    expect(shuttleWayOf(CLASS, ON_FOOT)).toBeNull();
    expect(shuttleWayOf(CLASS, null)).toBeNull();
  });
});

describe("a card's 길찾기", () => {
  it('draws the walk at once, then the shuttle way of its Place', async () => {
    const guideTo = asked(byShuttle);
    const routeTo = jest.fn(() => true);

    await pressed(routeTo, CLASS);

    expect(guideTo).toHaveBeenCalledWith('p301');
    expect(routeTo).toHaveBeenCalledTimes(2);
    expect(routeTo).toHaveBeenNthCalledWith(1, CLASS);
    expect(routeTo).toHaveBeenNthCalledWith(2, shuttleWayOf(CLASS, BY_SHUTTLE));
  });

  it.each([
    ['the way takes no shuttle', onFoot],
    ['the answer gives no way', none],
    ['the answer fails', failing],
  ])('keeps the walk when %s', async (_when, answer) => {
    asked(answer);
    const routeTo = jest.fn(() => true);

    await pressed(routeTo, CLASS);

    expect(routeTo).toHaveBeenCalledTimes(1);
  });

  it('asks nothing for a card that names no Place, nor when the walk was not drawn', async () => {
    const guideTo = asked(byShuttle);

    await pressed(
      jest.fn(() => true),
      NO_PLACE,
    );
    await pressed(
      jest.fn(() => false),
      CLASS,
    );

    expect(guideTo).not.toHaveBeenCalled();
  });
});

// Presses the card's 길찾기 twice, each answer let in, and gives what was drawn, in order.
async function pressedTwice(first: Answer, second: Answer): Promise<unknown[]> {
  const guideTo = jest.fn<ReturnType<Answer>, [string]>().mockImplementationOnce(first).mockImplementationOnce(second);
  jest.mocked(usePlaceGuide).mockReturnValue(guideTo);
  const routeTo = jest.fn((_target: unknown) => true);
  const { result } = await renderHook(() => useCardWay({ routeTo }, useKeptWay(CLASS.id)));
  const press = async (): Promise<void> => {
    await act(async () => {
      result.current(CLASS);
      await Promise.resolve();
      await Promise.resolve();
    });
  };
  await press();
  await press();
  return routeTo.mock.calls.map(([target]) => target);
}

// The reviewer's find (2026-12-17): the second press drew the walk again over the shuttle way, and then the shuttle
// way again, so the line blinked and both were asked twice. The same way pressed again only comes into view (P06-189).
describe("a second press of a card's 길찾기", () => {
  it('brings the shuttle way into view again, with no walk in between', async () => {
    const way = shuttleWayOf(CLASS, BY_SHUTTLE);

    expect(await pressedTwice(byShuttle, byShuttle)).toEqual([CLASS, way, way, way]);
  });

  it('goes back to the walk when the shuttle is the way no more', async () => {
    const way = shuttleWayOf(CLASS, BY_SHUTTLE);

    expect(await pressedTwice(byShuttle, onFoot)).toEqual([CLASS, way, way, CLASS]);
  });
});

// The owner's word (2026-12-17): after the answer frame hid the card and showed it again, the next press drew the walk
// over the shuttle way before the shuttle way came back. The way is kept above the card, so it outlives the hiding.
describe('a card hidden by the answer frame and shown again', () => {
  it('brings its shuttle way into view on the next press, with no walk in between', async () => {
    jest.mocked(usePlaceGuide).mockReturnValue(jest.fn(byShuttle));
    const routeTo = jest.fn((_target: unknown) => true);
    const press = async (way: (card: CardView) => void): Promise<void> => {
      await act(async () => {
        way(CLASS);
        await Promise.resolve();
        await Promise.resolve();
      });
    };
    const { result: kept } = await renderHook(() => useKeptWay(CLASS.id));
    const before = await renderHook(() => useCardWay({ routeTo }, kept.current));
    await press(before.result.current);
    await before.unmount();

    const after = await renderHook(() => useCardWay({ routeTo }, kept.current));
    await press(after.result.current);

    const way = shuttleWayOf(CLASS, BY_SHUTTLE);
    expect(routeTo.mock.calls.map(([target]) => target)).toEqual([CLASS, way, way, way]);
  });

  it('keeps no way for another card', async () => {
    jest.mocked(usePlaceGuide).mockReturnValue(jest.fn(byShuttle));
    const routeTo = jest.fn((_target: unknown) => true);
    const { result, rerender } = await renderHook(
      ({ id }: { id: string }) => {
        const kept = useKeptWay(id);
        return { kept, way: useCardWay({ routeTo }, kept) };
      },
      { initialProps: { id: CLASS.id } },
    );
    await act(async () => {
      result.current.way(CLASS);
      await Promise.resolve();
      await Promise.resolve();
    });

    await rerender({ id: 'class:other' });

    expect(result.current.kept.current).toBeNull();
  });
});

// The second review's finds (2026-12-17).
describe("a card's kept shuttle way", () => {
  it('is not the way of a card whose place moved', async () => {
    jest.mocked(usePlaceGuide).mockReturnValue(jest.fn(byShuttle));
    const routeTo = jest.fn((_target: unknown) => true);
    const { result } = await renderHook(() => useCardWay({ routeTo }, useKeptWay(CLASS.id)));
    const moved: CardView = { ...CLASS, position: { latitude: 37.4601, longitude: 126.9533 } };
    await act(async () => {
      result.current(CLASS);
      await Promise.resolve();
      await Promise.resolve();
    });

    await act(async () => {
      result.current(moved);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(routeTo.mock.calls.map(([target]) => target)).toEqual([
      CLASS,
      shuttleWayOf(CLASS, BY_SHUTTLE),
      moved,
      shuttleWayOf(moved, BY_SHUTTLE),
    ]);
  });
});

describe("a card's 길찾기 pressed again before the first answer came", () => {
  it('draws the answer to the last press alone', async () => {
    const answers: ((guide: GuideAction | null) => void)[] = [];
    asked(
      () =>
        new Promise((resolve) => {
          answers.push(resolve);
        }),
    );
    const routeTo = jest.fn((_target: unknown) => true);
    const { result } = await renderHook(() => useCardWay({ routeTo }, useKeptWay(CLASS.id)));
    await act(async () => {
      result.current(CLASS);
      result.current(CLASS);
      await Promise.resolve();
    });

    await act(async () => {
      answers[0]?.(BY_SHUTTLE);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(routeTo.mock.calls.map(([target]) => target)).toEqual([CLASS, CLASS]);

    await act(async () => {
      answers[1]?.(BY_SHUTTLE);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(routeTo.mock.calls.map(([target]) => target)).toEqual([CLASS, CLASS, shuttleWayOf(CLASS, BY_SHUTTLE)]);
  });
});

describe("a screen left and come back to before the way's answer came", () => {
  it('draws nothing more: leaving dropped the way', async () => {
    const waiting: { answer: (guide: GuideAction) => void } = { answer: noop };
    asked(
      () =>
        new Promise((resolve) => {
          waiting.answer = resolve;
        }),
    );
    const routeTo = jest.fn(() => true);
    const { result } = await renderHook(() => useCardWay({ routeTo }, useKeptWay(CLASS.id)));
    await act(async () => {
      result.current(CLASS);
      await Promise.resolve();
    });

    await act(async () => {
      leftAndCameBack();
      waiting.answer(BY_SHUTTLE);
      await Promise.resolve();
    });

    expect(routeTo).toHaveBeenCalledTimes(1);
  });
});

describe("a card closed before its way's answer came", () => {
  it('draws nothing more', async () => {
    const waiting: { answer: (guide: GuideAction) => void } = { answer: noop };
    asked(
      () =>
        new Promise((resolve) => {
          waiting.answer = resolve;
        }),
    );
    const routeTo = jest.fn(() => true);
    const { result, unmount } = await renderHook(() => useCardWay({ routeTo }, useKeptWay(CLASS.id)));

    await act(async () => {
      result.current(CLASS);
      await Promise.resolve();
    });
    await unmount();
    await act(async () => {
      waiting.answer(BY_SHUTTLE);
      await Promise.resolve();
    });

    expect(routeTo).toHaveBeenCalledTimes(1);
  });
});
