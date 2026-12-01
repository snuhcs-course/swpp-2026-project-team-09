/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { findPosts } from '@/features/party/finding';
import type { PostView } from '@/features/party/posts';

// 찾기's order and search.

function post(questId: string, description = '', place = '자하연'): PostView {
  return {
    questId,
    title: `제목 ${questId}`,
    description,
    leader: { id: 'l', name: '최유나', department: '디자인학부' },
    event: null,
    eventId: null,
    board: 'hobby',
    joinPolicy: 'open',
    fill: '1/4명',
    holders: 1,
    capacity: 4,
    startsAt: null,
    time: '시간 미정',
    place,
    point: null,
    members: '최유나',
    createdAt: '2026-10-01T00:00:00.000Z',
    role: { kind: 'open' },
    faces: [],
    friends: [],
    steps: [],
  };
}

describe('찾기’s order', () => {
  const posts = [post('a', '저녁 먹어요'), post('b', '천천히 러닝'), post('c', '재즈 공연 가요'), post('d')];

  it('keeps the order given', () => {
    expect(findPosts(posts, '').map(({ questId }) => questId)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('leaves out the posts the search of the title, the text and the place misses', () => {
    expect(findPosts(posts, '#재즈').map(({ questId }) => questId)).toEqual(['c']);
    expect(findPosts(posts, '제목 d').map(({ questId }) => questId)).toEqual(['d']);
    expect(findPosts([post('e', '', '버들골 (100동) 입구')], '버들 골')).toHaveLength(1);
  });

  it('narrows while a Hangul syllable is being composed, and by first consonants', () => {
    expect(findPosts(posts, '러').map(({ questId }) => questId)).toEqual(['b']);
    expect(findPosts(posts, '저녁 머').map(({ questId }) => questId)).toEqual(['a']);
    expect(findPosts(posts, 'ㅈㅈ').map(({ questId }) => questId)).toEqual(['c']);
  });
});
