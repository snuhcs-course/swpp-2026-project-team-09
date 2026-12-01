/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerReply, Plan } from '@/api/assistant-types';
import { objectParticle, withParticle } from '@/features/map/short-name';
import { koreaClock } from '@/korea-time';
import { invitedNamesOf } from './invited-words';

// The words over an answer on screen, for every kind (P04 ticket 97). The main server sends no words with a
// recalculation (moving the bar, "＋ 같이", a chip, the bar's other meal), so the reply's sentence stays through it,
// unless it names a place, or a time, the recalculated answer no longer has first: then one plain sentence from the
// answer in the model's tone, "302동식당을 추천해요.", with the time when it moved ("12:30에 …") and whom with
// ("김민수와 …"). A reply without the model's words gets that sentence too. This replaces P04 ticket 61's rule for a
// meal, the chosen place's own row ("302동식당 · 11:30 · 걸음 4분 · …"), which only said the list's row again and which
// the user found stiff (2026-11-28); every other kind kept the reply's words even when they no longer held.
// The sentence is about the Plan on screen, which after a drag is the one the User moved and not always the first (P01
// ticket 56, picture 286: "13:33에 동원관식당을 추천해요." over 수의대식당 13:40).
export function recalculatedWords(
  said: string,
  { answer, source, plan }: { answer: AnswerReply | null; source: AnswerReply | null; plan?: Plan | null },
): string {
  const shown = answer === null ? undefined : sentencePlanOf(answer, plan);
  if (answer === null || shown === undefined) {
    return said;
  }
  const recalculated = source !== null && answer.plans !== source.plans;
  const was = recalculated ? sameIn(source, shown) : undefined;
  const moved = was !== undefined && was.startAt !== shown.startAt;
  // A sentence of another place is replaced with one that says when too, as it no longer says the time it was about.
  const other = recalculated && namesOther(said, source, shown.place.label);
  // A time of the reply's that is not the shown Plan's now: the one it moved from, or another Plan's, which a sentence may
  // name by its time alone (PR 932's review).
  const oldTime = recalculated && namesOtherTime(said, source, shown.startAt);
  if (said !== '' && !other && !oldTime) {
    return said;
  }
  const time = moved || other || oldTime ? `${koreaClock(shown.startAt)}에 ` : '';
  return `${time}${companyOf(answer)}${namedOf(answer, shown)}`;
}

// What the sentence names (P05 ticket 118): a meal's or a study place's Plan by its place, an event, a 파티 or a meet by
// the Plan's own title, and a new 파티 by its place and title, which it can still recruit.
function namedOf({ input }: AnswerReply, shown: Plan): string {
  const place = shown.place.label;
  if (input.kind === 'new-quest') {
    return `${place}에서 ${shown.title} 파티를 모집할 수 있어요.`;
  }
  const name = input.kind === 'meal' || input.kind === 'study' ? place : shown.title;
  return `${name}${particleOf(name)} 추천해요.`;
}

const DIGITS_WITH_FINAL = new Set(['0', '1', '3', '6', '7', '8']);

// A name's object particle as the main server's wordless sentence reads it (`wordless-reply.ts`, PR 961's review): its
// bracketed end not read ("채용박람회(온라인)를"), a digit by its final sound ("배드민턴 2를"), else by the last syllable,
// a Latin letter counted closed ("AI Summit을").
function particleOf(name: string): string {
  const read = name.replace(/\s*\([^)]*\)$/u, '');
  const last = read.at(-1) ?? '';
  if (/\d/u.test(last)) {
    return DIGITS_WITH_FINAL.has(last) ? '을' : '를';
  }
  return objectParticle(read);
}

// The one choice of which Plan the sentence over an answer speaks of: the Plan on screen, else the answer's first.
export function sentencePlanOf(answer: AnswerReply, plan: Plan | null | undefined): Plan | undefined {
  return plan ?? answer.plans[0];
}

// The reply's Plan the shown one was recalculated from: the same id, else the same place, else the reply's first.
function sameIn(source: AnswerReply, shown: Plan): Plan | undefined {
  const { plans } = source;
  return (
    plans.find(({ id }) => id === shown.id) ?? plans.find(({ place }) => place.label === shown.place.label) ?? plans[0]
  );
}

// A place's names as a sentence may write them: whole without spaces, and without the suffix "식당" or "앞" the model
// may drop or write apart ("학생회관 식당", "학생회관" for 학생회관식당). A building's number ("302동" of 302동식당) or a
// single letter ("3" of 3식당) is no name of its own: those match only whole (PR 939's review).
function namesOf(label: string): string[] {
  const whole = label.replaceAll(/\s/gu, '');
  const stem = whole.replace(/(식당|앞)$/u, '');
  return stem !== whole && stem.length > 1 && !/^\d+동$/u.test(stem) ? [whole, stem] : [whole];
}

// Whether the reply's sentence names a place of its own answer that is not the Plan on screen, loosely (`namesOf`).
function namesOther(said: string, source: AnswerReply | null, shown: string): boolean {
  const words = said.replaceAll(/\s/gu, '');
  const own = namesOf(shown);
  return (source?.plans ?? []).some(
    ({ place }) =>
      place.label !== shown &&
      namesOf(place.label).some((name) => !own.some((mine) => mine.includes(name)) && words.includes(name)),
  );
}

// Whether the reply's sentence names the start of one of its Plans that is not the Plan on screen's start now.
function namesOtherTime(said: string, source: AnswerReply | null, shown: string): boolean {
  const own = koreaClock(shown);
  return (source?.plans ?? []).some(({ startAt }) => koreaClock(startAt) !== own && said.includes(koreaClock(startAt)));
}

// "김민수와 ", "김민수 외 2명과 ": the answer's Friends as its chips name them, or nothing for the User alone.
function companyOf(answer: AnswerReply): string {
  const [name, ...rest] = invitedNamesOf(answer.chips);
  if (name === undefined) {
    return '';
  }
  return `${withParticle(rest.length === 0 ? name : `${name} 외 ${String(rest.length)}명`)} `;
}
