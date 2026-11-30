/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { MapPerson } from './map-person';

export type FaceBadge = 'waiting' | 'accepted';

// A person's face in an answer mark's symbol box (P06-143): the everyday map's face (`MapPerson`) in the Friend's
// green, dashed when the position comes from the Timetable, with a "?" or "✓" badge at the upper right.
export function FaceSymbol({
  name,
  dashed,
  badge,
  testID,
}: {
  name: string;
  dashed: boolean;
  badge?: FaceBadge;
  testID?: string;
}): ReactElement {
  return <MapPerson badge={badge} dashed={dashed} name={name} spoken={false} testID={testID} tone="friend" />;
}
