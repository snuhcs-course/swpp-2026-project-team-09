/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by TaeHyun79
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { useState } from 'react';
import { type PickedPlace, waitForPlace } from '@/features/places/picked-place';
import { dismissKeyboard } from '@/hooks/use-keyboard-height';

// What the place sheet holds while it is open (P06 ticket 199): its search, the place chosen on the list or the map,
// and `장소 이름`, which 이 장소로 정하기 sets as the place.

export interface PlaceSheetState {
  open: boolean;
  search: string;
  // A building of the list or a point of the map, or null for a name alone.
  choice: PickedPlace | null;
  // The place's name: a building's own once it is chosen, which the User may change, else the User's words.
  name: string;
  onSearch: (search: string) => void;
  onChoose: (place: PickedPlace) => void;
  // 다시 고르기: the choice goes, and with a building's its name.
  onAgain: () => void;
  onName: (name: string) => void;
  // Closes the sheet for the map view, and opens it again with the place picked there chosen.
  onMap: () => void;
  // Sets the place, drops the keyboard and closes the sheet; nothing without a name.
  onConfirm: () => void;
  onClose: () => void;
}

interface Held {
  open: boolean;
  search: string;
  choice: PickedPlace | null;
  name: string;
}

function building(place: PickedPlace | null): boolean {
  return place !== null && place.placeId !== null;
}

// A building chosen names the place; a point keeps the name the User typed, but not a building's left from before.
export function nameAfter(held: Pick<Held, 'choice' | 'name'>, place: PickedPlace): string {
  if (building(place)) {
    return place.words;
  }
  return building(held.choice) ? '' : held.name;
}

// The sheet, which opens on the place set so far. It stays open under the map view, which hides it: a place picked
// there is chosen in it, and back without one shows it as it was.
export function usePlaceSheet(
  words: string,
  onSet: (words: string, picked: PickedPlace | null) => void,
  picked: PickedPlace | null = null,
): { open: () => void; sheet: PlaceSheetState } {
  const [held, setHeld] = useState<Held>({ open: false, search: '', choice: picked, name: words });
  const close = (): void => {
    setHeld((was) => ({ ...was, open: false }));
  };
  const choose = (place: PickedPlace): void => {
    setHeld((was) => ({ ...was, open: true, search: '', choice: place, name: nameAfter(was, place) }));
  };
  return {
    open: () => {
      setHeld({ open: true, search: '', choice: picked, name: words });
    },
    sheet: {
      ...held,
      onSearch: (search) => {
        setHeld((was) => ({ ...was, search }));
      },
      onChoose: (place) => {
        dismissKeyboard();
        choose(place);
      },
      onAgain: () => {
        setHeld((was) => ({ ...was, choice: null, name: building(was.choice) ? '' : was.name }));
      },
      onName: (name) => {
        setHeld((was) => ({ ...was, name }));
      },
      onMap: () => {
        waitForPlace(choose);
        router.push('/place-map');
      },
      onConfirm: () => {
        const name = held.name.trim();
        if (name === '') {
          return;
        }
        onSet(name, held.choice);
        dismissKeyboard();
        close();
      },
      onClose: close,
    },
  };
}
