# 117: One press rule for an answer's Plans, on the list and on the map

Parent: [P05 spec](../spec.md)
Status: done

Blocked by: none.

Native files: none. Releases: the app only.

## What happens now

The decision of 2026-12-01 ("AI 답변의 한 틀" 4): a press on an answer's Plan does different things by where it is pressed and by kind. A meal or study answer's row opens that place's menu or spaces at once, whichever row it is, while its mark on the map first chooses and only the chosen mark opens the menu. An events answer's row and mark only choose; the chosen event opens nothing, though the events tab has its detail sheet. A 파티's chosen row and mark open its scene. A chosen 파티 from a main server that sends no Quest takes the press and does nothing.

## What changes

- One rule, `pressPlan` (`mobile/src/screens/main/answer/answer-press.ts`), for a Plan's row and its mark alike: the first press chooses the Plan, and the camera follows as a choice does. A press on the chosen one, or on its "›", opens its details (`openingOf`):
  - a meal's menu or a study place's spaces;
  - an event's detail sheet (`event-detail-sheet.tsx`, over the map, by the Plan's id, which is the Global Event's);
  - a 파티's scene;
  - the chosen place's small card over the map for any other answer;
  - with nothing to show, the answer's sheet rises.
- The recommended first Plan is chosen from the start, so its first press opens it.
- The chosen row ends with "›" whenever its press opens more than the choice. So does the chosen event's or 파티's label on the map.
- `meal-list.tsx`'s `pressRow` and `answer-presses.ts`'s `withMealMenu` both call it. `planPress`'s candidate press is the rule's first half (choose).
- Already the rule, unchanged:
  - a Lookup's marks: nothing to choose, its card is its details, so they raise the sheet (`use-lookup-map.ts`);
  - a made scene's steps: the first press chooses the step, the chosen one opens its card, and a booking alone raises the sheet (`use-made-scene-map.ts`).
- The camera rule is unchanged.

## Acceptance

- [x] A meal row not chosen is chosen at the first press, and the chosen one opens its menu with "›" (`answer-press-rule.unit`, new; failing before).
- [x] An events answer's chosen row and mark open the event's detail sheet (`answer-press-rule.unit`, `features/listed-answer-marks.unit`; failing before).
- [x] A chosen 파티 with nothing to show raises the sheet (`answer-press-rule.unit`; failing before).
- [x] Every test that pinned the old presses is changed (listed in the PR).

## Comments
