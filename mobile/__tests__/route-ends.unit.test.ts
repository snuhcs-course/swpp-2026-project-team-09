/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { MapLine } from '@/map';
import { ROUTE_PADDING, routePaddingOver } from '@/screens/main/layout';
import { connectedEnds } from '@/screens/main/route-with-card';

// The two ends every drawn way is marked at (P06-189): a way of one walk, of walk, ride and walk joined at the stops,
// and the lines of several ways, which are no one way and are not marked.

const STYLE = { color: '#001A72', width: 3 };
const at = (latitude: number, longitude: number): { latitude: number; longitude: number } => ({ latitude, longitude });
const line = (id: string, ...points: { latitude: number; longitude: number }[]): MapLine => ({
  id,
  points,
  style: STYLE,
});

it('marks the start and the end of one walk', () => {
  expect(connectedEnds([line('walk', at(37.45, 126.95), at(37.451, 126.951), at(37.452, 126.952))])).toEqual({
    start: at(37.45, 126.95),
    end: at(37.452, 126.952),
  });
});

it('marks only the two ends of a walk, a ride and a walk joined at the stops', () => {
  const lines = [
    line('walk', at(37.45, 126.95), at(37.451, 126.951)),
    line('ride', at(37.451, 126.951), at(37.46, 126.95)),
    line('on', at(37.46, 126.95), at(37.461, 126.949)),
  ];

  expect(connectedEnds(lines)).toEqual({ start: at(37.45, 126.95), end: at(37.461, 126.949) });
});

it('marks nothing for lines that are no one way', () => {
  expect(
    connectedEnds([line('a', at(37.45, 126.95), at(37.451, 126.951)), line('b', at(37.46, 126.94), at(37.47, 126.94))]),
  ).toBeNull();
  expect(connectedEnds([])).toBeNull();
});

// The way is fitted into the map the card leaves free: above the card, as high as it is laid out (P06-189).
it('fits a way above the open card, by its height', () => {
  expect(routePaddingOver({ cardHeight: null }).bottom).toBe(ROUTE_PADDING.bottom);
  expect(routePaddingOver({ cardHeight: 240 }).bottom).toBeGreaterThan(240 + ROUTE_PADDING.bottom - 142);
  expect(routePaddingOver({ cardHeight: 300 }).bottom - routePaddingOver({ cardHeight: 240 }).bottom).toBe(60);
});
