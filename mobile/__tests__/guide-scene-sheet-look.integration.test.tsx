/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { StyleSheet, type TextStyle } from 'react-native';
import { fireEvent, within } from '@testing-library/react-native';
import { screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { button, layStage } from './support/lists';
import { LIST, openAsFreshman, openGuide, PILL, pressAndWait, rowName, TO_LIST } from './support/tutorial';
import { tutorialCategoryTone } from '@/design-system';

// A guide's scene sheet keeps the app's own look (the user's words of 2026-12-01, P06 ticket 146): what is pressed is
// navy, 길찾기 is the navy "길찾기 ›" at the end of the place line, the footer is the shared button row with 퀘스트에 넣기
// its one navy main button. The chosen step tab is the guide's rose on its soft ground, as the step's mark on the map is
// (the user's choice of 2026-12-01): nothing else in the sheet is rose.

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

type ReactTestInstance = ReturnType<typeof screen.getByTestId>;

const ROSE = new Set([tutorialCategoryTone.ink, tutorialCategoryTone.soft].map((one) => one.toLowerCase()));

// A part's style, flattened.
function styleOf(node: ReactTestInstance): TextStyle {
  const style: unknown = node.props.style;
  return StyleSheet.flatten<TextStyle>(Array.isArray(style) ? style : [style]);
}

// Every colour a part of `node` is drawn in: its style's and its icon's.
function coloursIn(node: ReactTestInstance): string[] {
  const { color: ink, backgroundColor, borderColor } = styleOf(node);
  const props: Record<string, unknown> = node.props;
  const own: unknown[] = [ink, backgroundColor, borderColor, props.color, props.stroke, props.fill];
  const children = node.children.flatMap((child: ReactTestInstance | string) =>
    typeof child === 'string' ? [] : coloursIn(child),
  );
  return [...own.flatMap((one) => (typeof one === 'string' ? [one.toLowerCase()] : [])), ...children];
}

describe("a guide's scene sheet", () => {
  it('holds no rose but in its chosen step tab, its footer included', async () => {
    await openGuide('thousand-won-meals');

    const drawn = coloursIn(screen.getByTestId('tutorial-guide'));
    const chosen = coloursIn(screen.getByRole('tab', { selected: true }));
    expect(drawn.filter((one) => ROSE.has(one))).toEqual(chosen.filter((one) => ROSE.has(one)));
  });

  it("draws the chosen step tab in the guide's rose on its soft ground, its number as the map's mark", async () => {
    await openGuide('thousand-won-meals');

    const tab = screen.getByRole('tab', { name: '학생회관' });
    expect(styleOf(tab).backgroundColor).toBe(tutorialCategoryTone.soft);
    expect(styleOf(within(tab).getByText('1')).backgroundColor).toBe(tutorialCategoryTone.ink);
    expect(styleOf(within(tab).getByText('학생회관')).color).toBe(tutorialCategoryTone.ink);
  });
});

describe("a guide's scene place line", () => {
  // The map cards' place line (#946's `CardFacts`): the pin, the place's name and building, and "길찾기 ›" at its end.
  it("puts 길찾기 at the end of the place line, the cards' own, and 퀘스트에 넣기 alone in the footer", async () => {
    await openGuide('lost-and-found');

    const place = within(screen.getByTestId('guide-place'));
    expect(place.getByTestId('card-fact')).toHaveProp('accessibilityLabel', '분실물센터 · 101동 1층 · 국민은행 옆');
    expect(place.getByTestId('route-link')).toBeVisible();
    expect(place.getByRole('button', { name: '길찾기' })).toBeVisible();
    const footer = within(screen.getByTestId('guide-actions'));
    expect(footer.getAllByRole('button')).toHaveLength(1);
    expect(footer.getByRole('button', { name: '퀘스트에 넣기' })).toBeVisible();
  });

  it('names the place of a step of places side by side, and has no place line at a step without a place', async () => {
    const user = await openGuide('thousand-won-meals');
    expect(within(screen.getByTestId('guide-place')).getByTestId('card-fact')).toHaveProp(
      'accessibilityLabel',
      '학생회관 · 63동',
    );

    await user.press(screen.getByRole('button', { name: TO_LIST }));
    await pressAndWait(user, rowName('laptop-rental'));

    expect(screen.queryByTestId('guide-place')).toBeNull();
  });

  it("keeps a step's other button beside 퀘스트에 넣기", async () => {
    await openGuide('kwanjeong');

    const footer = within(screen.getByTestId('guide-actions'));
    expect(footer.getAllByRole('button')).toHaveLength(2);
    expect(footer.getByRole('button', { name: 'AI로 예약' })).toBeVisible();
    expect(footer.getByRole('button', { name: '퀘스트에 넣기' })).toBeVisible();
  });
});

// The band's height over the footer at low, once the body and its first line are laid out.
// The band's height as drawn now, 0 for none.
function bandNow(): number {
  const drawn = screen.queryByTestId('answer-card-band');
  const style: unknown = drawn?.props.style;
  return drawn === null ? 0 : Number(StyleSheet.flatten<TextStyle>(Array.isArray(style) ? style : [style]).height);
}

async function band(firstLineAt: number): Promise<number> {
  await fireEvent(screen.getByTestId('guide-body'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: 358, height: 300 } },
  });
  await fireEvent(screen.getByTestId('guide-first-line'), 'layout', {
    nativeEvent: { layout: { x: 0, y: firstLineAt, width: 358, height: 10 } },
  });
  const style: unknown = screen.getByTestId('answer-card-band').props.style;
  return Number(StyleSheet.flatten<TextStyle>(Array.isArray(style) ? style : [style]).height);
}

// At low, the sheet ends on a whole row (the orchestrator's design check of #967): the band over the footer hides what
// shows of the row under the step's first line, the place line, so that no cell shows cut by the footer.
describe("a scene sheet's low", () => {
  it('hides what shows under the first line', async () => {
    await openGuide('lost-and-found');
    await layStage(390, 760);

    const higher = await band(0);
    const lower = await band(10);

    expect(higher - lower).toBeCloseTo(10, 0);
  });

  // #967's review (19:09): at the next tab whose first line has the same frame no layout came, so its end was never
  // measured there and the band fell back to the line band over the place line. The line is laid out again per step.
  it('lays the first line out again at each tab', async () => {
    const user = await openGuide('thousand-won-meals');
    const before = screen.getByTestId('guide-first-line');

    await user.press(screen.getByRole('tab', { name: '윗공대' }));

    expect(screen.getByTestId('guide-first-line')).not.toBe(before);
  });

  // #967's review: the first line's end was never taken back, so the next item with none kept it, and the band hid
  // what that item showed at low.
  it("keeps no first line's end into an item that has none", async () => {
    const user = await openGuide('lost-and-found');
    await layStage(390, 760);
    const lines = bandNow();
    await band(0);

    await user.press(button(TO_LIST));
    await pressAndWait(user, rowName('s-card'));

    expect(bandNow()).toBe(lines);
  });
});

// #967's review: a step or a spot with no place on the map still says where it is, on the same line with no 길찾기.
describe('a place line without a way there', () => {
  it("names 상담's 공존, a spot with no place, without 길찾기", async () => {
    const user = await openGuide('counseling-center');
    await user.press(screen.getByRole('tab', { name: '단과대' }));
    await user.press(button('공존'));

    const place = within(screen.getByTestId('guide-place'));
    expect(place.getByTestId('card-fact')).toHaveProp('accessibilityLabel', '공존 · 공대 학생복지공간');
    expect(place.queryByTestId('route-link')).toBeNull();
  });

  // The list's category tabs are the guide's too: its rose on its soft ground (the user's phone, 2026-12-02).
  it("draws the list's chosen category tab in the guide's rose on its soft ground", async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, PILL);

    const tab = within(screen.getByLabelText(LIST)).getByRole('button', { selected: true });
    expect(styleOf(tab).backgroundColor).toBe(tutorialCategoryTone.soft);
    expect(styleOf(within(tab).getByText(/./u)).color).toBe(tutorialCategoryTone.ink);
  });
});
