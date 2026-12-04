/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, LOBBY, PHONE_NOW } from './support/server';
import type { WatchedInterest } from '@/api/interest-types';
import { MOCK_INTEREST_TOPICS } from '@/api/mock/interests';

// 내 정보 → 관심사 against the fake main server: the list's topics, chosen and dropped with a tap, the interests said to
// the Assistant with a way to remove each, the profile's hashtags, and a main server that does not watch interests yet
// (P05 ticket 08).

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

const JOBS: WatchedInterest = {
  id: '0b9f7c5e-2a4d-4e8b-9c1a-3f6e5d7a8b90',
  words: '채용 관련 행사',
  topics: ['채용'],
  createdAt: '2026-10-06T03:12:00.000Z',
};
const BADMINTON: WatchedInterest = {
  id: '1c8e6d4f-3b5e-4f9c-8d2b-4a7f6e8b9ca1',
  words: '배드민턴',
  topics: ['배드민턴', '운동'],
  createdAt: '2026-10-05T09:00:00.000Z',
};

const RUNNING: WatchedInterest = {
  id: '2d9f7e5a-4c6f-4a0d-9e3c-5b8a7f9c0db2',
  words: '러닝',
  topics: ['운동'],
  createdAt: '2026-12-04T01:00:00.000Z',
};
const MUSIC: WatchedInterest = {
  id: '3e0a8f6b-5d7a-4b1e-8f4d-6c9b8a0d1ec3',
  words: '공연·음악',
  topics: ['공연·음악'],
  createdAt: '2026-12-04T02:00:00.000Z',
};

const SPOKEN_NOTE = 'AI에게 말로 맡긴 관심이에요. 행사와 모집만 지켜봐요';
const NONE_WATCHED = '맡겨 둔 관심이 없어요';
const REMOVE_JOBS = '채용 관련 행사 지우기';

let server: FakeServer;
let watched: WatchedInterest[];

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  server.on('POST /lobby', {
    status: 200,
    body: { ...LOBBY, profile: { ...LOBBY.profile, hashtags: ['러닝', '재즈'] } },
  });
  watched = [JOBS, BADMINTON];
  server.on('GET /interests', () => ({ status: 200, body: watched }));
  server.on('GET /interests/topics', { status: 200, body: MOCK_INTEREST_TOPICS });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function openInterests(): Promise<Awaited<ReturnType<typeof openMain>>> {
  const user = await openMain();
  await user.press(screen.getByRole('tab', { name: /^내 정보/u }));
  await pass(500);
  await user.press(screen.getByRole('button', { name: /^관심사/u }));
  await pass(500);
  return user;
}

describe('the row of 내 정보', () => {
  it('counts the watched interests', async () => {
    const user = await openMain();
    await user.press(screen.getByRole('tab', { name: /^내 정보/u }));
    await pass(500);

    expect(screen.getByRole('button', { name: '관심사 2' })).toBeVisible();
  });
});

describe('관심사', () => {
  it("lists the profile's hashtags and the watched interests with what they were read as", async () => {
    await openInterests();

    expect(screen.getByRole('header', { name: '관심사' })).toBeVisible();
    expect(screen.getByText('#러닝')).toBeVisible();
    expect(screen.getByText('#재즈')).toBeVisible();
    expect(screen.getByText('프로필에만 보여요. 프로필 편집에서 바꿀 수 있어요')).toBeVisible();
    expect(screen.getByText(SPOKEN_NOTE)).toBeVisible();
    expect(screen.getByText('채용 관련 행사')).toBeVisible();
    expect(screen.getByText('채용')).toBeVisible();
    expect(screen.getByText('배드민턴')).toBeVisible();
    expect(screen.getByText('→ 운동 주제로 맞춰요')).toBeVisible();
    expect(screen.queryByText(NONE_WATCHED)).toBeNull();
  });

  it('says so when no interest is watched', async () => {
    watched = [];
    await openInterests();

    expect(screen.getByText(NONE_WATCHED)).toBeVisible();
    expect(screen.getByText('#러닝')).toBeVisible();
  });

  it('shows the hashtags and an empty list from a main server that does not watch interests', async () => {
    server.on('GET /interests', { status: 404, body: { statusCode: 404, message: 'Cannot GET /interests' } });
    server.on('GET /interests/topics', { status: 404, body: { statusCode: 404, message: 'Not Found' } });
    await openInterests();

    expect(screen.getByText('#러닝')).toBeVisible();
    expect(screen.getByText(NONE_WATCHED)).toBeVisible();
    expect(screen.queryByText('불러오지 못했어요')).toBeNull();
    expect(screen.queryByRole('header', { name: '관심 주제' })).toBeNull();
  });

  it('says so when the profile has no hashtags', async () => {
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, profile: { ...LOBBY.profile, hashtags: [] } } });
    await openInterests();

    expect(screen.getByText('프로필에 넣은 관심사가 없어요')).toBeVisible();
  });
});

describe('관심 주제', () => {
  it("offers the list's 22 topics, the chosen ones on, and lists the interests said apart", async () => {
    watched = [MUSIC, RUNNING];
    await openInterests();

    expect(within(screen.getByTestId('toggle-grid')).getAllByRole('button')).toHaveLength(22);
    expect(screen.getByRole('button', { name: '공연·음악' })).toBeSelected();
    expect(screen.getByRole('button', { name: '운동' })).not.toBeSelected();
    expect(screen.getByText('1개 고름')).toBeVisible();
    expect(screen.getByText('맞는 행사와 모집을 지도에 표시하고, 새로 뜨면 알려 드려요')).toBeVisible();
    expect(screen.getByText('러닝')).toBeVisible();
    expect(screen.getByText('→ 운동 주제로 맞춰요')).toBeVisible();
    expect(screen.queryByRole('button', { name: '공연·음악 지우기' })).toBeNull();
  });
});

describe('changing 관심 주제', () => {
  it('chooses a topic with a tap, its cell taking no press until it is kept', async () => {
    watched = [];
    server.on('POST /interests', () => {
      const kept = { ...RUNNING, id: 'chosen', words: '운동', topics: ['운동'] };
      watched = [kept];
      return { status: 201, body: kept, afterMs: 1000 };
    });
    const user = await openInterests();

    await user.press(screen.getByRole('button', { name: '운동' }));
    expect(screen.getByRole('button', { name: '운동' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '운동' })).toBeSelected();
    await pass(1500);

    expect(server.received('POST /interests').map(({ body }) => body)).toEqual([{ words: '운동' }]);
    expect(screen.getByRole('button', { name: '운동' })).toBeSelected();
    expect(screen.getByRole('button', { name: '운동' })).toBeEnabled();
    expect(screen.getByText('1개 고름')).toBeVisible();
    expect(screen.getByText(NONE_WATCHED)).toBeVisible();
  });

  it('drops a chosen topic with a tap', async () => {
    watched = [MUSIC];
    server.on(`DELETE /interests/${MUSIC.id}`, () => {
      watched = [];
      return { status: 204 };
    });
    const user = await openInterests();

    await user.press(screen.getByRole('button', { name: '공연·음악' }));
    await pass(500);

    expect(server.received(`DELETE /interests/${MUSIC.id}`)).toHaveLength(1);
    expect(screen.getByRole('button', { name: '공연·음악' })).not.toBeSelected();
    expect(screen.getByText('0개 고름')).toBeVisible();
  });
});

describe('a failed change of 관심 주제', () => {
  it('goes back and says so when a change fails', async () => {
    watched = [MUSIC];
    server.on('POST /interests', 'no-answer');
    server.on(`DELETE /interests/${MUSIC.id}`, 'no-answer');
    const user = await openInterests();

    await user.press(screen.getByRole('button', { name: '운동' }));
    await pass(500);
    expect(screen.getByRole('button', { name: '운동' })).not.toBeSelected();
    expect(screen.getByText('주제를 고르지 못했어요')).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: '공연·음악' }));
    await pass(500);
    expect(screen.getByRole('button', { name: '공연·음악' })).toBeSelected();
    expect(screen.getByText('주제를 빼지 못했어요')).toBeOnTheScreen();
  });
});

describe('removing a watched interest', () => {
  it('goes through the route, and its row goes', async () => {
    server.on(`DELETE /interests/${JOBS.id}`, () => {
      watched = [BADMINTON];
      return { status: 204 };
    });
    const user = await openInterests();

    await user.press(screen.getByRole('button', { name: REMOVE_JOBS }));
    await pass(500);

    expect(server.received(`DELETE /interests/${JOBS.id}`)).toHaveLength(1);
    expect(screen.queryByText('채용 관련 행사')).toBeNull();
    expect(screen.getByText('배드민턴')).toBeVisible();
    expect(screen.getByText('관심을 지웠어요')).toBeOnTheScreen();
  });

  it('takes one that is gone already as removed', async () => {
    server.on(`DELETE /interests/${JOBS.id}`, () => {
      watched = [BADMINTON];
      return refusal(404, 'INTEREST_NOT_FOUND');
    });
    const user = await openInterests();

    await user.press(screen.getByRole('button', { name: REMOVE_JOBS }));
    await pass(500);

    expect(screen.queryByText('채용 관련 행사')).toBeNull();
    expect(screen.queryByText('지우지 못했어요')).toBeNull();
  });

  it('keeps the row and says so when it fails', async () => {
    server.on(`DELETE /interests/${JOBS.id}`, 'no-answer');
    const user = await openInterests();

    await user.press(screen.getByRole('button', { name: REMOVE_JOBS }));
    await pass(500);

    expect(screen.getByText('채용 관련 행사')).toBeVisible();
    expect(screen.getByText('지우지 못했어요')).toBeOnTheScreen();
  });
});
