# The walking evaluation

- `pairs.json` and `walks.json`: the first set, frozen on 2026-11-01. 30 test walks and 13 calibration walks, all by
  one walker with a stopwatch, the test walks between 23:00 and 02:11. Scored by `pnpm walking:score`. These 30 have
  since been used to choose the model, so their score is a development figure: `results/2026-12-03-111ea0dcb.md`.
- `second-set.json`: the test set, drawn on 2026-12-03 by `pnpm walking:draw` and not yet walked.

## The second set

**Claim.** The walking table's time between two Places is within ±2 minutes of what a student walks, for at least
70% of pairs, and closer than the baseline, by MAE. The threshold is the one declared on 2026-11-01, unchanged.

**Why 60 walks by three walkers.** At a true share near 80%, 60 pairs give the share within about ±10 points (95%),
where 30 give ±14; a share of 70% with 60 pairs is then a clear pass or fail. Three walkers, 20 each, so that one
person's pace and route habits do not decide it; each walker gets every kind of pair.

**Hours.** Weekdays in class hours, 09:00–18:00, half of each walker's pairs in the ten minutes around a class change
(hh:45–hh:05), when the paths are crowded. The first set was walked at night on empty paths.

**Kinds of pairs.** Drawn by a seeded draw from all the seed's Places, less the first set's and store rooms, by the
two Places (straight line, and the rise between their heights from SRTM) and, for "around" only, how far the table's
path goes round; never by a walked time or a table time:

| Kind     | Pairs | Rule                                                                                                |
| -------- | ----: | --------------------------------------------------------------------------------------------------- |
| uphill   |     9 | rise ≥ 25 m, 150–900 m apart                                                                        |
| downhill |     9 | rise ≤ −25 m, 150–900 m apart                                                                       |
| around   |     9 | nearly flat, 80–400 m apart, the mapped path ≥ 1.8 × the straight line (where the first set missed) |
| long     |     9 | 700–1,500 m apart                                                                                   |
| short    |    12 | 80–300 m apart, nearly flat                                                                         |
| medium   |    12 | 300–700 m apart                                                                                     |

Each Place is in one pair at most. Each walker's 20 pairs are listed in the order that walks least between them.

**Freeze.** `second-set.json` is committed before the first walk. Walkers see no table time. The walks go to
`second-walks.json` in `walks.json`'s form (`pair`, `walker`, `date`, `started`, `walkedSeconds`, `secondsTakenOff`)
with a `route` note. The table scored is the one at the commit that freezes the set; a later table is scored apart.
