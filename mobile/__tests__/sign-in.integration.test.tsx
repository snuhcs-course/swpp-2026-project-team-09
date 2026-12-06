/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-08  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { userEvent } from '@testing-library/react-native';
import { pass, screen, startApp } from './support/app';
import { startFresh } from './support/mocks';
import { ONBOARDING } from './support/onboarding';
import * as auth from '@/auth/sign-in';
import { keep } from '@/storage/kept';

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const SIGN_IN = '서울대학교 구글 계정(@snu.ac.kr)으로 로그인';

type User = ReturnType<typeof userEvent.setup>;

// The app, past the loading screen, in front of a User who is not signed in.
async function openSignIn(ending?: string): Promise<User> {
  if (ending !== undefined) {
    process.env.EXPO_PUBLIC_SIGN_IN_ENDING = ending;
  }
  await startApp();
  await pass(600);
  return userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
}

async function pressSignIn(user: User): Promise<void> {
  await user.press(screen.getByRole('button', { name: SIGN_IN }));
}

type Host = ReturnType<typeof screen.getByRole>;

function inside(node: Host, ancestor: Host): boolean {
  for (let at: Host | null = node; at !== null; at = at.parent) {
    if (at === ancestor) {
      return true;
    }
  }
  return false;
}

// The labels of the pictures outside the button, whose emblem is the only picture in it. A drawing is hidden from a
// screen reader, so it is found as a picture, not by a role.
function picturesBesideTheButton(): unknown[] {
  const button = screen.getByRole('button', { name: SIGN_IN });
  return screen.container
    .queryAll((node) => node.type === 'Image' && !inside(node, button))
    .map((node): unknown => node.props.accessibilityLabel);
}

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('the sign-in screen', () => {
  it('shows the one button and what it is for', async () => {
    await openSignIn();

    expect(screen.getByRole('image', { name: 'SNU Now' })).toBeVisible();
    expect(screen.queryByText('SNU Now')).toBeNull();
    expect(screen.queryByText('관악캠퍼스의 지금')).toBeNull();
    expect(picturesBesideTheButton()).toEqual(['SNU Now']);
    expect(screen.getByRole('header', { name: '서울대 계정으로 로그인' })).toBeVisible();
    expect(screen.getByText('@snu.ac.kr')).toBeVisible();
    expect(screen.getByRole('button', { name: SIGN_IN })).not.toBeBusy();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('checks the account after a press and takes no second press meanwhile', async () => {
    const signIn = jest.spyOn(auth, 'signIn');
    const user = await openSignIn();

    await pressSignIn(user);
    expect(screen.getByRole('header', { name: '학교 계정 확인 중…' })).toBeVisible();
    expect(screen.getByRole('button', { name: SIGN_IN })).toBeBusy();
    expect(screen.getByTestId('sign-in-spinner')).toBeVisible();
    expect(picturesBesideTheButton()).toEqual(['SNU Now']);

    await pressSignIn(user);
    expect(signIn).toHaveBeenCalledTimes(1);
  });
});

describe('how a sign-in ends', () => {
  it('leads a User who signed in for the first time on this phone to the consent screen', async () => {
    const user = await openSignIn();
    await pressSignIn(user);
    await pass(400);

    expect(screen.getByRole('header', { name: '약관에 동의해 주세요' })).toBeVisible();
    expect(screen.queryByRole('button', { name: SIGN_IN })).toBeNull();
  });

  it('leads a User who agreed before to Onboarding', async () => {
    await keep({ mockAccountConsent: { version: 3, usage: false } });
    const user = await openSignIn();
    await pressSignIn(user);
    await pass(400);

    expect(screen.getByRole('header', { name: ONBOARDING })).toBeVisible();
    expect(screen.queryByRole('button', { name: SIGN_IN })).toBeNull();
  });

  it('leads a User who finished Onboarding on this phone to the main screen', async () => {
    await keep({ mockAccountConsent: { version: 3, usage: false }, onboardingCompleted: true });
    const user = await openSignIn();
    await pressSignIn(user);
    await pass(1000);

    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
  });

  it('refuses an account outside SNU and says which accounts may sign in', async () => {
    const user = await openSignIn('not-snu-account');
    await pressSignIn(user);
    await pass(400);

    expect(screen.getByRole('header', { name: '로그인하지 못했어요' })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('@snu.ac.kr 계정만 가능해요');
    expect(screen.getByRole('button', { name: SIGN_IN })).not.toBeBusy();
    expect(picturesBesideTheButton()).toEqual(['SNU Now']);
  });

  it('returns to the default state when the User closed the sheet', async () => {
    const user = await openSignIn('cancelled');
    await pressSignIn(user);
    await pass(400);

    expect(screen.getByRole('header', { name: '서울대 계정으로 로그인' })).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: SIGN_IN })).not.toBeBusy();
  });
});

describe('a sign-in that fails for another reason', () => {
  it('asks to try again later', async () => {
    const user = await openSignIn('failed');
    await pressSignIn(user);
    await pass(400);

    expect(screen.getByRole('header', { name: '로그인하지 못했어요' })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('잠시 후 다시 시도해 주세요');
    expect(picturesBesideTheButton()).toEqual(['SNU Now']);
  });

  it('says the same when the sign-in itself breaks', async () => {
    jest.spyOn(auth, 'signIn').mockRejectedValue(new Error('no network'));
    const user = await openSignIn();
    await pressSignIn(user);
    await pass(400);

    expect(screen.getByRole('alert')).toHaveTextContent('잠시 후 다시 시도해 주세요');
  });
});

describe('a refused sign-in', () => {
  it('is tried again with a press, and then succeeds', async () => {
    const user = await openSignIn('not-snu-account');
    await pressSignIn(user);
    await pass(400);
    expect(screen.getByRole('alert')).toBeVisible();

    Reflect.deleteProperty(process.env, 'EXPO_PUBLIC_SIGN_IN_ENDING');
    await pressSignIn(user);
    expect(screen.getByRole('header', { name: '학교 계정 확인 중…' })).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();

    await pass(400);
    expect(screen.getByRole('header', { name: '약관에 동의해 주세요' })).toBeVisible();
  });
});

const ANOTHER_ACCOUNT = '다른 서울대 계정으로 로그인';

async function pressAnotherAccount(user: User): Promise<void> {
  await user.press(screen.getByRole('button', { name: ANOTHER_ACCOUNT }));
}

describe('the link to another SNU account', () => {
  it('shows below the line in the default state', async () => {
    await openSignIn();

    expect(screen.getByRole('button', { name: ANOTHER_ACCOUNT })).toBeVisible();
  });

  it("asks Google's chooser, where the button asks the phone's accounts", async () => {
    const signIn = jest.spyOn(auth, 'signIn');
    const user = await openSignIn();

    await pressAnotherAccount(user);
    expect(signIn).toHaveBeenLastCalledWith('chooser');
    await pass(400);
    expect(screen.getByRole('header', { name: '약관에 동의해 주세요' })).toBeVisible();
  });

  it('hides while the account is checked, and a press on the button meanwhile does nothing', async () => {
    const signIn = jest.spyOn(auth, 'signIn');
    const user = await openSignIn();

    await pressAnotherAccount(user);
    expect(screen.getByRole('header', { name: '학교 계정 확인 중…' })).toBeVisible();
    expect(screen.queryByRole('button', { name: ANOTHER_ACCOUNT })).toBeNull();

    await pressSignIn(user);
    expect(signIn).toHaveBeenCalledTimes(1);
  });

  it('is gone while a press on the button signs in', async () => {
    const signIn = jest.spyOn(auth, 'signIn');
    const user = await openSignIn();

    await pressSignIn(user);

    expect(signIn).toHaveBeenLastCalledWith('phone-accounts');
    expect(screen.queryByRole('button', { name: ANOTHER_ACCOUNT })).toBeNull();
  });
});

describe('a sign-in through the link', () => {
  it.each([
    ['not-snu-account', '@snu.ac.kr 계정만 가능해요'],
    ['failed', '잠시 후 다시 시도해 주세요'],
  ])('shows after the refusal "%s" and signs in when pressed again', async (ending, line) => {
    const user = await openSignIn(ending);
    await pressAnotherAccount(user);
    await pass(400);

    expect(screen.getByRole('header', { name: '로그인하지 못했어요' })).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent(line);
    expect(screen.getByRole('button', { name: ANOTHER_ACCOUNT })).toBeVisible();

    Reflect.deleteProperty(process.env, 'EXPO_PUBLIC_SIGN_IN_ENDING');
    await pressAnotherAccount(user);
    await pass(400);
    expect(screen.getByRole('header', { name: '약관에 동의해 주세요' })).toBeVisible();
  });

  it('returns to the default state when the User closed the chooser', async () => {
    const user = await openSignIn('cancelled');
    await pressAnotherAccount(user);
    await pass(400);

    expect(screen.getByRole('header', { name: '서울대 계정으로 로그인' })).toBeVisible();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: ANOTHER_ACCOUNT })).toBeVisible();
  });
});
