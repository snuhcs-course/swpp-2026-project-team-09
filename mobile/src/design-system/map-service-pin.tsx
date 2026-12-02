/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { MapMark } from './map-mark';
import { color, kindTone } from './tokens';

// A restaurant on the map (P06-129): the map mark of 32 in the meal's coral with a white fork and knife, and the
// halo while chosen. It sits on its centre. `dot` carries the red dot, `count` how many are merged here (P06-132).
export function MapRestaurant({
  selected = false,
  dot = false,
  count = 0,
  far = false,
}: {
  selected?: boolean;
  dot?: boolean;
  count?: number;
  // With the whole campus in view: the far look, as every mark (P06-169).
  far?: boolean;
}): ReactElement {
  return (
    <MapMark
      glyph={kindTone.meal.icon}
      ink={kindTone.meal.ink}
      label={count > 0 ? `식당 ${count}` : '식당'}
      signals={{ count, dot }}
      size={far ? 'small' : 'normal'}
      state={selected ? 'chosen' : 'resting'}
    />
  );
}

// A 새내기 가이드 item (P06 ticket 172): the guide's solid rose round with its compass and no words, as a 식당's round
// is, its name for a screen reader (the user's phone, 2026-12-01).
export function MapGuide({
  selected = false,
  dot = false,
  count = 0,
  name = '새내기 가이드',
  far = false,
}: {
  selected?: boolean;
  dot?: boolean;
  count?: number;
  name?: string;
  // With the whole campus in view: the far look, as every mark (P06-169).
  far?: boolean;
}): ReactElement {
  return (
    <MapMark
      glyph={kindTone.guide.icon}
      ink={kindTone.guide.ink}
      label={count > 0 ? `새내기 가이드 ${count}` : name}
      signals={{ count, dot }}
      size={far ? 'small' : 'normal'}
      state={selected ? 'chosen' : 'resting'}
    />
  );
}

interface StudyPinProps {
  // What a screen reader says: "공부공간", or the building's name.
  name: string;
  selected?: boolean;
  // Grey and dimmed: a building none of whose Study Spaces the User may use.
  muted?: boolean;
  dot?: boolean;
  // Study buildings merged here (P06-132).
  count?: number;
  // With the whole campus in view: the far look, as every mark (P06-169).
  far?: boolean;
}

// A building of the 공부공간 layer: the map mark in the study colour with a white open book.
export function MapStudyPin({
  name,
  selected = false,
  muted = false,
  dot = false,
  count = 0,
  far = false,
}: StudyPinProps): ReactElement {
  return (
    <MapMark
      glyph={kindTone.study.icon}
      ink={muted ? color.inkSubtle : kindTone.study.ink}
      label={count > 0 ? `${name} ${count}` : name}
      signals={{ count, dot }}
      size={far ? 'small' : 'normal'}
      state={selected ? 'chosen' : muted ? 'dimmed' : 'resting'}
    />
  );
}
