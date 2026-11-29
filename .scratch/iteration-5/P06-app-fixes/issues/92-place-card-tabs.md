# 92: One card for a place, with a tab for each thing there

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for the phone)
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

The user on 2026-11-30 (picture `notes-ko/handoff/group-mark`, 가안):

- A press on a group mark (several things at one Place) opens the place's card: a big round of kinds, "행사 1개 · 파티 1개", the place's name, a chip for each kind and a row for each thing. A row opens that thing's own card.
- A press on the building opens another card, the building's, with a chip such as "09:30 수업까지" and a "근거 ›" line.
- A received invitation's mark stands over whatever else is at its Place (since #832), so the group under it opens only where its picture sticks out.

## What changes

| Place                                     | Was                                              | Now                                                                                                    |
| ----------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| The group mark's card                     | head, kind chips, a row per thing, then its card | a tab per thing as the head (kind icon, short name, ✕), the first thing's card                         |
| Another tab                               | (a row, then a second card)                      | the content changes in place, the height follows smoothly                                              |
| Four or more things                       | rows                                             | the tabs scroll sideways, the row's end faded; ✕ stays                                                 |
| The building pressed, things at its point | the building's card                              | the same card as the group mark's, first tab chosen                                                    |
| The building pressed, one thing or none   | facts, the chip, "근거 ›", buttons               | facts and buttons; no chip and no "근거" (the Assistant's answers still carry it)                      |
| A received invitation at a Place          | its own mark over the Place's others             | a tab of that Place (after the others), which opens the invitation; the halo stays on the group's mark |
| A thing alone at its Place                | its card                                         | unchanged                                                                                              |

The tabs are the app's `SegmentedTabs`, now with an icon per tab and a sideways scroll past `fit` tabs.

## Acceptance

- [x] A group mark opens the tabs card on its first thing; another tab shows that thing's lines and button; ✕ closes it (`main-place-group`, changed; failing before).
- [ ] The building with things opens the same card; the chip and 근거 are gone (`building-card`).
- [ ] A received invitation is one of its Place's tabs (`main-place-group`).

## Comments
