/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of a post's poster images (P05-134): an SNU Now image attachment, a non-image attachment, the site's own
// banners outside the post, and extra.snu's images in its main text.

import { parseEventPage } from '../src/event/event-page.parser.js';
import { parseExtraSnuPage } from '../src/event/extra-snu-page.parser.js';
import { savedPage } from './pages.js';

describe("An SNU Now post's images", () => {
  it('are its image attachments, as the site serves them, and not the banners around the post', () => {
    expect(parseEventPage(savedPage('snu-events-post-176516-2026-10-02'), 176_516).images).toEqual([
      'https://www.snu.ac.kr/snunow/events?md=down&bbsidx=176516&fileidx=57797',
    ]);
  });

  it('leave out an attachment that is no image', () => {
    expect(parseEventPage(savedPage('snu-events-post-176549-2026-10-02'), 176_549).images).toEqual([]);
  });
});

describe("An extra.snu programme's images", () => {
  it('are the images of its page, at most five, each once', () => {
    const { images } = parseExtraSnuPage(savedPage('extra-snu-programme-PGM012002188-2026-10-31'), 'PGM012002188');

    expect(images.length).toBeLessThanOrEqual(5);
    expect(images.length).toBeGreaterThan(0);
    expect(images.every((url) => url.startsWith('https://extra.snu.ac.kr/comm/cmfile/download.do?'))).toBe(true);
    expect(new Set(images).size).toBe(images.length);
  });

  it('are none when the page has none', () => {
    expect(parseExtraSnuPage(savedPage('extra-snu-programme-PGM012002170-2026-10-31'), 'PGM012002170').images).toEqual(
      [],
    );
  });
});
