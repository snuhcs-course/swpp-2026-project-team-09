/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { type UsageEvents } from '../src/usage/usage-events.js';

// The registry's types (P08 ticket 18): every property is a count, a yes/no or a word of a closed list, so that no
// event can carry an id, a name, a title or any text, and no property is named after one.

type Properties = { [E in keyof UsageEvents]: UsageEvents[E] extends infer P ? (P extends object ? P : never) : never };
type AnyProperties = Properties[keyof Properties];
type KeysOf<T> = T extends object ? keyof T : never;
// An optional property counts by its value when present.
type ValuesOf<T> = T extends object ? Required<T>[keyof T] : never;

// A value that is the whole of `string`, which could hold any text, rather than a closed list of words.
type OpenText<T> = T extends string ? (string extends T ? true : never) : never;

describe("The main server's usage registry", () => {
  it('holds only numbers, booleans and closed lists of words', () => {
    expectTypeOf<OpenText<ValuesOf<AnyProperties>>>().toBeNever();
    expectTypeOf<ValuesOf<AnyProperties>>().toExtend<string | number | boolean>();
  });

  it('names no property after an id, a name, a title or a text', () => {
    type Named = Extract<KeysOf<AnyProperties>, `${string}${'id' | 'name' | 'title' | 'text' | 'place'}${string}`>;
    expectTypeOf<Named>().toBeNever();
  });
});
