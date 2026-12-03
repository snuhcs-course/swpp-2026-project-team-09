/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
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
const isExtra = (post: string): boolean => post.startsWith('extra-');
const ids = (items: { id: string }[]): string[] => items.map(({ id }) => id);
const rowsOf = (items: { id: string; sessions: { n: number }[]; periods: { n: number }[] }[]): string[] =>
  items.flatMap(({ id, sessions, periods }) => [
    ...sessions.map(({ n }) => `${id} s${n}`),
    ...periods.map(({ n }) => `${id} p${n}`),
  ]);

describe('The parts of set C', () => {
  it('develops on 30 posts of each Source and holds out the other 140', () => {
    const development = setC.filter(({ part }) => part === 'development');
    expect(development.filter(({ post }) => isExtra(post))).toHaveLength(30);
    expect(development.filter(({ post }) => !isExtra(post))).toHaveLength(30);
    expect(setC.filter(({ part }) => part === 'held-out')).toHaveLength(140);
  });
});

describe('The saved posts of set C', () => {
  it('each has its record', () => {
    const known = new Set(posts.map(({ post }) => post));
    expect(setC.filter(({ post }) => !known.has(post))).toEqual([]);
  });
});

describe('Set C', () => {
  it('holds 100 posts of SNU Now and then 100 of extra.snu, numbered in order', () => {
    expect(setC).toHaveLength(200);
    expect(setC.slice(0, 100).filter(({ post }) => isExtra(post))).toEqual([]);
    expect(setC.slice(100).filter(({ post }) => !isExtra(post))).toEqual([]);
    expect(ids(setC)).toEqual(setC.map((_, index) => `c-${String(index + 1).padStart(3, '0')}`));
  });

  it('holds no post twice, and none of sets A and B', () => {
    expect(new Set(setC.map(({ post }) => post)).size).toBe(setC.length);
    const earlier = new Set([...setA.map(({ post }) => post), ...setB.flatMap(({ a, b }) => [a.post, b.post])]);
    expect(setC.filter(({ post }) => earlier.has(post))).toEqual([]);
  });
});

describe('The labels of set C', () => {
  const gold = readCollectionFile(LABEL_FILES.cGold, goldCSchema);
  const files = [
    readCollectionFile(LABEL_FILES.cFirst, labelsCSchema),
    readCollectionFile(LABEL_FILES.cSecond, labelsCSchema),
    gold,
  ];
  const places = placeLabels();

  it('each file covers c-001 to c-200, in order', () => {
    for (const { items } of files) {
      expect(ids(items)).toEqual(ids(setC));
    }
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
        items.filter(
          ({ announcesEvent, sessions, periods }) => !announcesEvent && sessions.length + periods.length > 0,
        ),
      ).toEqual([]);
    }
  });

  it('the poster readings each cover the same posts of set C', () => {
    const first = readCollectionFile(LABEL_FILES.cFirstPosters, labelsCSchema);
    const second = readCollectionFile(LABEL_FILES.cSecondPosters, labelsCSchema);
    expect(ids(second.items)).toEqual(ids(first.items));
    const known = new Set(ids(setC));
    expect(ids(first.items).filter((id) => !known.has(id))).toEqual([]);
  });

  it('the gold file says why a person must decide an item', () => {
    expect(gold.items.filter(({ needsHuman, reason }) => needsHuman !== (reason !== null))).toEqual([]);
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
  it("cover every row of the gold file's posts with a sitting, in both passes", () => {
    for (const file of [LABEL_FILES.cFirstNames, LABEL_FILES.cSecondNames]) {
      const named = new Set(rowsOf(readCollectionFile(file, namesCSchema).items));
      expect(rowsOf(gold.items).filter((row) => !named.has(row))).toEqual([]);
    }
  });

  it('give every row of the gold file a name or null', () => {
    const rows = gold.items.flatMap(({ sessions, periods }) => [sessions, periods]).flat();
    expect(rows.filter(({ name }) => name === undefined)).toEqual([]);
  });
});

describe('The ruling of 2026-12-03 on the gold file', () => {
  const gold = readCollectionFile(LABEL_FILES.cGold, goldCSchema);

  it('an event gives at least one day people gather, and no span without open days remains', () => {
    expect(
      gold.items.flatMap(({ id, periods }) => periods.filter(({ weekdays }) => weekdays === 'unknown').map(() => id)),
    ).toEqual([]);
    const withoutDay = gold.items.filter(
      ({ announcesEvent, sessions, periods }) =>
        announcesEvent && periods.length === 0 && sessions.every(({ start }) => start === 'none'),
    );
    expect(withoutDay.map(({ id }) => id)).toEqual([]);
  });
});
