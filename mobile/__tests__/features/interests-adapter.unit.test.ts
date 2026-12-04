/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions: a watched interest whose topics are its words, one read as other topics, one read as both, words that
// differ from their topic only in spaces or case, and the profile's hashtags with and without any. Expected values:
// P05 ticket 08 (the interests screen) and main-server's README, Interests (how topics compare).

import type { WatchedInterest } from '@/api/interest-types';
import { chosenTopics, hashtagChips, interestRow as rowOf, isChosenTopic } from '@/features/interests/adapter';

const NAMES = ['AI·코딩', '공연·음악', '운동', '스터디'];

// A row of words read before the list, whose topics are none of its names.
const interestRow = (each: WatchedInterest): ReturnType<typeof rowOf> => rowOf(each, []);

function interest(words: string, topics: string[]): WatchedInterest {
  return { id: 'i1', words, topics, createdAt: '2026-11-15T03:12:00.000Z' };
}

describe('interestRow', () => {
  it('shows the words alone when the only topic is the words', () => {
    expect(interestRow(interest('채용', ['채용']))).toEqual({ id: 'i1', title: '채용', topics: null });
  });

  it('leaves out a topic that is the words without their spaces and case', () => {
    expect(interestRow(interest('AI 커리어', ['ai커리어'])).topics).toBeNull();
  });

  it('names the topics the words were read as', () => {
    expect(interestRow(interest('채용 관련 행사', ['채용'])).topics).toBe('채용');
  });

  it('names each topic other than the words, in their order', () => {
    expect(interestRow(interest('배드민턴', ['배드민턴', '운동'])).topics).toBe('운동');
    expect(interestRow(interest('배드민턴 칠 사람', ['배드민턴', '운동'])).topics).toBe('배드민턴 · 운동');
  });
});

describe('interestRow with list topics', () => {
  it('says the one list topic the words are matched by', () => {
    expect(rowOf(interest('러닝', ['운동']), NAMES).topics).toBe('→ 운동 주제로 맞춰요');
  });

  it('says two list topics in their order', () => {
    expect(rowOf(interest('배드민턴 스터디', ['운동', '스터디']), NAMES).topics).toBe('→ 운동, 스터디 주제로 맞춰요');
  });

  it('keeps the old line for words read before the list', () => {
    expect(rowOf(interest('채용 관련 행사', ['채용']), NAMES).topics).toBe('채용');
  });
});

describe('chosen topics', () => {
  it('are the interests whose words are exactly a topic name, by name', () => {
    const music = { ...interest('공연·음악', ['공연·음악']), id: 'music' };
    const running = { ...interest('러닝', ['운동']), id: 'running' };

    expect(isChosenTopic(music, NAMES)).toBe(true);
    expect(isChosenTopic(running, NAMES)).toBe(false);
    expect(isChosenTopic(interest('공연', ['공연·음악']), NAMES)).toBe(false);
    expect([...chosenTopics([music, running], NAMES)]).toEqual([['공연·음악', 'music']]);
  });
});

// PR 1015's review: the main server takes words equal once normalised as the same interest, so the grid does too.
describe('chosen topics written another way', () => {
  it('match a topic name with a leading #, spaces or another case, by the name', () => {
    const running = { ...interest('#운동', ['운동']), id: 'running' };
    const coding = { ...interest('ai · 코딩', ['AI·코딩']), id: 'coding' };

    expect(isChosenTopic(running, NAMES)).toBe(true);
    expect([...chosenTopics([running, coding], NAMES)]).toEqual([
      ['운동', 'running'],
      ['AI·코딩', 'coding'],
    ]);
  });
});

describe('hashtagChips', () => {
  it('writes each hashtag with its #', () => {
    expect(hashtagChips(['러닝', '재즈'])).toEqual(['#러닝', '#재즈']);
  });

  it('gives none for a profile without hashtags', () => {
    expect(hashtagChips([])).toEqual([]);
  });
});
