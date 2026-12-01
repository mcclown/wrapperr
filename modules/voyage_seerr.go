package modules

import (
	"crypto/sha256"
	"encoding/hex"
	"log"
	"strconv"
	"sync"
	"time"

	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/analysis"
	"github.com/aunefyren/wrapperr/modules/voyage"
)

// voyageSeerrTTL is how long the voyage keeps Seerr's requests before asking again
const voyageSeerrTTL = 10 * time.Minute

// voyageSeerr keeps the period's Seerr requests for the voyage's request scenes, fetched at most every
// voyageSeerrTTL. A failed fetch keeps what was had before (or nothing), so a voyage is still built without Seerr.
var voyageSeerr = struct {
	sync.Mutex
	at       time.Time
	key      string // the settings they were fetched with
	requests []models.SeerrRequest
}{}

// voyageSeerrRequests are the period's Seerr requests, or nil when Seerr is off or can't be reached.
func voyageSeerrRequests(config models.WrapperrConfig) []models.SeerrRequest {
	seerr := config.SeerrConfig
	if !seerr.SeerrEnabled {
		return nil
	}
	start := voyageSeerrStart(config)
	key := seerr.SeerrIP + "|" + strconv.Itoa(seerr.SeerrPort) + "|" + seerr.SeerrRoot + "|" + strconv.FormatBool(seerr.SeerrHttps) + "|" +
		strconv.FormatInt(start.Unix(), 10)
	voyageSeerr.Lock()
	defer voyageSeerr.Unlock()
	if voyageSeerr.key == key && time.Since(voyageSeerr.at) < voyageSeerrTTL {
		return voyageSeerr.requests
	}
	requests, err := SeerrGetRequests(seerr, start)
	if err != nil {
		log.Println("Failed to get Seerr requests for the voyage, sailing on without them. Error: " + err.Error())
		if voyageSeerr.key != key {
			voyageSeerr.requests = nil
		}
	} else {
		voyageSeerr.requests = requests
	}
	voyageSeerr.at, voyageSeerr.key = time.Now(), key
	return voyageSeerr.requests
}

// voyageSeerrStart is when the requests the voyage reads start: the period's start (a dynamic period's to the day,
// a day early, so it doesn't change by the second)
func voyageSeerrStart(config models.WrapperrConfig) time.Time {
	if !config.WrappedDynamic {
		return time.Unix(int64(config.WrappedStart), 0)
	}
	now := time.Now()
	return time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC).AddDate(0, 0, -config.WrappedDynamicDays-1)
}

// seerrDigest changes whenever the requests the voyage reads do: a new request, a status, an arrival.
func seerrDigest(requests []models.SeerrRequest) string {
	if requests == nil {
		return "-"
	}
	hash := sha256.New()
	for _, r := range requests {
		arrived := int64(0)
		if r.Media.MediaAddedAt != nil {
			arrived = r.Media.MediaAddedAt.Unix()
		}
		key := ""
		if r.Media.RatingKey != nil {
			key = *r.Media.RatingKey
		}
		hash.Write([]byte(strconv.Itoa(r.ID) + "/" + strconv.Itoa(r.Media.Status) + "/" + strconv.FormatInt(arrived, 10) + "/" + key + ";"))
	}
	return hex.EncodeToString(hash.Sum(nil))
}

// voyageRequests turns Seerr's requests into the voyage's: each requester as a Plex user (requesters Wrapperr can't
// match, and ignored users, are left out) and each title as the analysis's, by its Plex rating key.
func voyageRequests(requests []models.SeerrRequest, users []models.WrapperrUser, a analysis.Analysis) []voyage.Request {
	if requests == nil {
		return nil
	}
	byKey := map[int]int{}
	for i, t := range a.Titles {
		for _, k := range t.Keys {
			if _, ok := byKey[k.RatingKey]; !ok {
				byKey[k.RatingKey] = i
			}
		}
	}
	resolver := newRequesterResolver(users)
	known := map[int]bool{}
	for _, u := range users {
		known[u.UserID] = true
	}
	out := []voyage.Request{}
	for _, r := range requests {
		user, ignored := resolver.resolve(r.RequestedBy)
		if ignored || user.UserID <= 0 || !known[user.UserID] {
			continue
		}
		title := -1
		if r.Media.RatingKey != nil {
			if key, err := strconv.Atoi(*r.Media.RatingKey); err == nil {
				if t, ok := byKey[key]; ok {
					title = t
				}
			}
		}
		q := voyage.Request{UserID: user.UserID, Title: title, Asked: r.CreatedAt.Unix(), Show: r.Media.MediaType == "tv"}
		if r.Media.MediaAddedAt != nil && (r.Media.Status == 4 || r.Media.Status == 5) {
			q.Arrived = r.Media.MediaAddedAt.Unix()
		}
		out = append(out, q)
	}
	return out
}
