package models

type WrapperrCustomize struct {
	WrapperrFrontPageTitle                      string `json:"wrapperr_front_page_title"`
	WrapperrFrontPageSubtitle                   string `json:"wrapperr_front_page_subtitle"`
	WrapperrFrontPageSearchTitle                string `json:"wrapperr_front_page_search_title"`
	StatsIntroTitle                             string `json:"stats_intro_title"`
	StatsIntroSubtitle                          string `json:"stats_intro_subtitle"`
	StatsOutroTitle                             string `json:"stats_outro_title"`
	StatsOutroSubtitle                          string `json:"stats_outro_subtitle"`
	StatsOrderByPlays                           bool   `json:"stats_order_by_plays"`
	StatsOrderByDuration                        bool   `json:"stats_order_by_duration"`
	StatsTopListLength                          int    `json:"stats_top_list_length"`
	EnablePosters                               bool   `json:"enable_posters"`
	PosterCacheMaxAgeDays                       int    `json:"poster_cache_max_age_days"`
	GetLogMap                                   bool   `json:"get_log_map"`
	ObfuscateOtherUsers                         string `json:"obfuscate_other_users"`
	GetUserMovieStats                           bool   `json:"get_user_movie_stats"`
	GetUserMovieStatsTitle                      string `json:"get_user_movie_stats_title"`
	GetUserMovieStatsSubtitle                   string `json:"get_user_movie_stats_subtitle"`
	GetUserMovieStatsSubsubtitle                string `json:"get_user_movie_stats_subsubtitle"`
	GetUserMovieStatsSubtitleOne                string `json:"get_user_movie_stats_subtitle_one"`
	GetUserMovieStatsSubsubtitleOne             string `json:"get_user_movie_stats_subsubtitle_one"`
	GetUserMovieStatsSubtitleNone               string `json:"get_user_movie_stats_subtitle_none"`
	GetUserMovieStatsSubsubtitleNone            string `json:"get_user_movie_stats_subsubtitle_none"`
	GetUserMovieStatsTopMovie                   string `json:"get_user_movie_stats_top_movie"`
	GetUserMovieStatsTopMoviePlural             string `json:"get_user_movie_stats_top_movie_plural"`
	GetUserMovieStatsMovieCompletionTitle       string `json:"get_user_movie_stats_movie_completion_title"`
	GetUserMovieStatsMovieCompletionTitlePlural string `json:"get_user_movie_stats_movie_completion_title_plural"`
	GetUserMovieStatsMovieCompletionSubtitle    string `json:"get_user_movie_stats_movie_completion_subtitle"`
	GetUserMovieStatsPauseTitle                 string `json:"get_user_movie_stats_pause_title"`
	GetUserMovieStatsPauseSubtitle              string `json:"get_user_movie_stats_pause_subtitle"`
	GetUserMovieStatsPauseTitleOne              string `json:"get_user_movie_stats_pause_title_one"`
	GetUserMovieStatsPauseSubtitleOne           string `json:"get_user_movie_stats_pause_subtitle_one"`
	GetUserMovieStatsPauseTitleNone             string `json:"get_user_movie_stats_pause_title_none"`
	GetUserMovieStatsPauseSubtitleNone          string `json:"get_user_movie_stats_pause_subtitle_none"`
	GetUserMovieStatsOldestTitle                string `json:"get_user_movie_stats_oldest_title"`
	GetUserMovieStatsOldestSubtitle             string `json:"get_user_movie_stats_oldest_subtitle"`
	GetUserMovieStatsOldestSubtitlePre1950      string `json:"get_user_movie_stats_oldest_subtitle_pre_1950"`
	GetUserMovieStatsOldestSubtitlePre1975      string `json:"get_user_movie_stats_oldest_subtitle_pre_1975"`
	GetUserMovieStatsOldestSubtitlePre2000      string `json:"get_user_movie_stats_oldest_subtitle_pre_2000"`
	GetUserMovieStatsSpentTitle                 string `json:"get_user_movie_stats_spent_title"`
	GetUserMovieStatsBirthDecade                bool   `json:"get_user_movie_stats_birth_decade"`
	GetUserMovieStatsBirthDecadeTitle           string `json:"get_user_movie_stats_birth_decade_title"`
	GetUserMovieStatsBirthDecadeSubtitle        string `json:"get_user_movie_stats_birth_decade_subtitle"`
	GetUserMovieStatsBirthDecadeTitleRecent     string `json:"get_user_movie_stats_birth_decade_title_recent"`
	GetUserMovieStatsBirthDecadeSubtitleRecent  string `json:"get_user_movie_stats_birth_decade_subtitle_recent"`
	GetUserMovieStatsBirthDecadeTitleAncient    string `json:"get_user_movie_stats_birth_decade_title_ancient"`
	GetUserMovieStatsBirthDecadeSubtitleAncient string `json:"get_user_movie_stats_birth_decade_subtitle_ancient"`
	GetUserMovieStatsBirthDecadeTitleError      string `json:"get_user_movie_stats_birth_decade_title_error"`
	GetUserMovieStatsBirthDecadeSubtitleError   string `json:"get_user_movie_stats_birth_decade_subtitle_error"`
	GetUserMovieStatsBirthDecadeChartTitle      string `json:"get_user_movie_stats_birth_decade_chart_title"`
	GetUserMovieStatsBirthDecadeChartLegend     string `json:"get_user_movie_stats_birth_decade_chart_legend"`
	GetUserShowStats                            bool   `json:"get_user_show_stats"`
	GetUserShowBuddy                            bool   `json:"get_user_show_stats_buddy"`
	GetUserShowStatsTitle                       string `json:"get_user_show_stats_title"`
	GetUserShowStatsSubtitle                    string `json:"get_user_show_stats_subtitle"`
	GetUserShowStatsSubsubtitle                 string `json:"get_user_show_stats_subsubtitle"`
	GetUserShowStatsSubtitleOne                 string `json:"get_user_show_stats_subtitle_one"`
	GetUserShowStatsSubsubtitleOne              string `json:"get_user_show_stats_subsubtitle_one"`
	GetUserShowStatsSubtitleNone                string `json:"get_user_show_stats_subtitle_none"`
	GetUserShowStatsSubsubtitleNone             string `json:"get_user_show_stats_subsubtitle_none"`
	GetUserShowStatsTopShow                     string `json:"get_user_show_stats_top_show"`
	GetUserShowStatsTopShowPlural               string `json:"get_user_show_stats_top_show_plural"`
	GetUserShowStatsSpentTitle                  string `json:"get_user_show_stats_spent_title"`
	GetUserShowStatsMostPlayedTitle             string `json:"get_user_show_stats_most_played_title"`
	GetUserShowStatsMostPlayedSubtitle          string `json:"get_user_show_stats_most_played_subtitle"`
	GetUserShowStatsBuddyTitle                  string `json:"get_user_show_stats_buddy_title"`
	GetUserShowStatsBuddySubtitle               string `json:"get_user_show_stats_buddy_subtitle"`
	GetUserShowStatsBuddyTitleNone              string `json:"get_user_show_stats_buddy_title_none"`
	GetUserShowStatsBuddySubtitleNone           string `json:"get_user_show_stats_buddy_subtitle_none"`
	GetUserShowStatsBirthDecade                 bool   `json:"get_user_show_stats_birth_decade"`
	GetUserShowStatsBirthDecadeTitle            string `json:"get_user_show_stats_birth_decade_title"`
	GetUserShowStatsBirthDecadeSubtitle         string `json:"get_user_show_stats_birth_decade_subtitle"`
	GetUserShowStatsBirthDecadeTitleRecent      string `json:"get_user_show_stats_birth_decade_title_recent"`
	GetUserShowStatsBirthDecadeSubtitleRecent   string `json:"get_user_show_stats_birth_decade_subtitle_recent"`
	GetUserShowStatsBirthDecadeTitleAncient     string `json:"get_user_show_stats_birth_decade_title_ancient"`
	GetUserShowStatsBirthDecadeSubtitleAncient  string `json:"get_user_show_stats_birth_decade_subtitle_ancient"`
	GetUserShowStatsBirthDecadeTitleError       string `json:"get_user_show_stats_birth_decade_title_error"`
	GetUserShowStatsBirthDecadeSubtitleError    string `json:"get_user_show_stats_birth_decade_subtitle_error"`
	GetUserShowStatsBirthDecadeChartTitle       string `json:"get_user_show_stats_birth_decade_chart_title"`
	GetUserShowStatsBirthDecadeChartLegend      string `json:"get_user_show_stats_birth_decade_chart_legend"`
	GetUserMusicStats                           bool   `json:"get_user_music_stats"`
	GetUserMusicStatsTitle                      string `json:"get_user_music_stats_title"`
	GetUserMusicStatsSubtitle                   string `json:"get_user_music_stats_subtitle"`
	GetUserMusicStatsSubsubtitle                string `json:"get_user_music_stats_subsubtitle"`
	GetUserMusicStatsSubtitleOne                string `json:"get_user_music_stats_subtitle_one"`
	GetUserMusicStatsSubsubtitleOne             string `json:"get_user_music_stats_subsubtitle_one"`
	GetUserMusicStatsSubtitleNone               string `json:"get_user_music_stats_subtitle_none"`
	GetUserMusicStatsSubsubtitleNone            string `json:"get_user_music_stats_subsubtitle_none"`
	GetUserMusicStatsTopTrack                   string `json:"get_user_music_stats_top_track"`
	GetUserMusicStatsTopTrackPlural             string `json:"get_user_music_stats_top_track_plural"`
	GetUserMusicStatsTopAlbumPlural             string `json:"get_user_music_stats_top_album_plural"`
	GetUserMusicStatsTopArtistPlural            string `json:"get_user_music_stats_top_artist_plural"`
	GetUserMusicStatsSpentTitle                 string `json:"get_user_music_stats_spent_title"`
	GetUserMusicStatsSpentSubtitle              string `json:"get_user_music_stats_spent_subtitle"`
	GetUserMusicStatsOldestAlbumTitle           string `json:"get_user_music_stats_oldest_album_title"`
	GetUserMusicStatsOldestAlbumSubtitle        string `json:"get_user_music_stats_oldest_album_subtitle"`
	GetYearStatsTitle                           string `json:"get_year_stats_title"`
	GetYearStatsSubtitle                        string `json:"get_year_stats_subtitle"`
	GetYearStatsSubsubtitle                     string `json:"get_year_stats_subsubtitle"`
	GetYearStatsMovies                          bool   `json:"get_year_stats_movies"`
	GetYearStatsMoviesTitle                     string `json:"get_year_stats_movies_title"`
	GetYearStatsShows                           bool   `json:"get_year_stats_shows"`
	GetYearStatsShowsTitle                      string `json:"get_year_stats_shows_title"`
	GetYearStatsMusic                           bool   `json:"get_year_stats_music"`
	GetYearStatsMusicTitle                      string `json:"get_year_stats_music_title"`
	GetYearStatsLeaderboard                     bool   `json:"get_year_stats_leaderboard"`
	GetYearStatsLeaderboardNumbers              bool   `json:"get_year_stats_leaderboard_numbers"`
	GetYearCompare                              bool   `json:"get_year_compare"`
	GetYearCompareTitle                         string `json:"get_year_compare_title"`
	GetYearCompareSubtitle                      string `json:"get_year_compare_subtitle"`
	GetYearCompareYou                           string `json:"get_year_compare_you"`
	GetYearCompareEveryone                      string `json:"get_year_compare_everyone"`
	GetYearCompareSplitTitle                    string `json:"get_year_compare_split_title"`
	GetYearCompareMovies                        string `json:"get_year_compare_movies"`
	GetYearCompareShows                         string `json:"get_year_compare_shows"`
	GetYearCompareNone                          string `json:"get_year_compare_none"`
	GetYearCompareRequestsTitle                 string `json:"get_year_compare_requests_title"`
	GetYearCompareRequestsLine                  string `json:"get_year_compare_requests_line"`
	GetSubscriptions                            bool   `json:"get_subscriptions"`
	GetSubscriptionsTitle                       string `json:"get_subscriptions_title"`
	GetYearStatsLeaderboardTitle                string `json:"get_year_stats_leaderboard_title"`
	GetYearStatsPopular                         bool   `json:"get_year_stats_popular"`
	GetYearStatsMoviesPopularTitle              string `json:"get_year_stats_movies_popular_title"`
	GetYearStatsShowsPopularTitle               string `json:"get_year_stats_shows_popular_title"`
	GetYearStatsPopularViewer                   string `json:"get_year_stats_popular_viewer"`
	GetYearStatsPopularViewerPlural             string `json:"get_year_stats_popular_viewer_plural"`
	GetYearStatsMoviesDurationTitle             string `json:"get_year_stats_movies_duration_title"`
	GetYearStatsShowsDurationTitle              string `json:"get_year_stats_shows_duration_title"`
	GetYearStatsMusicDurationTitle              string `json:"get_year_stats_music_duration_title"`
	GetYearStatsDurationSumTitle                string `json:"get_year_stats_duration_sum_title"`
	GetUserRequestStats                         bool   `json:"get_user_request_stats"`
	GetUserRequestStatsTitle                    string `json:"get_user_request_stats_title"`
	GetUserRequestStatsSubtitle                 string `json:"get_user_request_stats_subtitle"`
	GetUserRequestStatsSubtitleOne              string `json:"get_user_request_stats_subtitle_one"`
	GetUserRequestStatsSubtitleNone             string `json:"get_user_request_stats_subtitle_none"`
	GetUserRequestStatsTimelineTitle            string `json:"get_user_request_stats_timeline_title"`
	GetYearStatsRequests                        bool   `json:"get_year_stats_requests"`
	GetYearStatsRequestsTitle                   string `json:"get_year_stats_requests_title"`
	GetYearStatsRequestsHeroes                  string `json:"get_year_stats_requests_heroes"`
	GetYearStatsRequestsTotalTitle              string `json:"get_year_stats_requests_total_title"`
	GetYearStatsRequestsTimelineTitle           string `json:"get_year_stats_requests_timeline_title"`
	GetUserRequestStatsFollowers                bool   `json:"get_user_request_stats_followers"`
	GetYearStatsRequestsTrendsetters            bool   `json:"get_year_stats_requests_trendsetters"`
	GetUserRequestStatsReachTitle               string `json:"get_user_request_stats_reach_title"`
	GetUserRequestStatsReachTitleNone           string `json:"get_user_request_stats_reach_title_none"`
	GetUserRequestStatsFollowersTitle           string `json:"get_user_request_stats_followers_title"`
	GetYearStatsRequestsTrendsettersTitle       string `json:"get_year_stats_requests_trendsetters_title"`
	GetUserRequestStatsFollowing                bool   `json:"get_user_request_stats_following"`
	GetUserRequestStatsFollowingTitle           string `json:"get_user_request_stats_following_title"`
	StatsOrderRequestsByTitles                  bool   `json:"stats_order_requests_by_titles"`
	StatsOrderRequestsByPercent                 bool   `json:"stats_order_requests_by_percent"`
	WrapperrAnd                                 string `json:"wrapperr_and"`
	WrapperrPlay                                string `json:"wrapperr_play"`
	WrapperrPlayPlural                          string `json:"wrapperr_play_plural"`
	WrapperrDay                                 string `json:"wrapperr_day"`
	WrapperrDayPlural                           string `json:"wrapperr_day_plural"`
	WrapperrHour                                string `json:"wrapperr_hour"`
	WrapperrHourPlural                          string `json:"wrapperr_hour_plural"`
	WrapperrMinute                              string `json:"wrapperr_minute"`
	WrapperrMinutePlural                        string `json:"wrapperr_minute_plural"`
	WrapperrSecond                              string `json:"wrapperr_second"`
	WrapperrSecondPlural                        string `json:"wrapperr_second_plural"`
	WrapperrOrderPlays                          string `json:"wrapperr_order_plays"`
	WrapperrOrderDuration                       string `json:"wrapperr_order_duration"`
	WrapperrOrderTitles                         string `json:"wrapperr_order_titles"`
	WrapperrOrderPercent                        string `json:"wrapperr_order_percent"`
	WrapperrOrderViewers                        string `json:"wrapperr_order_viewers"`
	WrapperrViewer                              string `json:"wrapperr_viewer"`
	WrapperrViewerPlural                        string `json:"wrapperr_viewer_plural"`
	WrapperrRequestTopHit                       string `json:"wrapperr_request_top_hit"`
	WrapperrRequestTopWatched                   string `json:"wrapperr_request_top_watched"`
	WrapperrRequestTrendLine                    string `json:"wrapperr_request_trend_line"`
	WrapperrRequestReachLine                    string `json:"wrapperr_request_reach_line"`
	WrapperrRequestFollowingLine                string `json:"wrapperr_request_following_line"`
	WrapperrRequestFollowersLine                string `json:"wrapperr_request_followers_line"`
}

type MovieBirthDecadeResult struct {
	NostalgiaPeakYear    int
	EstimatedBirthYear   int
	EstimatedAge         int
	EstimatedBirthDecade string
	TotalMoviesAnalyzed  int
	TotalWeightedMinutes int
	RawYearDistribution  map[string]float64 // Raw weights for visualization
	Error                bool
	ErrorMessage         string
}

type ShowBirthDecadeResult struct {
	NostalgiaPeakYear    int
	EstimatedBirthYear   int
	EstimatedAge         int
	EstimatedBirthDecade string
	TotalShowsAnalyzed   int
	TotalWeightedMinutes int
	RawYearDistribution  map[string]float64 // Raw weights for visualization
	Error                bool
	ErrorMessage         string
}

type WrapperrVersion struct {
	WrapperrVersion              string `json:"wrapperr_version"`
	ApplicationName              string `json:"application_name"`
	PlexAuth                     bool   `json:"plex_auth"`
	WrapperrFrontPageTitle       string `json:"wrapperr_front_page_title"`
	WrapperrFrontPageSubtitle    string `json:"wrapperr_front_page_subtitle"`
	WrapperrFrontPageSearchTitle string `json:"wrapperr_front_page_search_title"`
	WrapperrRoot                 string `json:"wrapperr_root"`
	ClientKey                    string `json:"client_key"`
	WrapperrConfigured           bool   `json:"wrapperr_configured"`
	WinterTheme                  bool   `json:"winter_theme"`
	BasicAuth                    bool   `json:"basic_auth"`
	VoyageEnabled                bool   `json:"voyage_enabled"`
	VoyageFrontPage              string `json:"voyage_front_page"`
	Message                      string `json:"message"`
	Error                        bool   `json:"error"`
}

type WrapperrFunctions struct {
	WrapperrCustomize WrapperrCustomize `json:"wrapperr_customize"`
	WrapperrVersion   string            `json:"wrapperr_version"`
	PlexAuth          bool              `json:"plex_auth"`
	CreateShareLinks  bool              `json:"create_share_links"`
}

type GetLoginURL struct {
	HomeURL string `json:"home_url"`
}

type SearchWrapperrRequest struct {
	PlexIdentity string `json:"plex_identity"`
	// For making a share link (the voyage page's Share button), not for reading: not counted as opening the log
	Share bool `json:"share"`
}

type CacheWrapperrRequest struct {
	CacheLimit int `json:"cache_limit"`
	// Cache last year's plays, for the comparison with last year, instead of this year's
	LastYear bool `json:"last_year"`
}

type WrapperrDay struct {
	Date            string          `json:"date"`
	Data            []TautulliEntry `json:"data"`
	DataComplete    bool            `json:"data_complete"`
	TautulliServers []string        `json:"tautulli_servers"`
}

type WrapperrYearUserEntry struct {
	FriendlyName     string `json:"friendly_name"`
	GrandparentTitle string `json:"grandparent_title"`
	OriginalTitle    string `json:"original_title"`
	ParentTitle      string `json:"parent_title"`
	PausedCounter    int    `json:"paused_counter"`
	Title            string `json:"title"`
	User             string `json:"user"`
	UserID           int    `json:"user_id"`
	Year             int    `json:"year"`
	Plays            int    `json:"plays"`
	DurationMovies   int    `json:"duration_movies"`
	DurationShows    int    `json:"duration_shows"`
	DurationArtists  int    `json:"duration_artists"`
	Duration         int    `json:"duration"`
	// Places on last year's leaderboard by time and by plays, 0 for someone new to it; left out without the
	// comparison with last year
	LastRankDuration *int `json:"last_rank_duration,omitempty"`
	LastRankPlays    *int `json:"last_rank_plays,omitempty"`
	// Place on this list, shared with anyone tied as last year's are, to compare with them; set with them
	Rank *int `json:"rank,omitempty"`
}

type WrapperrStatisticsReply struct {
	Error     bool                   `json:"error"`
	Date      string                 `json:"date"`
	Message   string                 `json:"message"`
	User      WrapperrStatisticsUser `json:"user"`
	YearStats struct {
		YearMovies struct {
			Data struct {
				MoviesDuration []TautulliEntry `json:"movies_duration"`
				MoviesPlays    []TautulliEntry `json:"movies_plays"`
				MoviesViewers  []TautulliEntry `json:"movies_viewers"`
				MovieDuration  int             `json:"movie_duration"`
				MoviePlays     int             `json:"movie_plays"`
			} `json:"data"`
			Message string `json:"message"`
			Error   bool   `json:"error"`
		} `json:"year_movies"`
		YearShows struct {
			Data struct {
				ShowsDuration []TautulliEntry `json:"shows_duration"`
				ShowsPlays    []TautulliEntry `json:"shows_plays"`
				ShowsViewers  []TautulliEntry `json:"shows_viewers"`
				ShowDuration  int             `json:"show_duration"`
				ShowPlays     int             `json:"show_plays"`
			} `json:"data"`
			Message string `json:"message"`
			Error   bool   `json:"error"`
		} `json:"year_shows"`
		YearMusic struct {
			Data struct {
				ArtistsDuration []TautulliEntry `json:"artists_duration"`
				ArtistsPlays    []TautulliEntry `json:"artists_plays"`
				MusicDuration   int             `json:"music_duration"`
				MusicPlays      int             `json:"music_plays"`
			} `json:"data"`
			Message string `json:"message"`
			Error   bool   `json:"error"`
		} `json:"year_music"`
		YearUsers struct {
			Data struct {
				UsersDuration []WrapperrYearUserEntry `json:"users_duration"`
				UsersPlays    []WrapperrYearUserEntry `json:"users_plays"`
			} `json:"data"`
			Message string `json:"message"`
			Error   bool   `json:"error"`
		} `json:"year_users"`
		YearRequests WrapperrYearRequests `json:"year_requests"`
	} `json:"year_stats"`
	YearCompare struct {
		Data struct {
			User   WrapperrCompareYears `json:"user"`
			Server WrapperrCompareYears `json:"server"`
			// Whether the years' requests are in
			RequestsCompared bool `json:"requests_compared"`
			// Whether everyone's split is in, which it is with the server-wide movie and show statistics
			ServerCompared bool `json:"server_compared"`
		} `json:"data"`
		Message string `json:"message"`
		Error   bool   `json:"error"`
	} `json:"year_compare"`
	// What the streaming subscriptions covering what the user watched would have cost; left out unless it is on
	Subscriptions *WrapperrSubscriptions `json:"subscriptions,omitempty"`
}

// WrapperrSubscriptions is a user's subscription figure: for each month of the period, the cheapest subscription
// services streaming everything they played that month, at today's prices and where titles stream today.
type WrapperrSubscriptions struct {
	Currency string `json:"currency"`
	Total    int    `json:"total"` // whole units of the currency
	// Each service and the months it would have taken, most months first
	Services []WrapperrSubscriptionService `json:"services"`
	Months   []WrapperrSubscriptionMonth   `json:"months"`
	// Titles played on a priced service, and those on none (rent or buy only, not streaming, or unknown to TMDB)
	Covered   int    `json:"covered"`
	Uncovered int    `json:"uncovered"`
	Checked   string `json:"checked"` // when the prices were looked up
	Region    string `json:"region"`
}

type WrapperrSubscriptionService struct {
	Name   string `json:"name"`
	Months int    `json:"months"`
}

type WrapperrSubscriptionMonth struct {
	Month    string   `json:"month"` // YYYY-MM
	Services []string `json:"services"`
}

// This year and last year, for the user or for the whole server
type WrapperrCompareYears struct {
	ThisYear WrapperrCompareYear `json:"this_year"`
	LastYear WrapperrCompareYear `json:"last_year"`
}

// The movies and TV played in one year
type WrapperrCompareYear struct {
	Year          int `json:"year"`
	MovieDuration int `json:"movie_duration"`
	MoviePlays    int `json:"movie_plays"`
	ShowDuration  int `json:"show_duration"`
	ShowPlays     int `json:"show_plays"`
	// Titles requested in the year, and those then watched in it
	Requests        int `json:"requests"`
	RequestsWatched int `json:"requests_watched"`
}

type WrapperrStatisticsUser struct {
	Name         string `json:"name"`
	FriendlyName string `json:"friendlyname"`
	ID           int    `json:"id"`
	UserMovies   struct {
		Data struct {
			MoviesDuration      []TautulliEntry `json:"movies_duration"`
			MoviesPlays         []TautulliEntry `json:"movies_plays"`
			UserMovieMostPaused struct {
				Title              string `json:"title"`
				Year               int    `json:"year"`
				Plays              int    `json:"plays"`
				Duration           int    `json:"duration"`
				PausedCounter      int    `json:"paused_counter"`
				Thumb              string `json:"thumb"`
				RatingKey          int    `json:"rating_key"`
				TautulliServerHash string `json:"tautulli_server_hash"`
			} `json:"user_movie_most_paused"`
			UserMovieFinishingPercent float64 `json:"user_movie_finishing_percent"`
			UserMovieOldest           struct {
				Title              string `json:"title"`
				Year               int    `json:"year"`
				Plays              int    `json:"plays"`
				Duration           int    `json:"duration"`
				PausedCounter      int    `json:"paused_counter"`
				Error              bool   `json:"error"`
				Thumb              string `json:"thumb"`
				RatingKey          int    `json:"rating_key"`
				TautulliServerHash string `json:"tautulli_server_hash"`
			} `json:"user_movie_oldest"`
			UserMovieBirthDecade struct {
				NostalgiaPeakYear    int                `json:"nostalgia_peak_year"`
				EstimatedBirthYear   int                `json:"estimated_birth_year"`
				EstimatedAge         int                `json:"estimated_age"`
				EstimatedBirthDecade string             `json:"estimated_birth_decade"`
				TotalMoviesAnalyzed  int                `json:"total_movies_analyzed"`
				TotalWeightedMinutes int                `json:"total_weighted_minutes"`
				RawYearDistribution  map[string]float64 `json:"raw_year_distribution"`
				Error                bool               `json:"error"`
				ErrorMessage         string             `json:"error_message"`
			} `json:"user_movie_birth_decade"`
			MovieDuration int `json:"movie_duration"`
			MoviePlays    int `json:"movie_plays"`
		} `json:"data"`
		Message string `json:"message"`
		Error   bool   `json:"error"`
	} `json:"user_movies"`
	UserShows struct {
		Data struct {
			ShowsDuration          []TautulliEntry `json:"shows_duration"`
			ShowsPlays             []TautulliEntry `json:"shows_plays"`
			EpisodeDurationLongest struct {
				Title              string `json:"title"`
				ParentTitle        string `json:"parent_title"`
				GrandparentTitle   string `json:"grandparent_title"`
				Duration           int    `json:"duration"`
				Plays              int    `json:"plays"`
				Error              bool   `json:"error"`
				Thumb              string `json:"thumb"`
				RatingKey          int    `json:"rating_key"`
				TautulliServerHash string `json:"tautulli_server_hash"`
			} `json:"episode_duration_longest"`
			UserShowBirthDecade struct {
				NostalgiaPeakYear    int                `json:"nostalgia_peak_year"`
				EstimatedBirthYear   int                `json:"estimated_birth_year"`
				EstimatedAge         int                `json:"estimated_age"`
				EstimatedBirthDecade string             `json:"estimated_birth_decade"`
				TotalShowsAnalyzed   int                `json:"total_shows_analyzed"`
				TotalWeightedMinutes int                `json:"total_weighted_minutes"`
				RawYearDistribution  map[string]float64 `json:"raw_year_distribution"`
				Error                bool               `json:"error"`
				ErrorMessage         string             `json:"error_message"`
			} `json:"user_show_birth_decade"`
			ShowDuration int               `json:"show_duration"`
			ShowPlays    int               `json:"show_plays"`
			ShowBuddy    WrapperrShowBuddy `json:"show_buddy"`
		} `json:"data"`
		Message string `json:"message"`
		Error   bool   `json:"error"`
	} `json:"user_shows"`
	UserMusic struct {
		Data struct {
			TracksDuration  []TautulliEntry `json:"tracks_duration"`
			TracksPlays     []TautulliEntry `json:"tracks_plays"`
			AlbumsDuration  []TautulliEntry `json:"albums_duration"`
			AlbumsPlays     []TautulliEntry `json:"albums_plays"`
			UserAlbumOldest struct {
				ParentTitle      string `json:"parent_title"`
				GrandparentTitle string `json:"grandparent_title"`
				Year             int    `json:"year"`
				Plays            int    `json:"plays"`
				Duration         int    `json:"duration"`
				Error            bool   `json:"error"`
			} `json:"user_album_oldest"`
			ArtistsDuration []TautulliEntry `json:"artists_duration"`
			ArtistsPlays    []TautulliEntry `json:"artists_plays"`
			TrackDuration   int             `json:"track_duration"`
			TrackPlays      int             `json:"track_plays"`
		} `json:"data"`
		Message string `json:"message"`
		Error   bool   `json:"error"`
	} `json:"user_music"`
	UserRequests WrapperrUserRequests `json:"user_requests"`
}

type WrapperrShowBuddy struct {
	Message       string `json:"message"`
	Error         bool   `json:"error"`
	BuddyName     string `json:"buddy_name"`
	BuddyID       int    `json:"buddy_id"`
	BuddyDuration int    `json:"buddy_duration"`
	BuddyFound    bool   `json:"buddy_found"`
}

type WrapperrLogLine struct {
	Date    string `json:"date"`
	Time    string `json:"time"`
	Message string `json:"message"`
}

type WrapperrLogLineReply struct {
	Message string            `json:"message"`
	Error   bool              `json:"error"`
	Data    []WrapperrLogLine `json:"data"`
	Limit   int               `json:"limit"`
}

type Timezones struct {
	Timezones []string `json:"timezones"`
}
