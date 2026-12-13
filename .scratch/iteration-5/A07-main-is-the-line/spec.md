# A07: `main` is the branch that pull requests go to, and CI follows it

Status: needs-triage (ticket 01 is in review)

## Problem Statement

Until 2026-12-05 every pull request went to an iteration branch (`<line>/Main`), and `main` only received it later by a fast-forward. CI was written for that: a working branch was compared with its line's Main, the nightly started CI on the newest `<line>/Main`, and only a run on a `<line>/Main` was kept from being cancelled by a newer push. On 2026-12-05 `main` was fast-forwarded to `5.0/Main`, and its ruleset was given the iteration branches' rules: a pull request with one approval and resolved threads, squash only, the merge queue and the fourteen required checks. From then on pull requests go to `main`.

## Solution

- `.github/ci/changes.sh` compares a working branch, whatever its name, with `origin/main`.
- `.github/workflows/nightly.yml` starts CI at the nightly level on `main`.
- `.github/workflows/ci.yml` does not cancel a run in progress on `main`.
- Production's README names `main` as the branch a Release is tagged on.

| # | Ticket | Status | Blocked by |
| --- | --- | --- | --- |
| 01 | [CI compares a working branch with main, and the nightly runs on main](issues/01-ci-follows-main.md) | in review | None |

## Decisions

- Pushes to a `<line>/Main` keep the full level and are still not cancelled, so the older lines' branches behave as before.
- The Release gate (`.github/release/release.sh`) already accepts a full run on `main`; it is not changed.
- `infra/deploy/README.md` still describes `development` following `2.0/Main`; the Dev Server's branch is another task's.
