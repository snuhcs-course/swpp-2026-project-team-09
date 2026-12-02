/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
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
import {
  answerForm,
  fillPublic,
  invite,
  openFirst,
  searchPlace,
  setFirstPlace,
  setPlace,
  submit,
} from './support/party-form';
import { answer, MIN_JUN_HOLDER } from './support/room';
import { askMainServer, PHONE_NOW } from './support/server';

// What the 파티 form saves of the place, and when an edit's 수정 완료 turns on, for the corner cases of the user's phone
// check of 2026-11-28 (P06 ticket 34): a change undone and one thing changed alone. Since P06 ticket 180 the place is
// the 일정's first row's, set in its sheet; an edit has no place or time, which the room changes, and a Quest for an
// event takes the event's step as its first.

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

const STUDENT_HALL = { id: 'p63', number: '63', name: '학생회관', latitude: 37.45932, longitude: 126.95058 };
const ENGINEERING_1 = { id: 'p301', number: '301', name: '제1공학관', latitude: 37.45016, longitude: 126.95259 };
const BUILDINGS = [STUDENT_HALL, ENGINEERING_1];
const [STEP] = MY_HIKE.subQuests;
const STEP_PATH = `PUT /quests/${MY_HIKE.id}/sub-quests/${STEP?.id ?? ''}`;

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerForm(server);
  server.on('GET /places', { status: 200, body: BUILDINGS });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openAt>>;

// The edit of MY_HIKE, its one step as given.
function openEdit(step = STEP): Promise<User> {
  const hike = { ...MY_HIKE, subQuests: step === undefined ? [] : [step] };
  server.on(`GET /quests/${MY_HIKE.id}`, { status: 200, body: hike });
  server.on(`PATCH /quests/${MY_HIKE.id}`, { status: 200, body: hike });
  server.on(STEP_PATH, { status: 200, body: step });
  server.on(`POST /quests/${MY_HIKE.id}/invitations`, { status: 204 });
  return openAt(`/party-form?questId=${MY_HIKE.id}`);
}

describe('a change undone in an edit', () => {
  it('greys 수정 완료 again after 공개, 비공개 and 공개 again', async () => {
    const user = await openEdit();

    await user.press(screen.getByRole('radio', { name: '비공개' }));
    expect(submit('수정 완료')).toBeEnabled();
    await user.press(screen.getByRole('radio', { name: '공개' }));

    expect(submit('수정 완료')).toBeDisabled();
  });
});

describe('an edit that changes one thing', () => {
  it('saves 인원 alone', async () => {
    const user = await openEdit();

    await user.press(screen.getByRole('button', { name: '인원 늘리기' }));
    await answer(user, '수정 완료');

    expect(server.received(`PATCH /quests/${MY_HIKE.id}`).map(({ body }) => body)).toEqual([{ capacity: 7 }]);
    expect(server.received(STEP_PATH)).toEqual([]);
  });

  it('invites the Friends alone', async () => {
    const user = await openEdit();

    await invite(user, [MIN_JUN_HOLDER.name]);
    await answer(user, '수정 완료');

    expect(server.received(`POST /quests/${MY_HIKE.id}/invitations`).map(({ body }) => body)).toEqual([
      { userId: MIN_JUN_HOLDER.id },
    ]);
    expect(server.received(`PATCH /quests/${MY_HIKE.id}`)).toEqual([]);
    expect(server.received(STEP_PATH)).toEqual([]);
  });
});

// A place as `setFirstPlace` takes it: the words searched, and the row pressed when it is not the words kept as typed.
type PlaceRow = [words: string, row?: string];

describe('a place set, then replaced', () => {
  it.each<[string, PlaceRow, PlaceRow, object]>([
    ['a building by words', ['학생회관', '학생회관 63동'], ['정문'], { label: '정문' }],
    ['words by a building’s exact name', ['정문'], ['학생회관 63동'], { placeId: 'p63' }],
    ['words by a building of the list', ['정문'], ['학생회관', '학생회관 63동'], { placeId: 'p63' }],
  ])('sends the last one: %s', async (_, first, last, place) => {
    const user = await openAt('/party-form');
    await fillPublic(user);

    await setFirstPlace(user, ...first);
    await setFirstPlace(user, ...last);
    await user.press(submit('파티 모집하기'));
    await pass(500);

    expect(server.received('POST /quests/own')[0]?.body).toMatchObject({ subQuest: { place } });
  });
});

describe('the place sheet closed without 이 장소로 정하기', () => {
  it('leaves the place as it was, and opens again on its name with nothing chosen', async () => {
    const user = await openAt('/party-form');
    await openFirst(user);
    await setPlace(user, '정문');

    await searchPlace(user, '학생회관');
    await user.press(screen.getByRole('button', { name: '학생회관 63동' }));
    await user.press(screen.getByLabelText('장소 닫기'));
    await pass(500);
    expect(screen.getByRole('button', { name: '어디서 정문' })).toBeVisible();

    await user.press(screen.getByRole('button', { name: '어디서 정문' }));
    expect(screen.getByLabelText('장소 검색')).toHaveDisplayValue('');
    expect(screen.getByLabelText('장소 이름')).toHaveDisplayValue('정문');
    expect(screen.queryByTestId('place-chosen')).toBeNull();
  });
});
