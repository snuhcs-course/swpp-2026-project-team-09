/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, renderHook } from '@testing-library/react-native';
import type { Place } from '@/api/types';
import { type CardAsk, type CardSelection, useCardAsk } from '@/screens/main/use-card-ask';

// P06 ticket 85: the card attached as the chat's context. The input's focus attaches the open card on the everyday
// map, never in the answer; a Friend's card attaches nothing and closes. The card goes with the next message from the
// map, and then with the conversation that message started alone; any other conversation drops it (PR 836's review).
// Partitions: a 행사's card, a Friend's, a pressed building; on the map and in the answer; sent, not sent; another
// conversation, the same one again, 새 대화.

function selectionWith(
  selected: CardSelection['selected'],
  place: Place | null = null,
  friend: string | null = null,
): CardSelection & { close: jest.Mock<void, []> } {
  return {
    selected,
    place,
    friend,
    open: selected !== null || place !== null || friend !== null,
    close: jest.fn<void, []>(),
    select: jest.fn<void, [string]>(),
    selectPlace: jest.fn<void, Parameters<CardSelection['selectPlace']>>(),
  };
}

const EVENT = { id: 'event:1', kind: 'global-event', title: 'AI 커리어 설명회' } as const;
const BUILDING: Place = { id: 'p63', number: '63', name: '학생회관', latitude: 37.459, longitude: 126.95 };

interface Screen {
  said: readonly { id: number }[];
  framed: boolean;
}

type Hook = Awaited<ReturnType<typeof renderHook<CardAsk, Screen>>>;

async function attachedOn(selection: CardSelection, initial: Screen): Promise<Hook> {
  const hook = await renderHook(({ said, framed }: Screen) => useCardAsk(selection, said, framed), {
    initialProps: initial,
  });
  await act(() => {
    hook.result.current.onFocus();
  });
  return hook;
}

describe('The input taking the focus on the map', () => {
  it('attaches the open 행사 card and closes it', async () => {
    const selection = selectionWith(EVENT);
    const { result } = await attachedOn(selection, { said: [], framed: false });

    expect(selection.close).toHaveBeenCalledTimes(1);
    expect(result.current.attached).toMatchObject({ kind: 'event', name: 'AI 커리어 설명회' });
  });

  it('closes a Friend’s card and attaches nothing', async () => {
    const selection = selectionWith({ id: 'friend:1', kind: 'friend', title: '김민준' });
    const { result } = await attachedOn(selection, { said: [], framed: false });

    expect(selection.close).toHaveBeenCalledTimes(1);
    expect(result.current.attached).toBeNull();
  });

  it('gives an attached building’s Place as what the message goes with as pressed', async () => {
    const { result } = await attachedOn(selectionWith(null, BUILDING), { said: [], framed: false });

    expect(result.current.tapped).toEqual({ kind: 'place', placeId: 'p63' });
  });
});

// P06 ticket 137: the input taking the focus gives the person whose card it closed, whom the input mentions.
// Partitions: a Friend's card with their mark, a Friend's card without one, a 파티 member's card, a card of no person,
// the answer, no card.
async function personAtFocus(selection: CardSelection, framed = false): Promise<string | null> {
  const { result } = await renderHook(() => useCardAsk(selection, framed ? [{ id: 1 }] : [], framed));
  let person: string | null = null;
  await act(() => {
    person = result.current.onFocus();
  });
  return person;
}

describe('The person the focus gives', () => {
  it('is the Friend of a Friend’s card, with or without their mark on the map', async () => {
    expect(await personAtFocus(selectionWith({ id: 'friend:u1', kind: 'friend', title: '김민준' }))).toBe('u1');
    expect(await personAtFocus(selectionWith(null, null, 'u2'))).toBe('u2');
  });

  it('is the member of a 파티 member’s card', async () => {
    const member = selectionWith({ id: 'party-member:u3', kind: 'party-member', title: '오현우' });

    expect(await personAtFocus(member)).toBe('u3');
  });

  it('is none for a card of no person, none in the answer, and none with no card open', async () => {
    expect(await personAtFocus(selectionWith(EVENT))).toBeNull();
    expect(await personAtFocus(selectionWith({ id: 'friend:u1', kind: 'friend', title: '김민준' }), true)).toBeNull();
    expect(await personAtFocus(selectionWith(null))).toBeNull();
  });
});

describe('The input taking the focus in the answer', () => {
  it('attaches nothing and leaves the card the answer hides', async () => {
    const selection = selectionWith(EVENT);
    const { result } = await attachedOn(selection, { said: [{ id: 1 }], framed: true });

    expect(selection.close).not.toHaveBeenCalled();
    expect(result.current.attached).toBeNull();
  });
});

describe('An attached card', () => {
  it('goes with the conversation its message started, there alone, and goes with 새 대화', async () => {
    const { result, rerender } = await attachedOn(selectionWith(EVENT), { said: [], framed: false });
    await act(() => {
      result.current.onSend();
    });

    await rerender({ said: [{ id: 1 }], framed: true });
    expect(result.current.attached).not.toBeNull();
    // The answer closed: a message from the map starts a new conversation, which the card does not go with.
    await rerender({ said: [{ id: 1 }, { id: 2 }], framed: false });
    expect(result.current.attached).toBeNull();
    // Shown again with "이어서 · …".
    await rerender({ said: [{ id: 1 }, { id: 2 }], framed: true });
    expect(result.current.attached).not.toBeNull();
    // 새 대화.
    await rerender({ said: [], framed: false });
    expect(result.current.attached).toBeNull();
  });

  it('goes when an earlier conversation is taken up before it is sent', async () => {
    const { result, rerender } = await attachedOn(selectionWith(EVENT), { said: [], framed: false });

    await rerender({ said: [{ id: 7 }], framed: true });

    expect(result.current.attached).toBeNull();
    await rerender({ said: [{ id: 7 }], framed: false });
    expect(result.current.attached).toBeNull();
  });

  it('goes when the conversation it was attached over comes on screen before it is sent', async () => {
    const { result, rerender } = await attachedOn(selectionWith(EVENT), { said: [{ id: 3 }], framed: false });

    await rerender({ said: [{ id: 3 }], framed: true });

    expect(result.current.attached).toBeNull();
  });
});
