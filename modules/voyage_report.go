package modules

import (
	"sort"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/voyage"
)

// VoyageReport is the admin's view of the voyage's sightings across the server: who found each kind, what the
// narwhal stands for, and how many crew's-eye shots each voyage got. It names Plex usernames, never friendly names.
type VoyageReport struct {
	Crews   int                  `json:"crews"`
	Kinds   []VoyageReportKind   `json:"kinds"`
	Narwhal VoyageReportNarwhal  `json:"narwhal"`
	Voyages []VoyageReportVoyage `json:"voyages"`
}

// VoyageReportKind is one kind of sighting and the crews that found it.
type VoyageReportKind struct {
	Kind        string   `json:"kind"`
	Achievement bool     `json:"achievement"` // its card says how few crews hold it
	Holders     []string `json:"holders"`
}

// VoyageReportNarwhal is the server's rarest achievement and whether it is rare enough for the narwhal.
type VoyageReportNarwhal struct {
	Held  int      `json:"held"`
	Kinds []string `json:"kinds"`
	Comes bool     `json:"comes"`
}

// VoyageReportVoyage is one crew's voyage: its sightings by tier.
type VoyageReportVoyage struct {
	Account     string `json:"account"`
	Shots       int    `json:"shots"`       // crew's-eye shots
	Highlighted int    `json:"highlighted"` // sailed past with a highlighted card
	Ambient     int    `json:"ambient"`
}

// GetVoyageReport builds the report from the play cache as it stands (it isn't refreshed first), with the rules
// in force.
func GetVoyageReport(config models.WrapperrConfig) (voyage.Rules, VoyageReport, error) {
	files.GetVoyageEvents(voyage.DefaultEvents)
	voyageSeerrRequests(config)
	voyages.Lock()
	defer voyages.Unlock()
	sea, err := currentSea(config, voyageSeerrCopy(config))
	if err != nil {
		return voyage.Rules{}, VoyageReport{}, err
	}
	report := VoyageReport{Crews: sea.fleet.Crews, Kinds: []VoyageReportKind{}, Voyages: []VoyageReportVoyage{}}
	held, kinds := sea.fleet.Rarest()
	report.Narwhal = VoyageReportNarwhal{Held: held, Kinds: append([]string{}, kinds...), Comes: held > 0 && held <= sea.rules.Narwhal}
	for _, kind := range voyage.Kinds() {
		row := VoyageReportKind{Kind: kind, Achievement: voyage.IsAchievement(kind), Holders: []string{}}
		from := []string{kind} // (the narwhal's row is filled from the voyages below)
		if kind == "narwhal" {
			from = nil
		}
		seen := map[string]bool{}
		for _, k := range from {
			for _, h := range sea.fleet.Holders[k] {
				if !seen[h.Account] {
					seen[h.Account] = true
					row.Holders = append(row.Holders, h.Account)
				}
			}
		}
		report.Kinds = append(report.Kinds, row)
	}
	var narwhals []string
	for _, user := range sea.fleet.Users {
		built, err := builtFrom(sea, user.UserID, config)
		if err != nil || len(built.document.Voyages) == 0 {
			continue
		}
		row := VoyageReportVoyage{Account: user.Account}
		for _, c := range built.document.Voyages[0].Creatures {
			switch c.Tier {
			case "cine":
				row.Shots++
			case "loud":
				row.Highlighted++
			default:
				row.Ambient++
			}
		}
		report.Voyages = append(report.Voyages, row)
		if hasNarwhal(built.document.Voyages[0].Creatures) {
			narwhals = append(narwhals, user.Account)
		}
	}
	// The narwhal's row: the crews whose voyages have one (one can be left out for lack of room at the end)
	for i := range report.Kinds {
		if report.Kinds[i].Kind == "narwhal" {
			sort.Strings(narwhals)
			report.Kinds[i].Holders = append([]string{}, narwhals...)
		}
	}
	return sea.rules, report, nil
}

// hasNarwhal reports whether a voyage's sightings include the narwhal
func hasNarwhal(cs []voyage.Creature) bool {
	for _, c := range cs {
		if c.Kind == "narwhal" {
			return true
		}
	}
	return false
}
