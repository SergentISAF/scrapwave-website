# ScrapWave Survivors — Waitlist Website

Venteliste-landingsside for indie-spillet **ScrapWave Survivors**.

- **Spil-repo:** [SergentISAF/ScrapWave-Survivors](https://github.com/SergentISAF/ScrapWave-Survivors)
- **Launch-vindue:** 1. december 2026 (Steam, Windows primært)
- **Udvikler:** Dan Kristoffer Holmstad (solo, supervisor-model med Claude Code)

## Om spillet

Auto-shooter survivor-like × grid-baseret tower defense roguelite.

> *A survivor-like where every second you must choose: shoot, or build. Waves won't wait.*

Kernespændingen: én valuta (scrap) bruges til BÅDE våben-opgraderinger OG towers. Hvert pickup er en beslutning.

## Status

Fase 0 — pre-production. Venteliste-siden bygges før Fase 1-prototype er klar, så vi kan samle wishlist-signaler tidligt.

## Tech

Single-file `index.html` med inline CSS + JS. Ingen build step, ingen frameworks. Hostes via GitHub Pages eller Cloudflare Pages.

## Struktur

```
index.html          — hele siden (CSS + JS inline)
assets/
  hero.png          — Midjourney-genereret key art (16:9)
  logo.svg          — (evt.) spil-logo
CLAUDE.md           — brief til Claude Code-sessioner
```

## Lokal preview

Åbn `index.html` direkte i browseren, eller kør:

```bash
python -m http.server 8000
# → http://localhost:8000
```
