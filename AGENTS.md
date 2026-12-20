# AGENTS.md

## Repo
- GitHub: `nicolailysaa/marit-og-nicolai`
- Remote: `origin` → `git@github.com:nicolailysaa/marit-og-nicolai.git` (SSH)
- Default branch: `main`
- Visibility: PRIVATE (verified with `gh repo view`)

## Hosting
- GitHub Pages, deployed from `main` branch, root folder `/`.
- Custom domain: `maritognicolai.no` (set via `CNAME` file in repo root).
- DNS: `A` records for `@` → GitHub Pages IPs (`185.199.108.153`–`185.199.111.153`); `CNAME` for `www` → `nicolailysaa.github.io`.
- Pages status: not enabled (API returns 404). Free GitHub Pages requires a public repo.

## Stack
- Static site: `index.html`, `spill.html` (game hub), `svar.html`, `styles.css`, `script.js`.
- Games live in `spill/`: `nicolai.html`/`nicolai.js` (runner), `bukett.html`/`bukett.js` (bouquet-toss incremental game), `racer.html`/`racer.js` ("Fri fart!" driving game), shared `spill.css`. Each game is a vanilla JS IIFE drawing on a canvas; progress/highscores in `localStorage`.
- Shared scoreboard: `spill/scoreboard.js` + `spill/scoreboard.css` (`Scoreboard.mount(gameKey, el)`, `Scoreboard.renderOverall(el)`), backed by the Google Apps Script endpoint (`APPS_SCRIPT_URL` from `script.js`, loaded first); sheet tab "Poeng". Overall scoring: per game rank gives 25/20/17/15/12/10 then 9..1 points.
- i18n (no/en/fr): i18n.js (engine + top-right language select, choice in localStorage ryllup_sprak), i18n-pages.js and i18n-games.js (dictionaries). Norwegian is the default text in the HTML; other languages use data-i18n/data-i18n-attr keys, JS uses I18N.t(key, {vars}) (Norwegian JS strings live in the 
o dictionary). Game pages reload on language change (<body data-i18n-reload>). Form values sent to the sheet stay Norwegian.
- No build step, no package manager, no server code.
- Backend: Google Apps Script endpoint called from `script.js` (see `OPPSETT_GOOGLE_SHEETS.md`).
- Language of site content: Norwegian.

## GitHub CLI
- `gh` is installed at `C:\Program Files\GitHub CLI\gh.exe` and authenticated as `nicolailysaa` (SSH protocol). Run it by full path if not on PATH.
- Useful commands:
  - `gh repo view --json nameWithOwner,visibility,defaultBranchRef`
  - `gh api repos/nicolailysaa/marit-og-nicolai/pages`
  - `gh browse` (opens repo in browser)

## Deploy workflow
- Commit and push to `main`; GitHub Pages rebuilds automatically.
- Do not commit secrets. The repo is public, so anything committed is visible.
