/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type GlobalEvent, GlobalEventState, PublicationRoute } from '../generated/prisma/client.js';
import { type PlaceDto } from '../places/dto/place.dto.js';
import { type JudgedSession } from './judgement-answer.js';
import { periodEndAt, readJudgedTime } from './judgement-time.js';
import { type SessionVerdict } from './session-verdict.js';

// The values a Judgement's reading of a session gives a Global Event, published or kept as a Draft; the settling of
// sessions (session-settling.ts) writes them.

// What a Draft holds of a session's time and place.
export type DraftValues = Pick<
  GlobalEvent,
  'startsAt' | 'endsAt' | 'timeOfDayKnown' | 'place' | 'latitude' | 'longitude'
>;

// What a Judgement read of a session, as it would publish it.
export type JudgedValues = DraftValues & {
  state: typeof GlobalEventState.published;
  publicationRoute: typeof PublicationRoute.judgement;
};

type Times = Pick<DraftValues, 'startsAt' | 'endsAt' | 'timeOfDayKnown'>;

// A start of a day alone, or at the 00:00 extra.snu writes where it has no time, has no time of day (P05-130).
function judgedTimes({ start, end, overPeriod }: JudgedSession): Times {
  const judgedStart = readJudgedTime(start ?? '');
  const judgedEnd = readJudgedTime(end ?? '');
  const clock = judgedStart?.clock ?? null;
  return {
    startsAt: judgedStart?.at ?? null,
    endsAt: judgedEnd !== null && overPeriod ? periodEndAt(judgedEnd) : (judgedEnd?.at ?? null),
    timeOfDayKnown: judgedStart === null || (clock !== null && clock.hour * 60 + clock.minute > 0),
  };
}

export function publishedValues(session: JudgedSession, { latitude, longitude }: PlaceDto): JudgedValues {
  return {
    ...judgedTimes(session),
    place: session.place,
    latitude,
    longitude,
    state: GlobalEventState.published,
    publicationRoute: PublicationRoute.judgement,
  };
}

// What a Judgement read of a session it does not publish, over what its Draft holds: the time, when the checks of the
// time pass or the session is compared, and the place, when the checks of the place pass and it is not compared.
export function draftValues(
  session: JudgedSession,
  { comparable, timeRead, placeRead }: SessionVerdict,
  place: PlaceDto | undefined,
  draft: DraftValues | undefined,
): DraftValues {
  const kept = draft ?? {
    startsAt: null,
    endsAt: null,
    timeOfDayKnown: true,
    place: null,
    latitude: null,
    longitude: null,
  };
  const { startsAt, endsAt, timeOfDayKnown } = kept;
  const time = comparable || timeRead ? judgedTimes(session) : { startsAt, endsAt, timeOfDayKnown };
  const placed =
    !comparable && placeRead && place !== undefined
      ? { place: session.place, latitude: place.latitude, longitude: place.longitude }
      : { place: kept.place, latitude: kept.latitude, longitude: kept.longitude };
  return { ...time, ...placed };
}
