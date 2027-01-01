# Handoff — P1 cleanup candidate

Owner approved P0 and P1 cleanup; feature development and merging to main require separate approval.
P0 parent: f53d0170aa8c3163480a9f7c99f4f042a8b54f77; original main: f230717a3cddee0fc481a8c03c2991ffed1a8c94.

- P0: extracted 38 lossless WebPs, preserved original editors and added save protection. P0 browser CI passed.
- P1: one action registry (79 keys), one view registry (16 keys), one minigame registry (4 keys). Removed superseded implementations and consolidated bonus, gathering, breakthrough, render and tribulation logic. Named helpers preserve behavior and ordering. Code split into core, systems, story and UI; four style blocks moved to CSS in order.
- No artwork, gameplay values, save schema, storage keys or existing story text changed. The save codec is byte-identical to P0.
- Local tests: 17 passed including original baseline, P0 comparison at five realms, all screen renders, catalogs, story choices, actions and saved state; checks of protected narrative hashes, all WebPs, editor hashes and CSS order.
- Local real-browser check could not run because Chromium executable is unavailable; GitHub workflow runs real-browser smoke. Android/tablet playthrough and actual historical save import remain manual gates (owner reported no existing normal saves).
- Branch review only. Do not merge main. No new gameplay until approved. Admin release restriction remains. Old island schema is preserved; export before switching browser origins.
- AI next steps: Claude can review a single system using its named file; Gemini can continue existing missing artwork tasks. Asset paths/IDs unchanged, manifest now in ui/phoenix.js.
