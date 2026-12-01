# 129: The everyday map's place marks on the one mark part

Status: ready-for-human
Blocked by: 128 (PR 909).

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

On the everyday map each kind drew its own mark (the map-marks design of 2026-11-30, its photos `now-everyday`, `now-pins`, `now-chosen-pill`): 식당 and 공부공간 a pin of 22 on a coral or blue triangle, 파티·행사·퀘스트 a round of 32 without one, the shuttle vehicle a square of 34 on a stick, a group a pill on a white tail, a shuttle stop a square of 13. A chosen one grew 1.18 times (group, shuttle) or 22→26 (pins) with navy halos of 16, 18 or 25%. The group pill filled its 행사 cell navy where a single 행사 is white with a navy ring. The count was a white pill at the upper right, which pushed the red dot to the upper left. A pressed building with no mark was a navy round of 30, as large as an answer's pick and the largest mark on the map.

## What changes

Every place's mark is drawn by `MapMark` (128) and sits on its centre; no tail anywhere.

| Mark                      | Was                                 | Now                                              |
| ------------------------- | ----------------------------------- | ------------------------------------------------ |
| 파티, 퀘스트, 행사        | 32, far 24, chosen 32 + navy ring 4 | 32, far 24, chosen 40 + halo in its ink          |
| 식당, 공부공간            | 22 on a triangle, chosen 26         | 32 round, chosen 40 + halo in its ink            |
| 공부공간 nobody may use   | grey at 55%                         | grey, dimmed 45%                                 |
| Shuttle vehicle           | square 34 on a stick, chosen 1.18×  | rounded square 32, chosen 40 + halo              |
| Shuttle stop              | square 13                           | rounded square 14 (`mapMark.stop`)               |
| Group pill                | 32 on a white tail, chosen 1.18×    | 32 (far 24) on its centre, chosen 40 + navy halo |
| Group pill's 행사 cell    | filled navy                         | white with a navy ring and glyph                 |
| Count                     | white pill, upper right             | dark pill 18 high, lower right                   |
| Red dot                   | 13, upper left beside a count       | 12, always upper right                           |
| Faded interest mark       | 50% (75% named)                     | 45%                                              |
| Pressed building, no mark | navy round 30                       | navy dot 14 with the halo                        |

All anchors are the centre (`standsOnTip` holds for a person alone, until 143). `markBox` no longer counts a dot's room, and `groupPillBox` has no tail, so an asking halo lies round the pill itself. `markTail`, `halo.selected`, `halo.selectedDot`, `halo.selectedTag`, `MapMarkBadge`, `MAP_MARK_ROOM`, `MapCount` and the literal 1.18s of the place marks are gone. The 공부공간 cluster keeps its look (the merge rule removes it) but takes the chosen halo.

The owner on the phone picture (2026-12-01): the stops were better as squares. A stop stays the rounded square inside a white rim, at 14 on trial (it was 13), one named value; chosen, it keeps its square and takes the halo.

## Acceptance

- [x] 파티, 퀘스트, 행사, 식당, 공부공간, shuttle vehicle and stop, and the pill at their sizes, chosen at 40 with the halo, with no tail (`map-tag.unit`, failing before).
- [x] The pill's 행사 cell is white with a navy ring (`map-tag.unit`, failing before).
- [x] The red dot stays at the upper right beside a count at the lower right (`asking-mark.unit`, failing before).
- [x] A pressed building's mark is the navy dot of 14 with the halo (`marker-looks.unit`, failing before).
- [x] Every place mark sits on its centre (`marker-looks.unit`, `marker-looks-answer.unit`, failing before).

## Comments

### Agent usage (2026-12-01)

- Agent time: about 1.5 h, an estimate. One session built 128, 129, 143 and 131 in about 4.5 hours, much of it waiting on tests slowed by the machine's load; this is this ticket's share.
- Tokens, for the four tickets together (one session, no subagents): input 70,936,151, of which 70,390,707 cache reads and 544,834 cache writes and 610 uncached; output 176,585.
