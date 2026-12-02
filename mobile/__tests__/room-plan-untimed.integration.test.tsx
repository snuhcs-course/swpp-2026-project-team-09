/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerRoom, openRoom, PICNIC } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// P06 ticket 83 (the user, 2026-11-29): a step needs only its 내용; 언제 and 어디서 are optional, and a step without them
// says 시간 미정 and 장소 미정. Against the fake main server.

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

const UNTIMED = {
  id: 'sq-untimed',
  attending: false,
  title: '장보기',
  startsAt: null,
  endsAt: null,
  place: null,
  completion: 'by_hand' as const,
  cancelled: false,
  done: false,
  ended: false,
};

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function plan(): ReturnType<typeof within> {
  return within(screen.getByLabelText('일정'));
}

describe("the room's 일정 with a step of words alone", () => {
  it('says 시간 미정 and 장소 미정 for a step without them', async () => {
    const quest = { ...PICNIC, subQuests: [...PICNIC.subQuests, UNTIMED] };
    answerRoom(server, quest);
    await openRoom(quest);

    expect(plan().getByText('장보기')).toBeVisible();
    // One grey line under the name (P06 ticket 90).
    expect(plan().getByText('시간 미정 · 장소 미정')).toBeVisible();
  });
});
