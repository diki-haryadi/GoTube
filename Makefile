# GoTube — yttomd (YouTube transcript → Markdown, optional frame extraction)
# Frame extraction needs yt-dlp and ffmpeg on PATH.
# yt-dlp: https://github.com/yt-dlp/yt-dlp

BINARY := yttomd
CMD    := ./cmd/yttomd

URL         ?= https://www.youtube.com/watch?v=TdondBmyNXc
OUT         ?= video.md
LANG        ?= en,id
FRAMES_DIR  ?= ./slides
FRAME_EVERY ?= 10
# If yt-dlp fails with "Sign in to confirm you're not a bot", try e.g.:
#   make run-demo COOKIES_BROWSER=safari
#   make run-demo COOKIES_FILE=$(HOME)/yt-cookies.txt
# See https://github.com/yt-dlp/yt-dlp/wiki/FAQ#how-do-i-pass-cookies-to-yt-dlp
COOKIES_BROWSER ?=
COOKIES_FILE     ?=
# Override yt-dlp -f if the default still fails (shell-quote if it contains spaces).
YTDLP_FORMAT     ?=

.PHONY: all build test clean run-md run-demo install-ytdlp check-tools help

all: build

help:
	@echo "Targets:"
	@echo "  make build         — go build -o $(BINARY) $(CMD)"
	@echo "  make test          — go test ./..."
	@echo "  make clean         — remove $(BINARY)"
	@echo "  make install-ytdlp — pip install -U yt-dlp (needs python3)"
	@echo "  make check-tools   — verify yt-dlp and ffmpeg exist"
	@echo "  make run-md        — transcript + Markdown only (no yt-dlp / no frames)"
	@echo "  make run-demo      — run-md plus frames (needs yt-dlp + ffmpeg)"
	@echo ""
	@echo "Markdown only:  make run-md URL='...' OUT=notes.md LANG=en"
	@echo "Override demo:  make run-demo URL='...' OUT=out.md FRAMES_DIR=./frames FRAME_EVERY=15"
	@echo "YouTube bot block: make run-demo COOKIES_BROWSER=safari   (or COOKIES_FILE=cookies.txt)"
	@echo "Format errors:      make run-demo YTDLP_FORMAT=best   (yttomd also forces android/web clients for YouTube)"

build:
	go build -o $(BINARY) $(CMD)

test:
	go test ./...

clean:
	rm -f $(BINARY)

install-ytdlp:
	python3 -m pip install -U yt-dlp

check-tools:
	@command -v yt-dlp >/dev/null 2>&1 || { echo >&2 "yt-dlp not on PATH. Try: make install-ytdlp"; exit 1; }
	@command -v ffmpeg >/dev/null 2>&1 || { echo >&2 "ffmpeg not on PATH (required for -frames-dir)"; exit 1; }
	@echo yt-dlp and ffmpeg OK

# Transcript → Markdown only (no -frames-dir; no yt-dlp/ffmpeg).
# make run-md URL='https://www.youtube.com/watch?v=TdondBmyNXc' OUT=catatan.md LANG=en
run-md: build
	./$(BINARY) -url "$(URL)" -o "$(OUT)" -lang "$(LANG)"

# One shell line so BSD make on macOS does not run a partial recipe without cookie flags.
run-demo: build check-tools
	./$(BINARY) -url "$(URL)" -o "$(OUT)" -frames-dir "$(FRAMES_DIR)" -frame-every $(FRAME_EVERY) $(if $(strip $(COOKIES_BROWSER)),-cookies-from-browser=$(COOKIES_BROWSER),) $(if $(strip $(COOKIES_FILE)),-cookies="$(COOKIES_FILE)",) $(if $(strip $(YTDLP_FORMAT)),-yt-dlp-format="$(YTDLP_FORMAT)",)
