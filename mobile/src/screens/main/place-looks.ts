/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type IconName, kindTone } from '@/design-system';
import type { PlaceKind } from '@/features/map/adapter';

// A place's kind in the design system: its colour, its pale tint and its icon (`kindTone`): a party and a Quest are
// the party's, a 식당 the meal's.
export const PLACE: Record<PlaceKind, { tint: string; soft: string; icon: IconName }> = {
  official: { tint: kindTone.event.ink, soft: kindTone.event.soft, icon: kindTone.event.icon },
  party: { tint: kindTone.party.ink, soft: kindTone.party.soft, icon: kindTone.party.icon },
  quest: { tint: kindTone.party.ink, soft: kindTone.party.soft, icon: 'flag' },
  class: { tint: kindTone.class.ink, soft: kindTone.class.soft, icon: 'clock' },
  dining: { tint: kindTone.meal.ink, soft: kindTone.meal.soft, icon: kindTone.meal.icon },
  shuttle: { tint: kindTone.shuttle.ink, soft: kindTone.shuttle.soft, icon: kindTone.shuttle.icon },
  library: { tint: kindTone.study.ink, soft: kindTone.study.soft, icon: kindTone.study.icon },
  guide: { tint: kindTone.guide.ink, soft: kindTone.guide.soft, icon: kindTone.guide.icon },
};
