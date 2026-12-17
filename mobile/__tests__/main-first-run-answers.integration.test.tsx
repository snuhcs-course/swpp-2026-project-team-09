/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Share } from 'react-native';
import type { FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen } from './support/app';
import {
  answerFirstRun,
  cardsShown,
  finishOnboardingPastTour,
  FRIEND,
  type Held,
  HINT,
  INTERESTS,
  later,
  OPERATING_SYSTEMS,
  TIMETABLE,
  TIMETABLE_WHERE,
  type User,
} from './support/first-run';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { answerMainScreen, askMainServer, PHONE_NOW } from './support/server';

// The answers to the first run's three cards against the fake main server (P05 ticket 09): a Class added on 시간표,
// a topic chosen on 관심사, an Invite Link through the share sheet, and the line over the input
// that opens the interests card again.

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

const LINK = 'https://snunow.example/invite/k3J9xQ';

let server: FakeServer;
let held: Held;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  held = answerFirstRun(server);
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

async function choose(user: User, select: string, choice: string): Promise<void> {
  await user.press(screen.getByRole('combobox', { name: select }));
  await user.press(screen.getByRole('button', { name: choice }));
}

describe('the Timetable card', () => {
  // The first run asks for no Timetable on the spot: neither the classes' form nor the reading of a picture, which
  // takes some twenty seconds, belongs to a User's first minute. The card says where, and 다음 passes on.
  it('tells where a Timetable is put in, and passes on with 다음 without leaving the map', async () => {
    const user = await finishOnboardingPastTour();
    expect(cardsShown()).toEqual([TIMETABLE]);
    const card = within(screen.getByTestId('first-run-card'));
    expect(card.getByText(TIMETABLE_WHERE)).toBeVisible();
    expect(card.queryByRole('button', { name: '시간표 넣기' })).toBeNull();
    expect(card.queryByRole('button', { name: '나중에' })).toBeNull();

    await user.press(card.getByRole('button', { name: '다음' }));
    await pass(500);

    expect(cardsShown()).toEqual([INTERESTS]);
    expect(screen.queryByRole('button', { name: '수업 추가' })).toBeNull();
    expect(server.received('POST /timetable/classes')).toEqual([]);
  });

  it('is answered by a Class added on 시간표', async () => {
    server.on('POST /timetable/classes', () => {
      held.classes = [OPERATING_SYSTEMS];
      return { status: 201, body: OPERATING_SYSTEMS };
    });
    const user = await finishOnboardingPastTour();

    // 시간표, as 내 정보's 직접 입력/수정 opens it.
    await act(() => {
      router.push('/me/timetable');
    });
    await pass(500);
    await user.press(screen.getByRole('button', { name: '수업 추가' }));
    await pass(500);
    await user.type(screen.getByLabelText('과목명'), '운영체제');
    await user.press(screen.getByRole('togglebutton', { name: '토' }));
    await choose(user, '시작 시각 · 시', '13');
    await choose(user, '종료 시각 · 시', '14');
    await user.press(screen.getByRole('button', { name: '저장' }));
    await pass(500);
    // Back from 시간표 to the map.
    await user.press(screen.getByRole('button', { name: '뒤로' }));
    await pass(500);

    expect(server.received('POST /timetable/classes')).toHaveLength(1);
    expect(cardsShown()).toEqual([INTERESTS]);
  });
});

// Opens 관심사 from the interests card, chooses a topic there, and comes back to the map.
async function chooseTopic(user: User, topic: string): Promise<void> {
  await user.press(screen.getByRole('button', { name: '관심 주제 고르기' }));
  await pass(500);
  await user.press(screen.getByRole('button', { name: topic }));
  await pass(500);
  await user.press(screen.getByRole('button', { name: '뒤로' }));
  await pass(500);
}

describe('the interests card', () => {
  it('opens 관심사, and is answered once the User comes back with a topic chosen', async () => {
    const user = await finishOnboardingPastTour();
    await later(user);
    expect(screen.getByText('맞는 행사와 모집이 새로 뜨면 알려 드려요')).toBeVisible();
    expect(screen.getByText('고른 주제는 내 정보 → 관심사에서 언제든 바꿀 수 있어요')).toBeVisible();

    await chooseTopic(user, '운동');

    expect(server.received('POST /interests').map(({ body }) => body)).toEqual([{ words: '운동' }]);
    expect(cardsShown()).toEqual([FRIEND]);
    await later(user);
    expect(screen.queryByRole('button', { name: HINT })).toBeNull();
  });

  it('stays when the User comes back with no topic chosen', async () => {
    const user = await finishOnboardingPastTour();
    await later(user);

    await user.press(screen.getByRole('button', { name: '관심 주제 고르기' }));
    await pass(500);
    await user.press(screen.getByRole('button', { name: '뒤로' }));
    await pass(500);

    expect(cardsShown()).toEqual([INTERESTS]);
  });

  it('passes on with 나중에, keeping nothing', async () => {
    const user = await finishOnboardingPastTour();
    await later(user);

    await later(user);

    expect(server.received('POST /interests')).toEqual([]);
    expect(cardsShown()).toEqual([FRIEND]);
  });
});

describe('the line over the input', () => {
  it('opens the interests card again for a User with no interest, and goes once one is kept', async () => {
    const user = await finishOnboardingPastTour();
    await later(user);
    await later(user);
    await later(user);

    await user.press(screen.getByRole('button', { name: HINT }));
    await pass(500);
    expect(cardsShown()).toEqual([INTERESTS]);
    expect(screen.queryByRole('button', { name: HINT })).toBeNull();

    await chooseTopic(user, '운동');

    expect(server.received('POST /interests').map(({ body }) => body)).toEqual([{ words: '운동' }]);
    expect(cardsShown()).toEqual([]);
    expect(screen.queryByRole('button', { name: HINT })).toBeNull();
  });

  // A04 ticket 12 (asked by the user on 2026-11-29): the bar's middle lowers the line with the AI input, out of sight.
  it("goes with the AI input when the bar's middle lowers it, and comes back with it", async () => {
    const user = await finishOnboardingPastTour();
    await later(user);
    await later(user);
    await later(user);
    expect(screen.getByRole('button', { name: HINT })).toBeVisible();

    await user.press(screen.getByRole('tab', { name: '지도' }));
    expect(screen.queryByRole('button', { name: HINT })).toBeNull();

    await user.press(screen.getByRole('tab', { name: '지도' }));
    expect(screen.getByRole('button', { name: HINT })).toBeVisible();
  });
});

describe('the Friend card', () => {
  it('makes an Invite Link and opens the share sheet, as 친구 추가 does', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
    server.on('POST /invite-links', { status: 201, body: { url: LINK, expiresAt: '2026-10-07T04:00:00.000Z' } });
    const user = await finishOnboardingPastTour();
    await later(user);
    await later(user);

    await user.press(screen.getByRole('button', { name: '초대 링크 보내기' }));
    await pass(500);

    expect(server.received('POST /invite-links')).toHaveLength(1);
    expect(share).toHaveBeenCalledWith({ message: `SNU Now에서 친구 해요! ${LINK}` });
    expect(cardsShown()).toEqual([]);
  });

  it('stays and says so when the Invite Link cannot be made', async () => {
    const share = jest.spyOn(Share, 'share');
    server.on('POST /invite-links', 'no-answer');
    const user = await finishOnboardingPastTour();
    await later(user);
    await later(user);

    await user.press(screen.getByRole('button', { name: '초대 링크 보내기' }));
    await pass(500);

    expect(share).not.toHaveBeenCalled();
    expect(screen.getByText('초대 링크를 만들지 못했어요')).toBeOnTheScreen();
    expect(cardsShown()).toEqual([FRIEND]);
  });
});
