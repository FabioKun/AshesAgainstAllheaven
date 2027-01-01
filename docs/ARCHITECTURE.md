# Architecture — approved P0 foundation
Baseline: f230717a3cddee0fc481a8c03c2991ffed1a8c94.

Entry path: index.html -> styles/game.css -> src/core/save.js -> src/main.js (classic ordered scripts, no modules/fetch/build). All DOM and runtime art references are relative to the entry page, safe for a hosted repository subpath; direct-file browser verification is a gate. Original source sheets are never loaded by the runtime. SVG image definitions retain IDs, dimensions, slots, tint filters and stacking.

Save logic: main.js owns S and catalog definitions; SaveStore handles normalization, codec and persistence. Bootstrap waits for catalogs to initialize before reading. Defaults are added without reordering indexed catalogs or deleting unknown fields. Validated imports/backups are persisted before swapping in-memory state. Existing legacy feat tiers migrate centrally. Old S.isle and current S.isl remain separate until historical saves establish a mapping.

## Remaining P1 (not approved)
Map replacements vs wrappers; merge independently with parity tests. Main contains bonus/render/advance/tribulation/cycle/bird/draw and action/view replacements, and four injected CSS blocks. Move gameplay systems to src/systems, story data/engine to src/story and views/actions/phoenix to src/ui after consolidation. Keep A, V, S interfaces and initialization order until tested. No new gameplay or balance changes. Separate docs for design, art and testing.
