# 98: A band's busy stretches never share a start

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the main server and the app (JavaScript, over EAS Update).

## What was wrong

The user's phone (preview build, 2026-11-30) logged a React error: "Encountered two children with the same key, `busy-2026-11-30T16:30:00+09:00`". A Plan's time band keyed each busy stretch by its start (`time-band.tsx`, `person-rows.tsx`), and one lane held two stretches from 16:30: two items of one person's day that start together, such as a Class and a Quest's step. React may then drop or double one.

## What changes

- Server: `busyIn` (`gathering/meal-scene.ts`), which builds every band's busy stretches for every answer kind (lanes and the Friends outside the plan), makes items that overlap one stretch, with the later end and the first one's label. Ones that only touch stay apart, so back-to-back Classes keep their labels.
- App: both keys add the stretch's place in the lane (`busy-${index}-${startAt}`), so a duplicate can never drop or double a child.

## Acceptance criteria

- [x] `busy-stretches.unit` (new, red first): two items from 16:30 are one stretch; one inside another is merged; touching ones stay apart.
- [x] `time-band-equal-starts.unit` (new, red first): a lane with two stretches of one start draws both, with no key warning.
- [ ] Checked on the phone after the Release.

## Comments
