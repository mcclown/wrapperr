package modules

import (
	"encoding/json"
	"errors"
	"log"
	"math"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/analysis"
	"github.com/aunefyren/wrapperr/modules/subscriptions"
	"github.com/aunefyren/wrapperr/modules/voyage"
)

// The subscription figures: for each account, roughly what the streaming subscriptions covering what it watched
// would have cost (see package subscriptions). Where each played title streams is looked up in Seerr by its TMDB ID
// (from the Plex metadata) in the background, a few a second, and kept in config/watch_providers.json; the figures
// are worked out from that cache only, so a title not looked up yet is left out until it is.

// How the watch providers are looked up
const (
	// providersMaxAge: a title is looked up again after this, as where it streams changes
	providersMaxAge = 30 * 24 * time.Hour
	// providersSaveEvery: looked up titles are saved this often, so a long first run isn't lost if it stops
	providersSaveEvery = 30 * time.Second
	// providersMaxFailures: the lookups stop until the next refresh after this many failed calls in a row
	providersMaxFailures = 3
	// providersRetry: a title Seerr answered with an error for is asked again after this
	providersRetry = 24 * time.Hour
	// providersEvery: a lookup run is started at most this often, unless asked for by the admin or new TMDB IDs
	providersEvery = 10 * time.Minute
)

// providersPause is the wait between Seerr calls, so a first run over a whole library doesn't hammer Seerr (or TMDB
// behind it)
var providersPause = 300 * time.Millisecond

// subscriptionsRegion is the region the figures are for
func subscriptionsRegion(config models.WrapperrConfig) string {
	return subscriptions.NormalRegion(config.SubscriptionsRegion)
}

// SubscriptionPrices are the price tables from config/subscription_prices.json, or the built-in ones when there is
// none or it can't be read, with why it can't (or "").
func SubscriptionPrices() (subscriptions.Prices, string) {
	raw, err := files.GetSubscriptionPrices()
	if err != nil {
		log.Println("Failed to read the subscription prices, using the built-in ones. Error: " + err.Error())
		return subscriptions.DefaultPrices(), "config/subscription_prices.json can't be read."
	}
	if raw == nil {
		return subscriptions.DefaultPrices(), ""
	}
	prices, err := subscriptions.ParsePrices(raw)
	if err != nil {
		log.Println("The subscription prices file is not valid, using the built-in prices. Error: " + err.Error())
		return subscriptions.DefaultPrices(), "config/subscription_prices.json isn't valid (" + err.Error() + "), so the built-in prices are used."
	}
	return prices, ""
}

// PricesError is a price table (or the prices file) the admin has to put right: its message is for them.
type PricesError struct{ Message string }

func (e *PricesError) Error() string { return e.Message }

// SaveSubscriptionTable saves a region's price table into config/subscription_prices.json (keeping the others).
func SaveSubscriptionTable(table subscriptions.Table) error {
	if err := table.Validate(); err != nil {
		return &PricesError{err.Error()}
	}
	prices := subscriptions.Prices{}
	if raw, err := files.GetSubscriptionPrices(); err != nil {
		return err
	} else if raw != nil {
		if prices, err = subscriptions.ParsePrices(raw); err != nil {
			// Its other regions' tables would be lost: leave it to be put right by hand
			return &PricesError{"config/subscription_prices.json isn't valid (" + err.Error() + "): put it right or delete it, then save again."}
		}
	}
	raw, err := json.MarshalIndent(prices.With(table), "", "    ")
	if err != nil {
		return err
	}
	return files.SaveSubscriptionPrices(raw)
}

// ---- Seerr's watch providers ---------------------------------------------------------------------------------

// seerrWatchReply is the part of Seerr's movie and TV details (GET /api/v1/movie/{tmdbId}, /api/v1/tv/{tmdbId})
// that says where a title streams: TMDB's watch providers, a list per region. Seerr passes on the subscription
// ("flatrate") and buy providers, not rent, free or ads-only ones.
type seerrWatchReply struct {
	WatchProviders []struct {
		Region   string `json:"iso_3166_1"`
		Flatrate []struct {
			ID   int    `json:"id"`
			Name string `json:"name"`
		} `json:"flatrate"`
	} `json:"watchProviders"`
}

// parseWatchProviders reads the subscription providers for a region from Seerr's reply: none when the region (or
// its flatrate list) is missing.
func parseWatchProviders(body []byte, region string) ([]files.WatchProvider, error) {
	var reply seerrWatchReply
	if err := json.Unmarshal(body, &reply); err != nil {
		return nil, errors.New("Failed to parse Seerr's watch providers.")
	}
	providers := []files.WatchProvider{}
	for _, entry := range reply.WatchProviders {
		if !strings.EqualFold(entry.Region, region) {
			continue
		}
		for _, p := range entry.Flatrate {
			if p.ID > 0 {
				providers = append(providers, files.WatchProvider{ID: p.ID, Name: p.Name})
			}
		}
	}
	return providers, nil
}

// seerrWatchProviders looks up where a title ("movie" or "tv", by TMDB ID) streams by subscription in a region.
func seerrWatchProviders(seerr models.SeerrConfig, kind string, tmdbID int, region string, now time.Time) (files.WatchProviders, error) {
	entry := files.WatchProviders{Checked: now.Unix(), Region: region, Providers: []files.WatchProvider{}}
	body, err := seerrGet(seerr, kind+"/"+strconv.Itoa(tmdbID), nil)
	var status *seerrStatusError
	if errors.As(err, &status) && status.notFound() {
		return entry, nil // TMDB doesn't know it: on no service
	} else if errors.As(err, &status) && status.seerr && status.code == http.StatusInternalServerError {
		// Seerr's own error for this title (TMDB couldn't give it): kept as failed, so it doesn't hold up the titles
		// after it. Other statuses (a bad key, throttling, Seerr down) are Seerr's, not the title's.
		entry.Failed = true
		return entry, err
	} else if err != nil {
		return entry, err
	}
	providers, err := parseWatchProviders(body, region)
	if err != nil {
		return entry, err
	}
	entry.Found, entry.Providers = true, providers
	return entry, nil
}

// providerWant is a title to look up: "movie" or "tv", and its TMDB ID
type providerWant struct {
	kind string
	tmdb int
}

func (w providerWant) key() string { return files.WatchProvidersKey(w.kind, w.tmdb) }

// titleWant is an analysis title's lookup, and whether its TMDB ID is known (false: its metadata hasn't been
// fetched with its GUIDs yet). A title known to have no TMDB ID has tmdb 0, as does one gone from Plex before its
// GUIDs were read (Plex can't be asked for them any more).
func titleWant(metadata map[string]models.PlexMetadata, title analysis.Title) (providerWant, bool) {
	kind := "tv"
	if title.Type == "movie" {
		kind = "movie"
	}
	entry, _, ok := TitleMetadata(metadata, title)
	if !ok || !entry.IDs {
		return providerWant{}, false
	}
	return providerWant{kind, entry.TMDB}, true
}

// titleGone reports a title Plex no longer knows under any of its keys whose TMDB ID was never read: it can't be
// looked up, so it is left out of the figure rather than holding it back. (Tautulli answers the same when Plex is
// briefly out of reach, so it may come back; it is left out until then.)
func titleGone(metadata map[string]models.PlexMetadata, title analysis.Title) bool {
	for _, key := range title.Keys {
		entry, found := metadata[files.MetadataKey(key.Server, key.RatingKey)]
		if !found || !entry.Missing || entry.IDs {
			return false
		}
	}
	return len(title.Keys) > 0
}

// providerWants are the played titles to look up, each once, most played (by accounts) first.
func providerWants(a analysis.Analysis, metadata map[string]models.PlexMetadata) []providerWant {
	accounts := map[int]map[int]bool{}
	for _, s := range a.Sessions {
		if accounts[s.Title] == nil {
			accounts[s.Title] = map[int]bool{}
		}
		accounts[s.Title][s.UserID] = true
	}
	reach := map[providerWant]int{}
	for t, title := range a.Titles {
		want, ok := titleWant(metadata, title)
		if ok && want.tmdb > 0 && len(accounts[t]) > reach[want] {
			reach[want] = len(accounts[t])
		}
	}
	wants := make([]providerWant, 0, len(reach))
	for want := range reach {
		wants = append(wants, want)
	}
	sort.Slice(wants, func(i, j int) bool {
		if reach[wants[i]] != reach[wants[j]] {
			return reach[wants[i]] > reach[wants[j]]
		}
		if wants[i].kind != wants[j].kind {
			return wants[i].kind < wants[j].kind
		}
		return wants[i].tmdb < wants[j].tmdb
	})
	return wants
}

// providersStale reports whether a title should be looked up (again): never looked up, looked up for another
// region, looked up providersMaxAge ago, or Seerr failed for it providersRetry ago.
func providersStale(entry files.WatchProviders, cached bool, region string, now time.Time) bool {
	age := now.Sub(time.Unix(entry.Checked, 0))
	return !cached || entry.Region != region || age >= providersMaxAge || (entry.Failed && age >= providersRetry)
}

// refreshWatchProviders looks up the wanted titles that are stale, saving as it goes. It stops after
// providersMaxFailures failed calls in a row.
func refreshWatchProviders(wants []providerWant, lookup func(providerWant, time.Time) (files.WatchProviders, error), region string,
	cached map[string]files.WatchProviders, save func(map[string]files.WatchProviders) error, now func() time.Time) (fetched int, err error) {
	batch := map[string]files.WatchProviders{}
	failures := 0
	lastSave := time.Now()
	for _, want := range wants {
		entry, ok := cached[want.key()]
		if !providersStale(entry, ok, region, now()) {
			continue
		}
		fresh, err := lookup(want, now())
		time.Sleep(providersPause)
		if fresh.Failed {
			// Asked again after providersRetry, and passed over until then. One looked up before keeps what was
			// found, to be asked again as soon.
			if ok && !entry.Failed && entry.Region == region {
				entry.Checked = now().Add(providersRetry - providersMaxAge).Unix()
				fresh = entry
			}
			batch[want.key()] = fresh
		}
		if err != nil {
			if failures++; failures >= providersMaxFailures {
				log.Println("Failed to look up where titles stream in Seerr, stopping until the next refresh. Error: " + err.Error())
				break
			}
			continue
		}
		failures = 0
		batch[want.key()] = fresh
		fetched++
		if time.Since(lastSave) >= providersSaveEvery {
			if err := save(batch); err != nil {
				return fetched, err
			}
			batch, lastSave = map[string]files.WatchProviders{}, time.Now()
		}
	}
	return fetched, save(batch)
}

// providersRefresh runs one lookup run at a time in the background; one asked for while it runs is run after it.
var providersRefresh struct {
	sync.Mutex
	running bool
	pending bool
	started time.Time
}

// RefreshWatchProvidersInBackground looks up where the played titles stream, for those not looked up yet (or long
// ago), without holding up the caller. It does nothing unless the subscription figures and Seerr are on, and starts
// a run at most every providersEvery unless forced (the admin's page, new TMDB IDs).
func RefreshWatchProvidersInBackground(config models.WrapperrConfig, force bool) {
	if !config.SubscriptionsEnabled || !config.SeerrConfig.SeerrEnabled {
		return
	}
	providersRefresh.Lock()
	defer providersRefresh.Unlock()
	if !force && time.Since(providersRefresh.started) < providersEvery {
		return // a run started lately (or still going) will do
	}
	providersRefresh.pending = true
	if providersRefresh.running {
		return
	}
	providersRefresh.running = true
	go func() {
		for {
			providersRefresh.Lock()
			if !providersRefresh.pending {
				providersRefresh.running = false
				providersRefresh.Unlock()
				return
			}
			providersRefresh.pending, providersRefresh.started = false, time.Now()
			providersRefresh.Unlock()
			lookUpWatchProviders()
		}
	}()
}

// RefreshSubscriptionMetadataInBackground fetches the Plex metadata (with the TMDB IDs) the figures need, for titles
// fetched before the IDs were kept, as the statistics do: for when the admin turns the figures on or opens their page.
func RefreshSubscriptionMetadataInBackground(config models.WrapperrConfig) {
	if !config.SubscriptionsEnabled || !config.UseCache {
		return
	}
	go func() {
		days, err := files.GetCache()
		if err != nil {
			log.Println("Failed to read the play cache for the Plex metadata. Error: " + err.Error())
			return
		}
		RefreshMetadataInBackground(days, config.TautulliConfig)
	}()
}

// WatchProvidersRefreshing reports whether a lookup run is going.
func WatchProvidersRefreshing() bool {
	providersRefresh.Lock()
	defer providersRefresh.Unlock()
	return providersRefresh.running
}

// lookUpWatchProviders is one lookup run, with the settings as they are now
func lookUpWatchProviders() {
	config, err := files.GetConfig()
	if err != nil || !config.SubscriptionsEnabled || !config.SeerrConfig.SeerrEnabled {
		return
	}
	start := time.Now()
	a, err := LoadAnalysis()
	if err != nil {
		log.Println("Failed to read the plays for the watch provider lookups. Error: " + err.Error())
		return
	}
	metadata, err := files.GetMetadata()
	if err != nil {
		log.Println("Failed to read the Plex metadata for the watch provider lookups. Error: " + err.Error())
		return
	}
	cached, err := files.GetWatchProviders()
	if err != nil {
		log.Println("Failed to read the watch providers. Error: " + err.Error())
		return
	}
	region := subscriptionsRegion(config)
	lookup := func(want providerWant, now time.Time) (files.WatchProviders, error) {
		return seerrWatchProviders(config.SeerrConfig, want.kind, want.tmdb, region, now)
	}
	fetched, err := refreshWatchProviders(providerWants(a, metadata), lookup, region, cached, files.UpdateWatchProviders, time.Now)
	if err != nil {
		log.Println("Failed to save the watch providers. Error: " + err.Error())
	} else if fetched > 0 {
		log.Println("Looked up where " + strconv.Itoa(fetched) + " titles stream in " + time.Since(start).Round(time.Second).String() + ".")
	}
}

// ---- The figures ---------------------------------------------------------------------------------------------

// SubscriptionState is everyone's figures and what the admin page shows about them, from the caches as they stand.
type SubscriptionState struct {
	Region   string
	Table    subscriptions.Table
	HasTable bool // there are prices for the region
	Figures  map[int]subscriptions.Figure
	Unpriced []subscriptions.Unpriced
	// Played titles (the analysis' titles): all of them, those looked up in Seerr, those without a TMDB ID (on no
	// service), those with no Plex metadata yet (not known), and those gone from Plex before their TMDB ID was read
	// (left out)
	Titles, LookedUp, NoTMDB, NoMetadata, Gone int
	// PricesProblem is why config/subscription_prices.json isn't used (the built-in prices are), or ""
	PricesProblem string
}

// subscriptionMemo keeps the state until anything it comes from changes
var subscriptionMemo struct {
	sync.Mutex
	fingerprint string
	state       *SubscriptionState
}

// subscriptionFingerprint changes whenever anything the figures come from does: the play cache, the metadata, the
// watch providers, the prices, the settings, the users (time zones, ignored), and for a dynamic period, the day.
func subscriptionFingerprint(config models.WrapperrConfig) (string, error) {
	digest, err := files.CacheDigest()
	if err != nil {
		return "", errors.New("Failed to read the play cache.")
	}
	users, err := files.GetUsers()
	if err != nil {
		return "", errors.New("Failed to get users.")
	}
	var people []string
	for _, user := range users {
		people = append(people, strconv.Itoa(user.UserID)+"="+user.Timezone+"/"+strconv.FormatBool(user.Ignore))
	}
	sort.Strings(people)
	day := ""
	if config.WrappedDynamic {
		day = time.Now().Format("2006-01-02")
	}
	return strings.Join([]string{digest, files.SubscriptionFileStamps(), strings.Join(people, ","), day, subscriptionsRegion(config)}, "|"), nil
}

// Subscriptions is everyone's subscription state, worked out again when anything it comes from has changed. a is
// the analysis when the caller has it already (nil reads it).
func Subscriptions(config models.WrapperrConfig, a *analysis.Analysis) (*SubscriptionState, error) {
	fingerprint, err := subscriptionFingerprint(config)
	if err != nil {
		return nil, err
	}
	subscriptionMemo.Lock()
	defer subscriptionMemo.Unlock()
	if subscriptionMemo.state != nil && subscriptionMemo.fingerprint == fingerprint {
		return subscriptionMemo.state, nil
	}
	if a == nil {
		loaded, err := LoadAnalysis()
		if err != nil {
			return nil, err
		}
		a = &loaded
	}
	metadata, err := files.GetMetadata()
	if err != nil {
		return nil, errors.New("Failed to read the Plex metadata.")
	}
	providers, err := files.GetWatchProviders()
	if err != nil {
		return nil, errors.New("Failed to read the watch providers.")
	}
	region := subscriptionsRegion(config)
	prices, problem := SubscriptionPrices()
	table, hasTable := prices.For(region)
	state := subscriptionState(*a, metadata, providers, table, region)
	state.HasTable, state.PricesProblem = hasTable, problem
	subscriptionMemo.fingerprint, subscriptionMemo.state = fingerprint, state
	return state, nil
}

// subscriptionState works out everyone's figures from the analysis and the caches.
func subscriptionState(a analysis.Analysis, metadata map[string]models.PlexMetadata, providers map[string]files.WatchProviders,
	table subscriptions.Table, region string) *SubscriptionState {
	state := &SubscriptionState{Region: region, Table: table, Figures: map[int]subscriptions.Figure{}, Unpriced: []subscriptions.Unpriced{}}
	resolver := subscriptions.NewResolver(table)

	played := map[int]bool{}
	for _, s := range a.Sessions {
		played[s.Title] = true
	}
	type known struct {
		services []int
		status   subscriptions.Status
	}
	lookups := make([]known, len(a.Titles))
	var seen [][]subscriptions.Provider
	counted := map[providerWant]bool{}
	for t := range played {
		state.Titles++
		want, ok := titleWant(metadata, a.Titles[t])
		switch {
		case !ok && titleGone(metadata, a.Titles[t]):
			state.Gone++
			lookups[t] = known{nil, subscriptions.Gone}
			continue
		case !ok:
			state.NoMetadata++
			continue
		case want.tmdb == 0:
			state.NoTMDB++
			lookups[t] = known{nil, subscriptions.Known} // no TMDB ID: on no service, as far as can be told
			continue
		}
		entry, ok := providers[want.key()]
		if !ok || entry.Region != region || entry.Failed {
			continue // not looked up yet
		}
		state.LookedUp++
		list := make([]subscriptions.Provider, 0, len(entry.Providers))
		for _, p := range entry.Providers {
			list = append(list, subscriptions.Provider{ID: p.ID, Name: p.Name})
		}
		if !counted[want] { // a title on two servers is one title to the unpriced list
			counted[want] = true
			seen = append(seen, list)
		}
		lookups[t] = known{resolver.Services(list), subscriptions.Known}
	}
	state.Unpriced = resolver.UnpricedProviders(seen)

	plays := map[int][]subscriptions.Play{}
	for _, s := range a.Sessions {
		plays[s.UserID] = append(plays[s.UserID], subscriptions.Play{Title: s.Title, Start: s.Start, Minutes: s.Minutes})
	}
	zone := a.First.Location()
	lookup := func(t int) ([]int, subscriptions.Status) { return lookups[t].services, lookups[t].status }
	for user, list := range plays {
		state.Figures[user] = subscriptions.Compute(list, lookup, table, zone)
	}
	return state
}

// Shown reports whether a figure is worth showing to its account: most of its titles known, and something to pay.
func Shown(figure subscriptions.Figure) bool {
	return figure.Ready && math.Round(figure.Total) >= 1
}

// SubscriptionsShown reports whether accounts are shown their figures: the figures are on, and Plex Auth is (without
// it, anyone could ask for anyone's by username).
func SubscriptionsShown(config models.WrapperrConfig) bool {
	return config.SubscriptionsEnabled && config.PlexAuth
}

// UserSubscriptions is an account's figure for its pages, or nil when the figures aren't shown (SubscriptionsShown),
// the region has no prices, or the figure isn't ready to show.
func UserSubscriptions(userID int, config models.WrapperrConfig, a *analysis.Analysis) *models.WrapperrSubscriptions {
	if !SubscriptionsShown(config) {
		return nil
	}
	state, err := Subscriptions(config, a)
	if err != nil {
		log.Println("Failed to work out the subscription figures. Error: " + err.Error())
		return nil
	}
	figure, ok := state.Figures[userID]
	if !ok || !state.HasTable || !Shown(figure) {
		return nil
	}
	out := &models.WrapperrSubscriptions{Currency: figure.Currency, Total: int(math.Round(figure.Total)),
		Services: []models.WrapperrSubscriptionService{}, Months: []models.WrapperrSubscriptionMonth{},
		Covered: figure.Covered, Uncovered: figure.Uncovered, Checked: state.Table.Checked, Region: state.Region}
	for _, s := range figure.Services {
		out.Services = append(out.Services, models.WrapperrSubscriptionService{Name: s.Name, Months: s.Months})
	}
	for _, m := range figure.Months {
		out.Months = append(out.Months, models.WrapperrSubscriptionMonth{Month: m.Month, Services: m.Services})
	}
	return out
}

// voyagePlunder is an account's figure for its voyage, or nil without one to show.
func voyagePlunder(userID int, config models.WrapperrConfig, a *analysis.Analysis) *voyage.Plunder {
	figure := UserSubscriptions(userID, config, a)
	if figure == nil {
		return nil
	}
	plunder := &voyage.Plunder{Currency: figure.Currency, Total: figure.Total, Services: []voyage.PlunderService{}, Uncovered: figure.Uncovered}
	for _, s := range figure.Services {
		plunder.Services = append(plunder.Services, voyage.PlunderService{Name: s.Name, Months: s.Months})
	}
	return plunder
}
