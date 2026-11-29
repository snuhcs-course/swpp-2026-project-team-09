/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 ******************************************************************************/

import { act, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet, Text, type ViewStyle } from 'react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { AwayLayer, LOWER_MS, useAway } from '@/screens/main/lowered-away';

// A04 ticket 13 (asked by the user on 2026-11-29, from their iPhone): when the bar's middle lowers the AI, its input
// and the lines over it slide down out of sight, and slide back up when it raises it, instead of vanishing at once.
// Expected values: whether the lines are there, and how far down they stand.

let mockReduce = false;
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => mockReduce,
  useMotionAllowed: (): boolean => !mockReduce,
  useReduceMotionSetting: (): boolean => mockReduce,
}));

const DROP = 200;

function Lines({ lowered }: { lowered: boolean }): ReactElement {
  const away = useAway(lowered, DROP);
  return <AwayLayer away={away}>{away.gone ? null : <Text>이어서 · 점심</Text>}</AwayLayer>;
}

// How far down the lines stand, from 0 in their place to DROP out of sight.
function down(): number {
  const style: unknown = getAnimatedStyle(screen.getByTestId('lowered-away'));
  const { transform } = StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
  const shift: unknown = Array.isArray(transform) ? transform[0] : undefined;
  return typeof shift === 'object' && shift !== null && 'translateY' in shift ? Number(shift.translateY) : Number.NaN;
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

describe('the AI lowered by the bar', () => {
  it('keeps its lines while they slide down, and they are gone once the slide ends', async () => {
    await render(<Lines lowered={false} />);
    await screen.rerender(<Lines lowered />);

    expect(screen.getByText('이어서 · 점심')).toBeOnTheScreen();
    await wait(LOWER_MS);

    expect(screen.queryByText('이어서 · 점심')).toBeNull();
  });

  it('brings its lines back at once when raised, and they slide up into their place', async () => {
    await render(<Lines lowered />);
    expect(screen.queryByText('이어서 · 점심')).toBeNull();

    await screen.rerender(<Lines lowered={false} />);
    expect(screen.getByText('이어서 · 점심')).toBeOnTheScreen();
    await wait(LOWER_MS);

    expect(down()).toBe(0);
  });

  it('takes its lines at once when the phone asks for less motion', async () => {
    mockReduce = true;
    await render(<Lines lowered={false} />);

    await screen.rerender(<Lines lowered />);

    expect(screen.queryByText('이어서 · 점심')).toBeNull();
  });
});
