/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { hideKeyboard, KEYBOARD, showKeyboard } from '../support/keyboard';

import { Button } from '@/design-system/button';
import { color, radius } from '@/design-system/tokens';
import { seeThrough } from '@/design-system/see-through';
import { NoticeLine, ToastProvider, useNotReadyToast, useToast, useToastAbove } from '@/design-system/toast';

const SEND = jest.fn<undefined, []>();

function Buttons(): ReactElement {
  const showToast = useToast();
  const showNotReady = useNotReadyToast();
  return (
    <>
      <Button
        onPress={() => {
          showToast('수업을 추가했어요', { icon: 'success' });
        }}
      >
        추가
      </Button>
      <Button onPress={showNotReady}>파티</Button>
      <Button
        onPress={() => {
          showToast('저장하지 못했어요', { icon: 'failure' });
        }}
      >
        저장
      </Button>
      <Button
        onPress={() => {
          showToast('참여를 신청했어요', { icon: 'success', action: { label: '보낸 신청 보기', onPress: SEND } });
        }}
      >
        신청
      </Button>
    </>
  );
}

async function renderButtons(): Promise<void> {
  await render(
    <ToastProvider>
      <Buttons />
    </ToastProvider>,
  );
}

async function pass(ms: number): Promise<void> {
  await act(() => {
    jest.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  SEND.mockClear();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("Notice's look", () => {
  it('is one translucent line of ink at 62%, fully rounded, hugging its words in the middle, two lines at most', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));

    expect(screen.getByTestId('toast-line')).toHaveStyle({
      backgroundColor: seeThrough(color.ink, 0.62),
      borderRadius: radius.full,
      alignSelf: 'center',
    });
    expect(screen.getByText('수업을 추가했어요').props.numberOfLines).toBe(2);
    expect(screen.getByText('수업을 추가했어요')).toHaveStyle({ color: color.surface });
  });

  it('draws the hints over the map and the cards with the same line', async () => {
    await render(<NoticeLine testID="hint" words="손잡이를 올리면 더 볼 수 있어요" />);

    expect(screen.getByTestId('hint')).toHaveStyle({
      backgroundColor: seeThrough(color.ink, 0.62),
      borderRadius: radius.full,
    });
  });
});

describe("Notice's icon", () => {
  it('is none unless the caller says success or failure', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '파티' }));
    expect(screen.queryByTestId(/^toast-icon-/u, { includeHiddenElements: true })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));
    expect(screen.getByTestId('toast-icon-check', { includeHiddenElements: true })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: '저장' }));
    expect(screen.getByTestId('toast-icon-alert', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.queryByTestId('toast-icon-check', { includeHiddenElements: true })).toBeNull();
  });
});

describe("Notice's time", () => {
  it('is 3 seconds for every notice', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));
    await pass(2999);
    expect(screen.getByText('수업을 추가했어요')).toBeOnTheScreen();
    await pass(1);
    expect(screen.queryByText('수업을 추가했어요')).toBeNull();
  });

  it('is 3 seconds with an action too', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '신청' }));
    await pass(2999);
    expect(screen.getByRole('button', { name: '보낸 신청 보기' })).toBeOnTheScreen();
    await pass(1);
    expect(screen.queryByRole('button', { name: '보낸 신청 보기' })).toBeNull();
  });

  it('starts again when the same words are shown again', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));
    await pass(2000);
    await fireEvent.press(screen.getByRole('button', { name: '추가' }));
    await pass(2000);

    expect(screen.getByText('수업을 추가했어요')).toBeOnTheScreen();
  });

  // The fade runs on the native driver, which the tests do not draw: they see where it starts.
  it('fades in from see-through', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));

    expect(screen.getByTestId('toast-layer')).toHaveStyle({ opacity: 0 });
  });
});

describe('Notice, pressed', () => {
  it('goes at once when the line is pressed', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));
    await fireEvent.press(screen.getByTestId('toast-line'));

    expect(screen.queryByText('수업을 추가했어요')).toBeNull();
  });

  it('acts once when its word is pressed, and goes', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '신청' }));
    await fireEvent.press(screen.getByRole('button', { name: '보낸 신청 보기' }));

    expect(SEND).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('참여를 신청했어요')).toBeNull();
  });

  it('does not act when the line beside the word is pressed', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '신청' }));
    await fireEvent.press(screen.getByTestId('toast-line'));

    expect(SEND).not.toHaveBeenCalled();
    expect(screen.queryByText('참여를 신청했어요')).toBeNull();
  });
});

describe('Notice, one at a time', () => {
  it('says that a feature is not ready', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '파티' }));

    expect(screen.getByText('준비 중이에요')).toBeOnTheScreen();
  });

  it('replaces the one before with the new one', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));
    await fireEvent.press(screen.getByRole('button', { name: '파티' }));

    expect(screen.queryByText('수업을 추가했어요')).toBeNull();
    expect(screen.getByText('준비 중이에요')).toBeOnTheScreen();
  });
});

function ScreenWithNavigation(): ReactElement {
  useToastAbove(65);
  return <Buttons />;
}

function Narrow(): ReactElement {
  useToastAbove(65, true, 72);
  return <Buttons />;
}

describe("Notice's place", () => {
  it('is just above the bottom of a screen with nothing fixed there, its words in the middle', async () => {
    await renderButtons();

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));

    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 24, left: 16, right: 16, alignItems: 'center' });
  });

  it('is at the height a screen claims, over the phone’s own bar', async () => {
    await render(
      <SafeAreaInsetsContext value={{ top: 0, right: 0, bottom: 34, left: 0 }}>
        <ToastProvider>
          <ScreenWithNavigation />
        </ToastProvider>
      </SafeAreaInsetsContext>,
    );

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));

    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 34 + 65 });
  });

  it('keeps to the sides a screen claims', async () => {
    await render(
      <ToastProvider>
        <Narrow />
      </ToastProvider>,
    );

    await fireEvent.press(screen.getByRole('button', { name: '추가' }));

    expect(screen.getByTestId('toast-layer')).toHaveStyle({ left: 72, right: 72 });
  });
});

describe("Notice's place over the keyboard", () => {
  it('stands on the keyboard while it is up, and comes back down with it', async () => {
    await render(
      <SafeAreaInsetsContext value={{ top: 0, right: 0, bottom: 34, left: 0 }}>
        <ToastProvider>
          <ScreenWithNavigation />
        </ToastProvider>
      </SafeAreaInsetsContext>,
    );
    await fireEvent.press(screen.getByRole('button', { name: '추가' }));

    await showKeyboard(KEYBOARD);
    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: KEYBOARD + 65 });

    await hideKeyboard();
    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 34 + 65 });
  });
});

function Tab({ height, inFront }: { height: number; inFront: boolean }): ReactElement {
  useToastAbove(height, inFront);
  return <></>;
}

function tabs(front: 'map' | 'other'): ReactElement {
  return (
    <ToastProvider>
      <Tab height={134} inFront={front === 'map'} />
      <Tab height={72} inFront={front === 'other'} />
      <Buttons />
    </ToastProvider>
  );
}

describe("Notice's place among screens that stay mounted", () => {
  it('follows the screen in front, and not one behind it', async () => {
    await render(tabs('map'));
    await fireEvent.press(screen.getByRole('button', { name: '추가' }));
    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 134 });

    await screen.rerender(tabs('other'));
    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 72 });

    await screen.rerender(tabs('map'));
    expect(screen.getByTestId('toast-layer')).toHaveStyle({ bottom: 134 });
  });
});
