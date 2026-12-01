/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Presence } from '@/api/types';
import type { PlaceKind } from './adapter';

// A face within a group of faces (P06-175): who, the photo or the letters, the status's colour, and whether its
// position is old.
export interface GroupFace {
  id: string;
  name: string;
  photo: string | null;
  presence: Presence | null;
  stale: boolean;
}

// A thing a card can switch to: a place's thing of its kind, or a person among faces at one point, with their face.
export interface CardChoice {
  id: string;
  kind: PlaceKind | 'person';
  title: string;
  detail: string;
  favorite?: boolean;
  face?: GroupFace;
}
