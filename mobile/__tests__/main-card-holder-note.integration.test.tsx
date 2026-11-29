/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { HolderNote, MyParty, Position, Quest } from '@/api/types';
import type { FakeServer } from './support/fake-server';
import { pass, screen } from './support/app';
import { sockets } from './support/fake-socket';
import { socketServer } from './support/live';
import { givePhone, ME, ON_CAMPUS, openMain } from './support/main';
import { press } from './support/markers';
import { startFresh } from './support/mocks';
import {
  answerMyParty,
  answerRoom,
  ME_HOLDER,
  MIN_JUN_HOLDER,
  myPicnicParty,
  openRoom,
  PICNIC,
  SEO_YEON_HOLDER,
} from './support/room';
import { askMainServer, DINNER, JI_WOO, LIBRARY_POSITION, ME_ID, PHONE_NOW } from './support/server';

// 한마디 on the card of a person on the map, against the fake main server. The User's Party is the picnic's, with
// 이서연, who is no Friend. 김민준, a Friend, holds the picnic and did not join the Party.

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

const HER_WORDS = '도착! 검은 롱패딩에 흰 모자예요';
const HIS_WORDS = '5분 늦어요. 파란 에코백 들고 갈게요';
const SHARING = '활성 파티 멤버 · 위치 공유 중';
const HER_MARKER = `${SEO_YEON_HOLDER.name} · ${SHARING}`;
// Her card as it is without a 한마디.
const HER_CARD = ['서연', '경영학과 · 친구 아님', SEO_YEON_HOLDER.name, SHARING, '파티 열기'];
const HER_POSITION: Position = { ...LIBRARY_POSITION, userId: SEO_YEON_HOLDER.id, latitude: 37.4607 };

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerRoom(server);
  answerMyParty(server, myPicnicParty(ME_ID, [ME_HOLDER, SEO_YEON_HOLDER]));
  server.on('GET /positions', { status: 200, body: [LIBRARY_POSITION, HER_POSITION] });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function note(text: string, minutesAgo: number): HolderNote {
  return { text, notedAt: new Date(PHONE_NOW.getTime() - minutesAgo * 60_000).toISOString() };
}

// The Quest, whose Holders wrote what is given, by their id.
function noted(quest: Quest, written: Record<string, HolderNote>): Quest {
  const members = quest.holders.map((user) => ({
    user,
    state: 'accepted' as const,
    lateMinutes: null,
    holderNote: written[user.id] ?? null,
  }));
  return { ...quest, members };
}

function answerQuests(...quests: Quest[]): void {
  server.on('GET /quests', { status: 200, body: quests });
}

function card(): ReturnType<typeof within> {
  return within(screen.getByTestId('map-card'));
}

// The 한마디 on the card, as a screen reader reads each with its time.
function notes(): unknown[] {
  return card()
    .queryAllByLabelText(/ · (?:방금|\d+분 전)$/u)
    .map(({ props }): unknown => props.accessibilityLabel);
}

// Every text of the card, in order.
function cardTexts(): unknown[] {
  return card()
    .queryAllByText(/./u)
    .map(({ props }): unknown => props.children);
}

async function questsChanged(): Promise<void> {
  await socketServer((socket) => {
    socket.send('quests-changed');
  });
  await pass(500);
}

// How often the list of Quests and the User's Party were asked.
function asked(): number[] {
  return ['GET /quests', 'GET /parties/mine'].map((request) => server.received(request).length);
}

async function passUntil(secondsIn: number): Promise<void> {
  await pass(PHONE_NOW.getTime() + secondsIn * 1000 - Date.now());
}

describe("a person's card with the 파티 activated", () => {
  it('reads the 한마디 of a member who is no Friend, with its time, between the name and the lines', async () => {
    answerQuests(noted(PICNIC, { [SEO_YEON_HOLDER.id]: note(HER_WORDS, 2) }));
    const user = await openMain();

    await press(user, HER_MARKER);

    expect(notes()).toEqual([`${HER_WORDS} · 2분 전`]);
    expect(cardTexts()).toEqual(HER_CARD.toSpliced(3, 0, HER_WORDS, '2분 전'));
    // Read only.
    expect(card().queryByRole('button', { name: /한마디/u })).toBeNull();
  });

  it('reads that of a Friend who holds its Quest, also one who did not join the Party', async () => {
    answerQuests(noted(PICNIC, { [MIN_JUN_HOLDER.id]: note(HIS_WORDS, 0) }));
    const user = await openMain();

    await press(user, MIN_JUN_HOLDER.name);

    expect(notes()).toEqual([`${HIS_WORDS} · 방금`]);
    expect(cardTexts().slice(2, 6)).toEqual([MIN_JUN_HOLDER.name, HIS_WORDS, '방금', '정확한 위치까지 보여요']);
  });

  it('asks the main server for nothing more', async () => {
    answerQuests(noted(PICNIC, { [SEO_YEON_HOLDER.id]: note(HER_WORDS, 2) }));
    const user = await openMain();
    const before = asked();

    await press(user, HER_MARKER);
    await pass(500);

    expect(notes()).toHaveLength(1);
    expect(asked()).toEqual(before);
  });
});

describe("a person's card without a 한마디", () => {
  const his = { [MIN_JUN_HOLDER.id]: note(HIS_WORDS, 0) };
  const party = myPicnicParty(ME_ID, [ME_HOLDER, SEO_YEON_HOLDER]);

  it.each<[string, MyParty | null, Quest[]]>([
    [
      "who does not hold the activated 파티's Quest, also when another 파티 the two share has one",
      party,
      [noted({ ...PICNIC, holders: [ME_HOLDER, SEO_YEON_HOLDER] }, {}), noted(DINNER, his)],
    ],
    ['while the User is in no Party', null, [noted(PICNIC, his)]],
    ['while the Party is tied to no Quest', { ...party, quest: null }, [noted(PICNIC, his)]],
  ])('is that of a Friend %s', async (_, mine, quests) => {
    answerMyParty(server, mine);
    answerQuests(...quests);
    const user = await openMain();

    await press(user, MIN_JUN_HOLDER.name);

    expect(cardTexts().slice(2, 4)).toEqual([MIN_JUN_HOLDER.name, '정확한 위치까지 보여요']);
  });

  it.each<[string, Quest]>([
    ['who left none', noted(PICNIC, { [MIN_JUN_HOLDER.id]: note(HIS_WORDS, 0) })],
    [
      'from a main server that sends none',
      { ...PICNIC, members: PICNIC.holders.map((user) => ({ user, state: 'accepted', lateMinutes: null })) },
    ],
  ])('is that of a member %s, and opens as before', async (_, quest) => {
    answerQuests(quest);
    const user = await openMain();

    await press(user, HER_MARKER);

    expect(cardTexts()).toEqual(HER_CARD);
  });
});

describe('an open card', () => {
  it('shows a changed 한마디 and takes a cleared one off as the signal comes', async () => {
    answerQuests(noted(PICNIC, { [SEO_YEON_HOLDER.id]: note('5분 늦어요', 2) }));
    const user = await openMain();
    await socketServer((socket) => {
      socket.accept();
    });
    await press(user, HER_MARKER);
    expect(notes()).toEqual(['5분 늦어요 · 2분 전']);

    answerQuests(noted(PICNIC, { [SEO_YEON_HOLDER.id]: note(HER_WORDS, 0) }));
    await questsChanged();
    expect(notes()).toEqual([`${HER_WORDS} · 방금`]);

    answerQuests(noted(PICNIC, {}));
    await questsChanged();
    expect(cardTexts()).toEqual(HER_CARD);
  });

  it('shows a new one, which reads "방금" and then "1분 전" once it is left open', async () => {
    // Written 7 seconds in, it is a minute old at 67. The other clocks of the map and the card, whose ticks may draw the
    // card again, look at about 62 and 77, and that of a 한마디 shown at 12 looks at 72.
    const user = await openMain();
    await socketServer((socket) => {
      socket.accept();
    });
    await press(user, HER_MARKER);
    await passUntil(12);
    answerQuests(noted(PICNIC, { [SEO_YEON_HOLDER.id]: note(HER_WORDS, -7 / 60) }));
    await questsChanged();
    expect(notes()).toEqual([`${HER_WORDS} · 방금`]);

    await passUntil(66);
    expect(notes()).toEqual([`${HER_WORDS} · 방금`]);
    await passUntil(74);

    expect(notes()).toEqual([`${HER_WORDS} · 1분 전`]);
  });
});

describe("a person's card opened elsewhere", () => {
  it("reads it from the member's row in the room", async () => {
    answerQuests(noted(PICNIC, { [SEO_YEON_HOLDER.id]: note(HER_WORDS, 2) }));
    const user = await openRoom();

    await user.press(screen.getByRole('button', { name: /^이서연 · 위치 공유 중/u }));
    await pass(500);

    expect(notes()).toEqual([`${HER_WORDS} · 2분 전`]);
  });

  it('reads it from the list of Friends, of a Friend with no position, and not on "어디까지 보이나"', async () => {
    const holders = [...PICNIC.holders, { id: JI_WOO.id, name: JI_WOO.name, department: JI_WOO.department }];
    answerQuests(noted({ ...PICNIC, holders }, { [JI_WOO.id]: note(HIS_WORDS, 2) }));
    const user = await openMain();

    await press(user, `${JI_WOO.name} 지도에서 보기`);
    expect(notes()).toEqual([`${HIS_WORDS} · 2분 전`]);

    await press(user, '어디까지 보이나');
    expect(card().getByRole('header', { name: /^서지우/u })).toBeVisible();
    expect(notes()).toEqual([]);
  });
});

describe('"지금 친구에게 보이는 나"', () => {
  it('has none', async () => {
    answerQuests(noted(PICNIC, { [ME_ID]: note(HIS_WORDS, 2) }));
    const user = await openMain();

    await press(user, ME);

    expect(card().getByRole('header', { name: '지금 친구에게 보이는 나' })).toBeVisible();
    expect(notes()).toEqual([]);
    expect(card().queryByText(HIS_WORDS)).toBeNull();
  });
});
