/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { Weekday } from '@/api/types';
import type { NativeOcrResult } from '@/features/timetable-ocr/native-ocr';

import everytime1 from '../fixtures/timetable-ocr/everytime-1.json';
import everytime1Truth from '../fixtures/timetable-ocr/everytime-1.truth.json';
import snutt1 from '../fixtures/timetable-ocr/snutt-1.json';
import snutt1Truth from '../fixtures/timetable-ocr/snutt-1.truth.json';
import snutt2 from '../fixtures/timetable-ocr/snutt-2.json';
import snutt2Truth from '../fixtures/timetable-ocr/snutt-2.truth.json';
import snutt3 from '../fixtures/timetable-ocr/snutt-3.json';
import snutt3Truth from '../fixtures/timetable-ocr/snutt-3.truth.json';

// The reference screenshots' saved OCR outputs, whose pixel copy the grid tests read, and their hand-written ground
// truth.

export const SCREENSHOTS = ['everytime-1', 'snutt-1', 'snutt-2', 'snutt-3'] as const;
export type Screenshot = (typeof SCREENSHOTS)[number];

const OUTPUTS: Record<Screenshot, NativeOcrResult> = {
  'everytime-1': everytime1,
  'snutt-1': snutt1,
  'snutt-2': snutt2,
  'snutt-3': snutt3,
};

export interface TruthTime {
  weekday: Weekday;
  start: string;
  end: string;
  name: string;
  // The room as printed, "302-311-1", its building's number and the rest; null where the block has none.
  roomLine: string | null;
  building: string | null;
  room: string | null;
  // Where the truth is uncertain, as a faded block.
  note?: string;
}

export interface Truth {
  title: string | null;
  times: TruthTime[];
}

const WEEK: readonly Weekday[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

function weekday(text: string): Weekday {
  const found = WEEK.find((day) => day === text);
  if (found === undefined) {
    throw new Error(`not a weekday: ${text}`);
  }
  return found;
}

export function truthOf(raw: {
  title: string | null;
  times: (Omit<TruthTime, 'weekday'> & { weekday: string })[];
}): Truth {
  return { title: raw.title, times: raw.times.map((time) => ({ ...time, weekday: weekday(time.weekday) })) };
}

const TRUTHS: Record<Screenshot, Truth> = {
  'everytime-1': truthOf(everytime1Truth),
  'snutt-1': truthOf(snutt1Truth),
  'snutt-2': truthOf(snutt2Truth),
  'snutt-3': truthOf(snutt3Truth),
};

export function ocrOutput(name: Screenshot): NativeOcrResult {
  return OUTPUTS[name];
}

export function truth(name: Screenshot): Truth {
  return TRUTHS[name];
}
