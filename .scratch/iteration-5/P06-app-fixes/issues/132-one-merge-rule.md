# 132: One merge rule for every mark on the everyday map

Status: in-progress
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an OTA update).

## What was wrong

- Marks merged by three separate paths: things at exactly the same coordinates became a place's group (`place-groups.ts`), study pins merged by overlap on the screen only while the whole campus was in view (`features/study/adapter.ts`, into the study cluster's own round), and events did the same (`event-merges.ts`). Restaurants never merged, and marks of different kinds that overlapped at different coordinates were drawn over each other.
- The owner (2026-11-30), on the map-marks design (`.scratch/iteration-5/notes-ko/handoff/map-marks-system/`, § 6 and "정해진 것"): "좌표가 달라도 합쳐지도록 한번 해보자". A trial he judges on his phone, so it stays one PR that touches the merge logic only.

## What changes

- One function, `markGroups` (`mobile/src/features/map/mark-groups.ts`), decides every group from the placed marks and the resting camera's zoom (Kakao's zoom, at which the world is 256 × 2^zoom points wide, so the screen's scale is in it). Marks whose centres are closer than `OVERLAP_POINTS` (36) merge, at every level of detail: first the same kind, then whatever still overlaps, greedily in the marks' order. Without a zoom only things at the same coordinates merge.
- A group of one kind is that kind's own mark with the count, the restaurant, the study building and the shuttle stop included; the study cluster's own round is no longer reached. A group of several kinds is the pill, with the count of all its things when they are more than its kinds. Both are drawn the same at every level. The star of a Favorite Event and the red dot of a received invitation show through the group.
- A chosen thing stays in its group, and the group is drawn chosen.
- People, the shuttle's vehicles, the flags of made Quests and of room requests are never merged. Numbered marks (answer candidates, the guide's steps) are drawn by their own layers and never reach the rule.
- A press: on a group at one place, or one whose things still overlap at the closest zoom (`MAX_ZOOM`), the one card with tabs; on a group over several places, the camera fits its members, and once it rests the marks that no longer overlap come apart.
- Position of a group: its one place, or the middle of its members, unless that lies further than half a mark (18 points) from every member, where it stands on the member nearest the middle.
- Cost: the groups are counted again only when the camera comes to rest (`onCameraIdle`), and the cards are keyed by the groups, not by the zoom. A count above 9 is drawn as "9+", so each kind has at most nine counted pictures per state.

## Acceptance criteria

- [x] `mark-groups.unit`: three restaurants overlapping become one restaurant mark with 3; an event, a party and a restaurant overlapping at different coordinates become one pill; far apart they stay separate; zooming in separates them; a Favorite Event's group keeps the star; people, vehicles and flags are never merged; a press opens the card with tabs at one place or at the closest zoom, and fits the camera over several places. Fails before.
- [x] `mark-group-looks.unit`: a group of restaurants, of study buildings and of events draws its count at every level; "9+"; a pill's count; a chosen member's group drawn chosen in its place. Fails before.
- [x] The old paths' tests moved to the one rule: `place-groups.unit`, `group-marks.unit` (was `event-merges.unit`), `place-tabs.unit`, `room-request-flag.unit`, `main-selection.unit`, `asking-mark.unit`, `card-context.unit`.
- [ ] Checked on the phone in the preview build.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 3 hours over one session (Opus 5.5), from 2026-11-30 23:31 to 2026-12-01 04:45 KST, less a hold of about two hours while the machine was overloaded. Much of that went on waiting for slow test runs. This is an estimate.
- Tokens: 746 input, 218,322 output. Input cache reads were 62,778,361 and cache writes 979,245. No subagents.
