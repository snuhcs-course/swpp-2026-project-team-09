/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, render, renderHook, screen } from '@testing-library/react-native';
import { getAnimatedStyle } from 'react-native-reanimated';
import { AskingHalo, MapPin, markHalo } from '@/design-system';
import { color, mapMark, onKey } from '@/design-system/tokens';
import { toCards } from '@/features/map/adapter';
import { liveMarks, SELECTED_ORDER, type Things, useThings } from '@/screens/main/use-things';
import { HALL, ME, MIN_JUN, myParty, quest, sources } from './support/map-sources';

// P06-209, the owner on 2026-12-03: an activated 파티's mark carries no member count ("1"); it breathes with a green
// halo, the 활성 파티 pill's dot's, the asking halo's breath in another colour. Chosen, the green breath stays in place
// of the navy chosen halo. Partitions: an open activated 파티, a closed one, a Quest with no Party; chosen and not; far,
// near and named; motion allowed and reduced.

let mockMotion = false;
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => !mockMotion,
  useMotionAllowed: (): boolean => mockMotion,
  useReduceMotionSetting: (): boolean => !mockMotion,
}));

afterEach(() => {
  mockMotion = false;
  jest.useRealTimers();
});

const holders = [ME, MIN_JUN];
const looks = (things: Things): string[] => things.markers.map(({ image }) => image.look);
const mine = myParty('q1', [{ ...ME, leader: true, visible: true }]);

function activated(joinPolicy: 'open' | 'closed'): ReturnType<typeof toCards> {
  return toCards(sources({ quests: [quest('q1', { joinPolicy, holders, capacity: 4 })], myParty: mine }));
}

describe("an activated 파티's mark", () => {
  it.each(['open', 'closed'] as const)('carries no count and is live (%s)', (joinPolicy) => {
    const [card] = activated(joinPolicy);

    expect(card?.marker.count).toBe(0);
    expect(card?.mark).toMatchObject({ type: 'place', place: 'party', live: true });
  });

  it('keeps its size on the card', () => {
    expect(activated('open')[0]?.subLabel).toBe('파티 · 2/4명');
  });

  it('is not live for a Quest with no Party', () => {
    const [card] = toCards(sources({ quests: [quest('q1', { joinPolicy: 'open', holders, capacity: 4 })] }));

    expect(card?.mark).not.toMatchObject({ live: true });
  });
});

describe('the green halo of a live 파티', () => {
  it("is in the 활성 파티 pill's green, at the 파티's place, chosen or not", () => {
    const cards = activated('open');

    expect(liveMarks(cards)).toEqual([{ id: cards[0]?.id, position: HALL, ink: onKey.live, live: true }]);
  });

  it('is named in the look, chosen or not, so that the chosen picture draws no navy halo', async () => {
    const cards = activated('open');
    const id = cards[0]?.id ?? '';
    const resting = await renderHook(() => useThings(cards, 'pins', null));
    const chosen = await renderHook(() => useThings(cards, 'pins', id));

    expect(looks(resting.result.current)).toEqual([expect.stringContaining('live')]);
    expect(looks(chosen.result.current)).toEqual([expect.stringContaining('live')]);
    expect(looks(chosen.result.current)[0]).toContain('selected');
  });
});

describe('the order of a live 파티', () => {
  it('lies over the other marks, under a chosen one', async () => {
    const cards = [
      ...activated('open'),
      ...toCards(sources({ quests: [quest('q2', { joinPolicy: 'open', holders })] })),
    ];
    const { result } = await renderHook(() => useThings(cards, 'pins', null));

    const [live, other] = result.current.markers.map(({ order }) => order);
    expect(live).toBeGreaterThan(other ?? 0);
    expect(live).toBeLessThan(SELECTED_ORDER);
  });
});

describe('a chosen live 파티', () => {
  it.each([
    ['near', {}],
    ['far', { far: true }],
  ] as const)('leaves the navy chosen halo out of a chosen live 파티 (%s)', async (_, more) => {
    await render(<MapPin kind="party" live selected {...more} />);

    const [round] = screen.getByLabelText('파티').children;
    expect(round).toHaveStyle({ boxShadow: mapMark.chosenShadow });
    expect(round).not.toHaveStyle({ boxShadow: `${markHalo(color.snuBlue)}, ${mapMark.chosenShadow}` });
  });

  it('leaves the navy chosen halo out of a chosen named live 파티', async () => {
    await render(<MapPin kind="party" label="보드게임" live selected />);

    const [capsule] = screen.getByLabelText('보드게임').children;
    expect(capsule).toHaveStyle({ boxShadow: mapMark.chosenShadow });
  });
});

// The owner's phone (2026-12-03): the first green halo, the asking halo's measures, was hard to see on the light map.
describe('the live halo, stronger than the asking halo', () => {
  it('has a solid green ring of 2 right around the mark, which stays', async () => {
    await render(<AskingHalo height={32} ink={onKey.live} live testID="halo" width={32} />);

    expect(screen.getByTestId('halo-ring')).toHaveStyle({
      borderWidth: 2,
      borderColor: onKey.live,
      left: -2,
      top: -2,
      width: 36,
      height: 36,
    });
  });

  it('glows wider and brighter than the asking halo', async () => {
    await render(<AskingHalo height={32} ink={onKey.live} live testID="halo" width={32} />);

    expect(screen.getByTestId('halo')).toHaveStyle({ boxShadow: '0 0 14px 4px rgba(95, 224, 168, 0.9)' });
  });

  it('leaves the asking halo as it was, with no ring', async () => {
    await render(<AskingHalo height={32} ink={onKey.live} testID="halo" width={32} />);

    expect(screen.getByTestId('halo')).toHaveStyle({ boxShadow: '0 0 9px 2px rgba(95, 224, 168, 0.6)' });
    expect(screen.queryByTestId('halo-ring')).toBeNull();
  });
});

describe('the breath of the green halo', () => {
  it('breathes in green', async () => {
    mockMotion = true;
    jest.useFakeTimers();
    await render(<AskingHalo height={32} ink={onKey.live} live testID="halo" width={32} />);
    expect(JSON.stringify(screen.getByTestId('halo').props.style)).toContain('rgba(95, 224, 168');
    const first = getAnimatedStyle(screen.getByTestId('halo'));
    await act(() => {
      jest.advanceTimersByTime(1300);
    });

    expect(getAnimatedStyle(screen.getByTestId('halo'))).not.toEqual(first);
  });

  it('stands still while the phone asks for less motion', async () => {
    jest.useFakeTimers();
    await render(<AskingHalo height={32} ink={onKey.live} live testID="still" width={32} />);
    const still = getAnimatedStyle(screen.getByTestId('still'));
    await act(() => {
      jest.advanceTimersByTime(1300);
    });

    expect(getAnimatedStyle(screen.getByTestId('still'))).toEqual(still);
  });
});
