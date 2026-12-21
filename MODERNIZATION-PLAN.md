# Bundelkhand — Modernization Plan

**Status:** Plan only (no full platform implementation in this turn)  
**Basis:** Project audit (`AUDIT-REPORT.md`) + master brief for a modern digital development platform  
**Constraint:** Preserve APIs, voting, campaigns, joining, history, missed-call, and user data. No duplicate pages/features.

---

## 1. Goals

Evolve the existing **campaign site** into a **civic digital hub for Bundelkhand** that still:
- Keeps Hindi-first political clarity (जागें / जगाएँ, हाँ-नहीं, माटी मुहर)
- Feels modern (navy / emerald / white) without erasing soil/ember identity overnight
- Extends modules A–J in place; adds module K as net-new stages

---

## 2. Design system proposal

### Direction
| Token role | Current | Target evolution |
|------------|---------|------------------|
| Primary action | Ember `#ff641f` | Keep ember as **movement accent** (CTA, हाँ) |
| Structure / chrome | Near-black ink | **Navy** `#0B1F33` for header, footers, dark bands |
| Growth / trust | — | **Emerald** `#0F6B4C` for success, join, “development” chips |
| Surfaces | Paper `#f9efda` | **Warm white** `#F7F4EF` + soft navy hairlines (not purple/cream clichés) |
| Type | Eczar + Noto | Keep; optionally add one modern UI sans for forms only |

### Brand rules (carry forward)
- First viewport: brand + one headline + one line + CTAs + **one** hero image  
- Hero: full-bleed — now **Orchha aerial** (`orchha-aerial.jpg`) as heritage/tourism visual, not a gov project claim  
- No card-heavy dashboards on the public home  
- Motion: 2–3 intentional moments (reveal, stamp, sticky CTA) — already started

### Media strategy
| Asset | Use |
|-------|-----|
| **`public/assets/orchha-aerial.jpg`** | Primary homepage hero + default `og:image` / Twitter image. Alt: Orchha fort & Betwa — Bundelkhand heritage. OK for tourism/heritage framing. |
| `maati-muhar.jpg` | Viral stamp / status kit (keep as campaign brand mark) |
| `rally.webp` | Join / pledge atmosphere (secondary) |
| Issue webps + `jagrookta.mp4` | Awareness sections — compress MP4 in a later perf stage |
| Future | Derive `orchha-aerial.webp` (+ small mobile crop) for LCP |

---

## 3. Module map — extend vs net-new

| ID | Capability | Strategy |
|----|------------|----------|
| A Home / hero | Extend `index.html` `#home` | Orchha hero done; refine overlay contrast |
| B Voice / poll | Extend `#voice` + `/api/vote` | No second voting product |
| C Missed-call CRM | Extend `/api/missed-call` | Real number + webhook + optional admin export |
| D Join / cadre | Extend `#join` + `/api/join` | Roles already in form — add export/admin later |
| E History | Extend `itihaas.html` + knowledge | Editorial polish, not a new history app |
| F Manifesto | Extend `ghoshna.html` | Same |
| G AI guide | Extend guide stack | Stronger grounding, never a second chatbot UI |
| H Social kit | Extend `#muhar` + share/poster | Keep Maati Muhar as viral core |
| I Districts | Extend `#region` | Optional map tiles later under K |
| J Media / ads / song | Extend `settings.js` / `media.js` | Fill when assets ready |
| K Platform ops | **Net-new** | Weather, schemes browser, grievance inbox, durable DB, admin |

---

## 4. Staged implementation (matches master phases 3–10)

### Stage 3 — Stabilize & harden (1–2 days)
- [x] Blank-page / reveal JS fix  
- [x] Orchha hero + OG image  
- [ ] Subpages cache-bust to `v=5`  
- [ ] `.gitignore` for `data/*.json` if publishing repo  
- [ ] README: `npm start` as canonical local path  
- [ ] Smoke checklist: `/`, `#voice`, `#muhar`, `/api/vote` GET, guide dialog  

### Stage 4 — Visual modernization pass (home first)
- Introduce `tokens.css` (navy/emerald/ember/paper)  
- Restyle header/footer/buttons without changing DOM IDs (`#voice`, `#muhar`, …)  
- Re-check contrast on Orchha hero  
- Leave API contracts untouched  

### Stage 5 — Data durability
- Add Vercel KV or Postgres for votes / join / missed-calls  
- Migration path from `data/*.json`  
- Public APIs keep same routes and response shapes  

### Stage 6 — Campaign ops (extend C/D/H)
- Production missed-call number + webhook secret  
- Simple **password-protected** export endpoints or static admin HTML (read-only first)  
- Maati Muhar / share caption A/B copy in `settings.js`  

### Stage 7 — Guide & knowledge (extend E/G)
- Expand `knowledge.js` carefully; keep 1956 framing  
- Optional retrieval over manifesto/history HTML  
- Rate limits + cost caps documented  

### Stage 8 — Net-new module K (thin slices)
Order:
1. **Schemes directory** (static JSON curated list — no login)  
2. **Weather widget** (one API, district select reuses `#place`)  
3. **Grievance form** (new `/api/grievance` — do not overload `/api/join`)  
4. Admin triage UI (after durable store)  

### Stage 9 — Perf & PWA (optional)
- WebP hero, compress `jagrookta.mp4`  
- Manifest + offline shell for home + guide FAQ  

### Stage 10 — Launch / governance
- Content ownership, PII retention policy, webhook runbook  
- Load test notes (README already flags 20k concurrent as pending)  

---

## 5. External credentials needed

| Secret / key | Used for | Required when |
|--------------|----------|---------------|
| `OPENAI_API_KEY` (+ optional `OPENAI_MODEL`) | AI guide | Stage 7 full AI |
| `MISSED_CALL_NUMBER` | Display/dial | Stage 6 |
| `MISSED_CALL_WEBHOOK_SECRET` | Provider → API | Stage 6 auto capture |
| Weather API key (OpenWeather / IMD partner / etc.) | Module K weather | Stage 8.2 |
| Vercel KV / DB URL | Durable votes/join/missed | Stage 5 |
| Optional: Exotel/Knowlarity account | Missed-call virtual number | Stage 6 |
| Optional: analytics ID | Usage | Stage 10 |

No weather/schemes credentials required to continue Stages 3–4.

---

## 6. What we will not do

- Rewrite the site into a SPA from scratch in one pass  
- Duplicate vote / join / missed-call / guide / muhar as new parallel pages  
- Delete ember accent or Hindi campaign voice  
- Claim Orchha imagery as an official government project  

---

## 7. Suggested approval gate (top next builds)

See final message “top 5 recommended next build steps” — user should approve before Stage 4+ coding.
