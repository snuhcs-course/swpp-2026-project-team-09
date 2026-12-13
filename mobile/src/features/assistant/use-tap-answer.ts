/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import type { CardFact, Lookup, LookupCard, Tapped } from '@/api/lookup-types';
import type { LatLng } from '@/api/types';
import { CAMPUS_BOUNDS, isInside } from '@/map';
import { usePosition } from '@/position';

// The main server's answer to a building or a Friend's face pressed on the map (POST /assistant/taps): its card while
// it is asked, after a failure, and once it came.
export interface TapAnswer {
  // The answer with its card, null until it came and after a failure.
  answer: (Lookup & { card: LookupCard }) | null;
  failed: boolean;
  // Asks again after a failure.
  retry: () => void;
}

function withCard(lookup: Lookup): (Lookup & { card: LookupCard }) | null {
  const { card } = lookup;
  return card === undefined || card === null ? null : { ...lookup, card };
}

function idOf(tapped: Tapped | null): string | null {
  if (tapped === null) {
    return null;
  }
  return tapped.kind === 'place' ? tapped.placeId : tapped.userId;
}

// The User's position while it is on campus, as a request context and a recalculation send it; null otherwise.
export function useCampusPosition(): LatLng | null {
  const { position } = usePosition();
  return position !== null && isInside(position, CAMPUS_BOUNDS) ? position : null;
}

// Asks the main server about what was pressed, with where the User is when it is asked, and nothing for null. The
// answer is kept for the same thing pressed again, which asks again behind it. An answer without a card counts as a
// failure.
export function useTapAnswer(tapped: Tapped | null): TapAnswer {
  const { position: phone } = usePosition();
  const position = useCampusPosition();
  // Off campus the tap says so, and the way is measured from the main gate (the owner's phone, 2026-12-02).
  const missing = phone !== null && position === null ? 'off-campus' : null;
  const query = useQuery({
    queryKey: ['assistant-tap', tapped?.kind ?? null, idOf(tapped), missing],
    queryFn: () =>
      tapped === null ? Promise.reject(new Error('Nothing pressed')) : apiClient.answerTap(tapped, position, missing),
    enabled: tapped !== null,
    select: withCard,
  });
  const answer = query.data ?? null;
  const asking = query.isFetching && answer === null;
  return {
    answer,
    failed: !asking && (query.isError || (query.isSuccess && answer === null)),
    retry: () => {
      void query.refetch();
    },
  };
}

// The fact lines of the main server's card of a Friend's face (row 6's decision D11); null while they are asked, after
// a failure, and for no Friend.
export function useFriendFacts(userId: string | null): readonly CardFact[] | null {
  const { answer } = useTapAnswer(userId === null ? null : { kind: 'friend', userId });
  return answer?.card.facts ?? null;
}
