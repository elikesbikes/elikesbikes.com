# CLAUDE.md — elikesbikes.com

Project context and conventions for AI-assisted development on this site.
Revision: 2026-12-29 (site version, changelog and issue rules). What changed on the site: `CHANGELOG.md`.

---

## What This Site Is

Personal website for Emmanuel Loaiza (tars) — a homelab nerd, tech content creator, and cyclist.
Live at: **https://elikesbikes.com**

Stack: **Hugo** (v0.151.0 extended) + **Blowfish theme** (v2.90.0, Go module) + **Cloudflare Workers** (via Wrangler)

**Repo location:** `~/devops/projects/elikesbikes.com` (git repo lives here since 2026-10-25;
`~/devops/github/elikesbikes.com` is a stale copy without `.git`).

**Remotes:** `origin` fetches from GitHub and pushes to BOTH
`github.com/elikesbikes/elikesbikes.com` (primary — Cloudflare builds from it) and
`gitlab.home.elikesbikes.com/ecloaiza/elikesbikes.com` (secondary mirror). Commit with
`gacp_elikesbikes "message"`; Claude Code hooks auto-commit after edits.

**Every commit here is a production deploy, and the hooks commit on their own.** A PostToolUse hook
(after each Edit/Write to a file in this folder) and a Stop hook (when any Claude session on this machine
ends a turn) run `gacp_elikesbikes`, which pushes `main`, which Cloudflare builds and publishes. So:

- **Never run `hugo server` or `hugo` inside this folder while working.** Both write into `public/`, which
  is still tracked, and the next hook pushes it. On 2026-11-18 a preview server did exactly that: commit
  3d8f583 put dev-server pages (localhost URLs, livereload) into the tracked `public/` (production was not
  affected, Cloudflare rebuilds from source).
- **Multi-file changes: work in a copy, land once.** `rsync -a --exclude .git --exclude public` the repo to
  a scratch folder, edit and preview there (`hugo server --renderToMemory`), then copy the finished files
  back with one shell command that ends in `gacp_elikesbikes "message"`. One commit, one deploy, nothing
  half-finished live.

---

## Look: Interstellar console theme (dark only)

The site uses the owner's "Interstellar" theme, shared with MCC/Cooper. Never invent a new look.

- Tokens: bg `#06080b` · panel `#161a21` · raised `#212731` · border `#2b313b` · accent amber `#f0a23b`
  (dim `#b87723`) · data blue `#9fc4e8` · teal `#5fb3a1` · text `#e6e8ec` · muted `#8a909c`.
- Type: **Inter** for prose; **IBM Plex Mono** uppercase + wide tracking for labels, dates, tags, nav, buttons.
- Wordmark `ELIKESBIKES` in amber mono with glow (site title, styled by CSS).
- Faint amber/blue radial glows (a fixed, viewport-sized `body::before` layer, so they never show the edge
  of Blowfish's 1280px column); blurred fixed header; cards lift + amber border and glow on hover.
- Layout since 2026-12-29: content column 72rem on screens from 1280px (header included); big tight Inter
  for names and page titles (optical size axis loaded); section titles are sentence-case `h2`s
  (`.section-title`, optional mono link on the right). Amber-dash labels (`.section-head`) stay on About.
- Signature, home only: the profile photo is the core of a turning accretion disk (`assets/js/orbit.js`, two
  canvases). `TILT`/`FLAT` and the inner radius (`1.58`) are set so the near side crosses the chin, not the
  face. Still frame under reduced motion; stops off screen and in hidden tabs; without the script the photo
  keeps its CSS ring and glow. Keep this effect on the home page only.
- Details added 2026-11-18, all in `custom.css`: the header sits on the same column as the page content at
  every width; the current section is underlined in the nav; section labels are an amber dash, the label
  and a hairline that fades out; the rule under a page title starts with a short amber segment; page
  content rises in once on load (off under `prefers-reduced-motion`); long text is capped near 68 characters.

Where it lives:

| File | Purpose |
|---|---|
| `assets/css/schemes/interstellar.css` | Blowfish color scheme (neutral/primary/secondary ladders → Interstellar) |
| `assets/css/custom.css` | Everything else: tokens, fonts, Blowfish overrides, all component classes |
| `layouts/partials/extend-head.html` | Google Fonts (Inter, IBM Plex Mono), theme-color, forces `dark` class |
| `layouts/partials/extend-footer.html` | Tiny script: sets `aria-current` on the nav links of the current section (Blowfish renders no active state) |
| `assets/js/orbit.js` | Home hero canvas (loaded only by `layouts/index.html`, minified + fingerprinted) |
| `config/_default/params.toml` | `colorScheme = "interstellar"`, `defaultAppearance = "dark"`, switcher off |

**No inline styles in layouts.** Use the classes in `custom.css` (`.page`, `.page-head`, `.card`,
`.card-title`, `.pill`, `.btn`, `.btn-row`, `.section-head`, `.mono`, `.when`, `.section-title`, `.poster`, `.repo-row`, grids `.grid-videos`, `.grid-posters` etc.).
Helper tokens next to the theme colors: `--prose` (body copy), `--hairline` (dividers inside a surface),
`--glow` (accent as `r, g, b` for `rgba()`), `--ease-out`. Blowfish's utilities are in `@layer utilities`,
so plain rules in `custom.css` already win; add `!important` only where Blowfish uses it too.

---

## Project Structure

```
config/_default/
  config.toml           baseURL, title ("elikesbikes"), theme
  hugo.toml             outputs (home JSON for search), taxonomies, related
  languages.en.toml     author name/headline/bio/links — single source for the headline
  menus.en.toml         Videos · Resources (Homelab, Tutorials, Linux Dotfiles) · Tags · About
  params.toml           siteVersion + Blowfish params (scheme, appearance, search, header, footer)

assets/
  css/custom.css, css/schemes/interstellar.css
  icons/*.svg           Simple Icons SVGs (youtube, github, discord, strava, trainerroad)
  images/profile.jpg    Source photo; Hugo crops/resizes to webp via profile-image.html

data/
  social.yaml           Social links (name, handle, url, icon, color) for home + about
  resources.yaml        Repo metadata used by scripts

content/
  _index.md             Home: bio body + recent_project frontmatter
  about/_index.md       About (layout in layouts/about/list.html)
  videos/<slug>/index.md  youtube_id, tags, description (scripts/fetch_youtube.ym)
  resources/<repo>/_index.md  type: "repo" pages (+ tutorials/docker-compose subpage)
  search/_index.md      layout: "search" (required by Blowfish search)

layouts/
  index.html            Home: hero (words left, photo in the turning disk right; stacked under 820px),
                        latest 3 videos as posters, recent project, repo rows
  404.html              "Page not found" in the site's look (Cloudflare serves it: wrangler.toml not_found_handling)
  videos/list.html      Header + video grid
  videos/single.html    Embedded player (youtube-nocookie), tags link to /tags/
  repo/list.html        Repo header, tech pills, GitHub button, folder grid
  resources/list.html   Repo rows
  about/list.html       Full-bleed photo banner (same profile.jpg, wide) + bio sections + social tiles
  _default/list.html    Generic list (rows)
  _default/terms.html   /tags/ as pill cloud with counts
  _default/term.html    /tags/<tag>/ reuses the video grid
  partials/
    video-thumb.html    YouTube thumbnail (maxresdefault, hqdefault fallback) + play button; used by the two below
    video-card.html     One video card (/videos/, /tags/<tag>/)
    video-poster.html   One tall video poster (home)
    repo-row.html       One repo as a wide row (home + /resources/)
    social-links.html   Renders data/social.yaml ("chips" or "cards" variant)
    headline.html       Author headline split on " · " into spans: one line on wide screens, one phrase per line on phones
    extend-footer.html  Version link in the footer; marks the current section in the nav (aria-current)
    brand-icon.html     Inlines assets/icons/<name>.svg with optional color/size
    profile-image.html  Processed avatar (Fill, webp, 1x/2x)
    favicons.html       Favicon override (Blowfish checks for this partial first)
    extend-head.html    Fonts + dark lock

static/                 favicons, images/projects/*.svg (recent project thumbnails, drawn in the Interstellar
                        palette; shown through <img>, so text inside them falls back to the system monospace)
  mcc/avatars/*.png     Pictures MCC's Discord posts show (one per agent). Not part of the site's pages:
                        Discord downloads them from https://elikesbikes.com/mcc/avatars/<slug>.png, so they
                        must stay at these paths. Source SVGs and the export command live in the MCC repo
                        (shared/discord_avatars/, docs/discord.md); MCC's registry check `discord-avatars`
                        alerts if one stops loading. Added 2026-11-09.
scripts/                fetch_youtube.ym, fetch_github_repos.py
```

Blowfish is loaded as a Hugo module only (`config/_default/module.toml` + `go.mod` pinning v2.90.0).
There is no `themes/` directory and no `theme =` line in `config.toml`; keep it that way. A stale
`themes/blowfish` submodule pointer without `.gitmodules` broke every Cloudflare build until 2026-10-25
("error occurred while updating repository submodules" at clone time).
Do not run bare `hugo mod get` — it upgrades Blowfish past what Hugo 0.151 supports. Pin with
`hugo mod get github.com/nunocoracao/blowfish/v2@v2.90.0` if it drifts.

---

## Content Conventions

- **Headline** lives once in `languages.en.toml` (`params.author.headline`) and is used on home + about.
- **Videos**: thumbnails and titles open YouTube; the small "details →" opens the on-site page.
  Tags link to `/tags/<tag>/`. Video titles come from YouTube (fix bad titles there, then re-sync).
- **Resources**: `type: "repo"` + `folders:` list. External `url` → "Open in GitHub ↗", internal → "View details →".
- **Recent project**: `recent_project` in `content/_index.md`; thumbnail SVG in `static/images/projects/`.
- **Social links**: edit `data/social.yaml`, never the layouts. New icon → drop the Simple Icons SVG in `assets/icons/`.

---

## Local Development

```bash
# In a scratch COPY of the repo, never in this folder (see "Every commit here is a production deploy"):
hugo server --renderToMemory   # http://localhost:1313  (Hugo 0.151.0 ext in ~/.local/bin, Go via mise)
./build.sh                     # what Cloudflare runs: installs Hugo EXTENDED 0.151.0, hugo --gc --minify → ./public/
```

Open the preview as `localhost:1313`, not `127.0.0.1:1313`: search loads its index from the base URL and
the browser blocks it across the two names.

Deploy is automatic: a push to GitHub `main` triggers Cloudflare Workers Builds, which runs
`npx wrangler deploy`; wrangler runs `./build.sh` (`[build] command` in `wrangler.toml`) and uploads
`./public`. Hugo **extended** is required because `profile-image.html` writes WebP; the standard binary
fails with "error calling Fill: this feature is not available in your current Hugo version". A local
build can hide that behind the `resources/_gen/` cache, so verify in a fresh clone. Build status: the
"Workers Builds: elikesbikes" check on the GitHub commit; logs via the Cloudflare builds API (see the
elikesbikes-website skill).

Hugo server must be restarted after adding a new top-level directory (e.g. `assets/`) — the
watcher only follows directories that existed at startup.

---

## Version and issues (owner rule 2026-12-29)

**Every push gets a version.** One number, `siteVersion` in `config/_default/params.toml` (semver), shown in the
footer and in `<meta name="site-version">`. In the same commit as the change:

1. Bump `siteVersion`: something a visitor can see or use is new → minor; fixes, text corrections, new videos
   synced from YouTube, docs → patch; a redesign → major.
2. Add the entry at the top of `CHANGELOG.md` (what changed, issue numbers, what was tested and what wasn't).
3. After the deploy: `curl -s https://elikesbikes.com/ | grep -o 'site-version[^>]*'` must show the new number.

The hooks push every edit to a file here, so a bump made in a separate edit is a separate deploy: work in the
scratch copy and land everything once.

**Every bug and every wanted change is a GitLab issue** in `ecloaiza/elikesbikes.com`, never a list in this file
or in the vault:

- `~/scripts/gitlab/issue open elikesbikes.com "title" --body "..."` (add `--feature` for something to build,
  `--owner-action` when only the owner can do the next step). Body: date found, host, what is wrong or wanted, evidence.
- Fixed right away still gets an issue. Put `Closes #N` in the commit message; the push to GitLab closes it.
- Found along the way and not part of the job: open it, don't fix it.
- `~/scripts/gitlab/issue list elikesbikes.com` shows what is open.

Two open issues change how to read this file: production is built by Hugo 0.147.7, not the 0.151.0 that
`build.sh` downloads (#3), and local builds log one Blowfish/Hugo version warning (#4).

---

## Revision history

Moved to `CHANGELOG.md` in the repo root on 2026-12-29.
