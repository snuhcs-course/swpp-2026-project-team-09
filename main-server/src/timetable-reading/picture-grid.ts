/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import sharp from 'sharp';
import { type GridFound } from './grid-mapping.js';
import { gridGeometry, type SkippedBlock } from './grid-finding/grid-geometry.js';
import { smallCopy } from './grid-finding/small-copy.js';

// P06 ticket 213: the class blocks of a picture, found on the server as the app found them before: the picture is
// decoded upright (its EXIF orientation applied, as the app's native module does), cut down to the same 330-pixel-wide
// copy, and the same finding runs on it (`grid-finding/`). Null when no evenly spaced day columns are found, or when
// more blocks are found than a request may send: the model then reads the whole picture.

export interface PictureGrid {
  grid: GridFound;
  // The blocks found and not read: cut at their top, or two side by side that cannot be read as two classes.
  skipped: SkippedBlock[];
}

// The most pixels of a picture the server decodes. A decoded picture takes width x height x 4 bytes whatever its file's
// size, and a pod has 512 MiB: a phone's or tablet's screenshot has about 5 million pixels. sharp refuses a larger one
// before decoding it, and the model then reads the whole picture, which the server never decodes.
export const MOST_PIXELS = 16_000_000;

// How many times taller than wide a picture may be, upright. A phone's screenshot is a little over twice as tall as
// wide. The small copy keeps the picture's shape and never widens it, so a narrow picture thousands of pixels tall
// would be searched at its full height, in arrays of its size, with nothing to stop it.
export const MOST_TALL = 5;

// The picture's pixels, upright, as RGBA bytes row by row. Throws for a picture of more than MOST_PIXELS, or more than
// MOST_TALL times taller than wide, before decoding it.
export async function decodedPicture(bytes: Uint8Array): Promise<{ width: number; height: number; rgba: Uint8Array }> {
  const { width, height, orientation = 1 } = await sharp(bytes, { limitInputPixels: MOST_PIXELS }).metadata();
  // EXIF orientations 5 to 8 turn the picture on its side.
  const [across, down] = orientation >= 5 ? [height, width] : [width, height];
  if (down > across * MOST_TALL) {
    throw new Error(`The picture is too tall to find blocks on: ${across} x ${down}`);
  }
  const { data, info } = await sharp(bytes, { limitInputPixels: MOST_PIXELS })
    .rotate()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { width: info.width, height: info.height, rgba: new Uint8Array(data.buffer, data.byteOffset, data.length) };
}

export async function pictureGrid(bytes: Uint8Array, mostBlocks: number): Promise<PictureGrid | null> {
  const found = gridGeometry(smallCopy(await decodedPicture(bytes)));
  if (found === null || found.blocks.length === 0 || found.blocks.length > mostBlocks) {
    return null;
  }
  return { grid: { columns: found.columns, blocks: found.blocks }, skipped: found.skipped };
}
