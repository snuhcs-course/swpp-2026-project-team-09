/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

// How a Restaurant is found by what a person calls it. The Co-op's own names are not what students say: nobody says
// 생협기숙사(919동) for the dormitory's Restaurant, so 기숙사 식당 found nothing (beta, 2026-12).

// Spaces and case do not count when a name is matched.
const compact = (words: string): string => words.replaceAll(/\s/gu, '').toLowerCase();

// The words a person adds or leaves out: 기숙사 식당 for 생협기숙사(919동), 901동 식당 for 아워홈(901동). 생협 runs nearly
// every Restaurant, so it names none.
const KIND_WORDS = /식당|학식|생협/gu;

// What students call a Restaurant where its name holds none of it, by the Restaurant's name as GET /menus gives it.
const OTHER_NAMES: Readonly<Record<string, readonly string[]>> = {
  '생협기숙사(919동)': ['관악사', '긱사', '긱식', '기식'],
  학생회관식당: ['학관'],
  '3식당': ['제3', '삼식당', '농식'],
};

// The parts of a name that say which Restaurant it is: 기숙사 and 919동 of 생협기숙사(919동).
function partsOf(name: string): string[] {
  return name
    .toLowerCase()
    .replaceAll(KIND_WORDS, ' ')
    .split(/[\s()]+/u)
    .filter((part) => part !== '');
}

// A part is named by the whole of it, or by all but its last letter: 동원 for 동원관. Less would let 학생 name
// 학생회관식당 and 2동 name 302동식당.
function namesPart(part: string, bare: string): boolean {
  return part === bare || (bare.length >= 2 && bare.length === part.length - 1 && part.startsWith(bare));
}

// The names the words name: the one they name exactly; else those that hold them; else those a part of which they
// name once 식당 is left out, or that students call exactly so: 학관 is 학생회관식당, and 제2공학관 is not. Empty when
// none does.
export function restaurantsNamed(names: readonly string[], said: string): string[] {
  const words = compact(said);
  const exactly = names.filter((name) => compact(name) === words);
  if (exactly.length === 1) {
    return exactly;
  }
  const holding = names.filter((name) => compact(name).includes(words));
  if (holding.length > 0) {
    return holding;
  }
  const bare = words.replaceAll(KIND_WORDS, '').replaceAll(/[()]/gu, '');
  return names.filter(
    (name) =>
      partsOf(name).some((part) => namesPart(part, bare)) ||
      (OTHER_NAMES[name] ?? []).some((other) => [words, bare].includes(compact(other))),
  );
}
