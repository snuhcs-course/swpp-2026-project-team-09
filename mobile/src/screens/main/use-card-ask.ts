/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useState } from 'react';
import { Keyboard } from 'react-native';
import { type CardContext, contextOfCard, contextOfPlace } from '@/features/assistant/card-context';
import type { ChatBubble } from '@/features/assistant/use-chat';
import type { CardView } from '@/features/map/adapter';
import { placeWords } from './my-card';
import type { Selection } from './use-selection';

// A card of the everyday map as the chat's context (P06 ticket 85). The open card is what the input asks about; once
// the input takes the focus the card folds into the chip over it, so that the card and the keyboard are never up
// together. A Friend's or a 파티 member's card attaches nothing: it closes as the keyboard comes up. One card is
// attached at a time, and it lasts for the conversation it is sent in: 새 대화, or taking up another one, drops it.
export interface CardAsk {
  // The card attached, shown as the chip over the input.
  attached: CardContext | null;
  // The open card that would attach once the input takes the focus.
  open: CardContext | null;
  // The input took the focus.
  onFocus: () => void;
  // The chip's ✕.
  drop: () => void;
  // A press on the chip's body: the keyboard goes down and the card opens again.
  reopen: () => void;
}

interface Held {
  context: CardContext;
  // The first message of the conversation it is for: `next` until it is sent, which starts a new one from the map.
  conversation: number | 'next';
  // The conversation on screen when it was attached, which a message from the map leaves for a new one.
  before: number | null;
}

// What the hook reads of the map's selection: the open card, a pressed building, and the ways to close and open them.
export type CardSelection = Pick<Selection, 'place' | 'open' | 'close' | 'select' | 'selectPlace'> & {
  selected: Pick<CardView, 'id' | 'kind' | 'title'> | null;
};

function openContextOf(selection: CardSelection): CardContext | null {
  if (selection.selected !== null) {
    return contextOfCard(selection.selected);
  }
  return selection.place === null ? null : contextOfPlace(selection.place, placeWords(selection.place));
}

// What is held, as the conversation on screen now has it: bound to the new conversation its message started, or gone
// with the conversation it was for.
function heldFor(held: Held | null, first: number | null): Held | null {
  if (held === null) {
    return null;
  }
  if (held.conversation === 'next') {
    return first !== null && first !== held.before ? { ...held, conversation: first } : held;
  }
  return held.conversation === first ? held : null;
}

export function useCardAsk(selection: CardSelection, said: readonly Pick<ChatBubble, 'id'>[]): CardAsk {
  const [held, setHeld] = useState<Held | null>(null);
  const first = said[0]?.id ?? null;
  const now = heldFor(held, first);
  if (now !== held) {
    setHeld(now);
  }
  const open = openContextOf(selection);
  return {
    attached: now?.context ?? null,
    open,
    onFocus: () => {
      if (!selection.open) {
        return;
      }
      if (open !== null) {
        setHeld({ context: open, conversation: 'next', before: first });
      }
      selection.close();
    },
    drop: () => {
      setHeld(null);
    },
    reopen: () => {
      const source = now?.context.source;
      if (source === undefined) {
        return;
      }
      Keyboard.dismiss();
      if ('card' in source) {
        selection.select(source.card);
      } else {
        selection.selectPlace(source.place);
      }
    },
  };
}
