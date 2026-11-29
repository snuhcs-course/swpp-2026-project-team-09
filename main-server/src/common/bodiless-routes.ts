/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by TaeHyun79
 ******************************************************************************/

// The routes whose request line carries no body (README.md: Logging), each because the app promises Users that what
// it carries is not kept: their positions and their Friends', a 학번 and a registered name, a timetable picture, the
// conversation with the Assistant; a Holder Note's words, which no log keeps; and the shuttles' positions, of which
// Production keeps no history. Any method, with or without a trailing slash. Each pattern is an exact path, except the
// Assistant's, which is a prefix: every route under /assistant carries the conversation, at any depth.
export const BODILESS_ROUTES: readonly { kind: string; path: RegExp }[] = [
  { kind: 'position', path: /^\/positions\/?$/u },
  // A walking route starts at the User's position.
  { kind: 'position', path: /^\/walking-route\/?$/u },
  // The Place at a point, which the app asks of a Friend's position.
  { kind: 'position', path: /^\/places\/at\/?$/u },
  // These take where the phone is, in the body or the query, and answer the way from there, which starts at the Place
  // the User is at: a late report, a Plan made or changed into a Quest, its better Plan, and an invitation's card.
  { kind: 'position', path: /^\/quests\/[^/]+\/late\/?$/u },
  { kind: 'position', path: /^\/plans(?:\/[^/]+(?:\/better)?)?\/?$/u },
  { kind: 'position', path: /^\/quest-invitations\/[^/]+\/?$/u },
  { kind: 'profile', path: /^\/users\/me\/profile\/?$/u },
  // The lobby answers the profile too.
  { kind: 'profile', path: /^\/lobby\/?$/u },
  { kind: 'profile', path: /^\/library\/room-requests\/[^/]+\/companions\/?$/u },
  { kind: 'timetable picture', path: /^\/timetable\/readings\/?$/u },
  { kind: 'Assistant', path: /^\/assistant(?:\/|$)/u },
  // A Holder Note's words are in the fields every Notification has, which log-body.ts cannot mask by name.
  { kind: 'Notifications', path: /^\/notifications\/?$/u },
  // The worker's Collection every 15 seconds, and the app's read.
  { kind: 'shuttle positions', path: /^\/shuttle\/vehicles(?:\/collected)?\/?$/u },
];

// Whether a request line keeps the bodies of a request to this path, its query string already left out.
export function keepsBodies(path: string): boolean {
  return !BODILESS_ROUTES.some((route) => route.path.test(path));
}
