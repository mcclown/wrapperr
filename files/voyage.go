package files

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"io"
	"log"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"

	"github.com/aunefyren/wrapperr/models"
)

var voyageEventsPath, _ = filepath.Abs("./config/voyage_events.json")

var voyageRulesPath, _ = filepath.Abs("./config/voyage_rules.json")

var voyageMusicDir, _ = filepath.Abs("./config/voyage")

// voyageMusicTypes are the audio files the voyage's music may be, as browsers play them
var voyageMusicTypes = map[string]string{".m4a": "audio/mp4", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".opus": "audio/ogg",
	".wav": "audio/wav", ".aac": "audio/aac"}

// VoyageMusicPath is where the voyage's music file (the voyage_music setting) is: a plain file name with an audio
// extension, in config/voyage/. None ships with Wrapperr. It reports false for any other name.
func VoyageMusicPath(name string) (string, bool) {
	if name == "" || name != filepath.Base(name) || strings.ContainsAny(name, `/\:`) || strings.HasPrefix(name, ".") {
		return "", false
	}
	if _, ok := voyageMusicTypes[strings.ToLower(filepath.Ext(name))]; !ok {
		return "", false
	}
	return filepath.Join(voyageMusicDir, name), true
}

// voyageMusicUpload is the name an uploaded music file is saved under, with its own extension
const voyageMusicUpload = "voyage-music"

// VoyageMusicExtension is the extension of a voyage music file name in lower case, if it is one the voyage can play
func VoyageMusicExtension(name string) (string, bool) {
	extension := strings.ToLower(filepath.Ext(name))
	_, ok := voyageMusicTypes[extension]
	return extension, ok
}

// writeVoyageMusic writes an uploaded music file to a temporary file in config/voyage/ and returns its path
func writeVoyageMusic(extension string, upload io.Reader) (string, error) {
	if _, ok := voyageMusicTypes[extension]; !ok {
		return "", errors.New("not a voyage music file type")
	}
	if err := os.MkdirAll(voyageMusicDir, 0755); err != nil {
		return "", err
	}
	file, err := os.CreateTemp(voyageMusicDir, ".upload-*")
	if err != nil {
		return "", err
	}
	if _, err := io.Copy(file, upload); err != nil {
		file.Close()
		os.Remove(file.Name())
		return "", err
	}
	if err := file.Close(); err != nil {
		os.Remove(file.Name())
		return "", err
	}
	return file.Name(), nil
}

// installVoyageMusic moves a written upload into place as name, keeping a file it replaces aside. done(true) keeps
// the new file; done(false) puts back what was there.
func installVoyageMusic(temp string, name string) (done func(keep bool), err error) {
	final := filepath.Join(voyageMusicDir, name)
	aside := final + ".previous"
	replaced := false
	if err := os.Rename(final, aside); err == nil {
		replaced = true
	} else if !errors.Is(err, os.ErrNotExist) {
		os.Remove(temp)
		return nil, err
	}
	if err := os.Rename(temp, final); err != nil {
		os.Remove(temp)
		if replaced {
			os.Rename(aside, final)
		}
		return nil, err
	}
	return func(keep bool) {
		var err error
		switch {
		case keep && replaced:
			err = os.Remove(aside)
		case !keep && replaced:
			err = os.Rename(aside, final)
		case !keep:
			err = os.Remove(final)
		}
		if err != nil {
			log.Println("Failed to tidy up after a voyage music upload. Error: " + err.Error())
		}
	}, nil
}

// ErrVoyageMusicMissing is a voyage music setting naming no audio file in config/voyage/
var ErrVoyageMusicMissing = errors.New("no such voyage music file")

// voyageMusicMu takes music uploads and removals one at a time, so two can't delete each other's file
var voyageMusicMu sync.Mutex

// SetVoyageMusicUpload saves an uploaded music file as voyage-music with its extension and makes it the voyage's
// music. The settings name the new file before anything it replaces is deleted, so if they can't be saved the
// music stays as it was.
func SetVoyageMusicUpload(extension string, upload io.Reader) (string, error) {
	temp, err := writeVoyageMusic(extension, upload)
	if err != nil {
		return "", err
	}

	voyageMusicMu.Lock()
	defer voyageMusicMu.Unlock()
	name := voyageMusicUpload + extension
	done, err := installVoyageMusic(temp, name)
	if err != nil {
		return "", err
	}
	config, err := GetConfig()
	if err == nil {
		config.VoyageMusic = name
		err = SaveConfigWithVoyageMusic(config)
	}
	if err != nil {
		done(false)
		return "", err
	}
	done(true)
	RemoveVoyageMusicUploads(name)
	return name, nil
}

// SaveSettings saves settings an admin changed, with the voyage's music as it is now unless they set it, so an
// upload or removal between reading the settings and saving them isn't undone.
func SaveSettings(config models.WrapperrConfig, musicSet bool) error {
	if !musicSet {
		return SaveConfig(config)
	}
	voyageMusicMu.Lock()
	defer voyageMusicMu.Unlock()
	// A changed name must name a file, checked under the lock so an upload or removal can't delete it first
	if config.VoyageMusic != "" {
		current, err := GetConfig()
		if err != nil {
			return err
		}
		if config.VoyageMusic != current.VoyageMusic {
			path, ok := VoyageMusicPath(config.VoyageMusic)
			if !ok {
				return ErrVoyageMusicMissing
			}
			if info, err := os.Stat(path); err != nil || !info.Mode().IsRegular() {
				return ErrVoyageMusicMissing
			}
		}
	}
	return SaveConfigWithVoyageMusic(config)
}

// ClearVoyageMusic turns the voyage's music off and deletes uploaded music (a file put in config/voyage/ by hand
// stays).
func ClearVoyageMusic() error {
	voyageMusicMu.Lock()
	defer voyageMusicMu.Unlock()
	config, err := GetConfig()
	if err != nil {
		return err
	}
	config.VoyageMusic = ""
	if err := SaveConfigWithVoyageMusic(config); err != nil {
		return err
	}
	RemoveVoyageMusicUploads("")
	return nil
}

// RemoveVoyageMusicUploads deletes uploaded music files other than keep (all of them when keep is ""). Files an
// admin put in config/voyage/ by hand are left alone.
func RemoveVoyageMusicUploads(keep string) {
	for extension := range voyageMusicTypes {
		name := voyageMusicUpload + extension
		if name == keep {
			continue
		}
		if err := os.Remove(filepath.Join(voyageMusicDir, name)); err != nil && !errors.Is(err, os.ErrNotExist) {
			log.Println("Failed to remove an earlier voyage music upload. Error: " + err.Error())
		}
	}
}

// VoyageMusicType is the content type of a voyage music file.
func VoyageMusicType(name string) string {
	return voyageMusicTypes[strings.ToLower(filepath.Ext(name))]
}

var voyageEventsMu sync.Mutex

// GetVoyageEvents reads config/voyage_events.json, the voyage's world events and easter eggs, writing seed there
// first if it doesn't exist, so an admin can edit it.
func GetVoyageEvents(seed []byte) ([]byte, error) {
	voyageEventsMu.Lock()
	defer voyageEventsMu.Unlock()
	file, err := os.ReadFile(voyageEventsPath)
	if errors.Is(err, os.ErrNotExist) {
		log.Println("Voyage events file does not exist. Creating it from the built-in one.")
		if err := os.WriteFile(voyageEventsPath, seed, 0644); err != nil {
			return nil, err
		}
		return seed, nil
	}
	return file, err
}

var voyageRulesMu sync.Mutex

// GetVoyageRules reads config/voyage_rules.json, the voyage's adjustable rules; nil when there is none yet (the
// rules are then the defaults).
func GetVoyageRules() ([]byte, error) {
	voyageRulesMu.Lock()
	defer voyageRulesMu.Unlock()
	file, err := os.ReadFile(voyageRulesPath)
	if errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	return file, err
}

// SaveVoyageRules writes config/voyage_rules.json, through a temporary file so a reader never sees half of it.
func SaveVoyageRules(raw []byte) error {
	voyageRulesMu.Lock()
	defer voyageRulesMu.Unlock()
	temp, err := os.CreateTemp(filepath.Dir(voyageRulesPath), ".voyage_rules-*")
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
	if err := os.Rename(temp.Name(), voyageRulesPath); err != nil {
		os.Remove(temp.Name())
		return err
	}
	return nil
}

// VoyageFileStamps changes when the files a voyage is built from that are only written when they change do: the
// Plex metadata, the events, the voyage's rules and the settings. The play cache is saved on every statistics
// request, so it is compared by content (CacheDigest) instead.
func VoyageFileStamps() string {
	var parts []string
	for _, path := range []string{metadataPath, voyageEventsPath, voyageRulesPath, config_path} {
		info, err := os.Stat(path)
		if err != nil {
			parts = append(parts, "-")
			continue
		}
		parts = append(parts, strconv.FormatInt(info.ModTime().UnixNano(), 10)+":"+strconv.FormatInt(info.Size(), 10))
	}
	return strings.Join(parts, "|")
}

// CacheDigest is a hash of the play cache's contents.
func CacheDigest() (string, error) {
	file, err := os.Open(cache_path)
	if err != nil {
		return "", err
	}
	defer file.Close()
	hash := sha256.New()
	if _, err := io.Copy(hash, file); err != nil {
		return "", err
	}
	return hex.EncodeToString(hash.Sum(nil)), nil
}
