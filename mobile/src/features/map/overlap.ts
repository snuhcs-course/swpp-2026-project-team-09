/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';

// How far apart two positions are drawn on the screen at a zoom, for the one rule that merges the map's marks
// (`mark-groups.ts`).

// Two pins nearer than this, in points on the screen, overlap: a pin's head is 34 wide.
export const OVERLAP_POINTS = 36;

// Where a position is drawn at a zoom, in points of the Web Mercator world 256 × 2^zoom wide.
function pointOf({ latitude, longitude }: LatLng, zoom: number): { x: number; y: number } {
  const world = 256 * 2 ** zoom;
  const sin = Math.sin((latitude * Math.PI) / 180);
  return {
    x: ((longitude + 180) / 360) * world,
    y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * world,
  };
}

export function apart(one: LatLng, other: LatLng, zoom: number): number {
  const a = pointOf(one, zoom);
  const b = pointOf(other, zoom);
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// The middle of the positions, where a merged pin stands.
export function middleOf(positions: readonly LatLng[]): LatLng {
  const count = positions.length;
  return {
    latitude: positions.reduce((sum, { latitude }) => sum + latitude, 0) / count,
    longitude: positions.reduce((sum, { longitude }) => sum + longitude, 0) / count,
  };
}
