/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerEvents, CAREER, MY_CAREER } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAt } from './support/party';
import { pressTimes } from './support/party-form';
import { askMainServer, PHONE_NOW } from './support/server';

// The user's phone, 2026-12-02 (P06 tickets 180 and 190): a new Quest with 관련 행사, 비공개, 인원 1 and nobody invited
// is a Quest taken alone like one without an event ("혼자도 아직 파티 만들기야"): its button says 퀘스트 만들기, and
// attending the event asks for a Quest taken alone (`takenAlone`), which no 파티 is.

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
  answerEvents(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('a new Quest with an event, 비공개, 인원 1 and nobody invited', () => {
  it('says 퀘스트 만들기 and attends the event as a Quest taken alone', async () => {
    const alone = { ...MY_CAREER, title: '설명회', capacity: 1, joinPolicy: 'closed' as const, takenAlone: true };
    server.on('POST /quests', { status: 201, body: alone });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: alone });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await user.type(screen.getByLabelText('제목'), '설명회');
    await user.press(screen.getByRole('radio', { name: '비공개' }));
    await pressTimes(user, '인원 줄이기', 3);
    expect(screen.getByText('1명')).toBeVisible();

    await user.press(screen.getByRole('button', { name: '퀘스트 만들기' }));
    await pass(500);

    expect(server.received('POST /quests').map(({ body }) => body)).toEqual([
      { globalEventId: CAREER.id, title: '설명회', takenAlone: true },
    ]);
  });
});
