package main

import (
	"context"
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/ben/gotube/internal/frames"
	"github.com/ben/gotube/internal/markdown"
	"github.com/ben/gotube/internal/oembed"
	"github.com/ben/gotube/internal/youtube"
	"github.com/horiagug/youtube-transcript-api-go/pkg/yt_transcript"
)

type stringSlice []string

func (s *stringSlice) String() string { return strings.Join(*s, " ") }

func (s *stringSlice) Set(v string) error {
	*s = append(*s, v)
	return nil
}

func main() {
	urlStr := flag.String("url", "", "YouTube watch URL, youtu.be link, or bare 11-char video id")
	outPath := flag.String("o", "", "Write Markdown to this path (default: stdout)")
	langStr := flag.String("lang", "en,id", "Comma-separated caption language codes to try in order")
	skipOEmbed := flag.Bool("no-oembed", false, "Skip YouTube oEmbed metadata fetch")
	framesDir := flag.String("frames-dir", "", "Download video and extract JPEG frames here (requires yt-dlp and ffmpeg)")
	frameEvery := flag.Float64("frame-every", 5, "Seconds between extracted frames when -frames-dir is set")
	cookiesFile := flag.String("cookies", "", "Netscape cookies file for yt-dlp --cookies (when YouTube blocks downloads)")
	cookiesFromBrowser := flag.String("cookies-from-browser", "", `Browser name for yt-dlp --cookies-from-browser (e.g. safari, chrome); often fixes "Sign in to confirm you are not a bot"`)
	ytDlpFormat := flag.String("yt-dlp-format", "", fmt.Sprintf("yt-dlp format selector (-f); default %q", frames.DefaultYtDlpFormat))
	noYTClientOverride := flag.Bool("no-youtube-client-override", false, "Do not force youtube:player_client=android,web,… (use yt-dlp defaults, often tv_downgraded with cookies)")
	var ytDlpExtra stringSlice
	flag.Var(&ytDlpExtra, "yt-dlp-arg", "Extra yt-dlp argument before URL (repeatable), e.g. -yt-dlp-arg=--verbose")
	flag.Parse()

	if strings.TrimSpace(*urlStr) == "" {
		fmt.Fprintln(os.Stderr, "usage: yttomd -url <youtube-url> [-o out.md] [-frames-dir dir] [-frame-every 5] [-cookies-from-browser safari] …")
		flag.PrintDefaults()
		os.Exit(2)
	}

	videoID, startSec, watchURL, err := youtube.ParseURL(*urlStr)
	if err != nil {
		fmt.Fprintf(os.Stderr, "invalid URL: %v\n", err)
		os.Exit(1)
	}

	langs := splitLangs(*langStr)
	if len(langs) == 0 {
		langs = []string{"en"}
	}

	client := yt_transcript.NewClient()
	transcripts, err := client.GetTranscripts(videoID, langs)
	if err != nil {
		fmt.Fprintf(os.Stderr, "transcript: %v\n", err)
		os.Exit(1)
	}
	if len(transcripts) == 0 {
		fmt.Fprintln(os.Stderr, "no transcripts returned for this video / language list")
		os.Exit(1)
	}
	tr := &transcripts[0]

	var oe *oembed.Response
	if !*skipOEmbed {
		httpc := oembed.DefaultHTTPClient()
		meta, err := oembed.Fetch(httpc, watchURL)
		if err != nil {
			fmt.Fprintf(os.Stderr, "warning: oembed: %v\n", err)
		} else {
			oe = meta
		}
	}

	ctx := context.Background()
	var frameList []markdown.Frame
	interval := *frameEvery
	if interval <= 0 {
		interval = 5
	}
	frameEveryForDoc := 0.0

	if strings.TrimSpace(*framesDir) != "" {
		frameEveryForDoc = interval
		ytPath, err := frames.LookYtDlp()
		if err != nil {
			fmt.Fprintf(os.Stderr, "%v\n", err)
			os.Exit(1)
		}
		ffPath, err := frames.LookFfmpeg()
		if err != nil {
			fmt.Fprintf(os.Stderr, "%v\n", err)
			os.Exit(1)
		}
		tmpDir, err := os.MkdirTemp("", "gotube-yttomd-*")
		if err != nil {
			fmt.Fprintf(os.Stderr, "temp dir: %v\n", err)
			os.Exit(1)
		}
		defer os.RemoveAll(tmpDir)
		var ytDlpOpts []string
		if cf := strings.TrimSpace(*cookiesFile); cf != "" {
			ytDlpOpts = append(ytDlpOpts, "--cookies", cf)
		}
		if b := strings.TrimSpace(*cookiesFromBrowser); b != "" {
			ytDlpOpts = append(ytDlpOpts, "--cookies-from-browser", b)
		}
		ytDlpOpts = append(ytDlpOpts, ytDlpExtra...)
		fmt.Fprintln(os.Stderr, "downloading video with yt-dlp…")
		videoFile, err := frames.Download(ctx, ytPath, watchURL, tmpDir, *ytDlpFormat, ytDlpOpts, !*noYTClientOverride)
		if err != nil {
			fmt.Fprintf(os.Stderr, "%v\n", err)
			os.Exit(1)
		}
		absFrames, err := filepath.Abs(*framesDir)
		if err != nil {
			fmt.Fprintf(os.Stderr, "frames path: %v\n", err)
			os.Exit(1)
		}
		if err := os.MkdirAll(absFrames, 0o755); err != nil {
			fmt.Fprintf(os.Stderr, "mkdir frames: %v\n", err)
			os.Exit(1)
		}
		pattern := filepath.Join(absFrames, "frame_%06d.jpg")
		fmt.Fprintf(os.Stderr, "extracting frames every %g s with ffmpeg…\n", interval)
		if err := frames.ExtractEvery(ctx, ffPath, videoFile, pattern, interval); err != nil {
			fmt.Fprintf(os.Stderr, "%v\n", err)
			os.Exit(1)
		}
		paths, err := frames.ListExtracted(absFrames)
		if err != nil {
			fmt.Fprintf(os.Stderr, "list frames: %v\n", err)
			os.Exit(1)
		}
		for i := range paths {
			rel, err := markdown.RelImagePath(*outPath, paths[i])
			if err != nil {
				fmt.Fprintf(os.Stderr, "rel path: %v\n", err)
				os.Exit(1)
			}
			frameList = append(frameList, markdown.Frame{
				RelPath: rel,
				Seconds: float64(i) * interval,
			})
		}
		fmt.Fprintf(os.Stderr, "extracted %d frames to %s\n", len(frameList), absFrames)
	}

	doc := markdown.Document{
		VideoID:    videoID,
		WatchURL:   watchURL,
		StartSec:   startSec,
		LangCodes:  *langStr,
		FetchedAt:  time.Now().UTC(),
		OEmbed:     oe,
		Transcript: tr,
		Frames:     frameList,
		FrameEvery: frameEveryForDoc,
	}
	md := markdown.Render(doc)

	if strings.TrimSpace(*outPath) == "" {
		fmt.Print(md)
		return
	}
	if err := os.WriteFile(*outPath, []byte(md), 0o644); err != nil {
		fmt.Fprintf(os.Stderr, "write output: %v\n", err)
		os.Exit(1)
	}
	_, _ = fmt.Fprintf(os.Stderr, "wrote %s\n", *outPath)
}

func splitLangs(s string) []string {
	parts := strings.Split(s, ",")
	var out []string
	for _, p := range parts {
		p = strings.TrimSpace(strings.ToLower(p))
		if p != "" {
			out = append(out, p)
		}
	}
	return out
}
