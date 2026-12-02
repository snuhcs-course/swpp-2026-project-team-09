/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { openBrowserAsync } from 'expo-web-browser';
import type { QuestProposal } from '@/api/assistant-types';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { pass, screen } from './support/app';
import { type FakeServer, refusal } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';
import { answerParty, MY_HIKE } from './support/party';
import { toast, toastIcon } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// The Proposal card of the Assistant's answers and its 만들기, in the answer frame's card, against the fake main server.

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
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));

const ASKED = '내일 점심에 학식 같이 먹을 사람 4명 모집해줘, 식사 게시판에';
const REPLY = '이렇게 만들까요? 만들기를 누르기 전에는 아무것도 만들지 않아요.';

// Tomorrow's lunch on the meal Board, the phone's clock standing on 2026-10-06 at 13:00 in Korea.
const LUNCH: QuestProposal = {
  title: '학식 같이 먹어요',
  description: '내일 점심 학식 같이 먹을 사람 모집해요',
  joinPolicy: 'open',
  board: 'meal',
  capacity: 4,
  startsAt: '2026-10-07T12:00:00+09:00',
  place: null,
  globalEvent: null,
  invitees: [],
};

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerParty(server);
  server.on('POST /quests/own', { status: 201, body: MY_HIKE });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openMain>>;

function answerWith(proposal: QuestProposal | null): void {
  server.on('POST /assistant/messages', { status: 200, body: { text: REPLY, mapButtons: [], cards: [], proposal } });
}

async function say(user: User, words: string): Promise<void> {
  await user.type(screen.getByLabelText(AI_INPUT), words);
  await user.press(screen.getByRole('button', { name: '보내기' }));
  await pass(500);
}

// Asks for a 파티 from the map's bar and lets the Assistant answer with this Proposal.
async function proposed(proposal: QuestProposal = LUNCH): Promise<User> {
  answerWith(proposal);
  const user = await openMain();
  await say(user, ASKED);
  return user;
}

function frame(): ReturnType<typeof within> {
  return within(screen.getByTestId('answer-card'));
}

function card(): ReturnType<typeof within> {
  return within(frame().getByTestId('proposal-card'));
}

function make(): ReturnType<typeof screen.getByRole> {
  return card().getByRole('button', { name: '파티 모집하기' });
}

describe('the Proposal card of an answer', () => {
  it("lists the Proposal's fields as rows, the ones it does not fill as empty", async () => {
    await proposed();

    expect(frame().getByTestId('proposal-card')).toBeVisible();
    for (const row of [
      '제목 학식 같이 먹어요',
      '공개 범위 공개 · 바로 참여',
      '게시판 식사 게시판',
      '언제 내일 12:00',
      '어디서 없음',
      '관련 행사 없음',
      '친구 초대 없음',
      '인원 4명',
    ]) {
      expect(card().getByLabelText(row)).toBeVisible();
    }
    expect(card().getByText(LUNCH.description)).toBeVisible();
    expect(card().queryByText(/사진|태그/u)).toBeNull();
    expect(make()).toBeEnabled();
    expect(card().getByRole('button', { name: '수정' })).toBeEnabled();
  });

  it('shows an Approval Quest as 공개 with 승인 후 참여', async () => {
    await proposed({ ...LUNCH, joinPolicy: 'approval' });

    expect(card().getByLabelText('공개 범위 공개 · 승인 후 참여')).toBeVisible();
  });

  it('is not drawn under an answer without one', async () => {
    const user = await proposed();
    answerWith(null);

    await say(user, '고마워');

    // The frame's card holds the last reply alone.
    expect(frame().getByText(REPLY)).toBeVisible();
    expect(frame().queryByTestId('proposal-card')).toBeNull();
  });
});

describe('the Proposal sent back', () => {
  it('goes with its message by its values, the last Proposal only', async () => {
    const user = await proposed();
    answerWith({ ...LUNCH, capacity: 3 });
    await say(user, '3명으로 해줘');
    answerWith(null);

    await say(user, '시간만 1시로');

    expect(server.received('POST /assistant/messages').at(-1)?.body).toEqual(
      expect.objectContaining({
        messages: [
          { role: 'user', text: ASKED },
          { role: 'assistant', text: REPLY, cards: [] },
          { role: 'user', text: '3명으로 해줘' },
          { role: 'assistant', text: REPLY, cards: [], proposal: { ...LUNCH, capacity: 3 } },
          { role: 'user', text: '시간만 1시로' },
        ],
      }),
    );
  });
});

// Partitions: made by 만들기, and not made. Expected values: the stored Quest the fake main server makes, whose id goes
// back with the Proposal it was made from (P04 ticket 19, the main server's P05 ticket 18), so that the Assistant does
// not offer it again.
describe('the Proposal sent back once it was made', () => {
  it("carries the made 파티's id", async () => {
    const user = await proposed();
    await user.press(make());
    await pass(500);
    await user.press(screen.getByRole('tab', { name: '지도' }));
    answerWith(null);

    await say(user, '방금 만든 파티 19시로 수정해 줘');

    expect(server.received('POST /assistant/messages').at(-1)?.body).toEqual(
      expect.objectContaining({
        messages: [
          { role: 'user', text: ASKED },
          { role: 'assistant', text: REPLY, cards: [], proposal: { ...LUNCH, madeQuestId: MY_HIKE.id } },
          { role: 'user', text: '방금 만든 파티 19시로 수정해 줘' },
        ],
      }),
    );
  });

  it('carries no id before it is made', async () => {
    const user = await proposed();
    answerWith(null);

    await say(user, '정원만 3명으로');

    expect(server.received('POST /assistant/messages').at(-1)?.body).toMatchObject({
      messages: [{}, { proposal: LUNCH }, {}],
    });
    expect(JSON.stringify(server.received('POST /assistant/messages').at(-1)?.body)).not.toContain('madeQuestId');
  });
});

describe('만들기', () => {
  it('makes the Quest as the party form does, then shows the toast and 내 파티', async () => {
    const user = await proposed();

    await user.press(make());
    await pass(500);

    expect(server.received('POST /quests/own')).toHaveLength(1);
    expect(server.received('POST /quests/own')[0]?.body).toMatchObject({
      title: LUNCH.title,
      description: LUNCH.description,
      capacity: 4,
      joinPolicy: 'open',
      board: 'meal',
      subQuest: { title: LUNCH.title, startsAt: LUNCH.startsAt },
    });
    expect(toast()).toHaveTextContent('파티를 모집했어요');
    expect(toastIcon()).toBe('check');
    expect(screen.getByRole('tab', { name: /^내 파티/u })).toBeSelected();
  });

  it('shows a refusal as the form does, and keeps the frame open to try again', async () => {
    server.on('POST /quests/own', refusal(409, 'BOARD_REQUIRED'));
    const user = await proposed();

    await user.press(make());
    await pass(500);

    expect(toast()).toHaveTextContent('게시판을 골라 주세요');
    expect(toastIcon()).toBe('alert');
    expect(screen.getByTestId('answer-card')).toBeVisible();
    expect(make()).toBeEnabled();
  });
});

// LUNCH at 종합운동장, whose field athletics.snu.ac.kr books.
const AT_THE_FIELD: QuestProposal = {
  ...LUNCH,
  place: {
    id: 'p-field',
    name: '종합운동장',
    booking: { label: '종합운동장 예약', url: 'https://athletics.snu.ac.kr/facility/list?mode=view&facility_idx=1' },
  },
};

function booking(): ReturnType<typeof screen.queryByRole> {
  return card().queryByRole('button', { name: /^시설 예약하기/u });
}

// Makes the card's Proposal, then goes back from 내 파티 to the map, where the frame still holds it.
async function made(user: User): Promise<void> {
  await user.press(make());
  await pass(500);
  await user.press(screen.getByRole('tab', { name: '지도' }));
  await pass(500);
}

describe('시설 예약하기', () => {
  it('is not shown before 만들기', async () => {
    await proposed(AT_THE_FIELD);

    expect(booking()).toBeNull();
  });

  it('is not shown on a made Proposal whose Place has no booking page', async () => {
    const user = await proposed({ ...LUNCH, place: { id: 'p63', name: '학생회관', booking: null } });

    await made(user);

    expect(card().getByRole('button', { name: '모집했어요' })).toBeDisabled();
    expect(booking()).toBeNull();
  });

  it("opens the Place's booking page once the Proposal is made", async () => {
    const user = await proposed(AT_THE_FIELD);

    await made(user);
    const button = booking();
    expect(button).toBeVisible();
    expect(card().getByText('종합운동장 예약')).toBeVisible();
    if (button !== null) {
      await user.press(button);
    }

    expect(jest.mocked(openBrowserAsync)).toHaveBeenCalledWith(
      'https://athletics.snu.ac.kr/facility/list?mode=view&facility_idx=1',
    );
  });
});
