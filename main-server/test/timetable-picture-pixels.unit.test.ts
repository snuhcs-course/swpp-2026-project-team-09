/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { MOST_PIXELS, decodedPicture, pictureGrid } from '../src/timetable-reading/picture-grid.js';

// A single-colour PNG: a few kilobytes as a file, width x height x 4 bytes once decoded.
async function plainPng(width: number, height: number): Promise<Uint8Array> {
  const picture = sharp({ create: { width, height, channels: 3, background: { r: 255, g: 255, b: 255 } } });
  return new Uint8Array(await picture.png().toBuffer());
}

// A white picture with one red pixel every six pixels: each is a block of its own to the finding, about fifteen
// thousand of them on 330 x 1650.
async function dottedPng(width: number, height: number): Promise<Uint8Array> {
  const raw = Buffer.alloc(width * height * 3, 255);
  for (let y = 3; y < height; y += 6) {
    for (let x = 3; x < width; x += 6) {
      raw.set([230, 30, 30], (y * width + x) * 3);
    }
  }
  return new Uint8Array(
    await sharp(raw, { raw: { width, height, channels: 3 } })
      .png()
      .toBuffer(),
  );
}

describe('the pixels of a picture the server decodes', () => {
  it('refuses a picture of more pixels than the limit before decoding it', async () => {
    const side = Math.ceil(Math.sqrt(MOST_PIXELS)) + 100;
    const big = await plainPng(side, side);
    expect(big.length).toBeLessThan(5 * 1024 * 1024);
    await expect(decodedPicture(big)).rejects.toThrow(/pixel limit/u);
    await expect(pictureGrid(big, 80)).rejects.toThrow(/pixel limit/u);
  });

  it('refuses a narrow picture many times taller than wide, which the small copy would not shrink', async () => {
    const tall = await plainPng(330, 40_000);
    expect(330 * 40_000).toBeLessThan(MOST_PIXELS);
    await expect(decodedPicture(tall)).rejects.toThrow(/too tall/u);
    await expect(pictureGrid(tall, 80)).rejects.toThrow(/too tall/u);
  });

  it('decodes a long screenshot four times taller than wide', async () => {
    const { width, height } = await decodedPicture(await plainPng(1080, 4320));
    expect([width, height]).toEqual([1080, 4320]);
  });

  it('finds no blocks on a picture of thousands of coloured specks, without arrays of their number', async () => {
    const before = process.memoryUsage().arrayBuffers;
    await expect(pictureGrid(await dottedPng(330, 1650), 80)).resolves.toBeNull();
    expect(process.memoryUsage().arrayBuffers - before).toBeLessThan(64 * 1024 * 1024);
  });

  it('decodes a picture as large as a tablet screenshot', async () => {
    const { width, height } = await decodedPicture(await plainPng(2800, 1800));
    expect([width, height]).toEqual([2800, 1800]);
  });
});
