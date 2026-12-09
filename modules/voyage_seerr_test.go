package modules

import (
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/analysis"
)

func TestVoyageRequestsMatchUsersAndTitles(t *testing.T) {
	a := analysis.Analysis{Titles: []analysis.Title{
		{Name: "Film", Type: "movie", Keys: []analysis.Key{{Server: "s1", RatingKey: 101}}},
		{Name: "Show", Type: "show", Keys: []analysis.Key{{Server: "s1", RatingKey: 202}}},
	}}
	users := []models.WrapperrUser{{UserID: 7, User: "asker"}, {UserID: 8, User: "quiet", Ignore: true}}
	key := func(k string) *string { return &k }
	plex := func(id int) *int { return &id }
	asked := time.Date(2026, 3, 1, 10, 0, 0, 0, time.UTC)
	arrived := asked.Add(48 * time.Hour)
	requests := []models.SeerrRequest{
		{ID: 1, CreatedAt: asked, RequestedBy: models.SeerrUser{ID: 70, PlexID: plex(7)},
			Media: models.SeerrMedia{MediaType: "movie", RatingKey: key("101"), Status: 5, MediaAddedAt: &arrived}},
		{ID: 2, CreatedAt: asked, RequestedBy: models.SeerrUser{ID: 70, PlexID: plex(7)},
			Media: models.SeerrMedia{MediaType: "tv", RatingKey: key("202"), Status: 3, MediaAddedAt: &arrived}}, // still processing
		{ID: 3, CreatedAt: asked, RequestedBy: models.SeerrUser{ID: 70, PlexID: plex(7)},
			Media: models.SeerrMedia{MediaType: "movie"}}, // not in Plex yet: no rating key
		{ID: 4, CreatedAt: asked, RequestedBy: models.SeerrUser{ID: 80, PlexID: plex(8)},
			Media: models.SeerrMedia{MediaType: "movie", RatingKey: key("101"), Status: 5, MediaAddedAt: &arrived}}, // an ignored user
		{ID: 5, CreatedAt: asked, RequestedBy: models.SeerrUser{ID: 90, DisplayName: "Stranger"},
			Media: models.SeerrMedia{MediaType: "movie", RatingKey: key("101"), Status: 5, MediaAddedAt: &arrived}}, // nobody Wrapperr knows
	}
	got := voyageRequests(requests, users, a)
	if len(got) != 3 {
		t.Fatalf("requests %+v, want the asker's three", got)
	}
	if got[0].UserID != 7 || got[0].Title != 0 || got[0].Asked != asked.Unix() || got[0].Arrived != arrived.Unix() || got[0].Show {
		t.Fatalf("film request: %+v", got[0])
	}
	if got[1].Title != 1 || got[1].Arrived != 0 || !got[1].Show {
		t.Fatalf("processing show: %+v", got[1])
	}
	if got[2].Title != -1 || got[2].Arrived != 0 {
		t.Fatalf("request not in Plex: %+v", got[2])
	}
	// The same rating key for different titles on two servers is ambiguous: left unmatched
	a.Titles = append(a.Titles, analysis.Title{Name: "Other", Type: "movie", Keys: []analysis.Key{{Server: "s2", RatingKey: 101}}})
	if got := voyageRequests(requests[:1], users, a); len(got) != 1 || got[0].Title != -1 {
		t.Fatalf("ambiguous key: %+v", got)
	}
	if voyageRequests(nil, users, a) != nil {
		t.Fatal("no Seerr gave requests")
	}
}
