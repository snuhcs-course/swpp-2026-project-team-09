/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

// A main server behind `fetch`, as a test sets it up: each route answers what the test says, and every request is
// remembered. A route the test did not set answers 404.

export const MAIN_SERVER = 'http://main.test';
export const SOCKET_SERVER = 'http://socket.test';

export interface Received {
  method: string;
  path: string;
  query: Record<string, string>;
  // The Authorization header, or null without one.
  authorization: string | null;
  // The Idempotency-Key header; left out without one.
  idempotencyKey?: string;
  // The usage data's X-Context-Id header (P08 ticket 18); left out without one.
  contextId?: string;
  body: unknown;
}

// What a request carried of the usage data's ties (P08 ticket 19), and the id the fake main server answered it with
// as X-Request-Id. A header the request did not carry is null.
export interface ReceivedTies {
  contextId: string | null;
  sessionId: string | null;
  appRelease: string | null;
  requestId: string;
}

// A status with a body, or no answer at all, as when the network is down. `afterMs` holds the answer back that long,
// by the test's clock, as a server that takes its time.
export type Reply = { status: number; body?: unknown; afterMs?: number } | 'no-answer';

type Route = Reply | ((request: Received) => Reply);

export interface FakeServer {
  // `route` is a method and a path, "GET /friends". A function answers each request by what it holds.
  on: (route: string, reply: Route) => void;
  // The requests that reached the route, or every request without one.
  received: (route?: string) => Received[];
  // The ties of the requests that reached the route, in the same order.
  ties: (route?: string) => ReceivedTies[];
}

function headerOf(init: RequestInit | undefined, name: string): string | null {
  const headers = new Headers(init?.headers);
  return headers.get(name);
}

function bodyOf(init: RequestInit | undefined): unknown {
  if (typeof init?.body !== 'string') {
    return null;
  }
  const body: unknown = JSON.parse(init.body);
  return body;
}

function urlOf(input: RequestInfo | URL): URL {
  if (input instanceof URL) {
    return input;
  }
  return new URL(typeof input === 'string' ? input : input.url);
}

// Puts the fake main server behind `fetch` for the rest of the test.
export function startFakeServer(): FakeServer {
  const routes = new Map<string, Route>();
  const received: { route: string; request: Received; ties: ReceivedTies }[] = [];
  jest.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const url = urlOf(input);
    const method = init?.method ?? 'GET';
    const route = `${method} ${url.pathname}`;
    const request: Received = {
      method,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      authorization: headerOf(init, 'Authorization'),
      idempotencyKey: headerOf(init, 'Idempotency-Key') ?? undefined,
      ...(headerOf(init, 'X-Context-Id') === null ? {} : { contextId: headerOf(init, 'X-Context-Id') ?? '' }),
      body: bodyOf(init),
    };
    // The id the main server would make for the request, answered as it answers it.
    const requestId = `00000000-0000-4000-8000-${String(received.length + 1).padStart(12, '0')}`;
    const ties: ReceivedTies = {
      contextId: headerOf(init, 'X-Context-Id'),
      sessionId: headerOf(init, 'X-Session-Id'),
      appRelease: headerOf(init, 'X-App-Release'),
      requestId,
    };
    received.push({ route, request, ties });
    const set = routes.get(route) ?? { status: 404, body: { statusCode: 404, message: 'Not Found' } };
    const reply = typeof set === 'function' ? set(request) : set;
    if (reply === 'no-answer') {
      return Promise.reject(new TypeError('Network request failed'));
    }
    const text = reply.body === undefined ? null : JSON.stringify(reply.body);
    const response = new Response(text, { status: reply.status, headers: { 'X-Request-Id': requestId } });
    if (reply.afterMs === undefined) {
      return Promise.resolve(response);
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(response);
      }, reply.afterMs);
    });
  });
  return {
    on: (route, reply): void => {
      routes.set(route, reply);
    },
    received: (route) =>
      received.filter((entry) => route === undefined || entry.route === route).map(({ request }) => request),
    ties: (route) => received.filter((entry) => route === undefined || entry.route === route).map(({ ties }) => ties),
  };
}

// A refusal as the main server words one.
export function refusal(status: number, code?: string, more: object = {}): Reply {
  return { status, body: { statusCode: status, ...(code === undefined ? {} : { code }), message: 'Refused', ...more } };
}
