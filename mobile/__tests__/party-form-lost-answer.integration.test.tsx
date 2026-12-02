/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer, Reply } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { answerEvents, CAREER, MY_CAREER } from './support/events';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerParty, MY_HIKE, openAt } from './support/party';
import { fillPublic } from './support/party-form';
import { toast } from './support/room';
import { askMainServer, DINNER, PHONE_NOW } from './support/server';

// 파티 모집하기 pressed again after the main server made the 파티 but its answer was lost (P06 ticket 161): the second
// press finishes that same 파티 instead of making another or opening it over what was typed.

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

// The first answer is lost after the main server made the 파티; every later one comes back.
function lostOnce(made: Reply): () => Reply {
  let first = true;
  return () => {
    const reply = first ? ('no-answer' as const) : made;
    first = false;
    return reply;
  };
}

async function pressTwice(user: Awaited<ReturnType<typeof openAt>>): Promise<void> {
  await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
  await pass(500);
  expect(toast()).toHaveTextContent(/./u);
  await user.press(screen.getByRole('button', { name: '파티 모집하기' }));
  await pass(500);
}

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerParty(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('a second press after a lost answer', () => {
  it('sends the same Idempotency-Key, so the main server gives back the 파티 it made', async () => {
    server.on('POST /quests/own', lostOnce({ status: 201, body: MY_HIKE }));
    const user = await openAt('/party-form');
    await fillPublic(user);

    await pressTwice(user);

    const sent = server.received('POST /quests/own');
    expect(sent).toHaveLength(2);
    expect(sent[1]?.idempotencyKey).toBe(sent[0]?.idempotencyKey);
    expect(toast()).toHaveTextContent('파티를 모집했어요');
  });

  it('attends the event again and fills in the 파티 attending made, not opening it over the form', async () => {
    answerEvents(server, { quests: [DINNER] });
    const attend = lostOnce({ status: 201, body: MY_CAREER });
    server.on('POST /quests', () => {
      // The lost attend made the Quest, which the User's Quests list from then on.
      server.on('GET /quests', { status: 200, body: [DINNER, { ...MY_CAREER, createdAt: PHONE_NOW.toISOString() }] });
      return attend();
    });
    server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
    const user = await openAt(`/party-form?eventId=${CAREER.id}`);
    await fillPublic(user);

    await pressTwice(user);

    expect(server.received('POST /quests')).toHaveLength(2);
    expect(server.received(`PATCH /quests/${MY_CAREER.id}`)).toHaveLength(1);
    expect(toast()).toHaveTextContent('파티를 모집했어요');
    expect(screen.getByRole('tab', { name: /^내 파티/u })).toBeSelected();
  });
});
