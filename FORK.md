# mcclown fork: themes and develop

`develop` is `main` plus every theme branch below, merged in order, plus the develop-only files. It is the single
build for our own instance: each push to `develop` builds `ghcr.io/mcclown/wrapperr:develop`
(`.github/workflows/docker-image-develop.yml`).

Rules:
- Every change lives on the theme branch that owns the code. A fix goes there first, then is merged into
  `develop` (and into any theme stacked on it). Nothing is fixed in `develop` alone.
- Theme PRs are on `mcclown/wrapperr` only, never on `aunefyren/wrapperr`. Each targets `main`, or the theme
  it is stacked on.
- No rebasing a theme once its PR is open; merge `main` (or its parent theme) into it instead.
- Upstream sync: fast-forward `main` to `upstream/main`, then merge `main` into each theme (bottom of a stack
  first) and into `develop`.
- Reviews: before a theme's PR opens, run the `code-review` skill at `high` on it and apply the findings on the
  theme branch (re-run at `medium` after later fix rounds). Internet-facing themes also get `security-review`.
  Everything Wrapperr serves (admin included) is exposed through a Cloudflare tunnel: no new unauthenticated
  endpoints, no stored IPs, the real client IP only from trusted proxies, and admin limited to `admin_networks`.
  See theme S.
- `scripts/fork/rebuild-develop.sh` rebuilds `main` + the merge order below and diffs it with `develop`.
  Run it before deploying; any difference outside the develop-only files is drift.
- When two themes conflict, merge into develop with `git -c rerere.enabled=true merge --no-ff <branch>`, so the
  resolution is recorded and the drift check replays it. The rerere cache is local to this clone.

## Themes

| # | Theme | Branch | PR | Stacked on | Status | Upstream-able | Last review |
|---|---|---|---|---|---|---|---|
| A1 | Seerr request statistics | `seerr-requests` | #1 | main | open | yes |; 2026-12-02: only first requests count (per title, per season for shows, over Seerr's whole history, shared 5-minute cache), code review medium (5 important and 1 nit fixed, 1 nit kept: titles keyed by TMDB ID on purpose) |
| A2 | Seerr trendsetters and followers | `seerr-trendsetter` | #2 | `seerr-requests` | in develop, PR open | yes | 2026-11-11: season credit, posters, requests split into personal and server-wide; code and security review (1 medium fixed) |
| S | Hardening for exposure through a Cloudflare tunnel | `fork/hardening` | #3 | main | in develop, PR open | yes | 2026-11-06: code-review high (10 fixed), medium (2 fixed), security-review (0 at bar; 2 lower fixed), medium (2 of 3 fixed); 2026-11-07: no-session fix (anonymous share links), medium (1 fixed), medium (clean) |
| C | Viewing analysis (per-account layer, Go) | `fork/viewing-analysis` | #4 | S | in develop, PR open | yes | 2026-11-06: code-review high (3 medium + 6 low; medium and 4 low fixed, rest documented), security-review (0 at bar), medium (1 fixed) |
| D | Plex metadata (episode counts, added dates, backdrops) | `fork/plex-metadata` | #5 | C | in develop, PR open | yes | 2026-11-07: code-review high (9: 8 fixed, 1 by design), security-review (0 at bar; 2 lower fixed), medium (1 fixed), medium (1 low fixed) |
| E | Voyage data (contract + API) | `fork/voyage-data` | #6 | D | in develop, PR open | maybe | 2026-11-07: code-review high (10: 8 fixed, 2 answered), security-review (0 at bar; 2 lower fixed), medium (1 fixed, 1 partly, 1 matches build.py) |
| F | Voyage page | `fork/voyage-page` | #7 | E | in develop, PR open | maybe | 2026-11-07: code-review high (10: 9 fixed, 1 partly), security-review (0 at bar; 1 lower fixed), medium (1 fixed) |
| G | Voyage entry and handoff to the classic page | `fork/voyage-entry` | #8 | F | in develop, PR open | maybe | 2026-11-07: code-review high (9: 4 fixed, 5 answered), security-review (0 at bar), medium (0) |
| H | Static voyage export | `fork/voyage-export` | #9 | G | in develop, PR open | maybe | 2026-11-07: code-review high (10: 9 fixed, 1 moot), medium (3 fixed); no security-review (CLI, no new route) |
| I | Voyage share links (one link carries the voyage too) | `fork/voyage-share` | #10 | G | in develop, PR open | maybe | 2026-11-08: code-review high (10: 8 fixed, 2 answered), security-review (0 at bar; 1 suggestion, moot), medium x3 (1, 1, 2 low: all fixed) |
| V1 | Server-wide most popular movies and shows | `fork/view-popular` | #11 | main | in develop, PR open | yes | 2026-11-11: code and security review (1 medium privacy fix to the existing year lists, 1 low: both fixed) |
| V2 | Compared with last year: movies and TV, last year's cache | `fork/view-compare` | #12 | main | in develop, PR open | yes | 2026-11-14: code review high with security (6 fixed here, 1 skipped by design), medium re-review (1 low left: cache race shared with the main cache) |
| V3 | Compared with last year: requests | `fork/view-compare-requests` | #13 | A2 + V2 | in develop, PR open | with A | 2026-11-14: code review high with security (3 fixed), medium re-review (1 low fixed) |
| V4 | The sign-in and statistics pages as a treasure map (setting `get_log_map`, off by default) | `fork/view-log-map` | #14 | develop (uses the voyage's fonts) | in develop (PR into develop, so merged) | separately, if ever | 2026-11-15: security review (clean), code review high (3 low fixed), medium (2 fixed), medium (clean); sign-in page: medium (3 fixed) |
| J | Voyage achievements: midnight watch, longest sitting, narwhal, rarity counts, the shot cap, the admin voyage page (`/admin/voyage`, `config/voyage_rules.json`) | `fork/voyage-achievements` | #15 | H + I | in develop, PR open | maybe || 2026-12-01: code review high with security over J, K and L together (10: 8 fixed, 1 nit fixed, 1 nit left: request days count whole days from the server's midnight rather than the account's zone); medium re-review of the fixes (9: 5 important and 3 nits fixed, 1 nit moot) |
| K | Voyage achievements from Plex metadata: old salt, rare pearl, albatross | `fork/voyage-achievements-meta` | #16 | J | in develop, PR open | maybe || 2026-12-01: code review high with security over J, K and L together (10: 8 fixed, 1 nit fixed, 1 nit left: request days count whole days from the server's midnight rather than the account's zone); medium re-review of the fixes (9: 5 important and 3 nits fixed, 1 nit moot) |
| L | Voyage request sightings from Seerr: treasure hunt, shared the spoils, flagship, supply boats, sealed crate, cargo hold | `fork/voyage-requests` | #17 | K + A2 | in develop, PR open | maybe || 2026-12-01: code review high with security over J, K and L together (10: 8 fixed, 1 nit fixed, 1 nit left: request days count whole days from the server's midnight rather than the account's zone); medium re-review of the fixes (9: 5 important and 3 nits fixed, 1 nit moot) |
| M | Top lists say their order in the title ("Your top movies by plays"), clicked to switch, with a faint dot for each order; replaces the sort button above the list | `fork/view-list-order` | #18 | main | in develop, PR open | yes | 2026-12-02: code review high (1 important fixed: the title words got their own `wrapperr_order_*` settings, so labels customised as button text don't land in titles; 4 nits: 3 fixed, 1 moot), medium re-review (1 nit fixed; customised old labels are not carried over, by design; 2 pre-existing admin-page nits left: unescaped input values, undeclared globals) |
| N | Request lists' orders in their titles too; your requests open with your followers on the left, the chart and top request beside them | `fork/view-requests-layout` | #19 | A2 + M | in develop, PR open | with A | 2026-12-02: code review high (1 important fixed: the title words got their own `wrapperr_order_*` settings, so labels customised as button text don't land in titles; 4 nits: 3 fixed, 1 moot), medium re-review (1 nit fixed; customised old labels are not carried over, by design; 2 pre-existing admin-page nits left: unescaped input values, undeclared globals) |
| O | Visit stats: per Plex account, first and last visit, days, log and voyage opens, reaching the voyage's end, share links made and opened by others (`config/visits.json`, counts and times only; log opens read back once from `wrapperr.log`); the admin's visits page (`/admin/visits`, `POST /api/get/visits`) and the voyage page's `POST /api/set/voyage-end` (Plex sign-in only) | `fork/visit-stats` | #20 | develop (voyage, stats route, admin pages) | in develop | maybe | 2026-12-04: code review high with security (9: 3 important fixed (an unreadable visits.json no longer written over; the owner opening their own link's voyage told apart; share-only accounts explained on the page), 1 pre-existing left (disable_admin_page also blocks the Plex-auth routes), 5 nits: 3 fixed, 2 left and noted: share opens are deduplicated per owner, the log read-back pairs lines by time); medium re-review (8: 1 important fixed (share opens counted in the background, never waiting on Plex), 1 important fixed (an unresolved sign-in is not counted), 1 important partly (saved before a settings restart; no shutdown hook exists, so up to 3 s can be lost on a stop), 3 nits fixed (Basic-auth admins, ignored users, test timer), 2 nits left (Plex Auth turned on without a restart skips the read-back; per-owner share dedup)) |
| P | Subscription figures: for each account, roughly what the streaming subscriptions covering what it watched would have cost (each calendar month, the cheapest set of subscription services streaming every title played that month, at today's cheapest ad-free prices). TMDB IDs from the Plex metadata's GUIDs; where titles stream from Seerr's watch providers (flatrate only, add-on channels under their service), looked up in the background a few a second and kept 30 days in `config/watch_providers.json`; prices in `config/subscription_prices.json` (built-in AU table). Settings `subscriptions_enabled` and `subscriptions_region` (default AU), off by default; shown only with Plex Auth. The voyage's plunder (a `plunder` sighting near the end), the log's card (setting `get_subscriptions`), the admin's subscriptions page (`/admin/subscriptions`, `POST /api/get/subscriptions`, `POST /api/set/subscriptions`) | `fork/subscription-savings` | #21 | develop (voyage, log, admin pages) | in develop | maybe | 2026-12-09: code review high with security (13: 4 important fixed (log figure needs Plex Auth; only Seerr's own 404 means not found; gone titles no longer block the figure; a few failing titles no longer stop the lookups), 9 nits fixed); medium re-review (9: 5 important fixed (a found title kept through a Seerr error; share links keep the plunder; titles gone from Plex left out rather than counted; metadata fetched when the figures are turned on; the prices file's problems shown to the admin), 4 nits fixed) |

Household splitting (split by device) was dropped on 2026-11-06 as too inaccurate, and theme B
(fuller play records for it) went with it: every calculation is per Plex account.

## Merge order

Read by `rebuild-develop.sh`, one branch per line. A stacked theme only needs its top branch listed once its
parents are in.

<!-- merge-order -->
- seerr-trendsetter
- fork/hardening
- fork/voyage-export
- fork/voyage-share
- fork/view-popular
- fork/view-compare
- fork/view-compare-requests
- fork/view-log-map
- fork/voyage-requests
- fork/view-list-order
- fork/view-requests-layout
- fork/visit-stats
- fork/subscription-savings
<!-- /merge-order -->

## Develop-only files

<!-- develop-only -->
- FORK.md
- scripts/fork
- .github/workflows/go.yml
- .github/workflows/docker-image-develop.yml
<!-- /develop-only -->
