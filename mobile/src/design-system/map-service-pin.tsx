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

// A restaurant on the map (P06-129): the map mark of 32 in the meal's coral with a white fork and knife, 40 with the
// halo while chosen. It sits on its centre. `dot` carries the red dot.
export function MapRestaurant({ selected = false, dot = false }: { selected?: boolean; dot?: boolean }): ReactElement {
  return (
    <MapMark
      glyph={kindTone.meal.icon}
      ink={kindTone.meal.ink}
      label="식당"
      signals={{ dot }}
      size="normal"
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
}

// A building of the 공부공간 layer: the map mark in the study colour with a white open book.
export function MapStudyPin({ name, selected = false, muted = false, dot = false }: StudyPinProps): ReactElement {
  return (
    <MapMark
      glyph={kindTone.study.icon}
      ink={muted ? color.inkSubtle : kindTone.study.ink}
      label={name}
      signals={{ dot }}
      size="normal"
      state={selected ? 'chosen' : muted ? 'dimmed' : 'resting'}
    />
  );
}
