package markdown

import (
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/ben/gotube/internal/oembed"
	"github.com/ben/gotube/internal/youtube"
	"github.com/horiagug/youtube-transcript-api-go/pkg/yt_transcript_models"
)

type Frame struct {
	RelPath string
	Seconds float64
}

type Document struct {
	VideoID    string
	WatchURL   string
	StartSec   int
	LangCodes  string
	FetchedAt  time.Time
	OEmbed     *oembed.Response
	Transcript *yt_transcript_models.Transcript
	Frames     []Frame
	FrameEvery float64
}

func Render(doc Document) string {
	var b strings.Builder
	metaTitle := doc.VideoID
	metaAuthor := ""
	if doc.OEmbed != nil {
		if doc.OEmbed.Title != "" {
			metaTitle = doc.OEmbed.Title
		}
		metaAuthor = doc.OEmbed.AuthorName
	}

	fmt.Fprintf(&b, "---\n")
	fmt.Fprintf(&b, "title: %s\n", strconv.Quote(metaTitle))
	fmt.Fprintf(&b, "video_id: %q\n", doc.VideoID)
	fmt.Fprintf(&b, "url: %q\n", doc.WatchURL)
	if metaAuthor != "" {
		fmt.Fprintf(&b, "author: %s\n", strconv.Quote(metaAuthor))
	}
	if doc.Transcript != nil && doc.Transcript.LanguageCode != "" {
		fmt.Fprintf(&b, "transcript_lang: %q\n", doc.Transcript.LanguageCode)
	}
	if doc.LangCodes != "" {
		fmt.Fprintf(&b, "requested_langs: %q\n", doc.LangCodes)
	}
	fmt.Fprintf(&b, "fetched_at: %q\n", doc.FetchedAt.UTC().Format(time.RFC3339))
	if doc.StartSec > 0 {
		fmt.Fprintf(&b, "start_seconds: %d\n", doc.StartSec)
	}
	if len(doc.Frames) > 0 && doc.FrameEvery > 0 {
		fmt.Fprintf(&b, "frame_every_seconds: %g\n", doc.FrameEvery)
		fmt.Fprintf(&b, "frames_count: %d\n", len(doc.Frames))
	}
	fmt.Fprintf(&b, "---\n\n")

	fmt.Fprintf(&b, "# %s\n\n", escapeMDHeading(metaTitle))
	fmt.Fprintf(&b, "**Video:** <%s>\n\n", doc.WatchURL)
	if doc.StartSec > 0 {
		fmt.Fprintf(&b, "**Mulai dari:** [%s](%s)\n\n", formatClock(doc.StartSec), youtube.WatchURLAt(doc.VideoID, doc.StartSec))
	}
	if doc.OEmbed != nil && doc.OEmbed.AuthorName != "" {
		line := doc.OEmbed.AuthorName
		if doc.OEmbed.AuthorURL != "" {
			line = fmt.Sprintf("[%s](%s)", escapeMDLinkLabel(doc.OEmbed.AuthorName), doc.OEmbed.AuthorURL)
		}
		fmt.Fprintf(&b, "**Channel:** %s\n\n", line)
	}

	fmt.Fprintf(&b, "## Transcript\n\n")
	if doc.Transcript == nil || len(doc.Transcript.Lines) == 0 {
		fmt.Fprintf(&b, "_No transcript lines._\n\n")
	} else {
		for _, line := range doc.Transcript.Lines {
			sec := int(line.Start)
			if sec < 0 {
				sec = 0
			}
			label := formatClock(sec)
			href := youtube.WatchURLAt(doc.VideoID, sec)
			text := strings.TrimSpace(line.Text)
			text = strings.ReplaceAll(text, "\n", " ")
			fmt.Fprintf(&b, "- [%s](%s) %s\n", label, href, escapeMDInline(text))
		}
	}

	if len(doc.Frames) > 0 {
		fmt.Fprintf(&b, "\n## Frames\n\n")
		if doc.FrameEvery > 0 {
			fmt.Fprintf(&b, "_One frame every %g s; click image to open YouTube at that time._\n\n", doc.FrameEvery)
		}
		for _, fr := range doc.Frames {
			sec := int(fr.Seconds + 0.5)
			if sec < 0 {
				sec = 0
			}
			label := formatClock(sec)
			href := youtube.WatchURLAt(doc.VideoID, sec)
			fmt.Fprintf(&b, "### %s\n\n", label)
			fmt.Fprintf(&b, "[![%s](%s)](%s)\n\n", label, fr.RelPath, href)
		}
	}

	return b.String()
}

func escapeMDHeading(s string) string {
	return strings.TrimSpace(strings.ReplaceAll(s, "\n", " "))
}

func escapeMDLinkLabel(s string) string {
	s = strings.ReplaceAll(s, "]", "\\]")
	s = strings.ReplaceAll(s, "[", "\\[")
	return s
}

func escapeMDInline(s string) string {
	s = strings.ReplaceAll(s, "\\", "\\\\")
	return s
}

func formatClock(totalSeconds int) string {
	if totalSeconds < 0 {
		totalSeconds = 0
	}
	h := totalSeconds / 3600
	m := (totalSeconds % 3600) / 60
	s := totalSeconds % 60
	if h > 0 {
		return fmt.Sprintf("%d:%02d:%02d", h, m, s)
	}
	return fmt.Sprintf("%d:%02d", m, s)
}
