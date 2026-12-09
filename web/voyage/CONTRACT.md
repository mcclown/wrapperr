# The voyage document (`voyage.v1`)

The voyage page draws one JSON document: one Plex account's wrapped period as a sea voyage. Wrapperr builds it
(`modules/voyage`) and serves it live; the static export writes the same document next to the page. Anything that
can produce this document can sail the page.

Days are counted from `first` (day 0), in the account's own time zone. Every name of a person is a Plex username,
never a friendly name.

## Getting it

- `POST /api/get/voyage`: the signed-in Plex user's own voyage. It needs Plex Auth and the `voyage_enabled`
  setting. It answers 403 without Plex Auth, 404 when the voyage isn't enabled, and 404 when the account has no
  plays in the period.
- `POST /api/get/users/:userId/voyage`: any user's voyage, for an admin, whether or not it is enabled for users.

Both refresh the play cache first, as a statistics request does, and need the cache on. The document is kept until
the play cache, the Plex metadata, the events, the settings or the users' time zones change.

A share link carries the document too. With the voyage on, `POST /api/create/share-link` (from the log's Share
button or the voyage's) stores the owner's document alongside the classic page, built by the server rather than
taken from the request, with other users hidden in it as the admin hides them on the classic page. `POST
/api/get/share-link` returns it as `voyage` when asked (`"voyage": true`, as the page does for `voyage/?hash=<link>`),
and otherwise says only whether there is one (`has_voyage`). Either way only while the voyage is on and the owner's
account is active. The link is opened as `?hash=<link>` and leads with whichever the front-page setting picks. Like
the rest of the link, the document is a snapshot that expires after 7 days.

### The static export

`wrapperr voyage export --user <Plex username> --out <folder> [--music <audio file>]`, run from
Wrapperr's folder, writes one account's voyage as a site that needs nothing else: the page with the document set
on it as `window.VOYAGE`, three.js, the fonts, the models and the sound effects, and the posters and backdrops
under `img/` (downloaded first if they aren't cached). A title whose image can't be had has none.

- It uses the play cache as the server last brought it up to date: open the voyage or the statistics in Wrapperr
  first for the latest plays. It only reads Wrapperr's files (apart from adding images to the poster cache), so it
  can run while the server does, for example with `docker exec`. If the server happens to be saving the play cache
  as it is read, the export fails and can simply be run again.
- No music is included unless `--music` names an audio file of your own, which is copied in as `audio/music.<ext>`
  (`window.VOYAGE_MUSIC`, empty without one).
- The folder must be new or empty, and is emptied again if the export fails. Serve it over HTTP to open it:
  browsers don't run its modules from `file://`.
- The end screen has no link to the classic page, since there's no Wrapperr behind it.

## The document

| Field | | |
|---|---|---|
| `version` | string | `"voyage.v1"` |
| `user` | string | the account's Plex username |
| `first` | string | the period's first day, `YYYY-MM-DD` in the server's time zone |
| `lastDay` | int | the day of the account's last play |
| `pct` | int | how far into a title (percent) counts as watching it |
| `generated` | string | when the document was built (RFC 3339, UTC) |
| `imageBase` | string | prefixed to every `poster` and `art`: Wrapperr's poster route (`/api/get/poster/`, under its root), or `img/` in an export |
| `titles` | [Title] | every title on the route or behind a creature; `t` fields index into it |
| `voyages` | [Voyage] | one voyage, the account's |
| `events` | [Event] | world events on the way, one a month at most |
| `eggs` | [Egg] | dated easter eggs from day 0 on, including those after `lastDay` (the page shows those it reaches) |
| `crews` | int | how many crews sailed this period (active accounts with a play), for the rarity line |

**Title**: `name`, `year` (0 when unknown), `type` (`"movie"` or `"show"`), `poster` and `art` (paths under
`imageBase`, or null). An image may not be downloaded yet when the document is first served, and then the page
should try it again. Only the titles with the most hours have `art`.

**Voyage**:
- `label`: the Plex username.
- `weeks`: for each week, `[hours, the share of those hours watched late at night (22:00 to 04:59)]`.
- `marks`: the titles along the route, most hours first. Up to 60, of which up to 15 are films.
- `creatures`: the sightings, in the order they are met.
- `sessions`, `hours`, `days`: the voyage's plays, hours and days with a play.

**Mark**:
- `t`: the title.
- `hours`.
- `plays`: watched plays (a play counts as watched at `pct`).
- `first`, `last`: its first and last days.
- `distinct`: episodes (or the film) watched.
- `lastNew`: the day the last of those was first watched.
- `peak`, `peakHours`: its day with the most hours, and those hours.
- `bestDay`, `bestAt`: the most watched plays of it in a day, and that day.
- `streak`, `streakAt`: the most days running with a watched play of it, and the first of those days (null without one).

**Creature**:
- `kind`.
- `t`: the title, or null for `line`, `winds` and `narwhal`.
- `day`: the day it happened.
- `at`: the day it sits on, when moved off `day` to keep clear of another sighting or an egg (absent otherwise).
- `n`: as below.
- `tier`: `"cine"` for a crew's-eye shot, `"loud"` for a highlighted card as it is sailed past, `"ambient"` for one
  seen in passing (a plain card or none, no slowing).
- `held`: on an achievement, how many crews on the server hold it, present only when few enough do (the rules'
  `rare_line`) for its card to say so: "Only 5 of 45 crews". Counts only: the document never names who.

| `kind` | stands for | `n` | also |
|---|---|---|---|
| `kraken` | the most episodes of one show in a day (4 or more) | episodes | |
| `serpent` | the most days running with one show (4 or more) | days | |
| `whale` | a show of 30+ episodes seen end to end (95% of Plex's count) | episodes seen | `of`: episodes in Plex |
| `chart` | first on the server to watch a title added this period, with 2+ others following | others who followed | |
| `line` | crossing the biggest of 100, 250, 500, 1000, 2000 hours passed | the hours | |
| `winds` | 30+ days running with something watched | days | `from`: the first of them |
| `twin` | the account whose watched titles overlap most (Jaccard, 5+ in common) | titles in common | `user`: its Plex username; `pct`: the overlap; `t`: the title they both watched most |
| `wreck` | a show left part-way (4+ plays, under 80% of its episodes, none in the last 60 days) | plays | `of`: episodes in Plex |
| `ghost` | a title nobody else on the server watched (an hour or more) | hours | |
| `midnight` | the midnight watch: 30+ nights with a play finished (90% in) from 02:00 to before 05:00, local time | nights | `clock`: the latest finish, in minutes after midnight; `t`: its title; `day`: its night |
| `sitting` | the longest sitting: watched plays back to back (5 minutes or less apart) adding up to 10+ hours | minutes of play | `t`: the title most of it went to; `day`: the day it began |
| `narwhal` | holding the server's rarest achievement, when 3 or fewer crews hold it | crews holding it | `what`: that achievement's kind; `day`: the day of that achievement |
| `oldsalt` | 3+ films from before 1980 watched | old films | `t`: the oldest; `day`: when it was first watched; `of`: the year (1980) |
| `pearl` | the best-rated title watched an hour or more of, rated 9.5+ by critics and audiences alike, that 2 or fewer others on the server watched (never a title another sighting stands for); `loud` | its audience rating | `score`: its critic rating; `of`: how many others watched it; `day`: its peak day |
| `albatross` | among the 3 crews with the widest range of genres watched (ties included) | genres | `of`: genres watched on the server at all; `day`: when its last new genre was first watched |
| `flagship` | a title the account was first on the server to request, now among the server's 10 most watched (by accounts) and followed by 2+ others | its place | `of`: others who watched it; `day`: when it arrived |
| `spoils` | shared the spoils: a title the account was first to request that 8+ others watched after the request | others who watched | `hours`: their hours of it; `day`: when it arrived |
| `treasure` | the treasure hunt: a request first watched within 24 hours of arriving in Plex (a show only when the request brought it in), the quickest | hours from arriving to watching | `from`: the day it was requested; `landed`: the day it arrived; `day`: the day it was watched |
| `supply` | a request arriving, up to 3 (those watched most); `loud` | hours watched | `day`: when it arrived |
| `sealed` | the sealed crate: the earliest request that arrived 30+ days before the account's last play and was never played; `ambient` | days since it arrived | `landed`: the day it arrived; `day`: 30 days after |
| `cargo` | the cargo hold: a crate for every title requested that arrived (once, though asked for more than once); `ambient` | titles arrived | `days`: each crate's day (up to 30 drawn); `day`: the last arrival; `t` is null |
| `plunder` | the year's plunder: what the streaming subscriptions covering what the account watched would have cost (see below); `loud`, 8 days before `lastDay` (or the nearest clear day) | the total, in whole units of the currency | `plunder`: `currency` (put before a price, as `$`), `total`, `services` (`name`, `months`; most months first) and `uncovered` (titles played on no subscription service); `t` is null |

The request sightings come from Seerr (when it is on): the period's requests, read at most every 10 minutes, matched
to Plex accounts (unmatched and ignored requesters are left out) and to titles by Plex rating key. Credit for the
flagship and the spoils goes to a title's first requester only. A request sighting never takes a title another
sighting (the kraken's, a ghost ship's and so on) stands for, and a title has at most one of them. The
static export reads Seerr as it runs, as the server does.

The plunder comes with the subscription figures on (the `subscriptions_enabled` setting, with Seerr), when the region
has prices and most (80%) of the account's titles have been looked up. For each calendar month of the period, in the
server's time zone, it takes the titles played that month (a show counts if any episode was; plays under 5 minutes
don't) and the cheapest set of subscription services that streams all of them, and adds up their monthly prices.
Prices are each service's cheapest plan without ads today, from `config/subscription_prices.json` (or the built-in
table), and where a title streams is where it streams now, from Seerr's watch providers (TMDB's) for the region:
subscription ("flatrate") providers only, an add-on channel or ad tier counted as its service. Titles on no priced
service, or with no TMDB ID, are left out (and counted in `uncovered`). Every name in it is the price table's text,
so the page must show it as text, never as HTML.

Of the kraken, serpent, whales, first to chart, wrecks and ghost ships there is one per title at most, in that
order of priority; the twin's, the midnight watch's and the longest sitting's titles can also be one of theirs. The
first wreck and the first ghost ship met are `cine`; the rest of those are `loud`.

Achievements (whose cards can carry `held`): `whale`, `chart`, `line`, `winds`, `midnight`, `sitting`, `oldsalt`,
`pearl`, `albatross`, `flagship`, `spoils`, `treasure`, and the `narwhal` itself. The narwhal can stand for any of
them but the line, the albatross and the flagship (which go to set numbers of crews).

A voyage has at most 12 crew's-eye shots: past that, its commonest `cine` sightings (by how many crews on the server
found one of that kind) become `loud`, the narwhal and the rarest keeping theirs.

The numbers above are the defaults. The admin can change them on the admin voyage page (`/admin/voyage`), which
keeps them in `config/voyage_rules.json` (see The rules file below).

**Event**: as in `config/voyage_events.json` (`date`, `kind`, `headline`, `blurb`, `pick`), plus `day`.
Each month shows the event marked `"pick": true`, or failing that its first. Every field is the file's text as it
stands, so the page must show it as text, never as HTML.

**Egg**: as in the events file (`date`, `kind`, `note`), plus `day`.

## Not in the document

What belongs to the page rather than to the voyage is left to the page: its models (the news lighthouses), its
sounds and the optional music.

## The events file

`config/voyage_events.json` holds the world events and easter eggs. It is created from the built-in 2026 file
(`modules/voyage/events_2026.json`) the first time a voyage is built, so it can be edited for another year.

## The rules file

`config/voyage_rules.json` holds the rules the admin changed on the admin voyage page; without it the defaults
apply, and a rule missing from it or out of range takes its default. Saving it rebuilds the voyages.

| Rule | Default | |
|---|---|---|
| `shots` | 12 | crew's-eye shots a voyage gets at most (1 to 40) |
| `rare_line` | 10 | an achievement this many crews or fewer hold says so on its card (0 for never) |
| `narwhal` | 3 | the narwhal comes when the rarest achievement is held by this many crews or fewer (0 for never) |
| `midnight_nights` | 30 | the midnight watch's nights |
| `midnight_from`, `midnight_to` | 2, 5 | the hours a finish counts in: from `midnight_from` up to before `midnight_to` |
| `midnight_pct` | 90 | how far into the title a play must get to count as finished |
| `sitting_hours` | 10 | the longest sitting's hours of play |
| `sitting_gap` | 5 | the most minutes from one play stopping to the next starting, in a sitting |
| `old_salt_films`, `old_salt_before` | 3, 1980 | the old salt's films, and the year they were released before |
| `pearl_rating`, `pearl_hours`, `pearl_others` | 9.5, 1, 2 | the rare pearl's ratings (critics and audiences alike), hours watched and most others who saw it |
| `albatross` | 3 | how many crews (ties included) with the widest range of genres get the albatross (0 for none) |
| `treasure_hours` | 24 | the treasure hunt's most hours from arriving to being watched |
| `spoils_crews` | 8 | shared the spoils: other crews who watched it, at least |
| `flagship_top` | 10 | the flagship: among the server's most watched, this many |
| `supply_boats` | 3 | supply boats a voyage gets at most (0 for none) |
| `sealed_days` | 30 | the sealed crate: days from arriving to the account's last play, at least |
| `cargo` | 30 | crates drawn in the cargo hold, at most (up to 34, as many as the deck holds) |

`POST /api/get/voyage-rules` (admin) answers with the rules, their defaults and the report the admin page shows: how
many crews sailed, who found each kind of sighting (Plex usernames), what the narwhal stands for and each voyage's
shots, from the play cache as it stands. `POST /api/set/voyage-rules` (admin) saves `{"rules": {...}}`, every rule
given, and answers the same way.
