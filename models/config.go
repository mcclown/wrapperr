package models

type WrapperrConfig struct {
	TautulliConfig     []TautulliConfig  `json:"tautulli_config"`
	SeerrConfig        SeerrConfig       `json:"seerr_config"`
	WrapperrCustomize  WrapperrCustomize `json:"wrapperr_customize"`
	WrapperrVersion    string            `json:"wrapperr_version"`
	Timezone           string            `json:"timezone"`
	ApplicationName    string            `json:"application_name"`
	ApplicationURL     string            `json:"application_url"`
	UseCache           bool              `json:"use_cache"`
	UseLogs            bool              `json:"use_logs"`
	ClientKey          string            `json:"client_key"`
	WrapperrRoot       string            `json:"wrapperr_root"`
	PrivateKey         string            `json:"private_key"`
	CreateShareLinks   bool              `json:"create_share_links"`
	WrappedStart       int               `json:"wrapped_start"`
	WrappedEnd         int               `json:"wrapped_end"`
	WrappedDynamic     bool              `json:"wrapped_dynamic"`
	WrappedDynamicDays int               `json:"wrapped_dynamic_days"`
	WrapperrPort       int               `json:"wrapperr_port"`
	PlexAuth           bool              `json:"plex_auth"`
	BasicAuth          bool              `json:"basic_auth"`
	WinterTheme        bool              `json:"winter_theme"`
	DisableAdminPage   bool              `json:"disable_admin_page"`
	TrustedProxies     []string          `json:"trusted_proxies"`
	ClientIPHeader     string            `json:"client_ip_header"`
	AdminNetworks      []string          `json:"admin_networks"`
	VoyageEnabled      bool              `json:"voyage_enabled"`
	VoyageMusic        string            `json:"voyage_music"`      // an audio file in config/voyage/, or "" for none
	VoyageFrontPage    string            `json:"voyage_front_page"` // the front page's first button: "voyage" (also when "") or "log"
	// The subscription figures: Seerr's watch providers looked up for played titles, in the region's prices
	SubscriptionsEnabled bool   `json:"subscriptions_enabled"`
	SubscriptionsRegion  string `json:"subscriptions_region"` // an ISO 3166-1 country code; "" is AU
}

type SetWrapperrConfig struct {
	ClearCache        bool              `json:"clear_cache"`
	ClearPosterCache  bool              `json:"clear_poster_cache"`
	DataType          string            `json:"data_type"`
	TautulliConfig    []TautulliConfig  `json:"tautulli_config"`
	SeerrConfig       SeerrConfig       `json:"seerr_config"`
	WrapperrCustomize WrapperrCustomize `json:"wrapperr_customize"`
	WrapperrData      struct {
		UseCache           bool      `json:"use_cache"`
		UseLogs            bool      `json:"use_logs"`
		PlexAuth           bool      `json:"plex_auth"`
		BasicAuth          bool      `json:"basic_auth"`
		WrapperrRoot       string    `json:"wrapperr_root"`
		CreateShareLinks   bool      `json:"create_share_links"`
		Timezone           string    `json:"timezone"`
		ApplicationName    string    `json:"application_name"`
		ApplicationURL     string    `json:"application_url"`
		WrappedStart       int       `json:"wrapped_start"`
		WrappedEnd         int       `json:"wrapped_end"`
		WinterTheme        bool      `json:"winter_theme"`
		WrappedDynamic     bool      `json:"wrapped_dynamic"`
		WrappedDynamicDays int       `json:"wrapped_dynamic_days"`
		TrustedProxies     *[]string `json:"trusted_proxies"`
		ClientIPHeader     *string   `json:"client_ip_header"`
		AdminNetworks      *[]string `json:"admin_networks"`
		VoyageEnabled      *bool     `json:"voyage_enabled"`
		VoyageMusic        *string   `json:"voyage_music"`
		VoyageFrontPage    *string   `json:"voyage_front_page"`
	} `json:"wrapperr_data"`
}
