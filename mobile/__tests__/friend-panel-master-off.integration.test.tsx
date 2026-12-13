/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { within } from '@testing-library/react-native';
import type { Friend } from '@/api/types';
import { type FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { FRIEND_PILL } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, JI_WOO, LOBBY, MIN_JUN, PHONE_NOW } from './support/server';

// The friend list and the friend panel while the User's own Master Switch is off (P06 ticket 223), against the fake
// main server, which then shows no Friend: one line at the panel's top says why, with 켜기, a button that does what
// 내 정보's switch does, and no row or chip says that the Friends' own location is off.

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

// As the main server answers while the User's Master Switch is off: nobody is seen, whatever each chose.
const HIDDEN: Friend[] = [
  { ...MIN_JUN, seen: 'timetable', visible: false },
  { ...JI_WOO, seen: 'timetable', visible: false },
];

const LINE = '전체 위치 공유가 꺼져 있어 친구가 있는 곳이 보이지 않아요';
const MINE_OFF = '내 위치 공유 꺼짐';
const SWITCH_ROUTE = 'PUT /users/me/master-switch';

let server: FakeServer;
let on: boolean;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  on = false;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  server.on('POST /lobby', () => ({ status: 200, body: { ...LOBBY, masterSwitch: on } }));
  server.on('GET /friends', () => ({ status: 200, body: on ? [MIN_JUN, JI_WOO] : HIDDEN }));
  server.on('GET /positions', () => ({ status: 200, body: [] }));
  server.on(SWITCH_ROUTE, () => {
    on = true;
    return { status: 204 };
  });
  server.on('POST /positions', { status: 200, body: { offCampus: false } });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

async function openPanel(): Promise<User> {
  const user = await openMain();
  await user.press(screen.getByRole('button', { name: FRIEND_PILL }));
  await pass(500);
  return user;
}

function rowLines(): string[] {
  return within(screen.getByTestId('friend-rows'))
    .getAllByRole('button')
    .map((row) => String(row.props.accessibilityHint));
}

describe('While the User’s own Master Switch is off', () => {
  it('says on each row of the map’s friend list that it is the User’s own sharing that is off', async () => {
    await openMain();

    expect(rowLines()).toEqual([MINE_OFF, MINE_OFF]);
  });

  it('says so in one line at the friend panel’s top, with 켜기, and shows no chip by the location', async () => {
    await openPanel();

    const note = within(screen.getByTestId('friend-panel-master-off'));
    expect(note.getByText(LINE)).toBeVisible();
    expect(note.getByRole('button', { name: '전체 위치 공유 켜기' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: /^위치 꺼짐/u })).toBeNull();
    expect(screen.queryByLabelText(/· 위치 꺼짐$/u)).toBeNull();
    expect(screen.getByRole('button', { name: '김민준님과 파티 만들기' })).toBeVisible();
  });

  it('turns the Master Switch on from 켜기, after which the line goes and the Friends show as they are', async () => {
    const user = await openPanel();

    await user.press(screen.getByRole('button', { name: '전체 위치 공유 켜기' }));
    await pass(1000);

    expect(server.received(SWITCH_ROUTE).map(({ body }) => body)).toEqual([{ on: true }]);
    expect(screen.queryByTestId('friend-panel-master-off')).toBeNull();
    expect(screen.queryByText(LINE)).toBeNull();
    expect(rowLines()).not.toContain(MINE_OFF);
  });
});

describe('While the User’s own Master Switch is on', () => {
  it('shows neither the line nor the words', async () => {
    on = true;
    await openPanel();

    expect(screen.queryByTestId('friend-panel-master-off')).toBeNull();
    expect(rowLines()).not.toContain(MINE_OFF);
  });
});
