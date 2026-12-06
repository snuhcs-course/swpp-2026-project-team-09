/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import {
  CONTACT_EMAILS,
  EFFECTIVE_DATE,
  ERROR_REPORTS_PART,
  LEGAL_DOCUMENTS,
  type LegalDocument,
  OFFICERS,
  OPERATOR,
  USAGE_PART,
} from '@/screens/legal-documents';
import { LEGAL_TEXTS } from '@/screens/legal-texts';

// The three legal documents' text (P08 ticket 20): each is written whole, none holds a placeholder, and the legal
// screen can key its rows by a part's heading and a paragraph's words.

const DOCUMENTS = ['terms', 'privacy', 'location'] as const satisfies readonly LegalDocument[];

function wordsOf(document: LegalDocument): string[] {
  return LEGAL_TEXTS[document].flatMap(({ heading, paragraphs }) => [heading, ...paragraphs]);
}

describe.each(DOCUMENTS)('the text of %s', (document) => {
  it('has parts, each with a heading and at least one paragraph', () => {
    expect(LEGAL_TEXTS[document].length).toBeGreaterThan(10);
    for (const { heading, paragraphs } of LEGAL_TEXTS[document]) {
      expect(heading.trim()).not.toBe('');
      expect(paragraphs.length).toBeGreaterThan(0);
      for (const paragraph of paragraphs) {
        expect(paragraph.trim()).toBe(paragraph);
        expect(paragraph).not.toBe('');
      }
    }
  });

  it('holds no square bracket, so no placeholder reaches a User', () => {
    for (const words of wordsOf(document)) {
      expect(words).not.toMatch(/[[\]]/u);
    }
  });

  it('holds none of the words a draft leaves for later', () => {
    for (const words of wordsOf(document)) {
      expect(words).not.toMatch(/내용이 들어갈 것|확인 필요|검토 필요|결정 필요|텔레메트리 확장 제안|\$\{|undefined/u);
    }
  });

  it("names each heading once, and each paragraph once within its part: they are the rows' keys", () => {
    const headings = LEGAL_TEXTS[document].map(({ heading }) => heading);
    expect(new Set(headings).size).toBe(headings.length);
    for (const { paragraphs } of LEGAL_TEXTS[document]) {
      expect(new Set(paragraphs).size).toBe(paragraphs.length);
    }
  });

  it('names the operator, the contact and the day it takes effect from the shared values', () => {
    const words = wordsOf(document);
    expect(words.some((paragraph) => paragraph.includes(OPERATOR))).toBe(true);
    expect(words.filter((paragraph) => paragraph.includes(CONTACT_EMAILS))).toHaveLength(1);
    expect(words).toContain(`시행일: ${EFFECTIVE_DATE}`);
  });
});

describe('the three documents', () => {
  it('are the ones the app names', () => {
    expect([...DOCUMENTS].toSorted()).toEqual(Object.keys(LEGAL_DOCUMENTS).toSorted());
    expect(Object.keys(LEGAL_TEXTS).toSorted()).toEqual(Object.keys(LEGAL_DOCUMENTS).toSorted());
  });
});

describe('the shared values', () => {
  it('hold no square bracket either', () => {
    for (const value of [OPERATOR, OFFICERS, CONTACT_EMAILS, EFFECTIVE_DATE]) {
      expect(value).not.toMatch(/[[\]]/u);
      expect(value.trim()).not.toBe('');
    }
  });

  it('name the two officers in their own documents', () => {
    expect(wordsOf('privacy')).toContain(`개인정보 보호책임자: ${OFFICERS}`);
    expect(wordsOf('location')).toContain(`위치정보관리책임자: ${OFFICERS}`);
  });
});

describe("the privacy policy's parts that links open", () => {
  it.each([
    [ERROR_REPORTS_PART, '오류 보고'],
    [USAGE_PART, '사용 기록'],
  ])('has the part "%s" once, under the heading "%s"', (part, heading) => {
    const parts = LEGAL_TEXTS.privacy.filter((section) => section.part === part);
    expect(parts.map((section) => section.heading)).toEqual([heading]);
  });

  it('gives a part to no other document', () => {
    for (const document of ['terms', 'location'] as const) {
      expect(LEGAL_TEXTS[document].filter(({ part }) => part !== undefined)).toEqual([]);
    }
  });
});
