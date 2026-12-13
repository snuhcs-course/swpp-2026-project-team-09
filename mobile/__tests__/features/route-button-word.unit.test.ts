/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { ROUTE_BUTTON } from '@/features/map/route-words';
import { toStudyCards } from '@/features/study/adapter';

// P06 ticket 100, the user (2026-11-30): "어떤 버튼은 가는 길이고 어떤 버튼은 길 찾기인데 통일 시키면 좋을 듯". Every button
// that starts the directions to a place says one word, `ROUTE_BUTTON`, taken from one place. Sentences about the way
// keep their words. Partitions: a map card's button built by an adapter; each button's source, which takes the word
// from the shared constant and spells no other.

// The app's types have no Node.js: what this test uses of it, typed here, as `fixture-copies.unit` does.
// oxlint-disable-next-line no-underscore-dangle -- Jest gives each test file its own folder by this name
declare const __dirname: string;
const { readFileSync } = jest.requireActual<{ readFileSync: (path: string, encoding: 'utf8') => string }>('node:fs');
const { join } = jest.requireActual<{ join: (...parts: string[]) => string }>('node:path');

// oxlint-disable-next-line no-underscore-dangle -- as above
const MOBILE = join(__dirname, '..', '..');

const BUTTONS = [
  'src/features/map/quest-cards.ts',
  'src/features/study/adapter.ts',
  'src/screens/main/place-card.tsx',
  'src/screens/main/answer/lookup-card.tsx',
  'src/screens/main/answer/taken-card.tsx',
  'src/screens/main/library/bookings-cards.tsx',
  'src/screens/main/library/library-done.tsx',
  'src/screens/main/tutorial/guide-bubble.tsx',
];

describe('the word on a button that starts the directions', () => {
  it('is 길찾기', () => {
    expect(ROUTE_BUTTON).toBe('길찾기');
  });

  it("is a study building's card's button", () => {
    const place = { id: 'p58', number: '58', name: '경영대학', latitude: 37.46, longitude: 126.95 };
    const [card] = toStudyCards([{ place, name: '경영학도서관', usable: true, liveSeats: null, spaces: [] }]);

    expect(card?.primary).toEqual({ label: ROUTE_BUTTON, action: 'route' });
  });

  it.each(BUTTONS)('is taken from the shared word in %s, which spells no other', (path) => {
    const source = readFileSync(join(MOBILE, path), 'utf8');
    const code = source
      .split('\n')
      .filter((line) => !line.trimStart().startsWith('//') && !line.trimStart().startsWith('*'))
      .join('\n');

    expect(code).toContain('ROUTE_BUTTON');
    expect(code).not.toMatch(/['">]\s*(가는 길|길 안내|길찾기)\s*['"<]/u);
  });
});
