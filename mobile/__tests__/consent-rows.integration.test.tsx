/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { userEvent } from '@testing-library/react-native';
import { pass, screen, startApp } from './support/app';
import { allBox, consentBox, REQUIRED_ITEMS, tickAll } from './support/consent';
import { startFresh } from './support/mocks';
import { CONSENT_ALL, CONSENT_HINT, USAGE_ITEM } from '@/screens/consent-screen';
import { readKept } from '@/storage/kept';

// The consent screen's rows in the mock build (P08 ticket 20): "전체 동의", the three required rows and the optional
// one, and what "동의하고 시작" waits for. What is sent to the account is in `consent-account`.

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const SIGN_IN = '서울대학교 구글 계정(@snu.ac.kr)으로 로그인';
const TITLE = '약관에 동의해 주세요';
const AGREE = '동의하고 시작';
const NO_CONSENT = { version: null, usage: null };
const ROWS = [...REQUIRED_ITEMS, 'usage'] as const;

type User = ReturnType<typeof userEvent.setup>;

// The app in front of a User who has just signed in.
async function signInFresh(): Promise<User> {
  await startApp();
  await pass(600);
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByRole('button', { name: SIGN_IN }));
  await pass(400);
  return user;
}

// A press of "동의하고 시작" that must start nothing: the screen stays and the phone keeps no consent.
async function pressedInVain(user: User): Promise<void> {
  expect(screen.getByRole('button', { name: AGREE })).toBeDisabled();
  expect(screen.getByText(CONSENT_HINT)).toBeVisible();
  await user.press(screen.getByRole('button', { name: AGREE }));
  await pass(400);
  expect(screen.getByRole('header', { name: TITLE })).toBeVisible();
  expect(await readKept()).toMatchObject({ consent: NO_CONSENT, mockAccountConsent: NO_CONSENT });
}

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('"동의하고 시작"', () => {
  it('waits for the required rows: no row is ticked at first, and the button takes no press', async () => {
    const user = await signInFresh();

    expect(allBox()).not.toBeChecked();
    expect(screen.getByText(CONSENT_ALL.sentence)).toBeVisible();
    for (const item of ROWS) {
      expect(consentBox(item)).not.toBeChecked();
    }
    expect(screen.getByText(USAGE_ITEM.sentence)).toBeVisible();
    expect(screen.getByRole('button', { name: '로그아웃' })).toBeVisible();
    // The two answers of P08 ticket 17 are gone.
    expect(screen.queryByRole('radio')).toBeNull();

    await pressedInVain(user);
  });

  it.each(REQUIRED_ITEMS)('takes no press while the required row "%s" is not ticked', async (missing) => {
    const user = await signInFresh();

    // Every row but one, the optional row included.
    await tickAll(user);
    await user.press(consentBox(missing));
    expect(consentBox(missing)).not.toBeChecked();
    expect(allBox()).not.toBeChecked();

    await pressedInVain(user);
  });

  it('does not start on the optional row alone', async () => {
    const user = await signInFresh();

    await user.press(consentBox('usage'));
    expect(consentBox('usage')).toBeChecked();

    await pressedInVain(user);
  });
});

describe('a screen reader', () => {
  // A checkbox's label is read in place of the words inside it, so the sentence under a title is the box's hint.
  it('is told the sentence under "전체 동의" and under the usage row, and nothing more under a required row', async () => {
    await signInFresh();

    expect(allBox().props.accessibilityHint).toBe(CONSENT_ALL.sentence);
    expect(consentBox('usage').props.accessibilityHint).toBe(USAGE_ITEM.sentence);
    expect(USAGE_ITEM.sentence).toContain('PostHog(미국)');
    for (const item of REQUIRED_ITEMS) {
      expect(consentBox(item).props.accessibilityHint).toBeUndefined();
    }
  });
});

describe('the required rows', () => {
  it('let "동의하고 시작" take a press once the last of them is ticked, and the hint goes', async () => {
    const user = await signInFresh();

    await user.press(consentBox('terms'));
    await user.press(consentBox('privacy'));
    expect(screen.getByRole('button', { name: AGREE })).toBeDisabled();
    await user.press(consentBox('location'));

    expect(screen.getByRole('button', { name: AGREE })).toBeEnabled();
    expect(screen.queryByText(CONSENT_HINT)).toBeNull();
    expect(consentBox('usage')).not.toBeChecked();
  });
});

describe('"전체 동의"', () => {
  it('ticks every row, the optional one included, and a second press clears them all', async () => {
    const user = await signInFresh();

    await user.press(allBox());
    expect(allBox()).toBeChecked();
    for (const item of ROWS) {
      expect(consentBox(item)).toBeChecked();
    }
    expect(screen.getByRole('button', { name: AGREE })).toBeEnabled();

    await user.press(allBox());
    expect(allBox()).not.toBeChecked();
    for (const item of ROWS) {
      expect(consentBox(item)).not.toBeChecked();
    }
    expect(screen.getByRole('button', { name: AGREE })).toBeDisabled();
  });

  it('ticks the rest when some rows are ticked already', async () => {
    const user = await signInFresh();

    await user.press(consentBox('privacy'));
    await user.press(allBox());

    expect(allBox()).toBeChecked();
    for (const item of ROWS) {
      expect(consentBox(item)).toBeChecked();
    }
  });

  it('shows ticked once each row was ticked by itself, and not ticked once one is cleared', async () => {
    const user = await signInFresh();

    await user.press(consentBox('terms'));
    await user.press(consentBox('privacy'));
    await user.press(consentBox('location'));
    expect(allBox()).not.toBeChecked();
    await user.press(consentBox('usage'));
    expect(allBox()).toBeChecked();

    await user.press(consentBox('usage'));
    expect(allBox()).not.toBeChecked();
    expect(screen.getByRole('button', { name: AGREE })).toBeEnabled();
  });
});
