/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, within } from '@testing-library/react-native';
import { pass, screen } from './support/app';
import { button } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openGuide } from './support/tutorial';

// One rule for every 새내기 가이드 item (the audit of 2026-11-30, P06 ticket 94): the head is ‹, the title and ✕; a
// quest's sites are link rows at the end of the sheet, each link once; the footer is at most two equal cells, the
// step's first button and 퀘스트에 넣기; the tabs are numbered as the marks on the map; a step's heading never repeats
// its tab; and the guide draws no straight line.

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

function sheet(): ReturnType<typeof within> {
  return within(screen.getByTestId('guide-card'));
}

// The footer's buttons by the words a screen reader says: the shared button row names its main button by its words.
function footer(): string[] {
  return within(screen.getByTestId('guide-actions'))
    .getAllByRole('button')
    .map((each) => {
      const label: unknown = each.props.accessibilityLabel;
      const words: unknown = within(each).getByText(/./u).props.children;
      return String(typeof label === 'string' ? label : words);
    });
}

describe('the head', () => {
  it('is ‹, the title and ✕, and the sites are link rows in the sheet', async () => {
    const user = await openGuide('s-card');
    await user.press(button('일반 학생증'));

    expect(sheet().queryByRole('button', { name: '외부 사이트 링크' })).toBeNull();
    expect(sheet().getByRole('link', { name: '학생처 S-CARD 발급 절차 (외부 사이트)' })).toBeVisible();
    expect(sheet().queryByRole('link', { name: 'MySNU (외부 사이트)' })).toBeNull();
  });
});

describe('the footer', () => {
  // 길찾기 stands at the end of the place line, not in the footer (P06 ticket 146).
  it("is at most two cells: the step's other button and 퀘스트에 넣기, 길찾기 at the place line", async () => {
    await openGuide('health-clinic');

    expect(footer()).toEqual(['진료 예약 (외부 사이트)', '퀘스트에 넣기']);
    expect(within(screen.getByTestId('guide-place')).getByRole('button', { name: '길찾기' })).toBeVisible();
    expect(sheet().queryByRole('link', { name: '진료 예약 (외부 사이트)' })).toBeNull();
  });

  it('keeps the AI beside 퀘스트에 넣기 on 관정, and 길찾기 at the place line: a step at a place always offers it', async () => {
    const user = await openGuide('kwanjeong');

    expect(footer()).toEqual(['AI로 예약', '퀘스트에 넣기']);
    expect(sheet().getByRole('button', { name: '길찾기' })).toBeVisible();
    await user.press(screen.getByRole('tab', { name: '확인' }));
    expect(footer()).toEqual(['퀘스트에 넣기']);
    expect(sheet().getByRole('button', { name: '길찾기' })).toBeVisible();
  });
});

describe('길찾기', () => {
  // #854's review: the way was drawn behind the sheet at its middle step. A step at a place opens low (P06 ticket
  // 120), so the sheet is raised by hand first.
  it('lowers the sheet, so that the way it draws shows over it', async () => {
    const user = await openGuide('lost-and-found');
    await fireEvent(screen.getByTestId('answer-card-handle'), 'accessibilityAction', {
      nativeEvent: { actionName: 'increment' },
    });
    expect(screen.getByTestId('answer-card-handle')).toHaveProp('accessibilityValue', { text: '중간' });

    await user.press(within(screen.getByTestId('guide-place')).getByRole('button', { name: '길찾기' }));
    await pass(500);

    expect(screen.getByTestId('answer-card-handle')).toHaveProp('accessibilityValue', { text: '작게' });
  });
});

describe('the tabs and headings', () => {
  it('number the tabs of places side by side, as the marks on the map', async () => {
    await openGuide('art-museum');

    expect(within(screen.getByRole('tab', { name: '미술관' })).getByText('1')).toBeVisible();
    expect(within(screen.getByRole('tab', { name: '파워플랜트' })).getByText('2')).toBeVisible();
  });

  it('say a step’s name once: the tab, with no heading that repeats it', async () => {
    const user = await openGuide('thousand-won-meals');
    await pass(100);

    expect(sheet().getAllByText('학생회관')).toHaveLength(1);
    await user.press(screen.getByRole('tab', { name: '윗공대' }));
    expect(sheet().getAllByText('윗공대')).toHaveLength(1);
  });

  it('number nothing on a guide of one step', async () => {
    await openGuide('lost-and-found');

    expect(sheet().queryByText('1')).toBeNull();
  });
});

describe('the content', () => {
  it('gives the art museum’s pages their paragraph, not one line over a blank', async () => {
    await openGuide('art-museum');

    expect(sheet().getByText(/파워플랜트\(68동\)에서 전시를 볼 수 있어요/u)).toBeVisible();
  });

  it('gives every short step a paragraph from its quest: 행정관 셔틀 and 두레 연습실', async () => {
    const user = await openGuide('admin-shuttle');
    expect(sheet().getByText(/메가커피/u)).toBeVisible();
    await user.press(button('새내기 가이드 목록으로'));
    await pass(500);

    await user.press(screen.getByRole('button', { name: '문화·여가' }));
    await user.press(screen.getByRole('button', { name: '두레문예관 연습실 예약하기' }));
    await pass(500);
    await user.press(screen.getByRole('tab', { name: '연습' }));
    expect(sheet().getByText(/재학생 개인도 예약할 수 있어요/u)).toBeVisible();
  });

  // The user on 2026-11-30: "연주대는 포기하자". The trail is its entrance on campus, one step, 연주대 in its words.
  it('keeps the hike to its entrance on campus: one step, no tabs, 연주대 in words, and no line', async () => {
    await openGuide('gwanaksan-engineering-trail');

    expect(screen.queryAllByRole('tab')).toEqual([]);
    expect(sheet().getByText(/연주대까지 올라가요/u)).toBeVisible();
    expect(screen.queryAllByTestId(/^line:tutorial-guide:/u)).toEqual([]);
  });
});
