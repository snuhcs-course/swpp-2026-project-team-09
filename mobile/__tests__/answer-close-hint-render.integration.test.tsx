/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, screen } from '@testing-library/react-native';
import { DeviceEventEmitter, StyleSheet, type ViewStyle } from 'react-native';
import { State } from 'react-native-gesture-handler';
import { getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { MEAL_ANSWER_MENUS_REPLY } from '@/api/mock/data/meal-answer-menus';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { askOnMap } from './support/answer-map';
import { pass } from './support/app';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { layStage } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// P06 ticket 114: "놓으면 지도 화면으로 돌아가요" comes at the close point with no commit of React's. On the emulator the
// hint's mount, a commit mid-drag, drew the sheet a frame behind the finger. The hint stands with the card from its start
// and shows by the UI thread alone. Jest draws no frames, so the test holds the cause: the hint is there before the close
// point, hidden, and passing it renders neither the hint nor the sheet. Its showing and the drag are judged on the phone.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));
jest.mock('@/auth/google', () => ({
  googleAvailable: jest.fn<boolean, []>(),
  askGoogle: jest.fn(),
  forgetGoogle: jest.fn(),
}));
jest.mock('expo-secure-store', () => jest.requireActual<typeof SecureStoreFake>('./support/secure-store'));
jest.mock('socket.io-client', () => jest.requireActual<typeof FakeSocketModule>('./support/fake-socket'));

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// The card's drag, the finger kept down between moves, as the native side sends it.
async function holdDrag(): Promise<(dy: number) => Promise<void>> {
  const { handlerTag } = getByGestureTestId('answer-card-drag');
  const event = { handlerTag, numberOfPointers: 1, x: 100, y: 200, absoluteX: 100, absoluteY: 200, translationX: 0 };
  const change = (state: State, oldState: State): void => {
    DeviceEventEmitter.emit('onGestureHandlerStateChange', { ...event, state, oldState, translationY: 0 });
  };
  await act(() => {
    change(State.BEGAN, State.UNDETERMINED);
    change(State.ACTIVE, State.BEGAN);
  });
  return async (dy) => {
    await act(() => {
      DeviceEventEmitter.emit('onGestureHandlerEvent', {
        ...event,
        state: State.ACTIVE,
        translationY: dy,
        velocityY: 0,
      });
    });
    await pass(50);
  };
}

function hint(): ReturnType<typeof screen.getByTestId> {
  return screen.getByTestId('answer-close-hint', { includeHiddenElements: true });
}

// The hint's opacity as laid out: the UI thread changes it from there.
function opacityOfHint(): number {
  const style: unknown = hint().props.style;
  return Number(StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]).opacity);
}

describe('the close hint while the sheet is dragged below low', () => {
  it('stands hidden before the close point, and passes it rendering neither the hint nor the sheet again', async () => {
    await askOnMap(server, MEAL_ANSWER_MENUS_REPLY);
    await layStage(390, 760);
    const move = await holdDrag();
    await move(20);
    expect(opacityOfHint()).toBe(0);
    // The props as React last rendered them: a render gives a view new ones.
    const card: unknown = screen.getByTestId('answer-card').props.style;
    const shown: unknown = hint().props.style;

    await move(200);

    expect(hint().props.style).toBe(shown);
    expect(screen.getByTestId('answer-card').props.style).toBe(card);
  });
});
