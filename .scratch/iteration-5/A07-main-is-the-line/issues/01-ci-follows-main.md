# 01: CI compares a working branch with main, and the nightly runs on main

Parent: [A07 spec](../spec.md)
Status: in review
Blocked by: None

Native files: none. Releases: none; CI and a README only.

## What to build

- `.github/ci/changes.sh`: a working branch's base is `origin/main`, and a branch need not be named `<line>/<name>`. Pushes to `main`, `development` and a `<line>/Main` stay at the full level.
- `.github/ci/test/changes.bats`: the throwaway origin's branch is `main`, merge groups are `gh-readonly-queue/main/pr-N`, and a test shows that a branch cut from a line's Main that is ahead of `main` is still compared with `main`.
- `.github/workflows/nightly.yml`: `gh workflow run ci.yml --ref main`, with no search for the newest `<line>/Main`.
- `.github/workflows/ci.yml`: `cancel-in-progress` is false for `refs/heads/main` too.
- `infra/production/README.md`: a Release is tagged on the newest commit of `main` whose full run passed.

## Acceptance criteria

- [x] `bats .github/ci/test/changes.bats` passes (56 tests); 26 of them failed against the old script once the tests named `main`.
- [x] `actionlint` passes on `ci.yml` and `nightly.yml`, and `shellcheck` on `changes.sh`.
- [ ] After the merge, the scheduled nightly starts a run named "Nightly level on main".

## Comments

### Agent usage (2026-12-05)

One Claude Code session (Fable 5.2), no subagents; it began in the orchestrating session and was finished in a session started from it.

- Agent time: about 0.4 hours, an estimate from the session's message times.
- Tokens: not read from the session's counters; a rough estimate is output 15,000 and input 3,000,000, almost all of it cache reads.
