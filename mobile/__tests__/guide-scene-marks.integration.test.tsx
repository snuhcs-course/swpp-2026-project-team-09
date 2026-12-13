/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { screen } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { lookOf, wordsUnder } from './support/markers';
import { startFresh } from './support/mocks';
import { openGuide } from './support/tutorial';

// A guide's scene on the map (the user's decision of 2026-12-01, P06 ticket 145): the item's places on the map's one
// mark in the guide's rose. The shown step is the chosen mark with its number and the answer's pick label (its name,
// then its hours or its building line in grey); every other step is the pale numbered candidate with no label; a step
// without a place leaves none chosen and dims them all. Against the mocks' guides.

jest.mock('expo-location');
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

jest.setTimeout(150000);

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const GUIDE = { kind: 'guide' };

interface Drawn {
  symbol: unknown;
  label: unknown[] | null;
}

// What a mark named `name` draws, from its look's name (`answerName`): its round's role, number and flags, and its
// label's side, tone, title, line and flags, or null.
function drawn(name: string): Drawn {
  const look = String(lookOf(name));
  expect(look.startsWith('answer:')).toBe(true);
  const parts: unknown = JSON.parse(look.slice('answer:'.length));
  const list: unknown[] = Array.isArray(parts) ? parts : [];
  const label = list[3];
  return { symbol: list[2], label: Array.isArray(label) ? (label as unknown[]) : null };
}

function tab(name: string): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('tab', { name });
}

describe("a guide's scene", () => {
  it('draws the shown step chosen with its label, and the other pale and numbered', async () => {
    await openGuide('thousand-won-meals');

    const shown = drawn('학생회관');
    expect(shown.symbol).toEqual(['pick', 1, GUIDE]);
    expect(shown.label?.slice(1, 4)).toEqual(['pick', '학생회관', '63동']);
    expect(shown.label).toContainEqual(GUIDE);
    expect(shown.label).toContain('quiet');
    expect(drawn('제1공학관')).toEqual({ symbol: ['candidate', 2, GUIDE], label: null });
  });

  it("dims every mark at a step without a place, and labels a step's hours", async () => {
    const user = await openGuide('laptop-rental');

    expect(drawn('IT Service Center')).toEqual({ symbol: ['candidate', 2, 'faded', GUIDE], label: null });

    await user.press(tab('대여'));

    const shown = drawn('IT Service Center');
    expect(shown.symbol).toEqual(['pick', 2, GUIDE]);
    expect(shown.label?.slice(1, 4)).toEqual(['pick', 'IT Service Center', '평일 09:00–18:00']);
  });
});

// The user's phone (2026-12-01): 학생증's places, to choose a kind by, stood as empty pale circles with their names
// under them. A guide place with no number is the guide's own solid round with its compass and no words, as on the
// everyday map (P06 ticket 172).
describe("a guide's places with no number", () => {
  it("are the guide's round with no words while a kind is to be chosen", async () => {
    await openGuide('s-card');

    expect(String(lookOf('학생지원센터')).startsWith('guide:')).toBe(true);
    expect(wordsUnder('학생지원센터', '학생지원센터')).toBeNull();
  });
});
