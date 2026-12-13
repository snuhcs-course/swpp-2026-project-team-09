/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { ListedGlobalEvent } from '@/api/types';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { answerEvents, CAREER } from './support/events';
import { socketServer } from './support/live';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { EVENT, lookOf, press, zoomIn } from './support/markers';
import { startFresh } from './support/mocks';
import { askMainServer, PHONE_NOW } from './support/server';

// Global Events at one point on the main screen's map: one marker with their count, whose card lists them.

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

// The events the User starred, which are the ones the everyday map keeps.
const STARRED: ListedGlobalEvent = { ...CAREER, favorite: true };

// Today at 15:00, where the career talk is.
const TALK: ListedGlobalEvent = {
  ...STARRED,
  id: 'e4',
  title: '컴퓨터공학부 취업 특강',
  startsAt: '2026-10-06T06:00:00.000Z',
  endsAt: null,
};

// Today at 16:00, there too.
const SEMINAR: ListedGlobalEvent = { ...TALK, id: 'e5', title: '딥러닝 세미나', startsAt: '2026-10-06T07:00:00.000Z' };

const TWO_AT_ONE_POINT = '공식 행사 2개 · 301동 대강당';
const THREE_AT_ONE_POINT = '공식 행사 3개 · 301동 대강당';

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

// The chosen event of the place's card, whose name is its head (P06 ticket 106).
function chosen(title: string): ReturnType<typeof screen.queryByRole> {
  return within(screen.getByTestId('map-card')).queryByRole('header', { name: title });
}

// Another event at the point, a small round of the head named by its title.
function other(title: string): ReturnType<typeof screen.queryByRole> {
  return within(screen.getByTestId('map-card')).queryByRole('button', { name: title });
}

describe('Global Events at one point', () => {
  it('are one marker with their count on its pin, read with where they are and the count', async () => {
    answerEvents(server, { events: [STARRED, TALK] });
    const user = await openMain();
    // The star's pin at every level, with the count.
    expect(lookOf(TWO_AT_ONE_POINT)).toBe('official:dot:2:starred');

    await zoomIn(user, 2);

    expect(lookOf(TWO_AT_ONE_POINT)).toBe('official:pin:2:starred');
    expect(screen.queryByRole('button', { name: EVENT })).toBeNull();
    expect(screen.queryByRole('button', { name: '공식 행사 · 컴퓨터공학부 취업 특강' })).toBeNull();
  });

  it('keep the marker of a single event when only one is there', async () => {
    answerEvents(server, { events: [STARRED] });
    await openMain();

    // Its pin at every level, with the count of the two 파티 that gather for it.
    expect(lookOf(EVENT)).toBe('official:dot:2:starred');
    expect(screen.queryByRole('button', { name: /^공식 행사 \d+개/u })).toBeNull();
  });
});

describe("the merged marker's card", () => {
  it('opens on the first event at the point, with its own lines and actions, and a small round for the other', async () => {
    answerEvents(server, { events: [STARRED, TALK] });
    const user = await openMain();

    await press(user, TWO_AT_ONE_POINT);

    expect(chosen('AI 커리어 설명회')).toBeVisible();
    expect(other('컴퓨터공학부 취업 특강')).toBeVisible();
    expect(screen.getByText('오늘 18:00–20:00')).toBeVisible();
    expect(screen.getAllByTestId('map-card')).toHaveLength(1);
    // The merged marker stands for the chosen event, and looks selected.
    expect(lookOf(TWO_AT_ONE_POINT)).toBe('official:dot:2:starred:selected');

    await press(user, '같이 갈 사람 찾기');
    await pass(500);

    // The chosen event's own 파티 gathering for it, over the map (P06-29): the talk beside it has none.
    expect(screen.getByRole('header', { name: '모집 중인 파티 2' })).toBeVisible();
    expect(screen.getByRole('button', { name: /^이서연 2\/4명/u })).toBeVisible();
    expect(shownAddress()).toBe('/main');
  });
});

describe('the merged marker, as events come and go', () => {
  it('stays the same marker with its card open, and gives way to the event that is left', async () => {
    answerEvents(server, { events: [STARRED, TALK] });
    const user = await openMain();
    await socketServer((socket) => {
      socket.accept();
    });
    await press(user, TWO_AT_ONE_POINT);

    server.on('GET /global-events', { status: 200, body: [STARRED, TALK, SEMINAR] });
    await socketServer((socket) => {
      socket.send('global-events-changed');
    });

    // The same marker: its card stays open, with a small round for the new event.
    expect(lookOf(THREE_AT_ONE_POINT)).toBe('official:dot:3:starred:selected');
    expect(other('딥러닝 세미나')).toBeVisible();

    server.on('GET /global-events', { status: 200, body: [TALK, SEMINAR] });
    await socketServer((socket) => {
      socket.send('global-events-changed');
    });

    // The chosen event left: the card stays on the place's first event that is left.
    expect(lookOf(TWO_AT_ONE_POINT)).toBe('official:dot:2:starred:selected');
    expect(chosen('AI 커리어 설명회')).toBeNull();
    expect(other('AI 커리어 설명회')).toBeNull();
    expect(chosen('컴퓨터공학부 취업 특강')).toBeVisible();

    server.on('GET /global-events', { status: 200, body: [STARRED] });
    await socketServer((socket) => {
      socket.send('global-events-changed');
    });

    // Its pin at every level, with the count of the two 파티 that gather for it.
    expect(lookOf(EVENT)).toBe('official:dot:2:starred');
    expect(screen.queryByRole('button', { name: /^공식 행사 \d+개/u })).toBeNull();
  });
});
