/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { MapMark } from './map-mark';
import type { MarkGlyphBadge } from './map-mark-badges';
import { color, presence, tutorialTone } from './tokens';

// What rims a person's face: a Friend's status, `member` for a member of the User's Party who is no Friend, or
// `friend` for a Friend in an answer, whose status the answer does not tell.
export type PersonTone = keyof typeof presence | 'friend';

// Each rim's colour and the pale ground inside it.
const TONES: Record<PersonTone, { ink: string; soft: string }> = {
  free: { ink: presence.free, soft: color.friendSoft },
  on: { ink: presence.on, soft: color.friendSoft },
  class: { ink: presence.class, soft: color.blue50 },
  moving: { ink: presence.moving, soft: color.warningSoft },
  off: { ink: presence.off, soft: tutorialTone.idle },
  member: { ink: presence.member, soft: color.partySoft },
  friend: { ink: color.friend, soft: color.friendSoft },
};

interface MapPersonProps {
  // Whose it is: the letters in it, and what a screen reader says.
  name: string;
  // A photo. Without one the letters are shown.
  source?: ImageSourcePropType;
  tone: PersonTone;
  // The look while the whole campus is in view: 24 where it is 32 otherwise.
  small?: boolean;
  selected?: boolean;
  // Dimmed: the position it stands on is old, or an answer is up that the person is not in.
  stale?: boolean;
  faded?: boolean;
  // The rim dashed: the position is guessed from the Timetable.
  dashed?: boolean;
  // At the upper right: `add` a "+" (a press adds the person), `accepted` a "✓", `waiting` a "?".
  badge?: MarkGlyphBadge;
  // Called once the photo is shown or has failed, for a caller that waits for the finished look.
  onPhotoSettled?: () => void;
  // Read by the name; left out where the mark around it is read (an answer's).
  spoken?: boolean;
  testID?: string;
}

// A person on the map, on the everyday map and in an answer alike (P06-130): the map mark's face round, the photo or
// the letters on a pale ground inside a rim of 2 in the tone's colour, solid where the position is measured and dashed
// where it is guessed. 32 across, 24 from far away; chosen, 40 with the halo in the rim's colour; dimmed at 45%. It
// sits on its centre.
export function MapPerson({
  name,
  source,
  tone,
  small = false,
  selected = false,
  stale = false,
  faded = false,
  dashed = false,
  badge,
  onPhotoSettled,
  spoken = true,
  testID,
}: MapPersonProps): ReactElement {
  const { ink, soft } = TONES[tone];
  const state = selected ? 'chosen' : stale || faded ? 'dimmed' : 'resting';
  return (
    <MapMark
      face={{ name, source, dashed, onPhotoSettled }}
      ink={ink}
      label={spoken ? name : undefined}
      part="face"
      shape="face"
      signals={badge === undefined ? undefined : { glyph: badge }}
      size={small ? 'small' : 'normal'}
      soft={soft}
      state={state}
      testID={testID}
    />
  );
}
