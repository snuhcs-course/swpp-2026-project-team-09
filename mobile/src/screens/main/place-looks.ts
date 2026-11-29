/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type IconName, kindTone } from '@/design-system';
import type { PlaceKind } from '@/features/map/adapter';

// A place's kind in the design system: its colour and its icon (`kindTone`): a party and a Quest are the party's, a
// 식당 the meal's.
export const PLACE: Record<PlaceKind, { tint: string; icon: IconName }> = {
  official: { tint: kindTone.event.ink, icon: kindTone.event.icon },
  party: { tint: kindTone.party.ink, icon: kindTone.party.icon },
  quest: { tint: kindTone.party.ink, icon: 'flag' },
  dining: { tint: kindTone.meal.ink, icon: kindTone.meal.icon },
  shuttle: { tint: kindTone.shuttle.ink, icon: kindTone.shuttle.icon },
  library: { tint: kindTone.study.ink, icon: kindTone.study.icon },
};
