# 207: a chosen class mark is drawn in navy, not its own grey

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)

Native files: none. Releases: an app OTA update only.

## What happens now

On the everyday map a class of the User's Timetable is the light tag: a white pill with its clock, grey, on a pale grey round. Chosen, the pill gets a navy border and a navy halo, a colour the class does not have, and the owner's phone (2026-12-03) showed the round looking paler beside the navy. The owner asked that a chosen class keep its dark grey icon and take a grey halo, not navy.

Why: `LightTag` (`mobile/src/design-system/map-tag.tsx`) drew every chosen light tag with `styles.selectedFrame`, whose border and halo were `color.snuBlue` whatever the kind. Its comment stated the old rule ("A chosen one has a navy border and the chosen halo"). The icon and its round never changed with the choice; only the navy around them did.

## What changes

A chosen light tag keeps its kind's own look: the icon and its round exactly as when not chosen, a border of 1.5 in the kind's colour, and the halo from that colour (`markHalo(fill)`, the tokens' width 6 at alpha 0.26), as the bold kinds already do. Not chosen is unchanged.

Every kind of mark was checked for where its chosen look takes its colours:

| Mark                                         | Drawn by                         | Was (chosen)                                             | Now (chosen)                                 | Changed |
| -------------------------------------------- | -------------------------------- | -------------------------------------------------------- | -------------------------------------------- | ------- |
| Class (강의), far and near, named or not     | `LightTag`                       | navy border, navy halo; grey clock, grey round           | grey border, grey halo; same clock and round | yes     |
| 내 일정 (private), far and near              | `LightTag`                       | navy border, navy halo                                   | teal border, teal halo                       | yes     |
| Group pill of several kinds, far and near    | `MapGroupPin`                    | navy halo whatever its kinds                             | halo in its first kind's colour              | yes     |
| 파티                                         | `MapMark` / `NamedTag`           | halo in its own colour, which is navy                    | same                                         | no      |
| Quest (퀘스트)                               | `MapMark` / `NamedTag`           | halo in the party's navy, its own colour                 | same                                         | no      |
| 행사 (official), and a Favorite Event's star | `MapMark` / `NamedTag`           | halo in the event's navy, its own colour                 | same                                         | no      |
| 식당 (dining, restaurant)                    | `MapRestaurant` → `MapMark`      | halo in the meal's coral                                 | same                                         | no      |
| 공부공간 (study), and merged study pins      | `MapStudyPin`, `MapStudyCluster` | halo in the study blue                                   | same                                         | no      |
| Shuttle vehicle                              | `ShuttlePin` → `MapMark`         | halo in the shuttle's purple                             | same                                         | no      |
| Shuttle stop                                 | `MapStop`                        | halo in the shuttle's purple                             | same                                         | no      |
| 새내기 가이드 places                         | `MapMark` in `kindTone.guide`    | halo in the guide's rose                                 | same                                         | no      |
| Received invitation                          | its kind's mark + `AskingHalo`   | its kind's chosen look; asking halo in its kind's colour | same                                         | no      |
| A person                                     | `MapPerson` → `MapMark`          | halo in the rim's tone                                   | same                                         | no      |
| Pressed building with no mark                | `MapMark`, `color.snuBlue`       | navy dot with navy halo                                  | same: it has no kind of its own              | no      |
| Friends' face pill                           | `MapFacePill`                    | navy halo                                                | same: Friends of several tones, no one kind  | no      |

A 파티, a Quest and a 행사 are navy by their own colour (`kindTone.party`, `kindTone.event`), so their navy halo is their own and stays.

## Acceptance

- [x] A chosen class's and 내 일정's border and halo are their own colour, not navy (`map-tag.unit`, failing first).
- [x] A class's clock and its round are the same chosen and not chosen (`map-tag.unit`).
- [x] A class not chosen is unchanged (`map-tag.unit`).
- [x] A chosen group pill's halo is its first kind's colour; a class first gives grey (`map-tag.unit`, failing first).
- [ ] The owner's phone: a chosen class mark in grey, its icon as before.

## Comments
