# The tools that built set C

One-off scripts, run on 2026-12-03 in this order with a pool folder outside the repository as their argument. The set and its record are in `main-server/eval/collection/` (README, Set C). Node 24; cheerio and Playwright come from `worker-server`'s install. `CHROMIUM_PATH` may name a Chromium the installed Playwright can drive.

| Step | File                  | What it does                                                                     |
| ---- | --------------------- | -------------------------------------------------------------------------------- |
| 1    | `snu-list.mjs`        | SNU Now's default list down to `bbsidx` 178454                                   |
| 2    | `extra-list.mjs`      | extra.snu's default list and closed list pages 1–30, in the browser              |
| 3    | `draw.mjs`            | the draw, seed 20261203                                                          |
| 4    | `fetch.mjs`           | the drawn pages, two seconds apart; sign-ins skipped and counted                 |
| 5    | `build.mjs`           | copies the pages, appends `posts.yaml`, writes `set-c.yaml`                      |
| 6    | `rules.run.ts`        | the rules alone (`npx vitest run --config <this folder>/rules.vitest.config.ts`) |
| 7    | `reasons.py`          | why the rules leave each session unpublished                                     |
| 8    | `packets.mjs`         | a plain-text packet per post for the labelling agents                           |
| 9    | `label-brief.md`      | the brief each labelling agent followed; `check-batch.ts` checks a batch         |
| 10   | `agreement.mjs`       | joins the batches into `c.first.yaml`, `c.second.yaml`; agreement; differences   |
| 11   | `third-reading.yaml`  | the third agent's settled items, with `needsHuman` and `reason`                 |
| 12   | `gold.mjs`            | `c.gold.yaml`                                                                    |

`snu-list.json`, `extra-list.json`, `draw.json` and `manifest.jsonl` are what steps 1–4 wrote: `draw.mjs` over the two lists gives the same draw again.
