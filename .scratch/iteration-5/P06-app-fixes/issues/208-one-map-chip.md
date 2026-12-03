# 208: The small chips over the map are one part, in one size

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-208-one-map-chip`, from `5.0/P06-201-post-sheet-everywhere`; a preview
branch, no PR yet)
Blocked by: 201 (built on it).

Native files: none. Releases: an app OTA update only. No main server change.

## What happens now

The owner on 2026-12-03, looking at the one-line 활성 파티 pill: "활성파티 칩 크기는 좀 줄여줄래? 이어서랑 비슷하게
해줘", then "저런 류의 칩은 그냥 크기를 통일시켜서 공용화 해도 좋아. 새내기 가이드도 이참에 같이?" The chips at the
map's bottom left each drew their own frame, with their own height, padding, words and marks.

## What changes

`MapChip` (`design-system/map-chip.tsx`) is the one part. Its measures are the "이어서" chip's: 34 high, 12 in on the
left and 10 on the right, fully round, words 13 SemiBold on 18, marks (icon, dot, ›, ✕) 14, a gap of 6. Each chip
gives only what differs: its colours (`MapChipLook`: a colour ground with its shadow, or the glass panel; a line or
none; words; pressed), a leading icon or live dot, a trailing ›, and for the guide a second button after a thin line.
The layout's places for the chips at the left (`PAST_CHATS`, `TUTORIAL_START`, `INTERESTS_HINT`, `MADE_LINE`) take
their height from it.

| Chip | Was | Now |
| --- | --- | --- |
| 이어서 · {question} › | 34; 12/10; 13 SemiBold; › 14; gap 4; white, navy line, navy words; red dot of an unseen reply | On `MapChip`, the standard: the same, with the gap 6 of the part; the red dot stays |
| 활성 파티 · 응답 대기 / N명 공유 중 | 34 after P06-201's first fix, its own copy of the measures; dot 6 with a 2 ring | On `MapChip`: navy fill, white words, the live dot 6 with its ring, the key shadow |
| 새내기 가이드 › ✕ | 44; a rose round of 32 with the compass 16; words 14 Bold; ✕ 16 in a 36 cell | On `MapChip`: 34, glass with the guide's rose line, the compass 14 in the rose ink, words 13 SemiBold in ink, › and ✕ 14 in faint ink; the ✕ is still its own button after the line |
| 관심을 맡기면 맞는 행사를 알려 드려요 (first run) | 34; 10/12; bell 14; glass, light blue line | On `MapChip`: the same colours, the part's padding 12/10 |
| A made Quest's line ({title} · …) | 34; 10/12; flag 14; glass, 파티 soft line and ink | On `MapChip`: the same colours, the part's padding 12/10 |

The owner, from the phone, then asked for less space between the stacked chips. The gap is one shared value,
`MAP_CHIP_STACK_GAP`, which the layout uses for every pair:

| Pair | Was | Now |
| --- | --- | --- |
| Two chips at the left (이어서, 가이드, the interests line, a made Quest's line) | 8 (`space[2]`) | 4 |
| The 활성 파티 chip and the chip above it | 15: 8 over the 48-high row, whose 34-high chip is centred in it | 4, counted from the chip's own top |

The touch areas used to reach 7 above and below each chip (to the 48 minimum), so with a gap of 4 they would cross
into the neighbouring chip. Above and below they now reach only 2, the middle of the gap, so each press in the stack
goes to the nearest chip. At the sides they still reach 7. Each chip's touch area is 38 high, but the stack has no
dead space between its chips.

Left as they are, and why:

- "편의기능에서 다시 켤 수 있어요" after the guide's ✕: a hint line (`NoticeLine`), translucent and one line by the hint
  rule, not a chip.
- "친구 7 ›" and "퀘스트 13" at the map's top: the panels' 48-high openers, a different control with counts.
- The map's place and Quest labels (pills with a mark and a count): marks on the map, drawn by the map's mark parts.
- The answer card's chips (conditions, kinds, follow-ups, dock chips): inside the card, with their own grid rule.
- 내 파티's strip ("활성화 알림", "다른 활성 파티"): on the 파티 tab, not over the map.

The held guide PRs (#967, #970, #972) touch none of these files (`tutorial-pill.tsx`, `layout.ts`, `map-bottom.tsx`).
Rebased, they need nothing for the chip; a test of theirs that measures the guide pill at 44, or finds its rose round,
must read `MAP_CHIP.height` and the compass instead.

## Tests

- `map-chip-measure.unit.test.tsx`: the part's measures; every chip place at the left has its height; 활성 파티, 이어서,
  the interests line, the made Quest's line and 새내기 가이드 each draw the part's frame and words; every pair in the
  stack is 4 apart, the 활성 파티 chip included; the touch areas above and below reach only to the gap's middle.
- `main-layout.unit.test.ts`: the stacked places at 4 apart.

## Comments

### Agent usage (2026-12-03)

- Agent time: about 30 minutes, this session alone. It is an estimate.
- Tokens: the session's own totals are not readable from here.
