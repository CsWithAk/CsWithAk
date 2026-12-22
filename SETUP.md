# CsWithAk — Professional GitHub Profile README

## Files
- `README.md` — redesigned profile README.
- `assets/profile-banner.svg` — custom branded header.
- `scripts/generate-readme.js` — syncs CMS data into README sections.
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

The banner displays a circular portrait on the right. The automation reads `profile.image` from the portfolio API and regenerates `assets/profile-banner.svg` on every run. A profile image URL from the portfolio seed data is used only as a fallback if the API profile image is empty. Update the image from the portfolio Admin Dashboard to change the portrait source.
