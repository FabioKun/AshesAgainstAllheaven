# Ashes Against Allheaven

A free, mobile-first idle xianxia RPG starring a phoenix. Open `index.html` in a browser with the repository's files intact; no build or runtime package installation is required. For testing on a phone, serve the repository root over HTTP/HTTPS (e.g. `python -m http.server 8000`).

## Layout (P1 cleanup)
- `index.html`: entry page; loads classic scripts in explicit order.
- `src/core/`: player state, saving, shared catalogs and action registry.
- `src/systems/`: cultivation, combat, skills, activities, items and social systems.
- `src/story/content.js`: original chapter text and choices; `engine.js` runs them.
- `src/ui/`: screen views, interface and phoenix/portrait artwork renderer.
- `src/main.js`: starts the game and runs its clock.
- `styles/game.css`: original CSS, including the four former runtime style blocks.
- `assets/{phoenix,portraits,backgrounds}/`: 38 unchanged WebP files.
- `assets/items/`: 17 approved transparent bag/resource icons.
- `assets/currencies/`: 4 display-only currency icons.
- `assets/beasts/`: 10 Wild Hunt sprites and 4 staged Heavenly Beast images.
- `assets/equipment/`: 50 transparent equipment icons indexed by GEAR.
- `assets/skills/`: 37 technique, passive and innate icons.
- `assets/island/tiles/`: ten Sealed Island map sprites keyed by tile ID.
- `assets/pets/`: 7 approved transparent spirit pet icons.
- `assets/story/`: 5 approved cinematic illustrations for Chapters 1–4.
- `art-source/`: original AI-generated JPG sheets; not runtime dependencies.
- `tools/`: chapter and side quest editors; unchanged root copies preserve old URLs.
- `tests/`: save, story, asset, baseline, P0 parity and browser checks.
- `docs/`: architecture, design, artwork and handoff.

## AI workflow
Read this file first, then [AGENTS.md](AGENTS.md), the role file, and [docs/HANDOFF.md](docs/HANDOFF.md). Work only on assigned branches. P0 and P1 cleanup were approved; new features and merging to main still need the owner's explicit approval. **Do not modify the owner's story text or change save IDs.** Do not print image bytes or full files when targeted excerpts suffice.

`S` is player state, `A` is the action registry (`data-a="name:arg"`), `V` is the screen registry. Each action and view is registered once. Edit its named implementation; do not add a late override. Keep the existing classic-script loading order and avoid new runtime dependencies.

## Sprint 2 skills
The Arts screen separates learned techniques from equipped slots. Buy the six starting techniques once or earn them through Imprint. Finish Wild Hunt rounds, absorb graded cores in the Bag or feed materials to a specific art. Win fights to gain mastery. Select a Rank 5 technique before winning a breakthrough tribulation or defeating the Island Dragon. See [the handoff](docs/HANDOFF.md) for the tuning rules.

## Storage
Game and editor keys remain `phoenix-ash-v1`, `phoenix-ash-v1-before-admin`, `phoenix-canvas-3`, `phoenix-sidequests`. Export/import uses the same legacy Base64/URI-encoded JSON format. Every successful primary checkpoint is mirrored to `phoenix-ash-v1-bak`; a validated shadow can recover a missing or invalid primary (corrupt bytes are retained under `-before-recovery`). A valid primary always takes priority. Important actions save immediately, hidden/frozen tabs flush pending changes, and the HUD shows the last successful save. Additional recovery snapshots append `-pre-migration`, `-before-import`, `-before-reset`, or `-before-restore` to the game key; they hold the exact previous raw primary entry. They are local to the same browser origin, not cloud backups. Export your save before changing origin or replacing local files. Invalid state blocks autosave rather than overwriting the old primary entry. Import a valid export or use the explicitly confirmed reset to recover. Storage access and quota failures are reported.

## Verification
```sh
find src -name "*.js" -exec node --check {} \;
node --test tests/*.test.cjs
```
Node is only needed for development tests. The CI workflow also compares the game to the original and the P0 versions. The browser smoke script requires Playwright/Chromium; CI installs them without a game build. Read [docs/TESTING.md](docs/TESTING.md) for the manual release gate.

## Owner rules
- Preserve the owner's existing story (especially Chapters 1–4) exactly; proposals only unless explicitly approved.
- No real-money purchases.
- The phoenix remains a bird. Accessories must never hide its crest or plumage.
- Before a public release, remove or hide Admin mode (bottom of Nirvana).
