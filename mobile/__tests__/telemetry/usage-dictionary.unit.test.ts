/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import * as ts from 'typescript';
import type * as Policy from '@/telemetry/policy';

// The event dictionary (`docs/usage-events.md`) against the app's registry (P08 ticket 21): every event of
// `UsageEvents` with every property it may carry is in the dictionary's "App events", and the dictionary names nothing
// the registry does not. The registry is read as the compiler sees it, so a property added by a shared type counts.

// oxlint-disable-next-line no-underscore-dangle -- Jest gives each test file its own folder by this name
declare const __dirname: string;
const { readFileSync } = jest.requireActual<{ readFileSync: (file: string, encoding: 'utf8') => string }>('node:fs');
const { join } = jest.requireActual<{ join: (...parts: string[]) => string }>('node:path');

const MOBILE = join(__dirname, '..', '..');
const REGISTRY = join(MOBILE, 'src', 'telemetry', 'events.ts');
const DICTIONARY = join(MOBILE, '..', 'docs', 'usage-events.md');

type Listed = Record<string, string[]>;

const byName = (one: string, other: string): number => one.localeCompare(other);

// The properties of a type, a union's members together.
function propertiesOf(checker: ts.TypeChecker, type: ts.Type): string[] {
  const parts = type.isUnion() ? type.types : [type];
  const names = parts.flatMap((part) => checker.getPropertiesOfType(part).map((property) => property.name));
  return [...new Set(names)].toSorted(byName);
}

// An interface of the registry's file: each of its members with the properties of the member's type.
function interfaceOf(name: string): Listed {
  const program = ts.createProgram([REGISTRY], { noEmit: true, strict: true, skipLibCheck: true, types: [] });
  const checker = program.getTypeChecker();
  const listed: Listed = {};
  program.getSourceFile(REGISTRY)?.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node) && node.name.text === name) {
      for (const member of checker.getPropertiesOfType(checker.getTypeAtLocation(node.name))) {
        listed[member.name] = propertiesOf(checker, checker.getTypeOfSymbol(member));
      }
    }
  });
  return listed;
}

// A section of the dictionary, from its `## ` heading to the next: each `### \`event\`` with the first cell of each
// row of its table.
function sectionOf(heading: string): Listed {
  const text = readFileSync(DICTIONARY, 'utf8');
  const start = text.indexOf(`\n## ${heading}\n`);
  if (start === -1) {
    throw new Error(`The dictionary has no section "${heading}"`);
  }
  const rest = text.slice(start + 1);
  const end = rest.indexOf('\n## ', 1);
  const listed: Listed = {};
  let event: string | null = null;
  for (const line of (end === -1 ? rest : rest.slice(0, end)).split('\n')) {
    const title = /^### `(?<name>[a-z_]+)`$/u.exec(line);
    const row = /^\| `(?<name>[a-z_]+)`\s/u.exec(line);
    if (title?.groups !== undefined) {
      event = title.groups.name ?? null;
      if (event !== null) {
        listed[event] = [];
      }
    } else if (row?.groups?.name !== undefined && event !== null) {
      listed[event]?.push(row.groups.name);
    }
  }
  for (const names of Object.values(listed)) {
    names.sort(byName);
  }
  return listed;
}

describe('The event dictionary', () => {
  it("lists every app event with every property of the app's registry, and nothing else", () => {
    const registry = interfaceOf('UsageEvents');

    expect(Object.keys(registry).length).toBeGreaterThan(50);
    expect(sectionOf('App events')).toEqual(registry);
  });

  it('lists what every app event carries', () => {
    const carried = interfaceOf('CommonProperties');

    expect(sectionOf('Every app event carries')).toEqual({});
    expect(rowsOf('Every app event carries')).toEqual(Object.keys(carried).toSorted(byName));
  });
});

// The first cell of each row of a section that has one table and no event heading.
function rowsOf(heading: string): string[] {
  const text = readFileSync(DICTIONARY, 'utf8');
  const rest = text.slice(text.indexOf(`\n## ${heading}\n`) + 1);
  const section = rest.slice(0, rest.indexOf('\n## ', 1));
  return [...section.matchAll(/^\| `(?<name>[a-z_]+)`\s/gmu)].map((row) => row.groups?.name ?? '').toSorted(byName);
}

// The Gates table's rows of the app's side: the gate, whether it is on, and the consent version it releases from.
function gateRows(): Record<string, [on: boolean, from: string]> {
  const text = readFileSync(DICTIONARY, 'utf8');
  const rest = text.slice(text.indexOf('\n## Gates\n') + 1);
  const rows = rest
    .slice(0, rest.indexOf('\n## ', 1))
    .matchAll(/^\| `(?<gate>[A-Za-z]+)`\s*\| (?<side>[^|]+)\| (?<state>on|off)\s*\| (?<from>[^|]+?)\s*\|/gmu);
  return Object.fromEntries(
    [...rows]
      .filter((row) => /\bapp\b/u.test(row.groups?.side ?? ''))
      .map((row) => [row.groups?.gate ?? '', [row.groups?.state === 'on', row.groups?.from ?? '']]),
  );
}

// P08 ticket 22: the dictionary says of each gate whether it is on, as the code ships it, and that a gate that is on
// releases its values from the version of the consent the code names.
describe("The dictionary's gates", () => {
  it("states each of the app's gates as the code ships it, on from the policy's consent version or off", () => {
    // The module loaded anew: every test starts with the gates turned off (jest-setup.ts).
    let shipped: typeof Policy | undefined;
    jest.isolateModules(() => {
      shipped = jest.requireActual<typeof Policy>('@/telemetry/policy');
    });
    if (shipped === undefined) {
      throw new Error('The policy did not load');
    }
    const from = String(shipped.POLICY_CONSENT.version);

    expect(gateRows()).toEqual(
      Object.fromEntries(Object.entries(shipped.POLICY).map(([gate, on]) => [gate, [on, on ? from : 'none yet']])),
    );
  });
});
