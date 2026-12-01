/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act } from '@testing-library/react-native';
import { Animated, StyleSheet, type ViewStyle } from 'react-native';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { pass, screen } from './support/app';
import { grip } from './support/card-grip';
import { button, layStage } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAsFreshman, PILL, pressAndWait } from './support/tutorial';
import { FLING_SPEED } from '@/screens/main/answer/card-levels';

// The guide's sheet comes up from below with the app's sheet slide as it opens, or at once where the phone asks for
// less motion (the user's phone, 2026-12-01: "새내기 가이드를 열 때 좀 부드럽게 올라올 수는 없나?"); and the grip's word
// follows the step a fling lands on (P06 ticket 147).

const motion = { reduced: false };

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => motion.reduced,
  useMotionAllowed: (): boolean => !motion.reduced,
  useReduceMotionSetting: (): boolean => motion.reduced,
}));

jest.setTimeout(150000);

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  motion.reduced = false;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// How far below its place the sheet stands: the rise's own move.
function below(): number {
  const style: unknown = screen.getByTestId('guide-rise').props.style;
  const { transform } = StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
  const shift: unknown = transform?.[0];
  return typeof shift === 'object' && shift !== null && 'translateY' in shift ? Number(shift.translateY) : 0;
}

function word(): unknown {
  const value: unknown = grip().props.accessibilityValue;
  return typeof value === 'object' && value !== null && 'text' in value ? value.text : undefined;
}

describe("the guide's sheet as it opens", () => {
  it('starts below its place and comes up to it with the sheet slide', async () => {
    const user = await openAsFreshman();
    const slide = jest.spyOn(Animated, 'timing');

    await user.press(button(PILL));

    expect(below()).toBeGreaterThan(0);
    // The app's sheet slide runs on the native side, which the test renderer does not move: it is started, up.
    expect(slide).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1, duration: 280 }));
  });

  it('stands at its place at once where the phone asks for less motion', async () => {
    motion.reduced = true;
    const user = await openAsFreshman();

    await user.press(button(PILL));

    expect(below()).toBe(0);
  });
});

describe("the grip's word", () => {
  it('follows the step a fling up lands on, with the run in motion', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);
    await layStage(390, 760);
    expect(word()).toBe('중간');

    await act(() => {
      fireGestureHandler(getByGestureTestId('answer-card-drag'), [
        { translationX: 0, translationY: 0, velocityY: 0 },
        { translationX: 0, translationY: -10, velocityY: -FLING_SPEED * 2 },
        { translationX: 0, translationY: -20, velocityY: -FLING_SPEED * 2 },
      ]);
    });
    await pass(1500);

    expect(word()).toBe('크게');
  });
});
