/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, renderHook, screen } from '@testing-library/react-native';
import { Dimensions, Platform } from 'react-native';
import { MAX_FONT_SCALE, Text, useFontScale } from '@/design-system/scaled-text';

// P06 ticket 78: the app's words follow the phone's font size up to a cap, above which rows and columns would break.

describe('the app’s Text', () => {
  it('caps the phone’s font scaling', async () => {
    await render(<Text>19:00</Text>);

    expect(screen.getByText('19:00')).toHaveProp('maxFontSizeMultiplier', MAX_FONT_SCALE);
  });

  it('keeps a Text’s own scaling, such as a seat number drawn to a fixed size', async () => {
    await render(<Text allowFontScaling={false}>7193</Text>);

    expect(screen.getByText('7193')).toHaveProp('allowFontScaling', false);
  });
});

// PR 816's review (AhnJinYoung): on Android `maxFontSizeMultiplier` caps the letters but not their line height, so above
// the cap the line height is given at the cap's size.
describe('the app’s Text past the cap on Android', () => {
  const window = Dimensions.get('window');
  const os = Platform.OS;

  afterEach(() => {
    Dimensions.set({ window });
    Platform.OS = os;
  });

  it.each([
    [2, 13],
    [1.3, 20],
    [1, 20],
  ])('at the phone’s scale %s gives a line height of 20 as %s', async (scale, given) => {
    Platform.OS = 'android';
    Dimensions.set({ window: { ...window, fontScale: scale } });

    await render(<Text style={{ fontSize: 15, lineHeight: 20 }}>19:00</Text>);

    expect(screen.getByText('19:00')).toHaveStyle({ lineHeight: given });
  });

  it('draws a Text with no style', async () => {
    Platform.OS = 'android';
    Dimensions.set({ window: { ...window, fontScale: 2 } });

    await render(<Text>지금</Text>);

    expect(screen.getByText('지금')).toBeVisible();
  });

  it('leaves the line height of a Text that does not scale', async () => {
    Platform.OS = 'android';
    Dimensions.set({ window: { ...window, fontScale: 2 } });

    await render(
      <Text allowFontScaling={false} style={{ lineHeight: 20 }}>
        7193
      </Text>,
    );

    expect(screen.getByText('7193')).toHaveStyle({ lineHeight: 20 });
  });
});

describe('useFontScale', () => {
  it.each([
    [1, 1],
    [1.15, 1.15],
    [2, MAX_FONT_SCALE],
  ])('gives the phone’s scale %s as %s', async (phone, given) => {
    const window = Dimensions.get('window');
    Dimensions.set({ window: { ...window, fontScale: phone } });
    try {
      const { result } = await renderHook(() => useFontScale());
      expect(result.current).toBe(given);
    } finally {
      Dimensions.set({ window });
    }
  });
});
