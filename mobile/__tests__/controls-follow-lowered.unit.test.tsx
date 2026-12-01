/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import { getAnimatedStyle, makeMutable } from 'react-native-reanimated';
import { CARD_DROP } from '@/screens/main/layout';
import { type LayerStack, LayerControls } from '@/screens/main/layers';
import { LoweredSlide } from '@/screens/main/lowered-away';
import { ZoomControl } from '@/screens/main/zoom-control';

// The user's phone (2026-11-30): with the chat bar put away, the zoom stack and the layers button stayed where they
// stood over it, a tall empty band under them. They come down with the bar's own slide, by the room the input takes
// over the navigation, as an open card does (P06 ticket 81), and go back up with it.

jest.mock('@/storage/map-layers', () => ({
  readMapLayers: (): Promise<null> => Promise.resolve(null),
  keepMapLayers: (): Promise<void> => Promise.resolve(),
}));

const noop = (): void => undefined;

const STACK: LayerStack = {
  layers: { dining: false, shuttle: false, study: false },
  open: false,
  toggleOpen: noop,
  close: noop,
  toggleDining: noop,
  toggleShuttle: noop,
  toggleStudy: noop,
  turnOn: noop,
};

function moved(testID: string): unknown {
  const style: unknown = getAnimatedStyle(screen.getByTestId(testID));
  return style;
}

async function controlsAt(slide: number): Promise<void> {
  await render(
    <LoweredSlide value={makeMutable(slide)}>
      <ZoomControl onMyPosition={noop} onZoomIn={noop} onZoomOut={noop} />
      <LayerControls guide={{ on: false, busy: false, onPress: noop }} stack={STACK} />
    </LoweredSlide>,
  );
}

describe("the map's right-bottom controls", () => {
  it('come down by the input’s room once the chat bar is put away', async () => {
    await controlsAt(1);

    expect(moved('zoom-follows')).toMatchObject({ transform: [{ translateY: CARD_DROP }] });
    expect(moved('layers-follows')).toMatchObject({ transform: [{ translateY: CARD_DROP }] });
  });

  it('stand where they stood while the chat bar is up', async () => {
    await controlsAt(0);

    expect(moved('zoom-follows')).toMatchObject({ transform: [{ translateY: 0 }] });
    expect(moved('layers-follows')).toMatchObject({ transform: [{ translateY: 0 }] });
  });
});
