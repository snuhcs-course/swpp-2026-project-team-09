/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { SCHEDULE_WORDS, withSceneAction } from '@/screens/main/answer/quest-scene-frame';
import type { RowAction } from '@/design-system';
import type { QuestScene } from '@/screens/main/use-quest-scene';

// A card with no added action yet.
function cardOf(id: string): { card: { id: string }; extra: RowAction | undefined } {
  return { card: { id }, extra: undefined };
}

// The 파티 decisions of 2026-11-29: a map mark's card, "일정 보기" (the owner, 2026-12-03: "일정 보기" always opens a
// scene), the scene. Partitions of the card: a Quest of the User's own, whose scene goes back up to its card; a
// recruiting 파티 of others, which opens that 파티's scene where the card can (P06-206), and else has none (the card
// button survey of 2026-12-01 found a button that opened nothing); another card; and a card that already has an added
// action (a Friend's "만나기").

function sceneOpening(
  open: (questId: string, fromCard?: boolean) => void,
  held: readonly string[] = ['q1'],
): Pick<QuestScene, 'open' | 'owns'> {
  return { open, owns: (questId) => held.includes(questId) };
}

describe('"일정 보기" on a card of the map', () => {
  it('is the added action of a Quest of the User’s own, and opens its scene as opened from the card', () => {
    const open = jest.fn<undefined, [string, boolean?]>();
    const { extra } = withSceneAction(cardOf('party:q1'), sceneOpening(open));

    expect(extra?.label).toBe('일정 보기');
    expect(SCHEDULE_WORDS).toBe('일정 보기');
    extra?.onPress();
    expect(open).toHaveBeenCalledWith('q1', true);
  });

  // The owner, 2026-12-03: a Quest is marked done on the Quest list alone.
  it('stands with no 완료 beside it', () => {
    const shown = withSceneAction(cardOf('party:q1'), sceneOpening(jest.fn<undefined, [string]>()));

    expect(Object.keys(shown)).toEqual(['card', 'extra']);
  });

  it('opens the scene of a recruiting 파티 the User does not hold, where the card can', () => {
    const scene = sceneOpening(jest.fn<undefined, [string]>(), []);
    const openRecruiting = jest.fn<undefined, [string]>();
    const { extra } = withSceneAction(cardOf('party:others'), scene, openRecruiting);

    expect(extra?.label).toBe('일정 보기');
    extra?.onPress();
    expect(openRecruiting).toHaveBeenCalledWith('others');
  });

  it('is not on the card of a recruiting 파티 where the card cannot open its scene', () => {
    const scene = sceneOpening(jest.fn<undefined, [string]>(), []);

    expect(withSceneAction(cardOf('party:others'), scene).extra).toBeUndefined();
  });

  it('is not on another card', () => {
    const scene = sceneOpening(jest.fn<undefined, [string]>());

    expect(withSceneAction(cardOf('event:e1'), scene).extra).toBeUndefined();
  });

  it('leaves an added action the card already has', () => {
    const meet = { label: '만나기', onPress: jest.fn<undefined, []>() };

    expect(
      withSceneAction({ card: { id: 'party:q1' }, extra: meet }, sceneOpening(jest.fn<undefined, [string]>())).extra,
    ).toBe(meet);
  });
});
