/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type { Quest } from '@/api/types';
import { TAP_LOOKUPS } from '@/api/mock/data/tap-lookups';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import { buildingCard, ENGINEERING_2, pressBuilding, STUDENT_HALL } from './support/building';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { AI_INPUT } from './support/lists';
import { givePhone, ME, ON_CAMPUS, openMain, placeOf } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, DINNER, ME_ID, PHONE_NOW } from './support/server';

// P06 ticket 138 (the user, 2026-12-01): a press on a Class's row of the Quest list opens the card of the Class's
// building, as a press on the building on the map does, in place of the notice at the bottom that said the Class and
// the place. Partitions: a Class at a Place, one at a Place the Places do not hold, one without a place; a card already
// open, the same row twice, and the row of the Quest list on the whole screen. Against the fake main server.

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

const TITLE = '공학수학 2';
const ROOM_PLACE = '제2공학관 118';
const NOTICE = `${TITLE} · ${ROOM_PLACE}`;
const [STEP] = DINNER.subQuests;
if (STEP === undefined) {
  throw new Error('DINNER has a Sub Quest');
}

// Today's Class at 15:00 in 302동's room 118, as the main server makes it from the Timetable.
function classAt(place: (typeof STEP)['place']): Quest {
  return {
    ...DINNER,
    id: 'q-class-302',
    title: TITLE,
    leader: null,
    joinPolicy: 'closed',
    holders: [{ id: ME_ID, name: '홍길동', department: '컴퓨터공학부' }],
    classQuest: true,
    subQuests: [
      {
        ...STEP,
        id: 'q-class-302-1',
        title: TITLE,
        startsAt: '2026-10-06T15:00:00+09:00',
        endsAt: '2026-10-06T16:15:00+09:00',
        place,
      },
    ],
  };
}

const AT_302 = classAt({
  placeId: ENGINEERING_2.id,
  label: ROOM_PLACE,
  latitude: ENGINEERING_2.latitude,
  longitude: ENGINEERING_2.longitude,
});

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  server.on('GET /quests', { status: 200, body: [AT_302] });
  server.on('GET /places', { status: 200, body: [STUDENT_HALL, ENGINEERING_2] });
  server.on('POST /assistant/taps', { status: 200, body: TAP_LOOKUPS.a14 });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

// The Class's row of the Quest list on the map.
function classRow(): ReturnType<typeof screen.getByRole> {
  return within(screen.getByTestId('quest-list')).getByRole('button', { name: new RegExp(TITLE, 'u') });
}

async function pressClassRow(user: User): Promise<void> {
  await user.press(classRow());
  await pass(500);
  await pass(500);
}

function tapsAsked(): unknown[] {
  return server.received('POST /assistant/taps').map(({ body }) => body);
}

describe("A press on a Class's row of the Quest list", () => {
  it("brings the map to the Class and opens its building's card, as a press on the building does, with no notice", async () => {
    const user = await openMain();
    const before = placeOf(ME);

    await pressClassRow(user);

    expect(placeOf(ME)).not.toEqual(before);
    expect(buildingCard().getByRole('header', { name: '302동' })).toBeVisible();
    expect(tapsAsked()).toEqual([expect.objectContaining({ tapped: { kind: 'place', placeId: ENGINEERING_2.id } })]);
    expect(screen.getByLabelText(AI_INPUT)).toHaveProp('placeholder', '302동에 대해 물어보세요');
    expect(screen.queryByText(NOTICE)).toBeNull();
  });

  it('keeps the room in sight: the row that was pressed still says it beside the card', async () => {
    const user = await openMain();

    await pressClassRow(user);

    expect(classRow()).toHaveTextContent(ROOM_PLACE, { exact: false });
  });

  it('opens the card in place of the one that is open', async () => {
    const user = await openMain();
    await pressBuilding(server, STUDENT_HALL, TAP_LOOKUPS.a1);
    server.on('POST /assistant/taps', { status: 200, body: TAP_LOOKUPS.a14 });

    await pressClassRow(user);

    expect(screen.getAllByTestId('map-card')).toHaveLength(1);
    expect(buildingCard().getByRole('header', { name: '302동' })).toBeVisible();
  });

  it('keeps the one card open when the same row is pressed again', async () => {
    const user = await openMain();
    await pressClassRow(user);

    await pressClassRow(user);

    expect(screen.getAllByTestId('map-card')).toHaveLength(1);
    expect(buildingCard().getByRole('header', { name: '302동' })).toBeVisible();
  });
});

describe('A press on the row of a Class whose Place the map cannot open', () => {
  it('says the Class and its place, as before, when the Places hold no Place of that id', async () => {
    server.on('GET /places', { status: 200, body: [STUDENT_HALL] });
    const user = await openMain();

    await user.press(classRow());
    await pass(500);

    expect(screen.queryByTestId('map-card')).toBeNull();
    expect(screen.getByText(NOTICE)).toBeVisible();
    expect(tapsAsked()).toEqual([]);
  });

  it('says the Class, as before, for a Class without a place', async () => {
    server.on('GET /quests', { status: 200, body: [classAt(null)] });
    const user = await openMain();

    await user.press(classRow());
    await pass(500);

    expect(screen.queryByTestId('map-card')).toBeNull();
    expect(within(screen.getByTestId('toast-layer')).getByText(TITLE)).toBeOnTheScreen();
    expect(tapsAsked()).toEqual([]);
  });
});

describe("A press on a Class's row of the Quest list on the whole screen", () => {
  it("comes back to the map with its building's card open", async () => {
    const user = await openMain();
    await user.press(screen.getByRole('button', { name: '퀘스트 전체 화면으로 열기' }));
    await pass(500);

    await user.press(screen.getByRole('button', { name: new RegExp(`^강의 · ${TITLE}`, 'u') }));
    await pass(500);
    await pass(500);

    expect(buildingCard().getByRole('header', { name: '302동' })).toBeVisible();
    expect(screen.queryByText(NOTICE)).toBeNull();
  });
});
