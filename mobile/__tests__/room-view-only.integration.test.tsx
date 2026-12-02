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
import { holdBackButton } from './support/back';
import { pass, screen, shownAddress } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { activationBox, answer, answerRoom, HIS_PICNIC, ME_HOLDER, openRoom, PICNIC, toast } from './support/room';
import { askMainServer, JI_WOO, PHONE_NOW } from './support/server';
import { color } from '@/design-system/tokens';

// P06 ticket 198 (the owner's phone, 2026-12-03): the room is to read. Its changes live behind a ⋮ at the head's right
// (수정하기 and 삭제하기, or 파티 나가기); no pencil, no "+ 일정 추가", 파티 설정 a plain line, one arrow per step, the
// Friends invited and the empty seat inside the members, no caption under 파티 활성화. Against the fake main server.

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

const ALONE = {
  ...PICNIC,
  id: '9a7e0c1d-0000-4f00-8000-0000000a0098',
  joinPolicy: 'closed' as const,
  takenAlone: true,
  capacity: 1,
  holders: [ME_HOLDER],
};

const FULL = { ...PICNIC, capacity: 3 };

const INVITED = {
  id: 'qi9',
  user: { id: JI_WOO.id, name: JI_WOO.name, department: JI_WOO.department },
  sentAt: '2026-10-06T03:50:00.000Z',
};

let server: FakeServer;
let back: () => Promise<boolean>;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  back = holdBackButton();
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function menuRows(): string[] {
  return within(screen.getByTestId('more-menu-rows'))
    .getAllByRole('menuitem')
    .map(({ props }) => String(props.accessibilityLabel));
}

async function openMenu(user: Awaited<ReturnType<typeof openRoom>>): Promise<void> {
  await user.press(screen.getByRole('button', { name: '더보기' }));
}

function members(): ReturnType<typeof within> {
  return within(screen.getByLabelText('멤버'));
}

describe('the ⋮', () => {
  it('holds 수정하기 and the red 삭제하기 for the Leader, and 수정하기 opens 퀘스트 수정', async () => {
    answerRoom(server);
    const user = await openRoom();

    await openMenu(user);
    expect(menuRows()).toEqual(['수정하기', '삭제하기']);
    expect(within(screen.getByTestId('more-menu-rows')).getByText('삭제하기')).toHaveStyle({ color: color.danger });
    expect(within(screen.getByTestId('more-menu-rows')).getByText('수정하기')).toHaveStyle({ color: color.ink });

    await user.press(screen.getByRole('menuitem', { name: '수정하기' }));
    await pass(500);
    expect(shownAddress()).toBe(`/party-form?questId=${PICNIC.id}`);
    expect(screen.queryByTestId('more-menu-rows')).toBeNull();
  });

  it('holds 파티 나가기 alone for a member', async () => {
    answerRoom(server, HIS_PICNIC);
    const user = await openRoom(HIS_PICNIC);

    await openMenu(user);
    expect(menuRows()).toEqual(['파티 나가기']);
  });

  it('holds 수정하기 and 삭제하기 for the one Holder of a Quest taken alone', async () => {
    answerRoom(server, ALONE);
    const user = await openRoom(ALONE);

    await openMenu(user);
    expect(menuRows()).toEqual(['수정하기', '삭제하기']);
  });
});

describe('the ⋮, closing and acting', () => {
  it('closes at a press outside it and at Android’s back, leaving the room in front', async () => {
    answerRoom(server);
    const user = await openRoom();

    await openMenu(user);
    await user.press(screen.getByTestId('more-menu-outside'));
    expect(screen.queryByTestId('more-menu-rows')).toBeNull();

    await openMenu(user);
    expect(await back()).toBe(true);
    expect(screen.queryByTestId('more-menu-rows')).toBeNull();
    expect(shownAddress()).toBe(`/room/${PICNIC.id}`);
  });

  it('asks before 삭제하기 in 삭제 words and says so once done', async () => {
    answerRoom(server);
    server.on(`POST /quests/${PICNIC.id}/end`, { status: 204 });
    const user = await openRoom();

    await openMenu(user);
    await user.press(screen.getByRole('menuitem', { name: '삭제하기' }));
    expect(screen.getByRole('header', { name: '퀘스트를 삭제할까요?' })).toBeVisible();
    await answer(user, '삭제');

    expect(server.received(`POST /quests/${PICNIC.id}/end`)).toHaveLength(1);
    expect(toast()).toHaveTextContent(/^퀘스트를 삭제했어요$/u);
  });
});

describe('the room, to read', () => {
  it('has no pencil, no "+ 일정 추가", no red row, and 파티 설정 as a plain line', async () => {
    answerRoom(server);
    await openRoom();

    expect(screen.queryByRole('button', { name: '퀘스트 수정' })).toBeNull();
    expect(screen.queryByRole('button', { name: '일정 추가' })).toBeNull();
    expect(screen.queryByText(/없애기/u)).toBeNull();
    expect(screen.queryByRole('button', { name: /파티 설정/u })).toBeNull();
    expect(within(screen.getByTestId('room-settings')).getByText('공개 · 4명')).toBeVisible();
  });

  it('gives a step that is not the event’s no press of its own; a place picked on the map keeps its blue arrow alone', async () => {
    answerRoom(server);
    await openRoom();

    const plan = within(screen.getByLabelText('일정'));
    expect(plan.queryByRole('button', { name: /^1 301동 앞에서 만나기/u })).toBeNull();
    expect(plan.queryByRole('button', { name: /^2 피크닉/u })).toBeNull();
    // The first step's place was picked on the map: its words, and their one blue arrow, open it.
    expect(plan.getByRole('button', { name: '301동 앞' })).toBeVisible();
    expect(plan.getAllByTestId('place-chevron', { includeHiddenElements: true })).toHaveLength(1);
  });
});

describe('the members', () => {
  it('lists an invited Friend as a dimmed row inside them, "초대 중" for the department, with 초대 취소', async () => {
    answerRoom(server);
    server.on(`GET /quests/${PICNIC.id}/invitations`, { status: 200, body: [INVITED] });
    server.on(`DELETE /quests/${PICNIC.id}/invitations/qi9`, { status: 204 });
    const user = await openRoom();

    expect(screen.queryByRole('header', { name: /^초대 중/u })).toBeNull();
    expect(members().getByText(JI_WOO.name)).toBeVisible();
    expect(members().getByText('초대 중')).toBeVisible();
    await user.press(members().getByRole('button', { name: '초대 취소' }));
    await pass(500);

    expect(server.received(`DELETE /quests/${PICNIC.id}/invitations/qi9`)).toHaveLength(1);
  });

  it('ends with the empty seat, "친구 초대" and the seats its 인원 leaves, after the invited', async () => {
    answerRoom(server);
    server.on(`GET /quests/${PICNIC.id}/invitations`, { status: 200, body: [INVITED] });
    await openRoom();

    const seat = members().getByRole('button', { name: '친구 초대 · 1자리 남음' });
    expect(seat).toBeVisible();
    const rows = members().getAllByTestId(/^(?:person|seat)-row$/u);
    expect(within(rows.at(-2) ?? rows[0]).getByText(JI_WOO.name)).toBeVisible();
    expect(within(rows.at(-1) ?? rows[0]).getByText('친구 초대')).toBeVisible();
  });

  it('has no empty seat once the Party is full', async () => {
    answerRoom(server, FULL);
    await openRoom(FULL);

    expect(members().queryByText('친구 초대')).toBeNull();
    expect(screen.queryByText(/자리 남음/u)).toBeNull();
  });

  it('shows a Quest taken alone the User’s own row, without a crown, and the seat under it', async () => {
    answerRoom(server, ALONE);
    await openRoom(ALONE);

    expect(members().getByText(ME_HOLDER.name)).toBeVisible();
    expect(members().queryByLabelText('파티장')).toBeNull();
    expect(members().getByRole('button', { name: /^친구 초대 · \d자리 남음$/u })).toBeVisible();
  });
});

describe('파티 활성화', () => {
  it('has no caption under it, and its question says what it shares', async () => {
    answerRoom(server);
    const user = await openRoom();

    expect(activationBox().queryByText(/켜면/u)).toBeNull();
    await user.press(activationBox().getByRole('button', { name: '파티 활성화' }));

    expect(screen.getByText('멤버 2명에게 알림이 가요. 수락한 멤버끼리 서로의 정확한 위치를 봐요.')).toBeVisible();
  });

  it('says only what it shares when no other member is there to be told', async () => {
    const mineAlone = { ...PICNIC, holders: [ME_HOLDER] };
    answerRoom(server, mineAlone);
    const user = await openRoom(mineAlone);

    await user.press(activationBox().getByRole('button', { name: '파티 활성화' }));

    expect(screen.getByText('수락한 멤버끼리 서로의 정확한 위치를 봐요.')).toBeVisible();
  });
});
