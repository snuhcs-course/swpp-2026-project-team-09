/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 ******************************************************************************/

import { act, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet, Text, type ViewStyle } from 'react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { BAR_SLIDE_MS, BarSlide } from '@/screens/shell/bar-slide';

// A04 ticket 13 (asked by the user on 2026-11-29, from their iPhone): the bottom bar slides down out of sight when it
// gives way on the map, and back up when it returns, instead of vanishing at once. Expected values: whether the bar is
// there, and how much room it takes at the screen's bottom.

let mockReduce = false;
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => mockReduce,
  useMotionAllowed: (): boolean => !mockReduce,
  useReduceMotionSetting: (): boolean => mockReduce,
}));

const HEIGHT = 80;

function bar(hidden: boolean): ReactElement {
  return (
    <BarSlide height={HEIGHT} hidden={hidden}>
      <Text>하단 바</Text>
    </BarSlide>
  );
}

// How much room the bar takes at the screen's bottom, from 0 out of sight to HEIGHT in its place.
function room(): number {
  const style: unknown = getAnimatedStyle(screen.getByTestId('bar-slide'));
  const { height } = StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
  return Number(height);
}

async function wait(ms: number): Promise<void> {
  await act(() => {
    jest.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  mockReduce = false;
});

afterEach(() => {
  jest.useRealTimers();
});

describe('the bottom bar giving way', () => {
  it('stays while it slides down, and is gone once the slide ends', async () => {
    await render(bar(false));
    await screen.rerender(bar(true));

    expect(screen.getByText('하단 바')).toBeOnTheScreen();
    await wait(BAR_SLIDE_MS);

    expect(screen.queryByText('하단 바')).toBeNull();
  });

  it('is back at once when it returns, and slides up into its place', async () => {
    await render(bar(true));
    expect(screen.queryByText('하단 바')).toBeNull();

    await screen.rerender(bar(false));
    expect(screen.getByText('하단 바')).toBeOnTheScreen();
    await wait(BAR_SLIDE_MS);

    expect(room()).toBe(HEIGHT);
  });

  it('goes at once when the phone asks for less motion', async () => {
    mockReduce = true;
    await render(bar(false));

    await screen.rerender(bar(true));

    expect(screen.queryByText('하단 바')).toBeNull();
  });
});
