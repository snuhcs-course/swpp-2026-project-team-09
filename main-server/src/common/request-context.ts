/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { AsyncLocalStorage } from 'node:async_hooks';

// What is known of the request being handled (README.md: Logging). The guards fill in `userId`.
export interface RequestContextValues {
  reqId: string;
  userId?: string;
  startedAt: number;
  // The app's flow this request belongs to (X-Context-Id, P08 ticket 18): an opaque UUID the app made at random, which
  // only the usage events carry and no line logs.
  contextId?: string;
}

// The flow of the request being handled, if the app named one and the request is this User's own: an event of
// another User sent during it (an applicant's, when a Leader approves) carries none, so that no flow links two people.
export function contextIdFor(userId: string): string | undefined {
  const values = requestContext.getStore();
  return values?.userId === userId ? values.contextId : undefined;
}

// One storage for the process, imported where it is needed rather than injected: the logger is made before the Nest
// application. It depends on nothing of this server's, so the socket and worker servers can take it over.
export const requestContext = new AsyncLocalStorage<RequestContextValues>();

// Writes the signed-in User's or Administrator's ID on the request being handled, if any.
export function recordUserId(userId: string): void {
  const values = requestContext.getStore();
  if (values !== undefined) {
    values.userId = userId;
  }
}
