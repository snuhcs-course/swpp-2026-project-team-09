/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type { Quest } from '@/api/types';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAt } from './support/party';
import { answerRoom, HIS_PICNIC, openRoom, PICNIC } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// 일정's grey and orange against the fake main server (P06 ticket 19): a step is grey once cancelled, past its end or
// passed by a later step's start, and the first other one is orange. A Holder's mark of done is no part of it, the
// room has no ✓. The 파티 form's edit keeps only the Quest's day, the room alone edits the steps (P06 ticket 180).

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

const [MEET] = PICNIC.subQuests;
// 18:10 in Korea: 피크닉 started at 18:00, so the meeting before it, which has no end, is behind.
const DURING_PICNIC = new Date('2026-10-06T09:10:00.000Z');

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerRoom(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function steps(): ReturnType<typeof within>[] {
  return screen.getAllByTestId('plan-step').map((step) => within(step));
}

describe("일정's grey and orange", () => {
  it('keeps a step the User marked done orange, with no ✓ and no ?', async () => {
    const marked: Quest = {
      ...HIS_PICNIC,
      subQuests: HIS_PICNIC.subQuests.map((one) => (one.id === MEET?.id ? { ...one, done: true } : one)),
    };
    answerRoom(server, marked);
    await openRoom(marked);

    // The round says where a step stands, in place of the orange clock and time (P06 ticket 90).
    const [first, second] = steps();
    expect(first?.getByTestId('step-round-now')).toBeVisible();
    expect(second?.getByTestId('step-round-ahead')).toBeVisible();
    expect(screen.queryByRole('button', { name: '완료로 표시' })).toBeNull();
    expect(screen.queryByRole('button', { name: '완료 취소' })).toBeNull();
    expect(screen.queryByRole('button', { name: '일정 도움말' })).toBeNull();
  });

  it('greys a step without an end once the next one starts, which keeps its own time', async () => {
    jest.setSystemTime(DURING_PICNIC);
    answerRoom(server, HIS_PICNIC);
    await openRoom(HIS_PICNIC);

    const [first, second] = steps();
    expect(first?.getByTestId('step-round-over')).toBeVisible();
    expect(second?.getByTestId('step-round-now')).toBeVisible();
    // The greyed step keeps its own clock, said once: the head has no summary line (P06 ticket 180).
    expect(screen.queryByTestId('room-summary')).toBeNull();
    expect(first?.getByText('17:40 · 301동 앞')).toBeVisible();
    expect(screen.getAllByText('17:40 · 301동 앞')).toHaveLength(1);
  });
});

describe("일정's orange step in the 파티 form", () => {
  it('has the 파티 form edit only the day, with no step of its own', async () => {
    jest.setSystemTime(DURING_PICNIC);

    await openAt(`/party-form?questId=${PICNIC.id}`);

    expect(screen.getByRole('header', { name: '퀘스트 수정' })).toBeVisible();
    // The room edits the steps: the edit shows 관련 행사 and 날짜, and no 일정 (P06 ticket 180).
    expect(screen.getByRole('button', { name: '날짜 오늘 · 10월 6일 (화)' })).toBeVisible();
    expect(screen.queryByTestId('plan-steps')).toBeNull();
    expect(screen.queryByText(/18:00–20:00/u)).toBeNull();
  });
});
