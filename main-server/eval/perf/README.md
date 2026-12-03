# Server performance measurements

Scripts that measure the server-side performance requirements without people or phones, and what they gave on a
local stack on 2026-12-03.

**Every figure below is local.** It was measured on one Mac running both the servers (Docker) and the load. It is
not a result against a requirement. Production (`api.snunow.com`) and the Dev Server were not measured. Production
was left off on purpose, and the Dev Server could not be reached from the network the run came from (see
[Dev Server](#dev-server)). The verdicts say how the local stack did, so that a production run knows what to look at.

## Side metrics

| Requirement                                                      | Threshold                | Workload                                                 | Environment | p50     | p95            | Verdict (local)                     |
| ---------------------------------------------------------------- | ------------------------ | -------------------------------------------------------- | ----------- | ------- | -------------- | ----------------------------------- |
| Main server response time (Beta plan T8)                         | p95 ≤ 1 s                | 64 virtual users, mix below, 120 s                       | Local, calm | 22 ms   | 86 ms          | Met                                 |
| Main server response time, 3× the beta                           | p95 ≤ 1 s (same as T8)   | 192 virtual users, mix below, 120 s                      | Local, calm | 12 ms   | 45 ms          | Met                                 |
| Main server response time, under host contention                 | p95 ≤ 1 s (same as T8)   | 64 and 192 virtual users, 300 s                          | Local, busy | 29–844  | 2.3–4.5 s      | Missed (host-bound, see below)      |
| 5xx share under load (Beta plan T6)                              | 5xx ≤ 1%                 | Every load run below                                     | Local       | —       | —              | Met: no 5xx in any run              |
| Errors under load (timeouts, 4xx)                                | None                     | Every load run below                                     | Local       | —       | —              | 0–0.1%, all 10 s timeouts           |
| Throughput where p95 crosses 1 s                                 | None                     | Steps of 1 to 384 virtual users                          | Local, calm | —       | —              | Between 145 and 190 requests/s      |
| Location reaches Friends (NFR-01.2)                              | Each update within 2 s   | 1 pair, an upload every 2 s, 210 uploads                 | Local       | 19 ms   | 55 ms          | Met: 100% within 2 s, max 120 ms    |
| Location reaches Friends, beta size                              | Each update within 2 s   | 32 pairs, an upload every 5 s each, 320 uploads          | Local       | 12 ms   | 21 ms          | Met: 100% within 2 s, max 49 ms     |
| Location reaches Friends, a User with many Friends               | Each update within 2 s   | 1 sender to 100 Friends, every 5 s, 4,000 deliveries     | Local       | 53 ms   | 107 ms         | Met: 100% within 2 s, max 159 ms    |
| Location reaches Friends, while the main server is under 3× load | Each update within 2 s   | 32 pairs during a 192-virtual-user load run, 800 uploads | Local, busy | 42 ms   | 2.48 s         | Missed: 92.8% within 2 s, max 5.1 s |
| Socket connect time                                              | None                     | 100 connections, each with its token checked             | Local       | 4.5 ms  | 10 ms          | No threshold                        |
| Database time per request                                        | None                     | 64 virtual users, 120 s, `pg_stat_statements`            | Local       | 0.6 ms  | —              | No threshold                        |
| Main server pod cold start                                       | None                     | The 2026-12-03 rollout, read from the pods' status       | Production  | 14–32 s | —              | No threshold                        |
| Latest location kept at most 10 minutes (NFR-04.1)               | ≤ 10 minutes, no history | Every position key after the load runs                   | Local       | —       | max 599,833 ms | Met: one key per User               |

"Calm" and "busy" are the Mac's load average during the run: about 5 to 22 when calm, 25 to 55 when busy, on 8
cores. Other work (an Android emulator, other agent sessions) ran on the same Mac throughout, which is the main
limit of these figures.

## Environment

| Item           | Local stack                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------- |
| Code           | Servers built from commit `eab1962b6` (`5.0/Main`), the commit Production also runs             |
| Machine        | Apple M1, 8 cores, 16 GB; Docker Desktop 29.8.1 with 8 CPUs and 7.7 GB                          |
| Containers     | One of each, from `compose.yaml`: main server, socket server, PostgreSQL 18, Redis 8; no limits |
| Database       | 18 MB: the seed (230 Places) and the demo data (8 Users, 6 published events, 8 Quests, 1 Party) |
| Load generator | The scripts here, on the same Mac, over `localhost`                                             |
| Date           | 2026-12-03, 18:52 to 19:45 KST                                                                  |

Production for comparison, read without changing anything: 2 main server pods (memory 256 MiB requested, 512 MiB
limit, no CPU request or limit), 2 socket server pods, Redis in a pod, two t4g.small nodes (2 vCPUs, 2 GB each), and
PostgreSQL 18 on one db.t4g.micro (20 GB gp3, single zone). The local stack has one main server, not two, but four
times the cores of one node.

## Requirements with a number

Every non-functional requirement with a number in the Wiki's Requirements and Specifications (section 6), and the
Beta Testing Plan's server targets.

| Requirement                                                                   | How it can be measured                                                             |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| NFR-01.1 Location updated about every 5 s with the app open, 30 s when locked | Needs a phone: the interval is the app's                                           |
| NFR-01.2 A friend's exact location reaches their map within 2 s               | Measured by `delivery.ts`, server path only                                        |
| NFR-02.1 The map appears within 3 s of opening the app                        | Needs a phone                                                                      |
| NFR-02.2 SNU Now AI spends at most 30 s on each message                       | Measured elsewhere: it calls the model, which costs money (`eval/`)                |
| NFR-03.1 Shuttle every 15 s, menus twice a day, events every 6 hours          | A new script without people, from stored collection times; not written (see below) |
| NFR-03.2 70% of walking estimates within 2 minutes                            | Needs people walking; measured in Iteration 3                                      |
| NFR-04.1 Latest location only, at most 10 minutes                             | Checked here on Redis; also a pass/fail test, not a figure                         |
| NFR-06.3 A party never exceeds its capacity                                   | A pass/fail test, not a figure                                                     |
| Beta T6 5xx at most 1% of requests                                            | Measured by `load.ts` under load; in the beta, from CloudWatch                     |
| Beta T8 Daily p95 of the main server at most 1 s                              | Measured by `load.ts`; in the beta, from CloudWatch                                |
| Beta 4.1 AI answer time p95 at most 8 s; Beta 1 answer time p95 at most 20 s  | Measured elsewhere, as NFR-02.2                                                    |

Figures added without a declared threshold, and why each is worth a row:

- **Per-route p50, p95, and p99 at the beta size and at 3×.** T8 is one number for the whole server. A route that
  alone is slow shows only per route.
- **Errors under load.** A fast answer that fails is not fast. Timeouts are counted apart from 5xx.
- **Throughput where p95 crosses 1 s.** It says how much room there is above the beta's size, and so whether the
  tester limit of the Beta plan needs to move.
- **Delivery for one pair, for many pairs, for one User with many Friends, and under load.** Each loads a different
  part: a pair the plain path, many pairs the socket servers' rooms, a fan-out the per-viewer loop, and load the main
  server's queue.
- **Socket connect time.** Every reconnect (NFR-06.1) pays it before the next update arrives.
- **Database time per request.** It tells whether a slow route waits on PostgreSQL or on the main server's own work.
- **Pod cold start.** It is how long a Release or a crashed pod leaves one main server carrying all requests.
- **Collection run durations.** Not measured: the worker server logs no start or end of a collection, and the
  database keeps only each source's last success or failure (`collection_statuses`). Measuring it needs a log line
  with the duration in the worker server; NFR-03.1's periods need each run's time kept, not only the last.

## A. Response time

`load.ts` runs a number of virtual users, each a `perf-` User signed in with its own access token. Each goes round
these steps, with a think time drawn evenly from 2 to 5 s after each step:

1. Opening the map: `GET /users/me`, `/places`, `/global-events`, `/positions`, `/quests`, `/friends`, and
   `/notifications`, sent together as the app does.
2. Uploading a position inside the Campus Boundary: `POST /positions`.
3. Reading the timetable: `GET /timetable/classes`.
4. Reading the party list: `GET /parties`.
5. Starring the first published event: `PUT /global-events/:id/favorite`.
6. Unstarring it: `DELETE /global-events/:id/favorite`.

Model-calling routes (the Assistant, the timetable reading, Judgement) are left out. Virtual users start evenly
over the ramp-up, and only requests that end after the ramp-up are counted. A request is timed from just before it is
sent to the end of its body; a status of 400 or more, or no answer within 10 s, is an error. A virtual user uses the
app without pause, so 64 of them load the server more than 64 testers would.

The beta's size is 64: four in-class testers and up to 60 out-of-class testers (Beta Testing Plan, section 2).

### Per route, calm host (120 s after a 20 s ramp-up)

| Route                                | 64: count | errors |    p50 |    p95 |     p99 | 192: count | errors |    p50 |    p95 |     p99 |
| ------------------------------------ | --------: | -----: | -----: | -----: | ------: | ---------: | -----: | -----: | -----: | ------: |
| `DELETE /global-events/:id/favorite` |       365 |     0% |     10 |     39 |      74 |       1093 |     0% |      5 |     30 |     114 |
| `GET /friends`                       |       358 |     0% |     37 |    126 |     284 |       1077 |     0% |     18 |     60 |     204 |
| `GET /global-events`                 |       358 |     0% |     31 |     97 |     245 |       1077 |     0% |     15 |     50 |     142 |
| `GET /notifications`                 |       358 |     0% |     24 |     79 |     166 |       1077 |     0% |     12 |     38 |     128 |
| `GET /parties`                       |       360 |     0% |     14 |     42 |     120 |       1100 |     0% |      6 |     35 |     143 |
| `GET /places`                        |       358 |     0% |     33 |     90 |     166 |       1077 |     0% |     14 |     40 |      99 |
| `GET /positions`                     |       358 |     0% |     33 |    103 |     203 |       1077 |     0% |     17 |     51 |     145 |
| `GET /quests`                        |       358 |     0% |     43 |    158 |     407 |       1077 |     0% |     21 |     81 |     246 |
| `GET /timetable/classes`             |       366 |     0% |     10 |     36 |     135 |       1103 |     0% |      4 |     28 |      99 |
| `GET /users/me`                      |       358 |     0% |     19 |     64 |     123 |       1077 |     0% |      9 |     33 |      89 |
| `POST /positions`                    |       363 |     0% |     15 |     75 |     194 |       1082 |     0% |      7 |     40 |     115 |
| `PUT /global-events/:id/favorite`    |       367 |     0% |     11 |     38 |     159 |       1101 |     0% |      5 |     32 |      97 |
| **All**                              |  **4327** | **0%** | **22** | **86** | **176** |  **13018** | **0%** | **12** | **45** | **128** |

Times in milliseconds. The 64-user run sent 36 requests/s, the 192-user run 109.

### Every run

| Virtual users | Ramp, measured | Requests/s | Errors              | p50 (ms) | p95 (ms) | p99 (ms) | Slowest p95               | Load average |
| ------------: | -------------- | ---------: | ------------------- | -------: | -------: | -------: | ------------------------- | ------------ |
|             1 | 20 s, 120 s    |        0.5 | 0                   |       59 |      132 |      179 | `GET /friends` 179        | 27 → 55      |
|            16 | 20 s, 120 s    |        8.9 | 0                   |       22 |       59 |       81 | `GET /quests` 79          | 55 → 39      |
|            32 | 20 s, 120 s    |       18.3 | 0                   |       17 |       51 |      102 | `GET /quests` 69          | 39 → 17      |
|            64 | 60 s, 300 s    |       26.0 | 9 timeouts (0.1%)   |      845 |     4505 |     7234 | `GET /quests` 8724        | about 35     |
|            64 | 20 s, 120 s    |       36.1 | 0                   |       22 |       86 |      176 | `GET /quests` 158         | 17 → 23      |
|            64 | 20 s, 120 s    |       35.3 | 0                   |       21 |      521 |     1696 | (`pg_stat_statements` on) | 28 → 37      |
|            96 | 20 s, 120 s    |       54.1 | 0                   |       20 |       60 |      106 | `GET /quests` 94          | 23 → 18      |
|           128 | 20 s, 120 s    |       72.3 | 0                   |       16 |       46 |       71 | `GET /quests` 67          | 18 → 13      |
|           192 | 60 s, 300 s    |      101.1 | 14 timeouts (0.05%) |       29 |     2264 |     5396 | `GET /quests` 6030        | about 25     |
|           192 | 30 s, 120 s    |      108.5 | 0                   |       12 |       45 |      128 | `GET /quests` 81          | 11 → 5       |
|           192 | 30 s, 150 s    |       99.7 | 0                   |       44 |     1753 |     3390 | (with the delivery test)  | 15 → 17      |
|           256 | 30 s, 120 s    |      144.5 | 0                   |       13 |       62 |      793 | `GET /quests` 96          | 5 → 7        |
|           384 | 30 s, 120 s    |      190.1 | 0                   |       17 |     2627 |     4373 | `GET /quests` 5763        | 7 → 30       |

The steps stopped at 384 users, the first whose p95 passed 1 s. Every error was a request with no answer within 10 s,
and every one was `GET /quests`; no run had a 4xx or a 5xx.

## B. Location delivery

`delivery.ts` uses Friends at 'exact' both ways with the Master Switch on. The receiving User connects to the socket
server as the app does (Socket.IO over WebSocket, the access token in `auth`), and the sending User uploads a position
with `POST /positions`. A sample is one position reaching one Friend, timed from just before the upload is sent to
the `position` event on that Friend's socket. Both ends run in one process on one machine, so they share a clock.
**This is the server path between two clients on one network, not phone to phone:** it leaves out the phone's
location fix, its upload over a mobile network, and the map drawing the Avatar.

| Run                              | Samples | Lost | p50 (ms) | p95 (ms) | Max (ms) | Within 2 s | Upload p95 (ms) | Connect p95 (ms) |
| -------------------------------- | ------: | ---: | -------: | -------: | -------: | ---------: | --------------: | ---------------: |
| 1 pair, every 2 s                |     210 |    0 |       19 |       55 |      120 |       100% |              51 |               61 |
| 32 pairs, every 5 s              |     320 |    0 |       12 |       21 |       49 |       100% |              21 |               16 |
| 1 sender, 100 Friends, every 5 s |    4000 |    0 |       53 |      107 |      159 |       100% |              66 |               10 |
| 32 pairs during 192 users' load  |     800 |    0 |       42 |     2478 |     5145 |      92.8% |            2478 |               37 |

Under load, delivery is as slow as the upload's own answer: the main server sends the position to the socket server
only after it has stored it, so a queue at the main server delays the Friends' maps too.

## Database time

`pg_stat_statements` during the 64-user run (120 s, 4,233 requests): 32,143 statements took 2.5 s in all, about
0.6 ms of database time per request. The heaviest:

| Statement                                        | Calls | Mean (ms) | Max (ms) | Total (ms) |
| ------------------------------------------------ | ----: | --------: | -------: | ---------: |
| All Places, for `GET /places`                    |   417 |      3.74 |     69.6 |      1,558 |
| The session, for every signed-in request         | 4,837 |      0.04 |      8.6 |        174 |
| Starring an event                                |   372 |      0.31 |      9.7 |        116 |
| The User's onboarding, for every request         | 4,837 |      0.02 |      0.9 |        100 |
| Friendships, for `GET /friends` and `/positions` | 1,262 |      0.06 |      0.9 |         73 |

The database is not what makes a route slow under load; the main server's own work is.

## Things that looked wrong

- **`GET /quests` is the slowest route in every run**, and the only one that timed out. Under the busy runs its p95 was
  6 to 9 s while the others stayed under 5 s.
- **`GET /places` reads the whole Places table on every request** (3.7 ms mean, 70 ms max, two thirds of all database
  time). Places change only with the seed.
- **The main server's CPU is the limit.** Its container used about 1.2 to 1.7 cores at 64 users on the busy host, and
  the database 0.6 ms per request. Production's main server pods have no CPU request, on 2-vCPU burstable nodes
  shared with the other pods.
- **Location delivery depends on the main server's queue.** NFR-01.2 holds while the main server answers quickly and
  misses when it does not (92.8% within 2 s under 192 users).
- **The local figures swing with the host.** The same 192 users gave p95 45 ms on a calm host and 1.75 to 2.3 s on a
  busy one. A figure for a requirement needs a load generator on another machine.

## Running it

Node 24 in `main-server`, with its dependencies installed. The perf- Users are made where the main server runs, with
its own `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, and `ACCESS_TOKEN_PRIVATE_KEY`, so the key never leaves it.

### On the local stack

```bash
docker compose -p perf up -d --build postgres redis main-server socket-server
docker exec perf-main-server-1 node dist/demo-seed
docker exec -i perf-main-server-1 node --input-type=module-typescript - create 192 < main-server/eval/perf/accounts.ts > users.json
```

```bash
node main-server/eval/perf/load.ts --base http://localhost:3000 --users users.json --vus 64 --ramp 20 --duration 120 --out load-64.json
```

```bash
node main-server/eval/perf/delivery.ts --base http://localhost:3000 --socket http://localhost:3001 --users users.json --pairs 32 --every 5 --count 10
```

```bash
docker exec -i perf-main-server-1 node --input-type=module-typescript - remove < main-server/eval/perf/accounts.ts
```

For the fan-out, `create 101 star` makes perf-1 Friends with every other perf- User, and `delivery.ts --fanout 100`
sends from perf-1. `load.ts` prints a line every 10 s; Ctrl-C stops it and still writes the result. For database time,
start PostgreSQL with `-c shared_preload_libraries=pg_stat_statements` (a Compose override of its `command`), run
`CREATE EXTENSION pg_stat_statements` in `main`, and read `pg_stat_statements` after a run.

### Dev Server

The Dev Server's API answers from outside the university's network, but each request first passes two redirects of
the university's gateway, and `ssh swpp-b`, which making perf- Users needs, is refused from outside it. A run there
is the local one with `docker exec` on `swpp-b` and `--base http://swpp26t09.147-46-242-174.sslip.io`
(the socket server is on the same host, under `/socket.io/`), from a machine on the university's network.

### Production

Not run. A run needs the team's yes, and these conditions, which the account script was built to meet:

1. **The perf- Users create nothing other Users can see.** They are Friends only with each other; a position goes only
   to Friends; a starred event is read only by its own User; `usageConsent` is false, so the main server sends them to
   PostHog for nothing; their Friend IDs start with `PF` and are found only by typing one.
2. **The clean-up is proven on a local database first.** On the local stack, `remove` was run after 192, 512, 101, and
   192 perf- Users. Each time it deleted the Users, their sessions, friendships, and starred events, and their
   positions in Redis, with 0 perf- Users left and the other Users' count the same before and after (8 and 8).
3. **After the clean-up, perf- rows are counted as 0 and the real User count is compared.** `remove` prints both;
   `count` prints them on their own, before and after.

The steps, from a machine with `kubectl` for the cluster:

1. Note the real Users' count: `kubectl -n snunow exec -i deploy/main-server -- node --input-type=module-typescript - count < main-server/eval/perf/accounts.ts`.
2. Make the Users the same way with `create 192`, into a file kept outside the repository (it holds tokens).
3. Run `load.ts` at 64 users, then 192, against `https://api.snunow.com`, watching its 10-second lines and
   `kubectl -n snunow get pods` (restarts). Stop at once on a rising error rate or a pod restart. Never more than 192.
4. Run `delivery.ts` with `--base https://api.snunow.com --socket https://api.snunow.com`.
5. Run `remove`, check `perfUsersLeft` is 0 and `otherBefore` equals `otherAfter`, and delete the token file.
6. Record with the results: the commit, the pods and nodes, the database size, and where the load ran from.
