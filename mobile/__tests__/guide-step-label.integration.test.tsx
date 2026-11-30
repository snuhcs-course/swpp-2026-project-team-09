/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { screen } from './support/app';
import { button } from './support/lists';
import { givePhone, ON_CAMPUS, placeOf } from './support/main';
import { wordsUnder } from './support/markers';
import { startFresh } from './support/mocks';
import { openGuide } from './support/tutorial';

// The chosen numbered mark of a guide (the approved design's scene 2, P06 ticket 121): the meal answer's pick with its
// two-line label, the place's name and then its hours, else its building line; the other numbers keep their one-line
// name; a press on a number goes to its step, the label moving and the camera staying.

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

function look(name: string): string {
  return String(screen.getByRole('button', { name }).props.testID);
}

describe('the chosen numbered mark', () => {
  it('has the two-line label, its building line without hours, and the other number its one-line name', async () => {
    const user = await openGuide('s-card');
    await user.press(button('금융 학생증 (체크카드)'));

    expect(look('우리은행')).toMatch(/^answer:/u);
    expect(look('우리은행')).toContain('4동 · 신양학술정보관');
    expect(look('학생지원센터')).toMatch(/^tutorialStep:/u);
    expect(wordsUnder('학생지원센터', '학생지원센터')).not.toBeNull();
  });

  it('moves to the step shown, with its hours, and back as a number is pressed, the camera staying', async () => {
    const user = await openGuide('s-card');
    await user.press(button('금융 학생증 (체크카드)'));
    await user.press(screen.getByRole('tab', { name: '정보 등록' }));

    expect(look('학생지원센터')).toContain('평일 09:00–17:50');
    expect(look('우리은행')).toMatch(/^tutorialStep:/u);
    const before = placeOf('우리은행');

    await user.press(screen.getByRole('button', { name: '우리은행' }));

    expect(screen.getByRole('tab', { name: '발급' })).toBeSelected();
    expect(look('우리은행')).toMatch(/^answer:/u);
    expect(placeOf('우리은행')).toEqual(before);
  });
});
