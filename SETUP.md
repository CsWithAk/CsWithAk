# CsWithAk — Professional GitHub Profile README

## Files
- `README.md` — redesigned profile README.
- `assets/profile-banner.png` — GitHub-compatible branded header with the locally embedded portrait.
- `assets/profile-photo.jpg` — downloaded from the portfolio CMS by GitHub Actions.
- `scripts/generate-readme.js` — syncs CMS data and downloads the current profile photo.
- `scripts/render-banner.py` — creates the PNG banner using Pillow.
- `.github/workflows/update-profile-readme.yml` — scheduled/manual automation.

## Install
Extract the ZIP into the root of `CsWithAk/CsWithAk` (your GitHub profile repository), preserving folder paths. Review the README, then:

```bash
git add README.md assets scripts .github/workflows/update-profile-readme.yml
git commit -m "docs: refresh professional GitHub profile"
git push origin main
```

## Run
Open the repository's Actions tab → **Sync GitHub Profile README** → **Run workflow**.

The workflow also runs every six hours. It uses the built-in `GITHUB_TOKEN` with `contents: write`; no PAT secret is needed.

## Important
- The workflow calls the deployed Render API, never localhost.
- Confirm `https://cswithak.onrender.com/api/public/github-profile` returns `{ "success": true, "data": ... }`.
- Featured projects are selected using `featured: true`; the generator uses only `githubUrl` and `liveUrl`, never `slug` as a URL.
- The project section uses `PROJECTS:START` / `PROJECTS:END` markers. Do not remove them.
- External skill icons and GitHub stats widgets depend on third-party services and may occasionally be unavailable. The text README remains readable without them.
- Check that GitHub Actions is allowed to create and push commits under repository Settings → Actions → General → Workflow permissions (read/write).
- If the profile repository's default branch is not `main`, update the workflow branch/checkout configuration accordingly.


## Profile photo in the banner

The banner displays a circular portrait on the right. On every run, the workflow reads `profile.image` from the portfolio API, downloads it into `assets/profile-photo.jpg`, and renders `assets/profile-banner.png`. The photo is embedded directly in the PNG, so GitHub does not need to load an external image inside an SVG. If the API image field is empty, the generator uses the existing portfolio seed-photo URL as a fallback. Update the image from the portfolio Admin Dashboard to change the portrait source.


The workflow installs Pillow, renders the PNG banner, and commits both the generated banner and portrait. After pushing the files, run the workflow once manually from the Actions tab.


### Important: banner fallback and first run

The README initially points to the existing `assets/profile-banner.svg`, so the banner remains visible before the first successful workflow run. The workflow then downloads `profile.image` from the portfolio API, creates `assets/profile-photo.jpg`, renders `assets/profile-banner.png`, and only then switches README to the PNG. It commits README and both image assets together. If the workflow fails before rendering, the SVG fallback remains referenced and the banner will not disappear.
