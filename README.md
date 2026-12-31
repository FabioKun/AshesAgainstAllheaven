# Ashes Against Allheaven

A mobile-first idle xianxia game: you are a phoenix. Free, one HTML file, no build step. Open `index.html` in a browser.

## Layout
- `index.html`: the whole game (HTML, CSS, JS, embedded art).
- `art-source/`: original AI-generated sheets on green backgrounds.
- `tools/`: editors for planning chapters and side quests.

## Notes for AI assistants
- The script was built in layers. Many functions are **reassigned later in the file** (`bird`, `draw`, `fight`, `play`, `render`, `V.*`, `A.*`). The last definition wins, so search for every assignment before editing.
- `S` is the save state (localStorage key `phoenix-ash-v1`). Keep old saves loading: add fields with defaults.
- `A` holds button actions (`data-a="name:arg"`), `V` holds screens.
- Art is embedded as data URIs in the `IMG` and `PIC` objects. Don't retype or print those lines.
- After editing, check the script parses and click through in a phone-sized browser.
- A good first cleanup: merge the layered overrides into single definitions and split CSS, JS and art into separate files.

## Owner's rules
- The owner has the most say on story. Chapters 1 to 4 are in their own words: don't rewrite them unasked.
- No real-money purchases.
- The phoenix stays a bird. Accessories must never hide the crest or plumage.

## Before a public release
Remove or hide Admin mode (bottom of the Nirvana tab).
