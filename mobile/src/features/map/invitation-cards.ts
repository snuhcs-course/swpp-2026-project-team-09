/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { QuestInvitation } from '@/api/waiting-types';
import { CAMPUS_BOUNDS, centreOf } from '@/map';
import { type CardView, cardId } from './adapter';
import { shortTitle } from './short-name';

// An invitation whose next step has no place stands at the campus's centre, unmarked. No camera goes there: the card
// of an invitation fits the camera to the invitee's own way.
const CAMPUS_CENTRE = centreOf(CAMPUS_BOUNDS);

// One card for each invitation the User received. One whose next step has a place is marked there on the everyday map,
// as a 파티's mark with a red dot and a halo (`asks`), and its press opens the invitation (A04 ticket 22); one without
// stays unmarked.
export function invitationCards(invitations: readonly QuestInvitation[]): CardView[] {
  return invitations.map(({ id, quest, invitedBy, nextSubQuest }): CardView => {
    const latitude = nextSubQuest?.place?.latitude ?? null;
    const longitude = nextSubQuest?.place?.longitude ?? null;
    const at = latitude === null || longitude === null ? null : { latitude, longitude };
    return {
      id: cardId.invitation(id),
      kind: 'invitation',
      mark: at === null ? { type: 'place', place: 'party' } : { type: 'place', place: 'party', asks: true },
      marker: { name: `파티 초대 · ${quest.title}`, short: shortTitle(quest.title), count: 0, minutesOld: null },
      subLabel: `${invitedBy.name}의 파티 초대`,
      title: quest.title,
      lines: [],
      primary: null,
      secondary: null,
      position: at ?? CAMPUS_CENTRE,
    };
  });
}
