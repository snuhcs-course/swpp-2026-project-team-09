/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { recruitingQuestsQuery } from '@/api/queries';
import type { CardView } from '@/features/map/adapter';
import type { PostView } from '@/features/party/posts';
import { useJoinFlow } from '../party/use-join-flow';

export interface MapJoin {
  // The card with its join button saying what was done.
  cardOf: <Card extends Pick<CardView, 'primary'>>(card: Card) => Card;
  ask: (questId: string) => void;
  sheet: ReactElement;
}

// The map's card of a recruiting 파티 the User does not hold: its 참여하기 asks with the join confirmation and joins in
// place, as every join button does. The card comes from the recruiting list, which holds its Quest.
export function useMapJoin(): MapJoin {
  // The map holds the Quests' read: a card that opens asks it not again (A05 tickets 01–04).
  const flow = useJoinFlow({ readsAgain: false });
  const recruiting = useQuery(recruitingQuestsQuery).data;
  const postOf = (questId: string): PostView | null => {
    const quest = recruiting?.find(({ id }) => id === questId);
    return quest === undefined ? null : flow.postOf(quest);
  };
  return {
    cardOf: (card) => {
      const { primary } = card;
      const post = primary?.action === 'join' ? postOf(primary.questId) : null;
      if (primary?.action !== 'join' || post === null) {
        return card;
      }
      const { label, done, busy } = flow.stateOf(post);
      return { ...card, primary: { ...primary, label, done, busy } };
    },
    ask: (questId) => {
      const post = postOf(questId);
      if (post !== null) {
        flow.ask(post);
      }
    },
    sheet: flow.sheet,
  };
}
