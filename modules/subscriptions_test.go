package modules

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/analysis"
	"github.com/aunefyren/wrapperr/modules/subscriptions"
)

// A movie's details from Seerr, cut down to the watch providers (as Seerr maps TMDB's: a list of regions, each with
// flatrate and buy lists, either of which can be missing)
const seerrMovieDetails = `{"id":550,"title":"Fight Club","watchProviders":[
	{"iso_3166_1":"AD","link":"x","buy":[],"flatrate":[{"displayPriority":0,"id":8,"logoPath":"/a.png","name":"Netflix"}]},
	{"iso_3166_1":"AU","link":"x","buy":[{"id":2,"name":"Apple TV Store"}],"flatrate":[{"id":8,"name":"Netflix"},{"id":582,"name":"Paramount+ Amazon Channel"}]},
	{"iso_3166_1":"NZ","link":"x","buy":[{"id":2,"name":"Apple TV Store"}]}]}`

func TestParseWatchProviders(t *testing.T) {
	got, err := parseWatchProviders([]byte(seerrMovieDetails), "AU")
	want := []files.WatchProvider{{ID: 8, Name: "Netflix"}, {ID: 582, Name: "Paramount+ Amazon Channel"}}
	if err != nil || !reflect.DeepEqual(got, want) {
		t.Errorf("AU: %v %v", got, err)
	}
	for _, region := range []string{"NZ", "US"} { // no flatrate list; no entry for the region
		if got, err := parseWatchProviders([]byte(seerrMovieDetails), region); err != nil || len(got) != 0 {
			t.Errorf("%s: %v %v", region, got, err)
		}
	}
	if got, err := parseWatchProviders([]byte(`{"id":1}`), "AU"); err != nil || len(got) != 0 {
		t.Errorf("no watchProviders: %v %v", got, err)
	}
	if _, err := parseWatchProviders([]byte(`{"watchProviders":`), "AU"); err == nil {
		t.Error("broken JSON parsed")
	}
}

func TestSeerrWatchProviders(t *testing.T) {
	var paths []string
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		paths = append(paths, r.Method+" "+r.URL.Path)
		if r.Header.Get("X-Api-Key") != "test" {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		switch r.URL.Path {
		case "/api/v1/movie/550":
			w.Write([]byte(seerrMovieDetails))
		case "/api/v1/tv/1":
			w.WriteHeader(http.StatusNotFound)
			w.Write([]byte(`{"message":"Unable to retrieve series."}`))
		default:
			w.WriteHeader(http.StatusInternalServerError)
		}
	}))
	defer server.Close()
	config := seerrTestConfig(t, server.URL)
	now := time.Unix(1_800_000_000, 0)

	movie, err := seerrWatchProviders(config, "movie", 550, "AU", now)
	if err != nil || !movie.Found || movie.Region != "AU" || movie.Checked != now.Unix() || len(movie.Providers) != 2 {
		t.Errorf("movie: %+v %v", movie, err)
	}
	gone, err := seerrWatchProviders(config, "tv", 1, "AU", now)
	if err != nil || gone.Found || len(gone.Providers) != 0 {
		t.Errorf("a title TMDB doesn't know should be on no service: %+v %v", gone, err)
	}
	if _, err := seerrWatchProviders(config, "tv", 2, "AU", now); err == nil {
		t.Error("a server error should be an error")
	}
	want := []string{"GET /api/v1/movie/550", "GET /api/v1/tv/1", "GET /api/v1/tv/2"}
	if !reflect.DeepEqual(paths, want) {
		t.Errorf("asked %v, want %v (GET only)", paths, want)
	}
}

func TestProvidersStale(t *testing.T) {
	now := time.Unix(1_800_000_000, 0)
	day := int64(24 * 60 * 60)
	entry := func(age int64, region string) files.WatchProviders {
		return files.WatchProviders{Checked: now.Unix() - age, Region: region, Found: true}
	}
	cases := []struct {
		name   string
		entry  files.WatchProviders
		cached bool
		stale  bool
	}{
		{"never looked up", files.WatchProviders{}, false, true},
		{"looked up today", entry(60, "AU"), true, false},
		{"29 days ago", entry(29*day, "AU"), true, false},
		{"30 days ago", entry(30*day, "AU"), true, true},
		{"for another region", entry(60, "NZ"), true, true},
	}
	for _, c := range cases {
		if got := providersStale(c.entry, c.cached, "AU", now); got != c.stale {
			t.Errorf("%s: stale %v, want %v", c.name, got, c.stale)
		}
	}
}

func TestRefreshWatchProviders(t *testing.T) {
	saved := providersPause
	providersPause = 0
	defer func() { providersPause = saved }()
	now := func() time.Time { return time.Unix(1_800_000_000, 0) }
	wants := []providerWant{{"movie", 1}, {"movie", 2}, {"tv", 3}, {"tv", 4}, {"tv", 5}, {"tv", 6}}
	cached := map[string]files.WatchProviders{"movie:2": {Checked: now().Unix(), Region: "AU", Found: true}}

	var asked []string
	var stored map[string]files.WatchProviders
	save := func(batch map[string]files.WatchProviders) error {
		stored = batch
		return nil
	}
	fetched, err := refreshWatchProviders(wants, func(w providerWant, at time.Time) (files.WatchProviders, error) {
		asked = append(asked, w.key())
		return files.WatchProviders{Checked: at.Unix(), Region: "AU", Found: true}, nil
	}, "AU", cached, save, now)
	if err != nil || fetched != 5 || len(stored) != 5 || stored["movie:2"].Checked != 0 {
		t.Errorf("fetched %d (%v), stored %v", fetched, err, stored)
	}
	if len(asked) != 5 {
		t.Errorf("asked %v: the fresh one should be skipped", asked)
	}

	// Seerr failing: it stops after providersMaxFailures calls in a row
	asked = nil
	fetched, _ = refreshWatchProviders(wants, func(w providerWant, at time.Time) (files.WatchProviders, error) {
		asked = append(asked, w.key())
		return files.WatchProviders{}, errors.New("down")
	}, "AU", map[string]files.WatchProviders{}, save, now)
	if fetched != 0 || len(asked) != providersMaxFailures {
		t.Errorf("after failures: fetched %d, asked %v", fetched, asked)
	}
}

func TestSubscriptionStateFromPlays(t *testing.T) {
	sydney, err := time.LoadLocation("Australia/Sydney")
	if err != nil {
		t.Skip("no time zone data")
	}
	start := time.Date(2026, 1, 1, 0, 0, 0, 0, sydney)
	end := time.Date(2026, 12, 31, 23, 59, 0, 0, sydney)
	at := func(month time.Month, d int) int { return int(time.Date(2026, month, d, 20, 0, 0, 0, sydney).Unix()) }
	film := func(user, key, date int) models.TautulliEntry {
		return models.TautulliEntry{UserID: user, MediaType: "movie", Title: "Film", RatingKey: key, Date: date,
			PercentComplete: 90, Duration: 5400, TautulliServerHash: "s1"}
	}
	episode := func(user, show, key, date int) models.TautulliEntry {
		return models.TautulliEntry{UserID: user, MediaType: "episode", GrandparentTitle: "Show", GrandparentRatingKey: show,
			RatingKey: key, Date: date, PercentComplete: 90, Duration: 2700, TautulliServerHash: "s1"}
	}
	plays := []models.TautulliEntry{
		film(1, 10, int(start.Unix())-3600), // the last day of the year before: outside the period
		film(1, 11, int(start.Unix())+60),   // just inside: January
		episode(1, 30, 31, at(1, 20)),       // a show on two services, January
		episode(1, 30, 32, at(2, 3)),        // and February
		film(1, 12, at(2, 4)),               // no TMDB ID: on no service
		film(1, 13, at(2, 5)),               // no metadata yet: not known
		film(1, 14, at(3, 1)),               // on a service with no price only
		film(2, 11, at(3, 9)),               // someone else's
		film(1, 15, int(end.Unix())+3600),   // after the period
	}
	a := analysis.Analyse([]models.WrapperrDay{{Date: "2026-01-01", Data: plays}},
		analysis.Options{Start: start.Unix(), End: end.Unix(), ServerZone: sydney})

	meta := func(kind string, tmdb int) models.PlexMetadata {
		return models.PlexMetadata{MediaType: kind, TMDB: tmdb, IDs: true, Checked: 1}
	}
	metadata := map[string]models.PlexMetadata{
		files.MetadataKey("s1", 10): meta("movie", 110),
		files.MetadataKey("s1", 11): meta("movie", 111),
		files.MetadataKey("s1", 30): meta("show", 130),
		files.MetadataKey("s1", 12): meta("movie", 0),
		files.MetadataKey("s1", 14): meta("movie", 114),
	}
	found := func(providers ...files.WatchProvider) files.WatchProviders {
		return files.WatchProviders{Checked: 1, Region: "AU", Found: true, Providers: providers}
	}
	providers := map[string]files.WatchProviders{
		"movie:111": found(files.WatchProvider{ID: 8, Name: "Netflix"}),
		"tv:130":    found(files.WatchProvider{ID: 21, Name: "Stan"}, files.WatchProvider{ID: 1796, Name: "Netflix Standard with Ads"}),
		"movie:114": found(files.WatchProvider{ID: 1899, Name: "HBO Max"}, files.WatchProvider{ID: 135, Name: "ABC iview"}),
	}
	table := subscriptions.Table{Region: "AU", Currency: "$", Services: []subscriptions.Service{
		{Name: "Netflix", Monthly: 20.99, Providers: []int{8}},
		{Name: "Stan", Monthly: 17.99, Providers: []int{21}},
	}, Free: []int{135}}

	state := subscriptionState(a, metadata, providers, table, "AU")
	f := state.Figures[1]
	wantMonths := []subscriptions.Month{
		{Month: "2026-01", Cost: 20.99, Services: []string{"Netflix"}, Titles: 2}, // Netflix covers both the film and the show
		{Month: "2026-02", Cost: 17.99, Services: []string{"Stan"}, Titles: 1},    // the show alone: Stan is cheaper
	}
	if !reflect.DeepEqual(f.Months, wantMonths) {
		t.Errorf("months: %+v", f.Months)
	}
	if f.Total != 38.98 || f.Titles != 5 || f.Covered != 2 || f.Uncovered != 2 || f.Unknown != 1 || !f.Ready {
		t.Errorf("figure: %+v", f)
	}
	if other := state.Figures[2]; other.Total != 20.99 || len(other.Months) != 1 || other.Months[0].Month != "2026-03" {
		t.Errorf("the other account: %+v", other)
	}
	if state.Titles != 3 || state.LookedUp != 3 || state.NoTMDB != 1 || state.NoMetadata != 1 {
		t.Errorf("progress: %+v", state)
	}
	wantUnpriced := []subscriptions.Unpriced{{Name: "HBO Max", IDs: []int{1899}, Titles: 1}}
	if !reflect.DeepEqual(state.Unpriced, wantUnpriced) {
		t.Errorf("unpriced: %+v", state.Unpriced)
	}
	if !Shown(f) || Shown(subscriptions.Figure{Ready: true, Total: 0.4}) || Shown(subscriptions.Figure{Total: 50}) {
		t.Error("Shown")
	}
}
