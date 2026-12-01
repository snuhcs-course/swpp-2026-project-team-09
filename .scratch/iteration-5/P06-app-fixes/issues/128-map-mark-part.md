# 128: One mark part and its tokens for everything drawn on the map

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: none (nothing draws the part yet).

## What was wrong

The app owner on 2026-11-30: "현재 너무 크기도 제각각이고, 모양(꼬리 유무)도 제각각이야. 강조 효과도 제각각이야". The map draws 18 diameters (13 to 54), five tails, eight ways of showing a chosen mark and four dim strengths, each kind with its own component and numbers. He approved one shared design (the map-marks page of 2026-11-30).

## What changes

The first of four steps (128 to 131): the tokens and one part, with no screen change.

- `mapMark` in `tokens.ts`: the four sizes 14 (dot), 24 (small), 32 (normal), 40 (chosen), each across its white ring of 2; glyphs 12, 16, 20 and Bold numbers 11, 13, 15; one chosen halo, 6 wide in the kind's ink at 26%, outside the ring; one dim of 45%; the pale candidate's rim of 1.5; the shuttle square's rounding (28%); the badges (red dot 12, glyph badge 16, count 18 high) at fixed corners; map chips 24 high, Bold 12.
- `MapMark` (`design-system/map-mark.tsx`): a round, a face round or a rounded square at a size and a state (resting, chosen, dimmed, candidate), filled in its ink, outlined (행사), or a face with its presence rim, solid or dashed. A chosen mark grows one step to 40 (a dot stays 14) and takes the halo. `markSide` and `drawnSize` give the drawn size without drawing, for the label maths.
- `MarkBadges` (`design-system/map-mark-badges.tsx`): the red dot or a glyph badge (+, ✓, ?) at the upper right, the count as a dark pill (ink ground, white number) at the lower right, the same for places and people.

| What               | Was                                       | Now (the part; screens move in 129 to 131) |
| ------------------ | ----------------------------------------- | ------------------------------------------ |
| Sizes              | 13, 14, 16, 17, 18, 20, 22, …, 46, 48, 54 | 14, 24, 32, 40                             |
| Chosen             | 1.18×, double rings, 16/18/25% navy halos | 40 and a halo 6 wide in its own ink at 26% |
| Dimmed             | 45%, 50%, 55%, 75%                        | 45%                                        |
| Red dot            | 13, moved to the upper left by a count    | 12, always upper right                     |
| Count              | white pill at the upper right             | dark pill 18 high at the lower right       |
| Person glyph badge | 14                                        | 16                                         |

## Acceptance

- [x] Every number of the design is pinned (`map-mark.unit`, failing before: the part did not exist).
- [x] Nothing on screen changes: nothing imports the part yet.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 0.75 h, an estimate. One session built 128, 129, 143 and 131 in about 4.5 hours, much of it waiting on tests slowed by the machine's load; this is this ticket's share.
- Tokens, for the four tickets together (one session, no subagents): input 70,936,151, of which 70,390,707 cache reads and 544,834 cache writes and 610 uncached; output 176,585.
