# CONTEXT.md — RogueReporter2 ("The Scoop") — uppföljaren, helt annat spel

**"Rogue Reporter 2 / THE SCOOP"** — deckbuilding-roguelike (Slay-the-Spire-stil)
om undersökande journalistik. **Inte samma genre som RogueReporter** (som är ett
konspirationspussel): här är striden "intervjuer" i turordning, med kortlek, karta
och relics. Byggd med Phaser 3 + Vite + **JavaScript**. Live:
https://the-scoop-game.web.app — UI-språk: **svenska** (helt översatt dec 2026: kort,
reliker, förbrukningsvaror, händelser, statusar och alla scentexter).

## Teknik (verifierat)

- Phaser 3.80 + Vite 7 (JS). Zero bild-/ljudfiler — allt är Phaser-primitiver +
  emoji + Google Fonts. Boot väntar på `document.fonts.ready`.
- `vite.config.js`: `outDir: 'docs'`, `emptyOutDir: true`. **`docs/` = byggoutput,
  handredigera aldrig.** Firebase publicerar från `docs/` (SPA-rewrite).
- `firebase.json` site = `the-scoop-game`; `.firebaserc` projekt =
  `roguereporter-game` (delat Firebase-projekt med originalet — bara siten skiljer;
  deploy av det ena rör inte det andra).
- Dubbelplattform: desktop 960×600 / mobil 540×960. Väljs automatiskt vid första
  besöket i `main.js` (pekskärm i stående läge eller smal skärm = mobil), sparas som
  `scoop-platform`. Byte i menyn (och i `PlatformScene`, som inte längre startas
  automatiskt) sparar och **laddar om sidan** — layouten byggs bara vid start.
- Felgräns: `main.js` lyssnar på `error`/`unhandledrejection` och visar `#crash`
  i `index.html` (knapp som laddar om; Fortsätt i menyn tar spelaren tillbaka till kartan).
- Tangentbord: `src/engine/KeyboardNav.js` ger Tab/Shift+Tab-fokus och Enter/mellanslag
  på alla klickbara objekt i den översta scenen (skickar pointerdown/pointerup).
  I intervjuer dessutom 1–9 = spela kort, E = avsluta tur, ←/→ = byt mål.
- Skärmskakning stängs av vid `prefers-reduced-motion`.
- Mobil hand: korten krymps (min 84 px) så att upp till sex ryms utan överlapp.

## Struktur

| Sökväg | Roll |
|---|---|
| `src/main.js` | Phaser-config + 13 scener; `window.__GAME__` för debug |
| `src/constants.js` | Design-tokens + BALANCE (startvärden, statusmultiplikatorer) |
| `src/scenes/InterviewScene.js` (1166 r) | Kärnan — tur-baserad kortstrid ("intervju") |
| `src/scenes/MapScene.js` | Procerudell StS-karta (7×15, vandrande stigar) |
| `src/scenes/` övriga | Menu, Platform, CardReward, Rest (Newsroom), Shop (The Fixer), Event, Treasure, BossReward, Victory, GameOver, Boot |
| `src/engine/RunState.js` | Runs state, save/load `the-scoop-save` |
| `src/engine/CombatState.js` | En-fights state-maskin, win/lose, act-skalning |
| `src/engine/CardEffects.js` | Effektupplösning (pressure→Guarded→Sympathy→Composure) |
| `src/engine/DeckManager.js`, `IntentAI.js`, `MapGenerator.js`, `RelicManager.js`, `StatusManager.js` | Deck, fiend-AI, karta, relics-hooks, statusar |
| `public/data/` | 7 JSON (kopieras till `docs/data/`) |
| `src/scenes/BossRewardScene.js` | Bossbelöning efter akt 1 och 2. (TDZ-buggen med `const M` rättad dec 2026.) |
| `src/engine/KeyboardNav.js` | Generell tangentbordsnavigering för alla scener |

## Mekanik (journalistik = kortstrid)

- **Motståndare = Subject** (HP = Composure). Spelarens HP = Credibility (80/80),
  block = **Rapport (återställs varje tur!)** , energi = Focus (3/tur), guld =
  Press Passes (start 99).
- **Kort** (`cards-veteran.json`, 40): typer `pressure` (attack), `rapport` (block),
  `angle` (power, exhaust), `spin`/`lawsuit` (clutter = ospelbara). Keywords:
  exhaust/ethereal/retain/innate/x-cost. Kortnivå upgraderas via JSON `upgrade`.
- **Intent-AI** (`IntentAI.js`): rotation/weighted-beteenden, boss/elite-fasgrindar
  på composure-trösklar, `specialMoves` på fasta turer, anti-upprepning.
- **Karta:** 3 akter (Lokalpressen/Regionalnytt/Riksmedia), 7×15 rutor, knotyper
  INTERVIEW/ELITE/BOSS/REST/SHOP/TREASURE/UNKNOWN (event).
- **Relics** (`relics.json`, 17) med hook-engine (`onTurnStart`, `onPressureCardPlayed`…);
  **konsumtabl** (`consumables.json`, 8); **event** (`events.json`, 8 moralval);
  statusar: flustered (+50% pressure), rattled, cornered, contradicted, guarded, pr-spin m.fl.
- Progressionsmeta: korthantering (cap 40), uppgraderingar (REFINE), relics,
  Press Passes € shop, full heal mellan akter.

## Ordlista (svenska i spelet)

Pressure = Tryck, Rapport = Förtroende, Focus = Fokus, Credibility = Trovärdighet,
Composure = Fattning, Press Passes = Presskort, Exhaust = förbrukas. Korttyper och
nyckelord översätts i `src/sv.js`; statusnamn och -beskrivningar i
`StatusManager.STATUS_DEFS` (`statusName(id)`). Interna id:n är oförändrade på engelska.

## Regler och gotchas

- **Rapport reser sig inte mellan turer** (medveten design, står i HUR MAN SPELAR).
- `MapGenerator` läser COLS/ROWS från SIZES vid varje `generate()`.
- Räknetips: map rader 0–14 + bossrad 15; HUD visar "Floor X/15".
- save-keys: `the-scoop-save` (run) + `scoop-platform`; rensa inte bara den ena.
- Inga tester/linter. CI = publiceringsflödet i GitHub Actions.

## Köra / deploya

- `npm install && npm run dev`; `npm run build` → docs/ (committas).
- Push till main publicerar automatiskt: `.github/workflows/firebase.yml` bygger och kör
  `firebase deploy` via Workload Identity Federation (tjänstekonto
  `github-deploy@roguereporter-game`, poolen `github` delas med originalet).
- .fabrik-rad: `(test -d node_modules || npm install) && npm run build && git add -A && git commit -m 'uppdatering' && git push origin main && firebase deploy`.

## Notis

- **RogueReporter (originalet) är ett annat spel** — konspirationspussel med
  swipe-åtgärder. Blanda inte ihop; båda ligger i `projekt/`.