/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-08  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-09  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-24  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-25  Fable 5.2  prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { ApiError } from '@/api/errors';
import { MOCK_WAIT_MS } from '@/api/mock/answer';
import { ME } from '@/api/mock/data/frame';
import { endPractice } from '@/api/practice';
import { consentOf, isNothing, isSignInAnswer, type SignInAnswer } from '@/api/server/answers';
import { call } from '@/api/server/http';
import { asksMainServer } from '@/api/servers';
import type { Onboarding, SignInResult, Suggestion } from '@/api/types';
import { askGoogle, forgetGoogle, type GoogleAccountPrompt, googleAvailable } from '@/auth/google';
import { isSnuAccount, readIdToken, subjectOf } from '@/auth/id-token';
import { forgetTokens, heldTokens, keepTokens } from '@/auth/tokens';
import { keepConsent, NO_CONSENT } from '@/consent/kept-consent';
import { namedSignInEnding, signInEnding } from '@/dev-settings';
import { endLibrarySessionInBackground } from '@/library/end-session';
import { unregisterPush } from '@/push/device';
import { keep, readKept } from '@/storage/kept';
import { forgetReadingAgreement } from '@/storage/reading-notice';
import { forgetSeenTabs } from '@/storage/tab-tours';
import { forgetTour } from '@/storage/tour';
import { forgetUser, identifyUser } from '@/telemetry';

// Sign-in lives behind these two operations. A build that holds Google's sign-in module asks Google which account.
// Where the app asks the main server (`asksMainServer()`), Google's ID token goes to the main server, whose answer says
// whether the account is an SNU one and whether the User finished Onboarding, and whose tokens the phone's secure
// storage keeps. A build that holds Google's module and has no main server's address checks the account's domain
// itself and sends the token nowhere. Everywhere else, in Expo Go, on the web and in the tests, and whenever a
// development setting names the ending, the sign-in is a mock: no Google sheet opens and no token exists. Without the
// main server the phone remembers that the User signed in, and nothing else.

// What the mock sign-in suggests to a User who has not finished Onboarding, as the main server reads it from the
// Google account. The department cannot always be read.
export const MOCK_SUGGESTION: Suggestion = { name: ME.name, department: null };

// Remembers on the phone that the User signed in, and what to suggest for Onboarding.
async function enter(suggestion: Suggestion): Promise<SignInResult> {
  // A User who finished Onboarding on this phone before has finished it, and one who agreed on it has agreed, as an
  // account on the main server has.
  const { onboardingCompleted, mockAccountConsent } = await readKept();
  const onboarding: Onboarding = onboardingCompleted ? { completed: true } : { completed: false, suggestion };
  await keepConsent(mockAccountConsent, {
    signedIn: true,
    suggestion: onboarding.completed ? null : onboarding.suggestion,
  });
  // Crash reports carry the User's id, and nothing else of the User.
  identifyUser(myUserId());
  return { outcome: 'signed-in', onboarding };
}

// A Google account that could not be forgotten changes nothing for the User: the sheet lists every account anyway.
async function forgetGoogleQuietly(): Promise<void> {
  try {
    await forgetGoogle();
  } catch {
    // Nothing to do.
  }
}

// The main server's word in place of the app's own check. 403 is an account outside SNU, or one whose address Google
// has not verified; 401 is an ID token that the main server could not verify, and every other refusal and no answer
// are a failure too.
async function enterMainServer(idToken: string): Promise<SignInResult> {
  let answer: SignInAnswer;
  try {
    answer = await call('POST', '/auth/google', isSignInAnswer, { body: { idToken }, signedIn: false });
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      await forgetGoogleQuietly();
      return { outcome: 'not-snu-account' };
    }
    return { outcome: 'failed' };
  }
  await keepTokens({ accessToken: answer.accessToken, refreshToken: answer.refreshToken });
  const onboarding: Onboarding = answer.onboarding.completed
    ? { completed: true }
    : { completed: false, suggestion: answer.onboarding.suggestion ?? { name: null, department: null } };
  // The account's consent, which decides whether the consent screen asks (`src/consent/`).
  await keepConsent(consentOf(answer.consent), {
    signedIn: true,
    onboardingCompleted: onboarding.completed,
    suggestion: onboarding.completed ? null : onboarding.suggestion,
  });
  // Crash reports carry the User's id, the access token's subject, and nothing else of the User.
  identifyUser(myUserId());
  return { outcome: 'signed-in', onboarding };
}

async function signInWithGoogle(way: GoogleAccountPrompt): Promise<SignInResult> {
  try {
    const answer = await askGoogle(way);
    if (answer.kind === 'cancelled') {
      return { outcome: 'cancelled' };
    }
    if (asksMainServer()) {
      return await enterMainServer(answer.idToken);
    }
    const account = readIdToken(answer.idToken);
    if (!isSnuAccount(account)) {
      await forgetGoogleQuietly();
      return { outcome: 'not-snu-account' };
    }
    return await enter({ name: account.name, department: null });
  } catch {
    return { outcome: 'failed' };
  }
}

async function signInWithMock(): Promise<SignInResult> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, MOCK_WAIT_MS);
  });
  const ending = signInEnding();
  if (ending !== 'signed-in') {
    return { outcome: ending };
  }
  return enter(MOCK_SUGGESTION);
}

// `way` is how Google is asked for the account; everything after its ID token is the same. The mock ignores it.
export function signIn(way: GoogleAccountPrompt = 'phone-accounts'): Promise<SignInResult> {
  return googleAvailable() && namedSignInEnding() === null ? signInWithGoogle(way) : signInWithMock();
}

// Ends the Session on the main server too. The User leaves whatever it answers: a Session it cannot end is over for
// this phone anyway once the tokens are forgotten.
async function signOutOfMainServer(): Promise<void> {
  if (heldTokens() === null) {
    return;
  }
  try {
    await call('POST', '/auth/sign-out', isNothing);
  } catch {
    // Nothing to do.
  }
  // Whatever the main server answered, so that a phone it could not tell receives nothing.
  if (!(await unregisterPush())) {
    await keep({ pushUnregisterOwed: true });
  }
  await forgetTokens();
}

// The library session ends too, whether or not the User logged in to it, so that the next person on the phone never
// sees this one's bookings. It starts once the tokens are gone and the sign-out does not wait on the library's site.
export async function signOut(): Promise<void> {
  // First, so that crash reports stop carrying the User's id whatever fails below.
  forgetUser();
  // A sign-out during the Tour reaches the server, not Practice's mock.
  endPractice();
  // While the User's id is still known: the Tour is offered again after the next sign-in (P09).
  await forgetTour(myUserId()).catch(() => null);
  await forgetSeenTabs(myUserId()).catch(() => null);
  if (asksMainServer()) {
    await signOutOfMainServer();
  }
  endLibrarySessionInBackground();
  await keepConsent(NO_CONSENT, { signedIn: false, suggestion: null });
  // The next User on this phone is asked again before a timetable picture is sent (P15-52).
  await forgetReadingAgreement();
  if (googleAvailable()) {
    await forgetGoogleQuietly();
  }
}

// The signed-in User's own id, by which the app finds the User among a Quest's Holders and a Party's members: the
// subject of the main server's access token, and the mock's fixed one where the app asks no main server.
export function myUserId(): string {
  if (!asksMainServer()) {
    return ME.id;
  }
  const accessToken = heldTokens()?.accessToken;
  return accessToken === undefined ? '' : (subjectOf(accessToken) ?? '');
}
