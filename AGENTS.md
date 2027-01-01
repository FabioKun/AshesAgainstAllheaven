# Shared project instructions
Read README.md first, then docs/HANDOFF.md and relevant role instructions.
Human creative director > approved project documents > assigned task > AI suggestions.

- Do not rewrite, paraphrase or alter existing story text. New content requires approval.
- Before features, plan consolidation of layered overrides and separation of code/art. Present plan and wait for approval before edits. P0 and P1 cleanup are approved; feature expansion is not. Preserve the consolidated architecture; propose further structural changes and wait for approval.
- Preserve mechanics, player saves, storage keys, export format, stable IDs and indexed catalogs.
- No real-money purchases; the phoenix stays a bird; accessories must not hide crest/plumage.
- Inspect current Git revision and relevant named implementations; avoid reintroducing overrides; don't guess APIs or test outcomes.
- One assigned branch per change. No direct main commits or merges without the owner's explicit approval.
- Prefer narrowly scoped patches, automated tests and small commits. No new runtime framework/dependency without approval.
- Optimize useful work per token: read only relevant files, never print encoded image bytes, don't repeat unchanged code, batch related edits, ask only material questions, stop safely if blocked.
- Test syntax, existing mechanics and legacy saves. Browser checks must be reported honestly.
- Update docs/HANDOFF.md after substantial work with changes, tests, known risks, next action. Do not duplicate docs.

Roles: ChatGPT = technical lead/integration; Claude = scoped implementation/debug/review; Gemini = design/balancing/art; owner = approval.
