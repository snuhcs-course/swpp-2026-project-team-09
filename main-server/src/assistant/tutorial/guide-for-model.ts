/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type PlaceDto } from '../../places/dto/place.dto.js';
import { type TutorialCategory, type TutorialQuest } from '../../tutorial/tutorial-content.js';
import { type TutorialGuide } from '../../tutorial/tutorial-guide.js';

// A 새내기 가이드 item as getTutorial gives it to the model (P05 ticket 119): what the item's guide shows on the map in
// words, compact. Its kinds and steps keep their titles, lines, chips, places by name and the sites they open; the
// icons, the tabs and the buttons that only move the map (길찾기) or ask the Assistant are left out.

// The Places of the shared seed by their number.
export type PlaceNames = (number: string) => Pick<PlaceDto, 'name'> | null;

type GuideStep = NonNullable<TutorialGuide['steps']>[number];
type GuidePlace = NonNullable<GuideStep['place']>;
type QuestPlace = TutorialQuest['places'][number];

// Fields of no value are left out, so that the item stays short.
function present(fields: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined && !(Array.isArray(value) && value.length === 0)),
  );
}

function seedPlace(number: string, names: PlaceNames): { place: string; name?: string } {
  const name = names(number)?.name;
  return name === undefined ? { place: number } : { place: number, name };
}

function questPlace(place: QuestPlace, names: PlaceNames): object {
  if ('point' in place) {
    return { label: place.label };
  }
  return present({ ...seedPlace(place.place, names), floor: place.floor, label: place.label });
}

// A point has no name of its own: the step's `name` says it.
function stepPlace(place: GuidePlace | undefined, names: PlaceNames): object | undefined {
  return place === undefined || 'point' in place ? undefined : seedPlace(place.place, names);
}

function stepOf(step: GuideStep, names: PlaceNames): object {
  const { title, optional, about, place, name, sub, link, rows, chips, actions, spots } = step;
  const sites = (actions ?? []).flatMap((action) =>
    action.kind === 'link' ? [{ words: action.words, url: action.url }] : [],
  );
  return present({
    title,
    optional,
    about,
    place: stepPlace(place, names),
    name,
    sub,
    link,
    rows: rows?.map((row) => present(row)),
    chips: chips?.map(({ words }) => words),
    sites,
    spots: spots?.map((spot) =>
      present({
        name: spot.name,
        sub: spot.sub,
        place: stepPlace(spot.place, names),
        chips: spot.chips?.map(({ words }) => words),
      }),
    ),
  });
}

function guideOf(guide: TutorialGuide | undefined, names: PlaceNames): object | undefined {
  if (guide === undefined) {
    return undefined;
  }
  return present({
    about: guide.about,
    steps: guide.steps?.map((step) => stepOf(step, names)),
    kinds: guide.kinds?.map(({ key, label, title, route, steps }) => ({
      key,
      label,
      title,
      route,
      steps: steps.map((step) => stepOf(step, names)),
    })),
  });
}

function visitOf(visit: TutorialQuest['visit']): object | undefined {
  if (visit === undefined) {
    return undefined;
  }
  return present({
    note: visit.note,
    hours: visit.hours?.map(({ days, open }) =>
      present({ days, open: open.map(({ from, until }) => `${from}-${until}`) }),
    ),
  });
}

// A source as a person reads it: a page of Korean words is percent-encoded nine characters a letter.
function readable(url: string): string {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}

export function categoryLabel(quest: TutorialQuest, categories: readonly TutorialCategory[]): string | undefined {
  return categories.find(({ key }) => key === quest.category)?.label;
}

// One item whole.
export function questForModel(
  quest: TutorialQuest,
  categories: readonly TutorialCategory[],
  names: PlaceNames,
): object {
  const { key, order, title, brief, body, places, links, facts, visit, guide } = quest;
  return present({
    key,
    order,
    title,
    category: categoryLabel(quest, categories),
    brief,
    body,
    places: places.map((place) => questPlace(place, names)),
    links,
    facts: facts.map(({ text, source, checked }) => ({ text, source: readable(source), checked })),
    visit: visitOf(visit),
    guide: guideOf(guide, names),
  });
}

// One line of the list, which a call without an item gives.
export function questListed(
  quest: TutorialQuest,
  categories: readonly TutorialCategory[],
): { key: string; title: string; category?: string } {
  const category = categoryLabel(quest, categories);
  return category === undefined
    ? { key: quest.key, title: quest.title }
    : { key: quest.key, title: quest.title, category };
}
