/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

// The one place a post's sittings get their titles, whichever Source the post came from and whether the rules or a
// Judgement read them. One sitting is the post's title. Of several, a sitting with a name of its own is "title · name",
// and the rest "title (n회차)", n counting them among themselves by start order.

export interface TitledSitting {
  // The sitting's own name, as extra.snu's 강좌명. A name the post's title already says, or one every sitting shares,
  // tells nothing apart and is not used.
  name: string | null;
  start: Date | null;
}

function usedNames(title: string, sittings: TitledSitting[]): (string | null)[] {
  const names = sittings.map(({ name }) => {
    const trimmed = name?.trim() ?? '';
    return trimmed === '' || trimmed === title.trim() ? null : trimmed;
  });
  const distinct = new Set(names);
  return distinct.size > 1 ? names : names.map(() => null);
}

// The titles in the order of the sittings given. A sitting with no start comes after those with one, in the order given.
export function sittingTitles(title: string, sittings: TitledSitting[]): string[] {
  if (sittings.length <= 1) {
    return sittings.map(() => title);
  }
  const names = usedNames(title, sittings);
  const order = sittings
    .map(({ start }, index) => ({ at: start?.getTime() ?? Number.POSITIVE_INFINITY, index }))
    .toSorted((one, other) => one.at - other.at || one.index - other.index);
  const titles: string[] = [];
  let round = 0;
  for (const { index } of order) {
    const name = names[index] ?? null;
    if (name === null) {
      round += 1;
    }
    titles[index] = name === null ? `${title} (${round}회차)` : `${title} · ${name}`;
  }
  return titles;
}
