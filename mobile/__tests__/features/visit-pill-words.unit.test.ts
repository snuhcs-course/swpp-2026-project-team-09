/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { towardParticle } from '@/features/map/short-name';

// The pill back from a visit to the map names where it goes, "행사로 돌아가기" (P06-206): 로 after an open syllable or
// a final ㄹ, else 으로. Partitions: open, ㄹ, and another final consonant.

describe('the particle of the pill’s words', () => {
  it.each([
    ['행사', '행사로'],
    ['오늘', '오늘로'],
    ['모집글', '모집글로'],
    ['알림', '알림으로'],
    ['목록', '목록으로'],
    ['내 정보', '내 정보로'],
  ])('reads %s as %s', (word, read) => {
    expect(towardParticle(word)).toBe(read);
  });
});
