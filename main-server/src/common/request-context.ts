/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { AsyncLocalStorage } from 'node:async_hooks';

// What is known of the request being handled (README.md: Logging). The guards fill in `userId`.
export interface RequestContextValues {
  reqId: string;
  userId?: string;
  startedAt: number;
  // The app's flow this request belongs to (X-Context-Id, P08 ticket 18): an opaque UUID the app made at random, which
  // the usage events and the request's log lines carry (P08 ticket 19).
  contextId?: string;
  // The app's session (X-Session-Id, P08 ticket 19): the PostHog SDK's own, a UUID, there only for a User who chose
  // usage data.
  sessionId?: string;
  // The Release the app's JavaScript came from (X-App-Release), such as snunow/app/26.12.06-1.
  appRelease?: string;
  // The signed-in User's account chose usage data under the documents that name the gated values (P08 ticket 22,
  // `policyAgreed` of the usage events), as the guard read it with the session. Left out for anyone else.
  policyAgreed?: boolean;
  // The app says the request is part of making a Quest (X-Usage-Part: making, P08 ticket 22): what it changes is no
  // change to a Quest the User holds, for the usage data. It decides nothing else.
  partOfMaking?: boolean;
}

// Whether the request being handled is this User's own and part of making a Quest.
export function partOfMaking(userId: string): boolean {
  const values = requestContext.getStore();
  return values?.userId === userId && values.partOfMaking === true;
}

// What ties an event to the request that sent it (P08 ticket 19).
export interface RequestTies {
  contextId?: string;
  sessionId?: string;
  appRelease?: string;
  requestId: string;
}

// The ties of the request being handled, if the request is this User's own: an event of another User sent during it
// (an applicant's, when a Leader approves), and one sent outside any request (the minute's check), have none, so that
// no flow, session or request links two people.
export function tiesFor(userId: string): RequestTies | undefined {
  const values = requestContext.getStore();
  if (values?.userId !== userId) {
    return undefined;
  }
  const { contextId, sessionId, appRelease, reqId } = values;
  return {
    requestId: reqId,
    ...(contextId === undefined ? {} : { contextId }),
    ...(sessionId === undefined ? {} : { sessionId }),
    ...(appRelease === undefined ? {} : { appRelease }),
  };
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

// Writes whether the signed-in User agreed to the documents that name the gated usage values, on the request being
// handled, if any.
export function recordPolicyAgreed(agreed: boolean): void {
  const values = requestContext.getStore();
  if (values !== undefined) {
    values.policyAgreed = agreed;
  }
}
