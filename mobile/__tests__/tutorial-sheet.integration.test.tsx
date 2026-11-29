/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { pass, screen } from './support/app';
import { button } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openSheet, SHEET } from './support/tutorial';

// A 새내기 가이드 quest's window on the main screen, for a quest without a guide (an older main server's, or one this app
// cannot read), against the mocks: information only (P06 ticket 76).

jest.mock('expo-location');
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

// Each quest is reached through the pill, the list and its tab: longer than a press on a row.
jest.setTimeout(150000);

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
  jest.mocked(openBrowserAsync).mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

function sheet(): ReturnType<typeof within> {
  return within(screen.getByLabelText(SHEET));
}

describe("a quest's window", () => {
  it('shows its category, title, paragraphs, places and links, and no button but ✕', async () => {
    await openSheet('s-card');

    expect(sheet().getByText('새내기 가이드 · 생활')).toBeVisible();
    expect(sheet().getByRole('header', { name: '학생증(S-CARD) 발급받기' })).toBeVisible();
    expect(sheet().getByText('학생증(S-CARD)은 도서관 출입처럼 학교생활 곳곳에서 써요.')).toBeVisible();
    expect(sheet().getByText('NH농협두레문예관 2층')).toBeVisible();
    expect(sheet().getByText('우리은행 (4동)')).toBeVisible();
    expect(
      sheet()
        .getAllByRole('button')
        .map((each) => String(each.props.accessibilityLabel)),
    ).toEqual(['닫기', 'MySNU 열기', '학생처 S-CARD 발급 절차 열기']);
    expect(screen.getByTestId('tutorial-panel-room')).toHaveStyle({ top: 52, left: 16, right: 16 });
  });

  it('opens a link in the browser from its row', async () => {
    const user = await openSheet('s-card');

    await user.press(button('MySNU 열기'));
    expect(openBrowserAsync).toHaveBeenCalledWith('https://my.snu.ac.kr');
  });

  it('closes with ✕', async () => {
    const user = await openSheet('kwanjeong');

    await user.press(sheet().getByRole('button', { name: '닫기' }));
    await pass(500);

    expect(screen.queryByLabelText(SHEET)).toBeNull();
  });
});
