# 11: The main server's integration tests run at the nightly level, not on a Main's push or a Release

Parent: [A01 spec](../spec.md)
Status: ready-for-human
Blocked by: None

Native files: none. Releases: none; only CI and its documents change.

## What happens now

The user, 2026-11-30: "main integration test를 원래 진행을 했었나? 이것도 오래 걸린다 싶으면 nightly로 빼버려".

At the full level (a push to a Main, `main` or `development`, and a tag's push) the `main-server` job runs `pnpm test`, its unit and integration projects, the latter on PostgreSQL and Redis containers. In run 46356523904 (a push to `5.0/Main`), that step took 543 s and the job 9 min 54 s. It was the last check to finish, and a Release waits for the full level of its commit.

A working branch's push and the merge queue already run its unit tests only (`pnpm test:unit`). In the merge queue's run 46356314495, the job took 2 min 2 s.

The other jobs' `pnpm test` in the same Main run:

| Job             | What `pnpm test` runs                               | Step  |
| --------------- | --------------------------------------------------- | ----- |
| `main-server`   | unit and integration (containers)                   | 543 s |
| `flow-tests`    | end-to-end flows across the three servers in Docker | 149 s |
| `admin`         | unit and integration                                | 29 s  |
| `socket-server` | unit and integration (a Redis container)            | 12 s  |
| `worker-server` | unit and integration                                | 8 s   |

Only `main-server`'s is slow, so only it moves.

## What changes

- `.github/ci/changes.sh`: at the full level `main-server` gets `tests=unit`, with a line that says its integration tests run at the nightly level only. Every other job is as before. The required check's name, `main-server`, is unchanged.
- The nightly level, started by `nightly.yml` or by hand (`gh workflow run ci.yml --ref <branch>`), already runs `pnpm test` in `main-server`. That is where the integration tests now run, and no merge or Release waits for them.
- The README's CI section, `infra/production/README.md`'s Release lines and `nightly.yml`'s header say so. ADR 0007 says nothing about which run takes which level, so it is unchanged.

## Acceptance criteria

- [x] `changes.bats`: at the full level `main-server` gets `tests=unit` with its line, every other job `tests=all`; at the nightly level `main-server` gets `tests=all`. 55/55 pass; shellcheck is clean.
- [ ] The next push to `5.0/Main` runs `main-server` with `pnpm test:unit` only.
- [ ] The next nightly-level run runs `main-server`'s `pnpm test`.

## Comments
