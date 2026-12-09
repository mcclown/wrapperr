package modules

import (
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/utilities"
)

// Number of requests asked for per page when paging through Seerr requests
const seerrPageSize = 100

// Upper bound on pages fetched, so a misbehaving server cannot keep us looping
const seerrMaxPages = 1000

// Client used for all Seerr API calls. Redirects are not followed, so a Seerr
// host cannot bounce the request (and the API key header that goes with it) on
// to a server the administrator did not configure.
var seerrClient = &http.Client{
	Timeout: 30 * time.Second,
	CheckRedirect: func(req *http.Request, via []*http.Request) error {
		return http.ErrUseLastResponse
	},
}

// Builds the URL for a Seerr API endpoint below /api/v1. Query parameters are
// escaped by net/url rather than concatenated.
func buildSeerrAPIURL(seerrConfig models.SeerrConfig, endpoint string, parameters url.Values) (string, error) {
	baseURLString, err := utilities.BuildURL(seerrConfig.SeerrPort, seerrConfig.SeerrIP, seerrConfig.SeerrHttps, seerrConfig.SeerrRoot)
	if err != nil {
		return "", err
	}

	baseURL, err := url.Parse(baseURLString)
	if err != nil {
		return "", errors.New("Failed to parse Seerr connection URL.")
	}

	apiURL := baseURL.JoinPath("api", "v1", endpoint)
	if parameters != nil {
		apiURL.RawQuery = parameters.Encode()
	}

	return apiURL.String(), nil
}

// Performs an authenticated GET against the Seerr API and returns the body.
func seerrGet(seerrConfig models.SeerrConfig, endpoint string, parameters url.Values) ([]byte, error) {
	urlString, err := buildSeerrAPIURL(seerrConfig, endpoint, parameters)
	if err != nil {
		log.Println("Failed to build Seerr connection URL. Error: " + err.Error())
		return nil, errors.New("Failed to build Seerr connection URL.")
	}

	req, err := http.NewRequest("GET", urlString, nil)
	if err != nil {
		log.Println("Failed to create Seerr request. Error: " + err.Error())
		return nil, errors.New("Failed to create Seerr request.")
	}

	req.Header.Add("Accept", "application/json")
	req.Header.Add("X-Api-Key", seerrConfig.SeerrApiKey)

	res, err := seerrClient.Do(req)
	if err != nil {
		errString := strings.Replace(err.Error(), seerrConfig.SeerrApiKey, "REDACTED", -1)
		log.Println("Failed to reach Seerr server. Error: " + errString)
		return nil, errors.New("Failed to reach Seerr server. Error: " + errString)
	}

	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		log.Println("Failed to read Seerr server response. Error: " + err.Error())
		return nil, errors.New("Failed to read Seerr response.")
	} else if res.StatusCode != 200 {
		reply := &seerrStatusError{code: res.StatusCode, seerr: json.Valid(body)}
		if reply.notFound() && (strings.HasPrefix(endpoint, "movie/") || strings.HasPrefix(endpoint, "tv/")) {
			return nil, reply // a title TMDB doesn't know: expected, and not worth a log line each
		}
		// Do not reflect the upstream response body back to the caller
		log.Println("Seerr server responded with status code: " + strconv.Itoa(res.StatusCode))
		return nil, reply
	}

	return body, nil
}

// seerrStatusError is Seerr answering with a status other than 200. seerr says the body was JSON, as Seerr's own
// errors are; a proxy in front of it (or a wrong base path) answers with a page instead.
type seerrStatusError struct {
	code  int
	seerr bool
}

func (e *seerrStatusError) Error() string {
	return "Seerr server responded with status code " + strconv.Itoa(e.code) + "."
}

// notFound is Seerr's own 404: for a title, that TMDB has no such ID
func (e *seerrStatusError) notFound() bool { return e.code == http.StatusNotFound && e.seerr }

// Verifies that Seerr can be reached and that the API key is accepted.
func SeerrTestConnection(seerrConfig models.SeerrConfig) (bool, error) {
	body, err := seerrGet(seerrConfig, "auth/me", nil)
	if err != nil {
		return false, err
	}

	var user models.SeerrUser
	if err := json.Unmarshal(body, &user); err != nil {
		log.Println("Failed to parse Seerr response. Error: " + err.Error())
		return false, errors.New("Failed to parse Seerr response.")
	}

	return user.ID != 0, nil
}

// Retrieves the first requests (see firstRequests) created at or after the given start time, newest first. Every
// request since the server began is read, so a request asked again in the period for something asked before it is
// known to be a repeat.
func SeerrGetRequests(seerrConfig models.SeerrConfig, start time.Time) ([]models.SeerrRequest, error) {
	all, err := seerrHistoryRequests(seerrConfig)
	if err != nil {
		return nil, err
	}
	requests := []models.SeerrRequest{}
	for _, request := range firstRequests(all) {
		if !request.CreatedAt.Before(start) {
			requests = append(requests, request)
		}
	}
	return requests, nil
}

// How long Seerr's request history is kept before it is read again
const seerrHistoryTTL = 5 * time.Minute

// seerrHistory keeps Seerr's whole request history for seerrHistoryTTL, shared by everyone who asks for requests (each
// wrapped page, and the voyage), so the history isn't read again for each of them. One read runs at a time: whoever
// asks while it runs waits for it and gets its result.
var seerrHistory = struct {
	sync.Mutex
	at       time.Time
	key      string // the settings it was read with
	requests []models.SeerrRequest
}{}

// seerrHistoryRequests is Seerr's whole request history, newest first, read again once it is seerrHistoryTTL old or
// the settings have changed. Callers mustn't change it.
func seerrHistoryRequests(seerrConfig models.SeerrConfig) ([]models.SeerrRequest, error) {
	key := seerrConfig.SeerrIP + "|" + strconv.Itoa(seerrConfig.SeerrPort) + "|" + seerrConfig.SeerrRoot + "|" +
		strconv.FormatBool(seerrConfig.SeerrHttps) + "|" + seerrConfig.SeerrApiKey
	seerrHistory.Lock()
	defer seerrHistory.Unlock()
	if seerrHistory.key == key && time.Since(seerrHistory.at) < seerrHistoryTTL {
		return seerrHistory.requests, nil
	}
	requests, err := seerrAllRequests(seerrConfig)
	if err != nil {
		return nil, err
	}
	seerrHistory.at, seerrHistory.key, seerrHistory.requests = time.Now(), key, requests
	return requests, nil
}

// seerrAllRequests reads every request Seerr has, newest first. A request seen twice (one created while paging shifts
// the pages) is kept once. The history has to be whole for firstRequests, so running out of pages is an error.
func seerrAllRequests(seerrConfig models.SeerrConfig) ([]models.SeerrRequest, error) {
	return seerrAllRequestsPaged(seerrConfig, seerrPageSize, seerrMaxPages)
}

func seerrAllRequestsPaged(seerrConfig models.SeerrConfig, pageSize int, maxPages int) ([]models.SeerrRequest, error) {
	requests := []models.SeerrRequest{}
	seen := map[int]bool{}

	for page := 0; page < maxPages; page++ {
		parameters := url.Values{
			"take":          {strconv.Itoa(pageSize)},
			"skip":          {strconv.Itoa(page * pageSize)},
			"filter":        {"all"},
			"sort":          {"added"},
			"sortDirection": {"desc"},
		}

		body, err := seerrGet(seerrConfig, "request", parameters)
		if err != nil {
			return nil, err
		}

		var reply models.SeerrRequestReply
		if err := json.Unmarshal(body, &reply); err != nil {
			log.Println("Failed to parse Seerr requests. Error: " + err.Error())
			return nil, errors.New("Failed to parse Seerr requests.")
		}

		for _, request := range reply.Results {
			if !seen[request.ID] {
				seen[request.ID] = true
				requests = append(requests, request)
			}
		}

		if len(reply.Results) < pageSize || (page+1)*pageSize >= reply.PageInfo.Results {
			return requests, nil
		}
	}

	log.Println("Stopped paging Seerr requests after " + strconv.Itoa(maxPages) + " pages.")
	return nil, errors.New("Seerr has more requests than Wrapperr reads (" + strconv.Itoa(maxPages*pageSize) + ").")
}

// firstRequests keeps only the first request for each title, in the order given. Seerr takes a new request for a
// movie once it is no longer in Plex (a copy deleted or replaced), and a 4K request is for the same movie, so the
// requests after the first are repeats. For a show, a request counts for the seasons nobody had asked for before it
// (its seasons are cut down to those), and is dropped when there are none left. A request naming no season asks for
// the whole show: it counts only when it is the show's first, and stands in the way only of others naming none.
// A declined request is kept, but asks for nothing as far as later requests go: one approved after it is no repeat.
func firstRequests(requests []models.SeerrRequest) []models.SeerrRequest {
	const wholeShowAsked, noSeasonAsked = -1, -2
	ordered := append([]models.SeerrRequest(nil), requests...)
	sort.SliceStable(ordered, func(i, j int) bool {
		if !ordered[i].CreatedAt.Equal(ordered[j].CreatedAt) {
			return ordered[i].CreatedAt.Before(ordered[j].CreatedAt)
		}
		return ordered[i].ID < ordered[j].ID
	})

	kept := map[int][]models.SeerrRequestSeason{} // request ID -> the seasons it counts for (nil for a movie)
	asked := map[string]map[int]bool{}            // title -> the seasons asked for (wholeShowAsked for a movie or a whole show)
	for _, request := range ordered {
		title := seerrTitleKey(request)
		if asked[title] == nil {
			asked[title] = map[int]bool{}
		}
		if asked[title][wholeShowAsked] {
			continue
		}
		declined := request.Status == seerrRequestDeclined
		if request.Media.MediaType != "tv" {
			if !declined {
				asked[title][wholeShowAsked] = true
			}
			kept[request.ID] = request.Seasons
			continue
		}
		if len(request.Seasons) == 0 {
			if len(asked[title]) > 0 {
				continue // the whole show, after some seasons: which seasons are new is unknown
			}
			if !declined {
				asked[title][noSeasonAsked] = true
			}
			kept[request.ID] = request.Seasons
			continue
		}
		fresh := []models.SeerrRequestSeason{}
		for _, season := range request.Seasons {
			if !asked[title][season.SeasonNumber] {
				if !declined {
					asked[title][season.SeasonNumber] = true
				}
				fresh = append(fresh, season)
			}
		}
		if len(fresh) > 0 {
			kept[request.ID] = fresh
		}
	}

	out := []models.SeerrRequest{}
	for _, request := range requests {
		if seasons, ok := kept[request.ID]; ok {
			request.Seasons = seasons
			out = append(out, request)
		}
	}
	return out
}

// Seerr's status for a request an admin declined
const seerrRequestDeclined = 3

// seerrTitleKey names a request's title: its type and TMDB ID, which stays when Seerr makes a new media row for a
// title (its media row, should it have no TMDB ID, and the request itself, should it have neither)
func seerrTitleKey(request models.SeerrRequest) string {
	if request.Media.TmdbID != 0 {
		return request.Media.MediaType + ":" + strconv.Itoa(request.Media.TmdbID)
	}
	if request.Media.ID != 0 {
		return "media:" + strconv.Itoa(request.Media.ID)
	}
	return "request:" + strconv.Itoa(request.ID)
}
