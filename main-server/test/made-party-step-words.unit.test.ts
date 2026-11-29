/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { NO_CONTEXT } from '../src/assistant/dto/answer.dto.js';
import { type ClientCapability, type Presented, type ToolContext } from '../src/assistant/feature.js';
import { FoundIds } from '../src/assistant/found-ids.js';
import { type SentProposal } from '../src/assistant/proposal.js';
import { changeMade } from '../src/assistant/tools/made-party-change.js';
import { type MadeParty } from '../src/assistant/tools/made-party.js';

// "그 파티 3시로 바꿔 줘" of a made 파티 whose time is not one step a Holder added: its event's own time, or several
// steps. Its time and place are not changed here, and the model was told that only its time and place are, the rest
// in its room, which answers a time asked for with words about the title and the capacity.

const ME = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const QUEST = '00000000-0000-4000-8000-000000000001';
const EVENT = '00000000-0000-4000-8000-000000000002';
const NOW = new Date('2026-11-30T10:00:00+09:00');

const SHOWN: SentProposal = {
  title: '채용박람회 같이 가요',
  description: '같이 가요',
  joinPolicy: 'open',
  board: 'career',
  capacity: 4,
  startsAt: '2026-11-30T14:00:00+09:00',
  place: null,
  globalEvent: { id: EVENT, title: '채용박람회' },
  invitees: [],
  madeQuestId: QUEST,
};

function contextOf(): ToolContext {
  const presented: Presented = { mapButtons: [], cards: [], proposal: null, answer: null, lookup: null, refusal: null };
  return {
    userId: ME,
    now: NOW,
    context: NO_CONTEXT,
    capabilities: new Set<ClientCapability>(['answer', 'answers', 'party-change']),
    found: new FoundIds(),
    shown: SHOWN,
    presented,
    judged: new Map(),
    restaurants: new Map(),
  };
}

const found = (party: Partial<Extract<MadeParty, { kind: 'found' }>>): MadeParty => ({
  kind: 'found',
  title: SHOWN.title,
  step: null,
  stepIds: [],
  others: 0,
  waiting: 0,
  ...party,
});

async function asked(party: MadeParty, shown: SentProposal = SHOWN): Promise<{ result: string; reason: string }> {
  const context = contextOf();
  const answer = await changeMade(
    QUEST,
    { startsAt: '2026-11-30T15:00:00+09:00' },
    { context, shown },
    {
      days: { itemsOn: () => Promise.resolve([]) },
      madeParties: { of: () => Promise.resolve(party) },
      proposalOf: () => Promise.reject(new Error('not reached')),
      placeOf: () => Promise.resolve(null),
    },
  );
  expect(context.presented.offers).toEqual([expect.objectContaining({ kind: 'quest', questId: QUEST })]);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- changeMade answers an object of these fields
  return answer as { result: string; reason: string };
}

describe('a made 파티 whose time is no single step of its own, asked for another time', () => {
  it('at its event’s own time, says the time follows the event, not that only the rest is changed in the room', async () => {
    const answer = await asked(found({ stepIds: ['attending'] }));

    expect(answer.result).toBe('in-room');
    expect(answer.reason).toContain('event');
    expect(answer.reason).not.toContain('Only the time and the place');
  });

  it('with several steps, sends its time to the room’s 수정, never saying only its time and place change here', async () => {
    const answer = await asked(found({ stepIds: ['one', 'two'] }), { ...SHOWN, globalEvent: null });

    expect(answer.result).toBe('in-room');
    expect(answer.reason).toContain('수정');
    expect(answer.reason).not.toContain('Only the time and the place');
  });
});
