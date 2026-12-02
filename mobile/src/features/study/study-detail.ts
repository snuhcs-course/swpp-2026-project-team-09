/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LibrarySpace } from '@/api/assistant-types';

// Moved out of `features/map/adapter.ts` for its length.

// One Study Space as its building's card lists it. `refusal` is what a press on a space the User may not use says,
// "경영대학 학생만 사용할 수 있어요"; null for one the User may use.
export interface StudyRow {
  key: string;
  name: string;
  // "07:00–23:00", or "운영 시간 확인 필요".
  hours: string;
  link: string | null;
  refusal: string | null;
}

export interface StudyDetail {
  rows: StudyRow[];
  // 관정관's seat sectors the User may book, which the phone reads through the Library Session; null elsewhere.
  sectors: readonly LibrarySpace[] | null;
}
