package voyage

import (
	"strings"
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/analysis"
)

// late adds a play finished at clock (minutes after midnight) on the night after day, pct of the way in
func (s *sea) late(user int, account string, title, day, clock, pct int) {
	end := s.start + int64(day+1)*86400 + int64(clock)*60
	s.a.Sessions = append(s.a.Sessions, analysis.Session{UserID: user, Account: account, Title: title, Day: day, Hour: 23,
		Start: end - 3600, Minutes: 60, Watched: pct >= analysis.WatchedPct, Pct: pct, RatingKey: 1000 + len(s.a.Sessions),
		End: end, EndDay: day + 1, EndMinute: clock})
}

// sit adds a watched play starting at the given minute of day, lasting minutes
func (s *sea) sit(user int, account string, title, day, at int, minutes float64) {
	start := s.start + int64(day)*86400 + int64(at)*60
	s.a.Sessions = append(s.a.Sessions, analysis.Session{UserID: user, Account: account, Title: title, Day: day, Hour: at / 60,
		Start: start, Minutes: minutes, Watched: true, Pct: 100, RatingKey: 2000 + len(s.a.Sessions), End: start + int64(minutes*60)})
}

func TestMidnightWatch(t *testing.T) {
	s := newSea(show("Night Show", 1), show("Day Show", 2))
	for d := 0; d < 30; d++ {
		s.late(0, "owl", 0, d*3, 150+d, 95) // 02:30 onwards, the latest at 02:59 after day 87
	}
	s.late(0, "owl", 1, 100, 200, 60) // not finished: doesn't count
	s.late(0, "owl", 1, 101, 320, 99) // 05:20: too late to count
	for d := 0; d < 29; d++ {
		s.late(1, "nearly", 0, d*3, 180, 95)
	}
	doc := s.build(t, 0, nil, Events{})
	got := creatures(doc)["midnight"]
	if len(got) != 1 || got[0].N != 30 || *got[0].Clock != 179 || got[0].Day != 88 || name(doc, got[0]) != "Night Show" || got[0].Tier != "cine" {
		t.Fatalf("midnight watch: %+v", got)
	}
	if n := creatures(s.build(t, 1, nil, Events{}))["midnight"]; len(n) != 0 {
		t.Fatalf("29 nights got a midnight watch: %+v", n)
	}
}

func TestLongestSitting(t *testing.T) {
	s := newSea(show("Marathon", 1), movie("Interval", 2020, 2))
	// Five two-hour plays from 08:00, each starting 5 minutes after the last ended: 10 hours in one go
	for k := 0; k < 5; k++ {
		s.sit(0, "sitter", 0, 40, 8*60+k*125, 120)
	}
	s.sit(0, "sitter", 1, 40, 8*60+5*125, 30) // a short one on the end
	// Another day: 11 hours, but with a 6 minute gap in the middle
	s.sit(0, "sitter", 0, 60, 8*60, 330)
	s.sit(0, "sitter", 0, 60, 8*60+336, 330)
	doc := s.build(t, 0, nil, Events{})
	got := creatures(doc)["sitting"]
	if len(got) != 1 || got[0].N != 630 || got[0].Day != 40 || name(doc, got[0]) != "Marathon" {
		t.Fatalf("longest sitting: %+v", got)
	}
}

func TestNarwhalAndRarity(t *testing.T) {
	s := newSea(show("Night Show", 1))
	for d := 0; d < 30; d++ {
		s.late(0, "owl", 0, d*3, 150, 95)
	}
	for user := 1; user <= 4; user++ {
		s.play(user, "crew"+string(rune('a'+user)), 0, 5, 1, 60)
	}
	s.play(0, "owl", 0, 200, 1, 60) // the voyage goes on past the midnight watch
	doc := s.build(t, 0, nil, Events{})
	if doc.Crews != 5 {
		t.Fatalf("crews %d, want 5", doc.Crews)
	}
	all := creatures(doc)
	n := all["narwhal"]
	if len(n) != 1 || n[0].What != "midnight" || n[0].N != 1 || *n[0].Held != 1 || n[0].Tier != "cine" {
		t.Fatalf("narwhal: %+v", n)
	}
	if m := all["midnight"]; len(m) != 1 || m[0].Held == nil || *m[0].Held != 1 {
		t.Fatalf("midnight watch held: %+v", m)
	}
	// The narwhal comes after the achievement it stands for, as they sit at sea
	sits := func(c Creature) int {
		if c.At != nil {
			return *c.At
		}
		return c.Day
	}
	if sits(n[0]) <= sits(all["midnight"][0]) {
		t.Fatalf("narwhal at %d, midnight watch at %d", sits(n[0]), sits(all["midnight"][0]))
	}
	// Nobody else holds anything rare: no narwhal for them
	if n := creatures(s.build(t, 1, nil, Events{}))["narwhal"]; len(n) != 0 {
		t.Fatalf("narwhal for a crew without the rarest: %+v", n)
	}
	// Turned off
	doc, _, err := Build(Input{Analysis: s.a, UserID: 0, Generated: time.Unix(0, 0), Rules: withRule(func(r *Rules) { r.Narwhal = 0 })})
	if err != nil {
		t.Fatal(err)
	}
	if n := creatures(doc)["narwhal"]; len(n) != 0 {
		t.Fatalf("narwhal with the rule at 0: %+v", n)
	}
}

func TestNoNarwhalWithoutRoomAfterItsAchievement(t *testing.T) {
	s := newSea(show("Night Show", 1))
	for d := 0; d < 30; d++ {
		s.late(0, "owl", 0, d*3, 150, 95) // the midnight watch sits on the voyage's last day
	}
	for user := 1; user <= 4; user++ {
		s.play(user, "crew"+string(rune('a'+user)), 0, 5, 1, 60)
	}
	all := creatures(s.build(t, 0, nil, Events{}))
	if len(all["midnight"]) != 1 || len(all["narwhal"]) != 0 {
		t.Fatalf("midnight %+v, narwhal %+v", all["midnight"], all["narwhal"])
	}
	// With one shot to give, the left-out narwhal doesn't keep it from the midnight watch
	doc, _, err := Build(Input{Analysis: s.a, UserID: 0, Generated: time.Unix(0, 0), Rules: withRule(func(r *Rules) { r.Shots = 1 })})
	if err != nil {
		t.Fatal(err)
	}
	if m := creatures(doc)["midnight"]; len(m) != 1 || m[0].Tier != "cine" {
		t.Fatalf("midnight watch under a cap of 1: %+v", m)
	}
}

func withRule(change func(*Rules)) Rules {
	r := DefaultRules
	change(&r)
	return r
}

func TestShotCapKeepsTheRarest(t *testing.T) {
	s := newSea(show("Night Show", 1), show("Binge", 2))
	for d := 0; d < 30; d++ {
		s.late(0, "owl", 0, d*3, 150, 95)
	}
	for k := 0; k < 6; k++ {
		s.play(0, "owl", 1, 200, 100+k, 45) // a kraken: 6 episodes in a day
		s.play(1, "other", 1, 200, 100+k, 45)
	}
	md := func(analysis.Title) (models.PlexMetadata, analysis.Key, bool) {
		return models.PlexMetadata{}, analysis.Key{}, false
	}
	doc, _, err := Build(Input{Analysis: s.a, UserID: 0, Metadata: md, Generated: time.Unix(0, 0), Rules: withRule(func(r *Rules) { r.Shots = 2 })})
	if err != nil {
		t.Fatal(err)
	}
	tiers := map[string]string{}
	for _, c := range doc.Voyages[0].Creatures {
		tiers[c.Kind] = c.Tier
	}
	// The narwhal and the midnight watch (one holder) keep their shots; the kraken (two holders) is sailed past
	if tiers["narwhal"] != "cine" || tiers["midnight"] != "cine" || tiers["kraken"] != "loud" {
		t.Fatalf("tiers under a cap of 2: %v", tiers)
	}
}

func TestParseRules(t *testing.T) {
	r, err := ParseRules(nil)
	if err != nil || r != DefaultRules {
		t.Fatalf("no file: %+v %v", r, err)
	}
	r, err = ParseRules([]byte(`{"shots": 8, "midnight_nights": 0, "sitting_hours": 7.5, "midnight_from": 6, "midnight_to": 4}`))
	if err != nil || r.Shots != 8 || r.MidnightNights != DefaultRules.MidnightNights || r.SittingHours != 7.5 ||
		r.MidnightFrom != DefaultRules.MidnightFrom || r.MidnightTo != DefaultRules.MidnightTo || r.RareLine != DefaultRules.RareLine {
		t.Fatalf("partial file: %+v %v", r, err)
	}
	if _, err := ParseRules([]byte(`{nope`)); err == nil {
		t.Fatal("bad JSON read without an error")
	}
	if p := withRule(func(r *Rules) { r.Shots = 0 }).Problem(); !strings.Contains(p, "shots") {
		t.Fatalf("problem: %q", p)
	}
	if p := withRule(func(r *Rules) { r.MidnightFrom = 5 }).Problem(); p == "" {
		t.Fatal("from after to passed")
	}
	if p := DefaultRules.Problem(); p != "" {
		t.Fatalf("defaults: %q", p)
	}
}
