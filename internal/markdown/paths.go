package markdown

import "path/filepath"

func RelImagePath(mdOutPath, absImagePath string) (string, error) {
	absImg, err := filepath.Abs(absImagePath)
	if err != nil {
		return "", err
	}
	if mdOutPath == "" {
		wd, err := filepath.Abs(".")
		if err != nil {
			return "", err
		}
		rel, err := filepath.Rel(wd, absImg)
		if err != nil {
			return "", err
		}
		return filepath.ToSlash(rel), nil
	}
	mdDir := filepath.Dir(mdOutPath)
	if !filepath.IsAbs(mdDir) {
		mdDir, err = filepath.Abs(mdDir)
		if err != nil {
			return "", err
		}
	}
	rel, err := filepath.Rel(mdDir, absImg)
	if err != nil {
		return "", err
	}
	return filepath.ToSlash(rel), nil
}
