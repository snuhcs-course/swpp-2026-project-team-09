/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type Request, type Response } from 'express';
import { RequestContextMiddleware } from '../src/common/request-context.middleware.js';
import { recordUserId, requestContext, type RequestContextValues, tiesFor } from '../src/common/request-context.js';

// The middleware's reading of the app's headers (P08 tickets 18 and 19), with a stand-in request and response: each
// header is taken only in its shape, and an app that sends none gets a request id and nothing else. Then what an
// event may take of the request: its own User's ties only.

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;
const CONTEXT = '0b7d1f5e-3c2a-4f6b-9d8e-1a2b3c4d5e6f';
const SESSION = '0193a5c1-7d2e-7a4b-8c3d-5e6f7a8b9c0d';
const USER = '3f2c1b7e-0000-4000-8000-000000000001';

// What the middleware opened for a request with these headers, and the header it answered.
function opened(headers: Record<string, string>): { values: RequestContextValues; answered: Record<string, string> } {
  const lower = new Map(Object.entries(headers).map(([name, value]) => [name.toLowerCase(), value]));
  const answered: Record<string, string> = {};
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one method the middleware calls
  const request = { header: (name: string) => lower.get(name.toLowerCase()) } as unknown as Request;
  const answering = {
    setHeader: (name: string, value: string): void => {
      answered[name] = value;
    },
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- a stand-in with the one method the middleware calls
  const response = answering as unknown as Response;
  let values: RequestContextValues | undefined;
  new RequestContextMiddleware().use(request, response, () => {
    values = requestContext.getStore();
  });
  if (values === undefined) {
    throw new Error('The middleware opened no context');
  }
  return { values, answered };
}

describe('RequestContextMiddleware', () => {
  it('an app that sends no header → a request id of its own, answered as X-Request-Id, and nothing else', () => {
    const { values, answered } = opened({});

    expect(values.reqId).toMatch(UUID);
    expect(answered).toEqual({ 'X-Request-Id': values.reqId });
    expect(values).not.toHaveProperty('contextId');
    expect(values).not.toHaveProperty('sessionId');
    expect(values).not.toHaveProperty('appRelease');
  });

  it('takes the flow, the session and the Release, the ids in small letters', () => {
    const { values } = opened({
      'X-Context-Id': CONTEXT.toUpperCase(),
      'X-Session-Id': SESSION.toUpperCase(),
      'X-App-Release': 'snunow/app/26.12.06-1',
    });

    expect(values).toMatchObject({ contextId: CONTEXT, sessionId: SESSION, appRelease: 'snunow/app/26.12.06-1' });
  });

  it.each([
    ['empty', ''],
    ['not a UUID', 'session-1'],
    ['a UUID with more after it', `${SESSION}\nuser_id=someone`],
    ['a name', '김서울'],
  ])('ignores an X-Session-Id that is %s', (_case, sessionId) => {
    expect(opened({ 'X-Session-Id': sessionId }).values).not.toHaveProperty('sessionId');
  });

  it.each([
    ['empty', ''],
    ['longer than 64 characters', `snunow/app/${'1'.repeat(60)}`],
    ['with a space', 'snunow app'],
    ['with a quote', 'snunow"app'],
    ['with Korean', '스누나우'],
    ['with a line break', 'snunow/app/1\nlevel=error'],
  ])('ignores an X-App-Release %s', (_case, release) => {
    expect(opened({ 'X-App-Release': release }).values).not.toHaveProperty('appRelease');
  });
});

// A request as the middleware leaves it, before its sign-in is known.
const values = (): RequestContextValues => ({
  reqId: 'req-1',
  startedAt: 0,
  contextId: CONTEXT,
  sessionId: SESSION,
  appRelease: 'snunow/app/26.12.06-1',
});

describe('tiesFor', () => {
  it("the request's own User → its flow, session, Release and request id", () => {
    requestContext.run(values(), () => {
      recordUserId(USER);
      expect(tiesFor(USER)).toEqual({
        requestId: 'req-1',
        contextId: CONTEXT,
        sessionId: SESSION,
        appRelease: 'snunow/app/26.12.06-1',
      });
    });
  });

  it('a request of an old app → the request id only', () => {
    requestContext.run({ reqId: 'req-2', startedAt: 0, userId: USER }, () => {
      expect(tiesFor(USER)).toEqual({ requestId: 'req-2' });
    });
  });

  it('another User, a request before its sign-in is known, and no request at all → none', () => {
    requestContext.run(values(), () => {
      expect(tiesFor(USER)).toBeUndefined();
      recordUserId(USER);
      expect(tiesFor('3f2c1b7e-0000-4000-8000-000000000002')).toBeUndefined();
    });
    expect(tiesFor(USER)).toBeUndefined();
  });
});
