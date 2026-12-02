/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { holdBackButton } from './support/back';
import { answerEvents, card, CAREER, MAJOR, openEvents, SEO_YEON_GOING } from './support/events';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { DINNER as DINNER_MARK, lookOf, press, zoomIn } from './support/markers';
import { startFresh } from './support/mocks';
import { askMainServer, DINNER, PHONE_NOW } from './support/server';
import { openCard } from '@/push/asked-card';

// The way between the tabs and the map (P06-206, approved 2026-12-03): "지도에서 보기 ›" opens the thing's map card,
// "‹ 행사로 돌아가기" and Android's back go back to where the User came from as it was, ✕ only closes, and something
// that does not stand on the map stands for the visit. Against the fake main server, which answers no interest
// matches: only a Favorite Event stands on the everyday map.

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
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const ON_MAP = '지도에서 보기';
const BACK_TO_EVENTS = '행사로 돌아가기';
const CAREER_MARK = `공식 행사 · ${CAREER.title}`;

type User = Awaited<ReturnType<typeof openEvents>>;

function detail(): ReturnType<typeof within> {
  return within(screen.getByTestId('event-detail'));
}

function mapCard(): ReturnType<typeof within> {
  return within(screen.getByTestId('map-card'));
}

// The map zoomed in to its pins, which an open card hides the zoom control of, then the 행사 tab.
async function openEventsZoomed(): Promise<User> {
  const user = await openMain();
  await zoomIn(user, 2);
  await user.press(screen.getByRole('tab', { name: '행사' }));
  await pass(500);
  return user;
}

// The 행사 tab with CAREER's detail sheet open, then its "지도에서 보기 ›".
async function visitCareer(): Promise<User> {
  answerEvents(server);
  const user = await openEventsZoomed();
  await user.press(card(CAREER).getByRole('button', { name: CAREER.title }));
  await pass(500);
  await user.press(detail().getByRole('button', { name: ON_MAP }));
  await pass(500);
  return user;
}

describe("the event's 지도에서 보기", () => {
  it('opens the event’s card on the map, with a mark for the visit and the pill back to 행사', async () => {
    await visitCareer();

    expect(shownAddress()).toBe('/main');
    expect(mapCard().getByRole('header', { name: CAREER.title })).toBeVisible();
    expect(lookOf(CAREER_MARK)).toMatch(/^official:pin:2:selected/u);
    expect(lookOf(CAREER_MARK)).not.toMatch(/starred/u);
    expect(screen.getByRole('button', { name: BACK_TO_EVENTS })).toBeVisible();
  });

  it('goes back to the 행사 tab with its sheet open by the pill', async () => {
    const user = await visitCareer();

    await user.press(screen.getByRole('button', { name: BACK_TO_EVENTS }));
    await pass(500);

    expect(shownAddress()).toBe('/events');
    expect(detail().getByRole('header', { name: CAREER.title })).toBeVisible();
  });

  it('goes back the same way by Android’s back button', async () => {
    const back = holdBackButton();
    await visitCareer();

    expect(await back()).toBe(true);
    await pass(500);

    expect(shownAddress()).toBe('/events');
    expect(detail().getByRole('header', { name: CAREER.title })).toBeVisible();
  });
});

describe("a visit from the event's 지도에서 보기, ended", () => {
  it('stays on the map once the card’s ✕ closes it: the pill and the mark go, and the sheet with them', async () => {
    const user = await visitCareer();

    await user.press(mapCard().getByRole('button', { name: '닫기' }));
    await pass(500);

    expect(shownAddress()).toBe('/main');
    expect(screen.queryByRole('button', { name: BACK_TO_EVENTS })).toBeNull();
    expect(screen.queryByRole('button', { name: CAREER_MARK })).toBeNull();
    await user.press(screen.getByRole('tab', { name: '행사' }));
    await pass(500);
    expect(screen.queryByTestId('event-detail')).toBeNull();
  });

  it('keeps the mark after the visit once the card’s ☆ starred the event', async () => {
    server.on(`PUT /global-events/${CAREER.id}/favorite`, { status: 204 });
    const user = await visitCareer();

    await user.press(mapCard().getByRole('button', { name: '즐겨찾기' }));
    await pass(500);
    await user.press(mapCard().getByRole('button', { name: '닫기' }));
    await pass(500);

    expect(lookOf(CAREER_MARK)).toMatch(/^official:pin:2:starred/u);
  });

  it('ends when another card is opened on the map', async () => {
    const user = await visitCareer();

    await press(user, DINNER_MARK);
    await pass(500);

    expect(mapCard().getByRole('header', { name: DINNER.title })).toBeVisible();
    expect(screen.queryByRole('button', { name: BACK_TO_EVENTS })).toBeNull();
  });
});

describe("the event's 지도에서 보기, by the event", () => {
  it('opens the card of an event that already stands, with its own starred mark', async () => {
    answerEvents(server, { events: [{ ...CAREER, favorite: true }, MAJOR] });
    const user = await openEventsZoomed();
    await user.press(card(CAREER).getByRole('button', { name: CAREER.title }));
    await pass(500);
    await user.press(detail().getByRole('button', { name: ON_MAP }));
    await pass(500);

    expect(mapCard().getByRole('header', { name: CAREER.title })).toBeVisible();
    expect(lookOf(CAREER_MARK)).toMatch(/^official:pin:2:starred/u);
  });

  it('is not in the sheet of an event without a place', async () => {
    answerEvents(server, { events: [{ ...CAREER, place: null }] });
    const user = await openEvents();
    await user.press(card(CAREER).getByRole('button', { name: CAREER.title }));
    await pass(500);

    expect(detail().getByRole('header', { name: CAREER.title })).toBeVisible();
    expect(detail().queryByRole('button', { name: ON_MAP })).toBeNull();
  });
});

describe("a scene opened from its card's 일정 보기", () => {
  it('goes back up to the card by its ✕, and the card’s 일정 보기 opens it again', async () => {
    answerEvents(server);
    const user = await openEvents();
    await user.press(screen.getByRole('tab', { name: '지도' }));
    await act(() => {
      router.setParams({ card: `party:${DINNER.id}` });
    });
    await pass(500);

    await user.press(mapCard().getByRole('button', { name: '일정 보기' }));
    await pass(500);
    expect(screen.getByTestId('quest-scene-scene')).toBeOnTheScreen();
    await user.press(screen.getByRole('button', { name: '일정 닫기' }));
    await pass(500);

    expect(screen.queryByTestId('quest-scene-scene')).toBeNull();
    expect(mapCard().getByRole('header', { name: DINNER.title })).toBeVisible();
  });

  it('opens the Quest’s room by the scene’s 퀘스트 보기', async () => {
    answerEvents(server);
    const user = await openEvents();
    await user.press(screen.getByRole('tab', { name: '지도' }));
    await act(() => {
      router.setParams({ card: `party:${DINNER.id}` });
    });
    await pass(500);
    await user.press(mapCard().getByRole('button', { name: '일정 보기' }));
    await pass(500);

    await user.press(within(screen.getByTestId('quest-scene-scene')).getByRole('button', { name: '퀘스트 보기' }));
    await pass(500);

    expect(shownAddress()).toBe(`/room/${DINNER.id}`);
  });
});

// A recruiting 파티 asked of the map as a row of 알림 asks it, on a visit from the 행사 tab.
async function visitParty(): Promise<User> {
  answerEvents(server);
  const user = await openEventsZoomed();
  await act(() => {
    openCard({ kind: 'party', id: SEO_YEON_GOING.id }, { word: '행사', tab: 'events', reopen: null });
  });
  await pass(500);
  return user;
}

describe('a recruiting 파티 the map holds no card of, opened on a visit', () => {
  it('stands with its card, whose buttons are 일정 보기 and 참여하기, and leaves with the card', async () => {
    const user = await visitParty();

    expect(mapCard().getByRole('header', { name: SEO_YEON_GOING.title })).toBeVisible();
    expect(screen.getByTestId('button-row-other')).toHaveTextContent('일정 보기');
    expect(screen.getByTestId('button-row-main')).toHaveTextContent('참여하기');
    expect(screen.getByRole('button', { name: `파티 · ${SEO_YEON_GOING.title}` })).toBeOnTheScreen();

    await user.press(mapCard().getByRole('button', { name: '닫기' }));
    await pass(500);
    expect(screen.queryByRole('button', { name: `파티 · ${SEO_YEON_GOING.title}` })).toBeNull();
  });

  it('opens its scene by 일정 보기, with the pill, and the scene’s ✕ goes back up to the card', async () => {
    const user = await visitParty();

    await user.press(mapCard().getByRole('button', { name: '일정 보기' }));
    await pass(500);
    expect(screen.getByTestId('recruiting-scene-scene')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: BACK_TO_EVENTS })).toBeVisible();
    await user.press(screen.getByRole('button', { name: '파티 닫기' }));
    await pass(500);

    expect(screen.queryByTestId('recruiting-scene-scene')).toBeNull();
    expect(mapCard().getByRole('header', { name: SEO_YEON_GOING.title })).toBeVisible();
    expect(screen.getByRole('button', { name: BACK_TO_EVENTS })).toBeVisible();
  });
});
