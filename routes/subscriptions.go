package routes

import (
	"errors"
	"log"
	"math"
	"net/http"
	"sort"
	"strconv"
	"strings"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules"
	"github.com/aunefyren/wrapperr/modules/subscriptions"
	"github.com/aunefyren/wrapperr/utilities"
	"github.com/gin-gonic/gin"
)

// The admin's subscriptions page: the settings, the region's price table, and every account's figure (by Plex
// username), with the server-wide total and the providers seen in the data that have no price.

// subscriptionRow is one account on the admin's subscriptions page.
type subscriptionRow struct {
	UserID    int                           `json:"user_id"`
	Username  string                        `json:"username"`
	Total     float64                       `json:"total"`
	Shown     bool                          `json:"shown"` // the account's pages show it
	Services  []subscriptions.ServiceMonths `json:"services"`
	Months    []subscriptions.Month         `json:"months"`
	Titles    int                           `json:"titles"`
	Covered   int                           `json:"covered"`
	Uncovered int                           `json:"uncovered"`
	Unknown   int                           `json:"unknown"`
}

// subscriptionsReply answers an admin with the settings, the price table and the figures.
func subscriptionsReply(context *gin.Context, config models.WrapperrConfig, message string) {
	state, err := modules.Subscriptions(config, nil)
	if err != nil {
		log.Println("Failed to work out the subscription figures. Error: " + err.Error())
		context.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to work out the subscription figures."})
		return
	}
	users, err := files.GetUsers()
	if err != nil {
		log.Println("Failed to get users. Error: " + err.Error())
		context.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get users."})
		return
	}
	names := map[int]string{}
	for _, user := range users {
		names[user.UserID] = user.User
	}
	rows := []subscriptionRow{}
	total := 0.0
	for id, figure := range state.Figures {
		name := names[id]
		if name == "" {
			name = "Plex user " + strconv.Itoa(id)
		}
		shown := modules.SubscriptionsShown(config) && state.HasTable && modules.Shown(figure)
		rows = append(rows, subscriptionRow{UserID: id, Username: name, Total: figure.Total, Shown: shown, Services: figure.Services,
			Months: figure.Months, Titles: figure.Titles, Covered: figure.Covered, Uncovered: figure.Uncovered, Unknown: figure.Unknown})
		total += figure.Total
	}
	sort.Slice(rows, func(i, j int) bool {
		if rows[i].Total != rows[j].Total {
			return rows[i].Total > rows[j].Total
		}
		return strings.ToLower(rows[i].Username) < strings.ToLower(rows[j].Username)
	})
	context.JSON(http.StatusOK, gin.H{"message": message, "error": false, "data": gin.H{
		"enabled":          config.SubscriptionsEnabled,
		"region":           state.Region,
		"seerr_enabled":    config.SeerrConfig.SeerrEnabled,
		"plex_auth":        config.PlexAuth,
		"log_card":         config.WrapperrCustomize.GetSubscriptions,
		"voyage_enabled":   config.VoyageEnabled,
		"table":            state.Table,
		"has_table":        state.HasTable,
		"total":            math.Round(total*100) / 100,
		"accounts":         rows,
		"unpriced":         state.Unpriced,
		"titles":           state.Titles,
		"looked_up":        state.LookedUp,
		"no_tmdb":          state.NoTMDB,
		"no_metadata":      state.NoMetadata,
		"gone":             state.Gone,
		"prices_problem":   state.PricesProblem,
		"looking_up":       modules.WatchProvidersRefreshing(),
		"ready_share":      subscriptions.ReadyShare,
		"default_currency": subscriptions.DefaultPrices().Tables[0].Currency,
	}})
}

// ApiGetSubscriptions answers an admin with the subscription settings, prices and figures, and starts looking up
// titles not looked up yet (when the figures are on).
func ApiGetSubscriptions(context *gin.Context) {
	config, _, ok := loadVoyageConfig(context)
	if !ok {
		return
	}
	if !config.UseCache {
		context.JSON(http.StatusBadRequest, gin.H{"error": "The subscription figures need the cache turned on."})
		return
	}
	modules.RefreshSubscriptionMetadataInBackground(config)
	modules.RefreshWatchProvidersInBackground(config, true)
	subscriptionsReply(context, config, "Subscriptions retrieved.")
}

// ApiSetSubscriptions saves an admin's subscription settings (on or off, the region) and the region's price table,
// then answers as ApiGetSubscriptions does.
func ApiSetSubscriptions(context *gin.Context) {
	config, _, ok := loadVoyageConfig(context)
	if !ok {
		return
	}
	var request struct {
		Enabled *bool                `json:"enabled"`
		Region  *string              `json:"region"`
		Table   *subscriptions.Table `json:"table"`
	}
	if err := context.ShouldBindJSON(&request); err != nil || request.Enabled == nil || request.Region == nil {
		context.JSON(http.StatusBadRequest, gin.H{"error": "Failed to parse the subscription settings."})
		return
	}
	region := subscriptions.NormalRegion(*request.Region)
	if !subscriptions.ValidRegion(region) {
		context.JSON(http.StatusBadRequest, gin.H{"error": "The region must be a two-letter country code, as AU."})
		return
	}
	if *request.Enabled && !config.UseCache {
		context.JSON(http.StatusBadRequest, gin.H{"error": "The subscription figures need the cache turned on."})
		return
	}
	if request.Table != nil {
		table := *request.Table
		table.Region = region
		if err := table.Validate(); err != nil {
			context.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}
		var problem *modules.PricesError
		if err := modules.SaveSubscriptionTable(table); errors.As(err, &problem) {
			context.JSON(http.StatusBadRequest, gin.H{"error": problem.Message})
			return
		} else if err != nil {
			log.Println("Failed to save the subscription prices. Error: " + err.Error())
			context.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save the subscription prices."})
			return
		}
	}
	if config.SubscriptionsEnabled != *request.Enabled || subscriptions.NormalRegion(config.SubscriptionsRegion) != region {
		config.SubscriptionsEnabled, config.SubscriptionsRegion = *request.Enabled, region
		if err := files.SaveConfig(config); err != nil {
			log.Println("Failed to save the subscription settings. Error: " + err.Error())
			context.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save the subscription settings."})
			return
		}
	}
	log.Println("Subscription settings changed." + utilities.GetOriginIPString(context))
	modules.RefreshSubscriptionMetadataInBackground(config)
	modules.RefreshWatchProvidersInBackground(config, true)
	subscriptionsReply(context, config, "Subscription settings saved.")
}
