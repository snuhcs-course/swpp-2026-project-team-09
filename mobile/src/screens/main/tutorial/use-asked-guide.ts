/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useIsFocused } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { lastReply } from '@/features/assistant/use-shown-answer';
import type { ChatSheetControl } from '../chat-sheet';
import type { Selection } from '../use-selection';
import type { TutorialFlow } from './use-tutorial-flow';

type Asked = Pick<ChatSheetControl, 'said' | 'asking' | 'framed' | 'leaveFrame' | 'showAgain'>;

// The guide a reply names, once: only a reply to a request sent from the frame on screen, with the map's tab in front,
// opens it when it comes. One that comes while the frame is hidden or another tab is in front stays a reply. The reply
// must be newer than every bubble there was when the request went out (bubble ids only grow), so that a conversation
// taken up again while a reply is on its way opens nothing (#854's review).
function useArrivedGuide({ said, asking, framed }: Asked, open: (questKey: string | null) => void): void {
  const focused = useIsFocused();
  const reply = lastReply(said);
  const replyId = reply?.id ?? null;
  const questKey = reply?.guide === undefined ? undefined : reply.guide.questKey;
  // The newest bubble there was when the request went out, while it is on its way; null while none is.
  const before = useRef<{ id: number } | null>(null);
  const arrived = useEffectEvent(() => {
    const was = before.current;
    before.current = null;
    if (was !== null && replyId !== null && replyId > was.id && questKey !== undefined && framed && focused) {
      open(questKey);
    }
  });
  const newest = useEffectEvent(() => Math.max(-1, ...said.map(({ id }) => id)));
  useEffect(() => {
    if (asking) {
      before.current ??= { id: newest() };
    } else {
      arrived();
    }
  }, [asking, replyId]);
}

// A reply that names the 새내기 가이드 (P06 ticket 94): the frame leaves, as 내 정보's 보기 has it leave
// (`useAskedList`), with a card selected on the map closed, and the quest's guide opens, or the list for the guide
// itself or a quest the content does not have. Once what it opened closes, the chat comes back, unless something else
// took the map (`selection.open`), which keeps it.
export function useAskedGuide(
  flow: Pick<TutorialFlow, 'tutorial' | 'openList' | 'openQuest' | 'guide' | 'list' | 'sheet'>,
  chat: Asked,
  selection: Pick<Selection, 'open' | 'close'>,
): void {
  const [opened, setOpened] = useState(false);
  useArrivedGuide(chat, (questKey) => {
    chat.leaveFrame();
    selection.close();
    const known = questKey !== null && flow.tutorial?.quests.some(({ key }) => key === questKey) === true;
    if (known) {
      flow.openQuest(questKey);
    } else {
      flow.openList();
    }
    setOpened(true);
  });
  const shown = flow.guide !== null || flow.list !== null || flow.sheet !== null;
  const back = useEffectEvent(() => {
    setOpened(false);
    if (!selection.open) {
      chat.showAgain?.();
    }
  });
  useEffect(() => {
    if (opened && !shown) {
      back();
    }
  }, [opened, shown]);
}
