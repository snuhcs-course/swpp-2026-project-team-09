/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { act, within } from '@testing-library/react-native';
import { color } from '@/design-system';
import { router } from 'expo-router';
import type { Friend } from '@/api/types';
import type { KeptNotification } from '@/api/waiting-types';
import { type FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, LOBBY, MIN_JUN, PHONE_NOW } from './support/server';

// 친구가 된 순간 (P06 ticket 182): the friend sheet in place of the toast, against the fake main server. The one who
// accepts sees it at once; 오늘's record of the new friendship opens it again, for the other side too.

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

const JIN_YOUNG: Friend = {
  ...MIN_JUN,
  id: '6d1c3f5e-3333-4a5b-8c9d-000000000003',
  name: '안진영',
  level: 'building',
  seen: 'building',
};
const REQUESTS = {
  received: [
    { id: 'r1', sender: { name: JIN_YOUNG.name, department: '컴퓨터공학부' }, sentAt: '2026-10-06T03:00:00Z' },
  ],
  sent: [],
};
const RECORD: KeptNotification = {
  id: `friends-made:friend:${JIN_YOUNG.id}`,
  kind: 'friends-made',
  title: '안진영님과 친구가 됐어요',
  line: '지금 있는 건물까지 서로 보여요',
  at: '2026-10-06T12:58:00+09:00',
  url: `/main?card=friend:${JIN_YOUNG.id}`,
  read: true,
};
const TITLE = '안진영님과 친구가 됐어요';
const LEVEL = `PUT /friends/${JIN_YOUNG.id}/level`;

const LEVELS: readonly Friend['level'][] = ['timetable', 'building', 'exact'];

function levelIn(body: unknown): Friend['level'] {
  const sent = typeof body === 'object' && body !== null && 'level' in body ? body.level : null;
  return LEVELS.find((each) => each === sent) ?? 'building';
}

let server: FakeServer;
let accepted: boolean;
// The User's end for 안진영, as the fake main server stores it.
let level: Friend['level'];

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  accepted = false;
  level = 'building';
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  server.on('GET /friend-requests', () => ({ status: 200, body: accepted ? { received: [], sent: [] } : REQUESTS }));
  server.on('POST /friend-requests/r1/accept', () => {
    accepted = true;
    return { status: 204 };
  });
  server.on('GET /friends', () => ({
    status: 200,
    body: accepted ? [MIN_JUN, { ...JIN_YOUNG, level, seen: level === 'timetable' ? level : 'building' }] : [MIN_JUN],
  }));
  server.on(LEVEL, ({ body }) => {
    level = levelIn(body);
    return { status: 204 };
  });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

async function acceptRequest(masterSwitch: boolean): Promise<User> {
  server.on('POST /lobby', { status: 200, body: { ...LOBBY, masterSwitch } });
  const user = await openMain();
  await act(() => {
    router.push('/me/friends/requests');
  });
  await pass(500);
  await user.press(screen.getByRole('button', { name: '수락' }));
  await pass(1000);
  return user;
}

function levels(): ReturnType<typeof within> {
  return within(screen.getByLabelText('안진영님에게 보일 위치'));
}

describe('The friend sheet at the moment two become Friends', () => {
  it('opens on 수락 in place of the toast and says what shows', async () => {
    await acceptRequest(true);

    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('이제 서로 지도에서 볼 수 있어요')).toBeVisible();
    expect(screen.getByText('안진영님에게 보이는 나')).toBeVisible();
    expect(levels().getByRole('radio', { name: '지금 있는 건물' })).toBeChecked();
    expect(screen.getByText(/^지금은 내가 있는 건물까지 보여요\./u)).toBeVisible();
  });

  it('changes the level in place without asking first, and closes on 확인', async () => {
    const user = await acceptRequest(true);

    await user.press(levels().getByRole('radio', { name: '시간표만' }));
    await pass(500);

    expect(server.received(LEVEL).map(({ body }) => body)).toEqual([{ level: 'timetable' }]);
    expect(screen.queryByText('위치 끄기')).toBeNull();
    expect(screen.getByText(/^지금은 시간표만 보여요\./u)).toBeVisible();

    await user.press(screen.getByRole('button', { name: '확인' }));
    await pass(500);

    expect(screen.queryByRole('header', { name: TITLE })).toBeNull();
  });
});

describe('The friend sheet with the Master Switch off, and again from 오늘', () => {
  it('says only the Timetable shows while the Master Switch is off, with 켜기', async () => {
    await acceptRequest(false);

    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect(screen.queryByText('이제 서로 지도에서 볼 수 있어요')).toBeNull();
    expect(screen.getByText(/지금은 전체 위치 공유가 꺼져 있어 시간표만 보여요/u)).toBeVisible();
    // P06 ticket 222: 켜기 is a small outlined button after the sentence, not the blue words "켜기 ›".
    const turnOn = screen.getByRole('button', { name: '전체 위치 공유 켜기' });
    expect(turnOn).toBeVisible();
    expect(turnOn).toHaveTextContent('켜기');
    expect(turnOn).toHaveStyle({ borderWidth: 1, borderColor: color.borderStrong });
    expect(levels().getByRole('radio', { name: '정확한 위치' })).toBeDisabled();
  });

  // Seen on the emulator (2026-12-02): with the location not yet allowed, 켜기 opened nothing.
  it.each(['unasked', 'refused'] as const)(
    'opens the location explanation from 켜기, the location %s',
    async (permission) => {
      givePhone({ permission, position: ON_CAMPUS });
      const user = await acceptRequest(false);

      await user.press(screen.getByRole('button', { name: '전체 위치 공유 켜기' }));
      await pass(500);

      expect(screen.getByText('내 위치를 지도에 표시할까요?')).toBeVisible();
    },
  );

  it("opens again from 오늘's record of the new friendship", async () => {
    accepted = true;
    server.on('GET /notifications', { status: 200, body: [RECORD] });
    server.on('POST /notifications/read', { status: 204 });
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, masterSwitch: true } });
    const user = await openMain();
    await user.press(screen.getByRole('tab', { name: /^오늘/u }));
    await pass(500);

    await user.press(
      screen.getByRole('button', { name: /^안진영님과 친구가 됐어요 · 지금 있는 건물까지 서로 보여요/u }),
    );
    await pass(1000);

    expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
    expect(levels().getByRole('radio', { name: '지금 있는 건물' })).toBeChecked();
  });
});
