/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type * as SecureStoreFake from './support/secure-store';
import type * as FakeSocketModule from './support/fake-socket';
import { act, userEvent, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { type FakeServer } from './support/fake-server';
import { sockets } from './support/fake-socket';
import { pass, screen, startApp } from './support/app';
import { answerFirstRun, finishOnboarding } from './support/first-run';
import { EXPLANATION, givePhone, ON_CAMPUS, openMain, type Phone } from './support/main';
import { sharingAskNeverMet, startFresh, tourNeverMet } from './support/mocks';
import { answerMainScreen, askMainServer, LOBBY, PHONE_NOW } from './support/server';

// The first-run ask to turn the Master Switch on (P06 ticket 223) against the fake main server: its sheet shows once
// to a User whose Master Switch is off, before the Tour's start sheet; "위치 공유 켜기" asks the system for the location
// with no explanation before it and turns the switch on; "나중에" leaves it off and nothing asks again.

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

const ASK = '친구와 서로 어디 있는지 볼까요?';
const SWITCH_ROUTE = 'PUT /users/me/master-switch';
const NEEDS_PERMISSION = '위치 권한을 허용해야 공유할 수 있어요';

let server: FakeServer;

beforeEach(async () => {
  jest.useFakeTimers({ now: PHONE_NOW });
  await startFresh();
  await sharingAskNeverMet();
  sockets.length = 0;
  server = await askMainServer({ signedIn: true });
  answerMainScreen(server);
  server.on(SWITCH_ROUTE, { status: 204 });
  server.on('POST /positions', { status: 200, body: { offCampus: false } });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function askShown(): boolean {
  return screen.queryByRole('header', { name: ASK }) !== null;
}

function tourStartShown(): boolean {
  return screen.queryByTestId('tour-start') !== null;
}

function explanationShown(): boolean {
  return screen.queryByText(EXPLANATION) !== null;
}

function switchCalls(): unknown[] {
  return server.received(SWITCH_ROUTE).map(({ body }) => body);
}

async function press(name: string): Promise<void> {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(within(screen.getByTestId('sharing-ask')).getByRole('button', { name }));
  await pass(1000);
}

async function restart(address = '/'): Promise<void> {
  await screen.unmount();
  await startApp(address);
  await pass(1000);
  await pass(500);
}

// A first run: the Tour is offered after Onboarding, and the system never asked for the location.
async function firstRun(prompt: 'granted' | 'refused'): Promise<Phone> {
  await tourNeverMet();
  answerFirstRun(server);
  const phone = givePhone({ permission: 'unasked', prompt, position: ON_CAMPUS });
  await finishOnboarding();
  return phone;
}

describe('The first-run ask after Onboarding', () => {
  it('shows alone, before the Tour’s start sheet and with no explanation of the location', async () => {
    const phone = await firstRun('granted');

    expect(askShown()).toBe(true);
    const sheet = within(screen.getByTestId('sharing-ask'));
    for (const line of [
      '위치 공유를 켜면 친구에게는 친구마다 정한 만큼만 보여요. 처음에는 지금 있는 건물까지예요.',
      '활성 파티에서는 그 파티의 위치 공유를 켠 멤버끼리 정확한 위치가 보여요. 친구가 아니어도요.',
    ]) {
      expect(sheet.getByText(line)).toBeVisible();
    }
    expect(sheet.getByText('친구가 있는 곳은 나와 친구가 둘 다 켜 두었을 때만 보여요.')).toBeVisible();
    expect(sheet.getByText('내 정보에서 언제든 끌 수 있어요.')).toBeVisible();
    expect(sheet.getByText('켜면 휴대폰이 위치 권한을 물어봐요.')).toBeVisible();
    expect(sheet.getByRole('button', { name: '위치 공유 켜기' })).toBeEnabled();
    expect(sheet.getByRole('button', { name: '나중에' })).toBeEnabled();
    expect(tourStartShown()).toBe(false);
    expect(explanationShown()).toBe(false);
    expect(phone.prompts()).toBe(0);
    expect(switchCalls()).toEqual([]);
  });

  it('asks the system at once from "위치 공유 켜기", turns the switch on, and then the Tour’s start sheet comes', async () => {
    const phone = await firstRun('granted');

    await press('위치 공유 켜기');

    expect(phone.prompts()).toBe(1);
    expect(explanationShown()).toBe(false);
    expect(switchCalls()).toEqual([{ on: true }]);
    expect(askShown()).toBe(false);
    expect(tourStartShown()).toBe(true);
  });

  it('leaves the switch off when the system’s prompt is refused, says why, and goes on to the Tour', async () => {
    const phone = await firstRun('refused');

    await press('위치 공유 켜기');

    expect(phone.prompts()).toBe(1);
    expect(switchCalls()).toEqual([]);
    expect(screen.getByText(NEEDS_PERMISSION)).toBeVisible();
    expect(explanationShown()).toBe(false);
    expect(tourStartShown()).toBe(true);
  });
});

describe('"나중에" on the first-run ask', () => {
  it('leaves everything as it is: no prompt, no explanation by itself, then the Tour’s start sheet', async () => {
    const phone = await firstRun('granted');

    await press('나중에');

    expect(phone.prompts()).toBe(0);
    expect(switchCalls()).toEqual([]);
    expect(askShown()).toBe(false);
    expect(explanationShown()).toBe(false);
    expect(tourStartShown()).toBe(true);
  });

  it('is never asked again, nor is the explanation shown by itself, at the next start', async () => {
    await firstRun('granted');
    await press('나중에');

    await restart();

    expect(askShown()).toBe(false);
    expect(explanationShown()).toBe(false);
    expect(tourStartShown()).toBe(true);
  });
});

describe('The ask for a User who had the app before it', () => {
  it('shows once to one whose Master Switch is off, and turns it on with no prompt where the location is allowed', async () => {
    const phone = givePhone({ permission: 'granted', position: ON_CAMPUS });
    await openMain();
    expect(askShown()).toBe(true);
    expect(screen.queryByText('켜면 휴대폰이 위치 권한을 물어봐요.')).toBeNull();

    await press('위치 공유 켜기');
    expect(phone.prompts()).toBe(0);
    expect(switchCalls()).toEqual([{ on: true }]);

    await restart();
    expect(askShown()).toBe(false);
  });

  it('waits while a screen outside the tabs is in front', async () => {
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    await openMain();
    await act(() => {
      router.push('/notifications');
    });
    await pass(1000);
    expect(askShown()).toBe(false);

    await act(() => {
      router.back();
    });
    await pass(1000);
    expect(askShown()).toBe(true);
  });
});

describe('The ask where it is not needed or cannot prompt', () => {
  it('is not shown to one whose Master Switch is on, also after they turn it off', async () => {
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, masterSwitch: true } });
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    await openMain();
    expect(askShown()).toBe(false);

    server.on('POST /lobby', { status: 200, body: { ...LOBBY, masterSwitch: false } });
    await restart();
    expect(askShown()).toBe(false);
  });

  it('is not shown to one who turned the Master Switch off after the question before it', async () => {
    server.on('POST /lobby', { status: 200, body: { ...LOBBY, masterSwitch: false, masterOffAsked: true } });
    givePhone({ permission: 'granted', position: ON_CAMPUS });
    await openMain();

    expect(askShown()).toBe(false);
  });

  it('leads to the phone’s settings where the system no longer asks', async () => {
    const phone = givePhone({ permission: 'blocked', position: ON_CAMPUS });
    await openMain();

    await press('위치 공유 켜기');

    expect(phone.prompts()).toBe(0);
    expect(switchCalls()).toEqual([]);
    expect(screen.getByRole('button', { name: '설정 열기' })).toBeVisible();
  });
});
