/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { writeFileSync } from 'node:fs';
import { decodePng } from '../../src/timetable-reading/grid-finding/png.ts';
import { smallCopy } from '../../src/timetable-reading/grid-finding/small-copy.ts';

// P15-52: the small copy of a PNG screenshot as the native OCR module made it (`smallCopy`), saved as
// `mobile/__tests__/fixtures/timetable-ocr/<name>.pixels.json` for the screenshots that have no saved ML Kit output.
// Run in main-server/: `node eval/timetable-reading/pixels.ts everytime-2 snutt-4 …`.

const FIXTURES = new URL('../../../mobile/__tests__/fixtures/timetable-ocr/', import.meta.url);

for (const name of process.argv.slice(2)) {
  const image = decodePng(new URL(`${name}.png`, FIXTURES).pathname);
  const copy = smallCopy(image);
  const pixels = { ...copy, rgba: Buffer.from(copy.rgba).toString('base64') };
  const saved = { width: image.width, height: image.height, pixels };
  writeFileSync(new URL(`${name}.pixels.json`, FIXTURES), `${JSON.stringify(saved)}\n`);
}
