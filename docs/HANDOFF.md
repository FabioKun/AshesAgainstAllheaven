# Handoff — P0 foundation
Owner approved P0 and repository organization, not layered gameplay consolidation or new features.
Baseline: f230717a3cddee0fc481a8c03c2991ffed1a8c94 (main before work).

- Extracted existing game script to src/main.js, base CSS, and 38 exact original WebPs.
- Added save codec/validation, nested defaults, legacy feat migration, backup before migration/import/reset/restore, storage error status, offline checkpoint; no intended balance changes.
- Original JPGs move to art-source. Editors have canonical tools paths and unchanged root compatibility copies.
- Added shared AI instructions, role files, docs, automated checks.
- The current milestone is review: main must remain untouched until the owner approves merging. P1 override consolidation and further module split require explicit approval.
- Local tests cover synthetic legacy saves, corrupt storage, failed backups/imports, Admin restore, offline persistence, story hashes, asset hashes and a mocked game boot/screen traversal. Local browser binary unavailable; real browser CI and Android playthrough are required. No historical player save supplied; ask for an exported save (never paste private saves into public GitHub).
- Admin release restriction remains. Old island schema is preserved, not converted. Runtime storage still depends on browser origin; export before switching origins.
