/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { lastReply } from '@/features/assistant/use-shown-answer';
import type { ChatSheetControl } from '../chat-sheet';
import type { TutorialFlow } from './use-tutorial-flow';

// A reply that names the 새내기 가이드 (P06 ticket 87): the chat lowers and the quest's guide opens, or the list for
// the guide itself or a quest the content does not have, once for that reply. Once what it opened closes, the chat
// comes back. A reply already there when the map opens opens nothing.
export function useAskedGuide(
  flow: Pick<TutorialFlow, 'tutorial' | 'openList' | 'openQuest' | 'guide' | 'list' | 'sheet'>,
  { said, hide, showAgain }: Pick<ChatSheetControl, 'said' | 'hide' | 'showAgain'>,
): void {
  const reply = lastReply(said);
  const replyId = reply?.id ?? null;
  const done = useRef(replyId);
  const [opened, setOpened] = useState(false);
  const open = useEffectEvent((questKey: string | null) => {
    hide();
    const known = questKey !== null && flow.tutorial?.quests.some(({ key }) => key === questKey) === true;
    if (known) {
      flow.openQuest(questKey);
    } else {
      flow.openList();
    }
    setOpened(true);
  });
  const questKey = reply?.guide === undefined ? undefined : reply.guide.questKey;
  useEffect(() => {
    if (replyId === null || questKey === undefined || done.current === replyId) {
      return;
    }
    done.current = replyId;
    open(questKey);
  }, [replyId, questKey]);
  const shown = flow.guide !== null || flow.list !== null || flow.sheet !== null;
  const back = useEffectEvent(() => {
    setOpened(false);
    showAgain?.();
  });
  useEffect(() => {
    if (opened && !shown) {
      back();
    }
  }, [opened, shown]);
}
