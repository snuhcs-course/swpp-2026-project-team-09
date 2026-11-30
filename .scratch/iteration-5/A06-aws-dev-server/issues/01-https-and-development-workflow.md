# 01: HTTPS by SITE_ADDRESS, development follows the iteration branch, and the AWS Dev Server's runbook

Parent: [A06 spec](../spec.md)
Status: in-progress
Blocked by: None

Native files: none. Releases: none; the Dev Servers deploy it from `development`.

## What to build

- `infra/proxy/Caddyfile`: the routes in a snippet, served at `{$SITE_ADDRESS::80}` and at `http://127.0.0.1`, which the
  deploy run's checks call.
- `compose.deploy.yaml`: the proxy takes `SITE_ADDRESS` (`:80` when unset), publishes 443 beside 80, and keeps
  `/data` in a `caddy-data` volume, so the certificate survives a recreated container.
- `.github/workflows/development.yml`: on a push to `<N>.0/Main`, fast-forward `development` to it, and only forward.
- The deploy README: the AWS Dev Server's section, and the move of `development` now made by the workflow. The root
  README drops "The Dev Server is behind".

## Acceptance criteria

- [x] `caddy adapt` with `SITE_ADDRESS` unset gives one server on :80 with the routes for any host; with
  `dev.snunow.com` it gives that name on :443 and `127.0.0.1` on :80.
- [x] `docker compose config` of the deployed stack shows the proxy on 80 and 443 with `SITE_ADDRESS: :80`.
- [x] On the AWS Dev Server, `https://dev.snunow.com/health/ready` answers 200 with a valid certificate,
  `http://dev.snunow.com` redirects to it, and the deploy run's checks pass. Checked 2026-11-30 with this branch's
  two files over `d973f105`: Let's Encrypt `YE2` until 2027-02-28, 308 from HTTP, socket.io's handshake over HTTPS,
  and `http://127.0.0.1/health/ready` 200 on the server.
- [ ] Server B deploys the change and still answers on plain HTTP.
- [ ] A push to `5.0/Main` after the merge moves `development` to it.

## Comments
