/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerEvents, CAREER, MY_CAREER } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAt } from './support/party';
import { askMainServer, PHONE_NOW } from './support/server';

// P06 ticket 214: the event's own step takes a time of the 파티's own on the event's day, in the time sheet every step
// uses; the line under it says the event's. Against the fake main server.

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

type User = Awaited<ReturnType<typeof openAt>>;

const ATTENDING = MY_CAREER.subQuests.find(({ attending }) => attending);
const STEP_PATH = `PUT /quests/${MY_CAREER.id}/sub-quests/${ATTENDING?.id ?? ''}`;

async function fillRecruiting(user: User): Promise<void> {
  await user.type(screen.getByLabelText('제목'), 'AI 커리어 설명회 같이 가요');
  await user.type(screen.getByLabelText('본문'), '설명회 끝나고 저녁도 같이 먹어요');
  await user.press(screen.getByRole('radio', { name: '진로 게시판' }));
}

function firstRow(): ReturnType<typeof screen.getByTestId> {
  return screen.getAllByTestId('plan-step')[0] ?? screen.getByTestId('plan-steps');
}

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerEvents(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
  server.on('POST /quests', { status: 201, body: MY_CAREER });
  server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
  server.on(STEP_PATH, { status: 200, body: ATTENDING });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('the time of the event’s step', () => {
  it('changes from the row, says the event’s own time, and is sent after attending (가)', async () => {
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    expect(within(firstRow()).getByText('행사 시간 그대로예요')).toBeVisible();

    await user.press(firstRow());
    await user.press(screen.getByRole('button', { name: '19시' }));
    await user.press(screen.getByRole('button', { name: '확인' }));

    expect(within(firstRow()).getByText(/^19:00–21:00 · 301동 대강당$/u)).toBeVisible();
    expect(within(firstRow()).getByText('행사는 18:00–20:00')).toBeVisible();
    await fillRecruiting(user);
    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(server.received(STEP_PATH).map(({ body }) => body)).toEqual([
      { title: ATTENDING?.title, startsAt: '2026-10-06T10:00:00.000Z', endsAt: '2026-10-06T12:00:00.000Z' },
    ]);
  });

  it('sends nothing for the step at the event’s own time', async () => {
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillRecruiting(user);

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(server.received(STEP_PATH)).toEqual([]);
  });

  it('asks for a time while the event gives only its day, and recruits nothing until one is set (다)', async () => {
    const dayAlone = { ...CAREER, startsAt: '2026-10-05T15:00:00.000Z', endsAt: null, timeOfDayKnown: false };
    answerEvents(server, { events: [dayAlone] });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    expect(within(firstRow()).getByText('시간을 정해 주세요')).toBeVisible();
    expect(within(firstRow()).getByText('행사는 10월 6일 · 시각이 적혀 있지 않아요')).toBeVisible();
    await fillRecruiting(user);

    await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
    await pass(500);

    expect(server.received('POST /quests')).toEqual([]);
  });
});
