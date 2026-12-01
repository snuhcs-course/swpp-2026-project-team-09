/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, userEvent } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SCHEDULE_WORDS, withSceneLead } from '@/screens/main/answer/quest-scene-frame';
import type { QuestScene } from '@/screens/main/use-quest-scene';

// The 파티 decisions of 2026-11-29: a map mark's card, "일정 보기", the scene. Partitions of the card: a Quest of the
// User's own, another card, and a card that already has a lead (a Friend's "만나기").

function sceneOpening(open: (questId: string) => void): QuestScene {
  return {
    shown: false,
    quest: null,
    steps: [],
    scene: null,
    step: null,
    showStep: jest.fn<undefined, [number]>(),
    open,
    close: jest.fn<undefined, []>(),
  };
}

function Lead({ lead }: { lead: ReactElement | undefined }): ReactElement | null {
  return lead ?? null;
}

describe('"일정 보기" on a card of the map', () => {
  it('stands first on a Quest of the User’s own, and opens its scene', async () => {
    const open = jest.fn<undefined, [string]>();
    const { lead } = withSceneLead({ card: { id: 'party:q1' }, lead: undefined }, sceneOpening(open));
    await render(<Lead lead={lead} />);

    await userEvent.press(screen.getByRole('button', { name: SCHEDULE_WORDS }));

    expect(open).toHaveBeenCalledWith('q1');
  });

  it('is not on another card', () => {
    expect(
      withSceneLead({ card: { id: 'event:e1' }, lead: undefined }, sceneOpening(jest.fn<undefined, [string]>())).lead,
    ).toBeUndefined();
  });

  it('leaves a lead the card already has', () => {
    const meet = <></>;

    expect(
      withSceneLead({ card: { id: 'party:q1' }, lead: meet }, sceneOpening(jest.fn<undefined, [string]>())).lead,
    ).toBe(meet);
  });
});
