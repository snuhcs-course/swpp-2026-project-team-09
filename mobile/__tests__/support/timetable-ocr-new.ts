/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { NativeOcrResult, OcrPixels } from '@/features/timetable-ocr/native-ocr';

import everytime2Pixels from '../fixtures/timetable-ocr/everytime-2.pixels.json';
import everytime2Truth from '../fixtures/timetable-ocr/everytime-2.truth.json';
import everytimeDark1Pixels from '../fixtures/timetable-ocr/everytime-dark-1.pixels.json';
import everytimeDark1Truth from '../fixtures/timetable-ocr/everytime-dark-1.truth.json';
import snutt4Pixels from '../fixtures/timetable-ocr/snutt-4.pixels.json';
import snutt4Truth from '../fixtures/timetable-ocr/snutt-4.truth.json';
import snuttDark1Pixels from '../fixtures/timetable-ocr/snutt-dark-1.pixels.json';
import snuttDark1Truth from '../fixtures/timetable-ocr/snutt-dark-1.truth.json';
import snuttGrey1Pixels from '../fixtures/timetable-ocr/snutt-grey-1.pixels.json';
import snuttGrey1Truth from '../fixtures/timetable-ocr/snutt-grey-1.truth.json';
import { type Truth, truthOf } from './timetable-ocr';

// The five screenshots of P15-52 (921 × 2000, iPhone), which the app read badly in use. Their ground truth is
// committed beside their PNGs, which their owner agreed on 2026-11-18 may be public. No ML Kit output was saved for
// them; their small copies are.

export const NEW_SCREENSHOTS = ['everytime-2', 'everytime-dark-1', 'snutt-4', 'snutt-dark-1', 'snutt-grey-1'] as const;
export type NewScreenshot = (typeof NEW_SCREENSHOTS)[number];

// Each PNG's small copy as the native module makes it, saved by `main-server/eval/timetable-reading/pixels.ts`.
const PIXELS: Record<NewScreenshot, { width: number; height: number; pixels: NativeOcrResult['pixels'] }> = {
  'everytime-2': everytime2Pixels,
  'everytime-dark-1': everytimeDark1Pixels,
  'snutt-4': snutt4Pixels,
  'snutt-dark-1': snuttDark1Pixels,
  'snutt-grey-1': snuttGrey1Pixels,
};

const TRUTHS: Record<NewScreenshot, Truth> = {
  'everytime-2': truthOf(everytime2Truth),
  'everytime-dark-1': truthOf(everytimeDark1Truth),
  'snutt-4': truthOf(snutt4Truth),
  'snutt-dark-1': truthOf(snuttDark1Truth),
  'snutt-grey-1': truthOf(snuttGrey1Truth),
};

export function newTruth(name: NewScreenshot): Truth {
  return TRUTHS[name];
}

// The PNG's small copy, as the native module makes it.
export function newPixels(name: NewScreenshot): OcrPixels {
  return PIXELS[name].pixels;
}
