# Regression checks
Run `node --test tests/*.test.cjs` locally. The full comparison checks need `BASELINE_HTML` (original index.html) and `P0_MAIN` (P0 src/main.js); GitHub Actions fetches both from fixed commits. In P1 the VM loads the same ordered script list as index.html and compares P0 behavior and state at five realms, all views, action IDs, story choices and CSS. Tests use synthetic saves and a VM with inert DOM; they are not a replacement for live browser testing. Baseline integrity digests use commit f230717.

Manual before merge: export a real save from the current origin if one exists (owner reports none); otherwise create, export and re-import a normal test save; test the candidate in a separate browser profile or origin; import it and verify story, realm, Qi, jade, fatigue/age, gear, achievement tiers, pets, quests, island, appearance, cooldowns and Nirvana. Reload/export/reimport. Test invalid import, Admin restore, offline return, a tribulation, a fight and golden-finger unlock, then open both tools. Test Android pointer controls at phone size and desktop. Confirm no clips, missing image requests or console errors. Verify file:// and hosted subpath. No real-person save is committed. A failed gate means do not merge. Rollback by returning to the baseline/main version and restoring your exported pre-change save if necessary.

If storage is unavailable or corrupt, the candidate prevents automatic overwrite and shows a warning. A recovery snapshot remains in localStorage for the same origin. On quota failure, free browser space only after exporting or use a separate origin/profile. Keep Admin mode development-only.


## Sprint 1 Android release gate
- Normal mode, same exact HTTPS origin: hatch, finish Chapter 1, break through, wait for Saved indicator, switch apps, close Chrome fully, reopen. Verify name, realm, story, inventory and no admin mode; repeat after reward-producing actions. Export a save before changing origin or clearing site data.
- Verify fractional positive foe HP reads <1 rather than 0, victory/rewards trigger once at lethal damage. Check Island and Wild Hunt as well.
- Verify Story badge and chapter access remain; no chapter card or breakthrough chapter prompt in Cultivate. Bloodline notices still work.
- Browser CI persistent-profile restart is not a physical Android process-kill test. Report any recovery warning and exact URL without clearing site data.
- Stats should contain statistics only. Activities > Combat should contain Hunt a beast (turn-based fight) and, from realm index 22, Challenge the Roc. The separate Hunting minigame remains in the Play card with existing chapter/cooldown gating.
