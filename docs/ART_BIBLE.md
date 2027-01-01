# Art guide (preservation baseline)
Current art direction: ink-wash xianxia, layered painted phoenix, colored plumage and realm backgrounds. The player remains a bird; accessories must not cover crest or plumage.

The 38 runtime WebPs are exact decoded copies of the previous data URIs. The manifest in src/ui/phoenix.js maps existing IDs to relative paths and original sizes. Do not reorder appearance indices or rename IDs without reviewing save compatibility.
- assets/phoenix/: b* body, w* wing, t* tail, c* crest, el*/er* eye, a* accessory, k* beak.
- assets/backgrounds/bg.webp: realm background.
- assets/portraits/: gu, wang, fat, xu, vul.
- art-source/: original JPG sheets, never runtime inputs.

Gemini: propose a consistent future visual direction only after approval. Use stable IDs, transparent backgrounds for composited parts, WebP where appropriate, and specify dimensions, intended use and file path. Do not replace any existing asset during cleanup.
