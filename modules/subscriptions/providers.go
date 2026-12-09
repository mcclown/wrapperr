package subscriptions

import (
	"sort"
	"strings"
	"unicode"
)

// Provider is a watch provider (TMDB's, as Seerr passes them on) a title streams on by subscription in a region.
type Provider struct {
	ID   int    `json:"id"`
	Name string `json:"name"`
}

// channelSuffixes mark a provider that is another service's add-on channel or tier ("Paramount+ Amazon Channel",
// "Netflix Standard with Ads", "Paramount Plus Premium"): the rest of the name is the service's. Longest first.
var channelSuffixes = []string{
	" roku premium channel", " apple tv channel", " amazon channel", " standard with ads", " basic with ads",
	" with ads", " premium", " kids", " channel",
}

// Parent is the service a provider's name stands for: the name without an add-on channel's or tier's words, and
// whether it had any.
func Parent(name string) (string, bool) {
	name = strings.TrimSpace(name)
	lower := strings.ToLower(name)
	for _, suffix := range channelSuffixes {
		if strings.HasSuffix(lower, suffix) && len(lower) > len(suffix) {
			parent, _ := Parent(name[:len(name)-len(suffix)])
			return parent, true
		}
	}
	return name, false
}

// normal is a service name to compare by: lower-case letters and digits only (of any script), "+" read as "plus"
func normal(name string) string {
	name = strings.ReplaceAll(strings.ToLower(name), "+", "plus")
	var b strings.Builder
	for _, r := range name {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			b.WriteRune(r)
		}
	}
	return b.String()
}

// Resolver finds the service in a table a provider stands for.
type Resolver struct {
	byID   map[int]int
	byName map[string]int
	free   map[int]bool
}

// NewResolver indexes a table's services by provider ID and by name.
func NewResolver(t Table) Resolver {
	r := Resolver{byID: map[int]int{}, byName: map[string]int{}, free: map[int]bool{}}
	for i, service := range t.Services {
		for _, id := range service.Providers {
			r.byID[id] = i
		}
		r.byName[normal(service.Name)] = i
	}
	for _, id := range t.Free {
		r.free[id] = true
	}
	return r
}

// Service is the index of the service a provider stands for: by its ID, or failing that by its name (an add-on
// channel's or tier's by its parent's), or -1 when the table has none. free reports a provider that is never counted.
func (r Resolver) Service(p Provider) (service int, free bool) {
	if i, ok := r.byID[p.ID]; ok {
		return i, false
	}
	if r.free[p.ID] {
		return -1, true
	}
	parent, _ := Parent(p.Name)
	for _, name := range []string{p.Name, parent} {
		if i, ok := r.byName[normal(name)]; ok && normal(name) != "" {
			return i, false
		}
	}
	return -1, false
}

// Services are the services a title's providers stand for, each once, in table order.
func (r Resolver) Services(providers []Provider) []int {
	seen := map[int]bool{}
	out := []int{}
	for _, p := range providers {
		if i, _ := r.Service(p); i >= 0 && !seen[i] {
			seen[i] = true
			out = append(out, i)
		}
	}
	sort.Ints(out)
	return out
}

// Unpriced is a provider seen in the data that no service in the table stands for (an add-on channel under its
// parent's name), with the provider IDs seen under that name and how many titles it streams.
type Unpriced struct {
	Name   string `json:"name"`
	IDs    []int  `json:"ids"`
	Titles int    `json:"titles"`
}

// UnpricedProviders lists the providers of the given titles that the table neither prices nor marks free, most
// titles first.
func (r Resolver) UnpricedProviders(titles [][]Provider) []Unpriced {
	byName := map[string]*Unpriced{}
	for _, providers := range titles {
		counted := map[string]bool{}
		for _, p := range providers {
			if i, free := r.Service(p); i >= 0 || free {
				continue
			}
			name, _ := Parent(p.Name)
			key := normal(name)
			if key == "" {
				continue
			}
			entry := byName[key]
			if entry == nil {
				entry = &Unpriced{Name: name, IDs: []int{}}
				byName[key] = entry
			}
			known := false
			for _, id := range entry.IDs {
				known = known || id == p.ID
			}
			if !known {
				entry.IDs = append(entry.IDs, p.ID)
				sort.Ints(entry.IDs)
			}
			if !counted[key] {
				counted[key] = true
				entry.Titles++
			}
		}
	}
	out := make([]Unpriced, 0, len(byName))
	for _, entry := range byName {
		out = append(out, *entry)
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].Titles != out[j].Titles {
			return out[i].Titles > out[j].Titles
		}
		return strings.ToLower(out[i].Name) < strings.ToLower(out[j].Name)
	})
	return out
}
