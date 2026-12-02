# A06: A second Dev Server on AWS, at https://dev.snunow.com

Status: in-progress

## Why

Production (account A) carries the testers during the alpha and changes only by Release. The team wants a server of
its own for new features and for looking into problems, reachable from anywhere and over HTTPS, without touching
Production. The course's server B is reachable over ssh from the university's network only, answers plain HTTP, and
followed a `development` that had stood still since 2026-11-01, 498 commits behind `5.0/Main`.

## What

- An EC2 instance in a team member's AWS account on the Free plan, in Seoul, running the Dev Server's deployment
  unchanged: `bootstrap.sh`, the deploy timer, Docker Compose.
- HTTPS by the proxy itself: a `SITE_ADDRESS` setting turns on Caddy's automatic certificate for that name. Server B
  leaves it out and stays on plain HTTP.
- `dev.snunow.com`, an A record in account A's `snunow.com` zone, added by hand outside Terraform.
- `development` follows the iteration branch by itself: a workflow fast-forwards it on every push to `<N>.0/Main`.
  Server B follows it too, which the team accepted.

## Not in scope

- Deploying a working branch before its merge: a run of the deploy script without the CI gate. Added when needed.
- The dev APK and `mobile/.env.example` pointing at the new address.

## Tickets

- [01: HTTPS by SITE_ADDRESS, development follows the iteration branch, and the AWS Dev Server's runbook](issues/01-https-and-development-workflow.md)
