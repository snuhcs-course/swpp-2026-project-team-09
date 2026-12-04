/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { Injectable, NestMiddleware } from '@nestjs/common';
import { type Request, type Response } from 'express';
import { randomUUID } from 'node:crypto';
import { requestContext, type RequestContextValues } from './request-context.js';

export const REQUEST_ID_HEADER = 'X-Request-Id';
// The app's flow, a UUID (P08 ticket 18). Anything else is ignored.
export const CONTEXT_ID_HEADER = 'X-Context-Id';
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
    response.setHeader(REQUEST_ID_HEADER, values.reqId);
    requestContext.run(values, next);
  }
}
