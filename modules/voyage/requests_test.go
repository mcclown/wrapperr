package voyage

import (
	"testing"
	"time"
)

func buildRequests(t *testing.T, s *sea, user int, requests []Request) Document {
	t.Helper()
	doc, _, err := Build(Input{Analysis: s.a, UserID: user, Inactive: s.inactive, Generated: time.Unix(0, 0), Requests: requests})
	if err != nil {
		t.Fatal(err)
	}
	return doc
}

// at is a moment on a day of the sea, hour o'clock
func (s *sea) at(day, hour int) int64 { return s.start + int64(day)*86400 + int64(hour)*3600 }

func TestTreasureHuntAndSupplyBoats(t *testing.T) {
	s := newSea(movie("Quick", 2024, 1), movie("Slow", 2024, 2), movie("Never", 2024, 3), show("Later Season", 4))
	s.play(0, "asker", 0, 9, 1, 110)  // 20:00 on day 9, arrived at 08:00: 12 hours on
	s.play(0, "asker", 1, 20, 2, 100) // three days after arriving
	s.play(1, "other", 2, 30, 3, 100) // someone else watched Never; the asker never did
	s.play(0, "asker", 3, 50, 41, 45) // a later season of a show that was already on the server
	s.play(0, "asker", 1, 200, 2, 30) // the asker's last play, long after Never arrived
	s.play(1, "other", 0, 60, 1, 110) // others watched Quick and Slow too, so neither is a ghost ship
	s.play(1, "other", 1, 61, 2, 100)
	requests := []Request{
		{UserID: 0, Title: 0, Asked: s.at(2, 9), Arrived: s.at(9, 8)},
		{UserID: 0, Title: 1, Asked: s.at(10, 9), Arrived: s.at(17, 8)},
		{UserID: 0, Title: 2, Asked: s.at(11, 9), Arrived: s.at(25, 8)},
		{UserID: 0, Title: 3, Asked: s.at(49, 9), Arrived: s.at(10, 8), Show: true}, // the show arrived before the request
	}
	doc := buildRequests(t, s, 0, requests)
	all := creatures(doc)
	hunt := all["treasure"]
	if len(hunt) != 1 || name(doc, hunt[0]) != "Quick" || hunt[0].N != 12 || *hunt[0].From != 2 || *hunt[0].Landed != 9 || hunt[0].Day != 9 || hunt[0].Tier != "cine" {
		t.Fatalf("treasure hunt: %+v", hunt)
	}
	boats := all["supply"]
	if len(boats) != 1 || name(doc, boats[0]) != "Slow" || boats[0].Day != 17 || boats[0].Tier != "loud" {
		t.Fatalf("supply boats: %+v", boats)
	}
	sealed := all["sealed"]
	if len(sealed) != 1 || name(doc, sealed[0]) != "Never" || *sealed[0].Landed != 25 || sealed[0].Day != 55 || sealed[0].Tier != "ambient" {
		t.Fatalf("sealed crate: %+v", sealed)
	}
	cargo := all["cargo"]
	if len(cargo) != 1 || cargo[0].N != 4 || len(cargo[0].Days) != 4 || cargo[0].Days[0] != 9 || cargo[0].Day != 49 || cargo[0].Tier != "ambient" {
		t.Fatalf("cargo hold: %+v", cargo)
	}
}

func TestSpoilsAndFlagshipGoToTheFirstRequester(t *testing.T) {
	s := newSea(show("Hit", 1), show("Shared", 2))
	for u := 0; u <= 9; u++ {
		s.play(u, "crew"+string(rune('a'+u)), 0, 20+u, 10+u, 45) // ten crews watch Hit: the most watched on the server
	}
	for u := 0; u <= 8; u++ {
		s.play(u, "crew"+string(rune('a'+u)), 1, 30+u, 30+u, 45) // nine watch Shared: the first requester and eight others
	}
	requests := []Request{
		{UserID: 0, Title: 0, Asked: s.at(5, 9), Arrived: s.at(6, 9), Show: true},
		{UserID: 1, Title: 0, Asked: s.at(7, 9), Show: true}, // a second request for it: no credit
		{UserID: 0, Title: 1, Asked: s.at(15, 9), Arrived: s.at(16, 9), Show: true},
	}
	doc := buildRequests(t, s, 0, requests)
	all := creatures(doc)
	if f := all["flagship"]; len(f) != 1 || name(doc, f[0]) != "Hit" || f[0].N != 1 || *f[0].Of != 9 {
		t.Fatalf("flagship: %+v", f)
	}
	// Hit is the flagship's, so the spoils are Shared's: eight others after the request
	if sp := all["spoils"]; len(sp) != 1 || name(doc, sp[0]) != "Shared" || sp[0].N != 8 || *sp[0].Hours != 6 {
		t.Fatalf("spoils: %+v", sp)
	}
	other := creatures(buildRequests(t, s, 1, requests))
	if len(other["flagship"]) != 0 || len(other["spoils"]) != 0 {
		t.Fatalf("a later requester got credit: %+v %+v", other["flagship"], other["spoils"])
	}
}

func TestCargoSpreadsItsCratesThroughTheYear(t *testing.T) {
	s := newSea(movie("Film", 2024, 1))
	s.play(0, "hoarder", 0, 300, 1, 100)
	var requests []Request
	for d := 0; d < 60; d++ { // sixty arrivals, one every five days
		requests = append(requests, Request{UserID: 0, Title: -1, Asked: s.at(d*5, 8), Arrived: s.at(d*5, 9)})
	}
	cargo := creatures(buildRequests(t, s, 0, requests))["cargo"]
	if len(cargo) != 1 || cargo[0].N != 60 || len(cargo[0].Days) != 30 || cargo[0].Days[0] != 5 || cargo[0].Days[29] != 295 || cargo[0].Day != 295 {
		t.Fatalf("cargo hold: %+v", cargo)
	}
}

func TestOncePerTitleAndOnlyThePeriod(t *testing.T) {
	s := newSea(show("Seasons", 1), movie("Late", 2024, 2))
	s.a.LastDay = 100
	s.play(0, "asker", 0, 20, 10, 45)
	s.play(0, "asker", 0, 30, 11, 45)
	s.play(1, "other", 0, 31, 12, 45) // not a ghost ship
	requests := []Request{
		{UserID: 0, Title: 0, Asked: s.at(5, 9), Arrived: s.at(6, 9), Show: true},   // season 1
		{UserID: 0, Title: 0, Asked: s.at(15, 9), Arrived: s.at(16, 9), Show: true}, // season 2 of the same show
		{UserID: 0, Title: 1, Asked: s.at(120, 9), Arrived: s.at(121, 9)},           // after the period
		{UserID: 0, Title: -1, Media: 77, Asked: s.at(40, 9), Arrived: s.at(99, 9)}, // nobody's played it yet
		{UserID: 0, Title: -1, Media: 77, Asked: s.at(41, 9), Arrived: s.at(99, 9)}, // its next season: the same crate
	}
	all := creatures(buildRequests(t, s, 0, requests))
	if len(all["supply"]) != 1 {
		t.Fatalf("supply boats: %+v", all["supply"])
	}
	if c := all["cargo"]; len(c) != 1 || c[0].N != 2 || len(c[0].Days) != 2 || c[0].Days[0] != 6 || c[0].Days[1] != 30 { // an arrival after the last play sits on the voyage's last day
		t.Fatalf("cargo hold: %+v", c)
	}
}

func TestFlagshipLeavesATakenTitle(t *testing.T) {
	s := newSea(show("Hit", 1))
	for k := 0; k < 6; k++ {
		s.play(0, "crewa", 0, 50, 100+k, 45) // six episodes in a day: Hit is the asker's kraken
	}
	for u := 1; u <= 4; u++ {
		s.play(u, "crew"+string(rune('a'+u)), 0, 60, 200+u, 45)
	}
	all := creatures(buildRequests(t, s, 0, []Request{{UserID: 0, Title: 0, Asked: s.at(5, 9), Arrived: s.at(6, 9), Show: true}}))
	if len(all["kraken"]) != 1 || len(all["flagship"]) != 0 {
		t.Fatalf("kraken %+v, flagship %+v", all["kraken"], all["flagship"])
	}
}

func TestNoRequestsNoRequestScenes(t *testing.T) {
	s := newSea(movie("Film", 2024, 1))
	s.play(0, "solo", 0, 3, 1, 100)
	for kind := range creatures(buildRequests(t, s, 0, nil)) {
		switch kind {
		case "treasure", "spoils", "flagship", "supply", "sealed", "cargo":
			t.Fatalf("%s without requests", kind)
		}
	}
}
