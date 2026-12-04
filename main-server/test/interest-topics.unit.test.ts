/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { MockLanguageModelV4 } from 'ai/test';
import { z } from 'zod';
import { settingsSchema } from '../src/common/settings.js';
import { LIST_TOPICS } from '../src/interests/list.js';
import { checkedNames, listTopicsOfItem, listTopicsOfWords, normalisedTopic } from '../src/interests/topics.js';

// The normaliser, and the list topics calls over a stand-in model.

type Result = Awaited<ReturnType<MockLanguageModelV4['doGenerate']>>;

const LIMITS = { timeoutMs: 1000, maxOutputTokens: 100 };

function answering(text: string): MockLanguageModelV4 {
  const result: Result = {
    content: [{ type: 'text', text }],
    finishReason: { unified: 'stop', raw: undefined },
    usage: {
      inputTokens: { total: undefined, noCache: undefined, cacheRead: undefined, cacheWrite: undefined },
      outputTokens: { total: undefined, text: undefined, reasoning: undefined },
    },
    warnings: [],
  };
  return new MockLanguageModelV4({ doGenerate: () => Promise.resolve(result) });
}

const topicsAnswer = (...topics: string[]): string => JSON.stringify({ topics });

describe('normalisedTopic', () => {
  it.each(['#채용 ', '채 용', '채용'])('makes "%s" 채용', (word) => {
    expect(normalisedTopic(word)).toBe('채용');
  });

  it('makes AI and ai equal', () => {
    expect(normalisedTopic('AI')).toBe(normalisedTopic('ai'));
  });
});

describe('listTopicsOfItem', () => {
  it('answers list names, each once', async () => {
    const model = answering(topicsAnswer('진로·취업', '진로·취업 ', '창업'));

    expect((await listTopicsOfItem(model, '2026 하반기 채용박람회', LIST_TOPICS, LIMITS)).value).toEqual([
      '진로·취업',
      '창업',
    ]);
  });

  it('gives the model the text and the whole list with its meanings', async () => {
    const model = answering(topicsAnswer());

    await listTopicsOfItem(model, '커리어 페어', LIST_TOPICS, LIMITS);

    const prompt = JSON.stringify(model.doGenerateCalls[0]?.prompt);
    expect(prompt).toContain('Text:\\n커리어 페어');
    expect(prompt).toContain('Give zero to 3 names');
    for (const { name, meaning } of LIST_TOPICS) {
      expect(prompt).toContain(`- ${name}: ${meaning}`);
    }
  });

  it.each([
    ['no topic', topicsAnswer()],
    ['a name outside the list', topicsAnswer('운동', '배드민턴')],
    ['four names', topicsAnswer('운동', '봉사', '환경', '게임')],
  ])('answers none for %s', async (_, text) => {
    expect((await listTopicsOfItem(answering(text), '행사', LIST_TOPICS, LIMITS)).value).toEqual([]);
  });

  it('throws when the answer is not of the schema', async () => {
    await expect(listTopicsOfItem(answering('["운동"]'), '행사', LIST_TOPICS, LIMITS)).rejects.toThrow();
  });
});

describe('listTopicsOfWords', () => {
  it('reads the words a User typed against the list, and takes at most two names', async () => {
    const one = answering(topicsAnswer('운동'));

    expect((await listTopicsOfWords(one, '축구', LIST_TOPICS, LIMITS)).value).toEqual(['운동']);
    expect(JSON.stringify(one.doGenerateCalls[0]?.prompt)).toContain('Words: 축구');
    expect(
      (await listTopicsOfWords(answering(topicsAnswer('운동', '친목·축제', '게임')), '축구', LIST_TOPICS, LIMITS))
        .value,
    ).toEqual([]);
  });
});

describe('checkedNames', () => {
  it('trims names and keeps the order given', () => {
    expect(checkedNames([' 봉사', '환경'], LIST_TOPICS, 3)).toEqual(['봉사', '환경']);
  });
});

describe('LIST_TOPICS', () => {
  it('holds the 22 approved topics, each named once', () => {
    expect(new Set(LIST_TOPICS.map(({ name }) => name)).size).toBe(22);
  });
});

describe('TOPICS_TICK_SECONDS', () => {
  const tick = settingsSchema.shape.TOPICS_TICK_SECONDS;

  it('is 60 when unset, and takes 0 to 3600', () => {
    expect(z.object({ TOPICS_TICK_SECONDS: tick }).parse({})).toEqual({ TOPICS_TICK_SECONDS: 60 });
    expect(tick.parse('0')).toBe(0);
    expect(tick.parse('3600')).toBe(3600);
  });

  it.each(['-1', '3601', '1.5', 'often', '', ' '])('refuses "%s"', (value) => {
    expect(tick.safeParse(value).success).toBe(false);
  });
});

describe('TOPICS_RELIST', () => {
  const relist = settingsSchema.shape.TOPICS_RELIST;

  it('is off when unset, and takes on and off only', () => {
    expect(z.object({ TOPICS_RELIST: relist }).parse({})).toEqual({ TOPICS_RELIST: false });
    expect(relist.parse('on')).toBe(true);
    expect(relist.safeParse('true').success).toBe(false);
  });
});
