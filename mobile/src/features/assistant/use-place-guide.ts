/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-14  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { apiClient } from '@/api/client';
import type { Lookup, LookupAction } from '@/api/lookup-types';
import { usePosition } from '@/position';
import { useCampusPosition } from './use-tap-answer';

type GuideAction = Extract<LookupAction, { kind: 'guide' }>;

// The way a Lookup's "길찾기" gives, if it has one.
export function guideOf({ actions }: Pick<Lookup, 'actions'>): GuideAction | null {
  return actions.find((one): one is GuideAction => one.kind === 'guide') ?? null;
}

// Asks the main server the way to a Place as a press on its building does, each time anew, since a shuttle's way holds
// for the moment it was asked; null when the answer gives none.
export function usePlaceGuide(): (placeId: string) => Promise<GuideAction | null> {
  const queryClient = useQueryClient();
  const { position: phone } = usePosition();
  const position = useCampusPosition();
  const missing = phone !== null && position === null ? 'off-campus' : null;
  return useCallback(
    async (placeId) => {
      const lookup = await queryClient.query({
        queryKey: ['assistant-tap', 'place', placeId, missing],
        queryFn: () => apiClient.answerTap({ kind: 'place', placeId }, position, missing),
        staleTime: 0,
      });
      return guideOf(lookup);
    },
    [queryClient, position, missing],
  );
}
