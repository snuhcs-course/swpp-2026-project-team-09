/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-25  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import type * as React from 'react';
import type * as ReactNative from 'react-native';
import { StyleSheet, Text, type ViewProps, type ViewStyle } from 'react-native';

import { Glass, GLASS_LEVELS } from '@/design-system/glass';
import { color, glass } from '@/design-system/tokens';

// Whether the phone has the system's Liquid Glass (iOS 26 and later), which blurs what is behind a panel.
let mockLiquidGlass = false;

jest.mock('expo-glass-effect', () => {
  const { createElement } = jest.requireActual<typeof React>('react');
  const { View } = jest.requireActual<typeof ReactNative>('react-native');
  return {
    isLiquidGlassAvailable: (): boolean => mockLiquidGlass,
    isGlassEffectAPIAvailable: (): boolean => true,
    GlassView: (props: ViewProps): React.ReactElement => createElement(View, { ...props, testID: 'liquid-glass' }),
  };
});

afterEach(() => {
  mockLiquidGlass = false;
});

function styleOf(testId: string): ViewStyle {
  const style: unknown = screen.getByTestId(testId).props.style;
  return StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
}

// The ground a level draws.
function groundOf(level: (typeof GLASS_LEVELS)[number]): string {
  return String(styleOf(level).backgroundColor);
}

describe('Glass', () => {
  // P06-170: every surface over the map, a panel or a whole screen, is the same white at 90%; a chip inside it is solid
  // white; the map's own chips, a field and a dark chip stay see-through, each its own.
  it('draws the panel ground for a panel and a screen alike, solid white inside, and a see-through ground for the rest', async () => {
    await render(
      <>
        {GLASS_LEVELS.map((level) => (
          <Glass key={level} level={level} testID={level} />
        ))}
      </>,
    );

    expect(groundOf('panel')).toBe('rgba(255, 255, 255, 0.9)');
    expect(groundOf('screen')).toBe(groundOf('panel'));
    expect(groundOf('inner')).toBe(color.surface);
    const rest = GLASS_LEVELS.filter((level) => !['panel', 'screen', 'inner'].includes(level)).map((level) =>
      groundOf(level),
    );
    expect(new Set(rest).size).toBe(rest.length);
    for (const one of rest) {
      expect(one).toMatch(/^rgba\(.*, 0\.\d+\)$/u);
    }
  });

  it("keeps the caller's layout and its own ground", async () => {
    await render(
      <Glass level="panel" style={{ padding: 12, borderRadius: 24, backgroundColor: 'red' }} testID="panel">
        <Text>학생회관식당</Text>
      </Glass>,
    );

    const style = styleOf('panel');
    expect(style).toMatchObject({ padding: 12, borderRadius: 24 });
    expect(style.backgroundColor).not.toBe('red');
    expect(screen.getByText('학생회관식당')).toBeVisible();
  });
});

describe('Glass at the panel level', () => {
  it('blurs behind a panel where the phone has Liquid Glass, with no white over the blur', async () => {
    mockLiquidGlass = true;
    await render(
      <Glass level="panel" style={{ borderRadius: 24 }} testID="panel">
        <Text>학생회관식당</Text>
      </Glass>,
    );

    expect(styleOf('panel').backgroundColor).toBe('transparent');
    expect(styleOf('liquid-glass')).toMatchObject({ position: 'absolute', borderRadius: 24 });
    expect(screen.getByText('학생회관식당')).toBeVisible();
  });

  it('draws a dense white and no blur where the phone has no Liquid Glass, as on Android', async () => {
    await render(<Glass level="panel" testID="panel" />);

    expect(styleOf('panel').backgroundColor).toBe(glass.panel.ground);
    expect(screen.queryByTestId('liquid-glass')).toBeNull();
  });

  it('blurs only a panel and a whole screen', async () => {
    mockLiquidGlass = true;
    await render(
      <>
        {GLASS_LEVELS.filter((level) => level !== 'panel' && level !== 'screen').map((level) => (
          <Glass key={level} level={level} testID={level} />
        ))}
      </>,
    );

    expect(screen.queryByTestId('liquid-glass')).toBeNull();
  });

  it("rounds the blur as the panel's corners are, a bottom sheet's top corners alone included", async () => {
    mockLiquidGlass = true;
    await render(<Glass level="panel" style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20 }} testID="sheet" />);

    for (const layer of ['liquid-glass', 'glass-line']) {
      expect(styleOf(layer)).toMatchObject({ borderTopLeftRadius: 20, borderTopRightRadius: 20 });
    }
  });
});

describe('Glass at the screen level', () => {
  it('blurs behind a whole screen where the phone has Liquid Glass, with no white over the blur', async () => {
    mockLiquidGlass = true;
    await render(<Glass level="screen" testID="screen" />);

    expect(styleOf('screen').backgroundColor).toBe('transparent');
    expect(screen.getByTestId('liquid-glass')).toBeTruthy();
  });

  it("draws a panel's white at 90%, and no blur where the phone has no Liquid Glass", async () => {
    await render(<Glass level="screen" testID="screen" />);

    expect(styleOf('screen').backgroundColor).toBe(glass.screen.ground);
    expect(glass.screen.ground).toBe('rgba(255, 255, 255, 0.9)');
    expect(screen.queryByTestId('liquid-glass')).toBeNull();
  });
});
