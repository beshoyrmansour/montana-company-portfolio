# Local website fonts

Existing font families downloaded from Google Fonts at commit `47d54ca1ebb14fd864695f1d39dc734f39017c33`:
https://github.com/google/fonts/tree/47d54ca1ebb14fd864695f1d39dc734f39017c33/ofl

Converted from TTF to WOFF2 with FontTools. Each family includes its SIL Open Font License in OFL.txt. Signika and Cormorant Garamond retain variable weights 400–700, matching `src/lib/fonts.ts`.

On 2026-12-17, the three Latin files were optimized with FontTools 4.69.1. Signika's unused `GRAD` axis was pinned to its default (`0`); all three fonts were limited to the declared weight range (`400:700`). Glyphs used by current `content/**/*.json` and `messages/*.json` were retained, along with basic/extended Latin, combining accents, punctuation, currency, and arrows (`U+0000–024F`, `0300–036F`, `1E00–1EFF`, `2000–206F`, `20A0–214F`, `2190–21FF`, `FEFF`, `FFFD`). All layout features and name records were preserved. Assertions checked every required glyph and the resulting weight axis. Arabic fonts are unchanged.

To regenerate, start from the pinned upstream originals, use `fontTools.subset.Subsetter` with the ranges above plus all current content/message characters, preserve `layout_features=['*']` and `name_IDs=['*']`, and save with `flavor='woff2'`. Use `fontTools.varLib.instancer.instantiateVariableFont` with `{'wght': (400, 700)}` and, for Signika, `'GRAD': 0`. Recheck glyph coverage and browser rendering when adding another writing system or changing the supported weight range.

Loaded through next/font/local to avoid the intermittent extensionless Google Fonts URL parsing failure: https://github.com/vercel/next.js/issues/99114. No font download is required during dev or build.
