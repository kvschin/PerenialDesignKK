# Typefaces

Self-hosted so the app renders correctly offline, starts without a round trip
to a third party, and discloses no data to anyone. Declared in the `@font-face`
block at the top of `styles.css`.

**Source Serif 4** is the heading face (titles, plant names, card headings) and
**Atkinson Hyperlegible Next** is everything else (0.9.237). They replaced
Fraunces and IBM Plex Sans, which shipped no italic, so every italic in the app,
from the wordmark's "Head" to each Latin name, was the browser slanting the
upright letters. Both new families ship their real italics.

| File | Family | Style | Subset | Size |
| --- | --- | --- | --- | --- |
| `source-serif-4-latin.woff2` | Source Serif 4 | normal | latin | 119 KB |
| `source-serif-4-latin-ext.woff2` | Source Serif 4 | normal | latin-ext | 99 KB |
| `source-serif-4-italic-latin.woff2` | Source Serif 4 | italic | latin | 127 KB |
| `source-serif-4-italic-latin-ext.woff2` | Source Serif 4 | italic | latin-ext | 108 KB |
| `atkinson-hyperlegible-next-latin.woff2` | Atkinson Hyperlegible Next | normal | latin | 33 KB |
| `atkinson-hyperlegible-next-latin-ext.woff2` | Atkinson Hyperlegible Next | normal | latin-ext | 19 KB |
| `atkinson-hyperlegible-next-italic-latin.woff2` | Atkinson Hyperlegible Next | italic | latin | 37 KB |
| `atkinson-hyperlegible-next-italic-latin-ext.woff2` | Atkinson Hyperlegible Next | italic | latin-ext | 20 KB |

Each file is the **variable** font for its family, style and subset: one file
whatever weights are asked for (narrowing the request's weight range does not
shrink it), so `styles.css` declares the whole range (`200 900` and `200 800`)
and an in-between weight such as the menu headings' 650 renders true.

**Source Serif 4 keeps its optical-size axis**, and that is most of its 453 KB.
The browser sets it from the font size (`font-optical-sizing:auto`), so the 84px
wordmark uses the display design and a 15px heading the text one. Requested
without it the files total 185 KB, but every heading is drawn from the text
design: the wordmark and the 28px page titles came out visibly heavier and wider
than the look that was chosen from sample sheets (Dec 2026; the sheets are in
`docs/font-audit/`, not committed). Atkinson has no such axis.

Only `latin` and `latin-ext` ship. The app has no Cyrillic, Greek or Vietnamese
copy, and `unicode-range` means a subset that is never referenced is never
downloaded in any case.

## Licensing

Both families are under the **SIL Open Font License 1.1**, which expressly
permits self-hosting, embedding and redistribution. The licences must travel
with the files and are kept here as `OFL-SourceSerif4.txt` and
`OFL-AtkinsonHyperlegibleNext.txt` (from the google/fonts repository). Neither
may be sold on its own; both are fine inside a paid application.

- **Source Serif 4**: Copyright 2014 The Source Serif 4 Project Authors
- **Atkinson Hyperlegible Next**: Copyright 2020-2024 The Atkinson Hyperlegible
  Next Project Authors

## Refreshing

These come from the Google Fonts CDN. Request the CSS with a modern browser user
agent (the UA decides whether you are served `woff2` or an older format):

- `family=Source+Serif+4:ital,opsz,wght@0,8..60,200..900;1,8..60,200..900`
- `family=Atkinson+Hyperlegible+Next:ital,wght@0,200..800;1,200..800`

Pull the `latin` and `latin-ext` URLs for both styles, check each file starts
with `wOF2`, and replace the files in place. The `@font-face` blocks need no
change unless a weight range or a `unicode-range` moves; `sw.js` lists every
file in `PRECACHE`, which a test holds.
