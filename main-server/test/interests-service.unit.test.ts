/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { vi } from 'vitest';
import { type PrismaService } from '../src/common/prisma.service.js';
import { type WatchedInterest } from '../src/generated/prisma/client.js';
import { INTERESTS_MAX, InterestsService } from '../src/interests/interests.service.js';
import { LIST_NAMES } from '../src/interests/list.js';
import { type TopicsReader } from '../src/interests/topics-reader.js';
import { type RecruitingService } from '../src/quests/recruiting.service.js';
import { type UsersService } from '../src/users/users.service.js';

// InterestsService with stand-ins for the database and the model: a list topic's name is kept as that topic without
// the model, and a match counts the watched interests only, never the profile's hashtags.

const ME = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const NOW = new Date('2026-12-04T10:00:00+09:00');

interface Stage {
  service: InterestsService;
  readWords: ReturnType<typeof vi.fn>;
  kept: WatchedInterest[];
  asked: { events: unknown[]; quests: unknown[] };
}

function stage(kept: WatchedInterest[] = []): Stage {
  const asked: Stage['asked'] = { events: [], quests: [] };
  const watchedInterest = {
    findMany: vi.fn(() => Promise.resolve(kept)),
    count: vi.fn(() => Promise.resolve(kept.length)),
    create: vi.fn(({ data }: { data: Omit<WatchedInterest, 'id'> }) => {
      const one = { ...data, id: `interest-${String(kept.length + 1)}` };
      kept.push(one);
      return Promise.resolve(one);
    }),
  };
  // No `user`: a read of the profile's hashtags would throw.
  const database = {
    watchedInterest,
    $transaction: (run: (tx: unknown) => Promise<unknown>): Promise<unknown> => run({ watchedInterest }),
    globalEvent: {
      findMany: vi.fn((args: unknown) => {
        asked.events.push(args);
        return Promise.resolve([{ id: 'event-1', topics: ['운동'], startsAt: null, endsAt: null }]);
      }),
    },
    quest: {
      findMany: vi.fn((args: unknown) => {
        asked.quests.push(args);
        return Promise.resolve([{ id: 'quest-1', topics: ['운동'] }]);
      }),
    },
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with only what the service calls
  const prisma = database as unknown as PrismaService;
  const readWords = vi.fn(() => Promise.resolve(['운동']));
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with only what the service calls
  const reader = { readWords } as unknown as TopicsReader;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with only what the service calls
  const users = { lock: vi.fn(() => Promise.resolve()) } as unknown as UsersService;
  const listing = {
    listedAmong: vi.fn((_: string, ids: string[]) => Promise.resolve(ids.map((id) => ({ id })))),
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with only what the service calls
  const recruiting = listing as unknown as RecruitingService;
  const service = new InterestsService(prisma, reader, users, recruiting, { now: (): Date => NOW });
  return { service, readWords, kept, asked };
}

function interest(words: string, topics: string[]): WatchedInterest {
  return { id: `interest-${words}`, userId: ME, words, topics, createdAt: NOW };
}

describe('watch', () => {
  it.each(['AI·코딩', '외국어·교류', '게임'])(
    'keeps %s, a list topic, as that topic without asking the model',
    async (name) => {
      const { service, readWords } = stage();

      const kept = await service.watch(ME, name);

      expect(kept).toMatchObject({ words: name, topics: [name] });
      expect(readWords).not.toHaveBeenCalled();
    },
  );

  it('asks the model for other words, even close to a name', async () => {
    const { service, readWords } = stage();

    const kept = await service.watch(ME, 'AI 코딩 스터디');

    expect(readWords).toHaveBeenCalledWith('AI 코딩 스터디');
    expect(kept.topics).toEqual(['운동']);
  });

  it('keeps all 22 list topics and room for interests said to the Assistant', async () => {
    const { service } = stage();

    for (const name of LIST_NAMES) {
      // oxlint-disable-next-line no-await-in-loop -- one after another, as the app's taps
      await service.watch(ME, name);
    }

    expect(INTERESTS_MAX).toBeGreaterThanOrEqual(40);
    await expect(service.watch(ME, '러닝')).resolves.toMatchObject({ words: '러닝' });
  });
});

describe('matchesFor', () => {
  it('matches by the watched interests, without reading the profile', async () => {
    const { service, asked } = stage([interest('운동', ['운동'])]);

    const matches = await service.matchesFor(ME);

    expect(matches).toEqual({
      globalEvents: [{ id: 'event-1', watched: true }],
      quests: [{ id: 'quest-1', watched: true }],
    });
    expect(asked.events).toEqual([
      expect.objectContaining({ where: expect.objectContaining({ topics: { hasSome: ['운동'] } }) as unknown }),
    ]);
  });

  it('matches nothing for a User who watches nothing, whatever the profile holds', async () => {
    const { service, asked } = stage();

    expect(await service.matchesFor(ME)).toEqual({ globalEvents: [], quests: [] });
    expect(await service.interestMatches(ME)).toEqual({ interested: false, events: [], questIds: [] });
    expect(asked.events).toEqual([]);
    expect(asked.quests).toEqual([]);
  });
});
