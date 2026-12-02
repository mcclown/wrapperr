package voyage

import (
	"bytes"
	"encoding/json"
	"math"
	"sort"
	"strconv"

	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/analysis"
)

// Rules are the voyage's adjustable rules, kept in config/voyage_rules.json and edited on the admin's voyage page.
// A rule left out of the file, or out of its range, takes its default.
type Rules struct {
	// Shots is the most crew's-eye shots one voyage gets: past it, the commonest of its sightings (by how many
	// crews on the server have one) are sailed past with a highlighted card instead
	Shots int `json:"shots"`
	// RareLine: an achievement this many crews or fewer hold says so on its card
	RareLine int `json:"rare_line"`
	// Narwhal: the narwhal comes to the holders of the server's rarest achievement, if this many or fewer hold it
	// (0 for no narwhal)
	Narwhal int `json:"narwhal"`
	// Midnight watch: this many nights with a play finished (MidnightPct into it) from MidnightFrom up to
	// MidnightTo o'clock, in the account's own time zone
	MidnightNights int `json:"midnight_nights"`
	MidnightFrom   int `json:"midnight_from"`
	MidnightTo     int `json:"midnight_to"`
	MidnightPct    int `json:"midnight_pct"`
	// Longest sitting: watched plays back to back (no more than SittingGap minutes from one stopping to the next
	// starting), adding up to SittingHours of play or more
	SittingHours float64 `json:"sitting_hours"`
	SittingGap   int     `json:"sitting_gap"`
	// Old salt: this many films from before OldSaltBefore watched
	OldSaltFilms  int `json:"old_salt_films"`
	OldSaltBefore int `json:"old_salt_before"`
	// Rare pearl: a title rated PearlRating or more by critics and audiences alike, PearlHours or more of it
	// watched, and no more than PearlOthers others on the server watched it
	PearlRating float64 `json:"pearl_rating"`
	PearlHours  float64 `json:"pearl_hours"`
	PearlOthers int     `json:"pearl_others"`
	// Albatross: the crews (this many, ties included) with the widest range of genres watched (0 for none)
	Albatross int `json:"albatross"`
	// Seerr requests: the treasure hunt is a request watched within TreasureHours of arriving; shared the spoils, a
	// first request SpoilsCrews or more others watched; the flagship, a first request among the server's FlagshipTop
	// most watched; up to SupplyBoats arrivals sailed past; the sealed crate, an arrival left unplayed SealedDays or
	// more; and up to Cargo crates drawn in the hold
	TreasureHours float64 `json:"treasure_hours"`
	SpoilsCrews   int     `json:"spoils_crews"`
	FlagshipTop   int     `json:"flagship_top"`
	SupplyBoats   int     `json:"supply_boats"`
	SealedDays    int     `json:"sealed_days"`
	Cargo         int     `json:"cargo"`
}

// DefaultRules are the rules as tuned against the 2026 server.
var DefaultRules = Rules{Shots: 12, RareLine: 10, Narwhal: 3, MidnightNights: 30, MidnightFrom: 2, MidnightTo: 5,
	MidnightPct: 90, SittingHours: 10, SittingGap: 5, OldSaltFilms: 3, OldSaltBefore: 1980, PearlRating: 9.5, PearlHours: 1,
	PearlOthers: 2, Albatross: 3, TreasureHours: 24, SpoilsCrews: 8, FlagshipTop: 10, SupplyBoats: 3, SealedDays: 30, Cargo: 30}

// ruleRanges are each rule's allowed values, by its JSON name
var ruleRanges = []struct {
	name     string
	min, max float64
	get      func(*Rules) float64
	set      func(*Rules, float64)
}{
	{"shots", 1, 40, func(r *Rules) float64 { return float64(r.Shots) }, func(r *Rules, v float64) { r.Shots = int(v) }},
	{"rare_line", 0, 1000, func(r *Rules) float64 { return float64(r.RareLine) }, func(r *Rules, v float64) { r.RareLine = int(v) }},
	{"narwhal", 0, 100, func(r *Rules) float64 { return float64(r.Narwhal) }, func(r *Rules, v float64) { r.Narwhal = int(v) }},
	{"midnight_nights", 1, 366, func(r *Rules) float64 { return float64(r.MidnightNights) }, func(r *Rules, v float64) { r.MidnightNights = int(v) }},
	{"midnight_from", 0, 23, func(r *Rules) float64 { return float64(r.MidnightFrom) }, func(r *Rules, v float64) { r.MidnightFrom = int(v) }},
	{"midnight_to", 1, 24, func(r *Rules) float64 { return float64(r.MidnightTo) }, func(r *Rules, v float64) { r.MidnightTo = int(v) }},
	{"midnight_pct", 1, 100, func(r *Rules) float64 { return float64(r.MidnightPct) }, func(r *Rules, v float64) { r.MidnightPct = int(v) }},
	{"sitting_hours", 1, 48, func(r *Rules) float64 { return r.SittingHours }, func(r *Rules, v float64) { r.SittingHours = v }},
	{"sitting_gap", 0, 120, func(r *Rules) float64 { return float64(r.SittingGap) }, func(r *Rules, v float64) { r.SittingGap = int(v) }},
	{"old_salt_films", 1, 100, func(r *Rules) float64 { return float64(r.OldSaltFilms) }, func(r *Rules, v float64) { r.OldSaltFilms = int(v) }},
	{"old_salt_before", 1900, 2030, func(r *Rules) float64 { return float64(r.OldSaltBefore) }, func(r *Rules, v float64) { r.OldSaltBefore = int(v) }},
	{"pearl_rating", 0, 10, func(r *Rules) float64 { return r.PearlRating }, func(r *Rules, v float64) { r.PearlRating = v }},
	{"pearl_hours", 0, 100, func(r *Rules) float64 { return r.PearlHours }, func(r *Rules, v float64) { r.PearlHours = v }},
	{"pearl_others", 0, 1000, func(r *Rules) float64 { return float64(r.PearlOthers) }, func(r *Rules, v float64) { r.PearlOthers = int(v) }},
	{"albatross", 0, 100, func(r *Rules) float64 { return float64(r.Albatross) }, func(r *Rules, v float64) { r.Albatross = int(v) }},
	{"treasure_hours", 1, 720, func(r *Rules) float64 { return r.TreasureHours }, func(r *Rules, v float64) { r.TreasureHours = v }},
	{"spoils_crews", 1, 1000, func(r *Rules) float64 { return float64(r.SpoilsCrews) }, func(r *Rules, v float64) { r.SpoilsCrews = int(v) }},
	{"flagship_top", 1, 100, func(r *Rules) float64 { return float64(r.FlagshipTop) }, func(r *Rules, v float64) { r.FlagshipTop = int(v) }},
	{"supply_boats", 0, 20, func(r *Rules) float64 { return float64(r.SupplyBoats) }, func(r *Rules, v float64) { r.SupplyBoats = int(v) }},
	{"sealed_days", 1, 366, func(r *Rules) float64 { return float64(r.SealedDays) }, func(r *Rules, v float64) { r.SealedDays = int(v) }},
	{"cargo", 1, 34, func(r *Rules) float64 { return float64(r.Cargo) }, func(r *Rules, v float64) { r.Cargo = int(v) }},
}

// Problem is the first rule out of its range, as a message for the admin, or "" when they're all fine.
func (r Rules) Problem() string {
	for _, rule := range ruleRanges {
		if v := rule.get(&r); v < rule.min || v > rule.max || math.IsNaN(v) {
			return "The voyage rule " + rule.name + " must be from " + strconv.FormatFloat(rule.min, 'f', -1, 64) +
				" to " + strconv.FormatFloat(rule.max, 'f', -1, 64) + "."
		}
	}
	if r.MidnightFrom >= r.MidnightTo {
		return "The midnight watch must start before it ends (midnight_from before midnight_to)."
	}
	return ""
}

// ParseRules reads the rules file: missing or empty, it is the defaults; a rule out of range takes its default.
// An unreadable file gives the defaults and the error.
func ParseRules(raw []byte) (Rules, error) {
	r := DefaultRules
	if len(bytes.TrimSpace(raw)) == 0 {
		return r, nil
	}
	if err := json.Unmarshal(raw, &r); err != nil {
		return DefaultRules, err
	}
	for _, rule := range ruleRanges {
		if v := rule.get(&r); v < rule.min || v > rule.max || math.IsNaN(v) {
			rule.set(&r, rule.get(&DefaultRules))
		}
	}
	if r.MidnightFrom >= r.MidnightTo {
		r.MidnightFrom, r.MidnightTo = DefaultRules.MidnightFrom, DefaultRules.MidnightTo
	}
	return r, nil
}

// achievement are the sightings that are achievements: a card says how few crews hold one
var achievement = map[string]bool{"whale": true, "chart": true, "line": true, "winds": true, "midnight": true, "sitting": true,
	"oldsalt": true, "pearl": true, "albatross": true, "treasure": true, "spoils": true, "flagship": true}

// narwhalKinds are the achievements the narwhal can stand for (not those given to a set number of crews, as the
// albatross and the flagship are)
var narwhalKinds = map[string]bool{"whale": true, "chart": true, "winds": true, "midnight": true, "sitting": true,
	"oldsalt": true, "pearl": true, "treasure": true, "spoils": true}

// Holder is an account holding an achievement.
type Holder struct {
	UserID  int    `json:"user_id"`
	Account string `json:"account"` // the Plex username
}

// Fleet is what a voyage needs from everyone else's: how many crews sailed this period (active accounts with a
// play) and which of them found each kind of sighting.
type Fleet struct {
	Crews     int
	Users     []Holder            // the crews, by user ID
	Holders   map[string][]Holder // by kind, in username order
	albatross map[int]Creature    // by user ID: the crews with the widest range of genres
}

// IsAchievement reports a kind whose card says how few crews hold it.
func IsAchievement(kind string) bool { return achievement[kind] }

// Kinds are every kind of sighting, in priority order.
func Kinds() []string { return append([]string(nil), priority...) }

// NewFleet scans every active account's year once, for the rarity counts and the narwhal.
func NewFleet(a analysis.Analysis, md func(analysis.Title) (models.PlexMetadata, analysis.Key, bool), inactive map[int]bool, rules Rules, requests []Request) *Fleet {
	metadata, _ := memo(a, md)
	o := othersData(a)
	requests = firstRequests(requests)
	var users []int
	seen := map[int]bool{}
	for _, s := range a.Sessions {
		if !seen[s.UserID] && !inactive[s.UserID] {
			seen[s.UserID] = true
			users = append(users, s.UserID)
		}
	}
	sort.Ints(users)
	f := &Fleet{Holders: map[string][]Holder{}}
	for _, user := range users {
		sc, ok := scan(a, user, metadata, o, inactive, rules, requests)
		if !ok {
			continue
		}
		f.Crews++
		f.Users = append(f.Users, Holder{user, sc.account})
		kinds := map[string]bool{}
		for _, c := range sc.found {
			kinds[c.Kind] = true
		}
		for kind := range kinds {
			f.Holders[kind] = append(f.Holders[kind], Holder{user, sc.account})
		}
	}
	var crews []int
	names := map[int]string{}
	for _, u := range f.Users {
		crews = append(crews, u.UserID)
		names[u.UserID] = u.Account
	}
	f.albatross = albatrosses(a, crews, metadata, rules)
	for _, u := range sortedKeys(f.albatross) {
		f.Holders["albatross"] = append(f.Holders["albatross"], Holder{u, names[u]})
	}
	for _, list := range f.Holders {
		sort.Slice(list, func(i, j int) bool { return list[i].Account < list[j].Account })
	}
	return f
}

// Rarest is the server's rarest achievement count the narwhal can stand for and its kinds, or 0 when none is held.
func (f *Fleet) Rarest() (int, []string) {
	rarest := 0
	var kinds []string
	for _, kind := range priority {
		if !narwhalKinds[kind] {
			continue
		}
		switch n := len(f.Holders[kind]); {
		case n == 0:
		case rarest == 0 || n < rarest:
			rarest, kinds = n, []string{kind}
		case n == rarest:
			kinds = append(kinds, kind)
		}
	}
	return rarest, kinds
}

// achieve adds the narwhal and the rarity counts to an account's sightings, then holds its crew's-eye shots to
// the rules' number, keeping the rarest.
func achieve(found []Creature, user int, f *Fleet, r Rules) []Creature {
	out := append([]Creature(nil), found...)
	if c, ok := f.albatross[user]; ok {
		c.Tier = "cine"
		out = append(out, c)
	}
	held := func(kind string) int { return len(f.Holders[kind]) }
	if rarest, kinds := f.Rarest(); r.Narwhal > 0 && rarest > 0 && rarest <= r.Narwhal {
	narwhal:
		for _, kind := range kinds {
			for _, c := range out {
				if c.Kind == kind {
					n := rarest
					out = append(out, Creature{Kind: "narwhal", Day: c.Day, N: float64(rarest), What: kind, Held: &n, Tier: "cine"})
					break narwhal
				}
			}
		}
	}
	for i, c := range out {
		if n := held(c.Kind); achievement[c.Kind] && n > 0 && n <= r.RareLine {
			out[i].Held = &n
		}
	}
	var shots []int
	for i, c := range out {
		if c.Tier == "cine" {
			shots = append(shots, i)
		}
	}
	if len(shots) > r.Shots {
		rarity := func(c Creature) int {
			if c.Kind == "narwhal" {
				return 0
			}
			return held(c.Kind)
		}
		sort.SliceStable(shots, func(i, j int) bool {
			a, b := out[shots[i]], out[shots[j]]
			if ra, rb := rarity(a), rarity(b); ra != rb {
				return ra < rb
			}
			if ra, rb := rank(a.Kind), rank(b.Kind); ra != rb {
				return ra < rb
			}
			return a.Day < b.Day
		})
		for _, i := range shots[r.Shots:] {
			out[i].Tier = "loud"
		}
	}
	return out
}

// hasKind reports whether any of the creatures is of kind
func hasKind(cs []Creature, kind string) bool {
	for _, c := range cs {
		if c.Kind == kind {
			return true
		}
	}
	return false
}

// midnight is the midnight watch: enough nights with a play finished in the small hours, sitting on the night of
// the latest finish
func midnight(sessions []analysis.Session, lastDay int, r Rules) *Creature {
	nights := map[int]bool{}
	var latest *analysis.Session
	for i := range sessions {
		s := &sessions[i]
		if s.Pct < r.MidnightPct || s.EndMinute < r.MidnightFrom*60 || s.EndMinute >= r.MidnightTo*60 {
			continue
		}
		nights[s.EndDay] = true
		if latest == nil || s.EndMinute > latest.EndMinute || (s.EndMinute == latest.EndMinute && s.End > latest.End) {
			latest = s
		}
	}
	if latest == nil || len(nights) < r.MidnightNights {
		return nil
	}
	t, clock := latest.Title, latest.EndMinute
	return &Creature{Kind: "midnight", T: &t, Day: min(max(latest.EndDay, 0), lastDay), N: float64(len(nights)), Clock: &clock}
}

// sitting is the longest sitting: the most play in watched plays back to back, on the day it began, with the
// title most of it went to
func sitting(sessions []analysis.Session, r Rules) *Creature {
	var watched []analysis.Session
	for _, s := range sessions {
		if s.Watched {
			watched = append(watched, s)
		}
	}
	sort.SliceStable(watched, func(i, j int) bool { return watched[i].Start < watched[j].Start })
	end := func(s analysis.Session) int64 {
		if s.End > s.Start {
			return s.End
		}
		return s.Start + int64(s.Minutes*60)
	}
	var best *Creature
	for i := 0; i < len(watched); {
		minutes, stop, byTitle := 0.0, end(watched[i]), map[int]float64{}
		j := i
		for ; j < len(watched) && (j == i || watched[j].Start-stop <= int64(r.SittingGap)*60); j++ {
			minutes += watched[j].Minutes
			byTitle[watched[j].Title] += watched[j].Minutes
			stop = max(stop, end(watched[j]))
		}
		if minutes >= r.SittingHours*60 && (best == nil || minutes > best.N) {
			t, most := -1, -1.0
			for _, k := range sortedKeys(byTitle) {
				if byTitle[k] > most {
					t, most = k, byTitle[k]
				}
			}
			best = &Creature{Kind: "sitting", T: &t, Day: watched[i].Day, N: math.Round(minutes)}
		}
		i = j
	}
	return best
}
