package frames

import (
	"context"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
)

func LookYtDlp() (string, error) {
	for _, name := range []string{"yt-dlp", "youtube-dl"} {
		if p, err := exec.LookPath(name); err == nil {
			return p, nil
		}
	}
	return "", fmt.Errorf("yt-dlp not found in PATH (install: https://github.com/yt-dlp/yt-dlp)")
}

func LookFfmpeg() (string, error) {
	p, err := exec.LookPath("ffmpeg")
	if err != nil {
		return "", fmt.Errorf("ffmpeg not found in PATH")
	}
	return p, nil
}

const downloadStem = "gotube"

// DefaultYtDlpFormat is passed to yt-dlp as -f.
const DefaultYtDlpFormat = "best/bestvideo+bestaudio/bv*+ba/ba+bv/worst"

// DefaultYoutubeExtractorArgs limits YouTube player clients when cookies are used. Without this,
// yt-dlp prefers tv_downgraded first and often exposes no matching progressive/HLS URLs ("Requested format is not available").
const DefaultYoutubeExtractorArgs = "youtube:player_client=android,android_vr,web_safari,web,ios"

// Download runs yt-dlp in workDir, writes gotube.%(ext)s, and returns the path to the merged or single media file.
// If workaroundYouTubeClients is true, passes DefaultYoutubeExtractorArgs so cookie sessions avoid tv_downgraded-only formats.
func Download(ctx context.Context, ytDlpBin, watchURL, workDir, formatSelector string, extraArgs []string, workaroundYouTubeClients bool) (mediaPath string, err error) {
	if err := os.MkdirAll(workDir, 0o755); err != nil {
		return "", fmt.Errorf("mkdir work dir: %w", err)
	}
	if strings.TrimSpace(formatSelector) == "" {
		formatSelector = DefaultYtDlpFormat
	}
	outTmpl := filepath.Join(workDir, downloadStem+".%(ext)s")
	args := []string{
		"-f", formatSelector,
		"--merge-output-format", "mp4",
		"--no-playlist",
		"-o", outTmpl,
		"--no-warnings",
	}
	if workaroundYouTubeClients {
		args = append(args, "--extractor-args", DefaultYoutubeExtractorArgs)
	}
	args = append(args, extraArgs...)
	args = append(args, watchURL)
	cmd := exec.CommandContext(ctx, ytDlpBin, args...)
	cmd.Stdout = os.Stderr
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return "", fmt.Errorf("yt-dlp: %w", err)
	}
	mediaPath, err = pickDownloadedMedia(workDir, downloadStem)
	if err != nil {
		return "", err
	}
	return mediaPath, nil
}

func pickDownloadedMedia(workDir, stem string) (string, error) {
	pattern := filepath.Join(workDir, stem+".*")
	matches, err := filepath.Glob(pattern)
	if err != nil {
		return "", err
	}
	var best string
	var bestSize int64
	for _, m := range matches {
		base := filepath.Base(m)
		if strings.HasSuffix(base, ".part") || strings.HasSuffix(base, ".ytdl") || strings.HasSuffix(base, ".temp") {
			continue
		}
		st, err := os.Stat(m)
		if err != nil || st.IsDir() {
			continue
		}
		if st.Size() > bestSize {
			bestSize = st.Size()
			best = m
		}
	}
	if best == "" || bestSize < 1024 {
		return "", fmt.Errorf("yt-dlp finished but no media file matching %s in %s", pattern, workDir)
	}
	return best, nil
}

func ExtractEvery(ctx context.Context, ffmpegBin, videoPath, outPattern string, intervalSec float64) error {
	if intervalSec <= 0 {
		intervalSec = 5
	}
	fpsExpr := fmt.Sprintf("fps=1/%g", intervalSec)
	args := []string{
		"-hide_banner", "-loglevel", "error", "-y",
		"-i", videoPath,
		"-vf", fpsExpr,
		"-q:v", "3",
		outPattern,
	}
	cmd := exec.CommandContext(ctx, ffmpegBin, args...)
	cmd.Stdout = os.Stderr
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return fmt.Errorf("ffmpeg: %w", err)
	}
	return nil
}

func ListExtracted(dir string) ([]string, error) {
	matches, err := filepath.Glob(filepath.Join(dir, "frame_*.jpg"))
	if err != nil {
		return nil, err
	}
	sort.Slice(matches, func(i, j int) bool {
		return frameIndex(matches[i]) < frameIndex(matches[j])
	})
	return matches, nil
}

func frameIndex(path string) int {
	base := filepath.Base(path)
	base = strings.TrimSuffix(base, filepath.Ext(base))
	const pfx = "frame_"
	if !strings.HasPrefix(base, pfx) {
		return 0
	}
	n, _ := strconv.Atoi(strings.TrimPrefix(base, pfx))
	return n
}
