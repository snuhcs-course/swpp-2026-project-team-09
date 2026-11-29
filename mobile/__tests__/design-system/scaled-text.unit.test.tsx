/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, renderHook, screen } from '@testing-library/react-native';
import { Dimensions } from 'react-native';
import { MAX_FONT_SCALE, Text, useFontScale } from '@/design-system/scaled-text';

// P06 ticket 73: the app's words follow the phone's font size up to a cap, above which rows and columns would break.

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
