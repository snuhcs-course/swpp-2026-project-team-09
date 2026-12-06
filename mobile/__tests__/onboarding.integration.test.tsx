/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { fireEvent, userEvent } from '@testing-library/react-native';
import { pass, screen, startApp } from './support/app';
import { startFresh } from './support/mocks';
import { arriveAtOnboarding, FROM_ACCOUNT, button, ONBOARDING, SAVE, saveOnboarding } from './support/onboarding';
import { startWithoutUsage, tickRequired } from './support/consent';
import { readKept } from '@/storage/kept';

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const SIGN_IN = '서울대학교 구글 계정(@snu.ac.kr)으로 로그인';
const SUGGESTION = { name: '홍길동', department: '컴퓨터공학부' };

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('the name and the department', () => {
  it("are the account's, fixed, with the line that says so, and the save needs nothing more", async () => {
    await arriveAtOnboarding(SUGGESTION);

    expect(screen.getByRole('header', { name: ONBOARDING })).toBeVisible();
    expect(screen.getByLabelText('이름')).toHaveDisplayValue('홍길동');
    expect(screen.getByLabelText('이름')).toBeDisabled();
    expect(screen.getByLabelText('학과')).toHaveDisplayValue('컴퓨터공학부');
    expect(screen.getByLabelText('학과')).toBeDisabled();
    expect(screen.getByText(FROM_ACCOUNT)).toBeVisible();
    expect(screen.queryByRole('radio', { name: '학부생' })).toBeNull();
    expect(button(SAVE)).toBeEnabled();
  });

  it('stay fixed and empty where the account gives none, and the save still goes', async () => {
    await arriveAtOnboarding({ name: '홍길동', department: null });

    expect(screen.getByLabelText('학과')).toHaveDisplayValue('');
    expect(screen.getByLabelText('학과')).toBeDisabled();
    expect(button(SAVE)).toBeEnabled();
  });
});

describe('the save', () => {
  it('keeps the answers on the phone and shows the main screen', async () => {
    const user = await arriveAtOnboarding(SUGGESTION);
    await saveOnboarding(user);
    await pass(600);

    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
    expect(screen.queryByRole('header', { name: ONBOARDING })).toBeNull();
    expect(await readKept()).toMatchObject({
      onboardingCompleted: true,
      suggestion: null,
      answers: {
        name: '홍길동',
        department: '컴퓨터공학부',
        admissionYear: null,
        hashtags: [],
        gender: null,
      },
    });
  });

  it('says so when it failed, and leaves the form as it is', async () => {
    process.env.EXPO_PUBLIC_MOCK_FAIL = 'completeOnboarding';
    const user = await arriveAtOnboarding(SUGGESTION);
    await saveOnboarding(user);

    expect(screen.getByText('저장하지 못했어요. 다시 시도해 주세요')).toBeOnTheScreen();
    expect(button(SAVE)).toBeEnabled();
    expect((await readKept()).onboardingCompleted).toBe(false);
  });
});

describe('a save, asked for', () => {
  it('that failed says so above the foot, clear of its buttons', async () => {
    process.env.EXPO_PUBLIC_MOCK_FAIL = 'completeOnboarding';
    const user = await arriveAtOnboarding(SUGGESTION);
    await fireEvent(screen.getByTestId('onboarding-foot'), 'layout', { nativeEvent: { layout: { height: 132 } } });
    await user.press(button(SAVE));
    await pass(400);

    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 132 + 24 });
  });
});

describe('around Onboarding', () => {
  it('is not shown again when the app starts after a save', async () => {
    const user = await arriveAtOnboarding(SUGGESTION);
    await user.press(button(SAVE));
    await pass(1000);
    await screen.unmount();

    await startApp();
    expect(screen.getByRole('progressbar')).toBeVisible();
    await pass(1000);
    expect(screen.getByRole('tab', { name: '지도' })).toBeVisible();
    expect(screen.queryByRole('header', { name: ONBOARDING })).toBeNull();
  });

  it('signs the User out on "로그아웃", back to the sign-in screen', async () => {
    const user = await arriveAtOnboarding(SUGGESTION);
    await user.press(button('로그아웃'));
    await pass(100);

    expect(screen.getByRole('button', { name: SIGN_IN })).toBeVisible();
    expect(await readKept()).toMatchObject({ signedIn: false, suggestion: null, onboardingCompleted: false });
  });

  it('has nothing behind it to go back to after a sign-in and the consent', async () => {
    await startApp();
    await pass(600);
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await user.press(button(SIGN_IN));
    await pass(400);
    await tickRequired(user);
    await startWithoutUsage(user);
    await pass(400);

    expect(screen.getByRole('header', { name: ONBOARDING })).toBeVisible();
    expect(screen.queryByRole('button', { name: /뒤로|닫기/u })).toBeNull();
    expect(router.canGoBack()).toBe(false);
  });

  it('cannot be reached by a User who is not signed in', async () => {
    await startApp('/onboarding');
    await pass(600);

    expect(screen.getByRole('button', { name: SIGN_IN })).toBeVisible();
    expect(screen.queryByRole('header', { name: ONBOARDING })).toBeNull();
  });
});
