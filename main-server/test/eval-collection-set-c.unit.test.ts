/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  LABEL_FILES,
  placeLabels,
  postsSchema,
  readCollectionFile,
  setASchema,
  setBSchema,
} from '../eval/collection/sets.ts';
import {
  goldCSchema,
  goldDSchema,
  labelsCSchema,
  namesCSchema,
  labelsDSchema,
  setCSchema,
  setDSchema,
} from '../eval/collection/sets-c.ts';

// Sets C and D as committed (README, Set C): their make-up and the form of their label files. It reads the files only.

const posts = readCollectionFile('posts.yaml', postsSchema);
const setA = readCollectionFile('set-a.yaml', setASchema);
const setB = readCollectionFile('set-b.yaml', setBSchema);
const setC = readCollectionFile('set-c.yaml', setCSchema);
// The first 200 posts, and the 130 added on 2026-12-04: a fresh held-out part (c-201–c-300) and development posts
// that say something on selection (c-301–c-330).
const first200 = setC.slice(0, 200);
const added = setC.slice(200, 330);
// The third held-out sample (c-331–c-400), drawn after the first two held-out parts had been analysed.
const third = setC.slice(330);
const isExtra = (post: string): boolean => post.startsWith('extra-');
const ids = (items: { id: string }[]): string[] => items.map(({ id }) => id);
const rowsOf = (items: { id: string; sessions: { n: number }[]; periods: { n: number }[] }[]): string[] =>
  items.flatMap(({ id, sessions, periods }) => [
    ...sessions.map(({ n }) => `${id} s${n}`),
    ...periods.map(({ n }) => `${id} p${n}`),
  ]);

describe('The parts of set C', () => {
  it('develops on 45 posts of each Source, holds out 140, and holds out 50 of each Source drawn afresh', () => {
    const development = setC.filter(({ part }) => part === 'development');
    expect(development.filter(({ post }) => isExtra(post))).toHaveLength(45);
    expect(development.filter(({ post }) => !isExtra(post))).toHaveLength(45);
    expect(setC.filter(({ part }) => part === 'held-out')).toHaveLength(140);
    const fresh = setC.filter(({ part }) => part === 'held-out-fresh');
    expect(fresh.filter(({ post }) => isExtra(post))).toHaveLength(50);
    expect(fresh.filter(({ post }) => !isExtra(post))).toHaveLength(50);
    expect(third.every(({ part }) => part === 'held-out-3')).toBe(true);
    expect(third.filter(({ post }) => isExtra(post))).toHaveLength(35);
    expect(third.filter(({ post }) => !isExtra(post))).toHaveLength(35);
  });
});

describe('The saved posts of set C', () => {
  it('each has its record', () => {
    const known = new Set(posts.map(({ post }) => post));
    expect(setC.filter(({ post }) => !known.has(post))).toEqual([]);
  });
});

describe('Set C', () => {
  it('holds 100 posts of SNU Now and then 100 of extra.snu, then the added ones, numbered in order', () => {
    expect(setC).toHaveLength(400);
    expect(first200.slice(0, 100).filter(({ post }) => isExtra(post))).toEqual([]);
    expect(first200.slice(100).filter(({ post }) => !isExtra(post))).toEqual([]);
    expect(ids(setC)).toEqual(setC.map((_, index) => `c-${String(index + 1).padStart(3, '0')}`));
  });

  it('adds the fresh held-out part and then the development posts, each SNU Now first', () => {
    const parts = added.map(({ part, post }) => `${part} ${isExtra(post) ? 'extra' : 'snu'}`);
    expect(parts.slice(0, 50).every((part) => part === 'held-out-fresh snu')).toBe(true);
    expect(parts.slice(50, 100).every((part) => part === 'held-out-fresh extra')).toBe(true);
    expect(parts.slice(100, 115).every((part) => part === 'development snu')).toBe(true);
    expect(parts.slice(115).every((part) => part === 'development extra')).toBe(true);
  });

  it('holds no post twice, and none of sets A and B', () => {
    expect(new Set(setC.map(({ post }) => post)).size).toBe(setC.length);
    const earlier = new Set([...setA.map(({ post }) => post), ...setB.flatMap(({ a, b }) => [a.post, b.post])]);
    expect(setC.filter(({ post }) => earlier.has(post))).toEqual([]);
  });
});

describe('The labels of set C', () => {
  const gold = readCollectionFile(LABEL_FILES.cGold, goldCSchema);
  const firstPasses = [
    readCollectionFile(LABEL_FILES.cFirst, labelsCSchema),
    readCollectionFile(LABEL_FILES.cSecond, labelsCSchema),
  ];
  const addedPasses = [
    readCollectionFile(LABEL_FILES.cFirstFresh, labelsCSchema),
    readCollectionFile(LABEL_FILES.cSecondFresh, labelsCSchema),
  ];
  const thirdPasses = [
    readCollectionFile(LABEL_FILES.cFirstThird, labelsCSchema),
    readCollectionFile(LABEL_FILES.cSecondThird, labelsCSchema),
  ];
  const files = [...firstPasses, ...addedPasses, ...thirdPasses, gold];
  const places = placeLabels();

  it('the first passes cover c-001 to c-200, the added c-201 to c-330, the third c-331 to c-400, the gold file all', () => {
    for (const { items } of firstPasses) expect(ids(items)).toEqual(ids(first200));
    for (const { items } of addedPasses) expect(ids(items)).toEqual(ids(added));
    for (const { items } of thirdPasses) expect(ids(items)).toEqual(ids(third));
    expect(ids(gold.items)).toEqual(ids(setC));
  });

  it('every place is a row of labels/places.tsv or none, and placeText only stands in for none', () => {
    for (const { items } of files) {
      const rows = items.flatMap(({ sessions, periods }) => [sessions, periods]).flat();
      expect(rows.filter(({ place }) => place !== 'none' && !places.has(place))).toEqual([]);
      expect(rows.filter(({ place, placeText }) => place !== 'none' && placeText !== null)).toEqual([]);
    }
  });

  it('a post that announces no event has no sitting', () => {
    for (const { items } of files) {
      expect(
        items.filter(({ isEvent, sessions, periods }) => !isEvent && sessions.length + periods.length > 0),
      ).toEqual([]);
    }
  });

  it('the gold file says why a person must decide an item', () => {
    expect(gold.items.filter(({ needsHuman, reason }) => needsHuman !== (reason !== null))).toEqual([]);
  });
});

describe('The poster readings of set C', () => {
  it.each([
    [LABEL_FILES.cFirstPosters, LABEL_FILES.cSecondPosters],
    [LABEL_FILES.cFirstFreshPosters, LABEL_FILES.cSecondFreshPosters],
    [LABEL_FILES.cFirstThirdPosters, LABEL_FILES.cSecondThirdPosters],
  ])('the poster readings %s and %s each cover the same posts of set C', (one, two) => {
    const first = readCollectionFile(one, labelsCSchema);
    const second = readCollectionFile(two, labelsCSchema);
    expect(ids(second.items)).toEqual(ids(first.items));
    const known = new Set(ids(setC));
    expect(ids(first.items).filter((id) => !known.has(id))).toEqual([]);
  });
});

describe('Set D', () => {
  const setD = readCollectionFile('set-d.yaml', setDSchema);
  const known = new Set(ids(setC));

  it('pairs two different posts of set C, no pair twice', () => {
    expect(setD.filter(({ a, b }) => a === b || !known.has(a) || !known.has(b))).toEqual([]);
    expect(new Set(setD.map(({ a, b }) => [a, b].toSorted().join(' '))).size).toBe(setD.length);
  });

  it('its three label files cover every pair, in order, with the same sides', () => {
    for (const file of [
      readCollectionFile(LABEL_FILES.dFirst, labelsDSchema),
      readCollectionFile(LABEL_FILES.dSecond, labelsDSchema),
      readCollectionFile(LABEL_FILES.dGold, goldDSchema),
    ]) {
      expect(file.items.map(({ id, a, b }) => [id, a.id, b.id])).toEqual(setD.map(({ id, a, b }) => [id, a, b]));
    }
  });
});

describe("The names of set C's sittings", () => {
  const gold = readCollectionFile(LABEL_FILES.cGold, goldCSchema);

  // The names were labelled before the ruling of 2026-12-03 dropped some rows, so they may name rows the gold has no more.
  // The added posts were labelled with their names in the passes themselves.
  it("cover every row of the gold file's first 200 posts with a sitting, in both passes", () => {
    const firstGold = gold.items.filter(({ id }) => Number(id.slice(2)) <= 200);
    for (const file of [LABEL_FILES.cFirstNames, LABEL_FILES.cSecondNames]) {
      const named = new Set(rowsOf(readCollectionFile(file, namesCSchema).items));
      expect(rowsOf(firstGold).filter((row) => !named.has(row))).toEqual([]);
    }
  });

  it('give every row of the gold file a name or null', () => {
    const rows = gold.items.flatMap(({ sessions, periods }) => [sessions, periods]).flat();
    expect(rows.filter(({ name }) => name === undefined)).toEqual([]);
  });
});

describe('The ruling of 2026-12-03 on the gold file', () => {
  const gold = readCollectionFile(LABEL_FILES.cGold, goldCSchema);

  it('an event gives at least one day people gather (goldCSchema allows no span without open days)', () => {
    const withoutDay = gold.items.filter(
      ({ isEvent, sessions, periods }) =>
        isEvent && periods.length === 0 && sessions.every(({ start }) => start === 'none'),
    );
    expect(withoutDay.map(({ id }) => id)).toEqual([]);
  });
});
