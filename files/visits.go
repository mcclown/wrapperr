package files

import (
	"bufio"
	"encoding/json"
	"errors"
	"io"
	"log"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Visit stats: per Plex account, how they used the site. Counts and times only, keyed by Plex user ID: no names,
// addresses or browsers. Kept in memory and written to config/visits.json a few seconds after a change.

var visitsPath, _ = filepath.Abs("./config/visits.json")

// VisitRepeat is how soon an open of the same kind by the same account is taken as the same visit (a reload, or
// the page asking again) and not counted again
const VisitRepeat = 10 * time.Minute

// visitSaveDelay is how long changes wait before being written, so a burst of visits is one write
const visitSaveDelay = 3 * time.Second

// VisitKind is what an account did
type VisitKind int

const (
	VisitLog             VisitKind = iota // opened their statistics (the log)
	VisitVoyage                           // opened their voyage
	VisitVoyageEnd                        // reached the end of their voyage
	VisitShareMade                        // made a share link
	VisitShareOpen                        // someone else opened their share link
	VisitShareVoyageOpen                  // someone else opened the voyage on their share link
)

// VisitCount is how many times something happened, and when it was last seen (counted or not)
type VisitCount struct {
	Count int       `json:"count"`
	Last  time.Time `json:"last,omitzero"`
}

// VisitAccount is one Plex account's visits. First, Last and Days are the account's own visits; share link opens
// are other people's and don't move them.
type VisitAccount struct {
	First            time.Time  `json:"first"`
	Last             time.Time  `json:"last"`
	Days             int        `json:"days"`
	LastDay          string     `json:"last_day"`
	Log              VisitCount `json:"log"`
	Voyage           VisitCount `json:"voyage"`
	VoyageEnd        VisitCount `json:"voyage_end"`
	ShareMade        time.Time  `json:"share_made,omitzero"`
	ShareOpens       VisitCount `json:"share_opens"`
	ShareVoyageOpens VisitCount `json:"share_voyage_opens"`
}

// Visits is config/visits.json
type Visits struct {
	// Since is when tracking started: voyage opens and ends and share links are counted from then
	Since time.Time `json:"since"`
	// LogSince is where the log opens read back from the server log start (the wrapped period's start), if any were
	LogSince time.Time                `json:"log_since,omitzero"`
	Accounts map[string]*VisitAccount `json:"accounts"`
}

var (
	visitsMu    sync.Mutex
	visits      *Visits
	visitsTimer *time.Timer
	// visitsKeep is set when config/visits.json is there but couldn't be read or kept aside: it isn't written over
	visitsKeep bool
)

// LoadVisits reads config/visits.json, or starts it (from the server log's statistics requests) when there is
// none. A file that can't be read is kept aside and a new one started. Called at startup; recording a visit loads
// it too if it wasn't.
func LoadVisits(from time.Time, backfill bool) {
	visitsMu.Lock()
	defer visitsMu.Unlock()
	loadVisitsLocked(from, backfill)
}

func loadVisitsLocked(from time.Time, backfill bool) {
	if visits != nil {
		return
	}
	raw, err := os.ReadFile(visitsPath)
	if err == nil {
		var read Visits
		if err = json.Unmarshal(raw, &read); err == nil {
			if read.Accounts == nil {
				read.Accounts = map[string]*VisitAccount{}
			}
			if read.Since.IsZero() {
				read.Since = time.Now()
			}
			visits = &read
			return
		}
		aside := visitsPath + ".corrupt-" + time.Now().Format("20060102-150405")
		log.Println("Failed to read the visit stats (config/visits.json), so new ones are started and the old file is kept as " + filepath.Base(aside) + ". Error: " + err.Error())
		if err := os.Rename(visitsPath, aside); err != nil {
			log.Println("Failed to keep the unreadable visit stats aside, so new ones are not saved. Error: " + err.Error())
			visitsKeep, backfill = true, false
		}
	} else if !errors.Is(err, os.ErrNotExist) {
		// Not readable now (permissions, a lock): counted in memory only, not written over it
		log.Println("Failed to open the visit stats (config/visits.json), so new ones are not saved. Error: " + err.Error())
		visitsKeep, backfill = true, false
	}

	visits = &Visits{Since: time.Now(), Accounts: map[string]*VisitAccount{}}
	if backfill {
		if file, err := os.Open(filepath.Join(filepath.Dir(visitsPath), "wrapperr.log")); err == nil {
			opens, oldest := LogOpensFromLog(file, from)
			file.Close()
			for _, open := range opens {
				visits.record(open.UserID, VisitLog, open.At)
			}
			if len(opens) > 0 {
				// From the wrapped period's start, or the log's first line if it starts later
				visits.LogSince = from
				if oldest.After(from) {
					visits.LogSince = oldest
				}
				log.Println("Visit stats started, with " + strconv.Itoa(len(opens)) + " statistics requests read back from the server log.")
				scheduleVisitsSaveLocked()
			}
		}
	}
	// Otherwise the file is first written when something is counted, so a start without Plex Auth doesn't stop a
	// later one from reading the log back
}

// RecordVisit counts what an account did now. A user ID of 0 or less (no Plex account) is not counted.
func RecordVisit(userID int, kind VisitKind) {
	if userID <= 0 {
		return
	}
	visitsMu.Lock()
	defer visitsMu.Unlock()
	loadVisitsLocked(time.Time{}, false)
	visits.record(userID, kind, time.Now())
	scheduleVisitsSaveLocked()
}

// record counts one visit at the given time
func (v *Visits) record(userID int, kind VisitKind, at time.Time) {
	key := strconv.Itoa(userID)
	account := v.Accounts[key]
	if account == nil {
		account = &VisitAccount{}
		v.Accounts[key] = account
	}
	switch kind {
	case VisitShareOpen:
		account.ShareOpens.add(at)
		return
	case VisitShareVoyageOpen:
		account.ShareVoyageOpens.add(at)
		return
	case VisitLog:
		account.Log.add(at)
	case VisitVoyage:
		account.Voyage.add(at)
	case VisitVoyageEnd:
		// Only after the voyage was served (within a day), as the end is the page's word alone
		if account.Voyage.Last.IsZero() || at.Sub(account.Voyage.Last) > 24*time.Hour {
			return
		}
		account.VoyageEnd.add(at)
	case VisitShareMade:
		account.ShareMade = at
	}
	if account.First.IsZero() || at.Before(account.First) {
		account.First = at
	}
	if at.After(account.Last) {
		account.Last = at
	}
	if day := at.In(time.Local).Format("2006-01-02"); day != account.LastDay && at.Equal(account.Last) {
		account.Days++
		account.LastDay = day
	}
}

// add counts an open, unless the last one of its kind was less than VisitRepeat before it
func (c *VisitCount) add(at time.Time) {
	if c.Last.IsZero() || at.Sub(c.Last) >= VisitRepeat {
		c.Count++
	}
	if at.After(c.Last) {
		c.Last = at
	}
}

// GetVisits is a copy of the visit stats
func GetVisits() Visits {
	visitsMu.Lock()
	defer visitsMu.Unlock()
	loadVisitsLocked(time.Time{}, false)
	copied := Visits{Since: visits.Since, LogSince: visits.LogSince, Accounts: make(map[string]*VisitAccount, len(visits.Accounts))}
	for key, account := range visits.Accounts {
		account := *account
		copied.Accounts[key] = &account
	}
	return copied
}

func scheduleVisitsSaveLocked() {
	if visitsTimer == nil && !visitsKeep {
		visitsTimer = time.AfterFunc(visitSaveDelay, SaveVisits)
	}
}

// SaveVisits writes config/visits.json now if it has changes waiting, through a temporary file so a reader never
// sees half of it
func SaveVisits() {
	visitsMu.Lock()
	defer visitsMu.Unlock()
	if visitsTimer == nil {
		return
	}
	visitsTimer.Stop()
	visitsTimer = nil
	if visits == nil || visitsKeep {
		return
	}
	raw, err := json.MarshalIndent(visits, "", "    ")
	if err == nil {
		err = writeVisits(raw)
	}
	if err != nil {
		log.Println("Failed to save the visit stats. Error: " + err.Error())
	}
}

func writeVisits(raw []byte) error {
	temp, err := os.CreateTemp(filepath.Dir(visitsPath), ".visits-*")
	if err != nil {
		return err
	}
	if _, err := temp.Write(raw); err != nil {
		temp.Close()
		os.Remove(temp.Name())
		return err
	}
	if err := temp.Close(); err != nil {
		os.Remove(temp.Name())
		return err
	}
	if err := os.Rename(temp.Name(), visitsPath); err != nil {
		os.Remove(temp.Name())
		return err
	}
	return nil
}

// LogOpen is a statistics request read back from the server log
type LogOpen struct {
	UserID int
	At     time.Time
}

var logLine = regexp.MustCompile(`^(\d{4}/\d{2}/\d{2} \d{2}:\d{2}:\d{2}) (.*)$`)

// logPairing is how long after "New wrap request." its "Getting stats for" line may come (the Tautulli check and
// user sync are in between)
const logPairing = 2 * time.Minute

// LogOpensFromLog reads the users' own statistics requests from wrapperr.log, from the given time on, and the time
// of the log's first line. "Getting
// stats for: <username> <friendly name> <user ID> <email>" is also logged for an admin's requests, the voyage
// and caching, so only one following a user's "New wrap request." (logged first by a user's request alone) is
// taken. The log's times are the server's local time.
func LogOpensFromLog(r io.Reader, from time.Time) (opens []LogOpen, oldest time.Time) {
	var pending []time.Time
	scanner := bufio.NewScanner(r)
	scanner.Buffer(make([]byte, 64*1024), 1024*1024)
	for scanner.Scan() {
		m := logLine.FindStringSubmatch(strings.TrimRight(scanner.Text(), "\r"))
		if m == nil {
			continue
		}
		at, err := time.ParseInLocation("2006/01/02 15:04:05", m[1], time.Local)
		if err != nil {
			continue
		}
		if oldest.IsZero() {
			oldest = at
		}
		message := m[2]
		if message == "New wrap request." {
			pending = append(pending, at)
			continue
		}
		details, ok := strings.CutPrefix(message, "Getting stats for: ")
		if !ok {
			continue
		}
		for len(pending) > 0 && at.Sub(pending[0]) > logPairing {
			pending = pending[1:]
		}
		if len(pending) == 0 {
			continue // not a user's own request
		}
		pending = pending[1:]
		if id := logUserID(details); id > 0 && !at.Before(from) {
			opens = append(opens, LogOpen{UserID: id, At: at})
		}
	}
	return opens, oldest
}

// logUserID is the user ID in "<username> <friendly name> <user ID> <email>": the last word, or the one before an
// email (a friendly name can have spaces, an email can be empty)
func logUserID(details string) int {
	words := strings.Fields(details)
	if len(words) == 0 {
		return 0
	}
	last := words[len(words)-1]
	if strings.Contains(last, "@") {
		if len(words) < 2 {
			return 0
		}
		last = words[len(words)-2]
	}
	id, err := strconv.Atoi(last)
	if err != nil {
		return 0
	}
	return id
}
