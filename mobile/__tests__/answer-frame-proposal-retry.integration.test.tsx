/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type { QuestProposal } from '@/api/assistant-types';
import type { Quest } from '@/api/types';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import { CAREER, MY_CAREER } from './support/events';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerParty } from './support/party';
import { SEO_YEON_HOLDER, toast } from './support/room';
import { askMainServer, DINNER, PHONE_NOW } from './support/server';

// The Proposal card's 만들기 pressed again after its attend got no answer: the card lives as long as the main screen,
// so the User may have made or shared a 파티 for the event in between, which the second press must not change.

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

const PROPOSAL: QuestProposal = {
  title: '설명회 같이 가요',
  description: '',
  joinPolicy: 'closed',
  board: null,
  capacity: 3,
  startsAt: '2026-10-06T17:00:00+09:00',
  place: null,
  globalEvent: CAREER,
  invitees: [],
};

const TEN_MINUTES_LATER = new Date(PHONE_NOW.getTime() + 10 * 60_000).toISOString();

let server: FakeServer;
let setParty: ReturnType<typeof answerParty>;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  setParty = answerParty(server);
  server.on(`PATCH /quests/${MY_CAREER.id}`, { status: 200, body: MY_CAREER });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function pressMake(user: Awaited<ReturnType<typeof openMain>>): Promise<void> {
  const card = within(within(screen.getByTestId('answer-card')).getByTestId('proposal-card'));
  await user.press(card.getByRole('button', { name: '파티 모집하기' }));
  await pass(500);
}

// Partitions: a lost attend that made a Quest a Friend joined since, and one that made none while the User made a
// 파티 for the event elsewhere ten minutes later. Expected values: TaeHyun79's review of P06 ticket 161 (#954), the
// toast of the User's own 파티 for the event and nothing changed.
describe.each<[string, Quest, string]>([
  [
    'made a 파티 a Friend joined since',
    { ...MY_CAREER, createdAt: PHONE_NOW.toISOString(), holders: [...MY_CAREER.holders, SEO_YEON_HOLDER] },
    '이 행사에 함께 가는 파티가 이미 있어요',
  ],
  [
    'made nothing, and the User made a 파티 later',
    { ...MY_CAREER, createdAt: TEN_MINUTES_LATER },
    '이 행사에 내 파티가 이미 있어요',
  ],
])('a second 만들기 after an attend that %s', (_, own, words) => {
  it('changes nothing of that 파티', async () => {
    server.on('POST /quests', 'no-answer');
    server.on('POST /assistant/messages', {
      status: 200,
      body: { text: '이렇게 만들까요?', mapButtons: [], cards: [], proposal: PROPOSAL },
    });
    const user = await openMain();
    await user.type(screen.getByLabelText(AI_INPUT), '오늘 설명회 같이 갈 파티');
    await user.press(screen.getByRole('button', { name: '보내기' }));
    await pass(500);
    await pressMake(user);
    setParty({ quests: [DINNER, own] });

    await pressMake(user);

    expect(server.received('POST /quests')).toHaveLength(1);
    expect(server.received(`PATCH /quests/${MY_CAREER.id}`)).toHaveLength(0);
    expect(toast()).toHaveTextContent(words);
  });
});
