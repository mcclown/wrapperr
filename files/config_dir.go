package files

import "path/filepath"

// UseConfigDir points the settings, admin settings, users and visit stats at another folder, for tests outside this
// package (so they never touch config/). It returns a function that puts them back.
func UseConfigDir(dir string) (restore func()) {
	configMutex.Lock()
	oldConfig, oldCache := config_path, configCache
	config_path, configCache = filepath.Join(dir, "config.json"), nil
	configMutex.Unlock()
	oldAdmin, oldUsers := admin_config_path, usersPath
	admin_config_path, usersPath = filepath.Join(dir, "admin.json"), filepath.Join(dir, "users.json")
	visitsMu.Lock()
	if visitsTimer != nil {
		visitsTimer.Stop()
		visitsTimer = nil
	}
	oldVisitsPath, oldVisits, oldKeep := visitsPath, visits, visitsKeep
	visitsPath, visits, visitsKeep = filepath.Join(dir, "visits.json"), nil, false
	visitsMu.Unlock()
	return func() {
		configMutex.Lock()
		config_path, configCache = oldConfig, oldCache
		configMutex.Unlock()
		admin_config_path, usersPath = oldAdmin, oldUsers
		visitsMu.Lock()
		if visitsTimer != nil {
			visitsTimer.Stop()
			visitsTimer = nil
		}
		visitsPath, visits, visitsKeep = oldVisitsPath, oldVisits, oldKeep
		visitsMu.Unlock()
	}
}
