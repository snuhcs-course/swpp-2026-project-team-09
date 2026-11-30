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

// A guide's step without a place (the approved design's scene 3, P06 ticket 122): the item's numbers are dimmed,
// without their names, and the camera stays; a step with a place brings them back.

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

describe('a step without a place', () => {
  it('dims the numbers without their names, keeps the camera, and a step at a place brings them back', async () => {
    const user = await openGuide('s-card');
    await user.press(button('금융 학생증 (체크카드)'));
    await user.press(screen.getByRole('tab', { name: '정보 등록' }));
    const before = placeOf('우리은행');

    await user.press(screen.getByRole('tab', { name: '모바일' }));

    expect(look('우리은행')).toMatch(/^tutorialStep:.*faded/u);
    expect(look('학생지원센터')).toMatch(/^tutorialStep:.*faded/u);
    expect(wordsUnder('우리은행', '우리은행')).toBeNull();
    expect(screen.queryAllByTestId(/^answer:/u)).toEqual([]);
    expect(placeOf('우리은행')).toEqual(before);

    await user.press(screen.getByRole('tab', { name: '발급' }));

    expect(look('우리은행')).toMatch(/^answer:/u);
    expect(look('학생지원센터')).not.toContain('faded');
    expect(wordsUnder('학생지원센터', '학생지원센터')).not.toBeNull();
  });
});
