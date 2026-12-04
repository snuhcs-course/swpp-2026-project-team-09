# Set C's fresh groups (2026-12-04)

Two more groups of set C, drawn from posts not saved before (no key of `main-server/eval/collection/posts.yaml`, sets A, B and C): **group T**, a fresh held-out test sample, `c-201`–`c-300` with `part: held-out-fresh`; and **group D**, development posts whose text names a participant selection, `c-301`–`c-330` with `part: development`. Each group is SNU Now first, then extra.snu, in the drawn order. The scripts are set C's (`../set-c/`), adapted; run with a pool folder outside the repository as their argument (`FRESH_POOL` for the vitest runners). Node 24; cheerio and Playwright from `worker-server`'s install; `CHROMIUM_PATH` named the cached `chromium_headless_shell-1228`, since the installed Playwright's own browser was not downloaded.

| Step | File                       | What it does                                                                                                   |
| ---- | -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1    | `snu-list.mjs`             | SNU Now's default list from page 1 until at least 250 listed posts are unsaved                                 |
| 2    | `extra-list.mjs`           | extra.snu's default list (every page) and closed list pages 1–30, then further closed pages until 250 unsaved |
| 3    | `draw.mjs`                 | the draw, seed 20261204, both whole orders kept                                                                |
| 4    | `fetch.mjs`                | group T: each order from its start until 50 pages of each Source are saved                                      |
| 5    | `scan.run.ts`              | group D: each order after group T, keeping posts whose parsed description names a selection                    |
| 6    | `build.mjs`                | copies the pages, appends `posts.yaml` and `set-c.yaml`                                                        |
| 7    | `rules.run.ts`             | the rules on `c-201` onward, no labelled places read                                                           |
| 8    | `packets.mjs`              | a plain-text packet per post and `index.tsv`                                                                   |

`snu-list.json`, `extra-list.json`, `draw.json`, `manifest-t.jsonl` (group T's fetches), `scan.jsonl` (every page fetched for group D, with the words found and `kept`) and `manifest-d.jsonl` (group D's kept pages) are what steps 1–5 wrote.

## Fetched (UTC, 2026-12-04)

- Lists: SNU Now 05:53:55–05:55:18; extra.snu 05:55:36–05:59:54.
- Group T: 06:00:21–06:15:03. Group D: 06:15:55–06:27:05.
- One request at a time, two seconds apart.

## Counts

|                                  | SNU Now                          | extra.snu                                                        |
| -------------------------------- | -------------------------------- | ---------------------------------------------------------------- |
| Listed                           | 455 (pages 1–38, 176627–180569)  | 465: default 33 (pages 1–3), closed 432 (pages 1–36)             |
| Already saved                    | 196                              | 209                                                              |
| Unsaved, drawn into the order    | 259                              | 256                                                              |
| Group T: fetched / saved / skipped | 50 / 50 / 0 (positions 0–49)   | 51 / 50 / 1 (positions 0–50)                                     |
| Group D: fetched / kept / skipped  | 136 / 15 / 0 (positions 50–185) | 63 / 15 / 1 (positions 51–113)                                  |

Skipped: `PGM021001561` (group T) and `PGM021001540` (group D) redirect to a course-recruitment page (`/ptfol/cous/staGrp/rcri/view.do`), not a programme. No page redirected to a sign-in and none answered an error. One attempt at `PGM012002405` failed in the browser (`net::ERR_ADDRESS_INVALID`) and stopped the run; the run was started again and saved it.

## Group D's rule

A post is kept when the description the worker's parser reads of its saved page (`readPost` in `main-server/eval/collection/read-post.ts`) contains any of 선발, 선정, 심사, 면접, 면담, 합격, screening, selected, interview (English case-insensitively). Stopped at 15 kept per Source, below the limit of 150 fetched.

## Ids

- Group T, seed 20261204: `c-201`–`c-250` SNU Now, `c-251`–`c-300` extra.snu, `part: held-out-fresh`.
- Group D, same seed and orders: `c-301`–`c-315` SNU Now, `c-316`–`c-330` extra.snu, `part: development`.
