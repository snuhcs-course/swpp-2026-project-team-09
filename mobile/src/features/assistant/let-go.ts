/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { useCallback, useRef, useState } from 'react';
import { newConversation, replyCancelled } from '@/telemetry';
import { failedBubble } from './assistant-bubble';
import type { Bubbles, Chat, ChatBubble } from './use-chat';

export interface Waiting {
  waiting: boolean;
  setWaiting: (waiting: boolean) => void;
  // The same, at once, for what is asked next.
  waitingNow: { readonly current: boolean };
}

// Whether a reply is on its way.
export function useWaiting(): Waiting {
  const [waiting, setState] = useState(false);
  const waitingNow = useRef(false);
  const setWaiting = useCallback((next: boolean): void => {
    waitingNow.current = next;
    setState(next);
  }, []);
  return { waiting, setWaiting, waitingNow };
}

// What lets the conversation go, 새 대화 or another conversation taken up again (`leave`), or only its question on its
// way, 그만. Each counts the conversation as another, so that a reply on its way for the one before is dropped when it
// comes. `leave` gives what is kept of the conversation left: every turn but a question still on its way, unless
// `keepAsked`, when the app itself starts the next one (`askOwn`) and the User's question stays, ended as a reply that
// did not come, with 다시 시도 (#801's review). `takeBack` is
// 그만 before a new turn is asked while a reply is on its way: with the frame hidden the User cannot see that one waits,
// and the late reply would answer the new turn.
export function useLetGo(
  { said, show, add }: Pick<Bubbles, 'said' | 'show' | 'add'>,
  conversation: { current: number },
  { setWaiting, waitingNow }: Pick<Waiting, 'setWaiting' | 'waitingNow'>,
): Pick<Chat, 'stop'> & { leave: (keepAsked?: boolean) => readonly ChatBubble[]; takeBack: () => void } {
  const leave = useCallback(
    (keepAsked = false): readonly ChatBubble[] => {
      const asked = said.current.findLastIndex(({ role }) => role === 'user');
      const pending = waitingNow.current && asked >= 0;
      if (pending && keepAsked) {
        add(failedBubble());
      }
      const kept = pending && !keepAsked ? said.current.slice(0, asked) : said.current;
      if (waitingNow.current) {
        replyCancelled('new_conversation');
      }
      newConversation();
      conversation.current += 1;
      show([]);
      setWaiting(false);
      return kept;
    },
    [add, conversation, said, setWaiting, show, waitingNow],
  );
  const letGo = useCallback((): void => {
    conversation.current += 1;
    const asked = said.current.findLastIndex(({ role }) => role === 'user');
    show(asked < 0 ? said.current : said.current.slice(0, asked));
    setWaiting(false);
  }, [conversation, said, setWaiting, show]);
  // 그만, which sends its usage event only while a reply is awaited (P08 ticket 18).
  const stop = useCallback((): void => {
    if (waitingNow.current) {
      replyCancelled('stopped');
    }
    letGo();
  }, [letGo, waitingNow]);
  const takeBack = useCallback((): void => {
    if (waitingNow.current) {
      replyCancelled('sent_again');
      letGo();
    }
  }, [letGo, waitingNow]);
  return { leave, stop, takeBack };
}
