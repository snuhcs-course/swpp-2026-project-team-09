/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { hideKeyboard, KEYBOARD, showKeyboard } from '../support/keyboard';

import { Button } from '@/design-system/button';
import { color } from '@/design-system/tokens';
import { FullScreenPanel } from '@/design-system/full-screen-panel';

// As on Android, where nothing blurs the map: a screen on glass is the `screen` level's white.
jest.mock('expo-glass-effect', () => ({
  isLiquidGlassAvailable: (): boolean => false,
  isGlassEffectAPIAvailable: (): boolean => false,
  GlassView: (): null => null,
}));

async function renderForm(footerHidesForKeyboard = false): Promise<void> {
  await render(
    <FullScreenPanel
      footer={
        <Button full size="lg">
          저장
        </Button>
      }
      footerHidesForKeyboard={footerHidesForKeyboard}
      leave={{ kind: 'back', onPress: jest.fn<void, []>() }}
      title="파티 만들기"
    >
      <Text>제목</Text>
    </FullScreenPanel>,
  );
}

describe('FullScreenPanel', () => {
  it('has an app bar with its way out, what stays under it, the body and the footer', async () => {
    const onClose = jest.fn<void, []>();
    await render(
      <FullScreenPanel
        footer={
          <Button full size="lg">
            저장
          </Button>
        }
        leave={{ kind: 'back', onPress: onClose }}
        title="프로필 편집"
        under={<Text>기본 정보</Text>}
      >
        <Text>이름</Text>
      </FullScreenPanel>,
    );

    expect(screen.getByRole('header', { name: '프로필 편집' })).toBeVisible();
    expect(screen.getByText('기본 정보')).toBeVisible();
    expect(screen.getByText('이름')).toBeVisible();
    expect(screen.getByRole('button', { name: '저장' })).toBeVisible();
    await userEvent.press(screen.getByRole('button', { name: '뒤로' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ends at the keyboard while it is up, its footer right above it, and comes back down with it', async () => {
    await renderForm();

    await showKeyboard(KEYBOARD);
    expect(screen.getByTestId('full-screen-panel')).toHaveStyle({ paddingBottom: KEYBOARD });
    expect(screen.getByRole('button', { name: '저장' })).toBeVisible();

    await hideKeyboard();
    expect(screen.getByTestId('full-screen-panel')).toHaveStyle({ paddingBottom: 0 });
    expect(screen.getByRole('button', { name: '저장' })).toBeVisible();
  });

  it('puts away a footer nobody needs while typing, until the keyboard goes down', async () => {
    await renderForm(true);

    await showKeyboard(KEYBOARD);
    expect(screen.queryByRole('button', { name: '저장' })).toBeNull();

    await hideKeyboard();
    expect(screen.getByRole('button', { name: '저장' })).toBeVisible();
  });
});

describe('FullScreenPanel on glass', () => {
  it('lies on the glass panel, with no white of its own, when it is shown over the map', async () => {
    await render(
      <FullScreenPanel glass leave={{ kind: 'close', onPress: jest.fn<void, []>() }} title="퀘스트">
        <Text>자료구조</Text>
      </FullScreenPanel>,
    );

    // Without Liquid Glass, as on Android, the screen is the panel's white at 90% (A04-08, P06-170).
    expect(screen.getByTestId('full-screen-panel')).toHaveStyle({ backgroundColor: 'rgba(255, 255, 255, 0.9)' });
    expect(screen.getByText('자료구조')).toBeVisible();
  });
});

// The rule under a full screen's head, as the tabs' heads and the sheets' heads draw it: the border token, 1 thick,
// across the whole width. Every kind of head has it, and once: a grey body does not draw a second one over itself.
describe("FullScreenPanel's head rule", () => {
  const RULE = { borderBottomWidth: 1, borderBottomColor: color.border };

  it.each([
    ['a screen pushed from the right', { leave: { kind: 'back', onPress: jest.fn<void, []>() } }],
    ['a screen come up from the bottom', { leave: { kind: 'close', onPress: jest.fn<void, []>() } }],
    ['a tab-like head', { leave: { kind: 'close', onPress: jest.fn<void, []>() }, tabHead: true }],
    ['a screen over the map', { leave: { kind: 'close', onPress: jest.fn<void, []>() }, glass: true }],
    [
      'a search field under its head',
      { leave: { kind: 'back', onPress: jest.fn<void, []>() }, under: <Text>검색</Text> },
    ],
  ] as const)('draws the rule under the head of %s', async (_case, props) => {
    await render(
      <FullScreenPanel {...props} title="친구">
        <Text>목록</Text>
      </FullScreenPanel>,
    );

    expect(screen.getByTestId('app-bar')).toHaveStyle(RULE);
  });

  it('draws it once on a grey body, which has no line of its own over it', async () => {
    await render(
      <FullScreenPanel leave={{ kind: 'back', onPress: jest.fn<void, []>() }} subtle title="알림">
        <Text>목록</Text>
      </FullScreenPanel>,
    );

    expect(screen.getByTestId('app-bar')).toHaveStyle(RULE);
    expect(screen.getByTestId('full-screen-panel-body')).not.toHaveStyle({ borderTopWidth: 1 });
  });
});
