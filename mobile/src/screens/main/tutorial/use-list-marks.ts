/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useQuery } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { placesQuery } from '@/api/queries';
import type { LatLng, Place } from '@/api/types';
import type { Tutorial, TutorialPlace, TutorialQuest } from '@/api/tutorial-types';
import { type IconName, iconOrFlag, tutorialCategoryTone } from '@/design-system';
import { middleOf, overlapSets } from '@/features/map/overlap';
import { type MapMarker, type MarkerLook, useMarkerImages } from '@/map';
import type { Room } from '../layout';
import type { MainMap } from '../use-main-map';
import { shownCategory } from './tutorial-list';
import type { TutorialFlow } from './use-tutorial-flow';

// The 새내기 가이드's list on the map (the approved design's scene 1, P06 ticket 119): the shown category's items as
// marks, one per item at its first place, with the icon of its row. Marks that would overlap at the zoom shown merge into
// the group's pill. A chosen item is the meal answer's pick, with its two-line label: its title with "›", then its
// places.

export const LIST_PIN = 'tutorial-list:';
const GROUP_PIN = `${LIST_PIN}group:`;

interface Item {
  id: string;
  key: string;
  title: string;
  icon: IconName;
  position: LatLng;
  places: string;
}

function placeOf(places: readonly Place[] | undefined, place: TutorialPlace): Place | null {
  return 'point' in place ? null : (places?.find(({ number }) => number === place.place) ?? null);
}

function nameOf(places: readonly Place[] | undefined, place: TutorialPlace): string {
  return 'point' in place ? place.label : (placeOf(places, place)?.name ?? place.label ?? `${place.place}동`);
}

function positionOf(places: readonly Place[] | undefined, place: TutorialPlace | undefined): LatLng | null {
  if (place === undefined) {
    return null;
  }
  if ('point' in place) {
    return place.point;
  }
  const found = placeOf(places, place);
  return found === null ? null : { latitude: found.latitude, longitude: found.longitude };
}

function itemOf(quest: TutorialQuest, places: readonly Place[] | undefined): Item[] {
  const position = positionOf(places, quest.places[0]);
  if (position === null) {
    return [];
  }
  const names = quest.places.map((place) => nameOf(places, place));
  const { key, title } = quest;
  return [{ id: `${LIST_PIN}${key}`, key, title, icon: iconOrFlag(quest.icon), position, places: names.join(' · ') }];
}

// What a screen reader says for a list's mark, apart from the item's row of the same title.
export function listMarkName(titles: readonly string[]): string {
  return `${titles.join(' · ')} (지도)`;
}

type Mark = { id: string; look: MarkerLook; position: LatLng; name: string; members: readonly Item[] };

function itemLook({ icon, title, places }: Item, chosen: boolean): MarkerLook {
  return {
    kind: 'answer',
    symbol: { type: 'dot', role: chosen ? 'pick' : 'candidate', number: null, meal: true, kind: 'event', icon },
    label: chosen
      ? { side: 'below', tone: 'pick', title: `${title} ›`, line: places, number: null, kind: 'event' }
      : null,
  };
}

function marksOf(items: readonly Item[], zoom: number | null, chosen: string | null): Mark[] {
  const sets = overlapSets(items, zoom, () => true);
  const merged = new Set(sets.flat());
  const groups = sets.map((ids): Mark => {
    const members = items.filter(({ id }) => ids.includes(id));
    const name = listMarkName(members.map(({ title }) => title));
    const look: MarkerLook = {
      kind: 'iconGroup',
      icons: members.map(({ icon }) => icon),
      ink: tutorialCategoryTone.ink,
      name,
    };
    const id = `${GROUP_PIN}${members.map(({ key }) => key).join('+')}`;
    return { id, look, position: middleOf(members.map(({ position }) => position)), name, members };
  });
  const single = items
    .filter(({ id }) => !merged.has(id))
    .map((item): Mark => {
      const look = itemLook(item, item.key === chosen);
      return { id: item.id, look, position: item.position, name: listMarkName([item.title]), members: [item] };
    });
  return [...single, ...groups];
}

function itemsOf(tutorial: Tutorial, category: string, places: readonly Place[] | undefined): Item[] {
  return tutorial.quests.filter((quest) => quest.category === category).flatMap((quest) => itemOf(quest, places));
}

interface ListMarksDeps {
  flow: TutorialFlow;
  map: MainMap;
  room: Room;
}

// The camera fits the category's marks over the sheet as the list opens and as a chip is pressed, as a quest's guide
// fits its places (`guideFitInsets`).
function useListCamera(
  key: string | null,
  items: readonly Item[],
  { map }: ListMarksDeps,
  insets: () => Parameters<MainMap['fitTo']>[1],
): void {
  const fit = useEffectEvent(() => {
    if (items.length > 0) {
      map.fitTo(
        items.map(({ position }) => position),
        insets(),
      );
    }
  });
  const ready = items.length > 0;
  useEffect(() => {
    if (key !== null && ready) {
      fit();
    }
  }, [key, ready]);
}

export interface ListMarks {
  markers: MapMarker[];
  onPress: (id: string) => void;
}

// The list's marks while the list is open, and what a press on one does: a pill brings the camera close, where its
// marks part; a mark is chosen, and the chosen mark opens its item.
export function useListMarks(
  deps: ListMarksDeps,
  insets: (room: Room, top: number) => Parameters<MainMap['fitTo']>[1],
): ListMarks | null {
  const { flow, map, room } = deps;
  const { tutorial, list, guide } = flow;
  const open = list !== null && guide === null && tutorial !== undefined;
  const places = useQuery({ ...placesQuery, enabled: open }).data;
  const category = open ? shownCategory(tutorial, list) : null;
  const items = useMemo(
    () => (tutorial === undefined || category === null ? [] : itemsOf(tutorial, category, places)),
    [tutorial, category, places],
  );
  const zoom = map.camera?.zoom ?? null;
  const chosen = list?.chosen ?? null;
  const marks = useMemo(() => marksOf(items, zoom, chosen), [items, zoom, chosen]);
  const images = useMarkerImages(marks.map(({ look }) => look));
  const { top } = useSafeAreaInsets();
  useListCamera(category, items, deps, () => insets(room, top));
  if (!open) {
    return null;
  }
  const markers = marks.flatMap((mark, at): MapMarker[] => {
    const image = images[at];
    return image === undefined ? [] : [{ id: mark.id, name: mark.name, position: mark.position, image, order: 3 }];
  });
  return {
    markers,
    onPress: (id) => {
      const mark = marks.find((one) => one.id === id);
      const [first] = mark?.members ?? [];
      if (mark === undefined || first === undefined) {
        return;
      }
      if (mark.members.length > 1) {
        map.goTo(mark.position, 'close');
      } else if (first.key === chosen) {
        flow.openQuest(first.key);
      } else {
        flow.chooseItem(first.key);
      }
    },
  };
}
