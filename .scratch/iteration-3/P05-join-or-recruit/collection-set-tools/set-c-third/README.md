# Set C's third held-out sample (2026-12-04)

`c-331`–`c-400`, `part: held-out-3`: 70 posts drawn from posts not saved before (no key of `main-server/eval/collection/posts.yaml`, sets A, B and C with `c-201`–`c-330`), 35 SNU Now (`c-331`–`c-365`) then 35 extra.snu (`c-366`–`c-400`), each in the drawn order. The scripts are set-c-fresh's (`../set-c-fresh/`), adapted; run with a pool folder outside the repository as their argument. Node 24; cheerio and Playwright from `worker-server`'s install; `CHROMIUM_PATH` named the cached `chromium_headless_shell-1228`.

| Step | File             | What it does                                                                                    |
| ---- | ---------------- | ----------------------------------------------------------------------------------------------- |
| 1    | `snu-list.mjs`   | set-c-fresh's SNU Now list, plus SNU Now's default list pages 1–3 again                        |
| 2    | `extra-list.mjs` | set-c-fresh's extra.snu lists, plus extra.snu's default list page 1 again                      |
| 3    | `draw.mjs`       | the draw, seed 20261205, both whole orders kept                                                 |
| 4    | `fetch.mjs`      | each order from its start until 35 pages of each Source are saved                               |
| 5    | `build.mjs`      | copies the pages, appends `posts.yaml` and `set-c.yaml`                                         |
| 6    | `rules.run.ts`, `packets.mjs` | the worker's parser on `c-331` onward (no labels, no model), then a plain-text packet per post |

`snu-list.json`, `extra-list.json`, `draw.json` and `manifest.jsonl` (every fetch) are what steps 1–4 wrote.

## Fetched (UTC, 2026-12-04)

- Lists re-listed: SNU Now 10:02:52–10:02:58; extra.snu 10:03:05–10:03:10. The rest of the lists is set-c-fresh's (05:53:55–05:59:54).
- Posts: SNU Now 10:03:16–10:04:37; extra.snu 10:04:51–10:11:38.
- One request at a time, two seconds apart.

## Counts

|                                 | SNU Now                                   | extra.snu                                                     |
| ------------------------------- | ----------------------------------------- | ------------------------------------------------------------- |
| Listed                          | 455 (re-listing pages 1–3 added none)     | 467: set-c-fresh's 465 and 2 new on the default list page 1   |
| Already saved                   | 261                                       | 274                                                           |
| Unsaved, drawn into the order   | 194                                       | 193                                                           |
| Fetched / saved / skipped       | 35 / 35 / 0 (positions 0–34)              | 35 / 35 / 0 (positions 0–34)                                  |

One of the 2 new programmes was drawn: `PGM012002469` (`c-373`).

Skipped: none. No page redirected to a sign-in or to another page, and none answered an error.

## Draw

Seed 20261205, as set-c-fresh's `draw.mjs`: each Source's unsaved keys sorted, shuffled by Fisher–Yates over mulberry32, SNU Now first, then extra.snu from the same stream.
