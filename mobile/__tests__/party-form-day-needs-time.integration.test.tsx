/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { MY_HIKE, openAt } from './support/party';
import { answerForm, submit } from './support/party-form';
import { answer } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// The review of PR 987 and the owner's answer of 2026-12-02 ("그건 허용하지 않아야 하지 않을까"): a Quest has no day
// without a time, as the main server keeps none. A new Quest's 날짜 without a time asks for the time and sends nothing;
// an edited Quest with no timed step chooses 날짜 as a new one does (P06 ticket 199); an edit that changes nothing
// says nothing.
// Partitions: a new Quest, 날짜 without a time; an edit of an untimed Quest; an edit with no change.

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
  answerForm(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('a new Quest with 날짜 and no time', () => {
  it('marks the first row 시간을 정해 주세요 and sends nothing', async () => {
    const user = await openAt('/party-form');
    await user.type(screen.getByLabelText('제목'), '산책');
    await user.press(screen.getByRole('radio', { name: '비공개' }));
    await user.press(screen.getByRole('button', { name: '날짜 고르기' }));
    await user.press(screen.getByRole('button', { name: '10월 7일 (수)' }));
    await user.press(screen.getByRole('button', { name: '확인' }));

    await user.press(submit('파티 모집하기'));
    await pass(500);

    expect(screen.getByText('시간을 정해 주세요')).toBeVisible();
    expect(server.received('POST /quests/own')).toEqual([]);
  });
});

// P06 ticket 199: an edit is the same form as a new Quest, so 날짜 is chosen as there, and asks for an 일정's time.
describe('an edit of a Quest with no timed step', () => {
  it('chooses 날짜 as a new Quest does, which then asks for a time and sends nothing without one', async () => {
    const untimed = {
      ...MY_HIKE,
      subQuests: MY_HIKE.subQuests.map((step) => ({ ...step, startsAt: null, endsAt: null })),
    };
    server.on(`GET /quests/${untimed.id}`, { status: 200, body: untimed });
    const user = await openAt(`/party-form?questId=${untimed.id}`);

    await user.press(screen.getByRole('button', { name: '날짜 고르기' }));
    await user.press(screen.getByRole('button', { name: '10월 7일 (수)' }));
    await user.press(screen.getByRole('button', { name: '확인' }));
    await answer(user, '수정 완료');
    await pass(500);

    expect(screen.getByText('시간을 정해 주세요')).toBeVisible();
    expect(server.received(`PATCH /quests/${untimed.id}`)).toEqual([]);
  });
});

describe('an edit that sends nothing', () => {
  it('says nothing: 날짜 chosen again on the day the Quest is on', async () => {
    server.on(`GET /quests/${MY_HIKE.id}`, { status: 200, body: MY_HIKE });
    const user = await openAt(`/party-form?questId=${MY_HIKE.id}`);
    await user.press(screen.getByRole('button', { name: /^날짜 /u }));
    await user.press(screen.getByRole('button', { name: '10월 6일 (화)' }));
    await user.press(screen.getByRole('button', { name: '확인' }));

    await answer(user, '수정 완료');
    await pass(500);

    expect(server.received(`PATCH /quests/${MY_HIKE.id}`)).toEqual([]);
    expect(screen.queryByText('퀘스트를 수정했어요')).toBeNull();
  });
});

// The review of PR 987 (TaeHyun79): a Quest with no event, a 12:00–13:00 step and an untimed 2차, edited at 14:00. The
// timed step is past, so the edit form reads no time but a day; the rule for a new Quest must not hold the edit, whose
// form has no 일정 to set a time in.
describe('an edit of a Quest whose only timed step has passed, with an untimed one after it', () => {
  it('is saved', async () => {
    jest.setSystemTime(new Date('2026-10-06T05:00:00.000Z'));
    const [step] = MY_HIKE.subQuests;
    if (step === undefined) {
      throw new Error('MY_HIKE has no step');
    }
    const lunch = { ...step, id: 'lunch', startsAt: '2026-10-06T03:00:00.000Z', endsAt: '2026-10-06T04:00:00.000Z' };
    const second = { ...step, id: 'second', title: '2차', startsAt: null, endsAt: null };
    const quest = { ...MY_HIKE, globalEvent: null, subQuests: [lunch, second] };
    server.on(`GET /quests/${quest.id}`, { status: 200, body: quest });
    server.on(`PATCH /quests/${quest.id}`, { status: 200, body: quest });
    const user = await openAt(`/party-form?questId=${quest.id}`);
    await user.clear(screen.getByLabelText('제목'));
    await user.type(screen.getByLabelText('제목'), '점심 먹고 2차');

    await answer(user, '수정 완료');
    await pass(500);

    expect(server.received(`PATCH /quests/${quest.id}`).map(({ body }) => body)).toEqual([{ title: '점심 먹고 2차' }]);
  });
});
