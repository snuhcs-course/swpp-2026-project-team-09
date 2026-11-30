/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { screen as found, within } from '@testing-library/react-native';
import { holdBackButton } from './support/back';
import { pass, screen, startApp } from './support/app';
import { button, findButton, LAYERS } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { FRIEND, NOT_READY, press } from './support/markers';
import { startFresh } from './support/mocks';
import { GUIDE_TILE, LIST } from './support/tutorial';

// The 편의기능 stack of the `MainLayers` frame, against the mocks.

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const STACK = '편의기능 레이어';
const SCRIM = '편의기능 레이어 닫기';

function toggle(name: string): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('togglebutton', { name });
}

function stack(): ReturnType<typeof screen.queryByLabelText> {
  return screen.queryByLabelText(STACK);
}

// The app closed for good and started again, over what the phone keeps.
async function restart(): Promise<void> {
  await screen.unmount();
  await startApp();
  await pass(1000);
  await pass(500);
}

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('the 편의기능 button', () => {
  it('opens and closes the stack, and says whether it is open', async () => {
    const user = await openMain();
    expect(button(LAYERS)).toBeCollapsed();
    expect(stack()).toBeNull();

    await press(user, LAYERS);
    expect(button(LAYERS)).toBeExpanded();
    expect(stack()).toBeVisible();

    await press(user, LAYERS);
    expect(button(LAYERS)).toBeCollapsed();
    expect(stack()).toBeNull();
  });

  it('is navy while the stack is open and white otherwise', async () => {
    const user = await openMain();
    expect(button(LAYERS)).toHaveStyle({ backgroundColor: '#FFFFFF' });

    await press(user, LAYERS);

    expect(button(LAYERS)).toHaveStyle({ backgroundColor: '#001A72' });
  });

  it('shows a dot in the colour of each layer that is on', async () => {
    const user = await openMain();
    expect(found.queryAllByTestId('layer-dot', { includeHiddenElements: true })).toHaveLength(0);

    await press(user, LAYERS);
    await user.press(toggle('식당 켜기'));

    const dots = found.getAllByTestId('layer-dot', { includeHiddenElements: true });
    expect(dots).toHaveLength(1);
    expect(dots[0]).toHaveStyle({ width: 5, height: 5, backgroundColor: '#C4452C' });
  });
});

describe('the stack', () => {
  it('holds 식당, 셔틀버스 and 공부공간 from the bottom up, off, and no 메뉴 tile', async () => {
    const user = await openMain();
    await press(user, LAYERS);

    expect(toggle('식당 켜기')).toHaveTextContent('식당OFF');
    expect(toggle('셔틀버스 켜기')).toHaveTextContent('셔틀버스OFF');
    expect(toggle('공부공간 켜기')).toHaveTextContent('공부공간OFF');
    expect(toggle('식당 켜기')).toHaveProp('accessibilityState', { checked: false });
    expect(findButton('메뉴 보기')).toBeNull();
    expect(screen.queryByText('메뉴')).toBeNull();
    expect(stack()).toHaveStyle({ flexDirection: 'column-reverse' });
    const names = screen
      .getAllByRole('togglebutton')
      .map((element) => String(element.props.accessibilityLabel))
      .filter((name) => ['식당 켜기', '셔틀버스 켜기', '공부공간 켜기'].includes(name));
    expect(names).toEqual(['식당 켜기', '셔틀버스 켜기', '공부공간 켜기']);
  });

  it('turns 공부공간 on and off, filled with its colour while it is on', async () => {
    const user = await openMain();
    await press(user, LAYERS);

    await user.press(toggle('공부공간 켜기'));
    expect(toggle('공부공간 끄기')).toHaveTextContent('공부공간ON');
    expect(toggle('공부공간 끄기')).toHaveStyle({ backgroundColor: '#0369A1' });
    expect(found.getByTestId('layer-dot', { includeHiddenElements: true })).toHaveStyle({ backgroundColor: '#0369A1' });

    await user.press(toggle('공부공간 끄기'));
    expect(toggle('공부공간 켜기')).toHaveTextContent('공부공간OFF');
  });

  it('turns 식당 on and off, filled with its colour while it is on', async () => {
    const user = await openMain();
    await press(user, LAYERS);
    expect(toggle('식당 켜기')).toHaveStyle({ backgroundColor: '#F5F6F9' });

    await user.press(toggle('식당 켜기'));
    expect(toggle('식당 끄기')).toHaveTextContent('식당ON');
    expect(toggle('식당 끄기')).toHaveProp('accessibilityState', { checked: true });
    expect(toggle('식당 끄기')).toHaveStyle({ backgroundColor: '#C4452C' });

    await user.press(toggle('식당 끄기'));
    expect(toggle('식당 켜기')).toHaveTextContent('식당OFF');
  });
});

describe('the 셔틀버스 toggle', () => {
  it('turns 셔틀버스 on and off, with its dot under the button while it is on', async () => {
    const user = await openMain();
    await press(user, LAYERS);

    await user.press(toggle('셔틀버스 켜기'));
    expect(toggle('셔틀버스 끄기')).toHaveTextContent('셔틀버스ON');
    expect(toggle('셔틀버스 끄기')).toHaveStyle({ backgroundColor: '#6B46C1' });
    expect(found.getByTestId('layer-dot', { includeHiddenElements: true })).toHaveStyle({ backgroundColor: '#6B46C1' });
    expect(screen.queryByText(NOT_READY)).toBeNull();

    await user.press(toggle('셔틀버스 끄기'));
    expect(toggle('셔틀버스 켜기')).toHaveTextContent('셔틀버스OFF');
    expect(found.queryByTestId('layer-dot', { includeHiddenElements: true })).toBeNull();
  });

  it('appears without rising where the phone asks for less motion', async () => {
    const user = await openMain();

    await press(user, LAYERS);

    expect(stack()).toHaveStyle({ opacity: 1, transform: [{ translateY: 0 }] });
  });
});

describe('the stack, open', () => {
  it('is closed by the scrim over the map', async () => {
    const user = await openMain();
    await press(user, LAYERS);

    await press(user, SCRIM);

    expect(stack()).toBeNull();
    expect(findButton(SCRIM)).toBeNull();
  });

  it('hides the zoom control while it is open', async () => {
    const user = await openMain();
    await press(user, LAYERS);
    expect(findButton('확대')).toBeNull();

    await press(user, SCRIM);
    expect(button('확대')).toBeVisible();
  });

  it("is closed by Android's back button, before anything under it", async () => {
    const back = holdBackButton();
    const user = await openMain();
    await press(user, LAYERS);

    expect(await back()).toBe(true);
    expect(stack()).toBeNull();
    expect(await back()).toBe(false);
  });

  it('keeps its layers on across a visit to another tab', async () => {
    const user = await openMain();
    await press(user, LAYERS);
    await user.press(toggle('식당 켜기'));
    await press(user, SCRIM);

    await user.press(screen.getByRole('tab', { name: '행사' }));
    await user.press(screen.getByRole('tab', { name: '지도' }));
    await press(user, LAYERS);

    expect(toggle('식당 끄기')).toHaveTextContent('식당ON');
  });
});

describe('the layers, when the app starts again', () => {
  it('are as the User left them (P06 ticket 03)', async () => {
    const user = await openMain();
    await press(user, LAYERS);
    await user.press(toggle('공부공간 켜기'));
    await user.press(toggle('셔틀버스 켜기'));

    await restart();
    await press(user, LAYERS);

    expect(toggle('공부공간 끄기')).toHaveTextContent('공부공간ON');
    expect(toggle('셔틀버스 끄기')).toHaveTextContent('셔틀버스ON');
    expect(toggle('식당 켜기')).toHaveTextContent('식당OFF');
    expect(found.getAllByTestId('layer-dot', { includeHiddenElements: true })).toHaveLength(2);
  });

  it('stay off once turned off again', async () => {
    const user = await openMain();
    await press(user, LAYERS);
    await user.press(toggle('식당 켜기'));
    await user.press(toggle('식당 끄기'));

    await restart();
    await press(user, LAYERS);

    expect(toggle('식당 켜기')).toHaveTextContent('식당OFF');
  });
});

// The 새내기 가이드's tile at the stack's top (P06 ticket 124): it opens, it does not toggle.
describe("the stack's 가이드 tile", () => {
  it('stands at the top, above 공부공간, a button that says 열기', async () => {
    const user = await openMain();
    await press(user, LAYERS);

    expect(button(GUIDE_TILE)).toHaveTextContent('가이드열기');
    expect(button(GUIDE_TILE)).not.toHaveProp('accessibilityState', expect.objectContaining({ checked: false }));
    const names = within(screen.getByLabelText(STACK))
      .getAllByText(/^(?:식당|셔틀버스|공부공간|가이드)$/u)
      .map((element) => String(element.props.children));
    expect(names).toEqual(['식당', '셔틀버스', '공부공간', '가이드']);
  });

  it("closes the stack and opens the guide's list on its first category", async () => {
    const user = await openMain();
    await press(user, LAYERS);

    await press(user, GUIDE_TILE);
    await pass(500);

    expect(stack()).toBeNull();
    const list = screen.getByLabelText(LIST);
    expect(within(list).getByRole('button', { name: '생활' })).toBeSelected();
    await user.press(within(list).getByRole('button', { name: '닫기' }));
    await pass(500);
    expect(button(LAYERS)).toBeCollapsed();
    expect(stack()).toBeNull();
  });

  it('draws no dot under the 편의기능 button', async () => {
    const user = await openMain();
    await press(user, LAYERS);
    await press(user, GUIDE_TILE);
    await pass(500);

    expect(found.queryAllByTestId('layer-dot')).toHaveLength(0);
  });
});

describe('the stack while a card is open', () => {
  it('is not shown with its button while a card at the bottom is open', async () => {
    const user = await openMain();

    await press(user, FRIEND);

    expect(findButton(LAYERS)).toBeNull();
  });
});
