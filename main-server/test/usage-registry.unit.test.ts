/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import {
  finishReason,
  modelWord,
  type RegisteredWord,
  toolWords,
  type UsageEvents,
} from '../src/usage/usage-events.js';

// The registry's types (P08 ticket 18): every property is a count, a yes/no or a word of a closed list, so that no
// event can carry an id, a name, a title or any text, and no property is named after one. A run's record (ticket 19)
// adds words this server's own code holds, a model's id and the chat's tools' names, alone or in a list.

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
    expectTypeOf<ValuesOf<AnyProperties>>().toExtend<string | number | boolean | readonly RegisteredWord[]>();
  });

  it('holds a list only of words the server registered', () => {
    type Listed = Extract<ValuesOf<AnyProperties>, readonly unknown[]>[number];
    expectTypeOf<Listed>().toEqualTypeOf<RegisteredWord>();
    expectTypeOf<OpenText<Listed>>().toBeNever();
  });

  it('names no property after an id, a name, a title or a text', () => {
    type Named = Extract<KeysOf<AnyProperties>, `${string}${'id' | 'name' | 'title' | 'text' | 'place'}${string}`>;
    expectTypeOf<Named>().toBeNever();
  });
});

describe('A registered word', () => {
  const TOOLS = new Set(['findParties', 'getMenus', 'showOnMap']);

  it("is a tool's name only when the chat that ran has that tool, each once and in order", () => {
    expect(toolWords(['showOnMap', 'getMenus', 'showOnMap'], TOOLS)).toEqual(['getMenus', 'showOnMap']);
    expect(toolWords(['오늘 점심 뭐 먹지', 'getMenus; DROP TABLE', 'getMenus'], TOOLS)).toEqual(['getMenus']);
    expect(toolWords([], TOOLS)).toEqual([]);
  });

  it("is a model's id only as this server names it for a provider", () => {
    expect(modelWord('anthropic')).toBe('claude-haiku-5-5');
    expect(modelWord('openrouter')).toBe('anthropic/claude-haiku-5.5');
  });

  it("keeps a finish reason only when it is one of the model library's, else other, and none for none", () => {
    expect(finishReason('tool-calls')).toBe('tool-calls');
    expect(finishReason('오늘 점심')).toBe('other');
    expect(finishReason(null)).toBe('none');
  });
});
