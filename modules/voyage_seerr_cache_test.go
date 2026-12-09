package modules

import (
	"net"
	"net/http"
	"net/http/httptest"
	"strconv"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/models"
)

// A fake Seerr: one page of one request, counting the fetches, each held up until release is closed
func fakeSeerr(t *testing.T, release chan struct{}) (models.WrapperrConfig, *atomic.Int32) {
	t.Helper()
	var hits atomic.Int32
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits.Add(1)
		<-release
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"pageInfo":{"page":1,"pages":1,"results":1},"results":[{"id":1,"createdAt":"2026-03-01T10:00:00Z","media":{"id":5,"mediaType":"movie","status":5}}]}`))
	}))
	t.Cleanup(server.Close)
	host, port, _ := net.SplitHostPort(server.Listener.Addr().String())
	p, _ := strconv.Atoi(port)
	config := models.WrapperrConfig{WrappedStart: int(time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC).Unix()),
		SeerrConfig: models.SeerrConfig{SeerrEnabled: true, SeerrIP: host, SeerrPort: p, SeerrApiKey: "test"}}
	return config, &hits
}

func resetVoyageSeerr() {
	voyageSeerr.Lock()
	voyageSeerr.at, voyageSeerr.key, voyageSeerr.requests, voyageSeerr.have, voyageSeerr.fetching = time.Time{}, "", nil, false, nil
	voyageSeerr.Unlock()
}

func TestVoyageSeerrFetchesOnceAndRefreshesInTheBackground(t *testing.T) {
	resetVoyageSeerr()
	t.Cleanup(resetVoyageSeerr)
	release := make(chan struct{})
	config, hits := fakeSeerr(t, release)

	// The very first fetch: everyone waits for the one fetch
	var wg sync.WaitGroup
	got := make([]int, 10)
	for i := range got {
		wg.Add(1)
		go func(i int) { defer wg.Done(); got[i] = len(voyageSeerrRequests(config)) }(i)
	}
	time.Sleep(100 * time.Millisecond)
	close(release)
	wg.Wait()
	if hits.Load() != 1 {
		t.Fatalf("%d fetches for ten callers, want 1", hits.Load())
	}
	for i, n := range got {
		if n != 1 {
			t.Fatalf("caller %d got %d requests", i, n)
		}
	}

	// Stale: the copy comes back at once while one fetch runs in the background
	release2 := make(chan struct{})
	config2, hits2 := fakeSeerr(t, release2)
	voyageSeerr.Lock()
	voyageSeerr.at = time.Now().Add(-2 * voyageSeerrTTL)
	voyageSeerr.Unlock()
	start := time.Now()
	for i := 0; i < 5; i++ {
		if n := len(voyageSeerrRequests(config2)); n != 1 {
			t.Fatalf("stale copy: %d requests", n)
		}
	}
	if time.Since(start) > time.Second {
		t.Fatal("waited on Seerr with a copy in hand")
	}
	close(release2)
	time.Sleep(200 * time.Millisecond)
	if hits2.Load() != 1 {
		t.Fatalf("%d background fetches, want 1", hits2.Load())
	}
}
