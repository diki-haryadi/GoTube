package youtube

import (
	"fmt"
	"net/url"
	"regexp"
	"strconv"
	"strings"
)

var bareVideoID = regexp.MustCompile(`^[a-zA-Z0-9_-]{11}$`)

// ExtractVideoID returns the 11-character video id from a watch URL, youtu.be link, embed/shorts path, or a bare id.
func ExtractVideoID(raw string) (string, error) {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return "", fmt.Errorf("empty URL or video id")
	}
	if bareVideoID.MatchString(raw) {
		return raw, nil
	}
	if !strings.Contains(raw, "://") {
		if strings.HasPrefix(raw, "youtu.be/") || strings.HasPrefix(raw, "www.youtube.com/") || strings.HasPrefix(raw, "youtube.com/") {
			raw = "https://" + raw
		}
	}
	u, err := url.Parse(raw)
	if err != nil {
		return "", fmt.Errorf("parse URL: %w", err)
	}
	host := strings.ToLower(strings.TrimPrefix(u.Host, "www."))
	path := strings.Trim(u.Path, "/")

	switch {
	case strings.Contains(host, "youtu.be"):
		id := path
		if i := strings.Index(id, "/"); i >= 0 {
			id = id[:i]
		}
		if bareVideoID.MatchString(id) {
			return id, nil
		}
	case strings.Contains(host, "youtube.com"):
		if path == "watch" || strings.HasPrefix(path, "watch") {
			v := u.Query().Get("v")
			if bareVideoID.MatchString(v) {
				return v, nil
			}
		}
		for _, prefix := range []string{"embed/", "shorts/", "live/"} {
			if strings.HasPrefix(path, prefix) {
				id := strings.TrimPrefix(path, prefix)
				if i := strings.Index(id, "/"); i >= 0 {
					id = id[:i]
				}
				if bareVideoID.MatchString(id) {
					return id, nil
				}
			}
		}
	}
	return "", fmt.Errorf("could not extract video id from %q", raw)
}

var tPart = regexp.MustCompile(`(\d+)([hms])`)

// StartSeconds reads the playback offset from query parameters t or start (YouTube formats like 90, 90s, 1m30s).
func StartSeconds(u *url.URL) int {
	if u == nil {
		return 0
	}
	for _, key := range []string{"t", "start"} {
		if sec := parseTimeParam(u.Query().Get(key)); sec > 0 {
			return sec
		}
	}
	return 0
}

// ParseURL extracts the video id and start offset from a full URL string.
func ParseURL(raw string) (videoID string, startSec int, canonical string, err error) {
	raw = strings.TrimSpace(raw)
	if !strings.Contains(raw, "://") {
		if strings.HasPrefix(raw, "youtu.be/") || strings.HasPrefix(raw, "www.youtube.com/") || strings.HasPrefix(raw, "youtube.com/") {
			raw = "https://" + raw
		}
	}
	videoID, err = ExtractVideoID(raw)
	if err != nil {
		return "", 0, "", err
	}
	parsed, perr := url.Parse(raw)
	if perr != nil {
		startSec = 0
	} else {
		startSec = StartSeconds(parsed)
	}
	canonical = WatchURL(videoID)
	return videoID, startSec, canonical, nil
}

func parseTimeParam(s string) int {
	s = strings.TrimSpace(strings.ToLower(s))
	if s == "" {
		return 0
	}
	if n, err := strconv.Atoi(s); err == nil {
		return n
	}
	total := 0
	matches := tPart.FindAllStringSubmatch(s, -1)
	if len(matches) == 0 {
		return 0
	}
	for _, m := range matches {
		n, _ := strconv.Atoi(m[1])
		switch m[2] {
		case "h":
			total += n * 3600
		case "m":
			total += n * 60
		case "s":
			total += n
		}
	}
	return total
}

// WatchURL is the canonical watch link without extra query parameters.
func WatchURL(videoID string) string {
	return "https://www.youtube.com/watch?v=" + url.QueryEscape(videoID)
}

// WatchURLAt returns a watch URL with a t=seconds deep link (including 0s).
func WatchURLAt(videoID string, sec int) string {
	base := WatchURL(videoID)
	if sec < 0 {
		sec = 0
	}
	return base + "&t=" + strconv.Itoa(sec) + "s"
}
