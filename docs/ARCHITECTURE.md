# Architecture — approved P1 cleanup

P0 reference: f53d0170aa8c3163480a9f7c99f4f042a8b54f77.
Original reference: f230717a3cddee0fc481a8c03c2991ffed1a8c94.

## Runtime
`index.html` loads ordered classic scripts (no bundler, modules, fetch or package installation). Load the save codec and shared state/catalogs first; load systems, story, and UI implementations next; register actions and start the game last. All asset paths remain relative to the entry page.

- `core/save.js`: unchanged storage codec and validation.
- `core/state.js`: player state, save lifecycle and development admin/save actions.
- `core/catalogs.js`: stable shared realm/item/pet IDs.
- `core/actions.js`: one authoritative registry of action keys; implementation lives in its respective system.
- `systems/cultivation.js`: realm, bloodline, stats bonuses, breakthrough, tribulation, fate.
- `systems/combat.js`: turn-based battles, combat stats, technique unlock data.
- `systems/activities.js`: passive gathering, minigames, exploration and island.
- `systems/items.js`: items, pets, equipment, achievements.
- `systems/social.js`: NPCs, sects, affinity, requests and relationships.
- `story/content.js`: original story data (including prior inactive drafts); `story/engine.js`: scenes, chapter progression and ending.
- `ui/phoenix.js`: art manifest, phoenix drawing, portraits and backgrounds.
- `ui/interface.js`: modal, screen updates, HUD and notification dots. `ui/views.js`: named views and one screen registry.
- `main.js`: event dispatch, timers, bootstrap.

## Consolidation
Dead superseded implementations removed; behavior-adding wrappers replaced by named helpers or combined into one implementation. Bonus arithmetic, gathering side effects, breakthrough reward order, render order and tribulation durations retain P0 order. No runtime A/V/MINI replacement or injected stylesheet blocks remain. Some catalog construction still uses ordered appends/mutations intentionally to preserve IDs and unlock order; these are data initialization, not late gameplay overrides. Legacy dormant actions/data remain intact where removing them could change compatibility.

SaveStore and keys are unchanged. The original state schema (including unknown fields and historical island data) is preserved. No new framework, balance changes or UI redesign.

## Review
Do not merge main without owner approval. Complete browser CI and an Android playthrough before release; new gameplay is out of scope.
