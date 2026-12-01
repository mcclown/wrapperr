package voyage

import (
	"math"
	"sort"

	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules/analysis"
)

// The achievements read from Plex's metadata: the old salt (old films), the rare pearl (a top-rated title few
// others saw) and the albatross (the widest range of genres on the server).

// oldSalt is enough films from before the rules' year watched, standing on the oldest of them, the day it was first
// watched. of is that year.
func oldSalt(sessions []analysis.Session, a analysis.Analysis, metadata func(int) (models.PlexMetadata, bool), r Rules) *Creature {
	year := func(t int) int {
		if y := a.Titles[t].Year; y > 0 {
			return y
		}
		if m, ok := metadata(t); ok {
			return m.Year
		}
		return 0
	}
	first := map[int]int{} // each old film and the day it was first watched
	for _, s := range sessions {
		if !s.Watched || a.Titles[s.Title].Type != "movie" {
			continue
		}
		if y := year(s.Title); y > 0 && y < r.OldSaltBefore {
			if d, ok := first[s.Title]; !ok || s.Day < d {
				first[s.Title] = s.Day
			}
		}
	}
	if len(first) < r.OldSaltFilms {
		return nil
	}
	oldest := -1
	for _, t := range sortedKeys(first) {
		if oldest < 0 || year(t) < year(oldest) || (year(t) == year(oldest) && first[t] < first[oldest]) {
			oldest = t
		}
	}
	before := r.OldSaltBefore
	return &Creature{Kind: "oldsalt", T: &oldest, Day: first[oldest], N: float64(len(first)), Of: &before}
}

// pearl is the best-rated title the account watched an hour or more of that few others on the server watched,
// rated highly by both critics and audiences, leaving out titles another sighting already stands for. n is its
// audience rating, score its critic rating, of how many others watched it.
func pearl(marks []Mark, user int, o others, metadata func(int) (models.PlexMetadata, bool), taken map[int]bool, r Rules) *Creature {
	var best *Creature
	bestScore := 0.0
	for _, m := range marks {
		if taken[m.T] || m.Plays == 0 || m.Hours < r.PearlHours {
			continue
		}
		meta, ok := metadata(m.T)
		if !ok || meta.Rating < r.PearlRating || meta.AudienceRating < r.PearlRating {
			continue
		}
		seen := 0
		for viewer := range o.viewers[m.T] {
			if viewer != user {
				seen++
			}
		}
		if seen > r.PearlOthers {
			continue
		}
		if score := meta.Rating + meta.AudienceRating; best == nil || score > bestScore {
			t, critic := m.T, meta.Rating
			best, bestScore = &Creature{Kind: "pearl", T: &t, Day: m.Peak, N: meta.AudienceRating, Score: &critic, Of: &seen, Tier: "loud"}, score
		}
	}
	return best
}

// albatrosses are the crews with the widest range of genres watched this period (the rules' number of them, ties
// included), each standing on the day it first watched the last of its genres. n is its genres, of how many genres
// were watched on the server at all.
func albatrosses(a analysis.Analysis, users []int, metadata func(int) (models.PlexMetadata, bool), r Rules) map[int]Creature {
	genres := map[int]map[string]int{} // by user: each genre and the day first watched
	all := map[string]bool{}
	crew := map[int]bool{}
	for _, u := range users {
		crew[u] = true
	}
	sessions := append([]analysis.Session(nil), a.Sessions...)
	sort.SliceStable(sessions, func(i, j int) bool { return sessions[i].Start < sessions[j].Start })
	for _, s := range sessions {
		if !s.Watched || !crew[s.UserID] {
			continue
		}
		m, ok := metadata(s.Title)
		if !ok {
			continue
		}
		for _, g := range m.Genres {
			if g == "" {
				continue
			}
			all[g] = true
			if genres[s.UserID] == nil {
				genres[s.UserID] = map[string]int{}
			}
			if _, seen := genres[s.UserID][g]; !seen {
				genres[s.UserID][g] = s.Day
			}
		}
	}
	var counts []int
	for _, gs := range genres {
		counts = append(counts, len(gs))
	}
	if len(counts) == 0 || r.Albatross <= 0 {
		return nil
	}
	sort.Sort(sort.Reverse(sort.IntSlice(counts)))
	least := counts[min(r.Albatross, len(counts))-1] // the Nth widest range: anyone level with it is in
	out := map[int]Creature{}
	for u, gs := range genres {
		if len(gs) < least || len(gs) == 0 {
			continue
		}
		day := 0
		for _, d := range gs {
			day = int(math.Max(float64(day), float64(d)))
		}
		of := len(all)
		out[u] = Creature{Kind: "albatross", Day: day, N: float64(len(gs)), Of: &of}
	}
	return out
}
