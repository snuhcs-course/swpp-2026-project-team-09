# 152: A chosen mark at the standard size

Status: ready-for-human
Blocked by: 131 (built on it: its symbol box is the chosen mark's side).

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was wrong

The owner on his phone, looking at #929's meal answer (2026-12-01): the chosen mark of 40 is too large. A chosen mark is told by its fill, its halo and its label, not by a larger round.

## What changes

One token: `mapMark.size.chosen` is the standard 32, its glyph 16 and its number Bold 13. The halo stays 6 wide. Every call site reads the token, so the everyday map's chosen mark, a chosen person, an answer's chosen place and the guide's scene follow by themselves. Three sizes are left: 14 (a dot), 24 (a pale candidate, a mark far away) and 32 (standard and chosen). A far mark that is chosen still grows to 32.

| What                                    | Was (#912, #923, #929)  | Now                     |
| --------------------------------------- | ----------------------- | ----------------------- |
| Chosen mark, chosen person, chosen pill | 40, glyph 20, number 15 | 32, glyph 16, number 13 |
| Answer's symbol box                     | 40                      | 32                      |
| A label's distance from its point       | 22                      | 18                      |
| Camera's least room above and below     | 26                      | 22                      |
| Room under a pick's two lines           | 68                      | 64                      |
| Picture anchor, label at the right      | 12 + 20 from the edge   | 12 + 16                 |

The tests that read these sizes are swept and moved, and five that #929 left red in CI (`answer-labels`, `answer-rooms`, `answer-padding`, `marker-images-answer`, `map-answer-look`) are moved to the box of 32 here.

## Acceptance

- [x] The token is 32, 16 and 13 (`map-mark.unit`, failing before).
- [x] Chosen marks, persons, pills and an answer's chosen place are 32 with the halo (`map-mark.unit`, `map-person.unit`, `map-tag.unit`, `marker-looks.unit`, `map-answer-marks.unit`).
- [x] Label placement, the camera's room and the picture anchors follow the box of 32.

## Comments
