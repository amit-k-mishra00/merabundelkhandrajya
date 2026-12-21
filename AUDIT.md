# Bundelkhand Swarajya — Phase 1 Audit (2026-12-14)

**Workspace:** `e:\bundelkhand` · **Stack:** static `public/` + `api/` + `server.mjs` · **No git repo** (backup: `_backup_phase1/`)

## Pages

| Page | Path | Role | Preserve |
|------|------|------|----------|
| Home | `index.html` | Hero, mission, intro, why, jagrook video, janmat, missed-call, voice, muhar, history strip, map, region, path, song, join, FAQ | ALL sections |
| History | `itihaas.html` | Timeline via `history-page.js` + `knowledge.js` | Records / sources |
| Manifesto | `ghoshna.html` | Policy subjects + campaign chrome | Content |
| Why state | `rajya-kyon.html` | Evidence storytelling | Sources |
| Benefits | `labh.html` | Campaign benefits list | Reframe as *proposed* opportunities |
| Polls | `janmat.html` | Voting UI → `/api/vote` | APIs / methodology |

## JS / CSS / APIs

- **JS:** `app.js`, `app-nav.js`, `knowledge.js`, `bundelkhand-map.js`, `history-page.js`, `campaign.js`, `participation.js`, `edition.js`, `media.js`, `vote.js`, `guide.js`, `settings.js`
- **CSS:** `style.css` (tokens), `home-state.css` (hero), `edition.css`, `campaign.css`, `bundelkhand-map.css`, `articles.css`, `labh.css`, `janmat.css`, `participation.css`
- **APIs:** `/api/vote`, `/api/join`, `/api/missed-call`, `/api/guide`
- **Missed-call:** single `#missed-call` block on home + `vote.js` wiring — **keep one option only**

## Assets (dimensions / size)

| Asset | Size | Dims | Planned use |
|-------|------|------|-------------|
| `orchha-aerial.jpg` | 220 KB | 1024×512 | Homepage hero primary |
| `betwa.webp` | 148 KB | 1280×720 | History strip |
| `fort.webp` / `fort-dusk.webp` | ~110 KB | 1152×864 / 1100×825 | Heritage / why |
| `heritage.webp` | 73 KB | 1152×864 | Culture |
| `cracked-earth.webp` | 283 KB | 1100×825 | Issues + video poster |
| `farm.webp` / `water.webp` / `tap.webp` / `road.webp` / `station.webp` | 70–193 KB | various | Development issues |
| `movement.webp` / `rally.webp` / `vote-hand.webp` | 64–108 KB | 1280×720 | Movement / voice |
| `maati-muhar.jpg` / `jai-bundelkhand-muhar.jpg` | ~617 KB | 1024×1024 | Maati Muhar |
| `jagrookta.mp4` | **12.9 MB** | — | Awareness film (compress if feasible) |
| Geo: `india-states-lite.geojson`, `bundelkhand-districts.geojson`, `map-districts-meta.json` | — | — | Signature map |

**Logo:** `mark.svg` — bhagwa upper / green lower / rising sun (preserve).

## Current design state

- Partial navy/ember homepage (`home-state.css`) already exists; tokens still mix cream paper + bhagwa aliases.
- Hero currently: “अलग राज्य बनाना है” + **maang panel + 8-card issue strip in first viewport** (crowded vs. brief).
- Map: interactive India→Bundelkhand sequence already in `bundelkhand-map.js` (needs boundary-draw polish).
- Video: muted autoplay loop — needs premium player, no autoplay sound.
- Labh: guaranteed-outcome language — needs opportunity/dependency framing.
- Timeline: basic era filters + details; needs progressive line / scroll polish.

## Constraints

1. Preserve all pages, content, images, posters, maps, APIs, voting, joining, history, manifesto, AI guide, Maati Muhar.
2. Bundelkhand is **proposed**, not an existing state.
3. No invented stats / fake footage.
4. One missed-call CTA path only.
5. Prefer edit-in-place CSS/JS/HTML; cache-bust on change.

## Implementation priority (this session)

1. Design system tokens (navy / ember / emerald / warm-white + logo colors)
2. Cinematic hero (clean fold)
3. Map signature polish
4. Timeline polish
5. jagrookta custom player (+ compress)
6. Cross-page consistency + Labh reframe
7. A11y / reduced-motion / QA notes
