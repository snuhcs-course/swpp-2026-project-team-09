/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QUESTS_KEY } from '@/api/queries';
import { REFETCH } from '@/live/live-updates';

// A Party's end takes its Quest off the list when every step of it ended (P06 ticket 97): each Holder's app reads its
// Quests again on `party-changed`, not only the phone that turned the Party off.
describe('The signal a Party sends when it changes', () => {
  it('makes the app read its Quests again', () => {
    expect(REFETCH['party-changed']).toContainEqual(QUESTS_KEY);
  });
});
