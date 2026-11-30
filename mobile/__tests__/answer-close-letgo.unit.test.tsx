/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { type ReactElement, useState } from 'react';
import { StyleSheet, Text, type ViewStyle } from 'react-native';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { getAnimatedStyle } from 'react-native-reanimated';
import { FrameCard } from '@/screens/main/answer/frame-card';

// P06 ticket 114, the user's phone recording: a drag down past the close point and let go showed the sheet back at low,
// under "놓으면 지도 화면으로 돌아가요", for two frames before the answer went. The let-go put the card back at low on the
// UI thread before React hid the frame. Here the close is told while the card stays mounted, so the test sees where the
// card stands when the close comes. Jest draws no frames: the flicker itself is judged on the phone.

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => false,
  useMotionAllowed: (): boolean => true,
  useReduceMotionSetting: (): boolean => false,
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: (): object => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

const STAGE = 800;
const BAR_ROOM = 132;

function translateOf(id: string): number {
  const style: unknown = getAnimatedStyle(screen.getByTestId(id));
  const { transform } = StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
  const shift: unknown = Array.isArray(transform) ? transform[0] : undefined;
  return typeof shift === 'object' && shift !== null && 'translateY' in shift ? Number(shift.translateY) : Number.NaN;
}

// The frame with its card, kept after a close that changes the frame's state, as one that only ends picking a place.
function Frame({ onClose }: { onClose: () => void }): ReactElement {
  const [closes, setCloses] = useState(0);
  return (
    <FrameCard
      barRoom={BAR_ROOM}
      onClose={jest.fn<undefined, []>()}
      onHeight={jest.fn<undefined, [number]>()}
      raising={{
        level: 'low',
        setLevel: jest.fn<undefined, []>(),
        close: (): void => {
          onClose();
          setCloses(closes + 1);
        },
      }}
      stageHeight={STAGE}
      testID="card"
    >
      <Text>둘 다 가까운 302동식당을 추천해요.</Text>
    </FrameCard>
  );
}

async function shown(close: () => void): Promise<void> {
  await render(<Frame onClose={close} />);
  await fireEvent(screen.getByTestId('card-parts', { includeHiddenElements: true }), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 1000 } },
  });
  await settle();
}

// A slow drag on the card through `points` down, let go at the last.
async function drag(points: readonly number[]): Promise<void> {
  await act(() => {
    fireGestureHandler(
      getByGestureTestId('answer-card-drag'),
      points.map((translationY) => ({ translationY, velocityY: 0 })),
    );
  });
}

async function settle(): Promise<void> {
  await act(() => {
    jest.advanceTimersByTime(1000);
  });
}

beforeEach(async () => {
  jest.useFakeTimers();
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
});

// Partitions: a closing let-go whose frame goes; one whose card stays, as a close that only ends picking a place.
describe('a drag down to close the answer', () => {
  it('leaves the card where the finger let it go when the close comes', async () => {
    const at: number[] = [];
    await shown(() => {
      at.push(translateOf('card'));
    });
    const low = translateOf('card');

    await drag([0, 100, 200]);

    expect(at).toHaveLength(1);
    expect(at[0]).toBeGreaterThan(low + 100);
  });

  it('takes a card that stays after the close back to low', async () => {
    await shown(jest.fn<undefined, []>());
    const low = translateOf('card');

    await drag([0, 100, 200]);
    await settle();

    expect(translateOf('card')).toBe(low);
  });
});
