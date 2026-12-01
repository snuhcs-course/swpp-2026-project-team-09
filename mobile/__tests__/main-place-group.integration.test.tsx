/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { ListedGlobalEvent } from '@/api/types';
import { pass, screen } from './support/app';
import { answerDining } from './support/dining';
import { answerEvents, CAREER } from './support/events';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { LAYERS } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { lookOf, press, zoomIn } from './support/markers';
import { startFresh } from './support/mocks';
import { askMainServer, PHONE_NOW } from './support/server';

// Things of several kinds at one place on the main screen's map: one marker with a small circle for each kind, whose
// card has the chosen thing's head and a small round for each other thing. The Shared Quest "저녁 약속" stands at
// 학생회관 (63동), whose Place has 학생회관식당 while the 식당 layer is on.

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

// A Global Event at 학생회관, at the very point of the Shared Quest, which the User starred: the everyday map keeps only
// Favorite Events.
const FAIR: ListedGlobalEvent = {
  ...CAREER,
  favorite: true,
  id: 'e9',
  title: '동아리 박람회',
  place: '학생회관',
  latitude: 37.45932,
  longitude: 126.95058,
};

const EVENT_AND_PARTY = '행사 1개 · 파티 1개 · 학생회관';
const WITH_DINING = '행사 1개 · 파티 1개 · 식당 1개 · 학생회관';
const PARTY_AND_DINING = '파티 1개 · 식당 1개 · 63동 학생회관';
const DINNER = '파티 · 저녁 약속';
const FAIR_MARKER = '공식 행사 · 동아리 박람회';
const STUDENT_CENTRE = '식당 · 학생회관식당';

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerDining(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

async function toggleDining(user: User): Promise<void> {
  await press(user, LAYERS);
  await user.press(screen.getByRole('togglebutton', { name: /^식당/u }));
  await press(user, '편의기능 레이어 닫기');
  await pass(500);
}

function shown(name: string): ReturnType<typeof screen.queryByRole> {
  return screen.queryByRole('button', { name });
}

describe('things of several kinds at one place', () => {
  it('are one marker with a circle for each kind, read with what is there and where', async () => {
    answerEvents(server, { events: [FAIR] });
    const user = await openMain();

    // The star at every level, since the event is a Favorite Event; the far size with the whole campus in view.
    expect(lookOf(EVENT_AND_PARTY)).toBe('group:official+party:dot:starred');
    expect(shown(FAIR_MARKER)).toBeNull();
    expect(shown(DINNER)).toBeNull();

    await zoomIn(user, 2);

    expect(lookOf(EVENT_AND_PARTY)).toBe('group:official+party:pin:starred');
  });

  it('take in a restaurant while the 식당 layer is on, and let it go when it is turned off', async () => {
    answerEvents(server, { events: [FAIR] });
    const user = await openMain();

    await toggleDining(user);

    expect(lookOf(WITH_DINING)).toBe('group:official+party+dining:dot:starred');
    expect(shown(EVENT_AND_PARTY)).toBeNull();
    expect(shown(STUDENT_CENTRE)).toBeNull();

    await toggleDining(user);

    expect(lookOf(EVENT_AND_PARTY)).toBe('group:official+party:dot:starred');
    expect(shown(WITH_DINING)).toBeNull();
  });

  it('give way to the one thing left when a layer turned off takes the other out', async () => {
    answerEvents(server, { events: [] });
    const user = await openMain();
    expect(lookOf(DINNER)).toBe('party:dot');

    await toggleDining(user);
    // A group is drawn the same at every level (P06-132).
    expect(lookOf(PARTY_AND_DINING)).toBe('group:party+dining:dot');

    await toggleDining(user);
    expect(lookOf(DINNER)).toBe('party:dot');
    expect(shown(PARTY_AND_DINING)).toBeNull();
  });
});

function card(): ReturnType<typeof within> {
  return within(screen.getByTestId('map-card'));
}

// A small round of the card's head, named by its thing's whole title (P06 ticket 106).
function round(name: string): ReturnType<typeof screen.getByRole> {
  return card().getByRole('button', { name });
}

const NOT_ROUNDS = new Set<unknown>(['즐겨찾기', '닫기', '자세히 보기', '같이 갈 사람 찾기', '길찾기', '메뉴 보기']);

// The head's buttons between ★ and ✕: the small rounds, in their order.
function rounds(): unknown[] {
  return card()
    .getAllByRole('button')
    .map((button): unknown => button.props.accessibilityLabel)
    .filter((name) => !NOT_ROUNDS.has(name));
}

// P06 ticket 106 (the user, 2026-11-30): the place's card has the single card's head, the chosen thing's big round, kind
// and name, and a small round for each other thing at the place, in the kinds' order. A small round chooses its thing:
// the head and the lines become that thing's, and the rest keep their order. ✕ closes it.
describe("the place's card", () => {
  it('opens on the first thing with a small round for the other, which swaps the chosen thing', async () => {
    answerEvents(server, { events: [FAIR] });
    const user = await openMain();

    await press(user, EVENT_AND_PARTY);

    expect(card().queryByRole('tab')).toBeNull();
    expect(card().getByRole('header', { name: '동아리 박람회' })).toBeVisible();
    expect(card().getByTestId('card-lead-official')).toBeOnTheScreen();
    expect(rounds()).toEqual(['저녁 약속']);
    expect(screen.queryByRole('header', { name: '학생회관' })).toBeNull();
    expect(screen.queryByText('행사 1개 · 파티 1개')).toBeNull();

    await user.press(round('저녁 약속'));

    expect(card().getByRole('header', { name: '저녁 약속' })).toBeVisible();
    expect(card().getByTestId('card-lead-party')).toBeOnTheScreen();
    expect(rounds()).toEqual(['동아리 박람회']);
    expect(card().getByText('김민준 · 2/2명')).toBeVisible();
    expect(screen.getByRole('button', { name: '길찾기' })).toBeVisible();
    expect(screen.getAllByTestId('map-card')).toHaveLength(1);
    // The place's marker stands for the chosen thing, and looks selected.
    expect(lookOf(EVENT_AND_PARTY)).toBe('group:official+party:dot:starred:selected');

    await user.press(screen.getByRole('button', { name: '닫기' }));

    expect(screen.queryByTestId('map-card')).toBeNull();
  });

  it('keeps the others in the kinds’ order whichever is chosen, and the restaurant’s button opens the menus', async () => {
    answerEvents(server, { events: [FAIR] });
    const user = await openMain();
    await toggleDining(user);

    await press(user, WITH_DINING);
    expect(rounds()).toEqual(['저녁 약속', '학생회관식당']);
    await user.press(round('학생회관식당'));

    expect(card().getByRole('header', { name: '학생회관식당' })).toBeVisible();
    expect(rounds()).toEqual(['동아리 박람회', '저녁 약속']);
    expect(card().queryByRole('button', { name: '즐겨찾기' })).toBeNull();
    expect(screen.getByRole('button', { name: '메뉴 보기' })).toBeVisible();
  });
});
