package voyage

import (
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/analysis"
)

// buildMeta builds user's voyage with metadata by each title's first rating key
func buildMeta(t *testing.T, s *sea, user int, metadata map[int]models.PlexMetadata) Document {
	t.Helper()
	doc, _, err := Build(Input{Analysis: s.a, UserID: user, Inactive: s.inactive, Generated: time.Unix(0, 0),
		Metadata: func(title analysis.Title) (models.PlexMetadata, analysis.Key, bool) {
			m, ok := metadata[title.Keys[0].RatingKey]
			return m, title.Keys[0], ok
		}})
	if err != nil {
		t.Fatal(err)
	}
	return doc
}

func TestOldSalt(t *testing.T) {
	s := newSea(movie("Casablanca", 1942, 1), movie("Jaws", 1975, 2), movie("Alien", 1979, 3), movie("Heat", 1995, 4), movie("Psycho", 1960, 5))
	s.play(0, "salt", 1, 10, 2, 120)
	s.play(0, "salt", 0, 30, 1, 100)
	s.play(0, "salt", 2, 40, 3, 110)
	s.play(0, "salt", 3, 50, 4, 160) // too recent
	s.play(1, "young", 1, 10, 2, 120)
	s.play(1, "young", 2, 11, 3, 110)
	doc := buildMeta(t, s, 0, nil)
	got := creatures(doc)["oldsalt"]
	if len(got) != 1 || got[0].N != 3 || name(doc, got[0]) != "Casablanca" || got[0].Day != 30 || *got[0].Of != 1980 || got[0].Tier != "cine" {
		t.Fatalf("old salt: %+v", got)
	}
	if n := creatures(buildMeta(t, s, 1, nil))["oldsalt"]; len(n) != 0 {
		t.Fatalf("two old films made an old salt: %+v", n)
	}
}

func TestRarePearl(t *testing.T) {
	s := newSea(movie("Gem", 2001, 1), movie("Popular Gem", 2002, 2), movie("Good", 2003, 3))
	s.play(0, "diver", 0, 20, 1, 120)
	s.play(1, "friend", 0, 22, 1, 120) // one other saw the gem
	s.play(0, "diver", 1, 30, 2, 120)
	for u := 1; u <= 3; u++ { // three others saw the popular one: too many
		s.play(u, "crew", 1, 31, 2, 120)
	}
	s.play(0, "diver", 2, 40, 3, 120) // rated too low
	md := map[int]models.PlexMetadata{
		1: {Rating: 9.6, AudienceRating: 9.7}, 2: {Rating: 9.9, AudienceRating: 9.9}, 3: {Rating: 9.4, AudienceRating: 9.9},
	}
	doc := buildMeta(t, s, 0, md)
	got := creatures(doc)["pearl"]
	if len(got) != 1 || name(doc, got[0]) != "Gem" || got[0].N != 9.7 || *got[0].Score != 9.6 || *got[0].Of != 1 || got[0].Tier != "loud" {
		t.Fatalf("rare pearl: %+v", got)
	}
}

func TestPearlKeepsOffAnotherSightingsTitle(t *testing.T) {
	s := newSea(movie("Lonely Gem", 2001, 1))
	s.play(0, "diver", 0, 20, 1, 120) // nobody else watched it: a ghost ship, so no pearl on it
	doc := buildMeta(t, s, 0, map[int]models.PlexMetadata{1: {Rating: 9.8, AudienceRating: 9.8}})
	all := creatures(doc)
	if len(all["ghost"]) != 1 || len(all["pearl"]) != 0 {
		t.Fatalf("ghost %+v, pearl %+v", all["ghost"], all["pearl"])
	}
}

func TestAlbatrossWidestRangeWithTies(t *testing.T) {
	genres := []string{"Drama", "Comedy", "Horror", "Western", "Animation"}
	var titles []analysis.Title
	md := map[int]models.PlexMetadata{}
	for i, g := range genres {
		titles = append(titles, movie(g+" film", 2000, i+1))
		md[i+1] = models.PlexMetadata{Genres: []string{g}}
	}
	s := newSea(titles...)
	watch := func(user int, n int) { // the first n genres, a day apart
		for i := 0; i < n; i++ {
			s.play(user, "crew"+string(rune('a'+user)), i, 10*user+i, i+1, 100)
		}
	}
	watch(0, 5)
	watch(1, 4)
	watch(2, 3)
	watch(3, 3) // level with the third widest: in
	watch(4, 2)
	doc := buildMeta(t, s, 3, md)
	got := creatures(doc)["albatross"]
	if len(got) != 1 || got[0].N != 3 || *got[0].Of != 5 || got[0].Day != 32 || got[0].Held == nil || *got[0].Held != 4 {
		t.Fatalf("albatross for a tie: %+v", got)
	}
	if n := creatures(buildMeta(t, s, 4, md))["albatross"]; len(n) != 0 {
		t.Fatalf("albatross for the narrowest: %+v", n)
	}
	// It is given to a set number of crews, so the narwhal never stands for it
	if n := creatures(buildMeta(t, s, 0, md))["narwhal"]; len(n) != 0 {
		t.Fatalf("narwhal for the albatross: %+v", n)
	}
}
