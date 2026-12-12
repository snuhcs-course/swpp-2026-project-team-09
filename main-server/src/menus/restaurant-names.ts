/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

// How a Restaurant is found by what a person calls it. The Co-op's own names are not what students say: nobody says
// 생협기숙사(919동) for the dormitory's Restaurant, so 기숙사 식당 found nothing (beta, 2026-12).

// Spaces and case do not count when a name is matched.
const compact = (words: string): string => words.replaceAll(/\s/gu, '').toLowerCase();

// The word a person adds or leaves out: 기숙사 식당 for 생협기숙사(919동), 901동 식당 for 아워홈(901동).
const KIND_WORDS = /식당|학식/gu;

// What students call a Restaurant where its name holds none of it, by the Restaurant's name as GET /menus gives it.
const OTHER_NAMES: Readonly<Record<string, readonly string[]>> = {
  '생협기숙사(919동)': ['관악사', '긱사', '긱식', '기식'],
  학생회관식당: ['학관'],
  '3식당': ['제3', '삼식당', '농식'],
};

// The names the words name: the one they name exactly; else those that hold them; else those that hold them without
// 식당, or that students call by them. Empty when none does.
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
  if (bare.length < 2) {
    return [];
  }
  return names.filter(
    (name) => compact(name).includes(bare) || (OTHER_NAMES[name] ?? []).some((other) => bare.includes(compact(other))),
  );
}
