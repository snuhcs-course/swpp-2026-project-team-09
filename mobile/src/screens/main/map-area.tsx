/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space } from '@/design-system';
import { TourRegion } from '@/features/tour/anchors';
import { BUTTON_ROW, LISTS, listsTop } from './layout';

// The map between the lists' heads and the row of buttons over the input, which the Tour (P09) lights first: once the
// map has come to rest, so that a map still starting is never lit. It stands in the stage, under the status bar.
export function MapArea({ shown }: { shown: boolean }): ReactElement {
  const { top } = useSafeAreaInsets();
  const style = {
    left: space[3],
    right: space[3],
    top: top + listsTop(top) + LISTS.header + LISTS.gap,
    bottom: BUTTON_ROW.bottom + BUTTON_ROW.height + space[3],
  };
  return <TourRegion name="map.area" shown={shown} style={style} />;
}
