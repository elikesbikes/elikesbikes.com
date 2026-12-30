# Changelog

Versions of elikesbikes.com. The number lives in `config/_default/params.toml` (`siteVersion`) and shows in the
footer. Issue numbers are GitLab issues in `ecloaiza/elikesbikes.com`. Numbering started on 2026-12-29.

## 1.1.0 (2026-12-29)

- New: the site has a version, shown in the footer and linked here (#10).
- Fixed: the home intro now reads "help you be a Tech Nerd like me" (#9).
- Docs: version and issue rules in `claude/CLAUDE.md`; its backlog list moved to GitLab issues (#11, #12).
- Tested: local production build, headless Chromium at 500 and 1440px. Not tested: real phones, Safari, Firefox (#12).

## 1.0.0 (2026-12-29)

Commits f81ecee and e931a0c.

- Cinematic redesign, palette and fonts unchanged: accretion-disk hero, large type, 72rem column, video posters, repo rows (new on home), About photo banner, frameless video cards; header/content misalignment between 768 and 852px fixed (Blowfish's `md` is 853px, not 768px). Tested: local production build with Hugo 0.151.0 (61 pages, the one Blowfish warning); headless Chromium at 390, 820, 900, 1440 and 2200px, no horizontal scroll, no script errors from the site's code; hero at 60 fps on tars; disk scales with the window (170-264px core) so it stays off the words; reduced motion; phone menu. Not tested: real phones, Safari, Firefox.
- Fixed: #7 (header alignment on tablets).

## Before versions

- **2026-11-18** (d1c5f23): Elegance pass, theme unchanged: glow layer without seams, header on the content column, current section marked in the nav, section labels with a rule, home project card with the picture beside the words and the n8n picture redrawn in the palette (its labels no longer overlap the icons), about page with a label column and a single row of social tiles, headline that wraps by phrase, video cards with tags on one line across a row, amber search focus, own 404 page, entrance motion. Tested: local production build with Hugo 0.151.0 (61 pages, the one Blowfish warning); headless Chromium screenshots of every page type at 1440px plus 390-900px; dropdown, search, phone menu, card hover, scrolled header; no horizontal scroll and no script errors; after the deploy, the live pages, stylesheet, 404 page and MCC pictures. Not tested: real phones, Safari, Firefox.
- **2026-11-09** (b4bc5e3): `static/mcc/avatars`: MCC Discord post pictures.
- **2026-10-25** (b825b35): Interstellar restyle; repo moved to `~/devops/projects`; GitLab mirror.
