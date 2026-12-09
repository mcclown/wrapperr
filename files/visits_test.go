package files

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestVisitRepeat(t *testing.T) {
	v := &Visits{Accounts: map[string]*VisitAccount{}}
	at := time.Date(2026, 12, 1, 20, 0, 0, 0, time.Local)
	for _, minutes := range []int{0, 5, 9, 25, 30, 41} {
		v.record(7, VisitLog, at.Add(time.Duration(minutes)*time.Minute))
	}
	// 0 counts; 5 and 9 are reloads; 25 is 16 minutes after the last; 30 a reload; 41 is 11 minutes after it
	if got := v.Accounts["7"].Log.Count; got != 3 {
		t.Fatalf("log opens %d, want 3", got)
	}
	// Another kind is counted on its own
	v.record(7, VisitVoyage, at.Add(42*time.Minute))
	if got := v.Accounts["7"].Voyage.Count; got != 1 {
		t.Fatalf("voyage opens %d, want 1", got)
	}
	a := v.Accounts["7"]
	if !a.First.Equal(at) || !a.Last.Equal(at.Add(42*time.Minute)) || a.Days != 1 {
		t.Fatalf("first %v last %v days %d", a.First, a.Last, a.Days)
	}
	v.record(7, VisitLog, at.Add(24*time.Hour))
	if a.Days != 2 || a.Log.Count != 4 {
		t.Fatalf("next day: days %d, log %d", a.Days, a.Log.Count)
	}

	// Someone opening a share link counts for its owner, but isn't the owner's visit
	v.record(9, VisitShareOpen, at)
	v.record(9, VisitShareVoyageOpen, at)
	if b := v.Accounts["9"]; b.ShareOpens.Count != 1 || b.ShareVoyageOpens.Count != 1 || !b.First.IsZero() || b.Days != 0 {
		t.Fatalf("share opens moved the owner's visits: %+v", b)
	}
}

func TestLogOpensFromLog(t *testing.T) {
	logText := strings.Join([]string{
		"2025/12/30 10:00:00 New wrap request.",
		"2025/12/30 10:00:01 Getting stats for: before Before 11 before@example.com", // before the period
		"2026/01/02 09:00:00 New wrap request.",
		"2026/01/02 09:00:02 Getting stats for: alice Alice Smith Jr 101 alice@example.com",
		"2026/01/02 09:01:00 Admin requesting user statistics.",
		"2026/01/02 09:01:01 Getting stats for: bob Bob 102 bob@example.com",    // an admin's
		"2026/01/02 09:02:00 Getting stats for: carol Carol 103 ",               // the voyage refreshing: no request first
		"2026/01/02 09:03:00 New wrap request.",                                 // refused before its stats
		"2026/01/02 09:10:00 Getting stats for: dave Dave 104 dave@example.com", // too long after it to be its own
		"not a log line",
		"2026/01/02 09:20:00 New wrap request.",
		"2026/01/02 09:20:00 New wrap request.",
		"2026/01/02 09:20:03 Getting stats for: erin  105 \r",
		"2026/01/02 09:20:04 Getting stats for: frank Frank 106 frank@example.com",
		"2026/01/02 09:20:05 Getting stats for: grace Grace 107 grace@example.com", // both requests used up
	}, "\n")
	from := time.Date(2026, 1, 1, 0, 0, 0, 0, time.Local)
	opens, oldest := LogOpensFromLog(strings.NewReader(logText), from)
	if !oldest.Equal(time.Date(2025, 12, 30, 10, 0, 0, 0, time.Local)) {
		t.Fatalf("oldest %v", oldest)
	}
	var ids []int
	for _, open := range opens {
		ids = append(ids, open.UserID)
	}
	want := []int{101, 105, 106}
	if len(ids) != len(want) {
		t.Fatalf("opens %v, want %v", ids, want)
	}
	for i := range want {
		if ids[i] != want[i] {
			t.Fatalf("opens %v, want %v", ids, want)
		}
	}
	if !opens[0].At.Equal(time.Date(2026, 1, 2, 9, 0, 2, 0, time.Local)) {
		t.Fatalf("time %v", opens[0].At)
	}
}

// useVisitsDir points the visit stats at a temporary folder for one test
func useVisitsDir(t *testing.T) string {
	dir := t.TempDir()
	restore := UseConfigDir(dir)
	t.Cleanup(restore)
	return dir
}

func TestVisitsRoundTrip(t *testing.T) {
	dir := useVisitsDir(t)
	RecordVisit(5, VisitLog)
	RecordVisit(5, VisitVoyageEnd) // no voyage served: not counted
	RecordVisit(5, VisitVoyage)
	RecordVisit(5, VisitVoyageEnd)
	RecordVisit(5, VisitShareMade)
	RecordVisit(6, VisitShareOpen)
	RecordVisit(0, VisitLog) // no account: not counted
	before := GetVisits()
	SaveVisits()

	raw, err := os.ReadFile(filepath.Join(dir, "visits.json"))
	if err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(raw), "\"0\"") {
		t.Fatalf("user 0 was counted: %s", raw)
	}

	visitsMu.Lock()
	visits = nil
	visitsMu.Unlock()
	after := GetVisits()
	if !after.Since.Equal(before.Since) || len(after.Accounts) != 2 {
		t.Fatalf("since %v/%v, accounts %d", after.Since, before.Since, len(after.Accounts))
	}
	a, b := after.Accounts["5"], before.Accounts["5"]
	if a.Log.Count != 1 || a.VoyageEnd.Count != 1 || !a.ShareMade.Equal(b.ShareMade) || !a.Last.Equal(b.Last) || a.Days != 1 {
		t.Fatalf("read back %+v, wrote %+v", a, b)
	}
	if after.Accounts["6"].ShareOpens.Count != 1 {
		t.Fatal("share opens lost")
	}
}

func TestCorruptVisits(t *testing.T) {
	dir := useVisitsDir(t)
	path := filepath.Join(dir, "visits.json")
	os.WriteFile(path, []byte("{not json"), 0644)
	os.WriteFile(filepath.Join(dir, "wrapperr.log"), []byte("2026/01/02 09:00:00 New wrap request.\n2026/01/02 09:00:01 Getting stats for: a A 8 a@example.com\n"), 0644)

	LoadVisits(time.Date(2026, 1, 1, 0, 0, 0, 0, time.Local), true)
	got := GetVisits()
	// Started again, from the log, with the unreadable file kept aside
	if got.Accounts["8"] == nil || got.Accounts["8"].Log.Count != 1 || got.LogSince.IsZero() {
		t.Fatalf("not started again from the log: %+v", got)
	}
	aside, _ := filepath.Glob(filepath.Join(dir, "visits.json.corrupt-*"))
	if len(aside) != 1 {
		t.Fatalf("kept aside: %v", aside)
	}
	if kept, _ := os.ReadFile(aside[0]); string(kept) != "{not json" {
		t.Fatalf("kept %q", kept)
	}
	RecordVisit(8, VisitVoyage)
	SaveVisits()
	if _, err := os.Stat(path); err != nil {
		t.Fatalf("a new file was not written: %v", err)
	}
}

func TestVisitsBackfillOnlyWhenNew(t *testing.T) {
	dir := useVisitsDir(t)
	os.WriteFile(filepath.Join(dir, "wrapperr.log"), []byte("2026/01/02 09:00:00 New wrap request.\n2026/01/02 09:00:01 Getting stats for: a A 8 \n"), 0644)
	os.WriteFile(filepath.Join(dir, "visits.json"), []byte(`{"since":"2026-12-01T00:00:00Z","accounts":{}}`), 0644)
	LoadVisits(time.Date(2026, 1, 1, 0, 0, 0, 0, time.Local), true)
	if got := GetVisits(); len(got.Accounts) != 0 || !got.LogSince.IsZero() {
		t.Fatalf("an existing file was filled from the log: %+v", got)
	}
}

func TestUnreadableVisitsKept(t *testing.T) {
	dir := useVisitsDir(t)
	// A folder where the file should be can't be read as one, like a file without permission
	os.Mkdir(filepath.Join(dir, "visits.json"), 0755)
	os.WriteFile(filepath.Join(dir, "visits.json", "inside"), []byte("x"), 0644)
	LoadVisits(time.Time{}, true)
	RecordVisit(3, VisitLog)
	SaveVisits()
	if info, err := os.Stat(filepath.Join(dir, "visits.json")); err != nil || !info.IsDir() {
		t.Fatalf("the unreadable visit stats were written over: %v", err)
	}
	if GetVisits().Accounts["3"] == nil {
		t.Fatal("not counted in memory")
	}
}

func TestNothingToReadBackWritesNothing(t *testing.T) {
	dir := useVisitsDir(t)
	LoadVisits(time.Time{}, true) // no wrapperr.log here
	visitsMu.Lock()
	saving := visitsTimer != nil
	visitsMu.Unlock()
	if saving {
		t.Fatal("an empty visits.json is to be written, so a later start couldn't read the log back")
	}
	if _, err := os.Stat(filepath.Join(dir, "visits.json")); !os.IsNotExist(err) {
		t.Fatalf("visits.json written: %v", err)
	}
}
