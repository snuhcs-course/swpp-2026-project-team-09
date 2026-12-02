/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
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
import { answerRoom, HIS_PICNIC, openRoom, PICNIC } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// The room's 일정: the Sub Quests, to read since P06 ticket 198 (퀘스트 수정 changes them), against the fake main
// server.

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
  answerRoom(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function plan(): ReturnType<typeof within> {
  return within(screen.getByLabelText('일정'));
}

describe('일정', () => {
  it('lists the Sub Quests with their times and places', async () => {
    await openRoom();

    expect(screen.getAllByTestId('plan-step')).toHaveLength(2);
    // The Quest's one day in the title, each step its clock alone (P06 ticket 180).
    for (const words of [
      '오늘 · 10월 6일 (화)',
      '301동 앞에서 만나기',
      '17:40 · 301동 앞',
      '피크닉',
      '18:00–20:00 · 자하연',
    ]) {
      expect(plan().getByText(words)).toBeVisible();
    }
  });

  it('says so without a Sub Quest', async () => {
    const empty = { ...PICNIC, subQuests: [] };
    answerRoom(server, empty);

    await openRoom(empty);

    expect(plan().getByText('일정 없음')).toBeVisible();
  });

  // P06 ticket 198: the room is to read for every Holder, its Leader too; 퀘스트 수정 changes the steps.
  it.each([
    ['another Holder', HIS_PICNIC],
    ['the Leader', PICNIC],
  ])('shows %s no control to change it and no mark of done', async (_who, quest) => {
    answerRoom(server, quest);
    await openRoom(quest);

    expect(screen.getAllByTestId('plan-step')).toHaveLength(2);
    for (const name of ['일정 추가', '일정 수정', '일정 삭제', '완료로 표시', '완료 취소']) {
      expect(screen.queryByRole('button', { name })).toBeNull();
    }
  });
});

describe('the days of 일정', () => {
  it('says the day in the title, and a later day of a Quest made over two days on its own line', async () => {
    const [meet, picnic] = PICNIC.subQuests;
    const later = {
      ...PICNIC,
      subQuests: [
        ...(meet === undefined ? [] : [{ ...meet, startsAt: '2026-10-07T05:00:00.000Z' }]),
        ...(picnic === undefined ? [] : [{ ...picnic, startsAt: '2026-10-08T10:00:00.000Z', endsAt: null }]),
      ],
    };
    answerRoom(server, later);
    await openRoom(later);

    expect(plan().getByText('내일 · 10월 7일 (수)')).toBeVisible();
    expect(plan().getByText('14:00 · 301동 앞')).toBeVisible();
    expect(plan().getByTestId('plan-day')).toHaveTextContent('10월 8일 (목)');
    expect(plan().getByText('19:00 · 자하연')).toBeVisible();
    // The next step is the 일정's first row: the head has no summary line (P06 ticket 180).
    expect(screen.queryByTestId('room-summary')).toBeNull();
  });

  it('says a day after tomorrow by its date in the title, once', async () => {
    const [, picnic] = PICNIC.subQuests;
    const later = {
      ...PICNIC,
      subQuests: picnic === undefined ? [] : [{ ...picnic, startsAt: '2026-10-08T10:00:00.000Z', endsAt: null }],
    };
    answerRoom(server, later);
    await openRoom(later);

    expect(screen.getAllByText('19:00 · 자하연')).toHaveLength(1);
    expect(screen.getAllByText('10월 8일 (목)')).toHaveLength(1);
    expect(screen.queryByTestId('plan-day')).toBeNull();
  });
});
