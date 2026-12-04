/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

// party_closed at a deletion is sent once per Quest on a pod, even when two deletions of it both see it gone.

import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../src/common/prisma.service.js';
import { HolderJoin, type Prisma } from '../src/generated/prisma/client.js';
import { CLOCK } from '../src/quests/clock.js';
import { PartyClosings } from '../src/quests/party-closings.js';
import { SENT_KEPT_MS, SentClosings } from '../src/quests/sent-closings.js';
import { UsageService } from '../src/usage/usage.service.js';
import { UsersService } from '../src/users/users.service.js';

describe('SentClosings', () => {
  it('claims a Quest once, and again only after it was kept its time', () => {
    const sent = new SentClosings(1000);
    expect(sent.claim('q1', 0)).toBe(true);
    expect(sent.claim('q1', 500)).toBe(false);
    expect(sent.claim('q2', 500)).toBe(true);
    expect(sent.claim('q1', 999)).toBe(false);
    expect(sent.claim('q1', 1000)).toBe(true);
  });

  it('keeps a deleted Quest well past the 10 s a deletion looks for it', () => {
    expect(SENT_KEPT_MS).toBeGreaterThanOrEqual(60_000);
  });
});

// A 파티 of two, open, both entered directly; the database says it is already gone.
const quest = {
  leaderId: 'leader',
  globalEventId: null,
  joinPolicy: 'open',
  takenAlone: false,
  _count: { holders: 2, invitations: 0 },
  seatStay: false,
  closedSentAt: null,
  holders: [
    { userId: 'leader', joinedBy: HolderJoin.directly },
    { userId: 'other', joinedBy: HolderJoin.directly },
  ],
};
const sent = vi.fn();

async function closings(): Promise<{ partyClosings: PartyClosings; tx: Prisma.TransactionClient }> {
  const prisma = {
    quest: {
      count: vi.fn().mockResolvedValue(0),
      findUnique: vi.fn().mockResolvedValue(quest),
      findMany: vi.fn().mockResolvedValue([{ id: 'q1' }]),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
    roomRequest: { count: vi.fn().mockResolvedValue(0) },
    friendship: { count: vi.fn().mockResolvedValue(1) },
  };
  const moduleRef = await Test.createTestingModule({
    providers: [
      PartyClosings,
      { provide: PrismaService, useValue: prisma },
      { provide: UsageService, useValue: { sent } },
      { provide: UsersService, useValue: { usageMayBeSent: vi.fn().mockResolvedValue(true) } },
      { provide: CLOCK, useValue: { now: (): Date => new Date(0) } },
      { provide: ConfigService, useValue: { get: (): boolean => false } },
    ],
  }).compile();
  // The deleting transaction is read through the same stand-in.
  return { partyClosings: moduleRef.get(PartyClosings), tx: moduleRef.get(PrismaService) };
}

describe('PartyClosings.deleting', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    sent.mockReset();
  });

  it('sends one party_closed when two deletions of the same Quest both see it gone', async () => {
    const { partyClosings, tx } = await closings();

    await partyClosings.deleting('q1', tx);
    await partyClosings.deleting('q1', tx);
    await vi.advanceTimersByTimeAsync(1000);

    expect(sent).toHaveBeenCalledTimes(1);
    expect(sent).toHaveBeenCalledWith(
      'leader',
      'party_closed',
      expect.objectContaining({ members: 2, ended: 'deleted' }),
    );
  });

  it('sends for two different Quests', async () => {
    const { partyClosings, tx } = await closings();

    await partyClosings.deleting('q1', tx);
    await partyClosings.deleting('q2', tx);
    await vi.advanceTimersByTimeAsync(1000);

    expect(sent).toHaveBeenCalledTimes(2);
  });

  it("sends no deletion's party_closed after the minute's check told the same Quest closed by its time", async () => {
    const { partyClosings, tx } = await closings();

    // A deletion read the Quest before the check claimed it, then rolled back and keeps looking for it to go.
    await partyClosings.deleting('q1', tx);
    await partyClosings.check();
    // Another path deletes it meanwhile: the deletion sees it gone.
    await vi.advanceTimersByTimeAsync(1000);

    expect(sent).toHaveBeenCalledTimes(1);
    expect(sent).toHaveBeenCalledWith('leader', 'party_closed', expect.objectContaining({ ended: 'time_over' }));
  });
});
