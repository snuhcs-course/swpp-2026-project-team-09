/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import { usePlaceGuide } from '@/features/assistant/use-place-guide';
import type { CardView } from '@/features/map/adapter';
import { shuttleWayOf, useCardWay, useKeptWay } from '@/screens/main/use-card-way';
import type * as CardWaySupport from './support/card-way';
import { type Answer, BY_SHUTTLE, byShuttle, CLASS, type GuideAction, leftAndCameBack, noop } from './support/card-way';

// What a card's "길찾기" does while the main server's answer is on its way, and after it: the card hidden and shown
// again, its place moved, a press again, the screen left, the card closed.

jest.mock('@/features/assistant/use-place-guide');
jest.mock('expo-router', () => jest.requireActual<typeof CardWaySupport>('./support/card-way').router);

function asked(answer: Answer): jest.Mock {
  const guideTo = jest.fn(answer);
  jest.mocked(usePlaceGuide).mockReturnValue(guideTo);
  return guideTo;
}

// Presses the card's 길찾기 and lets the answer come.
async function press(way: (card: CardView) => void): Promise<void> {
  await act(async () => {
    way(CLASS);
    await Promise.resolve();
    await Promise.resolve();
  });
}

// The owner's word (2026-12-17): after the answer frame hid the card and showed it again, the next press drew the walk
// over the shuttle way before the shuttle way came back. The way is kept above the card, so it outlives the hiding.
describe('a card hidden by the answer frame and shown again', () => {
  it('brings its shuttle way into view on the next press, with no walk in between', async () => {
    jest.mocked(usePlaceGuide).mockReturnValue(jest.fn(byShuttle));
    const routeTo = jest.fn((_target: unknown) => true);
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
