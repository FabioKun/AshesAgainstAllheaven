# Art guide (preservation baseline)
Current art direction: ink-wash xianxia, layered painted phoenix, colored plumage and realm backgrounds. The player remains a bird; accessories must not cover crest or plumage.

The 38 original runtime WebPs are exact decoded copies of the previous data URIs. The manifest in src/ui/phoenix.js maps existing IDs to relative paths and original sizes. Do not reorder appearance indices or rename IDs without reviewing save compatibility.
- assets/phoenix/: b* body, w* wing, t* tail, c* crest, el*/er* eye, a* accessory, k* beak.
- assets/backgrounds/bg.webp: realm background.
- assets/portraits/: gu, wang, fat, xu, vul.
- art-source/: original JPG sheets, never runtime inputs.

Gemini: propose a consistent future visual direction only after approval. Use stable IDs, transparent backgrounds for composited parts, WebP where appropriate, and specify dimensions, intended use and file path. Do not replace any existing asset during cleanup.


## Batch 1 — Bag/resource icons (integrated)
- 17 stable IDs, in existing bag order: `koi, pearl, core, pelt, iron, branch, grass, lotus, marrow, tear, pflame, rcore, hcore, bag, qi, ward, treat`.
- Runtime paths: `assets/items/<id>.webp`. The presentation-only ICO registry and itemIcon helper are in `src/systems/items.js`; the bag view is in `src/ui/views.js`.
- Supplied WebPs are used byte-for-byte, 256 × 256, lossless with alpha; total 878,306 bytes. Source ZIP contains 1024 × 1024 PNG masters, retained outside the runtime repository. No image bytes embedded in code.
- Display: 48 px bag icon, 128 px item detail; preserve count overlay, button labels and item actions. See `tests/item-art-integrity.json` for hashes.

## Batch 2 — Core currencies (approved art direction; not integrated)
Currency art uses separate filenames from player-save keys. Exact current save fields verified below; no renaming or migration.

| Currency | Current state field | Asset ID | Proposed runtime path |
|---|---|---|---|
| Spirit Jade (all grades) | S.j | jade | assets/currencies/jade.webp |
| Nirvana Flames | S.f | flames | assets/currencies/flames.webp |
| Fate Seals | S.seals | seals | assets/currencies/seals.webp |
| Roll Crystals | S.crystals | crystals | assets/currencies/crystals.webp |

Export PNG masters at 1024 × 1024, runtime lossless 256 × 256 WebP with meaningful transparency; consistent ink-wash style. Downscale using a high-quality alpha-aware resampler and validate decoded dimensions, alpha and VP8L. Do not create additional currency counters or modify save keys. Wild Hunt art is a later separate batch.
