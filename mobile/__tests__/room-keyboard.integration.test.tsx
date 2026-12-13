/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-20  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { sockets } from './support/fake-socket';
import { screen } from './support/app';
import { hideKeyboard, KEYBOARD, showKeyboard } from './support/keyboard';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerRoom, openRoom } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// The room while the User types a step or their 한마디: the form stands right above the phone's keyboard, the footer
// giving way.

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

// The page's last row: 파티 나가기, or 없애기 for the Leader. It is in the scroll, never pinned (P06 ticket 90).
const END = /^(파티 나가기|퀘스트 없애기)$/u;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  answerRoom(await askMainServer({ signedIn: true }));
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('A step being typed with the keyboard up', () => {
  it('is typed in the 일정 sheet, which stands on the keyboard and comes back down with it', async () => {
    const user = await openRoom();
    await user.press(screen.getByRole('button', { name: '일정 추가' }));

    await showKeyboard(KEYBOARD);
    expect(screen.getByTestId('sheet-room')).toHaveStyle({ bottom: KEYBOARD });
    expect(screen.getByLabelText('내용')).toBeVisible();

    await hideKeyboard();
    expect(screen.getByTestId('sheet-room')).toHaveStyle({ bottom: 0 });
  });
});

describe('A 한마디 being typed with the keyboard up', () => {
  it('stands right above the keyboard, with nothing pinned under it', async () => {
    const user = await openRoom();
    await user.press(screen.getByRole('button', { name: '한마디 남기기' }));

    await showKeyboard(KEYBOARD);

    expect(screen.getByTestId('full-screen-panel')).toHaveStyle({ paddingBottom: KEYBOARD });
    expect(screen.getByLabelText('한마디')).toBeVisible();
    expect(screen.getByRole('button', { name: '남기기' })).toBeVisible();
    // The end row stays where it is in the scroll, under the form.
    expect(screen.getByRole('button', { name: END })).toBeOnTheScreen();
  });
});
