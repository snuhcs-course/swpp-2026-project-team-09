/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useState } from 'react';
import type { Tapped } from '@/api/lookup-types';
import { type CardContext, contextOfCard, contextOfPlace, type GuideItem } from '@/features/assistant/card-context';
import type { ChatBubble } from '@/features/assistant/use-chat';
import { type CardView, friendIdOf, memberIdOf } from '@/features/map/adapter';
import { dismissKeyboard } from '@/hooks/use-keyboard-height';
import { placeWords } from './my-card';
import type { Selection } from './use-selection';

// A card of the everyday map as the chat's context (P06 ticket 85). The open card is what the input asks about; once
// the input takes the focus, or the keyboard comes up with the focus in it, the card folds into the chip over it, so that the card and the
// keyboard are never up together. Only on the everyday map: an answer on screen keeps the card it hides. A Friend's or
// a 파티 member's card attaches nothing: it closes as the keyboard comes up, and the input mentions that person
// instead, as "@" would (P06 ticket 137). One card is attached at a time, for the
// next message from the map; the conversation that message starts is the one it lasts for, and only there do its
// follow-ups go with it. Any other conversation coming on screen before it is sent, 새 대화, or taking up another
// conversation drops it.
export interface CardAsk {
  // The card the next message goes with: on the map, one attached and not sent yet; in the answer, the one sent with
  // the conversation on screen.
  attached: CardContext | null;
  // The open card that would attach once the input takes the focus.
  open: CardContext | null;
  // The input took the focus, or the keyboard came up. Gives the user id of the person whose card it closed on the
  // everyday map, a Friend's, with their mark or without, or a 파티 member's, whom the input mentions; null otherwise.
  onFocus: () => string | null;
  // A message goes with the attached card: the conversation it starts is the card's.
  onSend: () => void;
  // The chip's ✕.
  drop: () => void;
  // A press on the chip's body: the keyboard goes down and the card opens again, attached no more until the next focus.
  reopen: () => void;
  // What the message goes with as pressed, as an open building's card gave it: its Place, which the main server takes by
  // its id.
  tapped: Tapped | undefined;
}

interface Held {
  context: CardContext;
  // The first message of the conversation it was sent in, null until then.
  bound: number | null;
  // Its message is on its way: the conversation that comes on screen next is the one it starts.
  sending: boolean;
  // The conversation on screen when it was attached or sent.
  before: number | null;
}

// What the hook reads of the map's selection: the open card, a pressed building, and the ways to close and open them.
export type CardSelection = Pick<Selection, 'place' | 'friend' | 'open' | 'close' | 'select' | 'selectPlace'> & {
  selected: (Pick<CardView, 'id' | 'kind' | 'title' | 'event'> & Partial<Pick<CardView, 'primary'>>) | null;
};

function openContextOf(selection: CardSelection, guides: readonly GuideItem[]): CardContext | null {
  if (selection.selected !== null) {
    return contextOfCard(selection.selected, guides);
  }
  return selection.place === null ? null : contextOfPlace(selection.place, placeWords(selection.place));
}

function personOf(selection: CardSelection): string | null {
  const id = selection.selected?.id;
  return (id === undefined ? null : (friendIdOf(id) ?? memberIdOf(id))) ?? selection.friend;
}

// What is held, as the conversation on screen now has it: bound to the conversation its message started; kept while
// that one is on screen; gone with any other, and gone when another comes on screen before it was sent.
export function heldFor(held: Held | null, first: number | null, framed: boolean): Held | null {
  if (held === null) {
    return null;
  }
  if (held.sending) {
    return first !== null && first !== held.before ? { ...held, bound: first, sending: false } : held;
  }
  if (held.bound !== null) {
    return held.bound === first ? held : null;
  }
  return first === held.before && !framed ? held : null;
}

// The card the next message goes with, as the screen stands.
function appliedOf(held: Held | null, first: number | null, framed: boolean): CardContext | null {
  if (held === null || held.sending) {
    return null;
  }
  const applies = framed ? held.bound !== null && held.bound === first : held.bound === null;
  return applies ? held.context : null;
}

const NO_GUIDES: readonly GuideItem[] = [];

// What is held, kept as the conversation on screen now has it.
function useHeld(first: number | null, framed: boolean): [Held | null, (next: Held | null) => void] {
  const [held, setHeld] = useState<Held | null>(null);
  const now = heldFor(held, first, framed);
  if (now !== held) {
    setHeld(now);
  }
  return [now, setHeld];
}

// `guides` are the 새내기 가이드's items, by which the card of a Quest made from one asks about that item.
export function useCardAsk(
  selection: CardSelection,
  said: readonly Pick<ChatBubble, 'id'>[],
  framed: boolean,
  guides: readonly GuideItem[] = NO_GUIDES,
): CardAsk {
  const first = said[0]?.id ?? null;
  const [now, setHeld] = useHeld(first, framed);
  const open = framed ? null : openContextOf(selection, guides);
  const attached = appliedOf(now, first, framed);
  const source = attached?.source;
  return {
    attached,
    open,
    onFocus: () => {
      if (framed || !selection.open) {
        return null;
      }
      if (open !== null) {
        setHeld({ context: open, bound: null, sending: false, before: first });
      }
      selection.close();
      return personOf(selection);
    },
    onSend: () => {
      if (now !== null && attached !== null && now.bound === null) {
        setHeld({ ...now, sending: true, before: first });
      }
    },
    drop: () => {
      setHeld(null);
    },
    reopen: () => {
      if (source === undefined) {
        return;
      }
      dismissKeyboard();
      setHeld(null);
      if ('card' in source) {
        selection.select(source.card);
      } else {
        selection.selectPlace(source.place);
      }
    },
    tapped: source !== undefined && 'place' in source ? { kind: 'place', placeId: source.place.id } : undefined,
  };
}
