// Package subscriptions works out, roughly, what the streaming subscriptions covering what an account watched would
// have cost: month by month, the cheapest set of subscription services that streams every title played that month.
// It reads the per-account analysis, where each title streams (from Seerr's watch providers) and a price table, and
// does no I/O.
package subscriptions

import (
	_ "embed"
	"encoding/json"
	"errors"
	"math"
	"regexp"
	"strconv"
	"strings"
)

// DefaultRegion is the region the figures are for when none is set: an ISO 3166-1 country code
const DefaultRegion = "AU"

//go:embed prices_au.json
var defaultPrices []byte

// Service is a subscription service in a price table: its cheapest plan without ads, and the watch providers (TMDB
// provider IDs) it stands for, its add-on channels and ad tiers included.
type Service struct {
	Name      string  `json:"name"`
	Plan      string  `json:"plan"`
	Monthly   float64 `json:"monthly"`
	Providers []int   `json:"providers"`
}

// Table is one region's prices. Free are providers never counted and never listed as missing a price: free and
// ads-only services, and stores that rent or sell titles.
type Table struct {
	Region   string    `json:"region"`
	Currency string    `json:"currency"` // put before a price, as "$"
	Checked  string    `json:"checked"`  // when the prices were looked up, YYYY-MM-DD
	Note     string    `json:"note"`
	Sources  []string  `json:"sources"`
	Services []Service `json:"services"`
	Free     []int     `json:"free"`
}

// Prices are the price tables, one per region, as kept in config/subscription_prices.json.
type Prices struct {
	Tables []Table `json:"tables"`
}

// DefaultPrices are the built-in tables (Australia's only).
func DefaultPrices() Prices {
	var prices Prices
	if err := json.Unmarshal(defaultPrices, &prices); err != nil {
		panic("subscriptions: the built-in prices are not valid JSON: " + err.Error())
	}
	return prices
}

// ParsePrices reads a prices file, each table checked.
func ParsePrices(raw []byte) (Prices, error) {
	var prices Prices
	if err := json.Unmarshal(raw, &prices); err != nil {
		return Prices{}, err
	}
	for _, table := range prices.Tables {
		if err := table.Validate(); err != nil {
			return Prices{}, err
		}
	}
	return prices, nil
}

// For is the table for a region, falling back to the built-in one for it; ok is false when there is neither.
func (p Prices) For(region string) (Table, bool) {
	region = NormalRegion(region)
	for _, table := range p.Tables {
		if NormalRegion(table.Region) == region {
			return table, true
		}
	}
	for _, table := range DefaultPrices().Tables {
		if table.Region == region {
			return table, true
		}
	}
	return Table{Region: region}, false
}

// With is the prices with a region's table put in (replacing one for the same region).
func (p Prices) With(table Table) Prices {
	out := Prices{Tables: []Table{}}
	for _, t := range p.Tables {
		if NormalRegion(t.Region) != NormalRegion(table.Region) {
			out.Tables = append(out.Tables, t)
		}
	}
	out.Tables = append(out.Tables, table)
	return out
}

var regionPattern = regexp.MustCompile(`^[A-Z]{2}$`)

// NormalRegion is a region code in capitals, or DefaultRegion for none.
func NormalRegion(region string) string {
	region = strings.ToUpper(strings.TrimSpace(region))
	if region == "" {
		return DefaultRegion
	}
	return region
}

// ValidRegion reports whether a region is a two-letter country code.
func ValidRegion(region string) bool {
	return regionPattern.MatchString(NormalRegion(region))
}

// Limits on a table, so an edited file stays sensible
const (
	maxServices  = 100
	maxProviders = 50
	maxMonthly   = 1000
	maxText      = 200
	maxSources   = 30
	maxFree      = 500
)

// Validate checks a table: a region code, services with names and prices, and no provider under two services.
func (t Table) Validate() error {
	if !regionPattern.MatchString(t.Region) {
		return errors.New("The region must be a two-letter country code, as AU.")
	}
	if len([]rune(t.Currency)) > 5 {
		return errors.New("The currency symbol can be at most 5 characters.")
	}
	if len(t.Checked) > 40 || len(t.Note) > 2000 || len(t.Sources) > maxSources {
		return errors.New("The date, note or sources are too long.")
	}
	for _, source := range t.Sources {
		if len(source) > 500 {
			return errors.New("A source can be at most 500 characters.")
		}
	}
	if len(t.Services) == 0 {
		return errors.New("A table needs at least one service.")
	}
	if len(t.Services) > maxServices {
		return errors.New("A table can have at most " + strconv.Itoa(maxServices) + " services.")
	}
	if len(t.Free) > maxFree {
		return errors.New("Too many free providers.")
	}
	owner := map[int]string{}
	names := map[string]bool{}
	for _, service := range t.Services {
		name := strings.TrimSpace(service.Name)
		if name == "" || len(name) > maxText || len(service.Plan) > maxText {
			return errors.New("Every service needs a name, of at most " + strconv.Itoa(maxText) + " characters.")
		}
		// Names are matched as the resolver matches them ("Disney+" and "Disney Plus" are one)
		if names[normal(name)] {
			return errors.New(name + " is in the table twice.")
		}
		names[normal(name)] = true
		if math.IsNaN(service.Monthly) || service.Monthly <= 0 || service.Monthly > maxMonthly {
			return errors.New(name + " needs a monthly price above 0 and at most " + strconv.Itoa(maxMonthly) + ".")
		}
		if len(service.Providers) > maxProviders {
			return errors.New(name + " has too many providers.")
		}
		for _, id := range service.Providers {
			if id <= 0 {
				return errors.New(name + " has a provider ID that isn't a positive number.")
			}
			if other, ok := owner[id]; ok {
				return errors.New("Provider " + strconv.Itoa(id) + " is under both " + other + " and " + name + ".")
			}
			owner[id] = name
		}
	}
	for _, id := range t.Free {
		if id <= 0 {
			return errors.New("A free provider ID isn't a positive number.")
		}
		if other, ok := owner[id]; ok {
			return errors.New("Provider " + strconv.Itoa(id) + " is both free and under " + other + ".")
		}
	}
	return nil
}
