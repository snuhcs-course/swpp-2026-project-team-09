/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { checkedNames } from '../eval/interests/methods.ts';
import { shownOf } from '../eval/interests/report.ts';
import {
  agreementOf,
  cellsOf,
  countsOf,
  precisionOf,
  recallOf,
  shownBy,
  type Cells,
  type Verdict,
} from '../eval/interests/score.ts';
import {
  eventsSchema,
  FILES,
  freeWords,
  type Gold,
  goldSchema,
  type Labels,
  labelsSchema,
  partiesSchema,
  readInterestsFile,
  thresholdsSchema,
  topicNames,
  topicsSchema,
} from '../eval/interests/sets.ts';

// The interest-fit sets as committed (eval/interests/README.md) and the scorer. It reads the files only.

const interests = [...topicNames(), ...freeWords()];
const events = readInterestsFile(FILES.events, eventsSchema).events;
const parties = readInterestsFile(FILES.parties, partiesSchema).parties;

type LabelFile = (typeof FILES)[keyof typeof FILES];

const cellsOfFile = (file: Labels): Cells =>
  cellsOf({ ...file, items: file.items.map((item) => ({ ...item, settled: {} })) }, interests);

// Every item in order with the 42 names only, and a gold that keeps what the two passes agree on and settles the rest.
function expectLabels(firstFile: LabelFile, secondFile: LabelFile, goldFile: LabelFile, ids: string[]): void {
  const first = readInterestsFile(firstFile, labelsSchema);
  const second = readInterestsFile(secondFile, labelsSchema);
  const gold = readInterestsFile(goldFile, goldSchema);
  for (const file of [first, second, gold]) {
    expect(file.items.map(({ id }) => id)).toEqual(ids);
    for (const { fits, unclear } of file.items) {
      expect([...Object.keys(fits), ...Object.keys(unclear)].every((name) => interests.includes(name))).toBe(true);
      expect(Object.keys(fits).filter((name) => name in unclear)).toEqual([]);
    }
  }
  const [firstCells, secondCells, goldCells] = [cellsOfFile(first), cellsOfFile(second), cellsOfFile(gold)];
  for (const { id, settled } of gold.items) {
    for (const interest of interests) {
      const verdict = firstCells.get(id)?.get(interest);
      const agreed = verdict === secondCells.get(id)?.get(interest);
      expect(interest in settled).toBe(!agreed);
      if (agreed) {
        expect(goldCells.get(id)?.get(interest)).toBe(verdict);
      }
    }
  }
}

const ids = (items: { id: string }[]): string[] => items.map(({ id }) => id);

describe('The interest-fit sets', () => {
  it('holds 22 topics and 20 free words, none the same', () => {
    expect(new Set(interests).size).toBe(42);
  });

  it('holds the 170 events of set C in its parts and 60 written 파티, 20 of them for development', () => {
    expect(events).toHaveLength(170);
    expect(events.filter(({ part }) => part === 'development')).toHaveLength(49);
    expect(parties).toHaveLength(60);
    expect(parties.filter(({ part }) => part === 'development')).toHaveLength(20);
  });

  it('labels every event in order, and the gold keeps what the two passes agree on', () => {
    expectLabels(FILES.eventsFirst, FILES.eventsSecond, FILES.eventsGold, ids(events));
  });

  it('labels every 파티 in order, and the gold keeps what the two passes agree on', () => {
    expectLabels(FILES.partiesFirst, FILES.partiesSecond, FILES.partiesGold, ids(parties));
  });

  it('keeps the thresholds the user ruled before the held-out read', () => {
    const { status, ruledOn, heldOut, thresholds } = readInterestsFile(FILES.thresholds, thresholdsSchema);
    expect(status).toBe('ruled');
    expect(ruledOn).toBe('2026-12-04');
    expect(heldOut).toEqual({ methods: ['today', 'list', 'score'], scoreThreshold: 60, runs: 3 });
    expect(thresholds.filter(({ exempt }) => exempt !== undefined)).toEqual([
      { metric: 'precision', interests: 'words', floor: 0.6, target: 0.8, exempt: ['list'] },
    ]);
    expect(thresholds.every(({ floor, target }) => floor <= target)).toBe(true);
    expect(readInterestsFile(FILES.topics, topicsSchema).topics).toHaveLength(22);
  });
});

const gold: Gold = {
  labeller: 'test',
  labelledOn: '2026-12-03',
  items: [
    { id: 'c-001', fits: { 운동: 'q', 축구: 'q' }, unclear: {}, settled: {} },
    { id: 'c-002', fits: { 운동: 'q' }, unclear: {}, settled: {} },
    { id: 'c-003', fits: {}, unclear: { 운동: 'q | why' }, settled: {} },
    { id: 'c-004', fits: {}, unclear: {}, settled: {} },
  ],
};
const cells = cellsOf(gold, ['운동', '축구']);
const scoreIds = ['c-001', 'c-002', 'c-003', 'c-004'];

describe('The interest-fit score', () => {
  it('counts what is shown against the gold and leaves the unclear cells out', () => {
    const counts = countsOf(cells, scoreIds, '운동', new Set(['c-001', 'c-003', 'c-004']));
    expect(counts).toEqual({ shownFit: 1, shownNotFit: 1, notShownFit: 1, unclearShown: 1, unclearNotShown: 0 });
    expect(precisionOf(counts)).toBe(0.5);
    expect(recallOf(counts)).toBe(0.5);
  });

  it('charges a word matched through its topic for the items of the topic that do not fit the word', () => {
    const itemTopics = new Map([
      ['c-001', ['운동']],
      ['c-002', ['운동']],
      ['c-003', []],
      ['c-004', []],
    ]);
    const shown = shownOf({ itemTopics, interestTopics: new Map([['축구', ['운동']]]), judged: null }, '축구');
    expect(shown).toEqual(shownBy(itemTopics, ['운동']));
    const counts = countsOf(cells, scoreIds, '축구', shown);
    expect(precisionOf(counts)).toBe(0.5);
    expect(recallOf(counts)).toBe(1);
  });

  it('gives no precision when nothing is shown, and no recall when nothing fits', () => {
    expect(precisionOf(countsOf(cells, ['c-004'], '축구', new Set()))).toBeNull();
    expect(recallOf(countsOf(cells, ['c-004'], '축구', new Set()))).toBeNull();
  });
});

describe('The agreement and the answers checked', () => {
  it("measures the two passes' agreement beyond chance", () => {
    const pairs: [Verdict, Verdict][] = [
      ['fits', 'fits'],
      ['does not fit', 'does not fit'],
      ['fits', 'unclear'],
      ['does not fit', 'does not fit'],
    ];
    const { observed, kappa } = agreementOf(pairs);
    expect(observed).toBe(0.75);
    expect(kappa).toBeCloseTo(0.6, 5);
  });

  it('keeps an answer of list names only, each once', () => {
    const topics = [
      { name: '운동', meaning: 'm' },
      { name: '게임', meaning: 'm' },
    ];
    expect(checkedNames([' 운동', '운동', '게임'], topics, 3)).toEqual(['운동', '게임']);
    expect(checkedNames(['축구'], topics, 3)).toEqual([]);
    expect(checkedNames(['운동', '게임'], topics, 1)).toEqual([]);
  });
});
