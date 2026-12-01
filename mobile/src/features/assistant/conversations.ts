/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useCallback, useRef, useState } from 'react';
import type { Bubbles, Chat, ChatBubble } from './use-chat';

type Kept = Pick<
  Chat,
  'earlier' | 'startNew' | 'resume' | 'sendNew' | 'clearEarlier' | 'removeEarlier' | 'removeCurrent'
>;

// "모두 지우기" and a kept conversation's trash.
function useErasing(
  keep: (next: readonly EarlierConversation[]) => void,
  keptNow: { readonly current: readonly EarlierConversation[] },
): Pick<Kept, 'clearEarlier' | 'removeEarlier'> {
  const clearEarlier = useCallback((): void => {
    keep([]);
  }, [keep]);
  const removeEarlier = useCallback(
    (id: number): void => {
      keep(keptNow.current.filter((kept) => kept.id !== id));
    },
    [keep, keptNow],
  );
  return { clearEarlier, removeEarlier };
}

// A conversation the User left for another, kept while the app runs (P04 ticket 10). Its id is its first bubble's, which
// is never given again.
export interface EarlierConversation {
  id: number;
  bubbles: readonly ChatBubble[];
}

// The conversations kept beside the current one: "새 대화" moves the current one among them, and a press on one of
// their questions takes it up again in place of the current one, which is kept in its turn. "모두 지우기" erases the
// kept ones, and a kept one's trash that one (`clearEarlier`, `removeEarlier`, P04 ticket 49). The current one's trash
// erases it, a question on its way dropped as 그만 drops it, and keeps nothing of it (`removeCurrent`, P06 ticket 157); a
// conversation that holds nothing is not kept. Leaving drops a question still on its way (`leave`). A message from the
// main map starts a new one with it (`sendNew`, P04 ticket 33). The app's own new conversation (`startOwn`, for
// `askOwn`) keeps a question still on its way with the one put aside, as the User asked for no new conversation; its
// late reply is dropped (#801's review).
export function useConversations(
  show: Bubbles['show'],
  leave: (keepAsked?: boolean) => readonly ChatBubble[],
  send: Chat['send'],
): Kept & { startOwn: () => void } {
  const [earlier, setEarlier] = useState<readonly EarlierConversation[]>([]);
  const keptNow = useRef<readonly EarlierConversation[]>([]);
  const keep = useCallback((next: readonly EarlierConversation[]): void => {
    keptNow.current = next;
    setEarlier(next);
  }, []);
  const putAside = useCallback(
    (others: readonly EarlierConversation[], keepAsked = false): void => {
      const left = leave(keepAsked);
      const [first] = left;
      keep(first === undefined ? others : [{ id: first.id, bubbles: left }, ...others]);
    },
    [keep, leave],
  );
  const startNew = useCallback((): void => {
    putAside(keptNow.current);
  }, [putAside]);
  const startOwn = useCallback((): void => {
    putAside(keptNow.current, true);
  }, [putAside]);
  const resume = useCallback(
    (id: number): void => {
      const taken = keptNow.current.find((kept) => kept.id === id);
      if (taken === undefined) {
        return;
      }
      putAside(keptNow.current.filter((kept) => kept !== taken));
      show(taken.bubbles);
    },
    [putAside, show],
  );
  const sendNew = useCallback(
    (...[text, tapped, mentions, card]: Parameters<Chat['send']>): void => {
      startNew();
      send(text, tapped, mentions, card);
    },
    [send, startNew],
  );
  const removeCurrent = useCallback((): void => {
    leave();
  }, [leave]);
  const { clearEarlier, removeEarlier } = useErasing(keep, keptNow);
  return { earlier, startNew, startOwn, resume, sendNew, clearEarlier, removeEarlier, removeCurrent };
}
