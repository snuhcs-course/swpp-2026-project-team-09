/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-07  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { endPractice } from '@/api/practice';
import { practiceOn } from '@/api/practice-on';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerFirstRun, type User } from './support/first-run';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh, tabToursUnseen } from './support/mocks';
import { CONTINUE } from './support/questions';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// A tab's own tour (P09 ticket 11) and the map, against the fake main server: the tour's Practice draws only its own
// tab anew, so a conversation the map keeps, and an answer on its way, are there after the tour.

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
  // The Tour declined, as `startFresh` keeps it, and no tab's tour seen.
  await startFresh();
  await tabToursUnseen();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  answerFirstRun(server).onboarded = true;
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  // A test that failed in the middle of a tour leaves no Practice to the next.
  endPractice();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const ASKED = '셔틀 어디 있어?';
const REPLY = '셔틀 두 대가 정문과 자연대에 있어요.';

// A question typed on the map, which the main server answers with `REPLY` after `afterMs`.
async function askOnMap(user: User, afterMs: number): Promise<void> {
  server.on('POST /assistant/messages', {
    status: 200,
    body: { text: REPLY, mapButtons: [], cards: [], proposal: null },
    afterMs,
  });
  await user.type(screen.getByLabelText(AI_INPUT), ASKED);
  await user.press(screen.getByRole('button', { name: '보내기' }));
}

async function openTab(path: '/party' | '/events' | '/main'): Promise<void> {
  await act(() => {
    router.navigate(path);
  });
  await pass(1000);
  await pass(1000);
}

// The tab's tour from its start, in Practice under "예시 화면", to 건너뛰기; then the map in front again.
async function throughTourOf(user: User, path: '/party' | '/events'): Promise<void> {
  await openTab(path);
  expect(screen.getByTestId('tab-tour')).toBeOnTheScreen();
  expect(screen.getByTestId('tour-example')).toBeVisible();
  expect(practiceOn()).toBe(true);
  await user.press(within(screen.getByTestId('tour-bubble')).getByRole('button', { name: '건너뛰기' }));
  await pass(1000);
  expect(screen.queryByTestId('tab-tour')).toBeNull();
  expect(practiceOn()).toBe(false);
  await openTab('/main');
}

// The answer on the map: in its card, shown again by the chip "이어서" if the card is hidden.
async function expectAnswerKept(user: User): Promise<void> {
  const chip = screen.queryByRole('button', { name: CONTINUE });
  if (chip !== null) {
    await user.press(chip);
  }
  expect(within(screen.getByTestId('answer-card')).getByText(REPLY)).toBeVisible();
}

describe('what the map holds, through a tab’s own tour', () => {
  it('keeps a closed answer’s conversation, shown again by the chip "이어서"', async () => {
    const user = await openMain();
    await askOnMap(user, 500);
    await pass(500);
    await user.press(screen.getByRole('button', { name: '답 닫기' }));
    expect(screen.getByRole('button', { name: CONTINUE })).toBeVisible();

    await throughTourOf(user, '/party');

    expect(screen.getByRole('button', { name: CONTINUE })).toBeVisible();
    await expectAnswerKept(user);
    // The conversation is the one held, not one asked for again.
    expect(server.received('POST /assistant/messages')).toHaveLength(1);
  });

  it('keeps an answer that was on its way when the tour started', async () => {
    const user = await openMain();
    await askOnMap(user, 1500);

    await throughTourOf(user, '/events');

    await expectAnswerKept(user);
    expect(server.received('POST /assistant/messages')).toHaveLength(1);
  });
});
