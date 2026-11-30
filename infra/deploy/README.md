# deploy

The Dev Server's deployment and its runbook. The Dev Server is server B of the two the course lends the team. It runs
the three servers, PostgreSQL, Redis and the Demo Data under Docker Compose, behind a Caddy proxy, and keeps itself on
the tip of `development`: nothing pushes to it
([ADR 0003](../../docs/adr/0003-the-dev-server-pulls-its-deployments.md),
[ADR 0004](../../docs/adr/0004-compose-not-kubernetes-on-the-course-servers.md)).

A second server runs the same deployment from `development`: [the AWS Dev Server](#the-aws-dev-server), at
`https://dev.snunow.com`, where the team tries new features and looks into problems while Production stays on its last
Release for the testers. Everything below holds for both, except what that section names.

## The Dev Server

Every team member reaches it as `ssh swpp-b` with their own key, from the university's network only, and has `sudo`
there. The server is an Incus (LXC) container with Ubuntu 24.04, on UTC.

### Its address

`http://swpp26t09.147-46-242-174.sslip.io`, plain HTTP on port 80. The course's ingress routes only this exact host
name to the server and ends requests that last over 120 seconds. The proxy (`infra/proxy/Caddyfile`) answers:

| Path                                   | What answers                                     |
| -------------------------------------- | ------------------------------------------------ |
| `/socket.io/`                          | The socket server, WebSocket upgrades included   |
| `/deploy-status`                       | The last deploy run's `status.json`              |
| `/apk/` (with the slash)               | A listing of the dev APKs, for a phone's browser |
| Anything else, such as `/health/ready` | The main server                                  |

The main server must define no route under `/apk/` or `/deploy-status`, which the proxy answers itself. The admin
site is not deployed: run it on a laptop with `MAIN_SERVER_URL=http://swpp26t09.147-46-242-174.sslip.io` in
`admin/.env`.

### What a deploy run does

`snu-now-deploy.timer` starts `snu-now-deploy.service` two minutes after boot and a minute after each run ends;
systemd never starts it while a run is going. The service runs `infra/deploy/deploy.sh` from the checkout, as root:

1. Fetches `development`. When its tip is the deployed commit, the result is `up-to-date` and the run stops.
2. Reads the tip's check suites and check runs from GitHub's public API, without a token, and keeps the runs at the
   full level: those of pushes to an iteration branch (`<line>/Main`), `development` or `main`. A working branch's run
   and the merge queue's may skip work their changes cannot reach and run only the unit tests ([Running the
   tests](../../README.md#running-the-tests) has the kinds of run), so neither is read. The CI checks `main-server`, `socket-server`, `worker-server` and `flow-tests` must have
   succeeded; `admin`, `mobile` and `deploy-scripts` are not consulted. One success of each among those runs is
   enough. Otherwise a check missing, still running, cancelled (as a newer push cancels it), stale or waiting for an
   action gives `waiting-for-ci`, asked again next run; one failed, timed out, neutral or skipped gives `ci-failed`,
   and the commit is not asked about again.
3. Dumps the databases with `pg_dumpall` into the backups folder and keeps the newest 7. No dump while no database
   runs.
4. Resets the checkout to the tip with `git reset --hard` and `git clean -fdx`.
5. Builds the images with `docker compose build`, with `compose.yaml` and `compose.deploy.yaml`, then starts them with
   `docker compose up --detach --remove-orphans`, which recreates only the services whose image or settings changed
   and removes the container of a service gone from the Compose files. A failed build
   stops nothing: the containers that ran before keep running. A failed `up`, such as a migration that keeps the main
   server from turning healthy, leaves the new containers running as they are.
6. Checks, through the proxy on the server's loopback, that `/health/ready` answers 200 and
   `/socket.io/?EIO=4&transport=polling` an engine.io handshake, each within about two minutes. Nothing is rolled
   back when they do not.
7. Removes dangling images and build cache older than 7 days.
8. Writes `status.json`, which the proxy serves at `/deploy-status`.

A commit whose dump, checkout or build fails (`build-failed`) or whose `up` or check in step 6 fails (`unhealthy`) is
tried again on the next two runs, then `held` until a new commit arrives or a person asks for a run by hand. A run that
finds `CHANGE_ME` in the settings file stops before Docker (`secrets-missing`). Every run logs to the journal.

`snu-now-demo-refresh.timer` starts `snu-now-demo-refresh.service` every day at 19:00 UTC (04:00 in Seoul). It
restarts `demo-seed`, which rewrites the Demo Data's days around today.

### Where things are

| On the server                             | What it is                                                                |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| `/srv/team/snu-now`                       | The checkout, reset to each deployed commit; nothing of value lives in it |
| `/srv/team/snu-now-secrets/snu-now.env`   | The settings file, Compose's `--env-file`; its folder is closed to others |
| `/srv/team/snu-now-backups`               | The dumps, `snu-now-YYYYMMDDTHHMMSSZ.sql.gz` in UTC; closed to others     |
| `/srv/team/snu-now-status/status.json`    | The status file                                                           |
| `/srv/team/snu-now-apk`                   | The dev APKs                                                              |
| `/etc/systemd/system/snu-now-*`           | The five unit files, copied there from `infra/deploy` by the bootstrap    |
| The Docker volume `snu-now_postgres-data` | PostgreSQL's data                                                         |
| `/srv/team/shuttle-log`                   | [The shuttle log](#the-shuttle-log)'s days, while a person has it running |
| `/usr/local/bin/snu-now-shuttle-log.sh`   | Its script, with a sixth unit file in systemd's folder, installed by hand |

The folders belong to the team group: every member reads them, and writes the settings file, the dumps and the APKs,
without `sudo`. Docker and systemd need `sudo`.

| In the repository                    | What it is                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------------ |
| `compose.deploy.yaml`                | The deployment override, laid over the laptop `compose.yaml`                         |
| `infra/proxy/`                       | The proxy's `Caddyfile` and the `Dockerfile` that builds it into the proxy's image   |
| `infra/deploy/deploy.sh`             | One deploy run                                                                       |
| `infra/deploy/bootstrap.sh`          | Readies a server for the deploy timer                                                |
| `infra/deploy/snu-now-*.service`     | The deploy and demo-refresh services, each with a `.timer`, and the redeploy service |
| `infra/deploy/snu-now.env.example`   | The settings file as the bootstrap writes it, with what each value is                |
| `infra/deploy/test/`                 | The two scripts' bats tests                                                          |
| `infra/deploy/snu-now-shuttle-log.*` | [The shuttle log](#the-shuttle-log)'s script and unit, installed by hand             |

### Compose by hand

On the server, always through the settings file and both Compose files. A bare `docker compose` in the checkout
would start the laptop stack over the Dev Server's containers. Paste this function into the shell, or into your
`~/.bashrc`:

```bash
dc() { sudo docker compose --env-file /srv/team/snu-now-secrets/snu-now.env --file /srv/team/snu-now/compose.yaml --file /srv/team/snu-now/compose.deploy.yaml "$@"; }
```

The rest of this file uses it:

```bash
dc ps
dc logs --tail 100 --follow main-server
dc restart socket-server
```

Each service keeps at most 30 MB of logs (10 MB × 3 files).

## First setup

On a fresh server, from a laptop on the university's network, with a checkout of `development`:

```bash
scp infra/deploy/bootstrap.sh swpp-b:
ssh swpp-b
sudo bash bootstrap.sh
rm bootstrap.sh
```

The bootstrap installs `docker.io`, `docker-compose-v2`, `docker-buildx`, `git`, `curl` and `jq` from Ubuntu's archive,
creates the five folders of [Where things are](#where-things-are), clones the repository on `development` into the
checkout and marks it safe for git under root. It writes the settings file with the generated and fixed values and
`CHANGE_ME` for the three a person fills in, copies the five unit files into systemd and runs
`systemctl enable --now` on the two timers. It never overwrites an existing settings file and never deploys.

It takes the team group from `/srv/team`. If it stops saying that `/srv/team` belongs to root, name the team's group
(`id` lists yours; `swpp26-members` on the course servers):

```bash
sudo BOOTSTRAP_TEAM_GROUP=swpp26-members bash bootstrap.sh
```

The bootstrap is safe to run again: a second run reports only that it keeps the settings file, and, while one is
left, that a `CHANGE_ME` waits. Once the checkout exists, run it from there:
`sudo bash /srv/team/snu-now/infra/deploy/bootstrap.sh`.

The timers start at once, so the first deploy run stops at `secrets-missing`. Fill in the settings
([Filling the settings](#filling-the-settings)); the next run, within a minute, deploys by itself. The first build of
the three servers' images takes several minutes. Follow it with `sudo journalctl -u snu-now-deploy --follow`, then open
`/health/ready` and `/deploy-status` at the Dev Server's address from a phone. Until the first deployment nothing
listens on port 80 and the ingress answers 503; the status is then read on the server, in
`/srv/team/snu-now-status/status.json`.

`systemctl list-timers 'snu-now-*'` shows when each timer last fired and fires next.

## Filling the settings

The settings file, `/srv/team/snu-now-secrets/snu-now.env`, holds two kinds of values.
[`snu-now.env.example`](snu-now.env.example) says what each one is and which service takes it, by the names of the
servers' own `.env.example` files.

**Written by the bootstrap, left as they are.** The generated secrets: `POSTGRES_PASSWORD`, `MAIN_DB_PASSWORD`, the
access-token key pair `ACCESS_TOKEN_PRIVATE_KEY` and `ACCESS_TOKEN_PUBLIC_KEY`, and `WORKER_TOKEN`. The fixed values:
`COMPOSE_PROFILES=demo`, `DEPLOY_STATUS_DIR`, `DEPLOY_APK_DIR`, `PUBLIC_URL` (the Dev Server's address), the two
Google client IDs, `ANDROID_CERTIFICATE_FINGERPRINTS` (the debug key's, which signs the dev APK) and
`EXTRA_SNU_COLLECTION=off`.

**Filled in by a person**, `CHANGE_ME` until then:

| Setting                        | Value                                                                      | Where it comes from                   |
| ------------------------------ | -------------------------------------------------------------------------- | ------------------------------------- |
| `KAKAO_REST_API_KEY`           | The REST API key of the team's Kakao app                                   | The Owner of the Kakao app, privately |
| `INITIAL_ADMINISTRATOR_EMAILS` | The four members' addresses they sign in to the admin site with, by commas | The members                           |
| `DEMO_ACCOUNT_EMAILS`          | The four members' SNU addresses, separated by commas                       | The members                           |

`OPENROUTER_API_KEY`, the Assistant's OpenRouter key (`main-server/.env.example` says how to make one), is left empty
rather than `CHANGE_ME`: while it is empty, the Assistant answers that it is unavailable and everything else runs. A
settings file written before the Assistant lacks it: copy its line from
[`snu-now.env.example`](snu-now.env.example) and apply them as in [Changing a setting later](#changing-a-setting-later).

`LLM_KEYS`, the AI's other keys by name, is `{}` and may stay so: the Assistant then uses `OPENROUTER_API_KEY`, the key
named `default`. To add keys, write them as one JSON object in single quotes, such as
`LLM_KEYS='{"anthropic":"sk-ant-..."}'`, with names of lowercase letters, digits and dashes, and apply it as in
[Changing a setting later](#changing-a-setting-later). Use keys of the Dev Server's own, never Production's. A settings
file without the line is read as `{}`.

The file belongs to the team group, so any member edits it without `sudo`, for example with
`nano /srv/team/snu-now-secrets/snu-now.env`. `grep CHANGE_ME /srv/team/snu-now-secrets/snu-now.env` prints nothing
once every value is in.

### Changing a setting later

A deploy run hands the settings to the containers only when it deploys a new commit. To apply a change at once,
`dc up --detach`: Compose recreates the services whose settings changed. Two kinds of change do not take effect that
way:

- The three database passwords are read only when PostgreSQL's data volume is created. Changed later, they lock the
  servers out of their databases.
- `INITIAL_ADMINISTRATOR_EMAILS` is read only while the database holds no Administrator. Afterwards Administrators
  register each other on the admin site, or the data is emptied
  ([Emptying the data](#emptying-the-data-and-starting-again)).

## Reading the status and the journal

From any browser, `http://swpp26t09.147-46-242-174.sslip.io/deploy-status`. Its fields:

| Field               | What it is                                                       |
| ------------------- | ---------------------------------------------------------------- |
| `trackedRef`        | `development`                                                    |
| `checkedAt`         | When the run ran, in UTC                                         |
| `result`            | What the run did, below                                          |
| `candidateCommit`   | The tip of `development` the run looked at                       |
| `attempt`           | 1 to 3, when the run built the candidate or held it              |
| `deployedCommit`    | The last commit built, started and checked healthy               |
| `deployedAt`        | When that commit was deployed                                    |
| `checks`            | The name and conclusion of each required check of the candidate  |
| `recreatedServices` | The services Compose created or recreated in the last deployment |

| `result`          | What it means and what to do                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `up-to-date`      | The tip is deployed. Nothing to do.                                                                                                                                      |
| `deployed`        | This run deployed the tip.                                                                                                                                               |
| `waiting-for-ci`  | A required check of the tip is missing, still running or cancelled, or GitHub refused the request (60 an hour without a token). Wait.                                    |
| `ci-failed`       | A required check failed. Push a fix; after re-running the checks on GitHub, [ask for a run by hand](#redeploying-by-hand).                                               |
| `build-failed`    | The dump, the checkout or the build failed; the old containers keep running. Read the journal.                                                                           |
| `unhealthy`       | The new containers run, but `up` failed or the main server or the socket server did not answer through the proxy; `deployedCommit` stays the one before. Read `dc logs`. |
| `held`            | Three attempts at the tip failed. Push a fix, or ask for a run by hand once the cause is gone.                                                                           |
| `secrets-missing` | The settings file is missing or holds `CHANGE_ME`. [Fill it in](#filling-the-settings).                                                                                  |

A `checkedAt` more than a few minutes old means no run has finished since: a build is going, the timer is stopped or
a fetch failed, which leaves the file as it was. The journal says which.

The status file is also the deploy run's only memory: a run reads the previous one's file to know the deployed commit
and the attempts. Leave it in place.

The journal of the deploy runs:

```bash
sudo journalctl -u snu-now-deploy --since '1 hour ago'
sudo journalctl -u snu-now-deploy --follow
systemctl status snu-now-deploy
```

Each run starts with `run: started by systemd` or `run: asked for by hand (snu-now-redeploy)`, logs one line per
step (`fetch:`, `ci:`, `dump:`, `checkout:`, Compose's own output with `build:` or `start:` when that fails, `smoke:`,
`clean:`) and ends with `status:` and the result. A run that ends in `build-failed`, `unhealthy` or `secrets-missing`
marks the service failed; the timer starts the next one all the same. The demo refresh logs under
`sudo journalctl -u snu-now-demo-refresh`, and the servers' logs are `dc logs <service>`.

## Redeploying by hand

```bash
sudo systemctl start snu-now-redeploy
```

It writes a request file, `/srv/team/snu-now-status/redeploy`, starts a deploy run and returns at once; follow the run
in the journal. The run that finds the file removes it, asks GitHub again about a `held` or `ci-failed` commit and
builds it from attempt 1. While a run is going, the request waits for the next one, a minute after it ends. When the
tip is already deployed the run does nothing (`up-to-date`): to restart the running stack, `dc up --detach` or
`dc restart <service>`.

`sudo systemctl start snu-now-deploy` also starts a run, but it behaves as a timer run: systemd hands it the timer's
details, so the run cannot tell that a person started it, and a `held` or `ci-failed` commit stays as it is.

To apply the demo refresh now: `sudo systemctl start snu-now-demo-refresh`.

## Moving `development` to the iteration branch

The Dev Servers follow `development` and nothing else. The iteration branch, such as `5.0/Main`, is the reviewed one;
`development` only ever receives it, by a fast-forward. The `development` workflow
(`.github/workflows/development.yml`) makes that fast-forward on every push to an iteration branch `<N>.0/Main`, so
within a minute or two of a merge the Dev Servers see the new tip and deploy it once its CI on the iteration branch has
passed. When `development` is not behind the pushed commit, such as after a push to an older iteration's branch, the
run leaves it and says so in a notice.

By hand, from any checkout, the same fast-forward is:

```bash
git fetch origin
git push origin origin/5.0/Main:development
```

Git refuses the push when it is not a fast-forward.

No pull request ever targets `development`. The repository allows only squash merges, so a pull request would put a
new commit on `development` that the iteration branch lacks, and from then on the two branches drift and the
fast-forward fails. `development` also has no protection rule: whatever reaches it deploys.

If the workflow's notice says `development` is not behind a push to the current iteration branch, `development` holds a
commit that the branch lacks: someone pushed to it directly. Bring that change into the iteration branch with a pull
request, then put `development` back on it with `git push --force-with-lease origin origin/5.0/Main:development`. The
Dev Servers follow a forced push as they follow any other.

## Restoring a dump

Every deploy run dumps the databases before it checks out the new commit, so the newest dump holds the data from
before the last deployment. A dump is a `pg_dumpall` of the whole cluster, with the roles and their passwords: restore
it under the settings file it was taken with. When the main server starts on the restored data, it applies the
migrations the dump lacks; if a migration broke the data, restore once `development` carries a corrected one.

```bash
ls -lt /srv/team/snu-now-backups
sudo systemctl stop snu-now-deploy.timer
systemctl is-active snu-now-deploy
```

When no run is going (`inactive` or `failed`), keep what is there now, then restore into an empty volume:

```bash
dc exec -T postgres pg_dumpall --username postgres | gzip > /srv/team/snu-now-backups/manual-$(date -u +%Y%m%dT%H%M%SZ).sql.gz
dc down --volumes
dc up --detach --wait postgres
gunzip --stdout /srv/team/snu-now-backups/snu-now-20261020T031205Z.sql.gz | dc exec -T postgres psql --username postgres --dbname postgres --quiet
dc up --detach
sudo systemctl start snu-now-deploy.timer
```

with the name of the dump to restore in the fourth line. `psql` reports that the `main` role and database already
exist, because PostgreSQL creates them on an empty volume; those errors are expected. A `manual-` dump is not among the
seven the deploy run keeps, so it stays until a person deletes it.

## Emptying the data and starting again

This deletes every User, Quest, Party and collected Global Event, and the Administrators. Take a `manual-` dump first
if anything is worth keeping ([Restoring a dump](#restoring-a-dump)).

```bash
sudo systemctl stop snu-now-deploy.timer
dc down --volumes
dc up --detach --wait
sudo systemctl start snu-now-deploy.timer
```

On the empty database the main server loads the seed, registers the addresses of `INITIAL_ADMINISTRATOR_EMAILS`, and
`demo-seed` writes the Demo Data again. Everyone signs in and completes Onboarding again.

## Adding an APK

The dev APK is a release build of the app pointed at the Dev Server and signed with the shared debug key, which
Google, Kakao and the settings file already know. On a laptop that builds the app for Android (JDK 17 and the Android
SDK: [mobile/README.md](../../mobile/README.md), "Build the app for Android"):

1. In `mobile/.env`, fill in `KAKAO_NATIVE_APP_KEY` and `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, and set the two server
   addresses to the commented lines of `mobile/.env.example`. Leave `INVITE_LINK_HOST` empty: over plain HTTP an
   Invite Link opens the app only through `snunow://`.
2. Build it:

   ```bash
   cd mobile
   pnpm install
   pnpm expo prebuild --platform android
   cd android
   export SENTRY_DISABLE_AUTO_UPLOAD=true
   ./gradlew assembleRelease
   ```

   The export keeps Sentry's Gradle step from uploading a source map: without it a release build fails for want of
   Sentry's token, and `./gradlew` does not read `mobile/.env`. The dev APK has no DSN and reports nothing
   ([mobile/README.md](../../mobile/README.md), "Crash reports").

3. Copy it into the APK folder under today's date:

   ```bash
   scp app/build/outputs/apk/release/app-release.apk swpp-b:/srv/team/snu-now-apk/snu-now-dev-$(date +%F).apk
   ```

On a phone, open `http://swpp26t09.147-46-242-174.sslip.io/apk/` in the browser, tap the newest file and allow the
browser to install apps. The folder keeps every APK until someone deletes it with `rm` on the server.

## Backing up before the course deletes the servers

The checkout is on GitHub and an APK can be built again. What exists only on the server is the data and the settings
file: its generated secrets are made once, and the dumps carry its database passwords. Before the course takes the
servers back, take a last dump on the server:

```bash
dc exec -T postgres pg_dumpall --username postgres | gzip > /srv/team/snu-now-backups/manual-$(date -u +%Y%m%dT%H%M%SZ).sql.gz
```

and copy both to a laptop on the university's network:

```bash
scp swpp-b:/srv/team/snu-now-secrets/snu-now.env .
scp 'swpp-b:/srv/team/snu-now-backups/*.sql.gz' .
```

The settings file holds the private key that signs access tokens, and the dumps hold Users' data: keep them where only
the team can read them, never in the repository, and delete them when they are no longer needed. To carry the Dev
Server to a new server, run the bootstrap there, copy the saved file over the settings file it wrote (`cp` keeps the
file's group and mode), correct `PUBLIC_URL` if the address changed, and restore the dump once the first deployment
has run.

## Changing the deployment

- A change to `compose.deploy.yaml`, `infra/proxy/`, a server's Dockerfile or `deploy.sh` reaches the server through a
  normal deploy run. The Caddyfile is built into the proxy's image, so a change to it recreates the proxy, and a
  Caddyfile that does not validate fails the build while the running proxy stays.
- A change to a unit file reaches systemd only through the bootstrap. Once a deploy run has taken the commit, run
  `sudo bash /srv/team/snu-now/infra/deploy/bootstrap.sh`; it installs the changed units and reloads systemd.
- A new setting: add it to the server's settings file by hand before the commit that needs it reaches `development`,
  since the bootstrap never rewrites an existing file. In the commit, add it to `compose.deploy.yaml`,
  `snu-now.env.example` and the settings the bootstrap writes.
- The tests: `bats --recursive infra/deploy` and `shellcheck` on every `*.sh` and `*.bats` under `infra/deploy`
  (CI's `deploy-scripts` job runs both), and `pnpm test` in `flow-tests`, whose `test/deploy-stack.e2e.test.ts` starts
  the deployment stack and calls it through the proxy.

A deploy run waits only for the five server checks, not for `deploy-scripts`, so a commit that breaks `deploy.sh`
itself deploys like any other. Every later run is then the broken script's and fails, until a fixed commit reaches
`development`, and a script that no longer fetches never takes the fix by itself. To get back quickly, revert the
commit on the iteration branch in a pull request, which [moves `development`](#moving-development-to-the-iteration-branch), and put the checkout on
the new tip by hand, so that the next run is the fixed script's and deploys the tip once its checks pass:

```bash
sudo git -C /srv/team/snu-now fetch origin development
sudo git -C /srv/team/snu-now reset --hard FETCH_HEAD
```

## The shuttle log

A collector writes the shuttle's vehicles to one CSV per day, for `pnpm shuttle:derive` and `pnpm shuttle:score`
([the main server's README](../../main-server/README.md#shuttle-times-from-the-dev-log)). It runs on the Dev Server
only, because a Production table of positions is not worth having for a few days' times. It reads Dev Redis and changes
nothing there, and nothing on Production changes.

Every 5 seconds, on weekdays from 08:00 to 21:00 in Seoul, `snu-now-shuttle-log.sh` reads the key `shuttle:vehicles`
and its remaining lifetime through `docker compose exec -T redis redis-cli`, since Redis publishes no port here. A
lifetime that jumped back towards 60 s is a new set, whose time is `receivedAt`. An empty set has none, so its time is
the read time − (60 s − the remaining lifetime). A missing key is an outage, which logs nothing. It takes each stop's
`loop_order` from `main-server/seed/shuttle-stops.json` in the checkout when it starts, since Redis does not hold it.

In `/srv/team/shuttle-log`, for each day:

- `YYYY-MM-DD.csv`: one row per car per set, even when nothing changed: `received_at` (with `+09:00`), `car_id`,
  `stop_id`, `stop_name`, `loop_order`.
- `YYYY-MM-DD.sets.csv`: one line per set, `received_at,cars`, which tells an empty set from an outage.

### Installing it

Once, from a laptop on the university's network, before the first service hour, with a checkout of the branch that
holds these files. The installed copies live outside the checkout: the Dev Server's checkout follows `development`,
which may not hold them, and each deploy cleans it. The bootstrap does not install them.

```bash
scp infra/deploy/snu-now-shuttle-log.sh infra/deploy/snu-now-shuttle-log.service swpp-b:
ssh swpp-b
jq --version
sudo install --directory --group swpp26-members --mode 2775 /srv/team/shuttle-log
sudo install --mode 0755 snu-now-shuttle-log.sh /usr/local/bin/
sudo install --mode 0644 snu-now-shuttle-log.service /etc/systemd/system/
rm snu-now-shuttle-log.sh snu-now-shuttle-log.service
sudo systemctl daemon-reload
sudo /usr/local/bin/snu-now-shuttle-log.sh --check
sudo systemctl enable --now snu-now-shuttle-log
```

`--check` works at any hour. It reads Dev Redis once, writes that set, or a sample set when the key is missing, to a
scratch folder and prints the files, so that Redis, `jq` and `date` are known to work before the first service hour.

Check it by hand: in service hours, `systemctl status snu-now-shuttle-log` says it is active, and
`tail /srv/team/shuttle-log/$(TZ=KST-9 date +%F).csv` gains rows, with one set about every 15 seconds in the `.sets.csv`.
The service stays active when reads fail, so read `journalctl --unit snu-now-shuttle-log` too.

While it logs, merge nothing into `development`: a deploy restarts the server and the worker, and R9 leaves that time
out.

### Fetching the days

Once the last day is over, from a laptop on the university's network, stop it and fetch the days, then gzip them:

```bash
ssh -t swpp-b sudo systemctl disable --now snu-now-shuttle-log
mkdir -p main-server/eval/shuttle-days
scp 'swpp-b:/srv/team/shuttle-log/*.csv' main-server/eval/shuttle-days/
gzip main-server/eval/shuttle-days/*.csv
```

## The AWS Dev Server

An EC2 instance in a team member's AWS account, kept apart from Production's account A, in Seoul (`ap-northeast-2`).
The account is on AWS's Free plan: its credits pay, nothing is ever charged to the card, and the account closes when
the credits run out or six months after sign-up, whichever comes first, unless its owner moves it to the Paid plan. A
budget in the account emails its owner as the spend grows.

| What           | Value                                                                                  |
| -------------- | -------------------------------------------------------------------------------------- |
| Address        | `https://dev.snunow.com`; plain HTTP redirects to it                                   |
| Instance       | `snunow-dev`, `m7i-flex.large` (2 vCPUs, 8 GiB), Ubuntu 24.04 on UTC, 30 GB gp3        |
| Public IP      | `3.35.201.189`, an Elastic IP, so that it survives a stop and start                    |
| Security group | `snunow-dev`: 22 for ssh, 80 and 443 from anywhere                                     |
| ssh            | `ssh ubuntu@dev.snunow.com`, with a key in `ubuntu`'s `~/.ssh/authorized_keys`; `sudo` |
| Team group     | `snunow-team`, which `ubuntu` belongs to                                               |

It differs from server B in three settings of its settings file:

- `SITE_ADDRESS=dev.snunow.com` makes the proxy fetch that name's certificate from Let's Encrypt, renew it, answer
  HTTPS on 443 and redirect HTTP there (`infra/proxy/Caddyfile`). The certificate lives in the Docker volume
  `snu-now_caddy-data`, so a deploy does not ask for it again. Server B leaves `SITE_ADDRESS` out and answers plain
  HTTP on 80, as before.
- `PUBLIC_URL=https://dev.snunow.com`.
- Its own Kakao, OpenRouter and other keys, filled in by a person as in [Filling the settings](#filling-the-settings).

`dev.snunow.com` is an A record to `3.35.201.189` in the `snunow.com` hosted zone of account A, which holds the domain.
It was added by hand, not by Terraform, so Production's applies leave it alone. Should the Elastic IP change, update it:

```bash
ZONE_ID=$(aws route53 list-hosted-zones-by-name --dns-name snunow.com --query 'HostedZones[0].Id' --output text)
aws route53 change-resource-record-sets --hosted-zone-id "$ZONE_ID" --change-batch '{"Changes": [{"Action": "UPSERT",
  "ResourceRecordSet": {"Name": "dev.snunow.com", "Type": "A", "TTL": 300, "ResourceRecords": [{"Value": "<ip>"}]}}]}'
```

**Its first setup** was [First setup](#first-setup) with a team group of its own, before the settings were filled in:

```bash
sudo groupadd snunow-team
sudo usermod -aG snunow-team ubuntu
sudo install -d -g snunow-team -m 2775 /srv/team
sudo BOOTSTRAP_TEAM_GROUP=snunow-team bash bootstrap.sh
```

then `SITE_ADDRESS` and `PUBLIC_URL` as above, and the `CHANGE_ME`s.

**Adding a team member's ssh key.** Someone already on the server appends the member's public key, the one line of
their `~/.ssh/id_ed25519.pub` or similar, to `/home/ubuntu/.ssh/authorized_keys`. Team members also have an IAM user
each in the account, for the EC2 console: stopping, starting or resizing the instance.

## Server A

Server A (`ssh swpp-a`, `http://swpp26t09.147-46-242-169.sslip.io`) stays empty. Production runs on AWS
([ADR 0006](../../docs/adr/0006-production-runs-on-eks-and-releases-are-pushed.md)).

## Not covered by tests

The bats tests in `test/` cover the deploy run's decisions and the order of its steps with fakes in place of `git`,
`docker` and `curl`, and the bootstrap's settings file, folders and units with fakes in place of `apt-get`, `git` and
`systemctl`. `flow-tests/test/deploy-stack.e2e.test.ts` covers the stack's routing through the proxy. These are checked
by hand on the server instead, in the operations tickets of [P04-05](../../.scratch/iteration-2/P04-05-dev-deploy/):

- The bootstrap on the real server: the packages from Ubuntu's archive, the team folder's group and default ACL, the
  clone and `safe.directory`, and a second run that changes nothing. Ticket 06.
- The systemd units: a first run on `enable --now`, a run a minute after each run, failed ones included, and two
  minutes after boot; `snu-now-redeploy` starting a run that takes its request file; the demo refresh at 19:00 UTC.
  Ticket 06.
- The course's ingress: the host reaching the proxy from a phone, and an APK downloaded whole through it. Tickets 06
  and 07; ticket 07 also checks [Adding an APK](#adding-an-apk) against what was done.
- WebSocket through the ingress. Ticket 08, below.
- [The shuttle log](#the-shuttle-log)'s collector, as that section says. Its rows are checked by the tools' own tests.

### WebSocket through the ingress

The app opens its live connection over WebSocket only (`transports: ['websocket']` in
`mobile/src/live/connection.ts`). Through the proxy alone, a connection stayed open for 6.5 minutes (ticket 02);
through the course's ingress it has not been tried. Ticket 08 records here what a phone off the campus network found:

- Date and network: not tried yet.
- Does the ingress pass WebSocket connections? Not tried yet.
- Does it end them at 120 seconds? Not tried yet.
- Does the app's reconnection cover an ending without a visible gap? Not tried yet.

If the ingress ends the connections, a follow-up ticket shortens socket.io's ping interval below its limit or lets the
app fall back to the polling transport.
