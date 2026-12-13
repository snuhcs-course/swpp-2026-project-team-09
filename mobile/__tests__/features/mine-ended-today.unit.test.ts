/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Quest } from '@/api/types';
import { toMineCards } from '@/features/party/mine';
import { ME, MIN_JUN, myParty, member, NOW, quest } from '../support/map-sources';

// P06 ticket 190: the main server now lists the Quests that ended today, for the Quest list's 완료. 내 파티 keeps what it
// showed before: a 파티 whose every step ended is left out, unless its Party is still on.
// Partitions: a 파티 ahead; one ended today; one ended today whose Party is on.

function ended(of: Quest): Quest {
  return { ...of, subQuests: of.subQuests.map((step) => ({ ...step, ended: true })) };
}

const AHEAD = quest('ahead', { holders: [ME, MIN_JUN] });
const ENDED = ended(quest('ended', { holders: [ME, MIN_JUN] }));
const ON = ended(quest('on', { holders: [ME, MIN_JUN] }));
const NOTHING = { parties: [], declined: [], past: [], meId: ME.id, now: NOW };

describe('내 파티 and a 파티 that ended today', () => {
  it('leaves it out, and keeps one whose Party is still on', () => {
    const party = myParty('on', [member(ME, true), member(MIN_JUN, true)]);
    const cards = toMineCards({ ...NOTHING, myParty: party, quests: [AHEAD, ENDED, ON] });

    expect(cards.map(({ questId }) => questId)).toEqual(['ahead', 'on']);
  });
});
