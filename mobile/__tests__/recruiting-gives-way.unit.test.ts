/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { renderHook } from '@testing-library/react-native';
import { useRecruitingGivesWay } from '@/screens/main/use-recruiting-scene';

// PR 858's review: a recruiting 파티's scene and what else the map shows did not give way to each other. Partitions:
// the scene opening over a card left open, a card selected while it is open, an invitation shown while it is open.

const NOTHING = { selected: null, friend: null, place: null, mine: false };

interface Props {
  shown: boolean;
  selected: object | null;
  invitation: boolean;
}

function hold(dismiss: () => void, close: () => void): ReturnType<typeof renderHook<void, Props>> {
  return renderHook<void, Props>(
    ({ shown, selected, invitation }) => {
      useRecruitingGivesWay({ shown, dismiss }, { ...NOTHING, selected, close }, invitation);
    },
    { initialProps: { shown: false, selected: { id: 'party:q1' }, invitation: false } },
  );
}

describe('A recruiting 파티’s scene', () => {
  it('closes a card left open as it opens, and stays', async () => {
    const dismiss = jest.fn<undefined, []>();
    const close = jest.fn<undefined, []>();
    const { rerender } = await hold(dismiss, close);

    await rerender({ shown: true, selected: { id: 'party:q1' }, invitation: false });
    await rerender({ shown: true, selected: null, invitation: false });

    expect(close).toHaveBeenCalledTimes(1);
    expect(dismiss).not.toHaveBeenCalled();
  });

  it('gives way to a card selected while it is open', async () => {
    const dismiss = jest.fn<undefined, []>();
    const { rerender } = await hold(dismiss, jest.fn<undefined, []>());
    await rerender({ shown: true, selected: null, invitation: false });

    await rerender({ shown: true, selected: { id: 'person:u1' }, invitation: false });

    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it('gives way to an invitation shown while it is open', async () => {
    const dismiss = jest.fn<undefined, []>();
    const { rerender } = await hold(dismiss, jest.fn<undefined, []>());
    await rerender({ shown: true, selected: null, invitation: false });

    await rerender({ shown: true, selected: null, invitation: true });

    expect(dismiss).toHaveBeenCalledTimes(1);
  });
});
