package models

// PlexMetadata is what Wrapperr keeps about a movie or show from Tautulli's get_metadata, cached in
// metadata.json under its server hash and rating key. It holds library details only, nothing about who watched.
type PlexMetadata struct {
	MediaType string `json:"media_type"` // "movie" or "show"
	Year      int    `json:"year"`
	AddedAt   int64  `json:"added_at"` // when it was added to Plex, Unix seconds
	// Episodes is how many episodes of a show are in Plex (Tautulli's children_count for a show); 0 for a movie
	Episodes       int      `json:"episodes"`
	Rating         float64  `json:"rating"`          // the critic rating, 0 to 10, or 0 when there is none
	AudienceRating float64  `json:"audience_rating"` // 0 to 10, or 0 when there is none
	ContentRating  string   `json:"content_rating"`
	Genres         []string `json:"genres"`
	Thumb          string   `json:"thumb"` // the poster's Plex path
	Art            string   `json:"art"`   // the backdrop's Plex path
	// TMDB is the title's TMDB ID from its Plex GUIDs (a show's own, not an episode's), or 0 without one. IDs says
	// the GUIDs were read, which entries fetched before they were aren't.
	TMDB int  `json:"tmdb,omitempty"`
	IDs  bool `json:"ids,omitempty"`
	// Checked is when it was last fetched, Unix seconds. Missing means Plex didn't know the key then; what was known
	// before is kept, since Tautulli gives the same reply when Plex is briefly out of reach.
	Checked int64 `json:"checked"`
	Missing bool  `json:"missing,omitempty"`
}
