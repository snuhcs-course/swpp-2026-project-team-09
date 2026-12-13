/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-24  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-25  Fable 5.2  prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

// The three documents a User agrees to by signing in.
export const LEGAL_DOCUMENTS = {
  terms: '이용약관',
  privacy: '개인정보 처리방침',
  location: '위치정보 이용약관',
} as const;

export type LegalDocument = keyof typeof LEGAL_DOCUMENTS;

export function isLegalDocument(name: string): name is LegalDocument {
  return Object.hasOwn(LEGAL_DOCUMENTS, name);
}

export interface LegalSection {
  heading: string;
  paragraphs: readonly string[];
  // A name by which a link opens the document at this part: `/legal/privacy?part=error-reports`.
  part?: string;
}

// The privacy policy's part on error reports (P08), which the switch "오류 보고 보내기" in 내 정보 opens.
export const ERROR_REPORTS_PART = 'error-reports';
export const ERROR_REPORTS_HEADING = '오류 보고';

// The privacy policy's part on usage data (P08 ticket 11), which the consent screen's item and the switch "사용 기록
// 보내기" in 내 정보 open.
export const USAGE_PART = 'usage';
export const USAGE_HEADING = '사용 기록';

// Who operates the service and how to reach them, as the owner gave them (P08 ticket 20). Every place of the three
// documents that names the operator, the two officers, the contact or the date reads these.
const OPERATOR_NAMES = '김태현, 윤유상, 안진영, 함재현';
export const OPERATOR = `SNU Now 팀 (${OPERATOR_NAMES})`;
// The privacy officer and the location information officer: the operators, jointly.
export const OFFICERS = `SNU Now 팀 공동 (${OPERATOR_NAMES})`;
export const CONTACT_EMAILS =
  '김태현 taehyon9495@snu.ac.kr, 안진영 andy0808opp@snu.ac.kr, 윤유상 fyoon46@snu.ac.kr, 함재현 jaehyun320@snu.ac.kr';
// The day the three documents take effect.
export const EFFECTIVE_DATE = '2026년 12월 7일';

// The documents' text is in `./legal-texts/`, a file for each.
