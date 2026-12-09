package modules

import (
	"errors"
	"log"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/analysis"
	"github.com/aunefyren/wrapperr/modules/voyage"
)

// voyages keeps what voyages are built from (the analysis of everyone's plays, the metadata and the events) and
// each account's built voyage, until anything they come from changes. The analysis is read once per change and
// shared (other requests wait while it is read); building one account's voyage from it takes milliseconds.
var voyages = struct {
	sync.Mutex
	fingerprint string
	sea         *voyageSources
	built       map[int]builtVoyage
}{built: map[int]builtVoyage{}}

type voyageSources struct {
	analysis analysis.Analysis
	metadata map[string]models.PlexMetadata
	events   voyage.Events
	inactive map[int]bool
	requests []voyage.Request // everyone's Seerr requests (nil without Seerr)
	rules    voyage.Rules
	fleet    *voyage.Fleet // everyone's sightings, for the rarity counts and the narwhal
}

type builtVoyage struct {
	document voyage.Document
	images   []voyage.Image
}

// VoyageForUser is an account's voyage document, built from the play cache as it stands (callers refresh it first).
// It returns voyage.ErrNoSessions for an account with nothing played in the period.
func VoyageForUser(userID int, config models.WrapperrConfig) (voyage.Document, error) {
	built, err := buildVoyage(userID, config)
	if err != nil {
		return voyage.Document{}, err
	}
	// Posters and backdrops download in the background; the queue skips those already cached
	if config.WrapperrCustomize.EnablePosters {
		refs := make([]files.PosterReference, 0, len(built.images))
		for _, image := range built.images {
			refs = append(refs, image.Ref())
		}
		files.EnqueuePosters(refs, config.TautulliConfig, config.WrapperrCustomize.PosterCacheMaxAgeDays)
	}
	return built.document, nil
}

// buildVoyage is an account's voyage and the images it points at, kept until anything it comes from changes.
func buildVoyage(userID int, config models.WrapperrConfig) (builtVoyage, error) {
	// The events file is created first, so its stamp is in the fingerprint from the start
	files.GetVoyageEvents(voyage.DefaultEvents)
	voyageSeerrRequests(config) // before the lock: the only wait on Seerr is its very first fetch
	voyages.Lock()
	sea, err := currentSea(config, voyageSeerrCopy(config)) // the newest copy, read under the lock
	if err != nil {
		voyages.Unlock()
		return builtVoyage{}, err
	}
	built, err := builtFrom(sea, userID, config)
	voyages.Unlock()
	if err != nil {
		return builtVoyage{}, err
	}
	// The year's plunder goes in as the voyage is served, outside the lock: its figure changes as titles are looked
	// up, more often than the voyage itself (the sea is never changed once made, so it can be read here)
	built.document = voyage.WithPlunder(built.document, voyagePlunder(userID, config, &sea.analysis))
	return built, nil
}

// builtFrom is an account's voyage from the current sources, built if it isn't kept yet. The caller holds voyages'
// lock.
func builtFrom(sea *voyageSources, userID int, config models.WrapperrConfig) (builtVoyage, error) {
	built, ok := voyages.built[userID]
	if !ok {
		document, images, err := voyage.Build(voyage.Input{
			Analysis: sea.analysis,
			UserID:   userID,
			Metadata: func(title analysis.Title) (models.PlexMetadata, analysis.Key, bool) {
				return TitleMetadata(sea.metadata, title)
			},
			Events:    sea.events,
			Inactive:  sea.inactive,
			Rules:     sea.rules,
			Fleet:     sea.fleet,
			Requests:  sea.requests,
			Generated: time.Now(),
			ImageBase: voyageImageBase(config),
			Images:    config.WrapperrCustomize.EnablePosters,
		})
		if err != nil {
			return builtVoyage{}, err
		}
		built = builtVoyage{document: document, images: images}
		voyages.built[userID] = built
	}
	return built, nil
}

// currentSea is what voyages are built from, read again if anything it comes from has changed. The caller holds
// voyages' lock, so requests can't overwrite each other's newer state with an older fingerprint.
func currentSea(config models.WrapperrConfig, seerr []models.SeerrRequest) (*voyageSources, error) {
	fingerprint, users, err := voyageFingerprint(config, seerr)
	if err != nil {
		return nil, err
	}
	if voyages.sea == nil || voyages.fingerprint != fingerprint {
		// Read after the fingerprint: a file changed in between is read as it is now, and seen as changed next time
		events := voyageEvents()
		a, err := LoadAnalysis()
		if err != nil {
			return nil, err
		}
		metadata, err := files.GetMetadata()
		if err != nil {
			log.Println("Failed to read Plex metadata, building voyages without it. Error: " + err.Error())
			metadata = map[string]models.PlexMetadata{}
		}
		inactive := map[int]bool{}
		for _, user := range users {
			if !user.Active {
				inactive[user.UserID] = true
			}
		}
		rules := VoyageRules()
		requests := voyageRequests(seerr, users, a)
		fleet := voyage.NewFleet(a, func(title analysis.Title) (models.PlexMetadata, analysis.Key, bool) {
			return TitleMetadata(metadata, title)
		}, inactive, rules, requests)
		voyages.sea = &voyageSources{analysis: a, metadata: metadata, events: events, inactive: inactive, requests: requests, rules: rules, fleet: fleet}
		voyages.fingerprint, voyages.built = fingerprint, map[int]builtVoyage{}
	}
	return voyages.sea, nil
}

// voyageEvents reads config/voyage_events.json (creating it from the built-in events), or the built-in events
// when it can't be read.
func voyageEvents() voyage.Events {
	raw, err := files.GetVoyageEvents(voyage.DefaultEvents)
	if err != nil {
		log.Println("Failed to read the voyage events, using the built-in ones. Error: " + err.Error())
		raw = voyage.DefaultEvents
	}
	events, err := voyage.ParseEvents(raw)
	if err != nil {
		log.Println("The voyage events file is not valid JSON, using the built-in events. Error: " + err.Error())
		events, _ = voyage.ParseEvents(voyage.DefaultEvents)
	}
	return events
}

// VoyageRules are the voyage's rules from config/voyage_rules.json, or the defaults when there is none (or it
// can't be read).
func VoyageRules() voyage.Rules {
	raw, err := files.GetVoyageRules()
	if err != nil {
		log.Println("Failed to read the voyage rules, using the defaults. Error: " + err.Error())
		return voyage.DefaultRules
	}
	rules, err := voyage.ParseRules(raw)
	if err != nil {
		log.Println("The voyage rules file is not valid JSON, using the defaults. Error: " + err.Error())
	}
	return rules
}

// voyageImageBase is the poster route, from the site root
func voyageImageBase(config models.WrapperrConfig) string {
	root := strings.Trim(config.WrapperrRoot, "/")
	if root != "" {
		root = "/" + root
	}
	return root + "/api/get/poster/"
}

// voyageFingerprint changes whenever anything voyages are built from does: the play cache's contents, the Plex
// metadata, the events, the settings, each account's time zone and whether it is ignored or active, and for a
// dynamic period, the day in Wrapperr's time zone. It also returns the users it read.
func voyageFingerprint(config models.WrapperrConfig, seerr []models.SeerrRequest) (string, []models.WrapperrUser, error) {
	digest, err := files.CacheDigest()
	if err != nil {
		return "", nil, errors.New("Failed to read the play cache.")
	}
	users, err := files.GetUsers()
	if err != nil {
		return "", nil, errors.New("Failed to get users.")
	}
	var people []string
	for _, user := range users {
		people = append(people, strconv.Itoa(user.UserID)+"="+user.Timezone+"/"+strconv.FormatBool(user.Ignore)+"/"+strconv.FormatBool(user.Active))
	}
	sort.Strings(people)
	day := ""
	if config.WrappedDynamic {
		zone, err := time.LoadLocation(config.Timezone)
		if err != nil {
			zone = time.UTC
		}
		day = time.Now().In(zone).Format("2006-01-02")
	}
	return strings.Join([]string{digest, files.VoyageFileStamps(), strings.Join(people, ","), day, seerrDigest(seerr),
		voyageImageBase(config), strconv.FormatBool(config.WrapperrCustomize.EnablePosters)}, "|"), users, nil
}
