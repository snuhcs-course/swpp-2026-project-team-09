/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { missingWords } from '@/screens/party/form/mark';

// The line over the 파티 form's button that names the required fields still empty, before any press (P06 ticket 222).
// Partitions: none missing, one, several. Expected values: the fields' names in the order given, the page's.
describe('missingWords', () => {
  it('nothing missing → no line', () => {
    expect(missingWords([])).toBeNull();
  });

  it('one field → its name alone', () => {
    expect(missingWords(['title'])).toBe('제목이 필요해요');
  });

  it('several → their names in the order given, with commas', () => {
    expect(missingWords(['title', 'description', 'time', 'board'])).toBe('제목, 본문, 시간, 게시판이 필요해요');
    expect(missingWords(['description', 'board'])).toBe('본문, 게시판이 필요해요');
  });
});
