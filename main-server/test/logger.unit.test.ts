/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-23  Opus 5.5   prompted by TaeHyun79
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Fable 5.2  prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

// Partitions of LOG_FORMAT: json, text, not set, anything else. Of a line: in a request's context or outside one.

import { stripVTControlCharacters } from 'node:util';
import { type ConsoleLogger } from '@nestjs/common';
import { createLogger, LOG_POLICY } from '../src/common/logger.js';
import { requestContext } from '../src/common/request-context.js';

const STACK = 'Error: The library did not answer\n    at LibraryClient.book (src/library/library.ts:10:5)';

// What the logger writes to the process's output and error output while `write` runs, line by line.
function linesWritten(logger: ConsoleLogger, write: (logger: ConsoleLogger) => void): string[] {
  const chunks: string[] = [];
  const keep = (chunk: string | Uint8Array): boolean => {
    chunks.push(String(chunk));
    return true;
  };
  const spies = [
    vi.spyOn(process.stdout, 'write').mockImplementation(keep),
    vi.spyOn(process.stderr, 'write').mockImplementation(keep),
  ];
  try {
    write(logger);
  } finally {
    for (const spy of spies) {
      spy.mockRestore();
    }
  }
  return chunks
    .join('')
    .split('\n')
    .filter((line) => line !== '');
}

function isJson(line: string): boolean {
  try {
    JSON.parse(line);
    return true;
  } catch {
    return false;
  }
}

function warnAndError(logger: ConsoleLogger): void {
  logger.warn('Kakao did not answer: timeout', 'WalkingRouteService');
  logger.error('The Collection could not be recorded', STACK, 'CollectionService');
}

describe('createLogger', () => {
  it('json → a warn and an error each write one JSON line with their level and message', () => {
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), warnAndError);

    expect(lines.map((line) => JSON.parse(line) as unknown)).toEqual([
      expect.objectContaining({
        level: 'warn',
        message: 'Kakao did not answer: timeout',
        context: 'WalkingRouteService',
      }),
      expect.objectContaining({
        level: 'error',
        message: 'The Collection could not be recorded',
        context: 'CollectionService',
        stack: STACK,
      }),
    ]);
  });

  it.each([
    ['text', { LOG_FORMAT: 'text' }],
    ['not set', {}],
  ])('%s → writes no line as JSON', (_as, env) => {
    const lines = linesWritten(createLogger(env), warnAndError);

    expect(lines.join('\n')).toContain('Kakao did not answer: timeout');
    expect(lines.filter((line) => isJson(line))).toEqual([]);
  });

  it.each(['json', 'text'])('%s → writes log, warn, error and fatal, and no debug or verbose', (format) => {
    const lines = linesWritten(createLogger({ LOG_FORMAT: format }), (logger) => {
      for (const level of ['log', 'warn', 'error', 'fatal', 'debug', 'verbose'] as const) {
        logger[level](`A line at ${level}`);
      }
    });

    expect(lines.join('\n')).toContain('A line at fatal');
    expect(lines.filter((line) => line.includes('A line at'))).toHaveLength(4);
    expect(lines.join('\n')).not.toMatch(/A line at (?:debug|verbose)/u);
  });

  // The other invalid values: test/settings-log-format.unit.test.ts.
  it('JSON → refused, naming LOG_FORMAT', () => {
    expect(() => createLogger({ LOG_FORMAT: 'JSON' })).toThrow('LOG_FORMAT');
  });
});

function inRequest(write: () => void): void {
  requestContext.run({ reqId: 'req-1', userId: 'user-1', startedAt: 0 }, write);
}

function parsed(line: string | undefined): unknown {
  return JSON.parse(line ?? '');
}

describe('A JSON line in a request', () => {
  it('→ holds req_id and user_id beside the usual fields', () => {
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), (logger) => {
      inRequest(() => {
        warnAndError(logger);
      });
    });

    expect(lines.map((line) => parsed(line))).toEqual([
      expect.objectContaining({ level: 'warn', context: 'WalkingRouteService', req_id: 'req-1', user_id: 'user-1' }),
      expect.objectContaining({ level: 'error', stack: STACK, req_id: 'req-1', user_id: 'user-1' }),
    ]);
  });
});

describe("A JSON line in a request, with the app's flow and session (P08 ticket 19)", () => {
  afterEach(() => {
    LOG_POLICY.flowAndSession = false;
  });

  it('while the policy names no log of the server → req_id and user_id, and neither id of the app', () => {
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), (logger) => {
      requestContext.run(
        { reqId: 'req-3', userId: 'user-1', startedAt: 0, contextId: 'context-1', sessionId: 'session-1' },
        () => {
          logger.warn('A warning', 'SignalsService');
        },
      );
    });

    expect(parsed(lines[0])).toMatchObject({ req_id: 'req-3', user_id: 'user-1' });
    expect(parsed(lines[0])).not.toHaveProperty('context_id');
    expect(parsed(lines[0])).not.toHaveProperty('session_id');
  });

  it('once it does, for a User who agreed to the documents that name it → context_id and session_id beside req_id and user_id', () => {
    LOG_POLICY.flowAndSession = true;
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), (logger) => {
      requestContext.run(
        {
          reqId: 'req-3',
          userId: 'user-1',
          startedAt: 0,
          contextId: 'context-1',
          sessionId: 'session-1',
          policyAgreed: true,
        },
        () => {
          logger.warn('A warning', 'SignalsService');
        },
      );
    });

    expect(parsed(lines[0])).toMatchObject({
      req_id: 'req-3',
      user_id: 'user-1',
      context_id: 'context-1',
      session_id: 'session-1',
    });
  });
});

// An app not yet updated names its session under the older documents (P08 ticket 22).
describe('A JSON line in a request of a User the documents do not name the log for', () => {
  afterEach(() => {
    LOG_POLICY.flowAndSession = false;
  });

  it.each([
    ['a User who agreed to older documents', { policyAgreed: false }],
    ['a request whose User is not known', {}],
  ])('once it does, for %s → neither id of the app, though the request names both', (_case, agreed) => {
    LOG_POLICY.flowAndSession = true;
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), (logger) => {
      requestContext.run(
        { reqId: 'req-3', userId: 'user-1', startedAt: 0, contextId: 'context-1', sessionId: 'session-1', ...agreed },
        () => {
          logger.warn('A warning', 'SignalsService');
        },
      );
    });

    expect(parsed(lines[0])).toMatchObject({ req_id: 'req-3', user_id: 'user-1' });
    expect(parsed(lines[0])).not.toHaveProperty('context_id');
    expect(parsed(lines[0])).not.toHaveProperty('session_id');
  });
});

describe('A JSON line in a request that names a flow and no session, as of a User who chose no usage data', () => {
  afterEach(() => {
    LOG_POLICY.flowAndSession = false;
  });

  it('once the policy names the log → still no context_id and no session_id', () => {
    LOG_POLICY.flowAndSession = true;
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), (logger) => {
      const values = { reqId: 'req-4', userId: 'user-1', startedAt: 0, contextId: 'context-1', policyAgreed: true };
      requestContext.run(values, () => {
        logger.warn('A warning', 'SignalsService');
      });
    });

    expect(parsed(lines[0])).toMatchObject({ req_id: 'req-4', user_id: 'user-1' });
    expect(parsed(lines[0])).not.toHaveProperty('context_id');
    expect(parsed(lines[0])).not.toHaveProperty('session_id');
  });
});

describe('A JSON line in a request of an app that names no flow and no session', () => {
  afterEach(() => {
    LOG_POLICY.flowAndSession = false;
  });

  it('→ no context_id and no session_id', () => {
    LOG_POLICY.flowAndSession = true;
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), (logger) => {
      inRequest(() => {
        logger.warn('A warning', 'SignalsService');
      });
    });

    expect(parsed(lines[0])).not.toHaveProperty('context_id');
    expect(parsed(lines[0])).not.toHaveProperty('session_id');
  });
});

describe('A JSON line in a request, before and outside', () => {
  it('before a sign-in is known → req_id only', () => {
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), (logger) => {
      requestContext.run({ reqId: 'req-2', startedAt: 0 }, () => {
        logger.warn('A warning', 'SignalsService');
      });
    });

    expect(parsed(lines[0])).toHaveProperty('req_id', 'req-2');
    expect(parsed(lines[0])).not.toHaveProperty('user_id');
  });

  it("with a plain object after the message → its fields on the line, the logger's own fields kept", () => {
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), (logger) => {
      inRequest(() => {
        logger.log('PUT /quests/q-1 200 8ms', { req_body: '{}', level: 'error' }, 'HTTP');
      });
    });

    expect(parsed(lines[0])).toEqual(
      expect.objectContaining({
        level: 'log',
        context: 'HTTP',
        message: 'PUT /quests/q-1 200 8ms',
        req_body: '{}',
        req_id: 'req-1',
      }),
    );
  });
});

// The process ID and the time come before the level. The logger colours the level, so the colour codes go first.
function fromLevel(line: string): string {
  return stripVTControlCharacters(line).replace(/^.*?(?= *(?:WARN|ERROR) )/u, '');
}

describe('A line outside a request, or in text', () => {
  it('json, outside a request → no req_id or user_id', () => {
    const lines = linesWritten(createLogger({ LOG_FORMAT: 'json' }), warnAndError);

    for (const line of lines) {
      expect(parsed(line)).not.toHaveProperty('req_id');
      expect(parsed(line)).not.toHaveProperty('user_id');
    }
  });

  it('text, in a request → the same text as outside one, whenever each is written', () => {
    // The two are written a second apart, as on a loaded machine: the time is no part of what is compared.
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date('2026-11-27T17:40:09Z'));
      const outside = linesWritten(createLogger({ LOG_FORMAT: 'text' }), warnAndError);
      vi.setSystemTime(new Date('2026-11-27T17:40:10Z'));
      const inside = linesWritten(createLogger({ LOG_FORMAT: 'text' }), (logger) => {
        inRequest(() => {
          warnAndError(logger);
        });
      });

      expect(inside.map((line) => fromLevel(line))).toEqual(outside.map((line) => fromLevel(line)));
      expect(inside.join('\n')).not.toContain('req-1');
    } finally {
      vi.useRealTimers();
    }
  });
});
