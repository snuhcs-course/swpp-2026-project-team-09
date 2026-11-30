/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { readTutorialContent, TUTORIAL_FILE, type TutorialContent } from '../src/tutorial/tutorial-content.js';

// The facts the Assistant answers a quest from (getTutorial). What they leave out it answers as 확인되지 않아요 with the
// quest's link, so every quest needs one of each.

let content: TutorialContent;

beforeAll(async () => {
  content = await readTutorialContent(TUTORIAL_FILE);
});

describe("The quests' facts (P06 ticket 150)", () => {
  it('gives every quest a fact and a link, so that what the facts leave out still has a page to point to', () => {
    expect(content.quests.filter(({ facts }) => facts.length === 0).map(({ key }) => key)).toEqual([]);
    expect(content.quests.filter(({ links }) => links.length === 0).map(({ key }) => key)).toEqual([]);
  });

  it('gives every fact a web source and a day it was checked, none after today', () => {
    const facts = content.quests.flatMap(({ key, facts: own }) => own.map((fact) => ({ key, ...fact })));
    // The day in Seoul, where the pages are read.
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

    expect(facts.filter(({ source }) => !['http:', 'https:'].includes(new URL(source).protocol))).toEqual([]);
    expect(facts.filter(({ checked }) => !/^\d{4}-\d{2}-\d{2}$/u.test(checked) || checked > today)).toEqual([]);
  });

  it("gives the 2026 exam-period 셔틀's facts their end in their own words", () => {
    const night = content.quests.find(({ key }) => key === 'night-shuttle');
    const examPeriod = night?.facts.filter(({ text }) => text.includes('시험기간')) ?? [];

    expect(examPeriod.length).toBeGreaterThan(0);
    expect(examPeriod.filter(({ text }) => !text.includes('2026년 12월 14일까지'))).toEqual([]);
  });
});
