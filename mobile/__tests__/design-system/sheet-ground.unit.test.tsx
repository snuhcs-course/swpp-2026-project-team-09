/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, userEvent } from '@testing-library/react-native';
import { type ReactElement, useState } from 'react';
import { Pressable, Text } from 'react-native';

import { BottomSheet } from '@/design-system/bottom-sheet';
import { OverlayHost } from '@/design-system/overlay';
import { SurfaceBehind } from '@/design-system/surface-behind';
import { color, glass } from '@/design-system/tokens';

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const ignore = (): void => undefined;

// A sheet, and a second sheet its content opens, as the event's sheet opens the place on the map.
function Sheets(): ReactElement {
  const [inner, setInner] = useState(false);
  return (
    <BottomSheet label="행사" onClose={ignore} open testID="outer">
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          setInner(true);
        }}
      >
        <Text>장소</Text>
      </Pressable>
      <BottomSheet label="장소" onClose={ignore} open={inner} testID="inner">
        <Text>지도</Text>
      </BottomSheet>
    </BottomSheet>
  );
}

describe("A sheet's surface, by what lies behind it", () => {
  it('is opaque white over a list or a screen, as from the 파티 or 행사 tab', async () => {
    await render(
      <OverlayHost>
        <Sheets />
      </OverlayHost>,
    );

    expect(screen.getByTestId('outer')).toHaveStyle({ backgroundColor: color.surface });
  });

  it('is the glass panel over the map', async () => {
    await render(
      <OverlayHost>
        <SurfaceBehind value="map">
          <Sheets />
        </SurfaceBehind>
      </OverlayHost>,
    );

    expect(screen.getByTestId('outer')).toHaveStyle({ backgroundColor: glass.panel.ground });
  });

  it('keeps the glass for a sheet opened from a sheet over the map, though both are drawn in the overlay', async () => {
    await render(
      <OverlayHost>
        <SurfaceBehind value="map">
          <Sheets />
        </SurfaceBehind>
      </OverlayHost>,
    );

    await userEvent.press(screen.getByRole('button', { name: '장소' }));

    expect(screen.getByTestId('inner')).toHaveStyle({ backgroundColor: glass.panel.ground });
  });
});
