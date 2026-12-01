package voyage

import (
	"math"
	"sort"

	"github.com/aunefyren/wrapperr/modules/analysis"
)

// Request is a Seerr request as the voyage reads it: who asked for which title, when, and when it arrived.
type Request struct {
	Media   int   // Seerr's media ID: the same title in Seerr, though nobody has played it yet
	UserID  int   // the requester's Plex user ID
	Title   int   // index into the analysis's titles; -1 when nobody on the server has played it
	Asked   int64 // when it was requested, Unix seconds
	Arrived int64 // when it arrived in Plex (for a show, its first season), Unix seconds; 0 if it hasn't
	First   bool  // the first request for its title on the server
	Show    bool
}

// requestScenes are an account's sightings from its Seerr requests, at most one per title: the flagship (a first
// request that became one of the server's most watched), the shared spoils (a first request many others went on to
// watch), the treasure hunt (a request watched soon after it arrived), supply boats (arrivals), the sealed crate (an
// arrival never opened) and the cargo hold (a crate for each arrival). Titles another sighting stands for (taken)
// are left to it.
func requestScenes(user int, sessions []analysis.Session, a analysis.Analysis, o others, requests []Request, lastDay int, taken map[int]bool, r Rules) []Creature {
	start := a.First.Unix()
	day := func(ts int64) int { return min(max(int((ts-start)/86400), 0), lastDay) }
	ref := func(t int) *int { return &t }
	firstWatch := map[int]int64{} // the account's first watched play of each title
	minutes := map[int]float64{}
	var lastPlay int64
	played := map[int]bool{}
	for _, s := range sessions {
		played[s.Title] = true
		lastPlay = max(lastPlay, s.Start)
		if !s.Watched {
			continue
		}
		minutes[s.Title] += s.Minutes
		if at, ok := firstWatch[s.Title]; !ok || s.Start < at {
			firstWatch[s.Title] = s.Start
		}
	}
	// Only the account's requests made in the period, and what arrived in it (a request after its end, or an
	// arrival, belongs to the next one)
	end := start + int64(a.LastDay+1)*86400
	var own, mine []Request
	for _, q := range requests {
		if q.UserID != user || q.Asked >= end {
			continue
		}
		if q.Arrived >= end {
			q.Arrived = 0
		}
		own = append(own, q)
		if q.Title >= 0 {
			mine = append(mine, q)
		}
	}
	sort.SliceStable(mine, func(i, j int) bool { return mine[i].Asked < mine[j].Asked })

	var out []Creature
	used := map[int]bool{}
	for t := range taken {
		used[t] = true
	}
	// Flagship: the best-placed first request among the server's most watched titles, followed by a fleet (two or
	// more others)
	var flag *Creature
	for _, q := range mine {
		rank := o.rank[q.Title]
		if !q.First || q.Asked < start || used[q.Title] || rank == 0 || rank > r.FlagshipTop || (flag != nil && rank >= int(flag.N)) {
			continue
		}
		others := len(o.viewers[q.Title])
		if o.viewers[q.Title][user] {
			others--
		}
		if others < 2 {
			continue
		}
		at := max(q.Arrived, q.Asked) // when it came, or (a show already there) when it was asked for
		flag = &Creature{Kind: "flagship", T: ref(q.Title), Day: day(at), N: float64(rank), Of: ref(others)}
	}
	if flag != nil {
		out = append(out, *flag)
		used[*flag.T] = true
	}
	// Shared the spoils: the first request the most others watched after it was asked for
	var spoils *Creature
	for _, q := range mine {
		if !q.First || q.Asked < start || used[q.Title] {
			continue
		}
		crews, hours := map[int]bool{}, 0.0
		for _, s := range o.byTitle[q.Title] {
			if s.UserID != user && s.Start >= q.Asked {
				crews[s.UserID] = true
				hours += s.Minutes / 60
			}
		}
		if len(crews) < r.SpoilsCrews || (spoils != nil && float64(len(crews)) <= spoils.N) {
			continue
		}
		at := max(q.Arrived, q.Asked) // when it came, or (a show already there) when it was asked for
		h := round(hours, 1)
		spoils = &Creature{Kind: "spoils", T: ref(q.Title), Day: day(at), N: float64(len(crews)), Hours: &h}
	}
	if spoils != nil {
		out = append(out, *spoils)
		used[*spoils.T] = true
	}
	// Treasure hunt: the quickest from arriving to being watched, within the rules' hours; a show counts only when
	// the request brought it in (Seerr's arrival time for a show is its first season's)
	var hunt *Creature
	for _, q := range mine {
		at, ok := firstWatch[q.Title]
		if used[q.Title] || q.Asked < start || q.Arrived == 0 || !ok || at < q.Arrived || (q.Show && q.Arrived < q.Asked) {
			continue
		}
		wait := float64(at-q.Arrived) / 3600
		if wait > r.TreasureHours || (hunt != nil && wait >= hunt.N) {
			continue
		}
		asked, arrived := day(q.Asked), day(q.Arrived)
		hunt = &Creature{Kind: "treasure", T: ref(q.Title), Day: day(at), N: round(wait, 1), From: &asked, Landed: &arrived}
	}
	if hunt != nil {
		out = append(out, *hunt)
		used[*hunt.T] = true
	}
	// Supply boats: the arrivals watched most, past those above (not a show already there before it was asked for: its
	// arrival time is its first season's, so when the asked-for season came is unknown)
	var boats []Request
	boated := map[int]bool{} // one boat a title, though it was asked for more than once (seasons, 4K)
	for _, q := range mine {
		if q.Arrived > 0 && q.Arrived >= q.Asked && !used[q.Title] && !boated[q.Title] && minutes[q.Title] > 0 && q.Arrived >= start {
			boats = append(boats, q)
			boated[q.Title] = true
		}
	}
	sort.SliceStable(boats, func(i, j int) bool { return minutes[boats[i].Title] > minutes[boats[j].Title] })
	for i, q := range boats {
		if i == r.SupplyBoats {
			break
		}
		used[q.Title] = true
		out = append(out, Creature{Kind: "supply", T: ref(q.Title), Day: day(q.Arrived), N: round(minutes[q.Title]/60, 1), Tier: "loud"})
	}
	// The sealed crate: the earliest arrival never played, long enough before the account's last play
	for _, q := range mine {
		if q.Arrived == 0 || played[q.Title] || used[q.Title] || q.Arrived > lastPlay-int64(r.SealedDays)*86400 {
			continue
		}
		waited := int(math.Round(float64(lastPlay-q.Arrived) / 86400))
		out = append(out, Creature{Kind: "sealed", T: ref(q.Title), Day: min(day(q.Arrived)+r.SealedDays, lastDay), N: float64(waited),
			Landed: ref(day(q.Arrived)), Tier: "ambient"})
		break
	}
	// The cargo hold: a crate on deck for every request that arrived, each from its day (a show that was there before
	// it was asked for, from the asking); its card comes with the last
	// One crate a title, from its first arrival, though it was asked for more than once (seasons, 4K); a request
	// with no title on the server yet is its own
	crates := map[int]int64{}
	var days []int
	for _, q := range own {
		at := max(q.Arrived, q.Asked)
		if q.Arrived == 0 || at < start {
			continue
		}
		k := q.Title // by Seerr's media for a title nobody has played yet; without either, the request is its own
		if k < 0 && q.Media == 0 {
			days = append(days, day(at))
			continue
		} else if k < 0 {
			k = -1 - q.Media
		}
		if first, ok := crates[k]; !ok || at < first {
			crates[k] = at
		}
	}
	for _, at := range crates {
		days = append(days, day(at))
	}
	if len(days) > 0 {
		sort.Ints(days)
		drawn := days
		if len(days) > r.Cargo { // more than are drawn: crates spread through the year, the last with the last arrival
			drawn = make([]int, r.Cargo)
			for i := range drawn {
				drawn[i] = days[(i+1)*len(days)/r.Cargo-1]
			}
		}
		out = append(out, Creature{Kind: "cargo", Day: days[len(days)-1], N: float64(len(days)), Days: drawn, Tier: "ambient"})
	}
	return out
}

// firstRequests marks each title's first request, and orders requests by when they were asked for
func firstRequests(requests []Request) []Request {
	out := append([]Request(nil), requests...)
	sort.SliceStable(out, func(i, j int) bool { return out[i].Asked < out[j].Asked })
	seen := map[int]bool{}
	for i := range out {
		out[i].First = out[i].Title >= 0 && !seen[out[i].Title]
		if out[i].Title >= 0 {
			seen[out[i].Title] = true
		}
	}
	return out
}
