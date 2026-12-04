/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { z } from 'zod';
import { WEEKDAYS } from '../../src/timetable-reading/labels.ts';

// The frozen test set of 2026-12 (`test-2026-12/`, P06 ticket 215) as the metric run reads it (P06 ticket 217): its
// pictures, their truth and what each picture's file name says. Nothing here changes a picture or a truth file.

export const TEST_SET = new URL('test-2026-12/', import.meta.url);

// The pictures that show timetables the reading was tuned on (PR 1006's review on the set's README): the s timetables
// whose blocks are the same as, or a part of, those of `mobile/__tests__/fixtures/timetable-ocr/`. s01 = everytime-2,
// s05 = snutt-grey-1, s06 = everytime-dark-1, s10 = snutt-3, s11 = snutt-dark-1; s07 ⊂ everytime-1, s09 ⊂ snutt-1.
// Each of their pictures, in either app, is tuned: ten pictures in all.
export const TUNED_TIMETABLES = ['s01', 's05', 's06', 's07', 's09', 's10', 's11'] as const;

// The weekend blocks each picture shows, which its truth leaves out (the set covers Monday to Friday), from the set's
// Record: snutt-s09 has "a Saturday column with one block". On such a picture as many blocks served on that weekend
// day are set aside, neither right nor invented; one more, or one on any other picture, is invented.
export const WEEKEND_BLOCKS_SHOWN: Readonly<Record<string, Partial<Record<'saturday' | 'sunday', number>>>> = {
  'snutt-s09-shot-light-ios-기본': { saturday: 1 },
};

export type App = 'SNUTT' | '에브리타임';
export type Capture = 'shot' | 'save';

export interface TestPicture {
  name: string;
  app: App;
  // The timetable's number: r01–r18 drawn at random, s01–s12 the collector's own.
  timetable: string;
  capture: Capture;
  mode: 'light' | 'dark';
  device: 'ios' | 'android';
  tuned: boolean;
}

const NAME = /^(snutt|everytime)-([rs]\d{2})-(shot|save)-(light|dark)-(ios|android)-.+$/u;

export function pictureOf(name: string): TestPicture {
  const match = NAME.exec(name);
  if (match === null) {
    throw new Error(`Not a picture name of the test set: ${name}`);
  }
  const [, app = '', timetable = '', capture = '', mode = '', device = ''] = match;
  return {
    name,
    app: app === 'snutt' ? 'SNUTT' : '에브리타임',
    timetable,
    capture: z.enum(['shot', 'save']).parse(capture),
    mode: z.enum(['light', 'dark']).parse(mode),
    device: z.enum(['ios', 'android']).parse(device),
    tuned: TUNED_TIMETABLES.some((tuned) => tuned === timetable),
  };
}

// Every picture of the set, by the truth files in its folder, in name order.
export function testNames(folder: URL = TEST_SET): string[] {
  return readdirSync(folder)
    .filter((file) => file.endsWith('.truth.json'))
    .map((file) => file.slice(0, -'.truth.json'.length).normalize('NFC'))
    .toSorted();
}

// The picture's bytes as the phone saved it, PNG or JPEG.
export function testImageOf(name: string, folder: URL = TEST_SET): { data: Uint8Array; mediaType: string } {
  for (const [extension, mediaType] of [
    ['png', 'image/png'],
    ['jpg', 'image/jpeg'],
  ] as const) {
    const file = new URL(`${name}.${extension}`, folder);
    if (existsSync(file)) {
      return { data: readFileSync(file), mediaType };
    }
  }
  throw new Error(`No picture for ${name}`);
}

const truthSchema = z.object({
  title: z.string().nullable(),
  times: z.array(
    z.object({
      weekday: z.enum(WEEKDAYS),
      start: z.string(),
      end: z.string(),
      name: z.string(),
      roomLine: z.string().nullable(),
    }),
  ),
});

export type TestTruth = z.infer<typeof truthSchema>;
export type TruthBlock = TestTruth['times'][number];

export function testTruthOf(name: string, folder: URL = TEST_SET): TestTruth {
  return truthSchema.parse(JSON.parse(readFileSync(new URL(`${name}.truth.json`, folder), 'utf8')));
}
