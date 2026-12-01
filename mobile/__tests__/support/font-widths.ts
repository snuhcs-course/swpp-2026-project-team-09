/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

const { readFileSync } = jest.requireActual<{ readFileSync: (file: string) => Uint8Array }>('node:fs');

// The advance widths of an OpenType font, read from its own `cmap` and `hmtx` tables, so that a test can tell how
// wide a text is drawn without a screen.
export interface FontWidths {
  // How wide `words` are at `size`, without kerning.
  width: (words: string, size: number) => number;
}

function tables(font: DataView): Map<string, number> {
  const count = font.getUint16(4);
  const found = new Map<string, number>();
  for (let at = 12; at < 12 + count * 16; at += 16) {
    const tag = String.fromCodePoint(
      font.getUint8(at),
      font.getUint8(at + 1),
      font.getUint8(at + 2),
      font.getUint8(at + 3),
    );
    found.set(tag, font.getUint32(at + 8));
  }
  return found;
}

function table(found: Map<string, number>, tag: string): number {
  const offset = found.get(tag);
  if (offset === undefined) {
    throw new Error(`The font has no ${tag} table`);
  }
  return offset;
}

// The glyph of each character from the `cmap`'s format 4 subtable, which holds the Basic Multilingual Plane.
function glyphsOf(font: DataView, cmap: number): (code: number) => number {
  const subtables = font.getUint16(cmap + 2);
  for (let at = cmap + 4; at < cmap + 4 + subtables * 8; at += 8) {
    const start = cmap + font.getUint32(at + 4);
    if (font.getUint16(start) !== 4) {
      continue;
    }
    const segments = font.getUint16(start + 6) / 2;
    const ends = start + 14;
    const starts = ends + segments * 2 + 2;
    const deltas = starts + segments * 2;
    const ranges = deltas + segments * 2;
    return (code) => {
      for (let i = 0; i < segments; i += 1) {
        if (code > font.getUint16(ends + i * 2)) {
          continue;
        }
        const first = font.getUint16(starts + i * 2);
        if (code < first) {
          return 0;
        }
        const delta = font.getInt16(deltas + i * 2);
        const range = font.getUint16(ranges + i * 2);
        if (range === 0) {
          return (code + delta) & 0xffff;
        }
        const glyph = font.getUint16(ranges + i * 2 + range + (code - first) * 2);
        return glyph === 0 ? 0 : (glyph + delta) & 0xffff;
      }
      return 0;
    };
  }
  throw new Error('The font has no format 4 cmap');
}

export function fontWidths(file: string): FontWidths {
  const bytes = readFileSync(file);
  const font = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const found = tables(font);
  const unitsPerEm = font.getUint16(table(found, 'head') + 18);
  const metrics = font.getUint16(table(found, 'hhea') + 34);
  const hmtx = table(found, 'hmtx');
  const glyphOf = glyphsOf(font, table(found, 'cmap'));
  const advance = (glyph: number): number => font.getUint16(hmtx + Math.min(glyph, metrics - 1) * 4);
  return {
    width: (words, size) => {
      let units = 0;
      for (const character of words) {
        units += advance(glyphOf(character.codePointAt(0) ?? 0));
      }
      return (units / unitsPerEm) * size;
    },
  };
}
