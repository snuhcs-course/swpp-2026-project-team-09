/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useMemo } from 'react';
import type { CardView } from '@/features/map/adapter';
import { toGuideCards } from '@/features/tutorial/guide-cards';
import { showsPill } from '@/features/tutorial/rules';
import { useTutorial } from '@/features/tutorial/use-tutorial';
import { useGuidePositions } from './guide-places';

const NONE: readonly CardView[] = [];

// The 새내기 가이드 items' cards on the everyday map while the main server offers the guide (P06 ticket 169).
export function useGuideCards(): readonly CardView[] {
  const { tutorial } = useTutorial();
  const on = showsPill(tutorial);
  const positionOf = useGuidePositions(on);
  return useMemo(
    () => (on && tutorial !== undefined ? toGuideCards(tutorial, positionOf) : NONE),
    [on, tutorial, positionOf],
  );
}
