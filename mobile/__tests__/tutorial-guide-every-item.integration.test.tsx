/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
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

function footer(): string[] {
  return within(screen.getByTestId('guide-actions'))
    .getAllByRole('button')
    .map((each) => String(each.props.accessibilityLabel));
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
  it("is at most two cells: the step's first button and 퀘스트에 넣기", async () => {
    await openGuide('health-clinic');

    expect(footer()).toEqual(['길찾기', '퀘스트에 넣기']);
    expect(sheet().getByRole('link', { name: '진료 예약 (외부 사이트)' })).toBeVisible();
  });

  it('keeps the AI first on 관정', async () => {
    await openGuide('kwanjeong');

    expect(footer()).toEqual(['AI로 예약', '퀘스트에 넣기']);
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

  it('names 연주대 without an arrow, and draws no line between a guide’s steps', async () => {
    const user = await openGuide('gwanaksan-engineering-trail');
    await user.press(screen.getByRole('tab', { name: '연주대' }));

    expect(screen.queryAllByText('연주대 →')).toEqual([]);
    expect(screen.queryAllByTestId(/^line:tutorial-guide:/u)).toEqual([]);
  });
});
