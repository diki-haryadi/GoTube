package oembed

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// Response is a subset of YouTube oEmbed JSON.
type Response struct {
	Title        string `json:"title"`
	AuthorName   string `json:"author_name"`
	AuthorURL    string `json:"author_url"`
	ThumbnailURL string `json:"thumbnail_url"`
	ProviderName string `json:"provider_name"`
}

// Fetch loads metadata from YouTube oEmbed for the given canonical watch URL.
func Fetch(client *http.Client, watchURL string) (*Response, error) {
	if client == nil {
		client = http.DefaultClient
	}
	endpoint, err := url.Parse("https://www.youtube.com/oembed")
	if err != nil {
		return nil, err
	}
	q := endpoint.Query()
	q.Set("url", watchURL)
	q.Set("format", "json")
	endpoint.RawQuery = q.Encode()

	req, err := http.NewRequest(http.MethodGet, endpoint.String(), nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("User-Agent", "gotube-yttomd/1.0")

	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return nil, err
	}
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("oembed: HTTP %s: %s", resp.Status, strings.TrimSpace(string(body)))
	}
	var out Response
	if err := json.Unmarshal(body, &out); err != nil {
		return nil, fmt.Errorf("oembed json: %w", err)
	}
	return &out, nil
}

// DefaultHTTPClient returns a client with a sane timeout for one-off CLI use.
func DefaultHTTPClient() *http.Client {
	return &http.Client{Timeout: 20 * time.Second}
}
