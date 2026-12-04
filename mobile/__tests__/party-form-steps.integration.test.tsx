/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { answerEvents, CAREER, MY_CAREER } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerParty, MY_HIKE, openAt } from './support/party';
import { fillPublic } from './support/party-form';
import { answer, toast } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// 퀘스트 만들기 takes more 일정 after its first, the form's own time and place (P06 ticket 180): the room's numbered
// rows, "+ 일정 추가" and its sheet, sent with the 파티 in one press.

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

const FIRST_HINT = '시간과 장소를 정해 주세요';

let server: FakeServer;

type User = Awaited<ReturnType<typeof openAt>>;

async function addStep(user: User, title: string): Promise<void> {
  await user.press(screen.getByRole('button', { name: '일정 추가' }));
  await user.type(screen.getByLabelText('내용'), title);
  await answer(user, '추가');
}

// The 일정 rows, each with its name, in order: the first's hint while its time and place are unset, then the added.
function expectRows(names: readonly string[]): void {
  const rows = screen.queryAllByTestId('plan-step');
  expect(rows).toHaveLength(names.length);
  names.forEach((name, at) => {
    expect(within(rows[at] ?? screen.getByTestId('form-steps')).getByText(name)).toBeVisible();
  });
}

function expectSent(titles: readonly string[]): void {
  const [made] = server.received('POST /quests/own');
  expect(made?.body).toMatchObject({ subQuests: titles.map((title) => ({ title })) });
}

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerParty(server);
  answerEvents(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('일정 at 파티 만들기', () => {
  it('numbers the 일정 after the time and place, and posts them with the 파티 in their order', async () => {
    server.on('POST /quests/own', { status: 201, body: MY_HIKE });
    const user = await openAt('/party-form');
    await fillPublic(user);
    // The first 일정 is the form's own time and place, under the section's title.
    expect(screen.getByText('일정')).toBeVisible();
    expectRows([FIRST_HINT]);

    await addStep(user, '카페에서 쉬기');
    await addStep(user, '저녁 먹기');
    expectRows([FIRST_HINT, '카페에서 쉬기', '저녁 먹기']);
    expect(screen.getByRole('button', { name: /^2 카페에서 쉬기/u })).toBeVisible();
    expect(screen.getByRole('button', { name: /^3 저녁 먹기/u })).toBeVisible();
    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(server.received('POST /quests/own')).toHaveLength(1);
    expectSent(['보드게임 카페 가실 분', '카페에서 쉬기', '저녁 먹기']);
    expect(server.received(`POST /quests/${MY_HIKE.id}/sub-quests`)).toEqual([]);
  });

  it('takes an 일정 out before posting, with the sheet’s 일정 삭제', async () => {
    server.on('POST /quests/own', { status: 201, body: MY_HIKE });
    const user = await openAt('/party-form');
    await fillPublic(user);
    await addStep(user, '카페에서 쉬기');
    await addStep(user, '저녁 먹기');

    await user.press(screen.getByRole('button', { name: /^2 카페에서 쉬기/u }));
    await user.press(screen.getByRole('button', { name: '일정 삭제' }));
    expectRows([FIRST_HINT, '저녁 먹기']);
    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expectSent(['보드게임 카페 가실 분', '저녁 먹기']);
  });
});

describe('일정 at 파티 만들기, a refusal', () => {
  it('keeps the form and its 일정 when posting is refused, and makes nothing', async () => {
    server.on('POST /quests/own', refusal(500, 'INTERNAL'));
    const user = await openAt('/party-form');
    await fillPublic(user);
    await addStep(user, '카페에서 쉬기');

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(toast()).toHaveTextContent('저장하지 못했어요. 다시 시도해 주세요');
    expect(shownAddress()).toBe('/party-form');
    expectRows([FIRST_HINT, '카페에서 쉬기']);
  });
});

describe('일정 at 파티 만들기, a slow save', () => {
  it('keeps an 일정 added while an earlier one waited for its place to be named', async () => {
    // The Places that name the typed words come back late.
    server.on('GET /places', { status: 200, body: [], afterMs: 5000 });
    const user = await openAt('/party-form');
    await fillPublic(user);
    await user.press(screen.getByRole('button', { name: '일정 추가' }));
    await user.type(screen.getByLabelText('내용'), '카페에서 쉬기');
    await user.press(within(screen.getByTestId('step-sheet')).getByRole('button', { name: /^어디서 /u }));
    await user.type(screen.getByLabelText('장소 검색'), '녹두 카페');
    await user.press(screen.getByRole('button', { name: '‘녹두 카페’ 이름만 쓰기' }));
    await user.press(screen.getByRole('button', { name: '이 장소로 정하기' }));
    await user.press(screen.getByRole('button', { name: '추가' }));
    await user.press(screen.getByRole('button', { name: '취소' }));

    await addStep(user, '저녁 먹기');
    await pass(6000);

    expect(screen.getAllByTestId('plan-step')).toHaveLength(3);
    expect(screen.getByText('카페에서 쉬기')).toBeVisible();
    expect(screen.getByText('저녁 먹기')).toBeVisible();
  });
});

describe('일정 at 파티 만들기 for an event', () => {
  it('adds them after attending, in their order', async () => {
    server.on('POST /quests', { status: 201, body: MY_CAREER });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    server.on(`POST /quests/${MY_CAREER.id}/sub-quests`, { status: 201, body: MY_CAREER.subQuests[0] });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillPublic(user);
    await addStep(user, '카페에서 쉬기');
    await addStep(user, '저녁 먹기');

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    const added = server.received(`POST /quests/${MY_CAREER.id}/sub-quests`);
    expect(added.map(({ body }) => body)).toMatchObject([{ title: '카페에서 쉬기' }, { title: '저녁 먹기' }]);
    expect(new Set(added.map(({ idempotencyKey }) => idempotencyKey)).size).toBe(2);
  });

  it('opens the made 파티’s room and says so when an 일정 is not added', async () => {
    server.on('POST /quests', { status: 201, body: MY_CAREER });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    server.on(`GET /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    server.on(`GET /quests/${MY_CAREER.id}/invitations`, { status: 200, body: [] });
    server.on(`POST /quests/${MY_CAREER.id}/sub-quests`, refusal(500, 'INTERNAL'));
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillPublic(user);
    await addStep(user, '카페에서 쉬기');

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(shownAddress()).toBe(`/room/${MY_CAREER.id}`);
    expect(toast()).toHaveTextContent('일부 일정을 저장하지 못했어요');
  });
});

describe('일정 at 파티 만들기 for an event, the PATCH', () => {
  // Production, 2026-12-04: the PATCH after attending carried `subQuests`, which the main server refuses, so the 파티
  // stayed 비공개 with no board, no description and only the event's step.
  it('saves the 파티’s fields with no steps in the PATCH, then adds the 일정, and posts it', async () => {
    server.on('POST /quests', { status: 201, body: MY_CAREER });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    server.on(`POST /quests/${MY_CAREER.id}/sub-quests`, { status: 201, body: MY_CAREER.subQuests[0] });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillPublic(user);
    await addStep(user, '카페에서 쉬기');

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    const [changed] = server.received(`PATCH /quests/${MY_CAREER.id}`);
    expect(changed?.body).toMatchObject({ description: '룰 몰라도 알려드려요', board: 'hobby' });
    expect(changed?.body).not.toHaveProperty('subQuests');
    expect(changed?.body).not.toHaveProperty('subQuest');
    const added = server.received(`POST /quests/${MY_CAREER.id}/sub-quests`);
    expect(added.map(({ body }) => body)).toMatchObject([{ title: '카페에서 쉬기' }]);
    expect(toast()).toHaveTextContent('파티를 올렸어요');
  });
});

describe('일정 at 파티 만들기 for an event far ahead', () => {
  // The review of PR 987: an event 21 days or more ahead put every 일정 on the 21st day while 날짜 showed the
  // event's. The 일정 keeps the event's day, however far on.
  it('keeps an 일정 on the day of an event 30 days ahead', async () => {
    const later = { ...CAREER, startsAt: '2026-11-05T09:00:00.000Z', endsAt: '2026-11-05T11:00:00.000Z' };
    answerEvents(server, { events: [later] });
    server.on('POST /quests', { status: 201, body: MY_CAREER });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    server.on(`POST /quests/${MY_CAREER.id}/sub-quests`, { status: 201, body: MY_CAREER.subQuests[0] });
    const user = await openAt(`/party-form?eventId=${later.id}`);
    await fillPublic(user);
    await user.press(screen.getByRole('button', { name: '일정 추가' }));
    await user.type(screen.getByLabelText('내용'), '카페에서 쉬기');
    await user.press(screen.getByRole('button', { name: '언제 시간 선택' }));
    await user.press(screen.getByRole('button', { name: '20시' }));
    await answer(user, '확인');
    await answer(user, '추가');

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    const [added] = server.received(`POST /quests/${MY_CAREER.id}/sub-quests`);
    expect(JSON.stringify(added?.body)).toMatch(/"startsAt":"2026-11-05T/u);
  });
});
