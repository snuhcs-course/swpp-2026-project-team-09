/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { holdBackButton } from './support/back';
import { answerEvents, CAREER, MY_CAREER } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAt } from './support/party';
import { askMainServer, PHONE_NOW } from './support/server';

// The user's phone on 2026-12-02 (P06 ticket 180): 퀘스트 만들기 → 관련 행사 고르기 → an event the User already holds a
// Quest for opens 퀘스트 수정 over the form. Android's back then went to the picker left open under it, which nobody
// saw: the first press did nothing, the second landed on 퀘스트 만들기. One press goes back to the picker.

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

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  const server = await askMainServer({ signedIn: true });
  answerEvents(server, { quests: [MY_CAREER] });
  server.on(`GET /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('back from the Quest an event picker opened', () => {
  it('goes back to 관련 행사 고르기 with one press of Android’s back', async () => {
    const back = holdBackButton();
    const user = await openAt('/party-form');
    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));
    await user.press(screen.getByRole('button', { name: new RegExp(`^행사 · ${CAREER.title} · `, 'u') }));
    await pass(500);
    expect(screen.getByRole('header', { name: '퀘스트 수정' })).toBeVisible();

    expect(await back()).toBe(true);
    await pass(500);

    expect(shownAddress()).toBe('/party-form');
    expect(screen.getByRole('header', { name: '관련 행사 고르기' })).toBeVisible();
  });
});
