package subscriptions

import (
	"math"
	"sort"
	"time"
)

// MinMinutes: a play shorter than this (a sample, a click by mistake) doesn't make a title count for its month
const MinMinutes = 5

// ReadyShare is how many of an account's titles must have been looked up for its figure to be shown
const ReadyShare = 0.8

// Play is a play of a title (an index the caller chooses, as the analysis' title index).
type Play struct {
	Title   int
	Start   int64 // Unix seconds
	Minutes float64
}

// Status is what is known of where a title streams.
type Status int

const (
	// Unknown: not looked up yet; left out of the figure until it is
	Unknown Status = iota
	// Known: looked up; its services may be none (rent or buy only, not streaming, or no TMDB ID)
	Known
	// Gone: can't be looked up (gone from Plex before its TMDB ID was read); left out of the figure altogether
	Gone
)

// Lookup is a title's services (indices into the table's services) and whether they are known yet.
type Lookup func(title int) ([]int, Status)

// Month is one calendar month's subscriptions.
type Month struct {
	Month    string   `json:"month"` // YYYY-MM
	Cost     float64  `json:"cost"`
	Services []string `json:"services"`
	Titles   int      `json:"titles"` // titles played that month on a priced service
}

// ServiceMonths is a service's share of the year.
type ServiceMonths struct {
	Name    string  `json:"name"`
	Months  int     `json:"months"`
	Monthly float64 `json:"monthly"`
	Cost    float64 `json:"cost"`
}

// Figure is an account's subscriptions for the period.
type Figure struct {
	Currency string          `json:"currency"`
	Total    float64         `json:"total"`
	Months   []Month         `json:"months"`
	Services []ServiceMonths `json:"services"` // most months first
	// Titles are those played in the period; Covered stream on a priced service, Uncovered on none (or have no TMDB
	// ID), Unknown haven't been looked up yet
	Titles    int  `json:"titles"`
	Covered   int  `json:"covered"`
	Uncovered int  `json:"uncovered"`
	Unknown   int  `json:"unknown"`
	Ready     bool `json:"ready"` // enough titles are known (ReadyShare) for the figure to be shown
}

// Compute works out an account's figure from its plays: for each calendar month (in zone) the cheapest services
// covering the titles played that month (a show counts if any episode was), summed over the months.
func Compute(plays []Play, lookup Lookup, table Table, zone *time.Location) Figure {
	if zone == nil {
		zone = time.UTC
	}
	prices := make([]float64, len(table.Services))
	for i, service := range table.Services {
		prices[i] = service.Monthly
	}
	figure := Figure{Currency: table.Currency, Months: []Month{}, Services: []ServiceMonths{}}

	months := map[string]map[int]bool{}
	titles := map[int]bool{}
	for _, play := range plays {
		if play.Minutes < MinMinutes {
			continue
		}
		titles[play.Title] = true
		month := time.Unix(play.Start, 0).In(zone).Format("2006-01")
		if months[month] == nil {
			months[month] = map[int]bool{}
		}
		months[month][play.Title] = true
	}

	services := map[int][]int{}
	for title := range titles {
		found, status := lookup(title)
		if status == Gone {
			continue
		}
		figure.Titles++
		switch {
		case status == Unknown:
			figure.Unknown++
		case len(found) == 0:
			figure.Uncovered++
		default:
			figure.Covered++
			services[title] = found
		}
	}
	figure.Ready = figure.Titles > 0 && float64(figure.Titles-figure.Unknown) >= ReadyShare*float64(figure.Titles)

	keys := make([]string, 0, len(months))
	for month := range months {
		keys = append(keys, month)
	}
	sort.Strings(keys)
	monthsOf := map[int]int{}
	for _, key := range keys {
		var sets [][]int
		for title := range months[key] {
			if s := services[title]; len(s) > 0 {
				sets = append(sets, s)
			}
		}
		if len(sets) == 0 {
			continue
		}
		chosen := Cover(sets, prices)
		month := Month{Month: key, Services: []string{}, Titles: len(sets)}
		for _, s := range chosen {
			month.Cost += prices[s]
			month.Services = append(month.Services, table.Services[s].Name)
			monthsOf[s]++
		}
		month.Cost = cents(month.Cost)
		figure.Total += month.Cost
		figure.Months = append(figure.Months, month)
	}
	figure.Total = cents(figure.Total)
	for s, n := range monthsOf {
		service := table.Services[s]
		figure.Services = append(figure.Services, ServiceMonths{Name: service.Name, Months: n, Monthly: service.Monthly, Cost: cents(service.Monthly * float64(n))})
	}
	sort.Slice(figure.Services, func(i, j int) bool {
		a, b := figure.Services[i], figure.Services[j]
		if a.Months != b.Months {
			return a.Months > b.Months
		}
		if a.Cost != b.Cost {
			return a.Cost > b.Cost
		}
		return a.Name < b.Name
	})
	return figure
}

func cents(x float64) float64 {
	return math.Round(x*100) / 100
}
