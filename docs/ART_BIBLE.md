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

## Batch 2 — Core currencies (integrated in candidate)
Currency art uses separate filenames from player-save keys. Exact current save fields verified below; no renaming or migration.

| Currency | Current state field | Asset ID | Runtime path |
|---|---|---|---|
| Spirit Jade (all grades) | S.j | jade | assets/currencies/jade.webp |
| Nirvana Flames | S.f | flames | assets/currencies/flames.webp |
| Fate Seals | S.seals | seals | assets/currencies/seals.webp |
| Roll Crystals | S.crystals | crystals | assets/currencies/crystals.webp |

Export PNG masters at 1024 × 1024, runtime lossless 256 × 256 WebP with meaningful transparency; consistent ink-wash style. Downscale using a high-quality alpha-aware resampler and validate decoded dimensions, alpha and VP8L. Do not create additional currency counters or modify save keys. The delivered descriptive filenames are mapped to the approved currency paths above; bytes unchanged. The HUD uses jade/flames and Fate cards use seals/crystals; text and amounts remain readable.


## Batch 3 — Wild Hunt beasts (integrated in candidate)
- `assets/beasts/{bird,duck,hare,boar,deer,snake,wolf,storm_dragon,nine_stripe_tiger,heaven_peacock}.webp`.
- `GAME` and `BIG` are ordered arrays in `src/systems/activities.js`, not persisted named IDs. HUNT_ART maps original emoji keys to paths without touching array order, movement, hitboxes, HP, spawn rates or loot. Canvas draws sprites at the original size, with emoji fallback until loaded or if unavailable.
- Four extra heavenly beast art-only files: `azure_dragon`, `white_tiger`, `vermilion_bird`, `black_tortoise` in assets/beasts. Not wired to gameplay or lore.
- All 18 runtime files are supplied byte-for-byte, 256 × 256 lossless RGBA WebP with alpha range 0–255. All 18 PNG masters are 1024 × 1024 RGBA, retained in the original ZIP outside runtime. See tests/currency-beast-art-integrity.json.
- Pet batch deferred until current reported save and combat issues are fixed; no new mechanics approved.

## Batch 4 — Spirit pets
- Runtime icons: `assets/pets/{parrot,mastiff,crane,fox,dragon,tortoise,hatch}.webp`; exact existing PET keys and order retained. `PET_ART` and `petIcon` in src/systems/items.js handle display only.
- Seven supplied lossless 256 × 256 RGBA WebPs, 329,630 bytes total; all seven 1024 × 1024 RGBA PNG masters remain in the original ZIP outside runtime. Alpha extrema 0–255; exact bytes retained. See tests/pet-art-integrity.json.
- Owned pet cards show 72 px artwork; pet discovery popup shows 112 px. Undiscovered spirits retain anonymous placeholders. No pet or save changes; no new dependencies.

## Batch 4 — Cinematic chapter illustrations
- Five supplied opaque 1536 × 864 (16:9) WebP files, exact bytes, 1,627,588 bytes total. Matching PNG masters remain in original ZIP outside runtime. No cropping, new text, embedded images or save data.
- Presentation keys in src/ui/phoenix.js STORY_ART: `ch01_breakfast`, `ch02_chase`, `ch03_fall`, `ch04_marsh`, `ch04_forest`, corresponding to assets/story/<key>.webp. Story cards contain only chapter titles, availability and actions; no illustration previews (owner requested). Story modal displays the matching first-person illustration; Chapter 4 entry uses the original backdrop until the player chooses a route. Existing tale node identity selects branch art, including completion; no saved route field. Later chapters retain existing backdrops.
- Manuscript unchanged. Exact hashes and sizes in tests/story-art-integrity.json.

## P5 — Equipment
- 50 distinct lossless WebPs with alpha, 256 × 256, 2,671,008 bytes total. Supplied files are unchanged. The 1024 × 1024 RGBA masters and MANIFEST.txt remain in ashes_p5_equipment.zip.
- The zero-based GEAR index determines assets/equipment/gear_00.webp through gear_49.webp. Indices 00–47 cover eight six-piece sets. 48 is Sky-Splitting First Feather and 49 is Allheaven’s Fallen Eye. Keep catalog order stable.
- Use equipmentIcon in src/systems/items.js for stored and equipped pieces, details, forge results and discovered Compendium entries. Grade borders and rarity labels stay separate. Undiscovered entries retain ???. File hashes, names and sizes are in tests/equipment-art-integrity.json.

## P6 — Sealed Island
Ten original 256 × 256 transparent lossless WebPs under assets/island/tiles/, tile_00.webp through tile_09.webp. In tile ID order they depict a stone path, chest, fiend, cage, crystals, rock, dragon, key, hot spring and scroll. PNG masters remain in ashes_p6_sealed_island_tiles.zip. Use 36 px sprites with light and dark CSS edging on grey and ochre. Keep claimed spaces clear and the phoenix above its current tile. Hashes live in tests/island-art-integrity.json.
Playtest update — the open path slab now fills each cell. Objects scale with the board. The dragon has a red BOSS marker.

## P7 — Skill icons
- 37 original 256 × 256 lossless WebPs with alpha in assets/skills/ (3,513,822 bytes). Names follow 31 TECH keys and 5 PASSIVE IDs. true_phoenix_flame.webp covers both breath and flame. No new gameplay IDs.
- The 1024 × 1024 RGBA masters remain in ashes_p7_skills.zip. Verified archive CRC, dimensions, alpha, resized pixel agreement and 40 px light/dark previews. art26 has ink touching the corners, masked by CSS for display only.
- Arts uses 40 px images and combat buttons use 32 px. Keep text labels. See tests/skill-art-integrity.json for exact hashes.
