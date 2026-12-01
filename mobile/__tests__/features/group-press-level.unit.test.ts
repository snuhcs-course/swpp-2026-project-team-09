/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { CardView } from '@/features/map/adapter';
import type { ZoomDetail } from '@/map';
import { nextLevel, pressOnMap } from '@/screens/main/use-main-layers';
import type { MainMap } from '@/screens/main/use-main-map';
import type { Selection } from '@/screens/main/use-selection';

// A press on a group over several places goes one level in on its place (P06-169, the owner, 2026-12-01: the press
// went straight to the closest zoom): the whole campus to pins, pins to names; from names the group's card opens.

const GROUP = {
  id: 'group:1',
  position: { latitude: 37.46, longitude: 126.95 },
  cluster: [
    { latitude: 37.46, longitude: 126.95 },
    { latitude: 37.4601, longitude: 126.95 },
  ],
} as unknown as CardView;

function pressAt(detail: ZoomDetail): { goTo: jest.Mock; select: jest.Mock } {
  const goTo = jest.fn();
  const select = jest.fn();
  const map = { detail, goTo } as unknown as MainMap;
  pressOnMap([GROUP], map, { select } as unknown as Selection)(GROUP.id);
  return { goTo, select };
}

describe('a press on a group', () => {
  it.each<[ZoomDetail, string]>([
    ['overview', 'pins'],
    ['pins', 'names'],
  ])('at %s goes to %s on its place', (detail, level) => {
    const { goTo, select } = pressAt(detail);

    expect(goTo).toHaveBeenCalledWith(GROUP.position, level);
    expect(select).not.toHaveBeenCalled();
  });

  it('at names opens its card', () => {
    const { goTo, select } = pressAt('names');

    expect(goTo).not.toHaveBeenCalled();
    expect(select).toHaveBeenCalledWith(GROUP.id);
    expect(nextLevel('names')).toBeNull();
  });
});
