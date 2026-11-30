/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useMemo } from 'react';
import type { MapScene } from '@/api/assistant-types';
import type { LabelView } from '@/features/assistant/answer-labels';
import { type AnswerDrawing, drawingOfScene } from '@/features/assistant/answer-marks';
import { stepOfMark } from '@/features/party/party-scene';
import type { MapAvatar, MarkerLook } from '@/map';
import { takesNoPress } from './answer-presses';
import type { Room } from './layout';
import {
  ANSWER_LIMITS,
  type AnswerMap,
  ignorePress,
  sceneKeyOf,
  useBase,
  useDrawnMap,
  useFraming,
} from './use-answer-map';
import type { MainMap } from './use-main-map';

// The map of a card's scene, a received invitation's or a made Quest's (moved out of `use-answer-map.ts` for its length).

const NO_LOOKS: readonly MarkerLook[] = [];
const NO_AVATARS: readonly MapAvatar[] = [];

const isStepMark = (id: string): boolean => stepOfMark(id) !== null;

function pressStep(id: string, onStep: (step: number) => void): void {
  const step = stepOfMark(id);
  if (step !== null) {
    onStep(step);
  }
}

// A card's scene drawn as a Plan is, with no Avatar of anyone else. Null while there is none to draw. A party scene
// (`onStep`) is framed under its time card, and a press on a numbered step's mark gives that step's number.
export function useInvitationMap(
  scene: MapScene | null,
  map: MainMap,
  room: Room,
  onStep: ((step: number) => void) | null = null,
): AnswerMap | null {
  const draw = useMemo(
    () => (scene === null ? null : (view: LabelView | null): AnswerDrawing => drawingOfScene(scene, view)),
    [scene],
  );
  const framing = useFraming(map, room, onStep !== null);
  const frame = { key: { reply: sceneKeyOf(scene), chosen: [] }, from: scene };
  const steps = onStep === null ? takesNoPress : isStepMark;
  const drawn = useDrawnMap(draw, useBase(draw), frame, NO_LOOKS, map, framing, scene?.routes, steps);
  if (drawn === null) {
    return null;
  }
  const { markers, lines } = drawn;
  const onPress =
    onStep === null
      ? ignorePress
      : (id: string): void => {
          pressStep(id, onStep);
        };
  return { contents: { markers, lines, avatars: NO_AVATARS }, onPress, ...ANSWER_LIMITS };
}
