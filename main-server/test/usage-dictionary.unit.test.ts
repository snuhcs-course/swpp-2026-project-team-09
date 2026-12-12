/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { POLICY, pushWord } from '../src/usage/usage-events.js';
import { questChanged, type UsageService } from '../src/usage/usage.service.js';

// The event dictionary (`docs/usage-events.md`) against this server's registry (P08 ticket 21): every event of
// `UsageEvents` with every property it may carry is in the dictionary's "Main server events", and the dictionary names
// nothing the registry does not. The registry is read as the compiler sees it.

const SERVER = path.resolve(import.meta.dirname, '..');
const REGISTRY = path.join(SERVER, 'src', 'usage', 'usage-events.ts');
const DICTIONARY = path.join(SERVER, '..', 'docs', 'usage-events.md');

// What the service adds to an event beside the registry's properties, which may hold no id: the random id of a push.
const ADDED_BY_THE_SERVICE: Record<string, string[]> = { push_sent: ['push_id'] };

type Listed = Record<string, string[]>;

// The registry: each event with the properties of its type, a union's members together, and the service's own.
function registry(): Listed {
  const program = ts.createProgram([REGISTRY], { noEmit: true, strict: true, skipLibCheck: true, types: [] });
  const checker = program.getTypeChecker();
  const listed: Listed = {};
  program.getSourceFile(REGISTRY)?.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node) && node.name.text === 'UsageEvents') {
      for (const member of checker.getPropertiesOfType(checker.getTypeAtLocation(node.name))) {
        const type = checker.getTypeOfSymbol(member);
        const names = (type.isUnion() ? type.types : [type]).flatMap((part) =>
          checker.getPropertiesOfType(part).map((property) => property.name),
        );
        listed[member.name] = [...new Set([...names, ...(ADDED_BY_THE_SERVICE[member.name] ?? [])])].toSorted();
      }
    }
  });
  return listed;
}

// The dictionary's "Main server events": each `### \`event\`` with the first cell of each row of its table.
function dictionary(): Listed {
  const text = readFileSync(DICTIONARY, 'utf8');
  const rest = text.slice(text.indexOf('\n## Main server events\n') + 1);
  const end = rest.indexOf('\n## ', 1);
  const listed: Listed = {};
  let event: string | undefined;
  for (const line of (end === -1 ? rest : rest.slice(0, end)).split('\n')) {
    const title = /^### `(?<name>[a-z_]+)`$/u.exec(line)?.groups?.name;
    const row = /^\| `(?<name>[a-z_]+)`\s/u.exec(line)?.groups?.name;
    if (title !== undefined) {
      event = title;
      listed[event] = [];
    } else if (row !== undefined && event !== undefined) {
      listed[event]?.push(row);
    }
  }
  for (const names of Object.values(listed)) {
    names.sort();
  }
  return listed;
}

// The dictionary's "Gates": each row's gate with its state (`on` or `off`), for the rows whose side names the main
// server.
function gateStates(): Record<string, boolean> {
  const text = readFileSync(DICTIONARY, 'utf8');
  const rest = text.slice(text.indexOf('\n## Gates\n') + 1);
  const rows = rest
    .slice(0, rest.indexOf('\n## ', 1))
    .matchAll(/^\| `(?<gate>[A-Za-z]+)`\s*\| (?<side>[^|]+)\| (?<state>on|off)\s*\|/gmu);
  return Object.fromEntries(
    [...rows]
      .filter((row) => row.groups?.side?.includes('main server') === true)
      .map((row) => [row.groups?.gate ?? '', row.groups?.state === 'on']),
  );
}

describe('The event dictionary', () => {
  // The registry is compiled, with the generated client's types it imports.
  it("lists every main server event with every property of the server's registry, and nothing else", () => {
    const events = registry();

    expect(Object.keys(events).length).toBeGreaterThan(10);
    expect(dictionary()).toEqual(events);
  }, 60_000);

  // P08 ticket 22: the dictionary says of each gate whether it is on, as the code ships it.
  it("states each of the main server's gates as the code ships it, on or off", async () => {
    // The modules imported afresh: every test file starts with the gates turned off (gates-off.ts).
    vi.resetModules();
    const { POLICY: shipped } = await import('../src/usage/usage-events.js');
    const { LOG_POLICY: shippedLog } = await import('../src/common/logger.js');

    expect(gateStates()).toEqual({ ...shipped, ...shippedLog });
  });
});

describe("A push's kind", () => {
  it("is the word the app's push_opened uses for the Notification kind, and other for any other", () => {
    expect(pushWord('invitation')).toBe('invitation');
    expect(pushWord('join-asked')).toBe('join_request');
    expect(pushWord('holder-note')).toBe('holder_note');
    expect(pushWord('오늘 점심 같이 먹어요')).toBe('other');
    expect(pushWord('party-ended')).toBe('party_news');
  });
});

describe("A Quest's change", () => {
  const MADE = new Date('2026-12-06T00:00:00.000Z');
  const LATER = new Date('2026-12-07T01:59:00.000Z');
  let sent: unknown[][];
  // Only `sent` is called.
  const usage: Pick<UsageService, 'sent'> = {
    sent: (...given: unknown[]): void => {
      sent.push(given);
    },
  };

  beforeEach(() => {
    sent = [];
  });

  afterEach(() => {
    POLICY.questLifecycle = false;
  });

  it('is not sent while the policy does not name it', () => {
    questChanged(usage, 'user-1', 'done', { holders: 2, madeAt: MADE, now: LATER });

    expect(POLICY.questLifecycle).toBe(false);
    expect(sent).toEqual([]);
  });

  it('tells whether another held the Quest, and the whole hours since it was made when given', () => {
    POLICY.questLifecycle = true;

    questChanged(usage, 'user-1', 'done', { holders: 2, madeAt: MADE, now: LATER });
    questChanged(usage, 'user-1', 'settings', { holders: 1 });
    questChanged(usage, 'user-1', 'left', { holders: 3, madeAt: null });
    questChanged(usage, 'user-1', 'ended', { holders: 1, madeAt: LATER, now: MADE });

    expect(sent).toEqual([
      ['user-1', 'quest_changed', { change: 'done', party: true, hours_since_made: 25 }],
      ['user-1', 'quest_changed', { change: 'settings', party: false }],
      ['user-1', 'quest_changed', { change: 'left', party: true }],
      ['user-1', 'quest_changed', { change: 'ended', party: false, hours_since_made: 0 }],
    ]);
  });
});
