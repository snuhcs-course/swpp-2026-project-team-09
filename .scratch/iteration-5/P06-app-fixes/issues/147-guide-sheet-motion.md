# 147: The guide's sheet comes up with the app's sheet motion, and its high step stops at its content

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- The user on his phone (2026-12-01): "새내기 가이드를 열 때 좀 부드럽게 올라올 수는 없나?" The guide's sheet stood at its height at once, from the map's chip, the 편의기능 tile or the Assistant: the shared sheet (`OpenCard`) places its first height without a run and only runs later level changes.
- The emulator shots of 2026-12-01 (`final-design-shots` 08 and 25): dragged high, a short list or step left half the sheet empty white, since a stepped sheet stands at its caps whatever its content.
- Shot 25: after a drag to high, the grip's screen-reader word still said 중간.

## What changes

- One shared rise (`useRise`, beside `useSlide`): a sheet that mounts open slides up from below over the frames' 280 ms, the same slide as every `BottomSheet`; with less motion it is there at once. The guide's frame uses it; the answer frame can take it later.
- `FrameCardProps.capHigh`: a stepped sheet whose content is shorter than its high step stops there (never below its middle step). The guide's sheet sets it; the answer sheet keeps its three fixed steps.
- The grip's word follows the level the sheet rests at.

## Acceptance criteria

- [ ] `guide-sheet-motion.integration` (new): the list's sheet starts below its place and reaches it; with less motion it starts there; a fling up leaves the grip saying 크게. Fails before.
- [ ] `card-caps-high.unit` (new): `heightsOf` with `capHigh` stops high at the content and keeps low and middle. Fails before.
- [ ] Whole `mobile` lint, prettier and tsc on the tree merged with `origin/5.0/Main`.
- [ ] NEEDS PHONE: the opening looks smooth on the phone.

## Comments
