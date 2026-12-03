/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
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

// The picture's pixels, upright, as RGBA bytes row by row.
export async function decodedPicture(bytes: Uint8Array): Promise<{ width: number; height: number; rgba: Uint8Array }> {
  const { data, info } = await sharp(bytes).rotate().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { width: info.width, height: info.height, rgba: new Uint8Array(data.buffer, data.byteOffset, data.length) };
}

export async function pictureGrid(bytes: Uint8Array, mostBlocks: number): Promise<PictureGrid | null> {
  const found = gridGeometry(smallCopy(await decodedPicture(bytes)));
  if (found === null || found.blocks.length === 0 || found.blocks.length > mostBlocks) {
    return null;
  }
  return { grid: { columns: found.columns, blocks: found.blocks }, skipped: found.skipped };
}
