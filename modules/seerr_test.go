package modules

import (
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
