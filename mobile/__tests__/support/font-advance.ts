/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The advance widths of one of the app's own fonts, read from its file in `assets/fonts`: how wide a line of words is
// drawn at a size, for a test that a line fits the room it is given. It reads the font's cmap (format 12), hhea, head
// and hmtx tables; a letter the font lacks counts as its first glyph.
interface Bytes {
  readUInt16BE: (offset: number) => number;
  readUInt32BE: (offset: number) => number;
  toString: (encoding: 'latin1', start: number, end: number) => string;
}
// The app's types have no Node.js: what this file uses of it, typed here.
// oxlint-disable-next-line no-underscore-dangle -- Jest gives each test file its own folder by this name
declare const __dirname: string;
const { readFileSync } = jest.requireActual<{ readFileSync: (path: string) => Bytes }>('node:fs');
const { join } = jest.requireActual<{ join: (...parts: string[]) => string }>('node:path');

export function wordsWidthIn(font: string, words: string, size: number): number {
  // oxlint-disable-next-line no-underscore-dangle -- as above
  const data = readFileSync(join(__dirname, '..', '..', 'assets', 'fonts', `${font}.otf`));
  const tables = new Map<string, number>();
  for (let i = 0; i < data.readUInt16BE(4); i += 1) {
    tables.set(data.toString('latin1', 12 + 16 * i, 16 + 16 * i), data.readUInt32BE(20 + 16 * i));
  }
  const at = (tag: string): number => tables.get(tag) ?? 0;
  const unitsPerEm = data.readUInt16BE(at('head') + 18);
  const metrics = data.readUInt16BE(at('hhea') + 34);
  const cmap = at('cmap');
  let groups = 0;
  for (let i = 0; i < data.readUInt16BE(cmap + 2); i += 1) {
    const sub = cmap + data.readUInt32BE(cmap + 8 + 8 * i);
    if (data.readUInt16BE(sub) === 12) {
      groups = sub;
    }
  }
  const glyphOf = (code: number): number => {
    for (let i = 0; i < data.readUInt32BE(groups + 12); i += 1) {
      const row = groups + 16 + 12 * i;
      if (code >= data.readUInt32BE(row) && code <= data.readUInt32BE(row + 4)) {
        return data.readUInt32BE(row + 8) + code - data.readUInt32BE(row);
      }
    }
    return 0;
  };
  let units = 0;
  for (const letter of words) {
    const glyph = Math.min(glyphOf(letter.codePointAt(0) ?? 0), metrics - 1);
    units += data.readUInt16BE(at('hmtx') + 4 * glyph);
  }
  return (units / unitsPerEm) * size;
}
