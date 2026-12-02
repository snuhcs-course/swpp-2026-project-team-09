/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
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
import { answerEvents, CAREER, MAJOR, MY_CAREER, pickEvent } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { MY_HIKE, openAt } from './support/party';
import { MIN_JUN_HOLDER, toast } from './support/room';
import { askMainServer, DINNER, PHONE_NOW } from './support/server';

// 관련 행사 고르기 with an event the User already holds a 파티 for (P06 ticket 133): its row says so, and its sheet leads to that
// 파티, as the 행사 tab's "+ 파티 모집" does, and sending never changes that 파티.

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

const ALONE = { ...MY_CAREER, capacity: 4 };
const SHARED = { ...MY_CAREER, holders: [...MY_CAREER.holders, MIN_JUN_HOLDER], capacity: 4 };
const LED_BY_MIN_JUN = { ...SHARED, leader: MIN_JUN_HOLDER };

type User = Awaited<ReturnType<typeof openAt>>;

function answerQuest(quest: typeof MY_CAREER): void {
  server.on(`GET /quests/${quest.id}`, { status: 200, body: quest });
  server.on(`GET /quests/${quest.id}/invitations`, { status: 200, body: [] });
}

async function openPicker(): Promise<User> {
  const user = await openAt('/party-form');
  await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));
  return user;
}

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

describe('the picker’s row of an event with the User’s own 파티', () => {
  it('shows the 파티 with its fill and 열기, and leaves the other rows as they were', async () => {
    answerEvents(server, { quests: [DINNER, ALONE] });
    await openPicker();

    expect(screen.getByRole('button', { name: `행사 · ${CAREER.title} · 내 파티 1/4명 · 열기` })).toBeVisible();
    expect(screen.getByText('내 파티')).toBeVisible();
    expect(screen.getByText('1/4명')).toBeVisible();
    expect(screen.getByRole('button', { name: `행사 · ${MAJOR.title}` })).toBeVisible();
  });

  it('says 참여 중 for a 파티 another leads', async () => {
    answerEvents(server, { quests: [DINNER, LED_BY_MIN_JUN] });
    await openPicker();

    expect(screen.getByRole('button', { name: `행사 · ${CAREER.title} · 참여 중 2/4명 · 열기` })).toBeVisible();
  });

  it('keeps the mark under a search', async () => {
    answerEvents(server, { quests: [DINNER, ALONE] });
    const user = await openPicker();

    await user.type(screen.getByLabelText('행사 검색'), '커리어');

    expect(screen.getByRole('button', { name: /^행사 · AI 커리어 설명회 · 내 파티 1\/4명 · 열기$/u })).toBeVisible();
    expect(screen.queryByRole('button', { name: `행사 · ${MAJOR.title}` })).toBeNull();
  });

  it('is an ordinary row for a Quest taken alone ("여기로"), which the form turns into a 파티', async () => {
    answerEvents(server, { quests: [DINNER, { ...MY_CAREER, takenAlone: true }] });
    await openPicker();

    expect(screen.getByRole('button', { name: `행사 · ${CAREER.title}` })).toBeVisible();
    expect(screen.queryByText('내 파티')).toBeNull();
  });
});

// The sheet of the event with the User's own 파티: its title, and no 이 행사 선택.
async function openOwnSheet(user: User): Promise<void> {
  await user.press(screen.getByRole('button', { name: /^행사 · AI 커리어 설명회 · /u }));
  await pass(500);
  expect(screen.getByTestId('event-detail')).toBeVisible();
  expect(within(screen.getByTestId('event-detail')).getByRole('header', { name: CAREER.title })).toBeVisible();
  expect(screen.queryByRole('button', { name: '이 행사 선택' })).toBeNull();
}

// Back from the 파티 to the sheet, then from the sheet to the picker, which chose nothing.
async function backToPicker(pressBack: () => Promise<boolean>, words: string): Promise<void> {
  await act(() => {
    router.back();
  });
  await pass(500);
  expect(screen.getByRole('button', { name: words })).toBeVisible();
  await pressBack();
  await pass(500);
  expect(screen.queryByTestId('event-detail')).toBeNull();
  expect(screen.getByRole('header', { name: '관련 행사 고르기' })).toBeVisible();
  expect(screen.getByRole('button', { name: /^행사 · AI 커리어 설명회 · /u })).not.toBeSelected();
}

// P06 ticket 180: the row opens the event's sheet as every row does; the sheet's button opens the 파티, over the
// sheet, which back comes back to.
describe('a press on the row of an event with the User’s own 파티', () => {
  it('opens the sheet, whose 내 파티 열기 opens the edit form of a 파티 held alone; back returns to the sheet', async () => {
    const pressBack = holdBackButton();
    answerEvents(server, { quests: [DINNER, ALONE] });
    answerQuest(ALONE);
    const user = await openPicker();

    await openOwnSheet(user);
    await user.press(screen.getByRole('button', { name: '내 파티 열기' }));
    await pass(500);

    expect(shownAddress()).toBe(`/party-form?questId=${ALONE.id}`);
    await backToPicker(pressBack, '내 파티 열기');
  });

  it('opens the room of a 파티 held with others from 내 파티 열기, with the 행사 tab’s toast', async () => {
    const pressBack = holdBackButton();
    answerEvents(server, { quests: [DINNER, SHARED] });
    answerQuest(SHARED);
    const user = await openPicker();

    await openOwnSheet(user);
    await user.press(screen.getByRole('button', { name: '내 파티 열기' }));
    await pass(500);

    expect(shownAddress()).toBe(`/room/${SHARED.id}`);
    expect(toast()).toHaveTextContent('이 행사에 함께 가는 파티가 이미 있어요');
    await backToPicker(pressBack, '내 파티 열기');
  });

  it('says 참여 중 열기 on the sheet of a 파티 another leads, which opens its room', async () => {
    answerEvents(server, { quests: [DINNER, LED_BY_MIN_JUN] });
    answerQuest(LED_BY_MIN_JUN);
    const user = await openPicker();

    await openOwnSheet(user);
    expect(screen.queryByRole('button', { name: '내 파티 열기' })).toBeNull();
    await user.press(screen.getByRole('button', { name: '참여 중 열기' }));
    await pass(500);

    expect(shownAddress()).toBe(`/room/${LED_BY_MIN_JUN.id}`);
  });
});

// The form sends for the event while the User turns out to hold `held` for it.
async function sendFor(held: typeof MY_CAREER): Promise<void> {
  answerEvents(server, { quests: [DINNER] });
  server.on('POST /quests', { status: 201, body: held });
  server.on(`PATCH /quests/${held.id}`, { status: 200, body: held });
  answerQuest(held);
  const user = await openAt(`/party-form?eventId=${CAREER.id}`);
  await user.type(screen.getByLabelText('제목'), '설명회 같이 가요');
  await user.type(screen.getByLabelText('본문'), '끝나고 저녁도 먹어요');
  await user.press(screen.getByRole('radio', { name: '진로 게시판' }));
  // Made meanwhile on another device: the list the form opened with did not have it.
  server.on('GET /quests', { status: 200, body: [DINNER, held] });

  await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
  await pass(500);
}

describe('sending for an event the User turns out to hold a 파티 for', () => {
  it('changes no Quest and opens the room of one held with others, with the toast', async () => {
    await sendFor(SHARED);

    expect(server.received('POST /quests')).toEqual([]);
    expect(server.received(`PATCH /quests/${SHARED.id}`)).toEqual([]);
    expect(server.received(`POST /quests/${SHARED.id}/sub-quests`)).toEqual([]);
    expect(shownAddress()).toBe(`/room/${SHARED.id}`);
    expect(toast()).toHaveTextContent('이 행사에 함께 가는 파티가 이미 있어요');
  });

  it('changes no Quest and opens the edit form of one held alone, with the toast', async () => {
    await sendFor(ALONE);

    expect(server.received('POST /quests')).toEqual([]);
    expect(server.received(`PATCH /quests/${ALONE.id}`)).toEqual([]);
    expect(shownAddress()).toBe(`/party-form?questId=${ALONE.id}`);
    expect(toast()).toHaveTextContent('이 행사에 내 파티가 이미 있어요');
  });
});

describe('the edit form’s picker', () => {
  it('lets a 파티 without an event take one the User holds another 파티 for', async () => {
    answerEvents(server, { quests: [DINNER, ALONE, MY_HIKE] });
    server.on(`GET /quests/${MY_HIKE.id}`, { status: 200, body: MY_HIKE });
    const user = await openAt(`/party-form?questId=${MY_HIKE.id}`);
    await user.press(screen.getByRole('button', { name: '관련 행사 고르기' }));

    expect(screen.queryByText('내 파티')).toBeNull();
    await pickEvent(user, CAREER);

    expect(shownAddress()).toBe(`/party-form?questId=${MY_HIKE.id}`);
    // An edit shows the event's row and day; its 일정 is the room's (P06 ticket 180).
    expect(screen.getByRole('button', { name: `관련 행사 ${CAREER.title}` })).toBeVisible();
    expect(screen.getByLabelText(/^날짜 오늘 · 10월 6일/u)).toBeVisible();
  });
});
