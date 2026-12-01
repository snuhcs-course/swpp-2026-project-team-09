/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { STUDY_BUILDINGS } from '@/api/mock/data/study-spaces';
import { markLibraryLoggedIn } from '@/library/flag';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import type { FakeServer } from './support/fake-server';
import type { FakeLibrary } from './support/kwanjeong/fake-library';
import { LIBRARY_NOW, startLibraryChat } from './support/library-chat';
import { findButton, LAYERS } from './support/lists';
import { openMain } from './support/main';
import { press, zoomIn } from './support/markers';

// 관정관's 좌석 현황 on the 공부공간 layer's card (P06 ticket 135): the app's own turn with the seats card of the first
// reading room, against the fake main server and the fake library. Nothing goes to the Assistant.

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
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));

const KWANJEONG = '공부공간 · 관정관';
const ASKED = '관정관 좌석 현황';
const SAID = '관정관 7층 7A 열람실 2 구역 좌석 현황이에요.';
// 23:30 in Korea, after the reading rooms closed at 23:00.
const NIGHT = new Date('2026-11-02T14:30:00.000Z');

let server: FakeServer;
let library: FakeLibrary;

async function start(now: Date = LIBRARY_NOW): Promise<void> {
  ({ server, library } = await startLibraryChat(now));
  server.on('GET /study-spaces', { status: 200, body: STUDY_BUILDINGS });
}

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// Turns the layer on, opens 관정관's card, whose seat count reads the library first, and presses its 좌석 현황.
async function pressSeatStatus(
  beforePress: () => void = () => {
    // Nothing before the press.
  },
): Promise<Awaited<ReturnType<typeof openMain>>> {
  const user = await openMain();
  await press(user, LAYERS);
  await user.press(screen.getByRole('togglebutton', { name: /^공부공간/u }));
  await press(user, '편의기능 레이어 닫기');
  await pass(500);
  await zoomIn(user, 2);
  await press(user, KWANJEONG);
  await pass(500);
  const card = within(screen.getByTestId('map-card'));
  beforePress();
  await user.press(card.getByRole('button', { name: '좌석 현황' }));
  await pass(500);
  return user;
}

function seatsCard(): ReturnType<typeof within> {
  return within(screen.getByTestId(/^library-seats-seats:7F-7A-zone2:/u));
}

describe("관정관's 좌석 현황 while the reading rooms are open", () => {
  beforeEach(async () => {
    await start();
  });

  it('shows the first reading room’s seats in the app’s own turn, and sends nothing to the Assistant', async () => {
    await markLibraryLoggedIn();

    await pressSeatStatus();

    expect(server.received('POST /assistant/messages')).toEqual([]);
    expect(screen.getByText(ASKED)).toBeVisible();
    expect(findButton(LAYERS)).toBeNull();
    expect(screen.getByText(SAID)).toBeVisible();
    expect(seatsCard().getByTestId('seat-map-room')).toBeVisible();
    expect(library.requestsTo('getSeatBookingList').at(-1)?.body.sectorNo).toBe('17202');
  });

  it('offers 로그인 without a Library Session, and reads nothing', async () => {
    await pressSeatStatus();

    expect(seatsCard().getByRole('button', { name: '로그인' })).toBeVisible();
    expect(library.requests).toEqual([]);
    expect(server.received('POST /assistant/messages')).toEqual([]);
  });

  it('offers 다시 시도 when the read fails, which reads again', async () => {
    await markLibraryLoggedIn();

    const user = await pressSeatStatus(() => {
      library.answerNextTo('getSeatBookingList', 'network');
    });
    expect(seatsCard().queryByTestId('seat-map-room')).toBeNull();
    await user.press(seatsCard().getByRole('button', { name: '다시 시도' }));
    await pass(500);

    expect(seatsCard().getByTestId('seat-map-room')).toBeVisible();
  });
});

describe("관정관's 좌석 현황 at night", () => {
  beforeEach(async () => {
    await start(NIGHT);
  });

  it('says when the closed reading room opens, with no seat map and no read', async () => {
    await markLibraryLoggedIn();

    await pressSeatStatus();

    expect(seatsCard().getByText('오늘 23:00에 닫았어요 · 내일 07:00에 열어요')).toBeVisible();
    expect(seatsCard().queryByTestId('seat-map-room')).toBeNull();
    expect(library.requestsTo('getSeatBookingList')).toEqual([]);
    expect(server.received('POST /assistant/messages')).toEqual([]);
  });
});
