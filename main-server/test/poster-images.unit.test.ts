/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// Partitions of fetching a post's posters (P05-134): an image made smaller, one too large, a page that is no image, a
// failed request, more images than are read; and the referer each request carries.

import sharp from 'sharp';
import { POSTER_LIMITS, posterImages } from '../src/global-events/poster-images.js';

const REFERER = 'https://www.snu.ac.kr/snunow/events?md=v&bbsidx=179822';

function png(width: number, height: number): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 3, background: '#88aacc' } })
    .png()
    .toBuffer();
}

function answering(bodies: Map<string, { body: Buffer; type: string }>, seen: string[] = []): typeof fetch {
  return (input, init) => {
    const url = input instanceof Request ? input.url : input.toString();
    seen.push(`${url} ${new Headers(init?.headers).get('Referer') ?? ''}`);
    const found = bodies.get(url);
    return Promise.resolve(
      found === undefined
        ? new Response('missing', { status: 404 })
        : new Response(new Uint8Array(found.body), { headers: { 'content-type': found.type } }),
    );
  };
}

describe('posterImages', () => {
  it('fetches each with the post as referer and makes it a JPEG no longer than the limit', async () => {
    const seen: string[] = [];
    const big = { body: await png(3000, 1200), type: 'image/png' };

    const [image] = await posterImages(['https://a/1'], REFERER, answering(new Map([['https://a/1', big]]), seen));

    const { width, format } = await sharp(image).metadata();
    expect([width, format]).toEqual([POSTER_LIMITS.side, 'jpeg']);
    expect(seen).toEqual([`https://a/1 ${REFERER}`]);
  });

  it('leaves out a page that is no image, a failed request and one over the size limit', async () => {
    const bodies = new Map([
      ['https://a/html', { body: Buffer.from('<html></html>'), type: 'text/html' }],
      ['https://a/huge', { body: Buffer.alloc(POSTER_LIMITS.bytes + 1), type: 'image/jpeg' }],
    ]);

    expect(
      await posterImages(['https://a/html', 'https://a/missing', 'https://a/huge'], REFERER, answering(bodies)),
    ).toEqual([]);
  });

  it('reads no more than the limit of a post', async () => {
    const seen: string[] = [];
    const image = { body: await png(10, 10), type: 'image/png' };
    const urls = ['https://a/1', 'https://a/2', 'https://a/3', 'https://a/4'];

    await posterImages(urls, REFERER, answering(new Map(urls.map((url) => [url, image])), seen));

    expect(seen).toHaveLength(POSTER_LIMITS.images);
  });
});
