/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import type { QuestChange } from '@/api/party-types';
import type { ShownQuest } from '@/api/quest-parts-types';
import { QUESTS_KEY, questQuery } from '@/api/queries';
import { useToast } from '@/design-system';
import { refusalWords } from '@/features/quests/refusals';

export const NOT_SAVED = '저장하지 못했어요. 다시 시도해 주세요';

// A change of the Quest made in the room itself (P06 ticket 90): its title or text in place, or '파티 설정' in its
// sheet. The room shows it at once; refused, it says why and shows the Quest as stored again. True once taken.
export function useQuestChange(): (questId: string, change: QuestChange) => Promise<boolean> {
  const queryClient = useQueryClient();
  const showToast = useToast();
  return async (questId, change) => {
    const { queryKey } = questQuery(questId);
    queryClient.setQueryData<ShownQuest>(queryKey, (quest) => quest && { ...quest, ...change });
    try {
      await apiClient.changeQuest(questId, change);
      return true;
    } catch (error) {
      showToast(refusalWords(error, {}, NOT_SAVED), { icon: 'failure' });
      return false;
    } finally {
      void queryClient.invalidateQueries({ queryKey: QUESTS_KEY });
    }
  };
}
