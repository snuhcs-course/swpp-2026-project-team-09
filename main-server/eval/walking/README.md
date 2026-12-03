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

## The comparison with Kakao and the stopwatch

`pnpm walking:compare` reports the 30 stopwatch walks for three estimates: our table, the straight-line baseline and
Kakao's walking route, the one the app already asks (`dapi.kakao.com/v2/routing/walk`, through
`WalkingRouteService`). It gives the error as a distribution (within ±1, ±2, ±3 and ±5 minutes and within 10, 20 and
30%), the share shown more than a minute shorter than walked (the User arrives late), 95% bootstrap intervals over the
30, by kind of pair, and a cumulative chart as SVG. It then compares the table with Kakao on a seeded sample of pairs
that nobody walked, by time, by path length, and by time at a common speed, so that a difference in pace is not read
as a difference in route.

`WALKING_COMPARE_CALL=all` with `KAKAO_REST_API_KEY` set asks Kakao for the 30 walks and the sample, one call a
second, and saves `kakao/<date>.json`; without it, nothing is called and the saved file is read. The team's Kakao app
has a quota of 1,000 routes a day shared with the Users, so keep a run to the size of the sample. Kakao's operating
policy does not allow keeping routes, so the file holds only each answer's status, total time and total distance,
not the path.

`WALKING_COMPARE_ROUTE_MODE=SHORTEST` asks Kakao's SHORTEST route mode instead of its default, BROAD_FIRST, by adding
`route_mode` to the product's own request on its way out (the product sends none, so it gets BROAD_FIRST); those
answers go to `kakao/<date>-shortest.json`. `pnpm walking:agreement` then reads both files, calls nothing, and reports
where our paths agree with Kakao's in each mode, the walker's and Kakao's paces, the 30 walks against both, and the
pairs whose paths still differ.

What the figures cannot say: the 30 walks are one walker's, at night on empty paths, 30 pairs, and the table was
revised while looking at them (`results/2026-12-03-111ea0dcb.md`). Kakao is not a ground truth: on the sample it is
compared with the table, not with a walk.
