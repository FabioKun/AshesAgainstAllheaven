# P7 — Skill artwork

Development branch art/p7-skills from 47fa257. Artwork replaces initials on Arts rows and appears in equipped slots, details, bloodline passives and normal and island move buttons including cooldowns. Both modes share one innate flame. No save, balance or narrative changes. Tests check catalog coverage, artwork hashes, browser decoding and both move lists. Check button wrapping on a small phone.

# Arts interface and Sprint 2 review

Based on 87c0d8f. Arts uses local filters and expandable details. Initials and equipped markers stand in for the pending P7 icons. Full Qi allows graded core absorption only with a valid Imprint target. Wild Hunt sets a 60-second cooldown on entry and retains the completion cooldown. Admin bypass remains. No shared block lockout or changes to passive defaults. Test equipment changes, full Qi and quitting after a super beast kill.

# Sealed Island playtest corrections

Full stone tiles, explicit boss and start markers, return confirmation and a sticky return control. Empty paths cost one move on discovery and yield nothing. Keep claimed tiles and keys. No save schema changes.

# P6 — Sealed Island artwork

Development branch art/p6-island based on d12f91e. Ten sprites replace the map symbols only. Tile IDs, movement, rewards, combat, phoenix-ash-v1 and story stay unchanged. Archive CRC, alpha, dimensions and resized master agreement verified. Reviewed at 36 px on both tile colours. Check the key and fiend on physical phones. Regression tests cover grid state and browser decoding. P7 remains paused.

# P5 — Equipment artwork

- Development branch art/p5-equipment based on Sprint 2 (5a41ea1). No merge to main. Presentation only. Preserve story, GEAR order, grade and rarity rolls, gear stats, inventory IDs and phoenix-ash-v1.
- Validated all 101 archive entries, 50 index mappings, transparency, dimensions, lossless encoding and agreement with resized PNG masters. See ART_BIBLE.md. The original bundle retains the PNG masters.
- Regression checks cover all gear indices, four rarities, hidden discoveries, save reload and browser forge/equip flow. Check label fit on a narrow physical device before release.
- Gemini works offline. Recommend P6 Sealed Island next, with existing tile meanings and no new mechanics. Keep P7 on hold until skill art direction is approved.

# Sprint 2 — Arts development preview

- Based on 710b7e4. Development only. Keep main, narrative and artwork intact. The notes below this section are historical.
- src/systems/skills.js owns migration, unlocks and encounter rules. Existing TECH IDs and phoenix-ash-v1 remain. S.tech holds equipped IDs only, with 3/4/5 slots at realms 0/22/28. Free unequip, no refunds. Rebirth keeps ownership, ranks, evolution and passives. Old saves backfill equipped and recorded realm arts once, without replaying perks. Unrecorded former purchases cannot be inferred.
- S.skillsVersion is set during initialization outside fresh(). S.learned, imprint, skillXp, skillEvo, passives and optional evolveNext are additive. Export before testing. Older builds can read the original loadout but do not enforce the new economy.
- 14 instincts use original milestones and minimum bloodline tiers 0/1/2/3/4 starting at realms 0/13/22/29/32. The thirteenth level still needs its special route. Arts 25–27 and 30–31 require a qualifying victory at or above their realm. Advanced Imprints can accumulate early and unlock once the realm milestone is recorded.
- Wild Hunt only, once per finished round. Each matching regular/super kill grants 4/20. Successful Bag absorption grants 10/25 to the first unfinished matching art. Targeted feeds cost one core/marrow/pflame for 3/15/30. Six base arts retain their Jade prices.
- Normal and Island victories commit cooldown-weighted XP, with 5 casts per skill or 2 for heal/block. Normal enemies must be within 3 realms below the player or stronger. Island quality weights are 0.5/1/1.5. Recover waits 3 turns. Stun immunity lasts 3 turns. Weakness never stacks. Dragon rage applies once.
- Rank thresholds 0/30/90/210/450. Damage and healing rise 5% per rank, then 10% multiplicatively on selected evolution. No control scaling or extra riders. Pure blocks earn ranks but cannot consume an evolution. Two optional passives, separate from innate True Phoenix Flame.
- Claude can review migration, combat and tests. Gemini has no repository access. Send this section manually. P5 equipment remains next, with skill icons on hold. These balance settings still need playtesting.

# Handoff — Batch 1 item artwork candidate

Owner approved P0 and P1 cleanup; feature development and merging to main require separate approval.
P0 parent: f53d0170aa8c3163480a9f7c99f4f042a8b54f77; original main: f230717a3cddee0fc481a8c03c2991ffed1a8c94.

- P0: extracted 38 lossless WebPs, preserved original editors and added save protection. P0 browser CI passed.
- P1: one action registry (79 keys), one view registry (16 keys), one minigame registry (4 keys). Removed superseded implementations and consolidated bonus, gathering, breakthrough, render and tribulation logic. Named helpers preserve behavior and ordering. Code split into core, systems, story and UI; four style blocks moved to CSS in order.
- No artwork, gameplay values, save schema, storage keys or existing story text changed. The save codec is byte-identical to P0.
- Local tests: 17 passed including original baseline, P0 comparison at five realms, all screen renders, catalogs, story choices, actions and saved state; checks of protected narrative hashes, all WebPs, editor hashes and CSS order.
- P1 GitHub Actions passed all 17 tests and real-browser checks (run 53067795954). Android/tablet playthrough and actual historical save import remain manual gates (owner reported no existing normal saves).
- Branch review only. Do not merge main. No new gameplay until approved. Admin release restriction remains. Old island schema is preserved; export before switching browser origins.
- AI next steps: Claude can review a single system using its named file; Gemini can continue existing missing artwork tasks. Asset paths/IDs unchanged, manifest now in ui/phoenix.js.


## Batch 1 — approved visual integration
- Base: P1 commit 09b5e7eb52f1112b1ce0d8998fc402061b81ee9f. Separate draft review branch `art/batch1-items`.
- Added 17 Gemini-supplied lossless WebPs under assets/items, byte-identical to the supplied ZIP. Kept all masters in the original ZIP; no runtime build step or new dependency. Original 38 assets unchanged.
- ICO retains all 17 keys in the same order, but values now point to item artwork. Bag and item detail render the same images; quantities, item actions, save schema, and story unchanged.
- 19 local tests passed, including original/P0 parity (normalizing only approved bag images), exact asset hashes, all 17 icon views, inventory quantities and save reload. Browser CI also checks image decoding and item popups; result tracked on the draft PR. Local real Chromium unavailable.
- Gemini: Batch 2 currency state fields and proposed art IDs/paths are in ART_BIBLE.md. Next integration needs separate owner approval. Do not merge main.


## Batch 2/3 — currency and hunt artwork candidate
- Based on `art/batch1-items` f4545cdfd1475a7c0b09a9c4241717752f8a38f4 (also current preview/development when started), NOT P0. Main and existing draft branches remain unchanged.
- 4 semantic currency images at approved paths; display-only on HUD and Fate cards. 10 hunt sprites via HUNT_ART, with emoji fallback; existing GAME/BIG catalogs unchanged. 4 Heavenly Beasts staged only, no gameplay/lore. All 18 PNG masters retained in original ZIP.
- Verified all 36 files decode with expected dimensions and alpha; WebP files lossless. Exact runtime hashes tracked. Save schema and owner story unchanged.
- Manual playtest reported normal-mode progress loss after Chrome closure, enemies appearing to survive at 0 HP, unclear skill sources, unwanted Cultivate story reminder and missing equipment/island art. These are NOT fixed by this artwork patch. First-person story adaptation requires separate approval. Defer pet assignment until current bugs fixed; Gemini has no GitHub access and needs offline handoff.


## Sprint 1 — Stability (owner approved)
- Base art/batch2-3-currencies-beasts 9d4b4171d5534e9ecb7587efbe52c4d14d7fcb6e; retain all artwork. Main untouched. Author narrative files unchanged.
- Immediate synchronous action checkpoints, gathering completion checkpoints, visibilitychange/freeze/pagehide flush, 5-second periodic safety net, last successful save indicator. Valid primary wins; validated shadow `phoenix-ash-v1-bak` can restore absent/invalid primary; retain corrupt bytes under `-before-recovery` before overwriting. Primary quota failure blocks success; shadow failure raises warning and retries. Invalid unrecoverable save opens Nirvana recovery rather than silently starting a new phoenix. Existing save format/admin backup/import/reset remain intact. Browser storage is local only; device/browser storage deletion cannot be recovered locally.
- Combat: fractional positive health now reads <1 rather than 0. Existing <=0 lethal checks retained, guard against duplicate completion. No damage, drop, or XP changes; test fractional HP and exactly-once reward callback.
- Remove Cultivate chapter card and chapter-specific Cultivate badge plus breakthrough chapter prompt; Story tab remains accessible with unread badge, bloodline notices retained. No manuscript changes.
- 27 local regression tests passed, including original/P0 parity except approved artwork and notification display. Browser CI now includes persistent-profile normal-mode restart with no manual save and recovery. Actual Android force-close reproduction remains a manual gate; root cause of original save loss was not established. Do not resume P4 pets until stability confirmed on device. Gemini cannot access repo: send offline handoff.

## Sprint 1 follow-up — Combat navigation
- Owner confirmed normal-mode save persists after closing/reopening Android Chrome and the Cultivate story reminder is gone. Enemy death was not manually verified; automated lethal-hit checks pass. Owner reported "Hunt a beast" on Stats and approved relocating it.
- Move the existing Combat card (turn-based Wild Spirit Beast hunt and realm-22+ Roc challenge) to Activities, after the minigame card. Keep Stats informational; update the combat feat hint. The separate Hunting minigame, unlocks, combat actions, rewards, save schema and story are unchanged.
- 28 local regression tests passed (including full original/P0 parity with the exact approved UI relocation). Browser test now checks the new location and opens/flees the actual hunt. Local Chromium executable unavailable; GitHub browser CI is the deployment gate.
- Owner approved planning, not implementation, of the Three-Pillar Skill System. Resume deferred Gemini art assignments when navigation fix is verified: pets (parrot, mastiff, crane, fox, dragon, tortoise, hatch) and manuscript-verified cinematic chapters. Send Gemini an offline update; no repository access.

## P4 — Spirit pet art
- Owner confirmed Sprint 1 development preview is fine. Base fix/hunt-navigation 22cf69bf175a324c7c9bac39420a17fa0870cca3. Seven original supplied WebPs and seven PNG masters validated; runtime WebPs only committed, exact bytes retained.
- Relics owned pet cards and pet discovery popup now display art. Unknown pets remain mysterious. PET keys, names, equip/feed/evolve actions, bonuses and save fields unchanged. No story edits. Browser/legacy regression gate before preview update.
- Three-pillar mechanics remain design proposals, not implemented. Gemini has no repo access: send verified rates and hooks offline. Owner still needs to approve Jade-purchase alternative, passive effects/cap and evolution riders plus exact cinematic prompts. Skill art paused.

## P4 — Cinematic story art / Sprint 2 approval
- Owner approved supplied five cinematic chapter images and accepted revised skill design recommendations. Base art/batch4-pets b8493d9ea8be93f23facecb1b81d43320eff62b0. All five WebPs + five PNG masters decoded, opaque 1536 × 864; runtime WebPs only and exact bytes. STORY_ART is presentation-only; Story cards and tale scenes (including separate Marsh/Forest route art) use existing branch nodes, no story content or save changes. Keep main unchanged; test before preview update.
- Three-pillar mechanics approved in principle with six corrections: mastery committed only on victory, preserve advanced realm gates, permanent learned vs equipped ownership, precise passive arithmetic, retain existing combat crit/poison/lifesteal, do not re-equip deliberately cleared passive slots. Dual Jade/imprint acquisition for Base 6, direct core/marrow/pflame feeding, 2 passives, rank thresholds [0,30,90,210,450], 1.20 rank × 1.10 evolution power cap, evolution from qualifying tribulation/island dragon, Nirvana retention. Additional evolution riders deferred. No skill code changed here. Finalize architecture and Claude review before separate gameplay branch. Gemini already received verified balancing data; next art assignment equipment P5 (skill icons remain paused until catalogue finalized).

## Follow-up — Story list
- Owner requested cinematic art only inside chapters, not the Story chapter list. Removed chapter previews and their unused styling/helper; all five assets and route-correct scene illustrations remain. Story text, rewards, gates and saves unchanged. No skill-system changes.
