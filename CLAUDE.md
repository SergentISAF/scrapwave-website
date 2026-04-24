# CLAUDE.md — ScrapWave Survivors Waitlist Website

Autoritativt dokument for Claude Code-sessioner der arbejder på denne venteliste-side. Læs før du foreslår ændringer.

## Mål

Byg en single-page venteliste-landing for indie-spillet **ScrapWave Survivors**. Siden skal:

1. Fange email-signups til launch-notifikation
2. Drive trafik til Steam-wishlist (når siden er oprettet)
3. Formidle spillets core-USP på under 10 sekunder

Launch-vindue: **1. december 2026**. Hvert wishlist tæller.

## Spil-kontekst

- **Genre:** auto-shooter survivor-like × grid-baseret tower defense roguelite
- **USP (hero line):** *"A survivor-like where every second you must choose: shoot, or build. Waves won't wait."*
- **Core tension:** én valuta (scrap) bruges til BÅDE våben-upgrades OG tower-placement. Hvert pickup er en beslutning.
- **Run-længde:** 15-20 min
- **At launch:** 3 arenaer, 6-8 towers, 6-8 våben, 15-20 fjender, 3 bosses
- **Målgruppe:** fans af Brotato, Vampire Survivors, Deep Rock Galactic: Survivor, Rogue Tower
- **Engine:** Godot 4.6+, GDScript
- **Udvikler:** Dan Kristoffer Holmstad, solo, supervisor-model

Fuld GDD: [SergentISAF/ScrapWave-Survivors](https://github.com/SergentISAF/ScrapWave-Survivors/blob/master/docs/GDD.md)

## Design-direction (commit hårdt)

**Æstetik:** retro-arcade terminal møder industriel skema-tegning. CRT-fosfor, svage scanlines, subtil RGB chromatic fringe på overskrifter, blueprint-grid som synlig del af layoutet, nittet-og-plade panel-krom, advarselsstriber som sparsomme accenter. **IKKE** generisk "gamer dark" med lilla gradients. **IKKE** glassmorphism. **IKKE** Inter eller Space Grotesk.

**Palet:**
- Baggrund: dyb gunmetal (`#0E1316` eller lignende)
- Primær tekst: bone white
- Hot accent: burnt ember orange (`#FF6A2B`-ish) — brugt som muzzle flash, sparsomt
- Sekundær: dusty teal
- CTA "JOIN WAITLIST": rust red, reserveret alene til primær CTA

Begrænsningen ER signaturen. Hold hue-tællet lavt.

**Typografi:**
- Display (hero + section headers): distinkt pixel/bitmap-font — VT323, Silkscreen, Press Start 2P eller tilsvarende fra Google Fonts
- Body: crisp teknisk monospace — JetBrains Mono, IBM Plex Mono eller Space Mono
- **Aldrig** Inter / Roboto / Arial

**Motion:**
- Page-load: staggered reveal med subtil typewriter/glitch på hero-headline
- Scanline-drift (sagte, konstant)
- Scroll: hard-cut "terminal boot"-reveal, ikke soft fades
- CTA-button: fysisk feel — hard-pressed state, ember glow på hover, kort shake ved click før submit
- Respektér `prefers-reduced-motion`

**Layout:**
- Synligt blueprint-grid som underliggende layout — gem det IKKE, gør det til del af designet
- Asymmetrisk; lad indhold bryde grid med roterede "stamp"-callouts ("WISHLIST NOW", "DEC 2026")
- Hero-art i øverste tredjedel, negativt rum til headline

## Påkrævede sektioner

1. **Hero** — bitmap-headline med spil-titel, USP-tagline, primær CTA (email + knap "JOIN WAITLIST"), sekundær CTA ("WISHLIST ON STEAM" → `#steam` placeholder). Plads til hero-art: `/assets/hero.png` (16:9).
2. **"The Choice"** — forklar shoot-vs-build-spændingen i 2-3 linjer. To kolonner: SHOOT (våben-upgrades) vs BUILD (towers). ASCII-dividers eller vs-diagram.
3. **"Core Loop"** — nummereret, diagrammatisk breakdown af 15-20 min runnet (wave → scrap → valg → næste wave → boss hver 5.). Stilet som teknisk manual.
4. **"At Launch"** — content-stats som scoreboard-readout: 3 arenaer, 6-8 towers, 6-8 våben, 15-20 fjender, 3 bosses. Store tal, mono-font, terminal-flavor.
5. **Waitlist-form** (gentag fra hero hvis relevant, større version): email + valgfri "preferred platform" toggle (Steam / itch.io). Fake submit med hard-cut success-state + ember scanline-animation.
6. **Footer** — dev-credit "Made solo by Dan Kristoffer Holmstad, 2026", social placeholders (X/Twitter, Bluesky, YouTube devlog), "Windows / Linux / macOS"-build-badges, copyright.

## Tekniske constraints

- **Single-file:** `index.html` med al CSS inline i `<style>` og JS inline i `<script>`. Ingen build step. Ingen frameworks.
- **Responsivt:** 1440px ned til 375px. Mobil: grid bevares, hero kollapser vertikalt, scanlines dæmpes for `prefers-reduced-motion`.
- **A11y:** rigtige form-labels, `focus-visible` rings i ember-accent, semantiske landmarks, tekst-kontrast ≥ 4.5:1.
- **Performance:** nul eksterne JS-libs. Fonte via Google Fonts `<link>`. Inline SVG til ikoner — ingen icon-libraries.
- **Deploy-target:** GitHub Pages eller Cloudflare Pages (samme repo).

## Differentieringspunkt (huskes af besøgende)

Hele siden skal føles som om brugeren har bootet en stykke industrielt udstyr fra spillets univers. Ventelisten bliver håndteret af en scrap-drevet terminal. Ikke et website OM spillet — et website der ER en del af spillets verden.

## Hvad Claude IKKE skal gøre

- Foreslå React / Next / Vite / Tailwind — siden er bevidst single-file vanilla
- Bruge Inter, Roboto, Arial eller Space Grotesk
- Lave lilla-gradient-glassmorphism "gamer dark"
- Tilføje analytics, cookie-bannere eller tredjeparts-trackere uden eksplicit bede først (EU cookie-compliance: hvis analytics tilføjes senere, skal det være bag samtykke, ligeværdig afvis/accept)
- Committe uden eksplicit godkendelse fra Dan

## Workflow

1. Dan åbner denne session i repoet
2. Claude læser `CLAUDE.md` + evt. eksisterende `index.html`
3. Claude leverer fuld arbejdende `index.html` på én gang (store leverancer, ikke små bidder — Dan har ADHD-hyperfokus og arbejder bedst i flow)
4. Dan åbner i browser, rapporterer
5. Iteration

## Midjourney-prompt til hero-art (reference)

Hovedprompt til `/assets/hero.png`:

```
Top-down pixel art key visual for an indie game called ScrapWave Survivors,
a survivor-like meets grid-based tower defense. A lone pilot-engineer stands
at the center of a debris-strewn battlefield, muzzle flash mid-auto-fire,
surrounded by placed turrets on a visible tile grid. Waves of rusted drone
and walker robots charge from multiple directions, tracer rounds arcing
across the frame. Glowing orange scrap pickups scatter across the ground.
Wasteland arena, cracked concrete and metal plating, twilight sky,
distant smoke columns. Limited 12-color palette dominated by deep teal,
burnt orange, bone white, rust red. Chunky 32-pixel sprite scale, crisp
hard pixel edges, no anti-aliasing, Brotato meets Into The Breach meets
Dustforce. Dynamic asymmetrical composition, cinematic but flat 2D top-down,
high contrast lighting, subtle dithered shadows. --ar 16:9 --style raw --v 6
```
