package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/aunefyren/wrapperr/files"
	"github.com/aunefyren/wrapperr/models"
	"github.com/aunefyren/wrapperr/modules"
	"github.com/gin-gonic/gin"
)

// The visit stats are the admin's alone: their API needs an admin session from admin_networks, and the voyage's
// end is only taken from a Plex sign-in.
func TestVisitsAdminOnly(t *testing.T) {
	gin.SetMode(gin.TestMode)
	dir := t.TempDir()
	t.Cleanup(files.UseConfigDir(dir))

	const key = "test-private-key-0123456789abcdef0123456789"
	config := models.WrapperrConfig{WrapperrVersion: "test", Timezone: "UTC", PlexAuth: true, PrivateKey: key, WrapperrPort: 8282,
		AdminNetworks: []string{"10.0.0.0/8"}}
	if err := files.SaveConfig(config); err != nil {
		t.Fatal(err)
	}
	admin, _ := json.Marshal(models.AdminConfig{AdminUsername: "admin", AdminPassword: "hash"})
	os.WriteFile(filepath.Join(dir, "admin.json"), admin, 0644)
	os.WriteFile(filepath.Join(dir, "users.json"), []byte("[]"), 0644)

	adminToken, _, err := modules.CreateTokenTwo(key, "admin", true, "", time.Now().Add(time.Hour))
	if err != nil {
		t.Fatal(err)
	}
	userToken, _, _ := modules.CreateTokenTwo(key, "Plex Auth", false, "plex-token", time.Now().Add(time.Hour))

	router := initRouter(config)
	post := func(path, token string) int {
		request := httptest.NewRequest(http.MethodPost, path, strings.NewReader("{}"))
		request.RemoteAddr = "192.0.2.10:5000"
		if token != "" {
			request.Header.Set("Authorization", "Bearer "+token)
		}
		recorder := httptest.NewRecorder()
		router.ServeHTTP(recorder, request)
		return recorder.Code
	}

	// From outside admin_networks: not there at all, even with an admin session
	if code := post("/api/get/visits", adminToken); code != http.StatusNotFound {
		t.Fatalf("admin outside admin_networks: %d, want 404", code)
	}
	config.AdminNetworks = nil
	if err := files.SaveConfig(config); err != nil {
		t.Fatal(err)
	}
	for _, token := range []string{"", userToken, "not-a-token"} {
		if code := post("/api/get/visits", token); code != http.StatusUnauthorized {
			t.Errorf("visits with session %q: %d, want 401", token, code)
		}
	}
	if code := post("/api/get/visits", adminToken); code != http.StatusOK {
		t.Fatalf("admin: %d, want 200", code)
	}

	// The voyage's end: a Plex sign-in only (no session, or an admin's, is refused before Plex is asked)
	for _, token := range []string{"", adminToken} {
		if code := post("/api/set/voyage-end", token); code != http.StatusUnauthorized {
			t.Errorf("voyage end with session %q: %d, want 401", token, code)
		}
	}
	if got := files.GetVisits(); len(got.Accounts) != 0 {
		t.Fatalf("refused requests were counted: %+v", got.Accounts)
	}
}

// The subscription figures' admin API needs an admin session from admin_networks; saving checks the region and the
// price table before anything is written.
func TestSubscriptionsAdminOnly(t *testing.T) {
	gin.SetMode(gin.TestMode)
	dir := t.TempDir()
	t.Cleanup(files.UseConfigDir(dir))

	const key = "test-private-key-0123456789abcdef0123456789"
	config := models.WrapperrConfig{WrapperrVersion: "test", Timezone: "UTC", PlexAuth: true, PrivateKey: key, WrapperrPort: 8282,
		AdminNetworks: []string{"10.0.0.0/8"}, UseCache: true, WrappedStart: 1767225600, WrappedEnd: 1798761599,
		TautulliConfig: []models.TautulliConfig{{TautulliApiKey: "test", TautulliIP: "127.0.0.1", TautulliPort: 8181, TautulliLength: 5000}}}
	if err := files.SaveConfig(config); err != nil {
		t.Fatal(err)
	}
	admin, _ := json.Marshal(models.AdminConfig{AdminUsername: "admin", AdminPassword: "hash"})
	os.WriteFile(filepath.Join(dir, "admin.json"), admin, 0644)
	os.WriteFile(filepath.Join(dir, "users.json"), []byte("[]"), 0644)
	os.WriteFile(filepath.Join(dir, "cache.json"), []byte("[]"), 0644)

	adminToken, _, err := modules.CreateTokenTwo(key, "admin", true, "", time.Now().Add(time.Hour))
	if err != nil {
		t.Fatal(err)
	}
	userToken, _, _ := modules.CreateTokenTwo(key, "Plex Auth", false, "plex-token", time.Now().Add(time.Hour))

	router := initRouter(config)
	post := func(path, token, body string) (int, string) {
		request := httptest.NewRequest(http.MethodPost, path, strings.NewReader(body))
		request.RemoteAddr = "192.0.2.10:5000"
		if token != "" {
			request.Header.Set("Authorization", "Bearer "+token)
		}
		recorder := httptest.NewRecorder()
		router.ServeHTTP(recorder, request)
		return recorder.Code, recorder.Body.String()
	}
	turnOn := `{"enabled":true,"region":"au"}`

	// From outside admin_networks: not there at all, even with an admin session
	for _, path := range []string{"/api/get/subscriptions", "/api/set/subscriptions"} {
		if code, _ := post(path, adminToken, turnOn); code != http.StatusNotFound {
			t.Fatalf("%s for an admin outside admin_networks: %d, want 404", path, code)
		}
	}
	config.AdminNetworks = nil
	if err := files.SaveConfig(config); err != nil {
		t.Fatal(err)
	}
	for _, path := range []string{"/api/get/subscriptions", "/api/set/subscriptions"} {
		for _, token := range []string{"", userToken, "not-a-token"} {
			if code, _ := post(path, token, turnOn); code != http.StatusUnauthorized {
				t.Errorf("%s with session %q: %d, want 401", path, token, code)
			}
		}
	}
	if saved, _ := files.GetConfig(); saved.SubscriptionsEnabled {
		t.Fatal("a refused request turned the figures on")
	}

	code, body := post("/api/get/subscriptions", adminToken, "{}")
	if code != http.StatusOK || !strings.Contains(body, `"region":"AU"`) || !strings.Contains(body, `"has_table":true`) {
		t.Fatalf("admin: %d %s", code, body)
	}
	if code, _ := post("/api/set/subscriptions", adminToken, `{"enabled":true,"region":"Australia"}`); code != http.StatusBadRequest {
		t.Errorf("a region that isn't a country code: %d, want 400", code)
	}
	badTable := `{"enabled":true,"region":"AU","table":{"currency":"$","services":[{"name":"A","monthly":5,"providers":[8]},{"name":"B","monthly":5,"providers":[8]}]}}`
	if code, _ := post("/api/set/subscriptions", adminToken, badTable); code != http.StatusBadRequest {
		t.Errorf("a provider under two services: %d, want 400", code)
	}
	if _, err := os.Stat(filepath.Join(dir, "subscription_prices.json")); err == nil {
		t.Error("a refused table was saved")
	}
	table := `{"enabled":true,"region":"nz","table":{"currency":"NZ$","checked":"2026-12-09","services":[{"name":"Netflix","plan":"Standard","monthly":20.99,"providers":[8]}],"free":[]}}`
	code, body = post("/api/set/subscriptions", adminToken, table)
	if code != http.StatusOK || !strings.Contains(body, `"region":"NZ"`) || !strings.Contains(body, `"currency":"NZ$"`) {
		t.Fatalf("saving: %d %s", code, body)
	}
	if saved, _ := files.GetConfig(); !saved.SubscriptionsEnabled || saved.SubscriptionsRegion != "NZ" {
		t.Errorf("settings saved as %v %q", saved.SubscriptionsEnabled, saved.SubscriptionsRegion)
	}
	if raw, err := os.ReadFile(filepath.Join(dir, "subscription_prices.json")); err != nil || !strings.Contains(string(raw), `"region": "NZ"`) {
		t.Errorf("prices file: %s %v", raw, err)
	}
}
