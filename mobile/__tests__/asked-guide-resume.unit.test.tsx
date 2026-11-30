/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { renderHook } from '@testing-library/react-native';
import type { ChatBubble } from '@/features/assistant/use-chat';
import { useAskedGuide } from '@/screens/main/tutorial/use-asked-guide';

// A reply opens its guide only when it is newer than every bubble there was when the request went out (#854's
// review): a conversation taken up again while a reply is on its way, whose last reply named a guide, opens nothing.

jest.mock('expo-router', () => ({ useIsFocused: (): boolean => true }));

function bubble(id: number, role: ChatBubble['role'], guide?: ChatBubble['guide']): ChatBubble {
  return {
    id,
    role,
    text: '',
    cards: [],
    mapButtons: [],
    proposal: null,
    failure: null,
    ...(guide === undefined ? {} : { guide }),
  };
}

interface Given {
  said: readonly ChatBubble[];
  asking: boolean;
}

// `opened` hears a quest's key, "list", and the chat's "leave" and the card's "close" before them.
async function render(opened: (what: string) => void, given: Given): Promise<(next: Given) => Promise<void>> {
  const flow = {
    tutorial: undefined,
    openList: (): void => {
      opened('list');
    },
    openQuest: opened,
    guide: null,
    list: null,
    sheet: null,
  };
  const selection = {
    open: false,
    close: (): void => {
      opened('close');
    },
  };
  const leaveFrame = (): void => {
    opened('leave');
  };
  const { rerender } = await renderHook(
    ({ said, asking }: Given) => {
      useAskedGuide(flow, { said, asking, framed: true, leaveFrame, showAgain: null }, selection);
    },
    { initialProps: given },
  );
  return async (next) => {
    await rerender(next);
  };
}

describe('a reply that names a guide', () => {
  it('opens nothing for a conversation taken up again while a reply is on its way', async () => {
    const opened: string[] = [];
    const earlier = [bubble(1, 'user'), bubble(2, 'assistant', { questKey: 'kwanjeong' })];
    const next = await render(
      (key) => {
        opened.push(key);
      },
      { said: [bubble(10, 'user')], asking: false },
    );

    await next({ said: [bubble(10, 'user'), bubble(11, 'user')], asking: true });
    await next({ said: earlier, asking: false });

    expect(opened).toEqual([]);
  });

  it('opens it for the reply to the request', async () => {
    const opened: string[] = [];
    const next = await render(
      (key) => {
        opened.push(key);
      },
      { said: [bubble(10, 'user')], asking: false },
    );

    await next({ said: [bubble(10, 'user'), bubble(11, 'user')], asking: true });
    await next({
      said: [bubble(10, 'user'), bubble(11, 'user'), bubble(12, 'assistant', { questKey: null })],
      asking: false,
    });

    expect(opened).toEqual(['leave', 'close', 'list']);
  });
});
