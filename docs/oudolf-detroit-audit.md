# Oudolf Garden Detroit in SeedHead: a recreation, and what it showed

2026-11-26 and 27. The Main Garden at Oudolf Garden Detroit (Belle Isle) was
rebuilt in the app from Piet Oudolf's published planting and bulb plans, at
true scale, and then used as the largest and densest garden the app has been
asked to hold. This is the record: how it was built, how the app's numbers and
drawings compare with the real garden's, and what works, what is fine, and
what needs fixing. The pictures were taken on the 0.9.181 working tree, the
performance figures on 0.9.183, and the garden files exported from 0.9.184.

**Updated 2026-11-27, at 0.9.191.** Seven releases since (0.9.185 to 0.9.191)
fixed performance findings 1 to 5 and 7. *What has been fixed since* gives each
with its release and its numbers before and after; every finding under *What
needs fixing* keeps its original text and now starts with its status. Finding 6
and the looks and numbers findings (8 to 15) are open and untouched.

Two garden files are at the repo root, both exported by the app's own Share
garden action (`shareCurrentGarden()`, run in Chrome on the imported garden)
and both checked to import again with no problem reported:

- `oudolf-garden-detroit.seedhead.json`: the whole Main Garden, 229 x 123
  tiles, 13,663 planted tiles and 2,582 bulb tiles, 1.9 MB.
- `oudolf-garden-detroit-west.seedhead.json`: the west half (beds C1, B1, A1,
  B3, C2, B2, A2 and the south B3), 123 x 123 tiles, 6,997 planted tiles and
  1,343 bulb tiles, 1.0 MB. It fits the New garden page's own size limit and
  opens in about half the time.

Import either through **Your gardens > Import garden**. They are study copies
of a designer's published work and are not part of the app: nothing loads them
and they are not committed. Nor are the generator (`dev/make-oudolf-garden.cjs`),
its transcribed plan data (`dev/oudolf/`) or the pictures this document names
(`docs/oudolf-audit/`): those paths are where they sit in the working copy this
was written in, and only this document is in the repository.

## How it was built

`node dev/make-oudolf-garden.cjs` builds it (`--crop 104,424 --beds
C1,B1,A1,B3,C2,B2,A2,B3s` for the west half). The data is in `dev/oudolf/`.

- **The plans were transcribed by eye, bed by bed.** Each of the fifteen beds
  was zoomed to about three times its published size and every mark read off
  with its position: about 1,350 marks on the three planting plans (305 blocks
  and groups, 329 circled groups, 645 single plants, 72 loose scatters) and
  about 950 on the three bulb plans. Bed outlines are polygons of 12 to 21
  points.
- **The site layout comes from the garden's aerial photograph**: where each bed
  sits, the cross walk, the centre walk round the two island beds, the south
  walk and the outer concrete walk. Benches and the limestone walls are placed
  where the photograph and the plans show them.
- **One tile is 18 in, so it is drawn at true scale**: 229 x 123 tiles,
  344 x 185 ft, 1.46 acres. The garden's own page gives the Main Garden as
  1.5 acres. That is larger than the 134-tile limit of the New garden page and
  inside the 256-tile limit of an imported file.
- **Planting goes through the app's own `placePlantAt`**, one plant a tile, so
  every placement rule applied. Block beds give each tile to the nearest block
  on the plan; matrix beds are prairie dropseed on every tile with the groups
  and single plants set into it; group beds work as block beds do. A mix on the
  plan ("Echinacea + Dalea") is laid tile by tile in a fixed proportion.
- **A check on the geometry.** The beds come to 2,857 m2 (A 1,003, B 1,129,
  C 725). The garden's published plant totals divided by those areas give 9.0,
  10.0 and 8.8 perennials a square metre for the three styles, which is the
  density Oudolf is known to plant at. The bed sizes were not fitted to that.

What was assumed, because the sources do not say:

- **North** is set 30 degrees east of plot-up, from the angle of Belle Isle's
  street grid. It is not on the plans.
- **Bulb quantities.** The bulb plans give positions, not numbers. Each mark was
  planted as two to five tiles scattered inside it (a tile is a solid clump at
  the bulb's spacing: 9 daffodils, 13 tulips, 36 crocus), chosen so each style's
  total lands near the real one. The bulb totals below are therefore set by
  that choice and prove nothing about the app.
- **The fourth planting area** ("Triangles", 3,028 plants) is not on the plans
  given and is left as lawn.

### Plants the catalog did not have

**Updated 2026-11-29, at 0.9.201.** The eighteen perennial species and seven bulb
species listed below as not in the catalog have been added, with the plan's own
selection where it names one ('Peachie's Pick', 'Little Henry', 'Horizontalis',
'Pink Delight', 'Parker's Variety', 'Eveline', 'Pink Eveline', 'Persian Pearl').
The generator plants them and both garden files were rebuilt: 113 kinds of plant
on the same 13,663 planted tiles and 2,582 bulb tiles. Still stand-ins:
*Geranium* 'Raven' (as 'Max Frei') and every plant in the "another selection"
list below. Sea lavender and the soapwort are in the catalog and still not in
the recreation, because their marks were never transcribed from the plans.
Sources: `docs/plant-data/detroit-species-sources.json`.

**Updated 2026-11-30, at 0.9.203.** The selections in the "another selection"
list below are in the catalog too, 29 of them, each on the record of its species,
with *Geranium* 'Raven' (a selection of *G. phaeum*). *Veronica* 'Goodnight
Irene' was left out: one thin source. The generator plants 28 of them and both
garden files were rebuilt again: 118 kinds of plant on the same tiles. Six of
those marks are my reading of the mark's letters and the garden's printed list,
not a legend re-read: 'Cupid', 'Kupferzwerg', 'Smoke Signal', 'Lemon Drops',
'Shirley' and 'Raven'. Bluestem 'Blue Paradise' has no mark I can place.
Sources: `docs/plant-data/detroit-cultivar-sources.json`. What follows is the
audit as written, when none of them was there.

Of about 90 perennials and grasses named on the three plans, about 40 are in the
catalog as drawn (species and selection), about 33 are there as the species or
another selection of it, and 18 are not there at all. Of 30 bulbs, 16 are there.

Not in the catalog, with what stands in:

| Oudolf's plant | Planted as |
| --- | --- |
| Parthenium integrifolium (wild quinine) | common yarrow (a look-alike) |
| Eupatorium hyssopifolium | slender mountain mint (a look-alike) |
| Lythrum alatum | obedient plant 'Pink Manners' (a look-alike) |
| Stokesia laevis 'Peachie's Pick' | perennial cornflower (a look-alike) |
| Alcalthaea 'Parkallee' | swamp rose mallow |
| Scutellaria incana | heartleaf skullcap |
| Pycnanthemum flexuosum | slender mountain mint |
| Asclepias purpurascens | prairie milkweed |
| Phlomis tuberosa | Jerusalem sage (yellow, where the plant is lilac) |
| Rudbeckia subtomentosa 'Little Henry' | black-eyed Susan 'American Gold Rush' |
| Aster lateriflorus 'Horizontalis' | white wood aster |
| Geranium psilostemon, Geranium 'Raven' | bloody cranesbill, 'Max Frei' |
| Salvia pratensis 'Pink Delight' | meadow sage 'Rose Queen' |
| Achillea filipendulina 'Parker's Variety' | yarrow 'Moonshine' |
| Veronica longifolia ('Eveline', 'Pink Eveline') | spike speedwell, 'Rotfuchs' |
| Limonium latifolium, Saponaria, Gentiana andrewsii | left out |
| Mertensia virginica (on the bulb plan) | left out: it is a perennial in the catalog, and cannot share a tile with one |
| Ornithogalum (two), Allium obliquum, A. nigrum, Scilla mischtschenkoana, Tulipa humilis, Crocus korolkowii | great camas 'Alba', summer snowflake, golden garlic, Allium 'Mount Everest', Siberian squill, garden tulips, golden crocus |

There only as another selection: garden phlox (the catalog has 'Jeana' alone, so
'Blue Paradise' and 'Sweet Laura' are both 'Jeana'), Echinacea 'Fatal
Attraction' and 'Virgin', Echinops 'Star Frost' (white; planted as the blue
species), Persicaria 'Alba' and 'Orange Field' (planted as red 'Firetail'),
Vernonia 'Summer's Surrender', Astilbe 'Visions in Pink', Molinia 'Crystal
Veil', Schizachyrium 'Smoke Signal' and 'Blue Paradise', Veronicastrum 'Cupid'
and 'Challenger', Iris 'Perry's Blue', Salvia 'Crystal Blue' and 'Rhapsody in
Blue', Helenium 'Kupferzwerg', the asters 'Twilight', 'October Skies' and
'Little Carlow', Baptisia 'Midnight Prairieblues', Allium 'Summer Beauty',
Narcissus 'Lemon Drops' and 'Segovia', Tulipa 'Shirley', Muscari 'Peppermint'.

## Counts: the app against the real garden

Real figures are the garden's own (March 2023). App figures are the planting
list's "To order".

| Style | Beds | Real forbs + grasses | App | Real per m2 | App per m2 | Real bulbs | App bulbs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A, block | 1,003 m2 | 8,091 + 951 | 4,048 + 582 | 9.0 | 4.6 | 19,084 | 17,055 |
| B, matrix | 1,129 m2 | 6,796 + 4,490 | 2,154 + 2,646 | 10.0 | 4.3 | 20,639 | 17,708 |
| C, grouping | 725 m2 | 5,435 + 974 | 2,914 + 576 (+45 leadplant) | 8.8 | 4.9 | 10,345 | 10,396 |

- **The app orders about half the perennials the garden holds** (12,965 against
  26,737). One plant a tile is 4.8 a square metre at most, and a plant with a
  36 in spacing is billed at a quarter of a plant a tile: 879 tiles of Amsonia
  come to 240 plants. Oudolf plants at about 9 a square metre. The app has no
  way to say "plant this at 9 per m2".
- Bulb totals are close only because the tiles per mark were chosen to make
  them so (see above).
- Hardscape lines look right: 30,742 sq ft of bed, 2,001 ft of steel edging,
  20,849 sq ft of lawn, 9,884 sq ft of decomposed granite, 9 benches.
- The list's SQ FT total (36,554) adds bulb tiles to the perennial tiles above
  them, so it is larger than the beds.

## How it was measured

Performance was read from the app's own animation loop in headed Chrome 158
on the real GPU (RTX 3080 Ti, 164 Hz), a 1054 x 749 canvas with the library
docked, with only input supplied from outside: the camera, wheel ticks, taps
and brush stamps. Other programs were using 14 to 37% of the GPU during the
runs, so read the frame rates as a little pessimistic. Two gardens were
measured the same way for comparison: the estate test garden (93 x 93 tiles,
5,708 things to draw, the largest garden the repo had) and the demo garden
(27 x 27, 325). Firefox 161 was checked with `dev/ff-accel-check.cjs`, WebKit
with `dev/webkit-check.cjs`, and a 390 x 844 phone viewport in headless
Chrome. Nothing was run on a physical phone or tablet. Frame rates below are
animation frames a second; a garden standing still redraws 30 of them.

| | Demo (325) | Estate (5,708) | Oudolf (16,428) |
| --- | --- | --- | --- |
| Open, click to reveal | 1.3 s | 2.9 s | 9.4 s |
| Whole garden, still | 165 fps | 121 fps | 18.5 fps, 51 ms of script a frame |
| Whole garden, panning | 165 fps | 54 fps | 17 fps |
| 45% zoom, panning | 165 fps | 137 fps | 79 fps |
| 100% zoom, panning | 165 fps | 164 fps | 160 fps |
| Sprite memory at 45% | 6 MB | 37 MB | 48 MB, the whole budget |
| Planting tap, worst frame | | 19 ms | 40 ms |
| Planting drag | | 165 fps | 103 fps |
| Bed tap, worst frame | | 76 ms | 214 ms |
| Bed drag, 24 tiles | | 122 fps | 17 fps, 156 ms a stamp |
| Plan sheet | 35 ms | 357 ms | 530 ms |
| Planting list | 6 ms | 46 ms | 121 ms |
| Save | 2 ms | 41 ms | 180 ms |
| Save & quit | 0.2 s | 2.4 s | 6.8 s |

Oudolf garden only: wheel zoom out from 100% to 20% ran at 45 fps with two
frames over 100 ms (worst 280 ms) and the view stayed soft for 7.6 s after it;
wheel zoom in 98 fps (worst frame 145 ms); a turn of the view 62 fps with one
frame of 100 to 220 ms; lights on, one 114 ms frame, then 51 fps panning at
night; the four season skips landed in 1.0 to 1.5 s, with a worst frame of
116 ms; fast-forward held 2.0 garden days a second at 88 fps (Established) and
70 fps (Today); an undo snapshot is 7.8 ms and a scene rebuild 53 ms.

## What works and looks good

- **Fall and winter.** Dropseed matrix in copper with gold Amsonia, then
  standing seedheads in snow: `docs/oudolf-audit/seasons-matrix-beds.png`.
  This is the part of the real garden the app draws best.
- **The three styles read as three styles** at 45 to 100% zoom: blocks, matrix
  with groups, drifts. `close-views.png`, `seasons-block-beds.png`,
  `seasons-group-beds.png`.
- **The plan sheets.** Title block, true scale (1 in = 16 ft), north, schedule
  with quantities, stand labels with counts, and a bulb sheet of dashed,
  stippled zones over the ghosted planting, which is how Oudolf draws his. It
  says honestly that the sheet is larger than a page. `planting-plan-sheet.png`,
  `bulb-plan-sheet.png`.
- **Working zoom is fast.** 160 fps at 100% and 79 fps panning at 45% with
  12,939 sprites on screen.
- **Season changes at this size.** A Skip lands whole in 1.0 to 1.5 s with no
  frame in the wrong season, and fast-forward keeps true speed.
- **Planting.** A tap costs one 40 ms frame at worst and a planting drag runs
  at 103 fps in a garden of 16,000 plants.

## Working, and does not need changing

- Import, validation and the Share export: a 1.9 MB file, built in 5 ms, saved
  in 180 ms, re-imported clean. Eleven bulb placements on leadplant tiles were
  refused, as the rules say they should be.
- Planting list (121 ms), bloom calendar (6 ms), plan sheet (530 ms).
- Undo and redo of planting, rotation, night lighting, the worlds-list
  portrait.
- The hardscape take-off: 30,742 sq ft of bed, 2,001 ft of steel edging,
  261 ft of stone wall, 20,849 sq ft of lawn, 9,884 sq ft of decomposed
  granite, 1,901 sq ft of concrete, 9 benches.
- WebKit ran a whole session (open, night, four rotations, zoom, fast-forward,
  four skips, planting, undo, erase, fill, quit, reopen) with nothing thrown
  and nothing held at the menu.
- No error was logged in any run in any browser.

## What has been fixed since

Same machine and browser as the audit (headed Chrome, RTX 3080 Ti, 164 Hz).
Rows marked * were measured at a 1440 x 900 window with a wheel of 12% ticks,
which is a longer gesture than the audit's, so their "before" is the figure
taken on the build just before the fix and not the one in the table above.

| Finding | Fixed in | Before | Now |
| --- | --- | --- | --- |
| 1. Whole garden, standing still | 0.9.187, 0.9.188 | 18.5 fps, 51 ms of script a frame | 165 fps, 0.3 ms of script |
| 1. Whole garden, panning | 0.9.187, 0.9.188 | 17 fps | 163 fps |
| 2. Firefox | 0.9.187 | software canvas from the 11th frame, 7 to 9 fps | accelerated for every frame of the check (4,393), fitted pans 153 fps |
| 3. Bed tap, worst frame | 0.9.185 | 214 ms | 44 ms |
| 3. Undo of that tap, worst frame | 0.9.185 | 247 ms | 47 ms |
| 3. Bed drag, 24 tiles | 0.9.185 | 17 fps, 156 ms a stamp | 139 fps |
| 4. Open, click to reveal | 0.9.187 | 9.4 s | 2.9 s |
| 4. Save & quit | 0.9.186 | 5.5 to 6.8 s | 0.8 s |
| 5. Sharp after a wheel zoom out to the whole garden | 0.9.187 | 7.6 s | 1.2 s |
| 5. Sharp after arriving at 45% * | 0.9.189 | 1.3 s | 0.8 s |
| 5. Sharp after 45% to 20% * | 0.9.189 | 4.1 s | 2.7 s |
| 5. Sharp after 100% to 30% * | 0.9.189 | 3.5 s | 1.9 s |
| 5. Wheel zoom out, worst frame * | 0.9.190 | 414 ms, 7 ground bakes in the gesture | 52 ms, none |
| 5. Wheel zoom in, worst frame * | 0.9.190 | 352 ms, 4 ground bakes | 49 ms, none or one |
| 7. `dev/perf-audit.cjs --garden` | 0.9.191 | timed out at 420 s | finishes in 90 s |

How each was fixed, in a line:

- **0.9.185, ground edits.** An edit retraces only the regions it touched,
  and the test for which skirt tiles show sorts a region's edges by tile row.
  Before, every edit retraced every region in the garden.
- **0.9.186, Save & quit.** It was the cover portrait, as guessed: 4.9 of the
  5.5 s, drawing 16,000 plants procedurally at 3 pixels tall. Plants that small
  now share a few pictures in the cover.
- **0.9.187, shared looks.** Zoomed far out, a plant 24 pixels or smaller draws
  from one of four looks its kind shares, so the whole view needs 426 sprites
  where it needed 16,245. That is what shortened the opening, ended the long
  soft spell after a zoom out, and stopped Firefox giving the canvas up.
- **0.9.188, a kept picture.** Where a frame of the planting is dear and nothing
  in it is moving, the whole planting is drawn once and a frame is one blit.
- **0.9.189, sharper sooner.** While nobody is touching the garden a frame may
  bake more sprites, up to what the idle frame rate allows.
- **0.9.190, zoom without ground bakes.** A zoom out falls back on a kept
  picture of the whole plot's ground; a zoom in bakes the sharper ground in the
  background.
- **0.9.191, the audit tool.** It was not only size: the app's draw profiler
  read the garden canvas back about fifty times a call, the audit calls it
  twice, and past a hundred reads Chrome keeps that canvas on the CPU. Each
  section is now bounded by time, reports as it ends, and a stalled run still
  writes what it had.

The estate garden gained too, which is the check that these are not fixes for
one garden: bed tap 76 to 37 ms, bed drag 122 to 152 fps, open 2.9 to 2.2 s,
Save & quit 2.3 to 0.6 s, whole-garden panning 54 to 60 fps, a wheel zoom out 5
ground bakes and a 153 ms worst frame to none and 29 ms. The demo garden is
unchanged throughout: none of this engages on a small plot.

What the fixes cost, since each is a trade and three of them can be seen:

- **Far out, small plants repeat.** Four looks a kind, at 24 pixels and under.
  At the whole-garden view and at 14% the two were not told apart on screen.
- **The wind stands still at the whole-garden view of a big garden**, while the
  kept picture is in use. It engages only where a frame costs 14 ms or more, so
  a garden that already draws at the display's rate keeps moving, and a held
  fast-forward runs the ordinary pass (23 fps at the whole view, as before).
- **The ground is soft while a wheel zoom is moving on a big plot**: the
  whole-plot picture is stretched about 5 times here (3 on the estate garden)
  until the gesture ends, then baked crisp a quarter second later. Before, that
  moment was a 400 ms freeze.
- A big plot holds one more ground-sized canvas (about 10 MB at 1440 x 900),
  handed back on quitting and under memory pressure.

One looks finding has been fixed as well (2026-11-29, 0.9.195). **Finding 10,
bulbs.** A bulb tile in the ground now draws the clump it is billed as: three
sprigs for a daffodil, four for a tulip, seven for a crocus, scattered through
the tile, where it drew one sprig of about three stems whatever the bulb. This
garden draws about 40,200 bulb stems of the 45,000 it orders, where it drew
9,200. Frame rates are unchanged; bulbs take longer to bake, and the small
ones are baked from one sprig copied to each spot so a zoom is no slower than
it was. The garden itself is as it was planted: bulbs on 19% of the bed tiles.
**Finding 11, spring** (2026-11-29, 0.9.196). The Established view now lives
through the year: perennials are cut back on March 1 and regrow by summer, and
bulbs come up through them, so in April the default view shows the bulbs. It
is Today with every plant grown in. Because a garden opening on March 1 would
then show a crown for everything planted, new gardens open in late summer, and
daily challenges open in mid-spring or late summer. A garden saved in spring
opens showing spring. Fast-forward through spring costs the same on this
garden as before. Pictures: `spring-looks-detroit.png`,
`spring-looks-demo-garden.png`.
Pictures: `bulb-looks-swatches.png`, `bulb-looks-close.png`,
`bulb-looks-wide.png`, `bulb-looks-established.png`.

Still as the audit found them:

- 45% and 100% zoom pan at the rates in the table (84 and 159 fps when last
  measured): the kept picture is for the whole view only.
- The sprite cache still fills its 48 MB budget at 45%, and the WebKit figure of
  78.9 MB was not measured again.
- Undoing a planting still rebuilds the scene list (53 ms).
- The plan sheet, planting list and save times were not measured again; that
  code did not change.
- Nothing has been run on a physical phone or tablet, before or since.

## What needs fixing

Performance, worst first:

1. *Fixed in 0.9.187 and 0.9.188: 165 fps.* **The whole-garden view runs at 18 frames a second and never rests.** Every
   frame is 51 ms of script, so the 30 fps idle cadence cannot be met and a
   still garden keeps a core busy for as long as it is open. A sampling
   profile of the still view: `setTransform` 47%, `drawImage` 26%,
   `drawPlantMaybeCached` 7%, `drawSceneEnt` 5%. That is the per-sprite blit,
   16,245 times a frame at about 3 us each. Below some zoom the planting
   should be drawn from one cached picture, as the ground is, and re-baked on
   an edit or a season. The estate garden shows the same shape at a third of
   the size (54 fps panning when fitted).
2. *Fixed in 0.9.187: accelerated throughout.* **Firefox drops this garden to a software canvas.** `ff-accel-check`
   reports the canvas demoted on the 11th frame and 7 to 9 fps from then on,
   for the whole garden and for the west half (7,000 plants); the estate
   garden stays accelerated for all 2,290 frames. The likely reason is the one
   CLAUDE.md records for Firefox: the first frames after the reveal are almost
   all first-time texture uploads, 7,000 to 16,000 new sprite bitmaps, and a
   canvas whose early frames are mostly uploads is demoted for good. That is
   not established: raising Firefox's canvas texture-cache limits made the
   check time out instead of pass. A cached far-zoom picture (item 1) would
   make the first live frames one blit, which should avoid it; untested.
3. *Fixed in 0.9.185: a 24-tile drag at 139 fps.* **Painting ground is slow in a big garden.** One bed stamp costs 156 ms, so
   a 24-tile bed drag runs at 17 fps with ten frames over 100 ms (estate:
   30 ms a stamp, 122 fps). The profile: `terrainRingsHit` 30% and
   `buildTerrainRegions` 16% (renderer.js, about lines 1198 and 1684 in
   0.9.183), then `traceOutlines`. Every edit retraces every region in the
   garden, and `exposeSkirtTiles` tests 36 points a skirt tile against the
   whole outline of the region that covers it, which here is a path network
   running the length of the garden. Retrace only the regions the edit
   touched, and give the ring
   test a bounding box or a segment index.
4. *Fixed in 0.9.186 and 0.9.187: 2.9 s and 0.8 s.* **Opening takes 9.4 s and Save & quit 6.8 s.** Both grow with the plant
   count (0.5 to 0.6 ms a plant to open in the two large gardens). Opening
   bakes a sprite for every clump in the fitted view before the reveal; at
   that zoom a sprite is about 16 pixels square. Save & quit is most likely the cover portrait, which draws every
   plant procedurally on a software canvas; that was not profiled.
5. *Mostly fixed in 0.9.187, 0.9.189 and 0.9.190: see the table; the sprite budget at 45% is as it was.* **Zooming leaves the view soft for seconds.** 2.6 s to sharpen on arriving
   at 45%, 7.6 s after a wheel zoom out, with frames of 145 to 280 ms on the
   way. At 45% the sprites already fill the 48 MB budget, so past that the
   cache is evicting what it will need again. In WebKit the cache reached
   78.9 MB zoomed in after four skips, which is the documented case of the
   whole working set being on screen, and is the number to watch on an iPad.
6. *Open.* **A phone cannot show the whole plot.** At 390 x 844 Fit stops at the 4.5%
   zoom floor with both ends of the garden off screen. The floor was set for
   the New garden page's 134 tiles; an imported garden may be 256.
7. *Fixed in 0.9.191: it finishes in 90 s.* `dev/perf-audit.cjs --garden` times out at 420 s on this garden.

Looks and numbers (findings 8, 10 and 11 are fixed, in 0.9.195 to 0.9.199; 12, 14 and 15 are fixed in 0.9.201, 0.9.203 and 0.9.208; 13 in 0.9.209; 9 is open):

8. *Fixed in 0.9.199: a garden can be planted close (the garden menu), which
   counts its grasses, sedges and perennials at twice the density and draws two
   or three clumps a tile. With it on, this garden's list orders 25,512
   perennials for the real garden's 26,737 and draws 23,971 clumps. It is a
   choice a garden makes, so other gardens' lists did not change.* **The app
   orders half the plants the garden holds** (12,965 against
   26,737). One plant a tile is 4.8 a square metre at most; Oudolf plants at
   about 9. There is no way to say "this drift, at 9 per m2".
9. *Open. Tried in 0.9.198 and shelved in 0.9.200: every grass, sedge and
   perennial in the ground laid low foliage over its tile, in its own kind of
   leaf. Kevin, on seeing it built: it does not look right, and it repeats under
   plants that should not have it. It is off (kept behind `?leafy=1`). What was
   tried is in `leafy-ground-detroit.png`, `leafy-ground-demo.png` and
   `leafy-ground-families.png`. Close planting (finding 8) still puts two or
   three clumps on a tile, which closes some of the soil: `close-planting-bare.png`.*
   **Bare soil shows between plants in summer**, and from far off the beds read
   brown where the real garden's aerial shows unbroken foliage. A rough pixel
   count of soil against planting in summer close-ups: 63% in a block bed, 41%
   in a matrix bed, 65% in a group bed, against 21% in the matrix in fall.
   Half the real density, and clumps drawn narrower than their spread.
10. *Fixed in 0.9.195: a bulb tile draws the clump it is billed as, about
    40,200 stems where it drew 9,200.* **Bulbs draw one to three stems a tile
    and are billed as 9 to 36.** A 45,000-bulb spring shows about 2,600 small
    flowers: `spring-bulbs-close.png`.
11. *Fixed in 0.9.196: Established follows the year, and new gardens open in
    late summer.* **The Established view (the default) has no spring.**
    `displayPlantGrowth` returns 1, so perennials stand at full size on March
    1 and cover the bulbs. Only Today shows the cutback:
    `spring-established-vs-today.png`.
12. *Fixed in 0.9.208: a tag is cut from the letters of the name's words, so
    a hybrid sign or a quote is never part of it.* **Plan codes pick up punctuation**: `VER'`, `ANE×`, `IRI'`, `TUL'2`
    (`planCodes` in js/io.js takes the second word of the Latin name, which
    may be a quote or a hybrid sign).
13. *Fixed in 0.9.209: a garden too big for a page is a set. An overview
    numbers the beds, each bed has a sheet of its own (15 beds on 18 sheets
    here, at 3/32 in = 1 ft, 1:128, with a key map, a key of that bed's plants
    and counts, and a match line where a long bed is cut), the bulbs have the
    same again, and the schedule has its own pages: 41 sheets, a page each in
    print. See docs/plan-sheet.md.* **A big garden gets one sheet.** At 1:192
    the labels crowd and some overlap; Oudolf uses three sheets at 1:100 with a
    key map.
14. *Fixed in 0.9.208, the total: it is the planted ground, each tile once
    (30,742 sq ft here, the same as the bed area), and a line under the table
    says how many tiles bulbs share. Open, the lawn: it is a change to how every
    garden looks in fall, so it wants a sample first.* **The planting list's SQ FT
    total** (36,554) adds bulb tiles to the
    perennial tiles above them, so it is larger than the beds, and the lawn
    goes tan in fall where the real one stays green.
15. *Fixed in 0.9.201 (the missing species, 18 perennials and 7 bulbs),
    0.9.203 (the missing selections, 29) and 0.9.208 (the botanical names: the
    two named here were two of 22 hybrids printing a species name, and 13 more
    hybrids were marked as selections; all 35 are corrected).* **Catalog.** The 18 missing plants above; `yarrow:moonshine` is listed as
    Achillea millefolium and the Baptisia hybrids as Baptisia australis.

## Not done

- Nothing was run on a physical phone or tablet. The phone figures are a
  desktop browser at a phone's size.
- The cause of the Firefox demotion is still a reading and not a proof, though
  the fix fits it: with shared looks the first frames upload 426 sprites
  instead of 16,245, and the canvas is no longer given up. No controlled
  experiment isolated it.
- Save & quit has since been profiled (0.9.186): the cover portrait was 4.9 of
  its 5.5 s.
- The triangle beds (3,028 plants) are not planted, and three plants and one
  bulb-plan perennial were left out (see the table above).
- When this was written nothing had been changed in the app. Findings 1 to 5
  and 7 have been fixed since, in 0.9.185 to 0.9.191; finding 6 and the looks
  and numbers findings have not been worked on.
