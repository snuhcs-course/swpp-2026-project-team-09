/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { storyMemberAt } from '@/api/practice-story';
import { inView, type MapCamera, type Size } from '@/map';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space } from '@/design-system';
import { TourRegion } from '@/features/tour/anchors';
import { BUTTON_ROW, LISTS, listsTop } from './layout';

// The map between the lists' heads and the row of buttons over the input, which the Tour (P09) lights first: once the
// map has come to rest, so that a map still starting is never lit. It stands in the stage, under the status bar.
export function MapArea({
  shown,
  camera,
  size,
}: {
  shown: boolean;
  camera: MapCamera | null;
  size: Size;
}): ReactElement {
  const { top } = useSafeAreaInsets();
  const area = {
    left: space[3],
    right: space[3],
    top: top + listsTop(top) + LISTS.header + LISTS.gap,
    bottom: BUTTON_ROW.bottom + BUTTON_ROW.height + space[3],
  };
  return (
    <>
      <TourRegion name="map.area" shown={shown} style={area} />
      <MemberRegion area={{ top: area.top, bottom: size.height - area.bottom }} camera={camera} size={size} />
    </>
  );
}

const MEMBER = { width: 112, height: 64 };

// Around the Party's member on the map, whom the Tour's last step lights (P09): only once the story's Party is on and
// while the member stands in the lit part of the map.
function MemberRegion({
  camera,
  size,
  area,
}: {
  camera: MapCamera | null;
  size: Size;
  area: { top: number; bottom: number };
}): ReactElement | null {
  const position = storyMemberAt();
  if (position === null || camera === null) {
    return null;
  }
  const { x, y } = inView(position, camera, size);
  const inside = x > 0 && x < size.width && y > area.top && y < area.bottom;
  const style = { left: x - MEMBER.width / 2, top: y - MEMBER.height / 2, ...MEMBER };
  return inside ? <TourRegion name="map.member" style={style} /> : null;
}
