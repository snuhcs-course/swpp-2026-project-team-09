/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, within } from '@testing-library/react-native';
import { screen } from './support/app';
import { hideKeyboard, KEYBOARD, showKeyboard } from './support/keyboard';
import { AI_INPUT } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { FRIEND, OTHER_FRIEND, press } from './support/markers';
import { startFresh, withoutInterestMarks } from './support/mocks';

// P06 ticket 155 (TaeHyun79's steps on PR 928): the mention the focus puts in from a Friend's card is the card's, not
// the User's. Left as it was, it goes when the keyboard goes down or the field lets go, and the next Friend's card puts
// its own in; once the User typed beside it, it is the User's and stays. On the mock data: 김민준 and 박지호.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  withoutInterestMarks();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

type User = Awaited<ReturnType<typeof openMain>>;

async function focusWithCard(user: User, mark: string): Promise<void> {
  await press(user, mark);
  await fireEvent(screen.getByLabelText(AI_INPUT), 'focus');
  await showKeyboard(KEYBOARD);
}

function field(): ReturnType<typeof screen.getByLabelText> {
  return screen.getByLabelText(AI_INPUT);
}

describe('A mention the focus put in, left as it was', () => {
  it('goes when the keyboard goes down, and the next Friend’s card puts in only theirs', async () => {
    const user = await openMain();
    await focusWithCard(user, FRIEND);
    expect(field()).toHaveTextContent('@김민준 ');

    await hideKeyboard();

    expect(field()).toHaveProp('value', '');
    await focusWithCard(user, OTHER_FRIEND);
    expect(field()).toHaveTextContent('@박지호 ');
    expect(screen.queryByText('@김민준')).toBeNull();
  });

  it('goes when the field lets go', async () => {
    const user = await openMain();
    await focusWithCard(user, FRIEND);

    await fireEvent(field(), 'blur');

    expect(field()).toHaveProp('value', '');
  });
});

describe('A mention the User typed beside', () => {
  it('stays, with the words, through the keyboard going down and the next Friend’s card', async () => {
    const user = await openMain();
    await focusWithCard(user, FRIEND);
    await fireEvent.changeText(field(), '@김민준 밥 먹자');

    await hideKeyboard();
    await focusWithCard(user, OTHER_FRIEND);

    expect(field()).toHaveTextContent('@김민준 밥 먹자');
    expect(screen.queryByText('@박지호')).toBeNull();
  });
});

// TaeHyun79's steps on PR 940: once the field left the card's mention, a mention the User picks by "@" is theirs, even of
// the same Friend in the same place.
describe('A mention the User picks by "@" after the card’s was taken away', () => {
  it('stays when the keyboard goes down', async () => {
    const user = await openMain();
    await focusWithCard(user, FRIEND);
    await fireEvent.changeText(field(), '@김민준');
    expect(field()).toHaveProp('value', '');

    await user.type(field(), '@', { skipBlur: true });
    await user.press(within(screen.getByTestId('mention-list')).getByLabelText('김민준, 컴퓨터공학부, 언급'));
    await hideKeyboard();

    expect(field()).toHaveTextContent('@김민준 ');
  });
});
