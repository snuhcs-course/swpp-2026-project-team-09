/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { Keyboard } from 'react-native';
import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, shownAddress } from './support/app';
import { holdBackButton } from './support/back';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answer } from './support/room';
import { openAt } from './support/party';
import { answerForm, closeFirst, fillPublic, openFirst, submit } from './support/party-form';
import { askMainServer, PHONE_NOW } from './support/server';

// The place sheet as the owner approved it on 2026-12-03 (P06 ticket 199): the search of the buildings or 지도에서
// 고르기; once chosen, a small map with the pin and where it is, with 다시 고르기; then 장소 이름, a building's own
// name, which the User may change, or the User's words; one grey line of the two ways; 이 장소로 정하기, which waits
// for a name. No ? help and no 이름만 쓰기 row.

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

const ENGINEERING_1 = { id: 'p301', number: '301', name: '제1공학관', latitude: 37.45016, longitude: 126.95259 };
const ENGINEERING_2 = { id: 'p302', number: '302', name: '제2공학관', latitude: 37.44885, longitude: 126.95252 };
const PLACES = [ENGINEERING_1, ENGINEERING_2];
const CONFIRM = '이 장소로 정하기';
const WAYS = '학교 건물은 검색으로, 그 밖의 곳은 지도에서 골라요.';

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerForm(server);
  server.on('GET /places', { status: 200, body: PLACES });
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type User = Awaited<ReturnType<typeof openAt>>;

function placeRow(): ReturnType<typeof within> {
  return within(screen.getByTestId('place-row'));
}

function chosen(): ReturnType<typeof within> {
  return within(screen.getByTestId('place-chosen'));
}

function nameField(): ReturnType<typeof screen.getByLabelText> {
  return screen.getByLabelText('장소 이름');
}

async function sentPlace(user: User): Promise<unknown> {
  await closeFirst(user);
  await user.press(submit('파티 모집하기'));
  await pass(500);
  const body: unknown = server.received('POST /quests/own')[0]?.body;
  const step: unknown = typeof body === 'object' && body !== null ? Reflect.get(body, 'subQuest') : undefined;
  return typeof step === 'object' && step !== null ? Reflect.get(step, 'place') : undefined;
}

// The place sheet over the 일정's first row's sheet (P06 ticket 180), with the words typed into its search, once the
// Places are listed.
async function searchPlace(user: User, words: string): Promise<void> {
  await openFirst(user);
  await user.press(screen.getByRole('button', { name: /^어디서 /u }));
  await user.type(screen.getByLabelText('장소 검색'), words);
  await pass(500);
  await pass(500);
}

describe('a building of the list', () => {
  it('is chosen by its row, shown on the small map as 학교 건물 and named, and set only by 이 장소로 정하기', async () => {
    const dismissed = jest.spyOn(Keyboard, 'dismiss');
    const user = await openAt('/party-form');
    await fillPublic(user);

    await searchPlace(user, '공학');
    expect(screen.getByRole('header', { name: '장소' })).toBeVisible();
    expect(screen.getByRole('button', { name: '제1공학관 301동' })).toBeVisible();
    expect(screen.getByText(WAYS)).toBeVisible();
    expect(screen.getByRole('button', { name: CONFIRM })).toBeDisabled();

    await user.press(screen.getByRole('button', { name: '제2공학관 302동' }));
    expect(screen.getByLabelText('장소 검색')).toHaveDisplayValue('');
    expect(chosen().getByText('학교 건물')).toBeVisible();
    expect(chosen().getByTestId('pin-map')).toBeVisible();
    expect(nameField()).toHaveDisplayValue('제2공학관 302동');
    dismissed.mockClear();
    await user.press(screen.getByRole('button', { name: CONFIRM }));

    expect(dismissed).toHaveBeenCalled();
    expect(screen.queryByLabelText('장소 검색')).toBeNull();
    expect(screen.getByRole('button', { name: '어디서 제2공학관 302동 학교 건물' })).toBeVisible();
    expect(placeRow().getByTestId('pin-map')).toBeVisible();
    expect(await sentPlace(user)).toEqual({ placeId: 'p302' });
  });
});

describe('a building of the list, changed', () => {
  it('renamed in 장소 이름, is its point with the name typed', async () => {
    const user = await openAt('/party-form');
    await fillPublic(user);
    await searchPlace(user, '공학');
    await user.press(screen.getByRole('button', { name: '제1공학관 301동' }));
    await user.clear(nameField());
    await user.type(nameField(), '301동 2층 라운지');
    await user.press(screen.getByRole('button', { name: CONFIRM }));

    expect(await sentPlace(user)).toEqual({
      latitude: ENGINEERING_1.latitude,
      longitude: ENGINEERING_1.longitude,
      label: '301동 2층 라운지',
    });
  });

  it('goes with 다시 고르기, and its name with it', async () => {
    const user = await openAt('/party-form');
    await searchPlace(user, '공학');
    await user.press(screen.getByRole('button', { name: '제1공학관 301동' }));

    await user.press(chosen().getByRole('button', { name: '다시 고르기' }));

    expect(screen.queryByTestId('place-chosen')).toBeNull();
    expect(screen.getByRole('button', { name: '지도에서 고르기' })).toBeVisible();
    expect(nameField()).toHaveDisplayValue('');
  });
});

describe('a name alone', () => {
  it.each([
    ['공학관 앞 벤치', { label: '공학관 앞 벤치' }],
    ['301동', { placeId: 'p301' }],
  ])('typed in 장소 이름 with nothing chosen, %j is sent as before', async (words, place) => {
    const user = await openAt('/party-form');
    await fillPublic(user);
    await openFirst(user);
    await user.press(screen.getByRole('button', { name: '어디서 장소 고르기' }));
    await user.type(nameField(), words);
    await user.press(screen.getByRole('button', { name: CONFIRM }));

    expect(screen.getByRole('button', { name: `어디서 ${words}` })).toBeVisible();
    expect(placeRow().queryByTestId('pin-map')).toBeNull();
    expect(await sentPlace(user)).toEqual(place);
  });
});

describe('a place picked on the map', () => {
  it('near a building, comes back on the small map, "지도에서 고른 곳 · 301동 근처", and waits for its name', async () => {
    server.on('GET /places/at', { status: 200, body: { place: ENGINEERING_1, relation: 'near' } });
    const user = await openAt('/party-form');
    await fillPublic(user);
    await openFirst(user);
    await user.press(screen.getByRole('button', { name: '어디서 장소 고르기' }));
    await user.press(screen.getByRole('button', { name: '지도에서 고르기' }));
    await pass(500);
    expect(shownAddress()).toBe('/place-map');
    await answer(user, '이 위치로 정하기');
    await pass(500);

    expect(chosen().getByText('지도에서 고른 곳 · 301동 근처')).toBeVisible();
    expect(nameField()).toHaveDisplayValue('');
    expect(screen.getByRole('button', { name: CONFIRM })).toBeDisabled();
    await user.type(nameField(), '정문 앞 벤치');
    await user.press(screen.getByRole('button', { name: CONFIRM }));

    expect(screen.getByRole('button', { name: '어디서 정문 앞 벤치 지도에서 고른 곳 · 301동 근처' })).toBeVisible();
    expect(await sentPlace(user)).toMatchObject({ label: '정문 앞 벤치' });
  });

  it('inside a building, is that building, named by it', async () => {
    server.on('GET /places/at', { status: 200, body: { place: ENGINEERING_1, relation: 'inside' } });
    const user = await openAt('/party-form');
    await fillPublic(user);
    await openFirst(user);
    await user.press(screen.getByRole('button', { name: '어디서 장소 고르기' }));
    await user.press(screen.getByRole('button', { name: '지도에서 고르기' }));
    await pass(500);
    await answer(user, '이 위치로 정하기');
    await pass(500);

    expect(chosen().getByText('학교 건물')).toBeVisible();
    expect(nameField()).toHaveDisplayValue('제1공학관 301동');
    await user.press(screen.getByRole('button', { name: CONFIRM }));
    expect(await sentPlace(user)).toEqual({ placeId: 'p301' });
  });
});

// The keyboard gives '고' before '공', and 'ㄱ' before both, as every search of the app reads them (P06 ticket 51).
describe('a building searched while a Hangul syllable is being typed', () => {
  it('is found by a syllable on its way and by first consonants, and by its number', async () => {
    const user = await openAt('/party-form');

    await searchPlace(user, '고');
    expect(screen.getByRole('button', { name: '제1공학관 301동' })).toBeVisible();
    expect(screen.getByRole('button', { name: '제2공학관 302동' })).toBeVisible();

    await user.clear(screen.getByLabelText('장소 검색'));
    await user.type(screen.getByLabelText('장소 검색'), 'ㅈ2ㄱㅎ');
    expect(screen.queryByRole('button', { name: '제1공학관 301동' })).toBeNull();
    expect(screen.getByRole('button', { name: '제2공학관 302동' })).toBeVisible();

    await user.clear(screen.getByLabelText('장소 검색'));
    await user.type(screen.getByLabelText('장소 검색'), '301동');
    expect(screen.getByRole('button', { name: '제1공학관 301동' })).toBeVisible();
    expect(screen.queryByRole('button', { name: '제2공학관 302동' })).toBeNull();
  });
});

describe('the sheet without the kinds', () => {
  it('has no ? of 장소 종류 and no 이름만 쓰기 row, whatever is searched', async () => {
    const user = await openAt('/party-form');
    await searchPlace(user, '카페');

    expect(screen.queryByRole('button', { name: '장소 종류 도움말' })).toBeNull();
    expect(screen.queryByText(/이름만 쓰기/u)).toBeNull();
  });
});

describe('back from the map without a place', () => {
  it('returns to the place sheet as it was, its name kept, which the map did not show', async () => {
    const back = holdBackButton();
    const user = await openAt('/party-form');
    await fillPublic(user);
    await openFirst(user);
    await user.press(screen.getByRole('button', { name: '어디서 장소 고르기' }));
    await user.type(nameField(), '잔디밭');

    await user.press(screen.getByRole('button', { name: '지도에서 고르기' }));
    await pass(500);
    expect(shownAddress()).toBe('/place-map');
    expect(screen.queryByLabelText('장소 검색')).toBeNull();

    expect(await back()).toBe(true);
    await pass(500);

    expect(shownAddress()).toBe('/party-form');
    expect(nameField()).toHaveDisplayValue('잔디밭');
  });
});
