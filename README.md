# Ashes Against Allheaven

A free, mobile-first idle xianxia RPG starring a phoenix. Open `index.html` in a browser with the repository's files intact; no build or runtime package installation is required. For testing on a phone, serve the repository root over HTTP/HTTPS (e.g. `python -m http.server 8000`).

## Layout (P0 foundation)
- `index.html`: entry page; loads classic scripts in order.
- `src/core/save.js`: save validation, normalization, storage and compatibility codec.
- `src/main.js`: existing game logic and layered overrides; deliberately not consolidated yet.
- `src/{systems,story,ui}/`: reserved for the approved future split.
- `styles/game.css`: extracted original base CSS plus save status; injected legacy styles remain in main.js until P1.
- `assets/{phoenix,portraits,backgrounds}/`: 38 losslessly extracted WebP files.
- `art-source/`: original AI-generated JPG sheets; not runtime dependencies.
- `tools/`: chapter and side quest editors. Root editor copies are retained byte-for-byte for existing URLs/file-based storage.
- `tests/`: save, story, asset, baseline and browser checks.
- `docs/`: architecture, design, artwork and handoff.

## AI workflow
Read this file first, then [AGENTS.md](AGENTS.md), the role file, and [docs/HANDOFF.md](docs/HANDOFF.md). Work only on assigned branches. Before gameplay changes, consolidate the layered overrides in a separately approved P1. **Do not modify the owner's story text or change save IDs.** Do not print image bytes or full files when targeted excerpts suffice.

The script was built in layers: `bird`, `draw`, `fight`, `play`, `render`, `V.*`, `A.*` are reassigned later and some wrappers call earlier functions. Inspect all assignments. `S` is the player state, `A` actions (`data-a="name:arg"`), `V` screens.

## Storage
Game and editor keys remain `phoenix-ash-v1`, `phoenix-ash-v1-before-admin`, `phoenix-canvas-3`, `phoenix-sidequests`. Export/import uses the same legacy Base64/URI-encoded JSON format. Additional recovery snapshots append `-pre-migration`, `-before-import`, `-before-reset`, or `-before-restore` to the game key; they hold the exact previous raw primary entry. They are local to the same browser origin, not cloud backups. Export your save before changing origin or replacing local files. Invalid state blocks autosave rather than overwriting the old primary entry. Import a valid export or use the explicitly confirmed reset to recover. Storage access and quota failures are reported.

## Verification
```sh
node --check src/core/save.js
node --check src/main.js
node --test tests/*.test.cjs
```
Node is only needed for development tests. The browser smoke script requires Playwright/Chromium; CI installs them without a game build. Read [docs/TESTING.md](docs/TESTING.md) for the manual release gate.

## Owner rules
- Preserve the owner's existing story (especially Chapters 1–4) exactly; proposals only unless explicitly approved.
- No real-money purchases.
- The phoenix remains a bird. Accessories must never hide its crest or plumage.
- Before a public release, remove or hide Admin mode (bottom of Nirvana).
