# 23: Beta: the 행사 and 파티 sheets, the Friend panel, the Assistant opened, and set-up steps

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (rows 13 to 16)
Status: needs-triage
Priority: must (rows 13 to 15), good (row 16)
Blocked by: 18 to ship

Native files: none. Releases: an over-the-air update.

## What happens now

- `screen_viewed` is sent by `RouteBreadcrumb` (`mobile/src/telemetry/route-breadcrumb.tsx`) at each change of
  expo-router's segments. A sheet is not a route: `screens/events/event-detail-sheet.tsx`,
  `screens/events/recruiting-sheet.tsx`, `screens/party/join-sheet.tsx` and `screens/party/post-sheet.tsx` send
  nothing.
- The Friend panel (`screens/main/friend-panel.tsx`), the Assistant's input (`screens/main/ai-input.tsx`) and its
  sheet (`screens/main/chat-sheet.tsx`) send nothing.
- Set-up after consent is the onboarding screen (`screens/onboarding/`), then the first run's question
  (`screens/main/first-run/`, `features/first-run/`) and the tab tour (`features/tab-tour/`); none sends anything.

## What to build

- **`noteSheet(word)`** in the layer, which sends `screen_viewed` with a scrubbed route made of the tab's route and the
  sheet's word (`/events/event-sheet`, `/events/recruiting-sheet`, `/party/join-sheet`, `/party/post-sheet`), called
  when each sheet opens. The crash reports' breadcrumb is left as it is.
- **`friend_panel_opened`** when the panel opens.
- **`assistant_opened`** with `how` `input_focused` or `sheet_raised`, at most once per opening.
- **`onboarding_step`** with `step` (a closed list read from the code: the onboarding form, interests, the first run's
  question, the tab tour) and `skipped`, when a step is left.
- Registry and README.

## Must not break

- `screen_viewed` of routes, and the 5 tabs' existing routes.
- The sheets', panel's and input's behaviour.

## Acceptance criteria

- [ ] Each of the four sheets sends its `screen_viewed` once per opening. (Integration tests.)
- [ ] The Friend panel and the Assistant send their events once per opening, with `how`. (Integration.)
- [ ] Finishing or skipping each set-up step sends `onboarding_step` with its word. (Integration.)
- [ ] Nothing is sent before the consent's answer, or with usage data off. (Integration.)
- [ ] The fingerprint is unchanged.

## Comments
