/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { ANSWER_CAPABILITIES, type AssistantReply } from '@/api/assistant-types';
import type { LeaveQuestOffer } from '@/api/leave-quest-types';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import { askOnMap, row } from './support/answer-map';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { hideKeyboard, KEYBOARD, showKeyboard } from './support/keyboard';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, ME_ID, PHONE_NOW } from './support/server';
import { color } from '@/design-system';

// P04 ticket 24: "저녁 약속 취소해 줘" answers with one row in the sheet, the Quest's title and start with 취소하기 or 나가기,
// which sends DELETE /quests/{questId} as the room's 나가기 does. Taken, the sheet says so and the
// button goes; refused, the line says so and the button stays. Expected values: the main server's offer of PR 447
// and the words of the ticket. The phone's clock is Tuesday 2026-10-06 13:00 in Korea.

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

const QUESTION = '오늘 18:00 저녁 약속을 취소할까요?';
const DINNER: LeaveQuestOffer = {
  kind: 'leave-quest',
  label: '취소하기',
  title: '저녁 약속',
  startsAt: '2026-10-06T18:00:00+09:00',
  questId: 'q-dinner',
};

function replyWith(offer: LeaveQuestOffer, text = QUESTION): AssistantReply {
  return { text, mapButtons: [], cards: [], proposal: null, answer: null, lookup: null, offers: [offer] };
}

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

// The question and how the press went stand in the sheet (P04 ticket 61).
function dock(): ReturnType<typeof within> {
  return within(screen.getByTestId('answer-card'));
}

it('says quest-cancel to the main server', () => {
  expect(ANSWER_CAPABILITIES).toContain('quest-cancel');
});

// Partitions: the keyboard up on the question (the rule of 2026-11-22: the ways to answer stay above the keyboard).
describe('a Quest asked to be cancelled, while the User types', () => {
  it('keeps the Quest it cancels above the keyboard, and its button gives way as every main does', async () => {
    await askOnMap(server, replyWith(DINNER));

    await showKeyboard(KEYBOARD);

    expect(screen.getByTestId('typing-words')).toHaveTextContent(QUESTION, { exact: true });
    expect(within(screen.getByTestId('leave-quest')).getByText('저녁 약속')).toBeVisible();
    expect(screen.queryByTestId('ai-input-beside')).toBeNull();

    await hideKeyboard();

    expect(row().getByRole('button', { name: '취소하기, 저녁 약속 · 오늘 18:00' })).toBeEnabled();
  });
});

// Partitions: 취소하기 and 나가기; today and tomorrow.
describe('a Quest asked to be cancelled', () => {
  it('stands in the row over the input, in red, with the Quest it cancels as a line under the question', async () => {
    await askOnMap(server, replyWith(DINNER));

    expect(dock().getByText(QUESTION)).toBeVisible();
    // The one row over the input (P05 ticket 116): its main at the right, outlined in the danger colour.
    const button = row().getByRole('button', { name: '취소하기, 저녁 약속 · 오늘 18:00' });
    expect(button).toBeEnabled();
    expect(within(button).getByText('취소하기')).toHaveStyle({ color: color.danger });
    const line = dock().getByTestId('leave-quest');
    expect(within(line).getByText('저녁 약속')).toBeVisible();
    expect(within(line).getByText(' · 오늘 18:00')).toBeVisible();
    expect(within(line).queryByRole('button')).toBeNull();
  });

  it('says 나가기 and the day of a Quest tomorrow that others hold', async () => {
    const lunch: LeaveQuestOffer = {
      ...DINNER,
      label: '나가기',
      title: '민수와 점심',
      startsAt: '2026-10-07T12:30:00+09:00',
    };
    await askOnMap(server, replyWith(lunch, '민수와의 점심에서 나갈까요?'));

    expect(screen.getByRole('button', { name: '나가기, 민수와 점심 · 내일 12:30' })).toBeEnabled();
  });
});

// Partitions: the press taken, already gone (404), and refused.
describe('its button pressed', () => {
  it('cancels it with DELETE, says so in the line, and the button goes', async () => {
    server.on('DELETE /quests/q-dinner', { status: 204 });
    const user = await askOnMap(server, replyWith(DINNER));

    await user.press(screen.getByRole('button', { name: /^취소하기/u }));
    await pass(500);

    expect(server.received('DELETE /quests/q-dinner')).toHaveLength(1);
    expect(dock().getByText('‘저녁 약속’을 취소했어요')).toBeVisible();
    expect(screen.queryByTestId('leave-quest')).toBeNull();
  });

  it('takes a Quest already gone as cancelled', async () => {
    server.on('DELETE /quests/q-dinner', refusal(404, 'QUEST_NOT_FOUND'));
    const user = await askOnMap(server, replyWith(DINNER));

    await user.press(screen.getByRole('button', { name: /^취소하기/u }));
    await pass(500);

    expect(dock().getByText('‘저녁 약속’을 취소했어요')).toBeVisible();
    expect(screen.queryByTestId('leave-quest')).toBeNull();
  });

  it('says it failed and keeps the button when the main server refuses', async () => {
    server.on('DELETE /quests/q-dinner', { status: 500, body: {} });
    const user = await askOnMap(server, replyWith(DINNER));

    await user.press(screen.getByRole('button', { name: /^취소하기/u }));
    await pass(500);

    expect(dock().getByText('취소하지 못했어요. 다시 눌러 주세요')).toBeVisible();
    // In red, as every failure line is (P01 ticket 19).
    expect(dock().getByText('취소하지 못했어요. 다시 눌러 주세요')).toHaveStyle({ color: color.danger });
    expect(screen.getByRole('button', { name: /^취소하기/u })).toBeEnabled();
  });
});

function partyOf(leads: boolean): object {
  return {
    id: 'party-dinner',
    title: '저녁 약속',
    capacity: 4,
    joinPolicy: 'closed',
    quest: { id: DINNER.questId, title: DINNER.title, globalEvent: null },
    sharing: true,
    members: [
      { id: ME_ID, name: '홍길동', department: '컴퓨터공학부', leader: leads, visible: true },
      { id: 'friend-1', name: '민수', department: '경영학과', leader: !leads, visible: true },
    ],
  };
}

// From PR 454's review: as the room does, the User first gets out of the Quest's live 파티, so that sharing stops.
// Partitions: the Leader cancelling, a member leaving.
describe("the Quest's live 파티", () => {
  // P06 ticket 202: never ended for everyone by the app; the main server closes it with the Quest.
  it('is left before the DELETE when its Leader cancels the Quest', async () => {
    server.on('GET /parties/mine', { status: 200, body: partyOf(true) });
    server.on('POST /parties/mine/leave', { status: 204 });
    server.on('DELETE /quests/q-dinner', { status: 204 });
    const user = await askOnMap(server, replyWith(DINNER));

    await user.press(screen.getByRole('button', { name: /^취소하기/u }));
    await pass(500);

    expect(server.received('POST /parties/mine/leave')).toHaveLength(1);
    expect(server.received('POST /parties/mine/end')).toHaveLength(0);
    expect(server.received('DELETE /quests/q-dinner')).toHaveLength(1);
  });

  it('is left before the DELETE by a member who leaves the Quest', async () => {
    server.on('GET /parties/mine', { status: 200, body: partyOf(false) });
    server.on('POST /parties/mine/leave', { status: 204 });
    server.on('DELETE /quests/q-dinner', { status: 204 });
    const user = await askOnMap(server, replyWith({ ...DINNER, label: '나가기' }));

    await user.press(screen.getByRole('button', { name: /^나가기/u }));
    await pass(500);

    expect(server.received('POST /parties/mine/leave')).toHaveLength(1);
    expect(server.received('POST /parties/mine/end')).toHaveLength(0);
    expect(server.received('DELETE /quests/q-dinner')).toHaveLength(1);
  });
});
