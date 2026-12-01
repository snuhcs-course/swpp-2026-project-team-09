/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet, Text, type ViewStyle } from 'react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { FrameCard } from '@/screens/main/answer/frame-card';

// P06 ticket 152: opened from "이어서 · …", the answer's sheet stood about 108 dp over low for four frames, then
// settled (the owner's recording of 2026-12-01 04:44, 120 fps, frames 46–49). The navigation gives way a few commits
// after the sheet opens, so the stage grows by its height (64 and the phone's bar). The sheet's laid-out height followed
// the stage and reached the screen by React's commit; its place, a translation, went with it on the UI thread; on the
// phone they came frames apart. Jest draws no frames: what it pins is that a change of the stage, or of the footer's
// room, leaves the laid-out height as it was and moves only the place.

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => false,
  useMotionAllowed: (): boolean => true,
  useReduceMotionSetting: (): boolean => false,
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: (): object => ({ top: 24, right: 0, bottom: 48, left: 0 }),
}));

const NAV = 64 + 48;
const STAGE = 780;
const BAR_ROOM = 132;
const HEADER = 60;

function styleOf(id: string): ViewStyle {
  const style: unknown = getAnimatedStyle(screen.getByTestId(id));
  return StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
}

function translateOf(id: string): number {
  const { transform } = styleOf(id);
  const shift: unknown = Array.isArray(transform) ? transform[0] : undefined;
  return typeof shift === 'object' && shift !== null && 'translateY' in shift ? Number(shift.translateY) : Number.NaN;
}

// The sheet's laid-out height, which reaches the screen by React's commit.
function laid(barRoom: number): number {
  const style: unknown = screen.getByTestId('card-content').props.style;
  const { height } = StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
  return HEADER + (typeof height === 'number' ? height : 0) + barRoom;
}

async function layout(id: string, height: number): Promise<void> {
  await fireEvent(screen.getByTestId(id, { includeHiddenElements: true }), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 390, height } },
  });
}

// The answer's sheet, with steps, or a made Quest's card, without.
function Sheet({
  stage,
  barRoom,
  stepped = true,
}: {
  stage: number;
  barRoom: number;
  stepped?: boolean;
}): ReactElement {
  return (
    <FrameCard
      barRoom={barRoom}
      onClose={jest.fn<undefined, []>()}
      onHeight={jest.fn<undefined, [number]>()}
      raising={
        stepped ? { level: 'low', setLevel: jest.fn<undefined, []>(), close: jest.fn<undefined, []>() } : undefined
      }
      stageHeight={stage}
      testID="card"
    >
      <Text>자하연식당 3층은 13:40에 닿고, 점심은 11:30부터 14:00까지예요.</Text>
    </FrameCard>
  );
}

beforeEach(async () => {
  jest.useFakeTimers();
  await AsyncStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
});

// Partitions: the stage grows as the navigation gives way; the footer's room grows with it (the phone's bar under the
// input); both at once; a card without steps (a made Quest's), its content shorter than its cap.
describe('a sheet as the navigation gives way', () => {
  it.each([
    ['the answer', 'the stage', NAV, 0, true],
    ['the answer', 'the footer room', 0, 48, true],
    ['the answer', 'the stage with the footer room', NAV, 48, true],
    ['a made Quest', 'the stage', NAV, 0, false],
  ])('%s keeps its laid-out height and where it stands when %s grows', async (_, __, stageBy, barBy, stepped) => {
    await render(<Sheet barRoom={BAR_ROOM} stage={STAGE - NAV} stepped={stepped} />);
    await layout('card-parts', stepped ? 1000 : 100);
    await layout('card-top', HEADER);
    await act(() => {
      jest.advanceTimersByTime(1000);
    });
    const before = { laid: laid(BAR_ROOM), shown: laid(BAR_ROOM) - translateOf('card') };

    await screen.rerender(<Sheet barRoom={BAR_ROOM + barBy} stage={STAGE - NAV + stageBy} stepped={stepped} />);
    const after = { laid: laid(BAR_ROOM + barBy), shown: laid(BAR_ROOM + barBy) - translateOf('card') };

    expect(after.laid).toBeCloseTo(before.laid, 0);
    expect(after.shown).toBeCloseTo(before.shown, 0);
  });
});
