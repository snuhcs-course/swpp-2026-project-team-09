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
  'earlier' | 'startNew' | 'resume' | 'sendNew' | 'branch' | 'clearEarlier' | 'removeEarlier' | 'removeCurrent'
>;

type KeptNow = { readonly current: readonly EarlierConversation[] };

// "모두 지우기" and a kept conversation's trash, each giving what puts the conversations back in their places.
function useErasing(
  keep: (next: readonly EarlierConversation[]) => void,
  keptNow: KeptNow,
): Pick<Kept, 'clearEarlier' | 'removeEarlier'> {
  const clearEarlier = useCallback((): (() => void) => {
    const all = keptNow.current;
    keep([]);
    return () => {
      const back = all.filter((kept) => !keptNow.current.some(({ id }) => id === kept.id));
      keep([...keptNow.current, ...back]);
    };
  }, [keep, keptNow]);
  const removeEarlier = useCallback(
    (id: number): (() => void) => {
      const at = keptNow.current.findIndex((kept) => kept.id === id);
      const taken = keptNow.current[at];
      keep(keptNow.current.filter((kept) => kept.id !== id));
      return () => {
        if (taken !== undefined && !keptNow.current.some((kept) => kept.id === id)) {
          keep(keptNow.current.toSpliced(at, 0, taken));
        }
      };
    },
    [keep, keptNow],
  );
  return { clearEarlier, removeEarlier };
}

// The current conversation's trash, which gives what brings it back: whatever is current meanwhile put aside first.
function useRemoveCurrent(
  leave: () => readonly ChatBubble[],
  putAsideNow: () => void,
  show: Bubbles['show'],
): Kept['removeCurrent'] {
  const putAside = useRef(putAsideNow);
  putAside.current = putAsideNow;
  return useCallback((): (() => void) | null => {
    const left = leave();
    return left.length === 0
      ? null
      : () => {
          putAside.current();
          show(left);
        };
  }, [leave, show]);
}

// A conversation the User left for another, kept while the app runs (P04 ticket 10). Its id is given when it is kept
// and never again: a conversation and the one gone on from one of its turns share their first bubbles (P06 ticket 168).
export interface EarlierConversation {
  id: number;
  bubbles: readonly ChatBubble[];
}

// The kept conversations, and the current one put aside among them, the latest first; one that holds nothing is not kept.
function useKeeping(leave: (keepAsked?: boolean) => readonly ChatBubble[]): {
  earlier: readonly EarlierConversation[];
  keptNow: KeptNow;
  keep: (next: readonly EarlierConversation[]) => void;
  putAside: (others: readonly EarlierConversation[], keepAsked?: boolean) => void;
} {
  const [earlier, setEarlier] = useState<readonly EarlierConversation[]>([]);
  const keptNow = useRef<readonly EarlierConversation[]>([]);
  const ids = useRef(0);
  const keep = useCallback((next: readonly EarlierConversation[]): void => {
    keptNow.current = next;
    setEarlier(next);
  }, []);
  const putAside = useCallback(
    (others: readonly EarlierConversation[], keepAsked = false): void => {
      const left = leave(keepAsked);
      ids.current += 1;
      keep(left.length === 0 ? others : [{ id: ids.current, bubbles: left }, ...others]);
    },
    [keep, leave],
  );
  return { earlier, keptNow, keep, putAside };
}

// The conversations kept beside the current one: "새 대화" moves the current one among them, and a press on one of
// their questions takes it up again in place of the current one, which is kept in its turn. "모두 지우기" erases the
// kept ones, and a kept one's trash that one (`clearEarlier`, `removeEarlier`, P04 ticket 49). The current one's trash
// erases it, a question on its way dropped as 그만 drops it, and keeps nothing of it (`removeCurrent`, P06 ticket 157).
// Each erasing gives what brings the conversations back as they were, the current one current again with the one
// meanwhile put aside, without its question that was on its way (P06 ticket 168). A message sent from an old turn goes
// on from it: the conversation as it was is kept, and the current one is its turns up to that one (`branch`). Leaving
// drops a question still on its way (`leave`). A message from the main map starts a new one with it (`sendNew`, P04
// ticket 33). The app's own new conversation (`startOwn`, for `askOwn`) keeps a question still on its way with the one
// put aside, as the User asked for no new conversation; its late reply is dropped (#801's review).
export function useConversations(
  show: Bubbles['show'],
  leave: (keepAsked?: boolean) => readonly ChatBubble[],
  send: Chat['send'],
): Kept & { startOwn: () => void } {
  const { earlier, keptNow, keep, putAside } = useKeeping(leave);
  const startNew = useCallback((): void => {
    putAside(keptNow.current);
  }, [putAside, keptNow]);
  const startOwn = useCallback((): void => {
    putAside(keptNow.current, true);
  }, [putAside, keptNow]);
  const resume = useCallback(
    (id: number): void => {
      const taken = keptNow.current.find((kept) => kept.id === id);
      if (taken !== undefined) {
        putAside(keptNow.current.filter((kept) => kept !== taken));
        show(taken.bubbles);
      }
    },
    [putAside, show, keptNow],
  );
  const branch = useCallback(
    (upTo: readonly ChatBubble[]): void => {
      putAside(keptNow.current);
      show(upTo);
    },
    [putAside, show, keptNow],
  );
  const sendNew = useCallback(
    (...[text, tapped, mentions, card]: Parameters<Chat['send']>): void => {
      startNew();
      send(text, tapped, mentions, card);
    },
    [send, startNew],
  );
  const removeCurrent = useRemoveCurrent(
    leave,
    () => {
      putAside(keptNow.current);
    },
    show,
  );
  const { clearEarlier, removeEarlier } = useErasing(keep, keptNow);
  return { earlier, startNew, startOwn, resume, sendNew, branch, clearEarlier, removeEarlier, removeCurrent };
}
