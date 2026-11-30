/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, within } from '@testing-library/react-native';
import { Together } from '@/screens/main/answer/party-steps';
import { cardOpen, ownTogetherOf } from '@/screens/main/use-quest-scene';

// PR 855's review: the 같이 row of one's own scene drew `holders.length`, one too few once it left the User out.
// Partitions: a 파티 of one, and the User with 민수. Then what the scene gives way to.

const ME = { id: 'me', name: '유상', department: '컴퓨터공학부' };
const MINSU = { id: 'minsu', name: '민수', department: '경영학과' };

async function row(holders: (typeof ME)[]): Promise<ReturnType<typeof within>> {
  const together = ownTogetherOf({ holders, capacity: 4 }, 'me');
  if (together === null) {
    throw new Error('A 파티 has a 같이 row');
  }
  await render(<Together {...together} />);
  return within(screen.getByTestId('invitation-together'));
}

describe('The rendered 같이 row of one’s own scene', () => {
  it('reads 1 / 4명 for a 파티 of one, with no chip of the User', async () => {
    const shown = await row([ME]);

    expect(shown.getByText('1 / 4명')).toBeVisible();
    expect(shown.queryByText('유상')).toBeNull();
  });

  it('reads 2 / 4명 for the User and 민수, with 민수 alone as a chip', async () => {
    const shown = await row([ME, MINSU]);

    expect(shown.getByText('2 / 4명')).toBeVisible();
    expect(shown.getByText('민수')).toBeVisible();
  });
});

const NOTHING = { selected: null, friend: null, place: null, mine: false };

describe('What one’s own scene gives way to', () => {
  it.each([
    ['a card selected', { ...NOTHING, selected: { id: 'person:u1' } }],
    ['a Friend the map does not show', { ...NOTHING, friend: 'u1' }],
    ['a pressed building', { ...NOTHING, place: { id: 'b1' } }],
    ['the User’s own card', { ...NOTHING, mine: true }],
  ] as const)('gives way to %s', (_, selection) => {
    expect(cardOpen(selection)).toBe(true);
  });

  it('stands over the map with nothing else open', () => {
    expect(cardOpen(NOTHING)).toBe(false);
  });
});
