# Bundelkhand Swarajya — Project Audit Report

**Date:** 2026-12-12  
**Workspace:** `e:\bundelkhand`  
**Live preview:** `http://localhost:8081` (also responds on `8080`)  
**Stack:** Static HTML/CSS/JS in `public/` + Node/Vercel serverless APIs in `api/` + local `server.mjs`

---

## 1. Executive summary

This is a **campaign / awareness site** for Bundelkhand statehood advocacy (Bundelkhand Swarajya), not a full civic “digital development platform” yet. Core political UX works: hero messaging, हाँ/नहीं support poll, missed-call capture, join form, history + manifesto pages, AI guide dialog, Maati Muhar social stamp, and share tooling.

**Urgent bug (fixed this session):** homepage `#muhar` / `.reveal` sections rendered as a blank beige void because `campaign.js` crashed on load (`const $` redeclared after `app.js`), so reveal content stayed at `opacity: 0`.

---

## 2. Existing pages and functionality

| Surface | Path | Status | Notes |
|--------|------|--------|-------|
| Home | `public/index.html` | **Working** | Long single-page: hero, `#voice`, `#jagrook`, `#muhar`, intro, why, history strip, pledge, region map, constitutional path, song, join, FAQ |
| History | `public/itihaas.html` | **Working** | Subpage + `history-page.js` / knowledge-driven timeline |
| Manifesto | `public/ghoshna.html` | **Working** | घोषणा पत्र content + campaign chrome |
| Vote / support | `#voice` + `POST/GET /api/vote` | **Working (local persist)** | Mobile required; hashed voter keys; public tally only |
| Missed call | `#missed-call` + `/api/missed-call` | **Partial** | UI + JSON store work; placeholder number `9898989898`; webhook path needs real provider + secret |
| Join | `#join` + `/api/join` | **Working (local)** | Volunteers to `data/join.json`; Vercel = in-memory |
| AI Guide | dialog `#guide` + `/api/guide` | **Partial** | Local/wiki modes without key; OpenAI path needs `OPENAI_API_KEY` |
| Share / poster | dialogs + `app.js` | **Working** | WhatsApp/FB/IG helpers, district poster canvas |
| Song | `#song` + `media.js` | **Partial** | Local file picker works; published track via `settings.js` empty |
| Ads | `settings.js` slots | **Unused** | Middle/bottom banners optional, currently null |

---

## 3. Architecture

```
bundelkhand/
├── public/          # Site (static)
│   ├── index.html, itihaas.html, ghoshna.html
│   ├── *.css, *.js  # Client logic (no bundler)
│   └── assets/      # Images, fonts, jagrookta.mp4, orchha-aerial.jpg
├── api/             # Vercel-style handlers (also imported by server.mjs)
│   ├── vote.js, join.js, missed-call.js, guide.js
├── data/            # Local JSON persistence (votes, join, missed-calls)
├── server.mjs       # Local: static + API on PORT (default 8080)
├── vercel.json      # outputDirectory=public, function timeouts
└── tests/           # assistant.test.mjs (guide/API mocks)
```

**Design system today:** ember/soil/paper (`--ember`, `--ink`, `--paper`) — dark hero + paper editorial sections, Hindi-first, Eczar + Noto fonts.

**Data flow:** Browser forms → `fetch('/api/...')` → file JSON locally or memory on Vercel. No database, no auth admin UI.

---

## 4. Working vs partial vs missing

### Working
- Multi-section homepage with nav scroll-spy
- Support poll (yes/no/later) + live tally UI
- Missed-call confirm form (phone normalize / validate)
- Volunteer join form
- District locator SVG + letter draft + poster generator
- Knowledge base (`knowledge.js`) for history/districts/guide grounding
- Share sheet + Maati Muhar download/share (after JS fix)
- Subpages इतिहास / घोषणा पत्र
- Local server combining static + APIs

### Partial
- Missed-call auto caller-ID (webhook ready; no live virtual number)
- AI guide (full power gated on OpenAI key + billing)
- Background song / ads (config hooks only)
- Vercel persistence (votes/join/missed-call reset on cold start without durable store)
- Cache-bust versions inconsistent across subpages (`?v=3` vs home `?v=5`)

### Missing (relative to a “modern digital development platform”)
- User accounts / dashboards
- Admin console for votes, joins, missed-calls
- Durable cloud DB / KV
- Weather, schemes, grievance, GIS layers, news CMS
- Multi-language toggle beyond Hindi-first copy
- PWA / offline package
- Automated CI beyond one Node test file
- Content CMS / i18n pipeline
- Analytics / consent banner
- Role-based moderation of AI answers

---

## 5. Bugs and defects

### Fixed this session — blank main content
- **Symptom:** Header + sticky CTAs visible; huge empty beige area; `#muhar` underlined; hero/#voice hidden by scroll position.
- **Root cause:** `public/campaign.js` declared top-level `const $` / `const $$` after `app.js` already did. Classic scripts share one scope → **SyntaxError** → campaign never ran → `.reveal { opacity: 0 }` never got `.is-in`.
- **Fix:** Wrap `campaign.js` in IIFE; make reveal CSS progressive (`html.js-reveal` opt-in); 1.8s failsafe `is-in`; cache-bust `?v=5`.

### Other known issues
| Issue | Severity | Notes |
|-------|----------|-------|
| Vercel vote/join/missed data non-durable | High for production | Documented; needs KV/DB |
| Placeholder missed-call number | Medium | `settings.js` → real Exotel/Knowlarity |
| Subpage asset query `?v=3` stale | Low | Align to `v=5` |
| Duplicate helper patterns (`$` in app/campaign/app-nav/history-page) | Low | Fragile; prefer shared module or IIFE everywhere |
| `jagrookta.mp4` ~12.9 MB | Perf | Compress / stream / poster-only on slow nets |
| README still mentions `python -m http.server 8000` | Docs | Prefer `npm start` (APIs won’t work on plain static) |
| No `.gitignore` audit in this pass for secrets in `data/*.json` | Security | Mobile hashes/numbers in local files — don’t commit PII publicly |

---

## 6. Security / accessibility / performance notes

### Security
- Guide API: origin check, rate limit buckets, key server-side only — good baseline.
- Vote: mobile normalized + hashed; public GET returns counts only — good.
- Missed-call: webhook secret optional; enforce before production webhooks.
- No CSRF tokens (same-origin fetch); fine for simple JSON APIs, revisit with cookie auth.
- Do not expose `data/*.json` via static hosting.

### Accessibility
- Skip link, `aria-current`, dialogs, form labels present.
- Sticky vote + AI buttons may obscure content on small screens (partially mitigated).
- Ensure hero text contrast over Orchha aerial (overlay gradients exist; re-check after photo change).
- Reduced-motion respected for reveals / film.

### Performance
- No bundler; many deferred scripts — acceptable for this size.
- Large MP4 and full-res JPG hero — add WebP/AVIF variants later.
- Fonts preloaded; good.
- Knowledge.js ~52 KB — consider split if growing.

---

## 7. Media inventory (incl. new asset)

| Asset | Role |
|-------|------|
| **`orchha-aerial.jpg` (NEW)** | Homepage hero + `og:image` / Twitter card — Orchha fort & Betwa aerial; tourism/heritage framing, not a government project claim |
| `maati-muhar.jpg` | Stamp campaign + downloads |
| `rally.webp` / `rally-small.webp` | Join art, pledge backdrop, older hero |
| `jagrookta.mp4` | Awareness film |
| District/issue webps | Why / stories / archive |

---

## 8. Master-prompt modules A–K → existing features (avoid duplicates)

Map platform modules onto **what already exists** so redesign extends rather than forks:

| Module | Theme (typical platform brief) | Existing mapping | Action |
|--------|--------------------------------|------------------|--------|
| **A** | Home / brand / hero | `index.html` `#home` hero + nav | **Extend** (Orchha aerial already applied) |
| **B** | Civic voice / petitions / polls | `#voice`, `/api/vote`, sticky हाँ/नहीं | **Extend** — do not build a second poll |
| **C** | Contact capture / missed-call CRM | `#missed-call`, `/api/missed-call` | **Extend** + wire real number |
| **D** | Volunteer / cadre onboarding | `#join`, `/api/join` | **Extend** |
| **E** | History / knowledge | `itihaas.html`, `#history`, `knowledge.js` | **Extend** |
| **F** | Policy / manifesto | `ghoshna.html` | **Extend** |
| **G** | AI assistant | `#guide`, `guide.js`, `/api/guide` | **Extend** |
| **H** | Social / viral campaign kit | `#muhar`, share dialogs, poster | **Extend** |
| **I** | Region / districts / map | `#region`, locator SVG | **Extend** (GIS later = new layer) |
| **J** | Media / song / ads | `media.js`, `settings.js` | **Extend** |
| **K** | Ops: weather, schemes, grievance, admin | — | **Net-new** (no duplicates today) |

---

## 9. Recommended changes (priority)

1. Keep blank-page fix; verify on hard refresh + `#muhar` deep link.  
2. Align subpage cache-bust + shared JS hygiene (IIFE / one `$` helper).  
3. Production data store (Vercel KV / Postgres) for vote/join/missed-call.  
4. Replace placeholder missed-call number; document webhook.  
5. Compress hero to WebP; keep JPG fallback.  
6. Only then stage visual modernization (navy/emerald) without ripping APIs.  
7. Add admin read-only export before any public CRM features.

---

## 10. Files to modify vs new files (for modernization)

### Prefer modify
- `public/index.html`, `style.css`, `campaign.css`, `edition.css`
- `public/app.js`, `vote.js`, `campaign.js`, `guide.js`, `settings.js`
- `api/*.js`, `server.mjs`, `vercel.json`, `README.md`
- `itihaas.html`, `ghoshna.html` (chrome + design tokens)

### New (only when module K / platform stages need them)
- `public/admin/` or separate ops app
- `api/weather.js`, `api/schemes.js`, etc.
- Design tokens file / small CSS layer (`tokens.css`)
- Durable DB schema + migration notes
- PWA manifest / service worker (optional later)

### Do not delete
- Existing vote/join/missed-call/guide flows, knowledge corpus, Maati Muhar assets, campaign copy, `data/*` local stores.

---

## 11. Verification snapshot (post-fix)

- Hero image: `assets/orchha-aerial.jpg` loads (naturalWidth OK).  
- `#muhar` deep link: reveal nodes `opacity: 1`, copy visible (“माटी मुहर…”).  
- `html.js-reveal` present → campaign script executing.  
- Server: `http://localhost:8081` serving 200.
