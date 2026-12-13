/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { PlacePoint } from '@/api/assistant-types';
import type { LookupAction } from '@/api/lookup-types';
import type { LatLng } from '@/api/types';

// Where a "길찾기" goes, and the way the answer measured to it (P06-173): from `from` when the way was measured from
// there, such as the main gate off campus, else from where the User is; by the shuttle from `ride.board` to
// `ride.alight` when the way takes it.
export interface RouteTarget {
  title: string;
  position: LatLng;
  from?: { label: string; position: LatLng };
  ride?: { board: LatLng; alight: LatLng };
}

type GuideAction = Extract<LookupAction, { kind: 'guide' }>;

function at({ latitude, longitude }: PlacePoint): LatLng {
  return { latitude, longitude };
}

// The route of a server's "길찾기", one rule for every answer and card that gives one.
export function targetOfGuide({ to, from, ride }: GuideAction): RouteTarget {
  return {
    title: to.label,
    position: at(to),
    ...(from === undefined ? {} : { from: { label: from.label, position: at(from) } }),
    ...(ride === undefined ? {} : { ride: { board: at(ride.board), alight: at(ride.alight) } }),
  };
}
