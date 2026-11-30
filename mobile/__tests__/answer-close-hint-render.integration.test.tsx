/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, screen } from '@testing-library/react-native';
import { DeviceEventEmitter } from 'react-native';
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

// P06 ticket XXX, the user's phone: dragged down past the close point, the sheet flashed up to low once as
// "놓으면 지도 화면으로 돌아가요" came. The hint's coming re-rendered the sheet, and that commit laid the place React holds,
// low's, over the dragged one for a frame. Jest draws no animated place, so the test holds the cause: the hint's coming
// re-renders no sheet. The flash itself is judged on the phone.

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

describe('the close hint while the sheet is dragged below low', () => {
  it('comes past the close point without rendering the sheet again', async () => {
    await askOnMap(server, MEAL_ANSWER_MENUS_REPLY);
    await layStage(390, 760);
    const move = await holdDrag();
    await move(20);
    // The sheet's props as React last rendered them: a render of the sheet gives its view new ones.
    const rendered: unknown = screen.getByTestId('answer-card').props.style;

    await move(200);

    expect(screen.getByTestId('answer-close-hint')).toBeOnTheScreen();
    expect(screen.getByTestId('answer-card').props.style).toBe(rendered);
  });
});
