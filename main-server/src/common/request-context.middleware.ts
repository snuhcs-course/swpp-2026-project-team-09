/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { Injectable, NestMiddleware } from '@nestjs/common';
import { type Request, type Response } from 'express';
import { randomUUID } from 'node:crypto';
import { requestContext, type RequestContextValues } from './request-context.js';

export const REQUEST_ID_HEADER = 'X-Request-Id';
// The app's flow, a UUID (P08 ticket 18). Anything else is ignored.
export const CONTEXT_ID_HEADER = 'X-Context-Id';
// The app's session, a UUID, and the Release its JavaScript came from (P08 ticket 19). Anything else is ignored.
export const SESSION_ID_HEADER = 'X-Session-Id';
export const APP_RELEASE_HEADER = 'X-App-Release';
// The request is part of making a Quest, `making` (P08 ticket 22): the app fills in the Quest that attending a Global
// Event made. Anything else is ignored.
export const USAGE_PART_HEADER = 'X-Usage-Part';
const PART_MAKING = 'making';
// A Release tag's characters, as snunow/app/26.12.06-1 has them, and no more than 64 of them.
const RELEASE = /^[\w./-]{1,64}$/u;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

// Applied to every path, before the guards, as NestJS's "Async Local Storage" recipe does: it makes the request's ID,
// answers it as X-Request-Id, and opens the request's context, which every line logged during the request reads
// (README.md: Logging). It logs nothing itself.
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: () => void): void {
    const values: RequestContextValues = { reqId: randomUUID(), startedAt: performance.now() };
    const contextId = request.header(CONTEXT_ID_HEADER);
    if (contextId !== undefined && UUID.test(contextId)) {
      values.contextId = contextId.toLowerCase();
    }
    const sessionId = request.header(SESSION_ID_HEADER);
    if (sessionId !== undefined && UUID.test(sessionId)) {
      values.sessionId = sessionId.toLowerCase();
    }
    const appRelease = request.header(APP_RELEASE_HEADER);
    if (appRelease !== undefined && RELEASE.test(appRelease)) {
      values.appRelease = appRelease;
    }
    if (request.header(USAGE_PART_HEADER) === PART_MAKING) {
      values.partOfMaking = true;
    }
    response.setHeader(REQUEST_ID_HEADER, values.reqId);
    requestContext.run(values, next);
  }
}
