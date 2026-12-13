/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type RefObject, useState } from 'react';
import type { LayoutChangeEvent, View } from 'react-native';
import type { Mention } from '@/api/mention-types';
import { useTourAnchor } from '@/features/tour/anchors';
import { AI_INPUT } from './layout';

interface Bar {
  collapsable: false;
  onLayout: (event: LayoutChangeEvent) => void;
  ref: RefObject<View | null>;
}

// The bar's height from its own layout, whole: a change under 1 is no change. What it sets, the corners and the room
// the answer frame's card keeps (`useToldRoom`), does not change it.
// The bar is also the Tour's anchor at the main map's input (P09), which types its words and sends them as the send
// button would.

export function useBarHeight(onSend: (text: string, mentions: Mention[]) => void, inCard: boolean): [number, Bar] {
  const [height, setHeight] = useState<number>(AI_INPUT.height);
  const press = (words = ''): void => {
    onSend(words, []);
  };
  const anchor = useTourAnchor('map.ask', press, !inCard);
  const onLayout = ({ nativeEvent }: LayoutChangeEvent): void => {
    const next = Math.round(nativeEvent.layout.height);
    setHeight((last) => (Math.abs(next - last) < 1 ? last : next));
    anchor.onLayout();
  };
  return [height, { collapsable: false, onLayout, ref: anchor.ref }];
}
