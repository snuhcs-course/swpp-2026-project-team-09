/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fontWidths } from './support/font-widths';

// The app's types have no Node.js: what this test uses of it, typed here.
// oxlint-disable-next-line no-underscore-dangle -- Jest gives each test file its own folder by this name
declare const __dirname: string;
interface Entry {
  name: string;
  isDirectory: () => boolean;
}
const { readdirSync, readFileSync } = jest.requireActual<{
  readdirSync: (dir: string, options: { withFileTypes: true }) => Entry[];
  readFileSync: (file: string, encoding: 'utf8') => string;
}>('node:fs');
const path = jest.requireActual<{
  join: (...parts: string[]) => string;
  relative: (from: string, to: string) => string;
}>('node:path');

// A notice is at most two lines (`NoticeLine`). Its narrowest place is the map with no card on a phone 360 wide:
// 72 from each side, 16 of padding at each end, and an icon of 18 with a gap of 8 before the words.
const PHONE = 360;
const WORDS_WIDTH = PHONE - 72 * 2 - 16 * 2;
const ICON_WIDTH = 18 + 8;
const SIZE = 14;
const LARGE_FONT = 1.3;

// oxlint-disable-next-line no-underscore-dangle -- the folder of this file, as Jest gives it
const SOURCE = path.join(__dirname, '..', 'src');
// oxlint-disable-next-line no-underscore-dangle -- as above
const font = fontWidths(path.join(__dirname, '..', 'assets', 'fonts', 'Pretendard-SemiBold.otf'));

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const at = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      return sourceFiles(at);
    }
    return /\.tsx?$/u.test(entry.name) ? [at] : [];
  });
}

interface Notice {
  words: string;
  icon: boolean;
  file: string;
}

// The string constants a file declares, by name.
function constantsOf(code: string): Map<string, string> {
  return new Map(
    [...code.matchAll(/const (\w+) = (?:'([^'\n]*)'|`([^`\n]*)`)/gu)].map(
      ([, name = '', quoted, templated]) => [name, quoted ?? templated ?? ''] as const,
    ),
  );
}

// The words the code hands a notice as they are written in it: a string, or a constant that holds one. A part
// filled in while the app runs, such as a name, stands as three syllables. Words made by a function are not read.
function notices(): Notice[] {
  const files = sourceFiles(SOURCE).map((file) => ({ file, code: readFileSync(file, 'utf8') }));
  const everywhere = new Map(files.flatMap(({ code }) => [...constantsOf(code)]));
  return files.flatMap(({ file, code }) => {
    const here = constantsOf(code);
    return [...code.matchAll(/\b(?:showToast|say)\(\s*([^,)\n]+)([^;]*)/gu)].flatMap(([, argument = '', rest = '']) => {
      const name = argument.trim();
      const written = /^(['`])(.*)\1$/u.exec(name)?.[2] ?? here.get(name) ?? everywhere.get(name);
      if (written === undefined) {
        return [];
      }
      const words = written.replaceAll(/\$\{[^}]*\}/gu, '가나다');
      return [{ words, icon: rest.includes('icon:'), file: path.relative(SOURCE, file) }];
    });
  });
}

// How many lines the words take in `width`, broken between words as Korean text is, a word too long for a line
// broken where it runs out.
function linesOf(words: string, width: number, scale: number): number {
  const size = SIZE * scale;
  const space = font.width(' ', size);
  let lines = 1;
  let used = 0;
  for (const word of words.split(' ')) {
    const wide = font.width(word, size);
    if (used > 0 && used + space + wide <= width) {
      used += space + wide;
    } else if (used === 0 && wide <= width) {
      used = wide;
    } else {
      lines += used === 0 ? 0 : 1;
      lines += Math.floor(wide / width);
      used = wide % width;
    }
  }
  return lines;
}

const all = notices();

describe('the words of every notice', () => {
  it('are read from the code', () => {
    expect(all.length).toBeGreaterThan(40);
  });

  it.each(all.map((notice) => [notice.words, notice.file, notice] as const))(
    '"%s" (%s) takes at most two lines at a font scale of 1.3 on the map of a phone 360 wide',
    (_words, _file, notice) => {
      const width = WORDS_WIDTH - (notice.icon ? ICON_WIDTH : 0);

      expect(linesOf(notice.words, width, LARGE_FONT)).toBeLessThanOrEqual(2);
    },
  );

  it('measures one line and two as the line breaks', () => {
    expect(linesOf('지금은 셔틀 운행 시간이 아니에요', WORDS_WIDTH, 1)).toBe(1);
    expect(linesOf('지금은 셔틀 운행 시간이 아니에요', WORDS_WIDTH, LARGE_FONT)).toBe(2);
    expect(linesOf('지금은 셔틀버스가 운행하지 않아요 · 평일 08:00–21:00', WORDS_WIDTH, LARGE_FONT)).toBe(3);
  });
});
