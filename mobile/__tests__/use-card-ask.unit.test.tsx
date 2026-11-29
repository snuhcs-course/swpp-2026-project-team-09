/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import { type CardSelection, useCardAsk } from '@/screens/main/use-card-ask';

// P06 ticket 85: the card attached as the chat's context, as the input's focus attaches it. A Friend's card attaches
// nothing and closes, as its name and place stay away from the AI provider; an attached card lasts for the
// conversation it is sent in. Partitions: a 행사's card and a Friend's; no conversation, a new one, 새 대화.

function selectionWith(selected: CardSelection['selected']): CardSelection & { close: jest.Mock<void, []> } {
  return {
    selected,
    place: null,
    open: selected !== null,
    close: jest.fn<void, []>(),
    select: jest.fn<void, [string]>(),
    selectPlace: jest.fn<void, Parameters<CardSelection['selectPlace']>>(),
  };
}

const EVENT = { id: 'event:1', kind: 'global-event', title: 'AI 커리어 설명회' } as const;

describe('The input taking the focus', () => {
  it('attaches the open 행사 card and closes it', async () => {
    const selection = selectionWith(EVENT);
    const { result } = await renderHook(() => useCardAsk(selection, []));

    await act(() => {
      result.current.onFocus();
    });

    expect(selection.close).toHaveBeenCalledTimes(1);
    expect(result.current.attached).toMatchObject({ kind: 'event', name: 'AI 커리어 설명회' });
  });

  it('closes a Friend’s card and attaches nothing', async () => {
    const selection = selectionWith({ id: 'friend:1', kind: 'friend', title: '김민준' });
    const { result } = await renderHook(() => useCardAsk(selection, []));

    await act(() => {
      result.current.onFocus();
    });

    expect(selection.close).toHaveBeenCalledTimes(1);
    expect(result.current.attached).toBeNull();
  });
});

describe('An attached card', () => {
  it('lasts for the conversation its question started, and goes with 새 대화', async () => {
    const selection = selectionWith(EVENT);
    const { result, rerender } = await renderHook(
      ({ said }: { said: readonly { id: number }[] }) => useCardAsk(selection, said),
      { initialProps: { said: [] } },
    );
    await act(() => {
      result.current.onFocus();
    });

    await rerender({ said: [{ id: 1 }] });
    expect(result.current.attached).not.toBeNull();
    await rerender({ said: [{ id: 1 }, { id: 2 }] });
    expect(result.current.attached).not.toBeNull();

    await rerender({ said: [] });
    expect(result.current.attached).toBeNull();
  });
});
