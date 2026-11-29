/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { HolderNote, Person } from '@/api/types';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import { socketServer } from './support/live';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import {
  answer,
  answerRoom,
  ME_HOLDER,
  MIN_JUN_HOLDER,
  note,
  noted,
  openRoom,
  PICNIC,
  SEO_YEON_HOLDER,
  toast,
  toastIcon,
} from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// 한마디 under the members' rows of the room, read and written, against the fake main server.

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

const HIS_WORDS = '도착! 검은 롱패딩에 흰 모자예요';
const MY_WORDS = '회색 코트, 정문 왼쪽 벤치에 있어요';
const LEAVE_ONE = '한마디 남기기';
const CHANGE_MINE = '내 한마디 고치기';
const NOTE = `PUT /quests/${PICNIC.id}/note`;

let server: FakeServer;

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

function rows(): ReturnType<typeof screen.getAllByTestId> {
  return within(screen.getByLabelText('멤버')).getAllByTestId('person-row');
}

function rowOf({ name }: Person): ReturnType<typeof within> {
  const row = rows().find((one) => within(one).queryByText(name) !== null);
  if (row === undefined) {
    throw new Error(`No row of ${name}`);
  }
  return within(row);
}

function field(): ReturnType<typeof screen.getByLabelText> {
  return screen.getByLabelText('한마디');
}

function findField(): ReturnType<typeof screen.queryByLabelText> {
  return screen.queryByLabelText('한마디');
}

// What was sent to be written.
function sent(): unknown[] {
  return server.received(NOTE).map(({ body }) => body);
}

// The room read again once the User wrote, as the main server then holds it.
function answerWriting(before: Record<string, HolderNote>, after: Record<string, HolderNote>): void {
  let held = noted(PICNIC, before);
  answerRoom(server, held);
  server.on(`GET /quests/${PICNIC.id}`, () => ({ status: 200, body: held }));
  server.on(NOTE, () => {
    held = noted(PICNIC, after);
    return { status: 204 };
  });
}

describe("another member's 한마디", () => {
  it('is under their row with its time, and a member without one has none, in the order as before', async () => {
    answerRoom(server, noted(PICNIC, { [MIN_JUN_HOLDER.id]: note(HIS_WORDS, 2) }));

    await openRoom();

    // Read as one: the words and how old they are.
    const bubble = rowOf(MIN_JUN_HOLDER).getByLabelText(`${HIS_WORDS} · 2분 전`);
    expect(within(bubble).getByText(HIS_WORDS)).toBeVisible();
    expect(within(bubble).getByText('2분 전')).toBeVisible();
    expect(rowOf(SEO_YEON_HOLDER).queryByText(/ 전$|^방금$/u)).toBeNull();
    const order = [ME_HOLDER, MIN_JUN_HOLDER, SEO_YEON_HOLDER];
    expect(rows().map((row) => order.findIndex(({ name }) => within(row).queryByText(name) !== null))).toEqual([
      0, 1, 2,
    ]);
    // The line that parts two members is under the bubble: the row holds it.
    expect(rows()[1]).toHaveStyle({ borderBottomWidth: 1 });
  });

  it('reads "방금" and then "1분 전" on a room left open', async () => {
    // Without a step the walking times, which draw the room again every 15 seconds, stand still.
    answerRoom(server, noted({ ...PICNIC, subQuests: [] }, { [MIN_JUN_HOLDER.id]: note(HIS_WORDS, 0) }));
    await openRoom();
    expect(rowOf(MIN_JUN_HOLDER).getByText('방금')).toBeVisible();

    await pass(60_000);

    expect(rowOf(MIN_JUN_HOLDER).getByText('1분 전')).toBeVisible();
    expect(rowOf(MIN_JUN_HOLDER).queryByText('방금')).toBeNull();
  });
});

describe("the User's first 한마디", () => {
  it('is written in the form under their row, which counts the characters and closes without a toast', async () => {
    answerWriting({}, { [ME_HOLDER.id]: note(MY_WORDS, 0) });
    const user = await openRoom();

    await user.press(rowOf(ME_HOLDER).getByRole('button', { name: LEAVE_ONE }));
    expect(rowOf(ME_HOLDER).queryByRole('button', { name: LEAVE_ONE })).toBeNull();
    expect(field()).toHaveProp('placeholder', '예: 회색 코트, 정문 왼쪽이에요');
    expect(field()).toHaveProp('autoFocus', true);
    expect(rowOf(ME_HOLDER).getByText('0/40')).toBeVisible();
    await user.type(field(), MY_WORDS);
    expect(rowOf(ME_HOLDER).getByText('20/40')).toBeVisible();
    await answer(user, '남기기');

    expect(sent()).toEqual([{ holderNote: MY_WORDS }]);
    expect(findField()).toBeNull();
    expect(screen.queryByTestId(/^toast-icon-/u, { includeHiddenElements: true })).toBeNull();
    // Read again: the sentence under the row is the confirmation.
    expect(rowOf(ME_HOLDER).getByText(MY_WORDS)).toBeVisible();
    expect(rowOf(ME_HOLDER).getByText('방금')).toBeVisible();
    expect(rowOf(ME_HOLDER).queryByRole('button', { name: LEAVE_ONE })).toBeNull();
  });

  it('takes 40 characters, an emoji as one, and drops what is pasted beyond', async () => {
    answerRoom(server, noted(PICNIC, {}));
    const user = await openRoom();
    await user.press(rowOf(ME_HOLDER).getByRole('button', { name: LEAVE_ONE }));

    await user.paste(field(), '🧢'.repeat(41));

    expect(rowOf(ME_HOLDER).getByText('40/40')).toBeVisible();
    expect(field()).toHaveDisplayValue('🧢'.repeat(40));
  });
});

describe('the 한마디 the User left', () => {
  it('has a pencil, which opens the form with its words, and 취소 keeps what was saved', async () => {
    answerRoom(server, noted(PICNIC, { [ME_HOLDER.id]: note(MY_WORDS, 1) }));
    const user = await openRoom();
    const own = rowOf(ME_HOLDER).getByRole('button', { name: CHANGE_MINE });
    expect(own).toHaveAccessibilityValue({ text: `${MY_WORDS} · 1분 전` });
    expect(rowOf(ME_HOLDER).getByText('1분 전')).toBeVisible();

    await user.press(own);
    expect(field()).toHaveDisplayValue(MY_WORDS);
    await user.type(field(), '!');
    await user.press(screen.getByRole('button', { name: '취소' }));

    expect(findField()).toBeNull();
    expect(rowOf(ME_HOLDER).getByText(MY_WORDS)).toBeVisible();
    expect(sent()).toEqual([]);
    // Opened again, it has what was saved.
    await user.press(rowOf(ME_HOLDER).getByRole('button', { name: CHANGE_MINE }));
    expect(field()).toHaveDisplayValue(MY_WORDS);
  });

  it('is cleared by saving the empty field', async () => {
    answerWriting({ [ME_HOLDER.id]: note(MY_WORDS, 1) }, {});
    const user = await openRoom();

    await user.press(rowOf(ME_HOLDER).getByRole('button', { name: CHANGE_MINE }));
    await user.clear(field());
    await answer(user, '남기기');

    expect(sent()).toEqual([{ holderNote: '' }]);
    expect(rowOf(ME_HOLDER).getByRole('button', { name: LEAVE_ONE })).toBeVisible();
  });
});

describe('a 한마디 being written', () => {
  it('stays in the form when the save is refused, which says why, and 남기기 waits only while the save runs', async () => {
    answerRoom(server, noted(PICNIC, {}));
    server.on(NOTE, {
      status: 404,
      body: { statusCode: 404, code: 'QUEST_NOT_FOUND', message: 'Gone' },
      afterMs: 1000,
    });
    const user = await openRoom();
    await user.press(rowOf(ME_HOLDER).getByRole('button', { name: LEAVE_ONE }));
    await user.type(field(), MY_WORDS);

    await answer(user, '남기기');
    expect(screen.getByRole('button', { name: '남기기' })).toBeDisabled();
    await pass(1000);

    expect(toast()).toHaveTextContent('파티를 찾을 수 없어요');
    expect(toastIcon()).toBe('alert');
    expect(field()).toHaveDisplayValue(MY_WORDS);
    expect(screen.getByRole('button', { name: '남기기' })).toBeEnabled();
  });

  it('is kept while a change shows another member’s new one', async () => {
    answerRoom(server, noted(PICNIC, {}));
    const user = await openRoom();
    await socketServer((socket) => {
      socket.accept();
    });
    await user.press(rowOf(ME_HOLDER).getByRole('button', { name: LEAVE_ONE }));
    await user.type(field(), MY_WORDS);

    answerRoom(
      server,
      noted(PICNIC, { [MIN_JUN_HOLDER.id]: note(HIS_WORDS, 0), [ME_HOLDER.id]: note('5분 늦어요', 0) }),
    );
    await socketServer((socket) => {
      socket.send('quests-changed');
    });
    await pass(500);

    expect(rowOf(MIN_JUN_HOLDER).getByText(HIS_WORDS)).toBeVisible();
    expect(field()).toHaveDisplayValue(MY_WORDS);
  });
});

describe('a 한마디 changed while its save runs', () => {
  it('stays in the form with what was typed since, once the save is taken', async () => {
    answerRoom(server, noted(PICNIC, {}));
    server.on(NOTE, { status: 204, afterMs: 1000 });
    const user = await openRoom();
    await user.press(rowOf(ME_HOLDER).getByRole('button', { name: LEAVE_ONE }));
    await user.type(field(), MY_WORDS);

    await answer(user, '남기기');
    await user.type(field(), '!');
    await pass(1000);

    expect(sent()).toEqual([{ holderNote: MY_WORDS }]);
    expect(field()).toHaveDisplayValue(`${MY_WORDS}!`);
    expect(screen.getByRole('button', { name: '남기기' })).toBeEnabled();
  });
});

describe('a 한마디 being written in a room that fails', () => {
  it('is back in the form once the room is read again', async () => {
    answerRoom(server, noted(PICNIC, {}));
    const user = await openRoom();
    await user.press(rowOf(ME_HOLDER).getByRole('button', { name: LEAVE_ONE }));
    await user.type(field(), MY_WORDS);
    const broken = { status: 500, body: { statusCode: 500, message: 'Internal server error' } };
    server.on(NOTE, broken);
    server.on(`GET /quests/${PICNIC.id}`, broken);

    await answer(user, '남기기');
    await pass(10_000);
    expect(findField()).toBeNull();
    answerRoom(server, noted(PICNIC, {}));
    await answer(user, '다시 시도');

    expect(field()).toHaveDisplayValue(MY_WORDS);
  });
});

describe('a room without 한마디', () => {
  it('opens as before for a main server that sends none', async () => {
    const before = PICNIC.holders.map((user) => ({ user, state: 'accepted' as const, lateMinutes: null }));
    answerRoom(server, { ...PICNIC, members: before });

    await openRoom();

    expect(rows()).toHaveLength(3);
    expect(rowOf(MIN_JUN_HOLDER).queryByText(/ 전$|^방금$/u)).toBeNull();
    expect(rowOf(ME_HOLDER).getByRole('button', { name: LEAVE_ONE })).toBeVisible();
  });

  it('is that of a Quest taken alone, which has no 멤버', async () => {
    const alone = { capacity: 1, joinPolicy: 'closed' as const, holders: [ME_HOLDER], takenAlone: true };
    answerRoom(server, noted({ ...PICNIC, ...alone }, { [ME_HOLDER.id]: note(MY_WORDS, 1) }));

    await openRoom();

    expect(screen.getByText('퀘스트')).toBeVisible();
    expect(screen.queryByText(MY_WORDS)).toBeNull();
    expect(screen.queryByRole('button', { name: LEAVE_ONE })).toBeNull();
  });
});
