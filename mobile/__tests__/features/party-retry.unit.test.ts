/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Which own 파티 a second press after a lost attend may fill in, and which refused sends may have made the Quest.

import { ApiError } from '@/api/errors';
import type { Quest } from '@/api/types';
import { answerLost, madeByLostAttend } from '@/screens/party/form/use-retry';

const AT = Date.parse('2026-10-06T04:00:00.000Z');
const LOST = { from: AT, to: AT + 5000 };

function ownAt(kind: 'alone' | 'shared', createdAt: string | null): Parameters<typeof madeByLostAttend>[0] {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- only createdAt is read
  return { kind, quest: { createdAt } as Quest };
}

// Partitions: no lost attend, a shared 파티, no time, made within the window or at its slack, made before or after it.
describe('madeByLostAttend', () => {
  it.each<[string, Parameters<typeof madeByLostAttend>[0], typeof LOST | undefined, boolean]>([
    ['no attend was lost', ownAt('alone', '2026-10-06T04:00:01.000Z'), undefined, false],
    ['the 파티 is shared', ownAt('shared', '2026-10-06T04:00:01.000Z'), LOST, false],
    ['the 파티 has no time', ownAt('alone', null), LOST, false],
    ['made while the attend was on its way', ownAt('alone', '2026-10-06T04:00:01.000Z'), LOST, true],
    ['made 30 s after the answer was lost', ownAt('alone', '2026-10-06T04:00:35.000Z'), LOST, true],
    ['made 31 s before it went out', ownAt('alone', '2026-10-06T03:59:29.000Z'), LOST, false],
    ['made ten minutes later', ownAt('alone', '2026-10-06T04:10:00.000Z'), LOST, false],
  ])('%s', (_, own, lost, expected) => {
    expect(madeByLostAttend(own, lost)).toBe(expected);
  });
});

describe('answerLost', () => {
  it('holds for no answer and a server failure, not for a refusal', () => {
    expect(answerLost(new TypeError('Network request failed'))).toBe(true);
    expect(answerLost(new ApiError(0, null, null, 'timeout'))).toBe(true);
    expect(answerLost(new ApiError(503))).toBe(true);
    expect(answerLost(new ApiError(409, 'SHARED_QUEST_HELD'))).toBe(false);
  });
});
