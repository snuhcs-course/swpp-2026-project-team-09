/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { screen } from './support/app';
import { button } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAsFreshman, openGuide, PILL, pressAndWait, rowName } from './support/tutorial';
import { color } from '@/design-system';

// The 새내기 가이드 in the frame as the user saw it on his phone (2026-11-30, P06 ticket 94): the frame's card starts
// right under its grip, with no empty row or line over the content; a quest's title takes the width under its kicker,
// two lines at most, with the chosen kind's chip under it; the step's buttons and 퀘스트에 넣기 are equal cells, two
// to a row, with 퀘스트에 넣기 the one filled.

jest.mock('expo-location');
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

jest.setTimeout(150000);

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function cardHeader(): ReturnType<typeof screen.getByTestId> {
  return within(screen.getByTestId('guide-card')).getByTestId('answer-card-header');
}

describe("the frame's card", () => {
  it('starts under its grip on the list, with no empty row or line', async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    expect(cardHeader().children).toHaveLength(1);
    expect(screen.queryByTestId('guide-card-rule')).toBeNull();
  });

  it("starts under its grip on a quest's guide, with no empty row or line", async () => {
    await openGuide('kwanjeong');

    expect(cardHeader().children).toHaveLength(1);
    expect(screen.queryByTestId('guide-card-rule')).toBeNull();
  });
});

describe("a quest's title", () => {
  it("takes two lines at most, with the chosen kind's chip under it", async () => {
    const user = await openGuide('s-card');
    await user.press(button('일반 학생증'));

    const top = within(screen.getByTestId('guide-top-card'));
    expect(top.getByText(rowName('s-card'))).toHaveProp('numberOfLines', 2);
    const words = within(top.getByTestId('guide-bar-words'));
    expect(words.getByRole('button', { name: '일반 · 종류 다시 고르기' })).toBeVisible();
  });
});

describe("a step's buttons", () => {
  it('are one row of two equal cells with a site: the site outlined, 퀘스트에 넣기 filled', async () => {
    const user = await openGuide('s-card');
    await user.press(button('일반 학생증'));

    const row = within(screen.getByTestId('guide-actions-row-0'));
    const site = row.getByRole('button', { name: 'MySNU (외부 사이트)' });
    expect(site).toHaveStyle({ backgroundColor: color.surface });
    expect(row.getByRole('button', { name: '퀘스트에 넣기' })).toBeVisible();
    expect(screen.queryByTestId('guide-actions-row-1')).toBeNull();
  });

  it('put 퀘스트에 넣기 on a row of its own under two buttons', async () => {
    await openGuide('kwanjeong');

    const first = within(screen.getByTestId('guide-actions-row-0'));
    expect(first.getByRole('button', { name: 'AI로 예약' })).toBeVisible();
    expect(first.getByRole('button', { name: '길찾기' })).toBeVisible();
    const second = within(screen.getByTestId('guide-actions-row-1'));
    expect(second.getByRole('button', { name: '퀘스트에 넣기' })).toBeVisible();
  });
});
