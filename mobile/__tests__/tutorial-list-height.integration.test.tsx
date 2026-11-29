/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, within } from '@testing-library/react-native';
import { pass, screen } from './support/app';
import { button } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { LIST, openAsFreshman, START } from './support/tutorial';

// The user (2026-11-29) on the 새내기 튜토리얼 card: its title, progress and tabs moved as the category changed, since
// the card's height followed the chosen category's rows. The rows keep the tallest category's height, so the card's
// top stays in its place, the rows start under the tabs, and a short category's room stands above 튜토리얼 그만하기
// (P06 ticket 72).

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function list(): ReturnType<typeof within> {
  return within(screen.getByLabelText(LIST));
}

async function lay(category: string, height: number): Promise<void> {
  await fireEvent(screen.getByTestId(`tab-pane-${category}`, { includeHiddenElements: true }), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 360, height } },
  });
}

describe('the tutorial list as its category changes', () => {
  it('keeps the rows as high as the tallest category’s, from 생활 to 공부·학사 and back', async () => {
    const user = await openAsFreshman();
    await user.press(button(START));
    await pass(500);
    await lay('life', 296);
    await lay('study', 72);
    expect(screen.getByTestId('tutorial-list-rows')).toHaveStyle({ minHeight: 296 });

    await user.press(list().getByRole('button', { name: '공부·학사' }));
    await lay('study', 72);

    expect(list().getByText('공부·학사 0/1')).toBeVisible();
    expect(screen.getByTestId('tutorial-list-rows')).toHaveStyle({ minHeight: 296 });
    expect(list().getByRole('button', { name: '튜토리얼 그만하기' })).toBeVisible();
  });
});
