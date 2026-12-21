# Live demo + implementation report (updated 2026-12-14)

## Live URL
**http://localhost:8081/** — hard-refresh `Ctrl+F5` (assets `?v=22`)

Subpages: `/labh.html` · `/rajya-kyon.html` · `/itihaas.html` · `/ghoshna.html` · `/janmat.html`

Design refs folder: `design-references/ref01`–`ref07` (copied from user Screenshots 13:37–13:39)

---

## Seven design references — acceptance

| Ref | Target | Status | Evidence (browser-tested) |
|-----|--------|--------|---------------------------|
| **1 Cinematic hero** | `index.html` `#home` | **Done** | Full-viewport cinematic hero, `orchha-aerial.jpg`, Discover Bundelkhand CTA, ken-burns + text reveal |
| **2 Numbered 01–16** | `index.html` sticky `.section-index` | **Done** | 16 sticky section chips; `data-sec` on major blocks |
| **3 Timeline** | `itihaas.html` + home `#history` | **Done** | Era filters + 18 sourced events; portrait nodes; progressive line. Fixed `$` collision that emptied itihaas timeline |
| **4 Priorities cards** | `index.html` `#priorities` | **Done** | 8 photographic pledge cards (education→enterprise) |
| **5 Voting dashboard** | `janmat.html` + home `#janmat` | **Done** | Yes/No/No comment, % stats row, colored bars, methodology note, real `/api/vote` |
| **6 Interactive map** | `#map-showcase` | **Done** | GeoJSON India→Bundelkhand, 55 paths, panels — not a static image |
| **7 District posters** | `#poster` dialog + `app.js` | **Done** | 14 districts; unique art + Hindi taglines; PNG/JPG download blobs differ per district |

### Critical bug fixed this session
- `app-nav.js` + `app.js` both used `const $` → **app.js never ran** (empty locator, empty `#district`, broken posters). Changed to `function $`.
- `history-page.js` same `const $` collision with `app-nav` → **empty itihaas timeline**. Wrapped in IIFE.

---

## Honest remaining gaps (not fake-complete)

| Item | Status |
|------|--------|
| Authentic archival / district video footage | Placeholders only — no invented clips |
| Real missed-call virtual number | Placeholder `9898989898` in settings |
| OpenAI-powered AI guide | Needs `OPENAI_API_KEY`; local/wiki modes work on home |
| AI guide FAB on every subpage | Still **home-only** (`#ask-ai`) |
| Labh list body language | Header reframed as opportunities; original list text preserved (still assertive) |
| Behance-style circular royal portraits on timeline | Numbered ember portraits (no invented historical faces) |

---

## Files touched (this tranche)

- `public/ref-system.css`, `public/ref-system.js` (new)
- `public/index.html`, `public/home-state.css` (via ref-system)
- `public/history-page.js`, `public/edition.js`, `public/app.js`, `public/app-nav.js`, `public/vote.js`
- `public/itihaas.html`, `public/janmat.html`, `public/janmat.css`
- `design-references/ref01`–`ref07.png`
- `IMPLEMENTATION-LIVE.md`
