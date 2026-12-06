/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { footerHeight, missingWords } from '@/screens/party/form/mark';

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

// How tall the form's footer is, for the toast over it. Partitions: no line, the line at the usual font size, the line
// drawn taller by a larger font. Expected values: 81 without it; with it, the line's drawn height and the floor's gap
// of 8 more.
describe('footerHeight', () => {
  it('nothing missing → the footer alone', () => {
    expect(footerHeight([])).toBe(81);
    expect(footerHeight([], 21)).toBe(81);
  });

  it('a line at the usual size → 16 and the gap of 8 more', () => {
    expect(footerHeight(['title'])).toBe(105);
  });

  it('a line drawn taller → its drawn height and the gap more', () => {
    expect(footerHeight(['title', 'board'], 21)).toBe(110);
  });
});
