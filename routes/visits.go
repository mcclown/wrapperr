package routes

import (
	"crypto/sha256"
	"log"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/middlewares"
	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules"
	"github.com/gin-gonic/gin"
)

// Visit stats: what each Plex account opened, for the admin's visits page (files/visits.go keeps them).

// signedIn remembers which Plex account a sign-in's Plex token belongs to (by the token's hash, in memory only),
// once Plex has said so on a statistics or voyage request, so the owner opening their own share link isn't counted
// as someone else opening it. Asking Plex on every share link open would be one more call to plex.tv for anyone.
var (
	signedInMu sync.Mutex
	signedIn   = map[[32]byte]int{}
)

// signedInLimit bounds the remembered sign-ins; past it they are forgotten and learnt again
const signedInLimit = 5000

func rememberSignIn(plexToken string, userID int) {
	if plexToken == "" || userID <= 0 {
		return
	}
	signedInMu.Lock()
	defer signedInMu.Unlock()
	if len(signedIn) >= signedInLimit {
		signedIn = map[[32]byte]int{}
	}
	signedIn[sha256.Sum256([]byte(plexToken))] = userID
}

// shareViewer is who opened a share link, from the request's Authorization header: an admin, the Plex account
// behind a sign-in (0 if it can't be told), or nobody signed in (anonymous). A sign-in not seen yet is checked with
// Plex once; anonymous visitors, who have no session, never are.
func shareViewer(header string, config models.WrapperrConfig) (viewer int, admin bool, anonymous bool) {
	if header == "" {
		return 0, false, true
	}
	adminConfig, err := files.GetAdminConfig()
	if err != nil {
		return 0, false, false
	}
	payload, _, err := middlewares.AuthGetPayloadFromAuthorization(header, config, adminConfig)
	if err != nil {
		return 0, false, true // a stale or unknown session is nobody in particular
	} else if payload.Admin {
		return 0, true, false
	} else if payload.AuthToken == "" {
		return 0, false, true
	}
	signedInMu.Lock()
	known := signedIn[sha256.Sum256([]byte(payload.AuthToken))]
	signedInMu.Unlock()
	if known != 0 {
		return known, false, false
	}
	plexUser, err := modules.PlexAuthValidateToken(payload.AuthToken, config.ClientKey, config.WrapperrVersion)
	if err != nil || plexUser.ID <= 0 {
		return 0, false, false
	}
	rememberSignIn(payload.AuthToken, plexUser.ID)
	return plexUser.ID, false, false
}

// countShareOpen counts a share link opened by someone other than its owner (or an admin): every open, and those
// of its voyage. It is counted in the background, so the link never waits on Plex; a sign-in Plex can't name is
// not counted, as it may be the owner's.
func countShareOpen(context *gin.Context, config models.WrapperrConfig, owner int, voyage bool) {
	if !config.PlexAuth || owner <= 0 {
		return
	}
	header := context.GetHeader("Authorization")
	go func() {
		viewer, admin, anonymous := shareViewer(header, config)
		if admin || viewer == owner || (viewer == 0 && !anonymous) {
			return
		}
		files.RecordVisit(owner, files.VisitShareOpen)
		if voyage {
			files.RecordVisit(owner, files.VisitShareVoyageOpen)
		}
	}()
}

// ApiVoyageEnd is told by the voyage page when a signed-in user's own voyage reaches its end (once a page load).
// The auth group has checked it is a Plex sign-in rather than an admin's.
func ApiVoyageEnd(context *gin.Context) {
	config, adminConfig, ok := loadVoyageConfig(context)
	if !ok {
		return
	}
	if !voyageOn(config) {
		context.JSON(http.StatusNotFound, gin.H{"error": "The voyage is not enabled."})
		return
	}
	payload, _, err := middlewares.AuthGetPayloadFromAuthorization(context.GetHeader("Authorization"), config, adminConfig)
	if err != nil || payload.Admin || payload.AuthToken == "" {
		context.JSON(http.StatusUnauthorized, gin.H{"error": "Failed to authorize request."})
		return
	}
	plexUser, err := modules.PlexAuthValidateToken(payload.AuthToken, config.ClientKey, config.WrapperrVersion)
	if err != nil || plexUser.ID == 0 {
		log.Println("Could not validate Plex Auth login.")
		context.JSON(http.StatusUnauthorized, gin.H{"error": "Could not validate Plex Auth login."})
		return
	}
	if !activeAccount(plexUser.ID) {
		context.JSON(http.StatusUnauthorized, gin.H{"error": "User is not active."})
		return
	}
	rememberSignIn(payload.AuthToken, plexUser.ID)
	files.RecordVisit(plexUser.ID, files.VisitVoyageEnd)
	context.JSON(http.StatusOK, gin.H{"message": "Noted.", "error": false})
}

// visitRow is one account on the admin's visits page. Times are the server's, as "2006-01-02 15:04".
type visitRow struct {
	UserID           int    `json:"user_id"`
	Username         string `json:"username"`
	First            string `json:"first"`
	Last             string `json:"last"`
	Days             int    `json:"days"`
	LogOpens         int    `json:"log_opens"`
	VoyageOpens      int    `json:"voyage_opens"`
	VoyageEnds       int    `json:"voyage_ends"`
	ShareMade        string `json:"share_made"`
	ShareOpens       int    `json:"share_opens"`
	ShareVoyageOpens int    `json:"share_voyage_opens"`
}

func visitTime(at time.Time) string {
	if at.IsZero() {
		return ""
	}
	return at.In(time.Local).Format("2006-01-02 15:04")
}

// ApiGetVisits answers an admin with the visit stats: a row per account that has visited, by Plex username, and
// the usernames of the known users who haven't (ignored users left out).
func ApiGetVisits(context *gin.Context) {
	users, err := files.GetUsers()
	if err != nil {
		log.Println("Failed to get users. Error: " + err.Error())
		context.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get users."})
		return
	}
	stats := files.GetVisits()

	names := map[int]string{}
	ignored := map[int]bool{}
	for _, user := range users {
		names[user.UserID] = user.User
		ignored[user.UserID] = user.Ignore
	}
	rows := []visitRow{}
	for key, account := range stats.Accounts {
		id, err := strconv.Atoi(key)
		if err != nil || ignored[id] {
			continue
		}
		name := names[id]
		if name == "" {
			name = "Plex user " + key
		}
		rows = append(rows, visitRow{UserID: id, Username: name, First: visitTime(account.First), Last: visitTime(account.Last),
			Days: account.Days, LogOpens: account.Log.Count, VoyageOpens: account.Voyage.Count, VoyageEnds: account.VoyageEnd.Count,
			ShareMade: visitTime(account.ShareMade), ShareOpens: account.ShareOpens.Count, ShareVoyageOpens: account.ShareVoyageOpens.Count})
	}
	sort.Slice(rows, func(i, j int) bool { return rows[i].Last > rows[j].Last })

	known := 0
	notVisited := []string{}
	for _, user := range users {
		if user.Ignore || user.UserID <= 0 {
			continue
		}
		known++
		if _, ok := stats.Accounts[strconv.Itoa(user.UserID)]; !ok {
			notVisited = append(notVisited, user.User)
		}
	}
	sort.Slice(notVisited, func(i, j int) bool { return strings.ToLower(notVisited[i]) < strings.ToLower(notVisited[j]) })

	context.JSON(http.StatusOK, gin.H{"message": "Visits retrieved.", "error": false, "data": gin.H{
		"since": visitTime(stats.Since), "log_since": visitTime(stats.LogSince), "accounts": rows,
		"known": known, "not_visited": notVisited}})
}
