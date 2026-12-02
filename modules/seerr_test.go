package modules

import (
	"net/http"
	"net/http/httptest"
	"net/url"
	"strconv"
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/models"
)

func TestFirstRequests(t *testing.T) {
	day := func(d int) time.Time { return time.Date(2026, 1, d, 0, 0, 0, 0, time.UTC) }
	seasons := func(numbers ...int) []models.SeerrRequestSeason {
		out := []models.SeerrRequestSeason{}
		for _, n := range numbers {
			out = append(out, models.SeerrRequestSeason{SeasonNumber: n})
		}
		return out
	}
	movie := models.SeerrMedia{ID: 1, MediaType: "movie", TmdbID: 100}
	show := models.SeerrMedia{ID: 2, MediaType: "tv", TmdbID: 200}
	other := models.SeerrMedia{ID: 3, MediaType: "tv", TmdbID: 100} // a show with a movie's TMDB ID is another title
	requests := []models.SeerrRequest{                              // newest first, as Seerr gives them
		{ID: 10, CreatedAt: day(10), Media: models.SeerrMedia{ID: 4, MediaType: "tv", TmdbID: 300}}, // a whole show, its first: kept
		{ID: 9, CreatedAt: day(9), Media: show},                                                     // the whole show, after some seasons: dropped
		{ID: 8, CreatedAt: day(8), Media: show, Seasons: seasons(2, 3)},                             // season 2 again, and season 3: counts for season 3
		{ID: 7, CreatedAt: day(7), Media: show, Seasons: seasons(1)},                                // season 1 again: dropped
		{ID: 6, CreatedAt: day(6), Media: other, Seasons: seasons(1)},
		{ID: 5, CreatedAt: day(5), Media: movie, Is4k: true}, // the same movie in 4K: dropped
		{ID: 4, CreatedAt: day(4), Media: show, Seasons: seasons(1, 2)},
		{ID: 3, CreatedAt: day(3), Media: movie}, // asked again after a copy was deleted: dropped
		{ID: 2, CreatedAt: day(2), Media: movie},
	}
	got := firstRequests(requests)
	want := map[int][]int{10: nil, 8: {3}, 6: {1}, 4: {1, 2}, 2: nil}
	if len(got) != len(want) {
		t.Fatalf("kept %d requests, want %d: %+v", len(got), len(want), got)
	}
	for i, r := range got {
		if i > 0 && got[i-1].ID < r.ID {
			t.Errorf("order changed: %d before %d", got[i-1].ID, r.ID)
		}
		seasonsWanted, ok := want[r.ID]
		if !ok {
			t.Errorf("request %d kept, want it dropped", r.ID)
			continue
		}
		if len(r.Seasons) != len(seasonsWanted) {
			t.Errorf("request %d counts for %+v, want seasons %v", r.ID, r.Seasons, seasonsWanted)
			continue
		}
		for j, s := range r.Seasons {
			if s.SeasonNumber != seasonsWanted[j] {
				t.Errorf("request %d counts for %+v, want seasons %v", r.ID, r.Seasons, seasonsWanted)
			}
		}
	}
	if len(requests[2].Seasons) != 2 {
		t.Error("the requests given were changed")
	}
}

func TestFirstRequestsDeclinedSeasonlessAndUnknown(t *testing.T) {
	day := func(d int) time.Time { return time.Date(2026, 1, d, 0, 0, 0, 0, time.UTC) }
	movie := models.SeerrMedia{ID: 1, MediaType: "movie", TmdbID: 100}
	show := models.SeerrMedia{ID: 2, MediaType: "tv", TmdbID: 200}
	requests := []models.SeerrRequest{
		{ID: 8, CreatedAt: day(8), Media: show},                                                          // no season again: dropped
		{ID: 7, CreatedAt: day(7), Media: show, Seasons: []models.SeerrRequestSeason{{SeasonNumber: 2}}}, // after one naming no season: kept
		{ID: 6, CreatedAt: day(6), Media: show},                                                          // no season, the show's first: kept
		{ID: 5, CreatedAt: day(5), Media: models.SeerrMedia{}},                                           // no title known: its own
		{ID: 4, CreatedAt: day(4), Media: models.SeerrMedia{}},                                           // no title known: its own
		{ID: 3, CreatedAt: day(3), Media: movie, Status: seerrRequestDeclined},                           // declined after the approved one: a repeat
		{ID: 2, CreatedAt: day(2), Media: movie},                                                         // approved after a declined one: kept
		{ID: 1, CreatedAt: day(1), Media: movie, Status: seerrRequestDeclined},                           // declined: kept, but asks for nothing
	}
	want := map[int]bool{7: true, 6: true, 5: true, 4: true, 2: true, 1: true}
	got := firstRequests(requests)
	if len(got) != len(want) {
		t.Fatalf("kept %d requests, want %d: %+v", len(got), len(want), got)
	}
	for _, r := range got {
		if !want[r.ID] {
			t.Errorf("request %d kept, want it dropped", r.ID)
		}
	}
}

func TestSeerrAllRequestsKeepsEachOnceAndNeedsTheWhole(t *testing.T) {
	// Two pages where the second repeats the first's last request, as when one is made while paging
	page := func(ids ...int) string {
		out := `{"pageInfo":{"results":3},"results":[`
		for i, id := range ids {
			if i > 0 {
				out += ","
			}
			out += `{"id":` + strconv.Itoa(id) + `,"createdAt":"2026-01-01T00:00:00Z","media":{"mediaType":"movie","tmdbId":` + strconv.Itoa(id) + `}}`
		}
		return out + "]}"
	}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("skip") == "0" {
			w.Write([]byte(page(3, 2)))
		} else {
			w.Write([]byte(page(2, 1)))
		}
	}))
	defer server.Close()
	config := seerrTestConfig(t, server.URL)
	requests, err := seerrAllRequestsPaged(config, 2, 10)
	if err != nil {
		t.Fatal(err)
	}
	if len(requests) != 3 {
		t.Fatalf("got %d requests, want 3 (each once): %+v", len(requests), requests)
	}
	if _, err := seerrAllRequestsPaged(config, 2, 1); err == nil {
		t.Error("ran out of pages without an error")
	}
}

// seerrTestConfig points Seerr's settings at a test server
func seerrTestConfig(t *testing.T, address string) models.SeerrConfig {
	u, err := url.Parse(address)
	if err != nil {
		t.Fatal(err)
	}
	port, _ := strconv.Atoi(u.Port())
	return models.SeerrConfig{SeerrEnabled: true, SeerrIP: u.Hostname(), SeerrPort: port, SeerrApiKey: "test"}
}
