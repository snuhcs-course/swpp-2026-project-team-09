# SNU Now

SNU Now is a social campus map app with a built-in AI assistant for students at Seoul National University's Gwanak
campus. Students see where the Friends sharing their location are, and use parties (파티) to plan meetups with Friends
or meet new people. Cafeteria menus, the shuttle, study spaces, and campus events are on the same map. The assistant, SNU
Now AI, finds parties and events that match what a student is looking for, and plans meals and meetups around timetables
and walking times, drawing each plan on the map. The app's screens are in Korean.

The system is an Android app, three servers (main, socket, and worker) with PostgreSQL and Redis, and an admin site for
Administrators. Production runs on Amazon EKS at `https://api.snunow.com`.

This README describes `main` at the final submission (2026-12-13). The project's
documents are on the [wiki](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki): the
[Requirements and Specifications](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Requirements-and-Specifications),
[Design Documentation](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Design-Documentation),
[Testing Documentation](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Testing-Documentation),
[Release Readiness Report](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Release-Readiness-Report),
[DevOps Documentation](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/DevOps-Documentation),
[AI Assistant Design Choices](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/AI-Assistant-Design-Choices),
and [Beta Testing Plan](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Beta-Testing-Plan). The code uses
the domain terms of [GLOSSARY.md](GLOSSARY.md); a party is a `Quest` in the code.

The teaser video (2 min 27 s) is in
[this Google Drive folder](https://drive.google.com/drive/folders/1gmlefIWvElK5x01b9vGwzi9q4Mm8JvHq), and the poster is
below.

<a href="https://raw.githubusercontent.com/wiki/snuhcs-course/swpp-2026-project-team-09/images/final/poster.png"><img src="https://raw.githubusercontent.com/wiki/snuhcs-course/swpp-2026-project-team-09/images/final/poster.png" width="480" alt="The SNU Now poster"></a>

## Contents

- [How to run the demo](#how-to-run-the-demo)
  - [Quick start: the Production APK](#quick-start-the-production-apk)
  - [Development and execution environment](#development-and-execution-environment)
  - [Running the whole system on your computer](#running-the-whole-system-on-your-computer)
- [What the demo demonstrates](#what-the-demo-demonstrates)
  - [Features implemented](#features-implemented)
  - [Major progress in Iteration 5](#major-progress-in-iteration-5)
- [Demo video](#demo-video)
- [Data sources and attribution](#data-sources-and-attribution)

## How to run the demo

### Quick start: the Production APK

The fastest way to try the app needs no build and no server of your own. It is also how beta testers install it.

1. On an ARM Android phone, install
   [`snunow-app-26.12.13-5.apk`](https://github.com/snuhcs-course/swpp-2026-project-team-09/releases/download/snunow/app/26.12.13-5/snunow-app-26.12.13-5.apk)
   from the
   [snunow/app/26.12.13-5 release](https://github.com/snuhcs-course/swpp-2026-project-team-09/releases/tag/snunow/app/26.12.13-5)
   (app version 1.0.8). It talks to Production and takes the latest Release's JavaScript by itself on its next start;
   when a newer native build is out, it says 업데이트가 필요합니다.
2. Sign in with an SNU Google account. Allow notifications when the app asks, and choose whether to send usage data.
3. Use it on the Gwanak campus: Users outside the campus are shown to nobody.
4. Alone, you can ask SNU Now AI ("배고파", "오늘 볼 만한 거 있어?", "공부할 자리"), star events and watch interests,
   import a timetable screenshot, read the 새내기 가이드, and book a 관정도서관 seat with an SNU account that can log in
   to the library. With a second account you can try Friends, location sharing, a meal planned with a Friend, and
   joining or activating a party.

Production holds no demo data: its events are collected from the university, and its Users are real.

### Development and execution environment

| Part                | Used                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| Development machine | macOS on Apple Silicon                                                                                      |
| Node.js and pnpm    | Node.js 24.14.0 (`.nvmrc`), pnpm 12.6.0                                                                     |
| Containers          | Docker Desktop (Docker 29, Compose 5), `compose.yaml` at the repository root                                |
| Servers             | NestJS 12 on Node.js 24; Prisma 7; Socket.IO 4                                                              |
| Data stores         | PostgreSQL 18 with PostGIS 3, Redis 8                                                                       |
| Assistant           | Vercel AI SDK 7 with Claude Haiku 5.5 through OpenRouter or the Anthropic API                               |
| Admin site          | Next.js 16 with React 19, in a desktop browser                                                              |
| App                 | Expo SDK 57, React Native 0.86, Expo Router, expo-updates; local modules for Kakao Maps SDK and ML Kit      |
| Android build       | JDK 17, Android SDK Platform and Build-Tools 36, Gradle 9.3.1                                               |
| Android devices     | Emulator with Android 16 (API 36), Google Play, `arm64-v8a`; ARM Android phones                             |
| Monitoring          | PostHog (usage data, with the User's consent), Sentry (crashes), AWS CloudWatch                             |
| CI and deployment   | GitHub Actions; Production on Amazon EKS in Seoul, built with Terraform; the app's JavaScript by EAS Update |

### Running the whole system on your computer

#### Requirements

- Node.js 24 (`nvm install` and `nvm use` read `.nvmrc`) and pnpm 12.6.0. If `pnpm -v` prints another version, type
  `npx pnpm@12.6.0` wherever this guide says `pnpm`.
- Docker with Docker Compose 2.24 or later, running, and `openssl`.
- For the app: JDK 17 and Android Studio with Android SDK Platform and Build-Tools 36, and an ARM Android phone or an
  arm64 emulator with Google Play and a Google account signed in. Kakao's map SDK has ARM libraries only.
- The team's Kakao keys (REST API, JavaScript, and native app keys), which the team shares privately.
- An SNU Google account to sign in to the app.
- For SNU Now AI only: an OpenRouter or Anthropic API key. Without one, every other feature runs.
- About 30 GB of free disk space for the Android build and Docker's images.

#### Setup

Clone the repository and generate each server's settings:

```bash
git clone -b main https://github.com/snuhcs-course/swpp-2026-project-team-09.git
cd swpp-2026-project-team-09
nvm install && nvm use

cd main-server
pnpm install
cp .env.example .env
pnpm keys:generate >> .env
echo "WORKER_TOKEN=$(openssl rand -hex 32)" >> .env

cd ../socket-server
pnpm install
cp .env.example .env
grep '^ACCESS_TOKEN_PUBLIC_KEY=' ../main-server/.env >> .env

cd ../worker-server
pnpm install
cp .env.example .env
grep '^WORKER_TOKEN=' ../main-server/.env >> .env

cd ../admin
pnpm install
cp .env.example .env

cd ../mobile
pnpm install
cp .env.example .env
cd ..
```

Then fill in the settings below. Each `.env.example` explains every setting; the optional ones can stay as they are.

- `main-server/.env`: `KAKAO_REST_API_KEY`; `OPENROUTER_API_KEY` for SNU Now AI; your Google address in
  `INITIAL_ADMINISTRATOR_EMAILS`, to sign in to the admin site; and, for the demo data, your SNU address in
  `DEMO_ACCOUNT_EMAILS`. The Administrators are read only when the database holds none, so set the address before the
  first start, or delete the data with `docker compose down -v`.
- `admin/.env`: `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, the main server's `GOOGLE_ADMIN_CLIENT_ID`, and
  `NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY`.
- `mobile/.env`: `KAKAO_NATIVE_APP_KEY`; `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, the main server's `GOOGLE_APP_CLIENT_ID`,
  without which the sign-in stays a mock; and the servers' addresses as the phone reaches them,
  `EXPO_PUBLIC_MAIN_SERVER_URL` and `EXPO_PUBLIC_SOCKET_SERVER_URL` (on the emulator, `http://10.0.2.2:3000` and
  `http://10.0.2.2:3001`). The PostHog and Sentry settings can stay empty: then nothing is sent.

#### Running the servers, with the demo data

```bash
docker compose --profile demo up --build
```

This starts PostgreSQL, Redis, and the three servers, loads the campus's Places, the shuttle's stops and line, and adds
the demo data: 8 demo Users and their friendships, events today and this week, recruiting parties on every Board, an
active party, and this week's menus. Once you finish Onboarding with an address in `DEMO_ACCOUNT_EMAILS`, you get demo
Friends, two Friend Requests, and a party invitation within 5 seconds. Without `--profile demo` the system starts with no
demo data.

- `http://localhost:3000/health/ready` answers 200 once the main server is ready. The socket server is on port 3001.
- To collect the university's events now rather than at the next Collection:
  `docker compose exec worker-server node dist/collect snu_events`.
- `docker compose --profile demo down -v` stops everything and deletes the data.

#### Running the admin site

```bash
cd admin
pnpm dev
```

Open http://localhost:3100 and sign in with Google as an Administrator. The port must stay 3100.

#### Running the app

Start an emulator with Android 16 (API 36), Google Play, and `arm64-v8a`, or connect a phone with USB debugging on, then:

```bash
cd mobile
pnpm android            # the emulator
pnpm android --device   # choose a connected phone
```

The first build takes 15 to 30 minutes. A development build loads its JavaScript from the development server that
`pnpm android` starts, so keep that terminal open. A phone must reach ports 3000 and 3001 of your computer, on the same
network or through an https tunnel; or set both addresses in `mobile/.env` to Production, `https://api.snunow.com`.
[mobile/README.md](mobile/README.md) covers the rest, such as a blank map and Invite Links.

## What the demo demonstrates

### Features implemented

Each feature is a user story of the
[Requirements and Specifications](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Requirements-and-Specifications#52-user-stories),
where its acceptance criteria are.

**Finding people to do things with**

- **Go to a campus event with others (US-01):** events collected from the university four times a day, listed in the
  행사 tab, with the parties going to each; joining one and seeing its members on the map when the party is activated.
- **Recruit people and run a party (US-02):** a party posted on a Board (식사, 진로, 취미, 공연) or among invited
  Friends, with join requests, invitations, steps (일정), the Leader's controls, and an active party (활성 파티) in
  which members see each other until they part.
- **Find or make a party by asking SNU Now AI (US-03):** the assistant finds fitting events and parties, offers a party
  to join before a new one, and makes one only when the User confirms.
- **Hear about new events and parties of interest (US-04):** starred events stay on the map; new events and parties on a
  watched topic are marked on the map and sent as push notifications.

**Meeting up with Friends**

- **Become Friends and share location by choice (US-05):** Friend Requests by ID or a one-time Invite Link, and a Master
  Switch for location sharing, off until the User turns it on.
- **Choose how much each Friend sees (US-06):** a level for each Friend (시간표만, 지금 있는 건물, 정확한 위치) and up
  to five Private Zones in which no position is kept.
- **Import a timetable from a screenshot (US-07):** an SNUTT or 에브리타임 screenshot becomes classes with times and
  places.
- **Use free time between classes with SNU Now AI (US-08):** what fits in a gap between classes, and which Friends are
  free for a meal.
- **Plan a meetup on the map and get there on time (US-09):** a Plan with the place, the time everyone is free, and each
  person's way there, sent as invitations in one step, with a notification when it is time to leave.

**Campus information in one place**

- **Menus, the shuttle, study spaces, and the way to a place (US-10):** the map's 식당, 셔틀버스, and 공부공간 layers and
  walking routes, also answered by SNU Now AI.
- **Book a seat or a group study room at the 관정도서관 (US-11):** through SNU Now AI, after logging in to the library
  in the app; a group study room is booked with Friends once each consents.
- **The 새내기 가이드 (US-12):** a guide for new students to student IDs, lost and found, the health clinic, and other
  everyday matters, with each topic marked on the map.

### Major progress in Iteration 5

Iteration 5, "Release and Beta Testing", ran from 2026-11-21 to 2026-12-04.

- **Released to Production:** Production changes only with a Release, a tag on a reviewed commit of `5.0/Main`
  ([DevOps Documentation, section 4.3](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/DevOps-Documentation#43-production-releases)).
  The APK is on GitHub Releases for the beta, since One Store does not accept an app whose core feature is
  location-based; JavaScript fixes reach installed apps over the air, and the app asks for a new APK when the native
  part changes.
- **Telemetry:** usage data sent to PostHog only for Users who agree on the consent screen, a choice they can change in
  내 정보; crash reports in Sentry, posted to the team's Slack; server metrics in AWS CloudWatch. The metrics and how
  they relate to the user stories are in the
  [Beta Testing Plan](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Beta-Testing-Plan).
- **UAT cycle 2 (2026-11-23):** all five stories passed, 56 of 56 steps run were accepted, with a mean satisfaction of
  4.20 of 5. Both failures of cycle 1 passed on re-run.
- **Alpha testing (2026-11-30):** four testers completed all 20 scenario runs, with a mean SUS of 67.5 and no severity 1
  issue. The Friend ID field's doubled letters, received and sent Friend Requests, and the 만나기 button were fixed
  before the beta
  ([Testing Documentation, section 6](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Testing-Documentation#6-alpha--beta-testing)).
- **SNU Now AI:** several requests in one message, each answered in its own step; study plans, which rank places to
  study and book a 관정도서관 seat or a group study room; meal plans by walking time, price, and cuisine; and an hour
  said without 오전 or 오후 read as its nearest upcoming time.
- **The 새내기 가이드** replaces the 새내기 튜토리얼: information only, with facts and links from official pages, found
  from the map's 편의기능 tiles.
- **Parties and Friends:** 파티 만들기 as a preview of its post, a party that each member marks done for themselves, as a whole rather than step by step, watched interests
  matched against a fixed list of 22 topics, and Friend Requests shown in the friend panel.
- **The admin site:** the AI's classification, same-event merging, and extra collection switched on its Settings page,
  without a Release.

The beta test ran from 2026-12-07 to 2026-12-11 with 16 testers. Its results are in the
[Testing Documentation, section 6](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Testing-Documentation#6-alpha--beta-testing),
and the release decision is in the
[Release Readiness Report](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Release-Readiness-Report).

## Demo video

The Iteration 5 demo is three sets of videos in
[this Google Drive folder](https://drive.google.com/drive/folders/1p2scDbODimdms7PVqRtX1_25s-P3nvya): a main video, "a
student's day", which follows one student from a timetable screenshot in the morning to an active party in the evening;
a video of what changed in Iteration 5; and short videos by feature. All were recorded on two Android phones against
Production with the Release `snunow/all/26.12.04-4`.

The raw screen recordings the videos were cut from are in
[the `raw` folder](https://drive.google.com/drive/folders/1BZxetSOKePKFs0b4ME2_BllSqiBXaWdy), unedited, takes that were
shot again included. "A" and "B" are the two phones:

| Recording | What it shows                                                 |
| --------- | ------------------------------------------------------------- |
| A-01      | The tab tour, and the five tabs                               |
| A-02      | A timetable screenshot read into classes                      |
| A-03      | Interest topics chosen, and matching events marked on the map |
| A-04      | A Friend Request sent by Friend ID                            |
| A-05      | A meal planned with a Friend, and its invitation sent         |
| A-06      | A meal plan changed by words: a cancelled class, a price      |
| A-07      | Places to study, and a 관정도서관 seat booked                 |
| A-08      | Two requests in one message, answered as two steps            |
| A-10      | A party recruited from an event                               |
| A-11      | A party joined from an event, and a 한마디 left in its room   |
| A-12      | A party found by asking SNU Now AI, and joined                |
| A-13      | 오늘 and 내 정보                                              |
| A-16      | An activation notice, and joining the active party            |
| B-01      | Consent asked again after the policies changed                |
| B-02      | A Friend Request accepted                                     |
| B-03      | An invitation arriving as a push notification, and accepted   |
| B-05      | A party activated                                             |

The earlier demos: Iteration 4 in
[this Google Drive folder](https://drive.google.com/drive/folders/1wo-oUcbG4fUZ31gISO1c6KoxfBKiGgty), Iteration 3 as
[Team09 iteration3 demo](https://www.youtube.com/watch?v=PB54HriEl-8) on YouTube, and Iterations 1 and 2 in
[this Google Drive folder](https://drive.google.com/drive/folders/1LnGPIOsQbjt4Or9v-cogjmvhMoUhx7y6).

## Data sources and attribution

The map data in `main-server/seed/` and on the app's maps, the map itself, and the font come from these sources:

| Source                                                  | Used for                                                                     | Terms                                           |
| ------------------------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------- |
| © OpenStreetMap contributors, through Overpass          | The Campus Boundary, the shuttle's line, two Places, outlines, walking times | [ODbL](https://www.openstreetmap.org/copyright) |
| 국토지리정보원, 연속수치지형도 건물 (2026), from VWorld | Building outlines and the Places the campus map lacks                        | 공공누리 제1유형 (source must be shown)         |
| NASA SRTM 30 m, through OpenTopoData                    | Elevations for walking times                                                 | Public domain                                   |
| Kakao                                                   | The map in the app and the admin site, and walking routes                    | Kakao's terms and operating policy              |
| Pretendard                                              | The app's font                                                               | SIL Open Font License 1.1                       |

The app shows "© OpenStreetMap · 국토지리정보원" on every map, with a screen (지도 데이터 출처) that names its sources
and their licences. The university's pages that the servers collect from (events, menus, the shuttle, and the 관정도서관)
are listed in the
[Design Documentation](https://github.com/snuhcs-course/swpp-2026-project-team-09/wiki/Design-Documentation).
