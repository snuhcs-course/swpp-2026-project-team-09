/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Fable 5.2  prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerEvents, BOOK_TALK, card, CAREER, MAJOR, openEvents } from './support/events';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { EVENT, lookOf, press } from './support/markers';
import { startFresh } from './support/mocks';
import { askMainServer, PHONE_NOW } from './support/server';
import { eventText, space } from '@/design-system';
import { FAVORITE_LABEL } from '@/screens/events/favorite-toggle';

// Favorite Events against the fake main server, on Tuesday 6 October 2026 at 13:00 in Korea: the ☆ on the 행사
// tab's rows and in its detail sheet, the ☆ on the map's card of one event, and the everyday map keeping only the
// Favorite Events.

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

const FAVORITE = '즐겨찾기';
const NOT_CHANGED = '즐겨찾기를 바꾸지 못했어요';
const MAJOR_PIN = `공식 행사 · ${MAJOR.title}`;
const BOOK_TALK_PIN = `공식 행사 · ${BOOK_TALK.title}`;
const TWO_AT_ONE_POINT = '공식 행사 2개 · 301동 대강당';

// The main server takes the change after `afterMs`, or refuses it.
function answerFavorite(eventId: string, reply: { status: number; afterMs?: number; body?: unknown }): void {
  server.on(`PUT /global-events/${eventId}/favorite`, reply);
  server.on(`DELETE /global-events/${eventId}/favorite`, reply);
}

// The tab's ☆, named 즐겨찾기 as on the map's card and the chat's.
function star(of: ReturnType<typeof card>): ReturnType<ReturnType<typeof card>['getByRole']> {
  return of.getByRole('button', { name: FAVORITE_LABEL });
}

describe('the ☆ on the 행사 tab', () => {
  it('stars the event at once, before the main server answers, and stays starred after', async () => {
    answerEvents(server);
    answerFavorite(MAJOR.id, { status: 204, afterMs: 1000 });
    const user = await openEvents();
    expect(star(card(MAJOR))).not.toBeSelected();

    await user.press(star(card(MAJOR)));

    expect(star(card(MAJOR))).toBeSelected();
    expect(server.received(`PUT /global-events/${MAJOR.id}/favorite`)).toHaveLength(1);
    await pass(1500);
    expect(star(card(MAJOR))).toBeSelected();
    expect(star(card(CAREER))).not.toBeSelected();
  });

  it('clears the star of a Favorite Event', async () => {
    answerEvents(server, { events: [CAREER, { ...MAJOR, favorite: true }, BOOK_TALK] });
    answerFavorite(MAJOR.id, { status: 204 });
    const user = await openEvents();
    expect(star(card(MAJOR))).toBeSelected();

    await user.press(star(card(MAJOR)));
    await pass(500);

    expect(star(card(MAJOR))).not.toBeSelected();
    expect(server.received(`DELETE /global-events/${MAJOR.id}/favorite`)).toHaveLength(1);
  });

  it('turns back with a toast when the main server does not take the change', async () => {
    answerEvents(server);
    answerFavorite(MAJOR.id, { status: 500, body: { statusCode: 500 }, afterMs: 1000 });
    const user = await openEvents();

    await user.press(star(card(MAJOR)));
    expect(star(card(MAJOR))).toBeSelected();
    await pass(1500);

    expect(star(card(MAJOR))).not.toBeSelected();
    expect(screen.getByTestId('toast-layer')).toHaveTextContent(NOT_CHANGED);
  });
});

describe('the ☆ in the detail sheet', () => {
  it("is there too, and both show the event's one state", async () => {
    answerEvents(server);
    answerFavorite(MAJOR.id, { status: 204 });
    const user = await openEvents();
    await user.press(card(MAJOR).getByRole('button', { name: MAJOR.title }));
    await pass(500);

    await user.press(within(screen.getByTestId('event-detail')).getByRole('button', { name: FAVORITE_LABEL }));
    await pass(500);

    expect(server.received(`PUT /global-events/${MAJOR.id}/favorite`)).toHaveLength(1);
    expect(star(card(MAJOR))).toBeSelected();
    expect(screen.getAllByRole('button', { name: FAVORITE_LABEL, selected: true })).toHaveLength(2);
  });
});

// The user (2026-11-28): "별 위치가 아쉬운데 텍스트 첫줄과 높이를 맞출 수 있을까?" The ☆'s touch area of 44 stands
// centred on the title's first line box: its top is where that line starts, less half of what it is taller.
describe("the ☆'s place beside a title", () => {
  const STAR_AREA = 44;

  it("stands level with the first line of the row's title on the 행사 tab", async () => {
    answerEvents(server);
    await openEvents();

    expect(star(card(MAJOR))).toHaveStyle({
      position: 'absolute',
      top: space[3],
      marginTop: (eventText.title.lineHeight - STAR_AREA) / 2,
    });
  });

  it("stands level with the first line of the detail sheet's title", async () => {
    answerEvents(server);
    const user = await openEvents();
    await user.press(card(MAJOR).getByRole('button', { name: MAJOR.title }));
    await pass(500);

    expect(within(screen.getByTestId('event-detail')).getByRole('button', { name: FAVORITE_LABEL })).toHaveStyle({
      marginTop: (eventText.sheetTitle.lineHeight - STAR_AREA) / 2,
    });
  });
});

describe('the events on the map', () => {
  it("keeps a Favorite Event as the star's mark at every level, and no other event, today's included", async () => {
    answerEvents(server, { events: [CAREER, { ...MAJOR, favorite: true }, BOOK_TALK] });
    await openMain();

    expect(lookOf(MAJOR_PIN)).toBe('official:dot:starred');
    expect(screen.queryByRole('button', { name: EVENT })).toBeNull();
    expect(screen.queryByRole('button', { name: BOOK_TALK_PIN })).toBeNull();
  });

  it("has the ☆ on a Favorite Event's card, and clearing it there takes the event off the map", async () => {
    answerEvents(server, { events: [{ ...CAREER, favorite: true }] });
    answerFavorite(CAREER.id, { status: 204 });
    const user = await openMain();
    await press(user, EVENT);
    expect(screen.getByRole('button', { name: FAVORITE })).toBeSelected();

    await user.press(screen.getByRole('button', { name: FAVORITE }));
    await pass(500);

    expect(server.received(`DELETE /global-events/${CAREER.id}/favorite`)).toHaveLength(1);
    expect(screen.queryByRole('button', { name: EVENT })).toBeNull();
  });

  // P06 ticket 106: the chosen event's ☆ after its name, as on its own card, whichever event is chosen.
  it("has the chosen event's ☆ on a grouped pin's card, for each event", async () => {
    // Today at 15:00, where the career talk is.
    const talk = {
      ...CAREER,
      id: 'e4',
      title: '컴퓨터공학부 취업 특강',
      startsAt: '2026-10-06T06:00:00.000Z',
      favorite: true,
    };
    answerEvents(server, { events: [{ ...CAREER, favorite: true }, talk] });
    const user = await openMain();
    expect(lookOf(TWO_AT_ONE_POINT)).toBe('official:dot:2:starred');

    await press(user, TWO_AT_ONE_POINT);

    expect(screen.getByRole('button', { name: FAVORITE })).toBeVisible();

    await user.press(within(screen.getByTestId('map-card')).getByRole('button', { name: talk.title }));

    expect(within(screen.getByTestId('map-card')).getByRole('header', { name: talk.title })).toBeVisible();
    expect(screen.getByRole('button', { name: FAVORITE })).toBeVisible();
  });
});
