package youtube

import (
	"net/url"
	"testing"
)

func TestExtractVideoID(t *testing.T) {
	tests := []struct {
		in   string
		want string
	}{
		{"TdondBmyNXc", "TdondBmyNXc"},
		{"https://www.youtube.com/watch?v=TdondBmyNXc&t=333s", "TdondBmyNXc"},
		{"https://youtu.be/TdondBmyNXc?t=333", "TdondBmyNXc"},
		{"youtu.be/TdondBmyNXc", "TdondBmyNXc"},
		{"https://www.youtube.com/embed/TdondBmyNXc", "TdondBmyNXc"},
		{"https://www.youtube.com/shorts/TdondBmyNXc", "TdondBmyNXc"},
	}
	for _, tc := range tests {
		got, err := ExtractVideoID(tc.in)
		if err != nil || got != tc.want {
			t.Errorf("ExtractVideoID(%q) = %q, %v; want %q", tc.in, got, err, tc.want)
		}
	}
}

func TestStartSeconds(t *testing.T) {
	cases := []struct {
		raw  string
		want int
	}{
		{"https://www.youtube.com/watch?v=TdondBmyNXc&t=333s", 333},
		{"https://www.youtube.com/watch?v=TdondBmyNXc&t=333", 333},
		{"https://www.youtube.com/watch?v=TdondBmyNXc&t=5m33s", 333},
		{"https://www.youtube.com/watch?v=TdondBmyNXc&start=90", 90},
	}
	for _, tc := range cases {
		u, _ := url.Parse(tc.raw)
		if got := StartSeconds(u); got != tc.want {
			t.Errorf("StartSeconds(%q) = %d; want %d", tc.raw, got, tc.want)
		}
	}
}
