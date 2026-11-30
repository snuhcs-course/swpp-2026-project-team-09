# 102: The app's integration tests follow the steps without numbers and the bar button that grows with the font

Status: ready-for-human

Native files: none. Migrations: none. Releases: none; only the app's tests change.

## What was wrong

The app's integration tests run at the nightly level only. The nightly run on `5.0/Main` (run 46293300348, at `fca2f511e`) failed four files, and they still fail on `809269363`:

- `answer-steps-study-lunch`, `answer-steps-new-conversation` and `answer-steps-withdrawn` press and find a step by its number, "1번 …". P03 ticket 26 (PR 741) took the numbers off the steps ("numbers mean candidates alone"): a step's button is named by its kind and time, "공부 07:00–10:00", and the tests it updated find it by `step-word-<n>`. These three were left out.
- `answer-dock-and-head` expects the bar button's `height` to be the input's. P06 ticket 59 (PR 781) made it a `minHeight`, so a larger font grows the button instead of cutting its words.

## What changes

- The three step files find a step by `step-word-<n>`, as PR 741's tests do.
- `answer-dock-and-head` expects `minHeight: AI_INPUT.height`.

No product code changes. Both behaviours are the ones the PRs intended.

## Acceptance criteria

- [ ] The four files pass in `mobile-tests` at the nightly level.

## Comments
