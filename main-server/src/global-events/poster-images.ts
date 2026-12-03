/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import sharp from 'sharp';

// A post's poster images, fetched only when a Judgement needs them (P05-134): one at a time, from the post's own Source
// with the post as referer, as a reader's browser asks. An image the provider would refuse (one of 5.6 MB was, in the
// experiments) is made smaller first.

export const POSTER_LIMITS = {
  // At most this many of a post's images are read.
  images: 3,
  // An image larger than this is not downloaded.
  bytes: 8 * 1024 * 1024,
  timeoutMs: 20_000,
  // The longest side sent to the model, in pixels.
  side: 1568,
};

const USER_AGENT = 'Mozilla/5.0 (compatible; SNUNow/1.0)';

// A JPEG no longer than POSTER_LIMITS.side on either side, turned as its photograph says.
export function downscaled(image: Buffer): Promise<Buffer> {
  return sharp(image)
    .rotate()
    .resize({ width: POSTER_LIMITS.side, height: POSTER_LIMITS.side, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();
}

async function fetched(url: string, referer: string, fetchImage: typeof fetch): Promise<Buffer | null> {
  const response = await fetchImage(url, {
    headers: { 'User-Agent': USER_AGENT, Referer: referer },
    signal: AbortSignal.timeout(POSTER_LIMITS.timeoutMs),
  });
  const type = response.headers.get('content-type') ?? '';
  const length = Number(response.headers.get('content-length') ?? '0');
  if (!response.ok || !type.startsWith('image/') || length > POSTER_LIMITS.bytes) {
    await response.body?.cancel();
    return null;
  }
  const body = Buffer.from(await response.arrayBuffer());
  return body.length > POSTER_LIMITS.bytes ? null : body;
}

// The post's images that could be fetched and read, made smaller. One that fails is left out; none, an empty list.
export async function posterImages(
  urls: string[],
  referer: string,
  fetchImage: typeof fetch = fetch,
): Promise<Buffer[]> {
  const images: Buffer[] = [];
  for (const url of urls.slice(0, POSTER_LIMITS.images)) {
    try {
      // oxlint-disable-next-line no-await-in-loop -- one request at a time, politely
      const body = await fetched(url, referer, fetchImage);
      if (body !== null) {
        // oxlint-disable-next-line no-await-in-loop -- as above
        images.push(await downscaled(body));
      }
    } catch {
      // An image that cannot be fetched or read is no reading.
    }
  }
  return images;
}
