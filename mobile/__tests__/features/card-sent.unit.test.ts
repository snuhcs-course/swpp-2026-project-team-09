/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { RequestContext } from '@/api/assistant-types';
import type { OpenCard } from '@/api/request-context-types';
import type { CardContext } from '@/features/assistant/card-context';
import { contextFor } from '@/features/assistant/request-context';
import type { ChatBubble } from '@/features/assistant/use-chat';
import { askAbout } from '@/screens/main/ask-about';
import type { ChatSheetControl } from '@/screens/main/chat-sheet';
import type { CardAsk } from '@/screens/main/use-card-ask';

// P05 ticket 120: a question asked from a card the main server knows by its key, a 새내기 가이드 item's, carries that
// card beside the words, and the requests of that message (다시 시도 too) send it as `card`. Partitions: a card that
// sends one; a card that does not; a later message without a card.

const GUIDE: CardContext = {
  kind: 'building',
  name: '천원의 식사 이용하기',
  source: { card: 'guide:thousand-won-meals' },
  sent: { kind: 'guide', key: 'thousand-won-meals' },
};

const CONTEXT: RequestContext = {
  location: null,
  locationMissing: null,
  viewport: null,
  tapped: null,
  conditions: null,
  planId: null,
};

// A press the test makes none of.
function nothing(): void {
  // Nothing to do.
}

function askOf(attached: CardContext | null): CardAsk {
  return {
    attached,
    open: null,
    onFocus: () => null,
    onSend: nothing,
    drop: nothing,
    reopen: nothing,
    tapped: undefined,
  };
}

type Sent = [string, unknown, unknown, OpenCard | undefined];

function sentWith(attached: CardContext | null): Sent[] {
  const sent: Sent[] = [];
  const send = (...args: Sent): void => {
    sent.push(args);
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- askAbout reads only these of the chat
  const chat = { framed: true, chat: { bubbles: [], waiting: false } } as unknown as ChatSheetControl;
  const screenSize = { width: 400, fontScale: 1 };
  askAbout(chat, askOf(attached), send, { action: null, keyboardUp: false, screenSize }).send('주말에도 해?');
  return sent;
}

const user = (id: number, more: Partial<ChatBubble> = {}): ChatBubble => ({
  id,
  role: 'user',
  text: '주말에도 해?',
  cards: [],
  mapButtons: [],
  proposal: null,
  failure: null,
  ...more,
});

describe('A message asked from a card', () => {
  it("sends the card the main server knows beside the card's name in the words", () => {
    expect(sentWith(GUIDE)).toEqual([
      [
        '「천원의 식사 이용하기」(건물)에 대해: 주말에도 해?',
        undefined,
        undefined,
        { kind: 'guide', key: 'thousand-won-meals' },
      ],
    ]);
  });

  it('sends no card for a card that has none to send, nor without a card', () => {
    const { sent: _sent, ...building } = GUIDE;

    expect(sentWith(building)[0]?.[3]).toBeUndefined();
    expect(sentWith(null)[0]?.[3]).toBeUndefined();
  });
});

describe("A request's card", () => {
  it("is the last message's, so that 다시 시도 sends it again", () => {
    const context = contextFor(CONTEXT, [user(1, { card: { kind: 'guide', key: 's-card' } })]);

    expect(context.card).toEqual({ kind: 'guide', key: 's-card' });
  });

  it('is left out after a later message without one, as for an app before it', () => {
    const asked = [user(1, { card: { kind: 'guide', key: 's-card' } }), user(2)];

    expect(contextFor(CONTEXT, asked)).not.toHaveProperty('card');
    expect(contextFor(CONTEXT, [user(1)])).not.toHaveProperty('card');
  });
});
