package files

import (
	"encoding/json"
	"errors"
	"log"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
)

// Where titles stream (Seerr's watch providers, looked up by TMDB ID) and the subscription prices, for the
// subscription figures.

var (
	watchProvidersPath, _     = filepath.Abs("./config/watch_providers.json")
	subscriptionPricesPath, _ = filepath.Abs("./config/subscription_prices.json")
)

// watchProvidersMu serialises changes to watch_providers.json and keeps reads apart from them; pricesMu the same
// for subscription_prices.json
var (
	watchProvidersMu sync.RWMutex
	pricesMu         sync.RWMutex
)

// WatchProvider is a subscription provider a title streams on.
type WatchProvider struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

// WatchProviders is what Seerr said of a title: when it was asked, for which region, whether it knew the title, and
// the subscription ("flatrate") providers it streams on there. Failed is Seerr answering with an error for the
// title, which is asked again sooner and meanwhile counts as not looked up. Library details only, nothing about
// who watched.
type WatchProviders struct {
	Checked   int64           `json:"checked"` // Unix seconds
	Region    string          `json:"region"`
	Found     bool            `json:"found"`
	Failed    bool            `json:"failed,omitempty"`
	Providers []WatchProvider `json:"providers"`
}

// WatchProvidersKey is a title's key in watch_providers.json: "movie:<TMDB ID>" or "tv:<TMDB ID>".
func WatchProvidersKey(kind string, tmdbID int) string {
	return kind + ":" + strconv.Itoa(tmdbID)
}

// GetWatchProviders reads watch_providers.json; a missing or unreadable file is an empty cache.
func GetWatchProviders() (map[string]WatchProviders, error) {
	watchProvidersMu.RLock()
	defer watchProvidersMu.RUnlock()
	return getWatchProviders()
}

func getWatchProviders() (map[string]WatchProviders, error) {
	cache := map[string]WatchProviders{}
	file, err := os.ReadFile(watchProvidersPath)
	if errors.Is(err, os.ErrNotExist) {
		return cache, nil
	} else if err != nil {
		return cache, err
	}
	if err := json.Unmarshal(file, &cache); err != nil {
		log.Println("watch_providers.json is unreadable, starting it again. Error: " + err.Error())
		return map[string]WatchProviders{}, nil
	}
	return cache, nil
}

// UpdateWatchProviders merges entries into watch_providers.json, replacing the file in one step.
func UpdateWatchProviders(entries map[string]WatchProviders) error {
	if len(entries) == 0 {
		return nil
	}
	watchProvidersMu.Lock()
	defer watchProvidersMu.Unlock()
	cache, err := getWatchProviders()
	if err != nil {
		return err
	}
	for key, entry := range entries {
		cache[key] = entry
	}
	file, err := json.Marshal(cache)
	if err != nil {
		return err
	}
	return replaceFile(watchProvidersPath, file)
}

// GetSubscriptionPrices reads subscription_prices.json, or nil when there is none (the built-in prices apply).
func GetSubscriptionPrices() ([]byte, error) {
	pricesMu.RLock()
	defer pricesMu.RUnlock()
	file, err := os.ReadFile(subscriptionPricesPath)
	if errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	return file, err
}

// SaveSubscriptionPrices writes subscription_prices.json.
func SaveSubscriptionPrices(raw []byte) error {
	pricesMu.Lock()
	defer pricesMu.Unlock()
	return replaceFile(subscriptionPricesPath, raw)
}

// replaceFile writes a file through a temporary one beside it, so a reader never sees half of it
func replaceFile(path string, data []byte) error {
	temp := path + ".tmp"
	if err := os.WriteFile(temp, data, 0644); err != nil {
		return err
	}
	if err := os.Rename(temp, path); err != nil {
		os.Remove(temp)
		return err
	}
	return nil
}

// SubscriptionFileStamps changes when the files the subscription figures come from (other than the play cache)
// do: the Plex metadata (TMDB IDs), the watch providers, the prices and the settings.
func SubscriptionFileStamps() string {
	var parts []string
	for _, path := range []string{metadataPath, watchProvidersPath, subscriptionPricesPath, config_path} {
		info, err := os.Stat(path)
		if err != nil {
			parts = append(parts, "-")
			continue
		}
		parts = append(parts, strconv.FormatInt(info.ModTime().UnixNano(), 10)+":"+strconv.FormatInt(info.Size(), 10))
	}
	return strings.Join(parts, "|")
}
