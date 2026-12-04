# SeedHead Garden Design

A 2.5D perennial-gardening game in the spirit of Piet Oudolf's naturalistic
planting style. **Design a Garden** is the core: a serious planner — no avatar,
no movement, a free pan/pinch camera and direct tap-to-place/drag-to-paint
à la Procreate; no house at start; created on one **New garden** page (the plot's
name, size, shape and north beside winter cold, with a ZIP→zone / plain-language
winter-cold finder, a garden style and the native/deer/rabbit rules; nothing on it
has to be answered), with a live palette count. The menu has three entries, in this order: **Your gardens**
(`btnDesign` — the single `openWorlds()` list, where a saved garden is
opened, renamed, duplicated, shared or deleted and a new one is started;
it used to be two entries, Design a Garden and View Gardens, opening that
same unfiltered list), **Plant Library** (`btnLibrary` — browse every
species: list + seasonal images + facts + cultivars), and **Daily design
challenge** (`btnDaily` — an unscored daily brief with three design goals,
a small prepared site, saved progress and an optional finish/share image).
`DAILY_THEMES` defines 30 themes with three distinct composition exercises each,
forming a 90-day rotation (0.9.166 added ten: Naturalistic Tapestry, Hot Colours,
Blue and Gold, Silver Foliage, Winter Silhouettes, Bulbs Through Perennials,
Shrubs and Perennials, Water's Edge, Butterfly Host Plants and Living Ground
Layer). Each theme owns ten exact species/cultivar suggestions
and three self-review goals. View from the Patio and Welcoming Entrance add
viewpoint, layering, arrival and reveal exercises to the planting-style themes. The user's
local calendar date determines the prompt and the start screen freezes it
across midnight. `openDaily` checks saved attempts before enabling Start,
finding them from the gardens' list rows (`sum.daily`) and reading in full only
today's attempt and the six it shows (0.9.129, audit P02; it read every garden),
offers Continue for today's attempt and six recent designs, each a card with
its own picture, exercise, theme, status and date (`dailyHistoryCard`). Every
attempt with saved progress opens a compact resume view: saved status and a current
saved-garden thumbnail above an initially collapsed original brief. The thumbnail
uses `drawWorldThumb` on the saved blob, upgrading to a valid same-day saved
portrait after decoding (`dailyGardenPortrait`, shared with the history cards);
no live garden is loaded or rendered. The map is drawn to fit its canvas, so the
canvas takes the plot's own shape and the frame takes the canvas's
(`renderDailyResume`): in a fixed 4:3 canvas a 30 x 12 ft border was a strip of
garden between two dark bars. Late image loads
are guarded by the open request and garden ID. New attempts show the full brief.
Both daily headings split the saved `Theme: Exercise` wording into a small theme
label and short exercise title, with unsplit legacy titles retained. A compact
site preview and size summary lead; site descriptions are expandable. Review
prompts are explicitly optional, with existing saved checks retained. Essential
supporting text is at least 14px (date metadata 13px). Suggested plants use exact
reference `libCanvas` previews in the labelled challenge season, plain-language
roles derived from existing plant roles, and inline plant details built on demand
from shared data/formatters/guidance. Cards use one column on phones. Filter
changes update availability without recreating their artwork or expanded details;
no new work runs in the frame loop or changes the live garden.
Every attempt
stores a bounded version-3 `challenge` snapshot through `normalizeDailyChallenge`
in the existing version-2 garden blob: ID/date, wording, goals/checks,
site/season, exact palette, palette
free choice, completion timestamp and an original `sitePlan` blueprint. Version-1
snapshots retain their original wording and broad catalog match; version-2
snapshots keep their original palettes. Retired `rules` and `strict` fields are
discarded during normalization for every version: old attempts finish freely
without losing their brief, goal checks or completion timestamp. Resume matches
the saved calendar date, so changed template IDs cannot duplicate an older
attempt on that day. Older untagged
gardens remain ordinary planners. Metadata survives imports, exports, menu
navigation and reopen; only a new ordinary garden clears it. The daily
exception to blank plots is an authored, fully editable starting landscape.
`DAILY_SITE_ROTATION` matches exercises to nineteen suitable sites: woodland
clearing, narrow border, patio edge, gentle terraced slope, lowered planting hollow,
gravel pockets and tapered corner, and (0.9.166) pond margin, streamside with a
plank footbridge, formal pool, mown path through a long meadow, borders round a
lawn, double border on a grass walk, timber raised beds in a brick-and-gravel
courtyard, diagonal walk, woodland edge under two trees, a round bed under a
Japanese maple, a stepped bank (three walled terraces, a flight through each) and a
grassy berm in a gravel garden. Sites are 24–30 ft wide and 12–24 ft deep, without a
house. Legacy border/split/island sites remain available for older saved briefs.
**The order of `DAILY_THEMES` and the rotation's triples were chosen together**,
by a search over each theme's suitable sites: day d is theme d % 30 and exercise
floor(d / 30) % 3, so neighbouring themes are neighbouring days, and across the
90 days no site comes back within 12 days of itself and no theme uses one site
twice (a test holds both). Seven sites over 60 days put the same layout back on
screen within a day or two (woodland on 9 days, patio on 14).
The later sites are one function each in `DAILY_SITE_LAYOUTS`, describing a tile at
a time through `dailyEachTile`; `dailyRouteAcross` is `dailyRouteTile` for a route
that runs across the site. Lessons from authoring them, each seen in the renderer:
two BED materials meet along exact tile lines (they are peers, §11), so a bog band
round water or soil on a gravel berm drew as a staircase (one bed material a site,
or materials separated by a level change, as the raised beds are); a bed with lawn
on every side rounds into a pill, so the double border and the lawn's borders run
to the plot edge; and soft ground under a bed, a meadow or gravel showed a grid in
its shading, so the berm is bare grass, which is lit as one surface (0.9.168 fixed
the grid, §12c; the site was left as authored). A mown path is bare ground, so routes are checked as path, footbridge and
bare lawn together, one connected network. `dailySitePlan` builds each kind once
and hands out copies.
The woodland's winding gravel path and the gravel site's bending slate path are
CURVES (`dailyRouteTile`: a centreline, tiles within 1.05 of it measured square to
the line), never stepping more than one tile between rows; they were straight
strips jogged by one tile, which the organic renderer simplifies into a wobble,
and the woodland's bark path on leaf-litter beds was 0.011 OKLab from its beds
(a test now holds every route ≥0.08 from the beds beside it). The patio's
terrace sits two rows in from the lawn border so its path is three tiles long
(0.9.70): on the border the path was a one-tile tab, and a tab that short is
kept or straightened on a knife edge, so its two sides drew differently. A
renderer rule keeping the first step square against any hard edge was tried
for this and reverted: it fixed the tab and put lumps where the hollow's path
ring merely brushes the plot edge.
`dailySitePlan` builds a pure, deterministic blueprint, including label/description,
conditions, dimensions, optional four-point outline, bed/path/water/meadow materials
(a crossing `x` only on water), grade (steps `s`, soft earth `m`/`z`) and at most
two context trees. `normalizeDailySitePlan` bounds and copies that data;
the preview and creation use the same snapshot. The start screen shows a top-down
preview with dimensions, north and an accessible legend that names only what the
site has, each swatch the colour the map draws it (`dailySiteLegend`, `dailySiteTone`); the in-garden brief can
show the original site separately from the gardener's edits. `prepareDailySite`
applies the snapshot only at creation through `setPlotShape` and `setTile`; reload
never reseeds it. No generator or preview work runs in the frame loop. Suggested
moisture/drainage are design assumptions, not a hydrology simulation. Gravel beds
remain plantable; hollow beds use soil at grade -1, not water. The terraced slope
uses grade +1/+2 and dry-stone edges beside a level route. The woodland starts
with a mature serviceberry (the woodland edge with a redbud and a flowering dogwood,
the shade-tree bed with a Japanese maple), placed via `matureWoodyDraft` after the
season is set, so it contributes real canopy shade. Its `dailySiteId` matches the
saved context descriptor and excludes that one original from the empty-finish plant count.
Moves, undo and saved schemes preserve identity;
selection copies strip it, and ordinary new plantings never receive it. Duplicate
imported tags exempt at most one matching tree. Context remains editable/removable.
Sites open in the brief's suggested season with the normal paused planner, on
`dailyOpenDay` (0.9.196: mid-spring, late summer, or the first day of fall or
winter; see the Established note in §9).
`#challengeScreen` reopens the brief from the separate **View brief** action in
the plant catalog or garden menu and saves self-reviewed goal checks. It never
marks completion or generates sharing images. **Finish design** opens
`#challengeFinishScreen`, saves completion after adding plants, then leads with
**Design saved** and image/download/share controls. Finished gardens offer
**Save & share design** to capture subsequent edits. The result screen has its
own close/Keep designing actions and a retry for failed saves; it participates
in keyboard focus trapping, Escape, viewport sizing, and garden-exit cleanup.
Closing it invalidates pending image work. There are no tracked constraints,
quotas or required goal checkboxes.
`dailyPlantCount` reads active plant and bulb layers only when finishing;
tombstones, off-plot records and original context trees do not count. Plants
outside the suggestions count normally. No new scan runs in the frame loop.
Start previews the palette under the retained zone and regional guidance,
preserving a null zone as **all zones**, including on the first visit. Choosing
all zones explicitly writes the existing `hortus:filters` preference even before
starting a garden; the in-garden action uses `applyGardenCriteria` to persist the
same preference and preserve other criteria. New attempts read that stored
preference rather than inheriting an older garden's filters; saved attempts keep
their own criteria. No zone-6 fallback is applied.
Start reports unavailable choices, and offers explicit choices to remove the zone
limit (study palette) or use the full catalog with the current filters.
An empty suggested palette blocks a new start only while that palette is active;
resuming is always allowed. The any-zone action changes only the zone filter;
the UI calls this action **Show all hardiness zones**. Plant-selection controls
consistently say **Use suggested plants** / **Use all plants**, separately from
the hardiness filter. A blocked Start has its reason and a corrective action
beside it in the sticky footer: remove the zone limit, or select All plants if
the zone is already unrestricted. Resolving it focuses the enabled Start button.
Exact cultivar membership is enforced
through the shared catalog eligibility pipeline, including saved collections;
palette edits/free choice are in both catalog and tray cache keys. Finish only
reports saved completion after a successful save. Daily panels lead with
the brief as 16px `.daily-brief` text and end in a sticky `.daily-footer`
(status and the primary action) that **must stay the panel's last
child**: a sticky box sticks inside its scroller's padding, so the footer owns
the panel's bottom padding (`.panel.daily-panel{padding-bottom:0}`), bleeds by
`--panel-pad`, and lays the surface twice to be opaque. Status copy there is
kept to a line. **The start screen is also headed by a pinned `.daily-head`**
(0.9.108): the way back, the exercise as the title, and the date and theme on
the line under it. It **must stay the panel's FIRST child**, for the footer's
reason turned over (`#dailyScreen .daily-panel{padding-top:0}`). The way back
left the footer for it, so there is one, in the place every screen the menu
opens has it. On DOCK the brief is two columns (`.daily-brief-cols`: the task
and the ideas in `.daily-lead` and `.daily-rest` on the left, the site in
`.daily-site-block` on the right, spanning both rows so a tall site plan opens
no gap), the footer puts the status left and Start right at a button's width,
and a saved design stands its picture beside its status in a narrower panel
(`.is-resuming`). On SHEET the three blocks follow one another in the same DOM
order, which is the reading order. The result screen leads with the image and Download/Share, with
format and season controls below; its footer offers Keep designing and a save
retry only when needed. Dates display through
`dailyDateLabel` (the ISO key stays the storage key and file name); site sizes
through `dailySiteText`/`fmtFeet`, because saved snapshots keep their authored
imperial text. Images
use `renderGardenPortrait` synchronously offscreen, restoring the live view.
Daily sharing offers portrait (1080 × 1350), square (1080 × 1080) and story
(1080 × 1920) PNG cards, fitting the whole garden and wrapping long titles.
Optional `challenge.share` preferences (`format`, `season`) normalize with safe
defaults in every supported brief version and save with that attempt. Current
season keeps the exact garden time; an explicit season previews its midpoint
in the garden's current year, with established plants. The optional `atDay`
argument to `renderGardenPortrait` borrows/restores elapsed time and day offset,
along with camera, layers and view, even if drawing fails. It never advances
the saved clock or changes the garden cover. Ordinary autosaves never render
an image. A separate share status reports preparation, retry, download and
device-sharing results without overwriting completion/save status. Downloads
and caption copying work without a backend; native file sharing is offered
only when `canShare({files})` accepts the prepared PNG. `share()` runs directly
from the click, with no preceding encoding await; only one device share can be
pending. Cancellation keeps the download available, and failure explains that
fallback. Sharing never implies a post was published. Image changes disable
stale actions; request tokens discard out-of-order encodes, and closing the
result screen invalidates pending work and revokes its object URL. The gardener chooses
whether and where to post. Physical-phone/Instagram acceptance is recorded
separately from the mocked browser handoff checks in `docs/browser-release-checks.md`. Top
right is a `.menu-corner` flex row of two labelled pills —
**Guide** (`btnGuide`, the tool guidebook, `js/guide.js`) and **Settings**
(`btnSettings`) — collapsing to bare 44px icons on SHEET, and on a phone
(under 768px wide) stacking them, Settings in the corner and the Guide below it
(`flex-direction:column-reverse`, since the markup keeps the desktop row's
Guide-then-Settings order). They share a row
rather than being positioned independently because the settings pill's width
depends on whether its label is showing, which is a text measurement no
`right:` can be written against.
**The title screen is a planted border** (0.9.98; the renderer is in §17).
The title, a tagline and the three entries are one column down the left on a
wide screen (`.menu-shell`, a grid whose footer takes the foot of the last row)
and stacked on SHEET. Each entry carries a picture of what it opens, drawn by
the app's own painters (`paintMenuArt`, screens.js): a small garden, stacked
once more than one is saved; a coneflower in its four seasons; and (0.9.173)
today's page of a desk calendar, its month and day read off the challenge's
`dailyDateKey`, with a plant from today's brief standing beside it in the
brief's season (`paintMenuDailyArt`, `menuDailyArtPlant`: in flower, a forb or
bulb, upright, never a tree or open-water plant). It is repainted from
`refreshMenuCards` and draws only when the day has turned or Fraunces has
arrived. It was a plan sheet of drift blobs, which read as a square of random
circles. **Each picture answers a hover, a press or keyboard focus** (0.9.183;
`MENU_ART`, `menuArtMotion`, `menuArtStep`, `startMenuSway`, `setMenuLift`,
`drawMenuDailyPage`): the stacked garden cards fan out and the top one lifts
(CSS alone, transforms on `.menu-art.stack`; hover only under `(hover:hover)`,
since a touch screen's hover sticks after a tap), a gust runs through the four
coneflowers and dies away (`paintMenuLibraryArt(sway)`, 1.15s, each season a
moment after the last), and today's calendar page lifts off the pad, its corner
curled up over tomorrow's, and settles when the pointer leaves
(`drawMenuDailyPage(lift)`, 190ms each way; the plant's `libCanvas` is kept in
`menuDailyArtState` so the page can be redrawn alone). A canvas is redrawn
only while its picture moves, at most every `FRAME_MS` (15), from `frame()`
behind one boolean (`menuArtMotion.active`); at rest, a lifted page held
included, nothing is drawn. Measured: 64 redraws for a gust, 12 for a lift, 0
while held; at 0 every painter is call for call the still picture (a test).
None with less motion (the CSS is under `:root:not([data-motion="reduce"])`),
and a picture moving when its screen goes away is put back at rest at once.
`ff-accel-check.cjs --menu` has a hover phase: the title canvas stayed
accelerated, the steps' median 0ms and p95 3ms in Firefox.
**The kid from the app icon peeks over Your gardens** (0.9.219; `.menu-peek`,
`swayPeekFlower`, `PEEK_SWAY_DEG`). The top of that button is his ledge: his box
ends on it and CLIPS there (a `clip-path` whose bottom inset is 0), so he rises
and ducks behind it and never shows below the button. The box is his HEAD: 670
px of the icon's 1044 px drawing from x 172, y 318, and the ledge is at y 904
of it, so `.8744` of his width shows. The tagline wraps beside him in the
original Fraunces, and its `min-height` reserves that band (the title block's
padding where the tagline is hidden; he is hidden under 520px tall). Three
wrappers, one movement each: he peeks up when the menu appears (a CSS
animation, replayed because a shown screen leaves `display:none`); he leans up
when Your gardens is hovered or focused and ducks while it is pressed
(`#btnDesign:hover~.menu-peek`, which is why he comes AFTER the buttons in the
markup); and his flower, a layer pivoting at the stem, leans up to about 6° in
the border's own gust at his place on the screen, written from `menuRender`
only on frames it draws and only when the angle moves a tenth of a degree
(about 22 writes a second). **He dresses for the border's season** (0.9.223;
`PEEK_ART`, `dressPeek`, `applyPeekArt`, `winkPeek`, `PEEK_WINK`, screens.js;
`icons/peek-*.webp`, twelve files, 203KB, all precached), from six drawings
she made on the icon's own canvas, his face on the same pixels in each: a sun
hat and the coneflower in bud in spring, sunglasses and the flower out in
summer, leaves in his hair and the flower gone to seed in fall, a knit hat and
snow on the seedhead in winter. Each season is a kid and a flower layer; spring
adds the HAT as a layer (what the hat drawing changed from the no-hat one), which
he lifts to Your gardens (from its right brim), and summer the GLASSES (what the
sunglasses drawing changed from the icon), which he lowers to look over them.
Her wink drawing changed only the eyes, so the wink is that patch over the face:
one patch for spring and fall, one cut round the winter hat and its hair, none
in summer. Every layer is ONE canvas (x 8 to 948, y 294 to 956 of the drawing:
wider for the brim, taller for the winter seedhead), set over the box by the
`.menu-peek img` rule, so nothing moves with the season; `img[hidden]` needs its
own `display:none`, since that rule says `display:block`. The tagline's
`max-width` keeps clear of the brim (23% of his width left of his head) in every
season, so the text does not reflow when the border turns. A season change
(`setMenuSeason` calls `dressPeek`) is a duck (`.peek-duck`, 240ms) and a change
behind the ledge; taking the class off restarts the peek-up, delay and all, and
a season asked for while he is down is the one he comes back in. With less
motion, or off the menu, the pictures simply change; the first dressing holds
the peek-up until they have loaded (`.peek-wait`). He winks on the border's own
frames, a few seconds after the menu appears and then every 16 to 30 seconds,
for 340ms. The layers were cut by a script that floods each flower from its
head and never past a cut across the stem (spring's cut is where the stem
leaves the HAT, and it keeps only pixels the hat drawing shows), clears the
faint dust her eraser left, and checks that the layers stack back into each
drawing: every season within a soft edge pixel. One curl of the no-hat drawing
pokes out beside the crown where the hat drawing has sky, and a layer cannot
hide what is under it, so the spring kid leaves that curl out (383 pixels,
showing only as a missing curl while the hat is lifted). None of the motion
with less motion. He is decoration: `aria-hidden`, empty alt, no pointer.
Firefox kept the title canvas accelerated (`ff-accel-check --menu`, 578
frames), and WebKit draws every season's layers in place. A
**key** (`#menuKey`) names the six plants that carry most of the border, each
row opening the Plant Library at that plant (`openPlantLibraryAt`), beside four
season dots that turn the border by hand (`setMenuSeason`; the choice is
written to `hortus:menuSeasonIdx`, so the next visit carries on from it).
**The season turns on its own, not on Back** (0.9.121; `menuSeasonTurn`,
`MENU_BORDER.TURN_MS` 90s): a launch starts on the season after the last one
shown (`advanceMenuSeason`, from `init` only), then the border turns after each
90 seconds a finished border has been on screen (not covered, not planting or
fading, a hidden tab's gap counted as a quarter second). A dot press holds that
season for the rest of the visit (`menuSeasonHeld`), and reduced motion turns
nothing. `show('menuScreen')` advanced the season from June 2026, so every Back
from Your gardens, the Library, Daily or the Guide was a whole replant; it now
only restores the season's own plants after the New garden page's style
preview (`menuSeasonOwnScheme`), which plants nothing on a plain Back. The
key sits in the screen's corner on a wide window, folds to one line under
1180px, and on SHEET is a row of the column's own grid, so a short phone
scrolls instead of laying it over the entries; `.menu-shell` is therefore NOT
positioned. The title's italic word and eyebrow take the season's `accent`
(`--menu-accent`). No menu chrome uses `backdrop-filter`: a blurred plate over
an animating canvas is re-blurred every frame, and there are five plates.
**The three screens the menu opens share one header** (0.9.108; `.page-head`,
`.page-back`, `.page-title`, `.page-sub`, styles.css): the way back at the top
left, the screen's name in the title face, and one 13px line under it saying
what is here (a count, a date). Back was a text link at the foot of Your gardens
and the daily challenge and a chevron at the head of the Library, so leaving
meant looking in a different place on each. It is a labelled pill on DOCK and a
44px circle on SHEET, its label clipped and never `display:none`. Escape leaves
the two panels as it leaves the Library (input.js, above the hidden-HUD guard,
after a confirm has had its turn). **The tool guidebook has that header as
well** (0.9.109; `guideHeadText`, `renderGuideHead`, guide.js). It had a square
chevron that existed only on a phone's tool page, a title clipped away on a
phone, and a text link at the far right as the way out, so leaving meant the
right edge there and the left edge everywhere else. There is one back control
(`#btnGuideBack`; `#btnGuideClose` is gone): on DOCK and on a phone's contents
list it leaves, and its label says where to, Menu or Garden (`guideFrom`); on a
phone's tool page it goes back to the list. The title is the guidebook's name
over a count of its tools, or on a phone's tool page the tool over its chapter.
`guideHeadText` is pure for the reason `libraryHeadText` is. The old
`.library-back` and `.library-head-title` rules went with it. `.page-sub .daily-theme` is styled with
`.page-sub` and not with the daily rules, because its phone override has to
come after it. **A pane that scrolls must be POSITIONED** (`.library-list`,
`.library-detail`, `.page-panel`, `.daily-panel`): `.sr-only` is
`position:absolute`, and inside a scroller that is not its containing block it
is not clipped by that scroller, so a plant card's "opens in a new tab" label
made the whole Library screen scroll past its own end, by 15px with the
two-column card at 1280x720 and by the card's full height before it. The check
is `#libraryScreen.scrollHeight===clientHeight` in a browser. A dev-only
**Plant Creator** (`dev/plant-creator.html`, opened directly, not linked from the
game) loads the real `plants.js` + game modules to author `PLANTS` entries with
a live `drawPlant` preview.

**There is one mode: the planner.** `game.gameMode` is gone, and with it the
avatar **Story Mode** and the read-only **Visit** stroll that was its last
living user (Aug 2026 — see `docs/direction.md` for the why). Removed wholesale:
`drawCritter`/`COATS`/`game.char` and the character creator, tile-to-tile
movement (`tryMove`/`stepMove`/`followPath`/`pathTarget`/`game.px,py,tx,ty`),
`canStand`/`safeSpawn`, door-sleep (`doSleep`, `ENABLE_HOUSE_SLEEP`), WASD
movement keys, and `game.visiting` with its `body.visiting` chrome-hiding CSS.
**Multiplayer went next (Aug 2026)**: the shared-garden lobby and code screen,
`hostWorld`/`joinWorld`/`pollWorld`/`mergeMap`, the eight `sync*Out` flushes and
`syncToolLayer`, `pushHouse`/`pushBuildings`, presence, `game.code`/`playerId`,
and the `shared` flag on `sGet`/`sSet`. **The cat and dog came back as
decoration** — see `game.pets` in §12a; the art is the old `drawCritter`
resolved to a resting pose, and that is all that survives of the avatar. It had never worked across devices —
only between tabs of one browser — and it was the reason `GAME_LAYERS` carried
a `sync` hook, every gesture ended in a fan-out of eight flushes, and
`game.mode` was a string. **`game.mode` is now `game.inGarden`, a boolean**: the
only question left was whether a garden is open. The one thing `syncToolLayer`
did besides sync was fire `hapticFeedback('place')`, so its call sites call that
directly and the once-per-completed-gesture haptic rule is unchanged.
**Legacy story saves open in the planner** — `loadSolo` ignores the blob's
`mode` (still written as `'design'` so an older build reads a new save sanely),
and the garden keeps whatever house and plants it had. The renderer's camera does
not FOLLOW anything: `snapCam` centres on the plot and runs only on
`enterGarden`/`rotateView`. (Fit and the zoom steps do ease, over 240ms, toward
a camera worked out once: §11i.) **A garden opens where it was left, or fitted**
(0.9.29): `enterGarden` puts back the saved view (`blob.view`, `{x,y,z}` — the
world point at the centre of the clear canvas plus `userZoom`, via
`gardenViewNow`/`restoreGardenView`, view.js) and otherwise calls `fitPlot`. It
used to open at 100% on the plot's centre every time, a new garden with its
corners cropped and a reopened one wherever the gardener had NOT been working. A
world point and the user zoom are what survive a different screen; camera pixels
are not, and a view well off the plot is refused for the fitted default. **`game.actX`/`actY` is what the movement target
became** — simply the tile the last tap or E keypress addressed, drawn as the
cream cursor diamond.
Panning: two fingers on touch; on PC, middle-mouse drag or
hold Space + drag (`panDrag`). Rotate is the R key or the ⟳ button
(two-finger twist was removed — it fought the pan/zoom gesture). **Undo/redo**
(`undoStack`/`redoStack`, buttons + Ctrl/Cmd-Z, redo via Ctrl/Cmd-Shift-Z
or Ctrl/Cmd-Y): a gesture snapshots plants+bulbs+terrain+houses+fences on
pointerdown (`beginUndo`) and commits it on pointerup only if state
changed (`commitUndo`); discrete actions use `withUndo`. `pushUndo` records
the pre-action snapshot and clears the redo chain; `doUndo`/`doRedo` shuttle
snapshots between the two stacks via `applySnapshot`. Both reset per garden,
capped at 30.

Public app name: **SeedHead Garden Design**. iPhone home-screen label:
**SeedHead**. The menu wordmark is `Seed<em>Head</em>` on one line, the italic
word taking the season's accent as "Prairie" did. **The app was Pocket Prairie
until 0.9.173**, and three things keep that name on purpose, because changing
them breaks something that already exists: `pocketPrairie:1`, the marker every
garden FILE carries (`gardenFileProblem`, `shareCurrentGarden`; every file
shared before the rename has it, and older builds look for it, so a new export
keeps writing it); the stored preference key `pocketprairie:libraryOpen`; and
the service worker, which names its cache `seedhead-v<version>` and still
retires `pocket-prairie-v*` caches on activate (`RETIRED_PREFIXES`), or a
returning visitor would keep the last Pocket Prairie shell in storage for good.
Exports are now `<name>.seedhead.json`; import takes any `.json`. The dev
fixtures in `dev/test-gardens/` keep their `.prairie.json` names. A test
(`the app is called SeedHead wherever a person reads its name`) holds the page,
the manifest, the three static pages and every string in the modules to it.

The game is plain HTML/CSS/JS — `index.html` (markup) and `styles.css` at the
repo root, and all the JavaScript under `js/`: `plants.js` (species data) plus
the game logic, split for navigability across ordered app modules: `core.js`,
`draw.js`, `world.js`, `view.js`, `renderer.js`, `commands.js`, `input.js`,
`io.js`, `collections.js`, `ui.js`, `tray.js`, `photos.js`, `library.js`,
`guide.js`, `screens.js` — with no build step,
no npm dependencies, no framework. **Nothing loads over the network** — the
typefaces are self-hosted under `fonts/` (Fraunces and IBM Plex Sans, both SIL
OFL 1.1, licences shipped alongside), and a **service worker** (`sw.js`)
precaches the whole 1.7MB shell, so the app runs entirely offline and makes zero
third-party requests. That is three things at once: an installed app that needed
a network to look right was not an app; a render-blocking round trip sat in front
of every cold start; and a CDN that sees the user's IP is a third-party data
disclosure on both store privacy labels, for an app that otherwise collects
nothing. Google serves **one variable file per family per subset** — the three
weights the old CDN request named were byte-identical downloads (checksum
verified), so twelve files collapse to four and 606KB to 208KB, and `styles.css`
declares the real weight *range* rather than static instances (weight 650 now
renders true instead of snapping to 700). **The version lives in THREE files and nothing but a test connects them**:
`APP_VERSION` in `js/core.js`, `version` in `package.json`, and a hand-kept
`VERSION` literal at the top of `sw.js` that names the cache. Bumping the
first two and not `sw.js` leaves that script **byte-identical**, and the
browser's service-worker update check compares exactly those bytes — so no
new worker installs, the old cache is never retired, and every returning
visitor keeps being served the previous build indefinitely. That is not
hypothetical: 0.6.5 and 0.6.6 both shipped that way and neither reached the
live site. It has to be a copy — a worker cannot `importScripts` js/core.js
(that file touches `document` at load), and moving the constant into a file
`sw.js` imports would defeat the byte comparison that triggers the update in
the first place. The test `the service worker ships the version it was built
with` pins all three, and also pins the other half of the same footgun: every
script `index.html` loads must appear in `PRECACHE`, or a bump ships an app
that works online and is half-missing offline. `sw.js` deliberately does **not**
`skipWaiting()` ON INSTALL — a new worker taking over a running tab would let a
session that started on one build fetch assets from the next, and this app holds
a garden in memory for the whole session. **But "it takes effect on the next
visit" was an assumption that only held on a desktop.** A waiting worker
activates when every client on the origin is gone, and on a phone that can
simply never happen: an installed PWA's web view survives being swiped out of
the app switcher, any Safari tab left open on the origin is another client, and
a PWA is resumed rather than navigated so the update check itself fires rarely.
Observed: a phone pinned on an old build across several shipped versions while
the same commits were live and fine on a desktop the whole time — the two-caches
state below, entered permanently rather than for a session.
So the takeover is **message-driven**: `watchForAppUpdate` (screens.js) notices
`registration.waiting`, `#updateBar` offers it, and only once the gardener
accepts does the page post `SKIP_WAITING` and reload on `controllerchange`. The
invariant is intact — no session ever silently mixes two builds — and the update
stops waiting for a moment that never comes. It is a dismissible bar and never a
modal, because an update is neither urgent nor destructive. `registration.update()`
also runs on `visibilitychange` (throttled to a minute) so a resumed PWA actually
checks. Verified end to end in a browser: a first visit offers nothing; a new
build while the client stays open gives waiting + two caches + the offer;
accepting takes over, reloads and leaves one cache; dismissing leaves the old
build running with the update still waiting. A test asserts the single
`skipWaiting()` sits in the message handler and not in `install`. The modules share one global scope (plain
`<script>` tags, no bundler), so **load order matters**: `index.html` loads
`js/plants.js` first, then the modules in the order above — keep that order. Function declarations hoist only *within* a
file, so the bottom-of-file button wiring and `init` live in `screens.js` (last,
after everything is defined), and no earlier module may *call* a later module's
function at load time (cross-file calls inside function bodies are fine — they
run after every script has loaded). Each module begins with `'use strict';`
(it's per-script). `git`-blame note: these were one `game.js` until the
mid-2026 split — a clean cut, no logic moved.

**Planting schemes** (`SCHEME_LAYERS`, world.js) let one garden hold several
plantings over a single shared site plan. A scheme owns only `plants` + `bulbs`;
every other layer in `GAME_LAYERS` — terrain, elevation, fences, lights,
firepits, boulders, pets, pots, seats, houses, buildings — plus `game.underlay`
is shared and stored once. Terrain is deliberately NOT per-scheme: it would invalidate the
ground bake and `terrainLoopCache` on every comparison, and keeping it shared is
what makes a switch cost one `buildScene()` (measured 8.6ms vs 9.1ms for a
single plant edit on a 549-plant stress garden; a terrain edit is 101ms).
See §13a.

## Run / test

- Open `index.html` in a browser, or serve the folder to avoid file:// quirks:
  `npx http-server -c-1`. The preview panel
  runs the same server via `.claude/launch.json`, which uses `autoPort` (the
  harness assigns a free port) rather than a hard-coded `-p`, so it doesn't
  collide with anything already holding 8642.
- **The service worker caches aggressively, which will bite you while
  developing.** `sw.js` is cache-first for every static asset, so an edit to a
  module can appear not to have happened. During a session use the browser's
  "Bypass for network"/"Update on reload" devtools toggle, or unregister the
  worker. `http-server -c-1` disables *HTTP* caching only — it has no effect on
  the service worker's own cache.
- **Verifying offline for real**: load the app, then stop the server and reload.
  It should boot fully — all 16 modules, both typefaces, and any saved garden
  out of IndexedDB. That is the only check that actually proves the precache
  list is complete; a green `caches.keys()` does not. Note that `fetch()`
  SUCCEEDING with the server down is not evidence the server is up — the worker
  is serving it, which is the whole point. Probe a URL that is *not* precached:
  if that fails while `js/core.js` returns 200, the worker is doing its job.
- **A version bump does not take effect in the tab that installs it.** `sw.js`
  deliberately omits `skipWaiting()`, so a new worker precaches and then sits in
  `waiting` until every client on the origin is gone. Mid-session you will see
  two caches and the OLD one still serving; that is correct, not a bug. Reading
  `caches.keys()[0]` during that window inspects the stale cache and will
  convince you the precache failed.
- `node dev/make-demo-garden.js` regenerates `demo-garden.json` (see
  `docs/demo-garden.md`). Prefer authoring the demo garden by hand in the app
  and exporting over the top of it — the generator exists so the file can be
  rebuilt, not because arithmetic plants a better garden.
- `node dev/make-test-gardens.cjs` builds the four LARGE test gardens into
  `dev/test-gardens/` (0.9.171): a 69 ft woodland, a 93 ft shrub border, a
  quarter-acre arboretum and a 140 ft estate (131 trees, 485 shrubs, 4,000
  perennials). They are designed gardens, not `stressGarden()`'s random scatter:
  drifts of one species, shrubs in groups under trees, a hedge, a pergola, lights,
  planted through the app's own `placePlantAt` so every placement rule applies.
  Ordinary exported files: import one through Your gardens, or hand one to a bench
  with `--garden`. Seeded, so a rebuild that changes no code changes no file.
  **Use them for anything about scale**: the demo garden and a 31x31 plot cannot
  show a cost that follows the number of plants (the 0.9.171 list below was
  invisible on both). The generator marks the tree and shrub indexes as seen
  after a perennial edit and writes trees directly, or ten thousand placements
  through `placePlantAt` took minutes.
- `node dev/webkit-check.cjs [--garden file] [--query atlas=1]` runs a whole
  session in WEBKIT and fails if anything throws (0.9.172). Safari and every
  browser on an iPad or iPhone are WebKit, where a sprite is a `<canvas>` and
  not an ImageBitmap, so baking, retiring and emptying canvases, the season-fade
  snapshot, the wash surfaces and what quitting hands back run only there; every
  other browser test is Chromium, and one tool is Firefox. It opens a garden,
  turns night on, rotates, zooms, looks at the bees and a pet's flick by day
  (§11j), holds fast-forward, skips four seasons, plants,
  undoes, erases a sweep (whose ghosts draw from the canvas sprites, §11h), quits
  to the menu and opens the garden again. It fails on a page error,
  an error-log entry, the crash panel, a clump without its own sprite at a
  reveal, or anything the garden still holds at the menu. **It is not an iPad**:
  Playwright's desktop WebKit rasterises in software, so its frame times say
  nothing about a device (a 350-plant garden pans at 9fps in it), it has no
  canvas-memory ceiling, and it cannot reproduce an out-of-memory reload. It
  needs Playwright's WebKit build (`npx playwright install webkit`, or the zip
  unpacked into `%LOCALAPPDATA%/ms-playwright/webkit-<rev>` beside an empty
  `INSTALLATION_COMPLETE`); it sets `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS`,
  because the host check wants a second download on Windows. Playwright cannot
  drive the SYSTEM Firefox (it wants its own build), which is why the Firefox
  tools spawn it on a throwaway profile themselves.
- `node dev/ff-bench.cjs` measures the plant sprite cache while time is HELD
  forward — the one gesture that stresses it, and the one `perfBench` and
  `drawProfile` cannot see, because neither moves the clock and the cache is
  keyed on growth and bloom buckets read off it. Under fast-forward a game day
  passes every 500ms, so those buckets churn ~40x faster than in play. Reports
  a sprites-vs-procedural A/B, per-season bake rate and reuse, and whether a
  sustained hold DRIFTS. Defaults to `demo-garden.json` on desktop and phone
  viewports; `--stress` packs a quarter acre, `--garden` takes an exported
  file, `--years`/`--profile`/`--json` do the obvious. Measured on the demo
  garden (0.9.88, Edge 157, four game years): **11-12x faster than procedural,
  2-7ms a frame, no drift**, cache peaking at 15MB on desktop and 33MB on the
  phone viewport, of the 48MB budget. **It flushes through a 1x1
  `willReadFrequently` canvas, never with `getImageData` on `cnv`**, and it
  refuses a run whose garden canvas changes mode under it: a frame that bakes
  nothing, timed every chunk, past 6x its first reading and 30ms over it.
  Reading `cnv` back is what Chrome watches. A 2D canvas without `willReadFrequently` drops
  to the CPU on its second readback, and after about 100 such drops in one page
  it stays there (Blink's `kFallbackToCPUAfterReadbacks` 2 and
  `kDisableAccelerationThreshold` 100); on the CPU every GPU-backed sprite
  bitmap is read back on every blit, about 0.5ms each. The bench used to flush
  with `cnv.getImageData` once a chunk, so every long hold went from 2-9ms to
  190-290ms a frame at its 101st read, around game day 190 of a 3-year run and
  worse than procedural: it looked like the sprite cache collapsing late in a
  hold, and it was the bench (Nov 2026). The clock was not involved (frozen, it
  still flipped on the 101st read), a bare page with no app code does the same,
  and the app's own loop held fast-forward for 28,000 frames to game day 510 at
  an unchanged 8.6ms, since nothing a gardener does reads that canvas back.
  `toBlob`, `toDataURL` and `createImageBitmap` do not count. Any instrument
  that reads the garden canvas in a loop has the same trap: see the `dbg.flush`
  note in §11.
  Watch `evictMB`: eviction only ever discards sprites not drawn last frame, so
  that column reaching 0 while `cacheMB` sits over budget is the documented
  failure shape (the whole working set on screen, eviction unable to act in the
  one situation it exists for) — `--stress` reproduces it at 115MB of a 48MB
  budget. **It REFUSES to report on a degenerate viewport**, which is the whole
  reason it exists as a tool rather than a console snippet: an editor's embedded
  browser pane can collapse to a 1x1 canvas with `innerWidth` 0 while hidden, and
  the cull then rejects all but a handful of plants — that environment reported a
  confident 43MB and 31ms/frame for a garden that really measures 1.65ms. A
  plausible wrong number is worse than none.
- `node dev/cultivar-size.cjs <species> <heightIn> <spreadIn> [...]` prints the
  `h`/`cw` a woody cultivar of that real size must carry to sit on its species'
  drawn-size curve (see "Cultivar definitions are sparse overrides"). Author a
  sized tree or shrub cultivar from its real dimensions through this, never by
  eye. `dev/woody-cultivar-review.html` shows every woody cultivar in four
  seasons, true-scale lineups beside its species, and a real-pixel sprite-edge
  check (`?check`, `&art=0` for Classic). Every review page copies each sprite
  onto a scratch canvas to read it: sprites have been ImageBitmaps since 0.9.38,
  which have no `getContext`, and calling it threw on every older page until
  they were changed to match.
- `dev/afterbloom-review.html` draws a plant through one year, a column every
  few garden days, the way the garden draws it off the clock: the page to open
  for anything about WHEN a flower or seedhead stands (§14c2). `?ab=1` puts the
  pre-0.9.159 behaviour above each strip, `?only=key,key:cultivar` picks the
  plants, `?sheet=1` is a contact sheet of every species that carries a
  seedhead, as the Plant Library draws it.
- `node dev/plant-blit-bench.cjs` splits the plant sprite pass into BAKING and
  BLITTING, which the `draw` phase and a profile's `drawPlantMaybeCached` share
  as one number while wanting opposite fixes — baking is driven by how fast the
  growth/bloom buckets churn, blitting by pixels composited. Measured on a
  326-plant garden in Firefox 155 at 1700x959: **blitting dominates and baking
  is nearly free** (0.2-0.7ms a frame), so bake frequency is not the lever it
  looks like. The **Established preview costs 2.3x Today** (76 vs 33us a blit,
  18.8MB of cache against 5.9MB) because mature plants are simply bigger
  sprites — and Established is the default every garden opens in. The **wind is
  ~30% of the blit**, because the shear makes every blit a resampling blit.
  **Three savings were measured and all three REJECTED** — recorded so nobody
  re-derives them. *Trimming the transparent padding*: the ink audit says only
  7-11% of a sprite's pixels are drawn, which looks like a huge win and is not
  one, because the transparency is INTERSTITIAL (the gaps between grass blades)
  rather than a border, so the ink's bounding box is the sprite's own box and
  there is nothing to crop. *Dropping the wind shear*: ~30% of the blit, and it
  is the wind. *`imageSmoothingEnabled=false`*: much the biggest lever — 2.3x
  off the blit, 27% off the frame, since a sheared `drawImage` is the only
  resampling in the pass — but against a frozen wind with a clean 0% control it
  changes **5.7-6.1% of the frame's pixels at a max of 58-59/255**, and it is
  worse in motion than that static figure looks, because nearest-neighbour snaps
  each row of a sheared sprite to a whole pixel and the stair-steps then crawl
  as the wind moves. The tool also refuses a window that is not really
  rasterising: an occluded one reported **2.0us a blit where three careful runs
  of the same build report 76us**, so it prints ns/px for a full-screen fill and
  says so when that is impossibly cheap.
- `node dev/wash-verify.cjs` proves a `SEASON_WASH.mode` change costs less and
  looks the same, by driving the REAL app in system Firefox AND Chrome (a
  throwaway profile each, service worker disabled in the served markup) and
  diffing whole frames. Its bar is a CONTROL — the same mode photographed twice
  — not zero: a GPU canvas is not bit-deterministic, so Chrome's own control is
  18% of pixels at ±3/255 and an arm at or under that is the same picture drawn
  again. Decide on the FRAME column; the per-pass one flushes between fills,
  which is free in software and stalls a GPU pipeline. Freeze `t` if you extend
  it — `render` derives the wind `sway` from its timestamp.
- `node dev/ff-accel-check.cjs [--garden file]` asks the one question no other
  test can: does FIREFOX keep the garden canvas on the GPU? Every other browser
  test runs Chromium, where the failure does not exist. It drives a garden
  through open, pan, fast-forward, a Skip and night, and uses the JS cost of
  `drawSeasonSky` as the probe — ~0ms while the canvas is remote (only
  recorded), several ms once Firefox has demoted it to a local software canvas
  (rasterised on the spot). Exits 1 naming the frame it happened on. On
  0.9.37 it reports demotion at frame #10 and ~12fps throughout on a
  261-plant garden at 2130x1259; on 0.9.38, 158-165fps and no demotion. Run
  it on any change to how sprites or other surfaces are made or drawn, with a
  garden heavy enough that the sprite governor engages and a window the size
  you use. The rule it guards is in §11 (the sprite-bitmap note). Read a
  `DEMOTED` line against the phases after it: on one 270-plant garden it names a
  single fast-forward frame in 0.9.73 and 0.9.74 alike, while every later phase holds
  ~160fps with a probe of 0ms, which is not a canvas that went to software for good.
  It prints how many frames were over the line and in which phases, which is how
  to tell a spike from a demotion: one run of 0.9.183 named a single `lights`
  frame, and the next run, and the base build, stayed accelerated throughout.
  A last `visitors` phase goes back to midsummer by day, zoomed in over the
  flowers, with a pet's flick forced into it (§11j).
  **`--menu` asks the same of the title screen**, whose border is ~200 clump
  sprites blitted every frame onto a canvas of its own (§17). There the probe is
  the JS cost of a whole `menuRender` across all four seasons, and in Winter the
  cost of each draw of the falling snow layer (`snowStep`, 0.9.121); `--menu
  --canvases` bakes the sprites as canvases and must report DEMOTED, which is
  how to tell the probe still works. Run it on any change to how the border's
  images are made or drawn. Its last phase plays the entries' pictures' hover
  motion (`menuArtStep`) eight times and reports what a step costs.
- `node dev/far-verify.cjs [--garden file] [--soft] [--headed]` asks whether the
  kept picture of the planting (`FAR`, §11's shared-looks note) shows what the
  entity pass would draw. It walks a garden through what changes the planting
  (planting, erasing, undo, a path, the lights, two season skips, both lenses, a
  hidden layer, a turn, zooms, half a garden day) and after each draws one frame
  with the picture and one with the pass, the wind level (`render` at a `t`
  where the sway is 0, since the picture is baked with none), each until two
  draws match. The bar is a CONTROL, the pass against itself half a pixel over
  each way, because the picture is set down on whole device pixels; an edit
  step is also compared inside the screen box of the tiles it touched, where
  one stale plant is all of the pixels and not a few of a frame. On the demo
  garden it forces the picture on (`HI_MS` 0, never letting go), and the app's
  own frames between steps hold it, so a step that should have rebaked it and
  did not shows the old one. **Its first cut rebuilt the picture for every
  comparison and could not fail**: check it against a deliberate break (an edit
  that does not rebake fails three steps; the picture two pixels over fails all
  twenty). It fails if the picture was never used.
- `node dev/ground-verify.cjs` is the gate on the ground bake's PARTIAL paths
  (§11): a pan re-bakes only the band that came into view and an edit only the
  viewport, so this asks whether either still draws the ground a full bake
  would. It tests the one invariant that matters — the canvas claims to be a
  bake at `(groundCamX, groundCamY)`, so it bakes there for real and diffs —
  because comparing against a bake at the LIVE camera tests the stale-blit
  margin instead, which is deliberate behaviour and reported every arm as a
  failure. It diffs the GROUND CANVAS, not the frame: the plant cache bakes on a
  per-frame budget, so two frames of one scene legitimately differ and that
  noise would swamp this. Its bar is a CONTROL, not zero — two full bakes half a
  device pixel apart, which is what the rounded shift is allowed to cost.
  Arms: single scrolls at many offsets, chains of 12/40/200 (drift is what a
  per-step test cannot see), a reversing drag, formal edges, a furnished garden
  with terraces and faced walls, and the edit path including "an edit then a
  pan must bake in FULL". `--engine firefox` for the other rasteriser, `--garden`
  for an exported file. It runs at 100% zoom and refuses a run with under 20
  scrolls: a garden opens fitted since 0.9.29, where its pans stayed inside the
  margin and every arm compared a bake with itself and passed, so for a long stretch
  it was not testing the scrolled bake at all. An arm fails on more than 8 pixels
  over the bar rather than on its max. Pixels compare PREMULTIPLIED: `getImageData`
  divides colour by alpha, so two invisible pixels of alpha 3 and 4 read 64 levels
  apart, which is what the old 128s at the plot's corner were. **The edit walk** makes
  ~120 real edits (add, erase, repaint, hole, stamp, edging, water; two rotations,
  formal, a chain) and compares the WHOLE canvas with a full bake after each, against
  a bar of 32 since a same-camera repaint has nothing to excuse a difference; a row
  counts pixels `outside` the rectangle apart, the failure that matters. `--soft`
  rasterises in software, where a difference cannot be the GPU's noise.
- `node dev/ground-zoom-verify.cjs [--garden file] [--gpu] [--headed] [--trace]`
  is `ground-verify`'s invariant asked of the pictures a ZOOM swaps in on a big
  plot (§11, "A zoom on a big plot"): the ground canvas claims to be a bake at
  (groundZoom, groundCamX, groundCamY), so it bakes there for real and diffs.
  Four arms: the whole-plot ground `kept` as a zoom in replaced it and swapped
  back in on the way out, a picture `chased` behind a zoom in, the whole-plot
  picture baked while `idle`, and one `started` as a zoom out began. It also
  holds every frame of each zoom out to no ground missing, and counts full
  bakes inside the gestures. `ground-verify` cannot reach any of this: it runs
  at 100% on a small plot, where none of it engages. Default garden the estate
  test garden; it refuses a plot under the limit. **It rasterises in SOFTWARE
  unless told `--gpu`**: the three ground canvases change places, and an
  accelerated canvas moves to the CPU on its second readback, so on the GPU a
  picture was compared with one drawn by another rasteriser (the same bake
  twice read 20% of pixels apart; in software, 0). The reference bake is the
  app's own, made as a kept frame is (`game.photo`), where nothing stands in.
  A job behind a gesture needs frames to land, so its simulated wheel gives
  each tick several; with two a tick no chase was ever adopted and the arms
  reported "not kept" for a gesture no hand could make.
- `node dev/perf-audit.cjs --profile phone --engine chrome` drives the real app
  at a real viewport and reports where a frame goes (`--garden
  dev/test-gardens/woodland.prairie.json` takes any garden file in the repo, of
  any size). `--only view` runs the
  view changes alone (§11i) and `--only compare --ab-old <renderer.js>` the comparison
  controls against an eased Fit, plus an idle-frame A/B against an older build's
  entity-pass functions (§11i, the lens note). Two halves, deliberately:
  **live**, where the app's own rAF loop draws and the probe only supplies input
  (camera, zoom ticks, brush stamps) — the honest end-to-end number, since it
  includes `shouldRenderGarden`, `updateHUD`, the compositor and the
  backdrop-filter recomposite, none of which a hand-called `render()` can see;
  and **pinned**, where the loop is stopped (`crashed=true`) for `drawProfile`,
  `perfBench` and the micro-benchmarks. **The loop MUST be off for those** — two
  renders a vsync is queue pressure, and measuring with the app still drawing
  reported a 33ms selection frame whose own phases summed to 2.6ms.
  Profiles under 520px wide run in an exactly-sized IFRAME, because Chrome
  refuses a window narrower than ~500px and a "phone" profile silently came out
  500x394 landscape. Read the **rAF gap**, not the JS: the ground bake's cost is
  almost entirely outside every phase timer.
  **Its pinned half flushes through a 1x1 CPU canvas** (0.9.123), as
  `ff-bench.cjs` does and `plant-blit-bench.cjs` now does too. Both read the
  garden canvas itself back until then, which is the trap the ff-bench note
  above records: past about a hundred reads Chrome keeps that canvas on the
  CPU, so whatever they printed after that described a canvas no gardener has.
  A test holds all three tools to the scratch canvas.
  **It finishes on any garden** (0.9.191). It did everything and reported once,
  under a flat 420 s, and "the shrub border outruns its timeout at the phone
  profile" stood in this file for months as if it were about size. Three
  things, found by making it say where it was. *The app's `drawProfile` flushed
  by reading the garden canvas itself*, about fifty times a call, and the audit
  calls it twice: past a hundred reads Chrome keeps that canvas on the CPU, and
  on that garden every frame after it took 7 SECONDS to rasterise (4ms of
  script, 7,200ms in the flush), through 132 frames of the wash arms. It
  flushes through a 1x1 scratch canvas now, and the tools' test holds it to
  that with them. Read a "too slow on this garden" as a question about the
  instrument first. *Several sections cost by the plant*: a dozen micro-probes
  ran 30 warm and 30 timed calls whatever one cost, live scenarios a fixed
  number of frames at whatever rate the garden drew, and the sprites-off
  profile redraws every plant procedurally some eighty times (a procedural
  frame is 6.4 s on 16,000 plants). Every section is now bounded by TIME as
  well as count: a micro-probe stops at 400ms (the clock read between batches
  that grow, so a 1us probe is not timing `performance.now`), a live scenario at
  10 s, an event at 6 s, the profiles take the frames and rounds that fit 45 s
  at what a PASS frame costs here, and the sprites-off one is skipped with a
  note past 3 s a frame. A section cut short says so. *It started timing 1.2 s
  after `enterWorld`*, with a big garden still being prepared behind its cover,
  so its first scenarios read 160fps off an empty frame; it waits for the
  opening to finish. And the limit is a STALL: each section reports as it ends
  (stderr; `--quiet`), `--stall <s>` (300) with nothing finishing ends the run,
  under `--timeout <s>` (3600); a stalled run still writes what it had, marked
  `partial` and naming the section, and exits 1. `--headless` runs it with no
  window, to check the tool itself (a software raster's numbers, not a
  window's). Whole run, headless: demo garden 40 s, the shrub border at the
  phone profile 67 s, a 16,000-plant garden 90 s; the last two used to time out.
- **Source files are text, and a test holds them to it** (0.9.123).
  `js/tray.js` carried a raw NUL byte inside a string literal (a separator in
  `verifyTrayCache`). It ran, and it made `grep` and ripgrep treat the app's
  largest module as a binary file: a search across `js/` printed "Binary file
  js/tray.js matches" or nothing, for everything in it. Spell a control
  character as an escape (`'\0'`).
- **Audits that find nothing are worth recording too** (`docs/perf-findings.md`,
  2026-11-17). A soak in headed Chrome, reading DOM nodes, listeners and the
  heap after a forced GC on each cycle: six kinds of session (garden to menu
  and back, every dialog, pan/zoom/rotate, a year of Skips, planting with
  undo, the Library and the guidebook) leave nodes and listeners flat, and
  the heap levels off after about ten garden round trips. The Library's 811
  rows are built once (7,754 nodes) and kept, on purpose. A
  `getBoundingClientRect` per pointermove (`canvasViewportRect`) is 7us with
  no forced layout behind it, so it is not worth caching.
- **The drivers that launch a real browser close it by its PROFILE PATH**
  (`dev/close-test-browser.cjs`, used by perf-audit, ground-verify,
  wash-verify, plant-blit-bench and ff-accel-check). `child.kill()` is not enough on Windows:
  `firefox.exe` starts through a launcher stub that exits at once, so the PID a
  tool spawned is not the browser, and every Firefox run used to leave its
  window open with the app still rendering. A session of runs left ten-plus of
  them going, several in Firefox's software fallback pinning a core each, and
  every measurement after the first shared the machine with them; that load
  invented a finding (a sprite-cache "cliff" a clean re-run showed was not
  there). Each tool now also closes anything a crashed earlier run of the same
  tool left on its own profile prefix before it launches. When measuring by
  hand, check first: display pacing that drifts from the monitor's refresh
  (8ms instead of 6.1 at 164Hz) was the tell.
- Live deployment: GitHub Pages serves `master` as-is at
  <https://kvschin.github.io/PerenialDesignKK/> — every push to `master`
  redeploys automatically (no build step, nothing to configure).
- After edits, run `node --check <module>.js` on the file(s) you touched to
  catch syntax errors before reloading the browser.
- Browser release checks: `npm run test:browser` runs `tests/browser-release.cjs`
  with an existing Playwright/Chromium installation, isolated browser contexts,
  and a temporary loopback server. It covers separate-script startup, real
  IndexedDB autosave/reopening, offline boot with the server stopped, and
  dismissing/accepting a waiting update at root and project-subpath URLs.
  Synthetic build labels are applied only to HTTP responses; app files and
  personal browser storage stay untouched. No dependencies are downloaded.
  `docs/browser-release-checks.md` documents prerequisites, artifacts, limits,
  and the physical-device checklist. Run it alongside the Node suite before
  release; the two suites establish different behavior.
  **The portrait check's old intermittent failure was GPU rasterisation, not
  app state (fixed 0.9.41).** From at least 0.9.34 "Portrait depends on editing
  camera, preview or hidden layers" failed in ~30% of runs, never in the desktop
  profile. Bisecting the steps before it, it needed a saved garden reopened on
  a fresh page just before the check (0 of 10 without that, 2-4 of 10 with it),
  so that garden's opening bake is still running when the check starts. The
  first capture then differed from the next two by the SAME
  17 isolated pixels (up to 17/255, over eleven species), while every
  JavaScript input was identical: scene, every `drawPlant` argument, plant
  definitions, the full canvas command stream. Chrome's accelerated canvas is
  not bit-exact from draw to draw; how it rasterises depends on what the GPU
  process was just doing. Measured with a lean harness: entities alone on an
  accelerated canvas, 3 of 16 differ; on a software one, 0 of 16; the whole
  portrait in software, 0 of 20; `--disable-gpu`, 0 of 12. The portrait now
  draws on a `willReadFrequently` canvas and paints its season wash directly
  (§16). **Making only the canvas software was tried first and still failed**:
  the baked sun/vignette wash surfaces are accelerated canvases composited into
  it. Two diagnostic traps: a `getImageData` probe mid-draw pushes Chrome's
  canvas onto another raster path, and ANY wrapper on the context's calls
  (logging, hashing, even a proxy on 40 plants) made the failure vanish
  (0 of 48 runs), apparently by changing timing. Prove "the calls were
  identical" with a probe that does not touch the context: argument logs,
  PNGs exported after the draw, and ablating stages.
- **Testing a snapshot outside the working tree** (to keep someone else's
  uncommitted edits out of a run, or to test exactly what is staged) must export
  with line conversion OFF: `git -c core.autocrlf=false archive HEAD` or
  `git -c core.autocrlf=false checkout-index -a --prefix=<dir>/`. This repo has
  `core.autocrlf=true`, so a plain export writes `index.html` with CRLF, and the
  daily-brief test slices that file on `'\n</div>'` and fails. It passes on a
  real checkout; the failure is the export's.
- Tests: `node tests/run.js` (or `npm test`) — a zero-dependency runner that
  loads `plants.js` and the app modules (in load order) inside a `vm`
  sandbox with light DOM stubs. **A stub that lies is worse than a missing
  feature, because the suite goes green either way** — several were caught
  reporting a convenient fiction (`getRandomValues` handing back an unfilled
  buffer, `localStorage` claiming to be empty however much you wrote,
  `getElementById` returning a fresh element every call so nothing written could
  be read back, `innerHTML=''` and `replaceChildren()` leaving the old children in
  place so a row built twice held both sets), and each one made a real assertion pass without testing
  anything. `docs/test-sandbox.md` is the record: which stubs answer honestly,
  which decline (geometry, selectors, pixels, rAF — verify those in the browser),
  and which were fixed. Tests under "the harness itself" pin the contract,
  with negative controls documented in that record.
  `node dev/audit-stubs.js` prints what every stub actually does; run it after
  touching the sandbox. The sandbox lives in **`tests/sandbox.js`**,
  shared with `dev/make-demo-garden.js` so the demo-garden generator builds its
  file by calling the app's own `buildSaveBlob()` rather than reimplementing the
  save format, which would drift from it silently. `tests/plants.test.js` checks the species data
  contract; `tests/game.test.js` smoke-renders every species and unit-tests the
  pure logic (iso math, flood fill, selection ownership, bulb/woody rules, the
  house array). The modules concatenate into one sandbox script and the DOM
  stubs let them load fully (including the bottom-of-file `init`), so the pure
  functions run headless. The runner concatenates, so it won't catch cross-file
  load-order/hoisting bugs — only the browser will. Add a `test(name,fn)` with
  `assert(...)` to the matching file when you add a feature; the runner exits
  non-zero on any failure. **`test()` queues rather than runs**, and `drain()`
  awaits each in turn, so a test may be `async` — storage is genuinely
  asynchronous now that gardens live in IndexedDB. The queue is not stylistic:
  tests share one mutable `game` and every test resets it through `setup()`, so
  an async test that ran on declaration would suspend at its first `await`, let
  the next declaration reset the world underneath it, and resume against someone
  else's garden. Two tests failed exactly that way before the queue landed.
  **A test that never settles fails the run** (`tests/runner.js`, 0.9.76). A
  promise nothing can settle leaves the event loop empty, and Node then exits,
  code 0, with the runner still suspended: no report, nothing printed, every
  later test unrun. Sandbox timers never fire, so awaiting one was enough to do
  it. `beforeExit` now ends that test's wait and the queue carries on. An empty
  loop is the exact condition, so there is no timeout and a slow test cannot be
  mistaken for a stuck one. It has to wake through `setImmediate`: resolving a
  promise is not work the loop can see, so a second stuck test would otherwise
  exit silently, and `tests/runner.test.js` holds that. Those tests run the real
  runner in a child process, since what they check is how a process ends.
  **`tests/ui-cost.test.js` pins what a UI action COSTS** — which rebuilds and
  measurements a button triggers, since the sandbox cannot time anything — by
  wrapping the app's own functions and counting calls (`counting()`, which puts
  them back in a `finally`). It is concatenated into the SAME tier after
  `game.test.js` and names itself with an injected `testFile()`, and it cannot
  have a tier of its own: every sandbox is handed one shared `document` stub, so
  loading the modules a second time re-runs `init` and re-wires the shared
  elements' handlers into the other sandbox's `game`. Three stub behaviours that
  test had to allow for: `firstChild` is always null, so `trayDomIntact()` is
  false and every unforced `buildToolTray()` rebuilds; the element Proxy answers
  any unknown property with a no-op FUNCTION, so `isConnected` is truthy and not
  a boolean; `closest()` returns null, so `renderReplacePlantUi` cannot run.

## Known constraints (read before touching save)

- **Storage is single-device, single-player, and split by kind.** Gardens live
  in **IndexedDB**; device preferences stay in **localStorage**. `sGet`/`sSet`/
  `sDel` are the whole API and are genuinely async now — those signatures,
  carried unused from the artifact era, are exactly what made the swap cheap, so
  keep them async. `IDB_KEYS` (io.js) is the boundary: it matches
  `hortus:worlds`, `hortus:world:*`, `hortus:solo`, `hortus:filters` and
  `hortus:plant-collections*`, and **anything it does not match stays
  synchronous in localStorage** — theme, haptics, handedness, coach flags, the
  menu season. That is load-bearing in one direction specifically: the theme
  bootstrap in `index.html`'s `<head>` has to read its key before the first
  paint, which IndexedDB cannot do at any price. A test asserts both halves.
  Why it moved: localStorage caps near **5MB on iOS Safari** and a
  site-photo garden is ~1MB of it — roughly four gardens before the wall,
  against ~21 on desktop Chrome (measured), an asymmetry the app could neither
  see nor report. It is also synchronous (every autosave serialised a whole
  garden on the main thread) and is evicted first under pressure. Migration runs
  once inside `openDB()` and **removes the localStorage copy only after the
  value is confirmed in IDB** — the removal is what actually buys the 5MB back;
  copying without it doubles the footprint. An existing IDB value always wins,
  so a half-finished earlier migration is never overwritten by the stale copy it
  superseded. `openDB()` **must never reject**: every read and write awaits it,
  so a rejected `dbPromise` is cached forever and poisons all storage for the
  session — worse than having no IndexedDB at all. It races a 3s timeout and
  catches everything, degrading to localStorage. `requestPersistence()`
  (`navigator.storage.persist()`) fires after the **first successful save**, not
  at boot: the grant is engagement-heuristic, so asking on a cold first visit is
  the request most likely to be refused. Sharing a garden is file-based
  (export/import a JSON blob), not live — see the direction note.
- **`hortus:worlds` has exactly one writer: `updateWorldsIndex` (io.js).** Every
  mutation of the index is read-modify-write, and nothing used to keep two of
  them from interleaving — both read the same array, each wrote back only its
  own change, and the later write erased the earlier row while the garden BLOB
  it pointed at stayed in storage. That is an **orphan**: a garden invisible in
  the list and still occupying quota, which matters at iOS's ~5MB. Two
  `duplicateWorld` calls in one tick reproduced it (three rows against five
  blobs), and they also came out identically named because both read the same
  sibling names. `updateWorldsIndex` serialises writers on a promise chain and
  hands the callback a **fresh read taken inside the critical section**, so a
  mutation can never act on an index that has already moved. The callback may be
  async and returns the array to store or `null` to decline; **it must not call
  back into `updateWorldsIndex`** (not re-entrant, would deadlock). Reads stay
  unqueued. Where a new id, a blob write and the row all belong together
  (`installWorldBlob`, `duplicateWorld`), all three happen inside the one
  callback. Measured after: 10 concurrent duplicates + 5 installs = 16 rows,
  16 blobs, 0 orphans. **`adoptOrphanedWorlds` (io.js) reconciles the other
  direction** from `openWorlds`: `storedWorldIds()` — the app's only key
  enumeration, scanning BOTH homes — finds gardens with no index row and adopts
  them back with their own name, date and plot size, toasting what it recovered.
  **Deleting a garden is ONE write** (F03): `deleteWorld`'s callback returns
  `{index, del:[blobKey]}`, which `updateWorldsIndex` commits through
  `sWriteBatch` — a single IndexedDB transaction, so the row and the blob go
  together or not at all (without IndexedDB, deletes first and restored if the
  index write fails). `sDel` now returns false on failure; it used to swallow
  the error and return true, and with the row removed first a failed blob
  delete became an orphan that `adoptOrphanedWorlds` resurrected next visit.
  A failure toasts that the garden is still in the list.
  New orphans can no longer be made, but a device that already has one would
  carry it forever, so this is self-healing rather than a one-shot migration. It
  adopts only values that really look like a garden, or a stray key of another
  shape would become an un-openable row.
- **Two tabs of the app share one storage, and both rules above have to hold
  across them** (0.9.125, audit F01/F02; io.js "a garden open in two tabs").
  *The list*: the promise chain only orders writers inside one page, so two tabs
  could still each read the index and write back only their own change.
  `updateWorldsIndex` now runs its section inside a **Web Lock**
  (`withWorldsLock`, `WORLDS_LOCK`), which the browser holds across every page of
  the origin. It must never be the reason a garden does not save: no Web Locks, a
  request that throws (an opaque origin), or a wait past `WORLDS_LOCK_WAIT` (5s,
  a frozen holder) runs the section unlocked, as before; a section that started
  is never run twice. Measured in Chromium, five duplicates from each of two tabs
  at once kept all ten rows; with the lock taken away the same run lost 2-4 rows
  in four of six runs, leaving their gardens stored with no row.
  *The garden*: a save wrote the tab's whole garden UNCONDITIONALLY, and a tab
  saves when it is merely put in the background, so a tab left open from
  yesterday wrote yesterday's garden over today's work the moment the gardener
  switched away from it. Each garden's **row** now carries a `stamp`, and the tab
  remembers the stamp it last loaded or wrote (`saveSession.syncId/stamp/syncRev`,
  set by `loadSolo`, which reads the blob and row together inside the lock, and by
  each save; `enterWorld` moves `syncRev` past the opening's own tidying). Inside
  the locked section a save compares them (`gardenConflict`): a different stamp,
  or no row at all, means another tab has written or deleted the garden since.
  **Only a save carrying edits takes a new stamp** (`gardenEditedSinceSync`:
  `game.rev` against `syncRev`), so an idle tab saving its clock and view never
  makes another tab's next save look like a conflict, and a tab with nothing new
  that finds itself behind simply stops writing. A tab WITH edits that is behind
  never writes over the other version and never drops its edits: in the garden and
  on screen the **stale bar** (`#staleBar`, `syncStaleBar`, screens.js) offers
  Load latest (asks first, then drops this tab's edits; `saveSession.discard`
  keeps a save already on its way from turning them into a copy) or Keep mine as
  a copy (`saveSession.fork`); anywhere else (quitting, the background, pagehide)
  nobody can be asked, so they are saved as a copy named the way Duplicate names
  one (`copyGardenName`) and the tab carries on in it. A deleted garden offers
  Keep it or Close. A clean tab brought back to the front just loads the latest
  version (`onGardenStale`, `reloadLatestGarden`); a tab merely ON SCREEN beside
  the one being worked in is told by a `BroadcastChannel` nudge
  (`announceGardenChange`, sent on an edited save, a rename and a delete) and
  shows the bar instead, or two windows side by side would reload on every save.
  A rename takes a new stamp too, or an open tab would save the old name back.
  The stamp is on the ROW, not in the blob, because the section already reads the
  row and a site photo makes the blob ~1MB. A row with no stamp is a garden saved
  before 0.9.125 and compares as null; a blob with no row is unknown to a session
  until its first save lists it, rather than "deleted". `npm run test:tabs`
  (`tests/browser-tabs.cjs`) drives two real tabs on one garden through all of it.
- **Ids come from `newId`/`newWorldId` (core.js), never from `Date.now()` alone.**
  A world id is the key its garden is stored under, so a repeat overwrites a
  saved garden. The old form was `Date.now().toString(36)` plus at most two
  base-36 characters — and on four of six world paths nothing random at all;
  frozen to one millisecond, 200 mints gave 184 distinct ids on the weak form
  and **1** on the bare ones. Eight random base-36 chars now, `crypto` where it
  exists and `Math.random` where it does not. `randomIdPart` **checks the buffer
  was actually filled**: a `getRandomValues` that returns it untouched is
  indistinguishable from one that wrote zeros, and would mint a constant id
  behind an API that looked like it worked (the test sandbox shipped exactly
  that stub). Existing ids are never rewritten — they are the storage key.
- **The funnel counters (`funnel`/`FUNNEL_EVENTS`, core.js) SEND NOTHING, and
  that is a product constraint rather than an unfinished feature.** `privacy.html`
  states the app makes no requests to anyone, the zero-external-request property
  is verified (and is a store-privacy-label and marketing asset), and neither
  survives a tracking pixel. Thirteen events cover the commercial funnel — session,
  the first-run offer and its answer, garden created/opened, plants placed, the
  season turning (the differentiator), and the planting list / plan / share
  (the paid-tier moment). What this buys is YOUR funnel on YOUR device plus a
  summary riding along in the crash report, which is what turns a bug report into
  a reproducible one. It cannot show a stranger's: answering "why is conversion
  bad" across a user base needs a transport, a privacy-policy change and a store
  disclosure — a deliberate decision, and `funnelExport()` is the seam for it.
  **`funnel()` must never serialise**: it is called from `plantFx`, once per
  placed TILE, so a fat drag is dozens inside one frame. Measured 0.081µs per
  call (a 50-tile drag = 0.004ms) with zero storage writes across a 2000-event
  burst; `funnelFlush` does the writing on visibilitychange/pagehide at 0.1ms,
  and the whole record is ~400 bytes. `hortus:funnel` is a device preference and
  stays out of `IDB_KEYS` — the calls are synchronous and some come from the
  render path, so an IndexedDB round trip is not affordable there.
- **A failed save must reach the gardener.** `saveSolo(silent)` used to return
  `false` and say nothing, and autosave fires on every day change — so a full
  device could fail two hundred times in silence and lose the session. It now
  warns **once** and stays quiet until a save succeeds again (`saveFailureReported`);
  a toast per day change would be its own bug. The message names the way out
  (export), not the cause.
- **A save carries no tombstones** (0.9.71). `buildSaveBlob` runs each keyed layer
  through `compactSoloMap`, the filter `loadSolo` applies on the way back in, because
  every autosave was cloning and writing one `{removed:true,t}` for each tile erased
  that session and nothing that reads a save ever wants one. The LIVE maps keep theirs
  and their identity, which undo snapshots and `sceneStale` read; array layers pass
  through untouched (`L.array`, or `houses` would save as an object).
- **Paused editing autosaves.** `markModelChanged()` schedules a save after
  750 ms of quiet through `requestGardenAutosave()`; a held undo gesture or
  site-photo draft defers it. Tile edits only move a deadline, with one timer
  per burst and no per-tile serialization. New gardens and loads reset the
  timer's session; `enterWorld` adopts the loaded contents and id before
  `endWorldLoad()` allows saving again. Immediate saves still run on day change,
  quit, and backgrounding. `saveSolo` clones the live blob before its first
  await and queues both blob and index writes through `updateWorldsIndex`.
  Only a successful write of both for the current session and revision clears
  `game.dirty`; failures remain dirty and retry after 5 seconds. `loadSolo`
  waits for queued writes so immediately reopening a garden sees the latest save.
  **`saveSolo` COALESCES: one save runs, at most one more sits behind it**
  (`saveTail`/`saveQueued`, io.js), and it has to, because the day-change save
  is fire-and-forget from `updateHUD`. Under a held fast-forward the calendar
  ticks every `DAY_MS/FF_RATE` = **500ms**, so that was a full save — a whole-
  garden `structuredClone` plus two IndexedDB writes — twice a second, with
  nothing stopping a second starting behind the first. Stacking cannot help
  anyone: a later save writes a strictly newer blob over the earlier one, so a
  queued save is pure waste that still pins its own clone and its own pair of
  writes on the serialized index chain. Once they arrived faster than they
  landed the backlog only grew, and it OUTLIVED the gesture — `pagehide` adds
  one more save behind the whole queue and the browser waits on the pending
  transactions, which is what turned a refresh into twenty seconds of nothing.
  Measured on a 326-plant garden: 12 rapid calls were 12 concurrent executions
  and 24 writes, and are now 1 concurrent execution and 2 total. **A queued
  save is not on `worldsIndexChain` yet**, so `loadSolo` awaits `pendingSaves()`
  as well — awaiting the chain alone would let a reopen read a blob older than
  the edit just made, the exact staleness that chain exists to prevent.
  And the day change **does not save at all while `game.ffActive`**: nothing in
  the model moves under fast-forward but the clock, so it hands the tick to the
  settling autosave (whose deadline is pushed past every 500ms day, so a
  sustained hold writes nothing) and `resetFF` banks it once on release,
  however the hold ended. Backgrounding and pagehide still save regardless.
- **Save blobs carry `v` (`SAVE_VERSION`) and `app` (`APP_VERSION`).** Version 2
  replaces the old `nativesOnly` Boolean with `nativeRegion` + `nativeMode`;
  `normalizeDesign` removes the legacy field before a loaded garden is saved
  again (`true` migrates to straight North American species, false/missing to
  unrestricted). Migrations
  used to be feature detection — "if the blob has a `house` key it is old" —
  which was fine only while every save in existence was one of ours. Absent `v`
  means a pre-versioning save, i.e. version 0.
- **Garden imports validate before installation.** `gardenFileProblem()` is a
  pure check shared by `installWorldBlob()` and file import. It rejects newer
  envelope/save versions, malformed layers and plant references, invalid plot
  dimensions/geometry, conflicting schemes, and invalid site photos before
  any storage or active-garden mutation. Files are limited to 16 MB; imported
  plot sides to 256 tiles, above the UI maximum, with bounded records and nested
  data. Missing legacy versions, optional layers, old square/13x13 layouts,
  tombstones, and retired plant aliases remain supported. File reading and
  validation failures explain what went wrong; successful imports use fresh
  local ids and never mutate the supplied envelope. A terrain record's kind is
  checked with `isTerrainKind` (core.js), which reads `TERRAIN_RANK` — the
  validator restated `['path','bed','water']` and refused every garden with a
  painted lawn until 0.9.7, and a test pins the table to the tools that write it.
- Mobile is a first-class target: tap a tile to act on it. Keep
  `touch-action: none` on the canvases and don't assume a mouse.

### Regional plant guidance

Continental `nativeTo`/`provenance` and stored `nativeRegion`/`nativeMode` keep
their eligibility contract. UI labels name the continent and say that local
native status and nursery provenance need separate review. A zone match is not
a complete site-suitability assessment.

`PLANT_GUIDANCE` and `PLANT_GUIDANCE_SOURCES` in `core.js` hold a bounded set of
reviewed notes, separate from `PLANTS` and save blobs. Each entry has `taxon`,
`reviewed` (ISO date), and optional `origin` and `site` arrays; each note has
`area`, `text`, and a `source` key. Origin observations carry `status:'native'`;
site notes carry a `topic`. `plantGuidance({s,v})` resolves aliases and checks
the effective botanical name, refusing inheritance by a different nested species
or an unreviewed hybrid. A named selection keeps its species' notes. The
gardener's `localStatus` stays `unknown`: there is no location input or
automatic local native/suitability inference.

`buildPlantGuidance`/`openPlantGuidance` (ui.js) present the same source-linked,
dated advice in the Library and the `plantGuidanceScreen` dialog, reached from
the chosen plant's detail in the catalog (`plantGuidanceButton`, shown only for a
plant with notes) and from planted-plant cards. The dialog uses the existing focus
trap, Escape, and return-focus pathways. Source links open on user action only;
notes work offline. Planting-list CSVs carry the local native uncertainty. None of
this alters placement, saves, schemes, collections, or quantities. Eight species
carry narrower native-range observations and six carry site qualifications.

**There is no invasive-risk system, and that is a decision (0.9.117).** From
0.9.3 the catalog hid plants with a recorded invasive caution for the garden's
region (`filters.invasive`, default `hide`), cards and the planting list carried
"Invasive in California" tags and a CSV column, the questionnaire and Garden
criteria had an Invasive risk control, and `dev/invasive-check.js` reviewed the
catalog against cached Cal-IPC and EASIN lists. Kevin removed all of it: it did
not matter to designing a garden in this app. A saved `invasive` preference is
dropped by `normalizeFilters`/`normalizeDesign`, so old gardens and devices load
clean. The code, the 23 reviewed caution records, their sources and the checker
are in git history (0.9.116) if it is ever wanted back, and
`docs/plant-data/regional-guidance.md` records how it worked. Plant BLURBS still
say in prose where a plant self-seeds or escapes, which is horticulture, not a
filter, and `terms.html` keeps its general advice to check a local noxious-weed
list. A test holds the removal, because the worst half-way state is a filter that
hides plants with nothing on screen saying why.
**The region stays visible in Any mode** (questionnaire and Garden criteria),
labelled *Garden region*: it still decides which plants count as native for the
style recommendations (`plantRoles`' `native` role), and it is the only thing
attaching an Any-origin garden to a place.
**A criterion must be added to `paletteTally`'s key** (screens.js) or the
questionnaire's live count freezes while every chip on the panel says it moved —
the invasive control shipped that way for one browser session, reading 357 for
both answers. A test pins that key against `normalizeFilters`' own fields; it is
the `trayStateSig` lesson in a second place. Note the count is FAMILY CARDS, so
a change that removes a species whose family has surviving siblings legitimately
moves nothing.

## Architecture

Markup (screens, HUD) is in `index.html`; all styling in `styles.css`; game
logic is split across ordered modules. They map onto the section list below
(which is also the load order, top to bottom):

- **`core.js`** — constants, `AMBIENCE`, device preferences (haptics
  and left-handed mobile layout), shared color helpers such as `mixHex`, the
  path/bed/water/fence/light/firepit/house data tables (each ground material
  carrying its own `texture` grain recipe + `tones` palette, §11a, and its
  `TERRAIN_RANK` — which material is laid on which, §11), and
  `plantDef` (cultivar merge cache, including nested `look`, `sea`, and
  optional per-season `flowerColorFamilies` overrides for discovery).
- **`draw.js`** — §5 `mulberry`, §6 `drawPlant` (+ every form branch), and
  canvas drawing primitives for houses, fences, lights, firepits, plan symbols,
  and other rendered objects.
- **`world.js`** — §8 the `game` state object, the `GAME_LAYERS` registry +
  `setTile`/`clearTile` mutation helpers, §9 time helpers + phenology, shade
  constants, immutable `DIRS`/`SUN_PATH` plus the per-garden true-north
  transform, house/world data, `cam`, terrain/elevation lookup, collision
  helpers, iso/view math, depth helpers, §11a the ground-material grain
  primitives + `drawGroundTexture`, and §11b the water depth/flow field +
  `drawWaterTexture`.
- **`view.js`** — active canvas sizing, viewport/PWA sizing probes, zoom state,
  active canvas switching, resize handling, and compass/map-edge direction
  updates.
- **`renderer.js`** — `render(t)`, visible-window gathering, ground and plant
  sprite caches, entity sorting, overlays, selection metrics, shade/night/
  season passes, snow, and photo effects.
- **`commands.js`** — movement steps, `actHere`, `applyToolAt`, drift stamping,
  erase, selection mutation, saved-area paste/fill, house/fence/light/firepit
  placement, undo/redo, and toasts.
- **`input.js`** — keyboard and canvas input wiring: pointer/touch/wheel
  handlers, pinch protection, panning, brush drags, shovel sweeps, and
  tap-to-act (`tapAction`).
- **`io.js`** — §13 storage `sGet`/`sSet` + save/load,
  §14 export sheet (`exportRows`), §14b design plan (`openPlan`), §14c bloom
  calendar (`openBloomCalendar`).
- **`collections.js`** — versioned device-local Favorites and named plant
  palettes. Collections preserve exact `{s,v}` species/cultivar references and
  remain independent of an individual garden's eligibility rules.
- **`ui.js`** — §15 roles/style scoring, hard garden eligibility
  (`plantFits`/`trayKeys`), discovery predicates over exact references, and the
  HUD readouts.
- **`tray.js`** — the tool tray: category tabs, plant discovery cards,
  palettes, brush bar, drill-in, search,
  and the layer menu (`buildToolTray`). Also the `TOOLS` metadata table +
  `toolMeta(t)` resolver — the source of truth for each tool's
  `{layer,brush,placement,paints,material,apply}` (plant tools resolve by
  `PLANTS[t].type`); `isBrushTool`/`isPlacementTool`/`toolTargetLayer`/
  `fillActive` and the path/bed/water guards all read it instead of re-deriving
  `==='house'||==='fence'||…` chains, and `applyToolAt` dispatches through its
  `apply` hook.
- **`photos.js`** — §14d real plant photographs and image attribution: the
  licence allowlist, the record reader/validator, and the DOM builders for
  the photo frame, the `ⓘ` credit disclosure and the Learn-more row. Loaded
  by `index.html` **and, standalone beside `plants.js`, by `credits.html`**,
  so it touches no DOM at load and assumes no other module exists at load.
- **`library.js`** — the Plant Library browser (`openLibrary`). **DOCK is a
  master-detail split; SHEET is three VIEWS of one screen** — `libView`
  (`cats` → `list` → `detail`), `libraryBack` walking it in reverse, read only
  through `[data-libview]` selectors inside the SHEET query so DOCK can never
  reach a state that hides one of its own panes. The split's premise is that
  the list is cheap peripheral context you keep while reading, which holds at
  1200px and measured badly at 375x812: a **135px two-row header** (the h2, the
  search field and the back-link stopped fitting one line, and `flex-wrap`
  turned that into a second row), a **276px** list and a **401px** detail pane
  — **51% of the screen was navigation**. And the list did not fit its own box:
  eight **collapsed** category headers are **371px** inside that 276px, so
  Shrubs and Trees sat below the fold of a box whose entire job is to fit. The
  detail pane then held a 1086px card whose four seasonal canvases wrapped 2x2
  (280px) and pushed the plant's own **name to y=723**. After: header 71px,
  every category card on screen at 320px width and up (nine since 0.9.76, the
  last ending at y=411 on a 320x568 phone), seasons in one row
  (`librarySeasonTile` derives the tile from the column, so `nowrap` cannot
  overflow), name at y=236.
  **`LIB_CATS` is derived from the catalog's plant categories** (`TRAY_GROUPS`,
  `TRAY_CATS`; 0.9.76), so the two cannot differ. It was a copy, and when Climbers
  joined the catalog the copy did not, so the library could not show any of the
  nine. No test noticed, because the one meant to catch it took its expected list
  from `libraryCatFor`, which dropped a species in no category from both sides. The
  list to check against is `PLANT_KEYS`.
  Three things this fixed that are easy to undo. **`#libraryScreen{padding:0}`
  wiped `.screen`'s `max(18px,env(safe-area-inset-top))`** and it was the ONLY
  full-screen surface that did — measured, worlds/plot/planting-list/plan/bloom
  all resolve 18px there (59px on a notched phone) and the library resolved 0,
  so the title and search drew under the Dynamic Island. Keep `padding:0` —
  full-bleed is right — and pad `.library-head` instead, `+8px` past the inset
  the way `--sheet-safe-top` does; unlike `--hud-top-h` there is no other
  element's height to measure here, so `env()` is the honest expression and no
  JS is involved. **The breakpoint was `max-width:640px`, not the SHEET tier**,
  so a portrait tablet (820x1180, verified) and a landscape phone got the
  desktop split — the exact failure the tier strings exist to prevent. And
  **`openLibrary` never cleared the search field** before calling
  `applyLibrarySearch`, so a query survived a menu round-trip: type "oak", go
  to Menu, reopen the Library, and you are looking at 7 of 473 plants with
  nothing on screen saying why.
  **Building the list is the cost, so SHEET builds it lazily.**
  `buildLibraryList` makes a row per species, each running `drawPlant` into its
  own canvas: measured **156ms** (median of 5) for all 473 on a desktop, paid
  on *every* open. The `cats` view builds **none**, a category builds 24-151
  (Sun Perennials, the largest, is 42ms), and search builds only its matches —
  which is why the SHEET search cannot reuse DOCK's hide-the-non-matching-rows
  pass, since that needs the 473-row list to exist first. `libraryMatches` is
  therefore the shared predicate over `libraryAllKeys` (a test pins both paths
  to it and to the same universe, so a species can never surface in the results
  and be unreachable by browsing), and the input is debounced at 120ms to match
  the tray's Find. **Escape had never worked here**: the library opens from the
  menu, where the HUD is hidden, and `input.js` returns on that before any
  Escape branch — so the library block has to sit ABOVE that guard.
  `libCollapsed`, the accordion, the card order, `js/photos.js` and the
  illustration plate's deliberately-dark theming are all untouched.
  **0.9.108 brought it in line with the menu, and four things are new.**
  *The header is `.page-head` on both tiers and says where the reader is*
  (`libraryHeadText`, pure): the library, a category and its count, a search and
  its matches, a plant and its category; on DOCK it is always the library and
  the line under the title counts what a search found. The phone title used to
  be clipped away and the search placeholder left to name the screen, which it
  stopped doing once anything was typed. One back control (`#btnLibraryBack`),
  top left; `#btnLibraryClose` is gone. The phone's search is 16px, since iOS
  zooms the page to any field it focuses that is set smaller.
  *A category card pictures three of its plants* (`LIB_CAT_SHOW`,
  `libraryCatArtKeys`, `libraryCatArt`), the menu's own idea that an entry
  shows what it opens. A name that has left the catalog, or a category nobody
  named, falls back to three spread through its own list. Drawn once a session
  and kept, one card per animation frame: all nine in the opening task measured
  32ms on a desktop. Only SHEET builds them; the dock has no category view.
  *Row thumbnails are drawn as they come into view* (`libraryThumb`,
  `libraryThumbObserver`, `libThumbQueue`, 4ms a frame, a canvas that has left
  the list skipped). Drawing all of them before the library appeared was 156ms
  at 473 plants; at 811, with trees and shrubs drawn in far more detail, it
  measured 450-680ms an open on a desktop, and the dock now opens in about 75ms.
  *A row off screen is not laid out* (`.lib-item{content-visibility:auto}`,
  0.9.120): opening the dock laid all 811 out at once, a 57ms Layout in the
  click, and the open frame went 54-61ms to 24-30ms (the cold first open of a
  session, which also builds the rows, 97 to 61ms). *The panes scroll on the
  compositor* (`will-change:scroll-position` on the Library's and the guide's
  panes): at device scale 1 Chrome does not composite a scroller whose
  background is see-through, so every wheel tick repainted the list on the main
  thread and missed a frame (25 of 25 ticks; now none). An opaque background
  gets the same scroll and turns the list's text from greyscale to sub-pixel
  antialiasing, unlike every other panel, so it is the hint and not a colour.
  A row costs the same at any thumbnail size: it is the plant's paths, not its
  pixels. Where there is no IntersectionObserver (the sandbox) a row is drawn as
  it is built. A row also says height, light and moisture (`libraryRowFacts`).
  *A wide detail pane is two columns* (`LIB_WIDE_PANE` 860, `.ld-card.wide`):
  the four seasons as a 2x2 block of large tiles that stays put beside the
  facts. It is a class the card is BUILT with, because the tiles are drawn to
  the column: `librarySeasonTile` sizes them from the same 38%, 32px and 1040px
  the rule states (a test holds the two together), `libraryDetailWide` asks the
  pane and not the window, and `syncLibraryTier` rebuilds the card when a resize
  crosses the width. `libCanvas` takes a `maxScale` for those tiles, and now
  fits a tree or shrub to the tile's WIDTH as well: only plants that author a
  `sideScale` were, and a white oak was cut off on both sides at every tile
  size. The Bloom fact carries the catalog's own 12-month strip.
- **`guide.js`** — the **tool guidebook** (`#guideScreen`, the book beside the
  gear on the title screen, and since 0.9.29 the **Tool guide** row of a
  garden's menu — `guideFrom` sends its Back to the garden rather than the
  title screen, and the menu's **Tour the controls** row sits beside it), in which every tool is shown DOING its job rather
  than described. Drift is the case that justifies it: "a loose cluster sized by
  spacing" is three abstractions deep, and one tap dropping five coneflowers in
  a scatter explains itself. It is the deliberate complement of the in-garden
  controls tour, not a replacement — the tour is CONTEXTUAL, seven anchored
  callouts each completed by the gardener performing the gesture, and runs once;
  this is a REFERENCE that stands still, covers tools the tour never reaches
  (edging, grade, water features, schemes) and is re-openable forever.
  **Every demo runs on a GUIDE STAGE: a scratch garden with its own isometric
  projection that touches NO GAME STATE.** That is the module's whole safety
  property — it opens from the main menu, where the app may still be holding the
  last garden's layers, and a reference screen that could disturb them would be
  a data-loss bug wearing a tutorial's clothes. A stage owns its own
  terrain/plants/props maps and its own camera, so nothing here reaches `game`,
  `cam`, `GW`/`GH`, the ground bake, the terrain trace or either sprite cache.
  A test **measures** that rather than grepping it: run every demo across its
  whole loop through `build`+`run`+`gsRender` and diff the world after
  (mutation-tested — dropping one line of `gsBorrowCamera`'s restore fails it).
  **It redraws nothing.** Every mark comes from the app's own painters —
  `drawPlant`, `drawGroundTexture`, `drawWaterTexture`, `drawEdgingRun`,
  `drawWallSurface`, `fencePanel`, `drawPotArt`, `drawSeatArt`,
  `drawSupportArt`, `drawWaterFeatureArt`, `drawFirepitArt`, `drawBoulderArt`,
  `drawPet` — all of which already take a context and a screen point and read
  no game state, because the tray chips and the plant library needed exactly
  that first (`drawMaterialIcon`, `libCanvas`). So a demo cannot advertise a
  plant, a material or a fence the canvas does not draw: the `fencePanel`
  lesson applied to documentation.
  **Two props still reach a camera-coupled painter**: a light fixture
  (`drawLightFixture` positions itself through `screenOf`, which reads `cam`,
  `game.rot` and the elevation map) and a building footprint (which also walks
  the corner lattice). They run inside **`gsBorrowCamera`**, which overrides
  exactly four fields and restores them in a `finally` — the
  `captureGardenPortrait` pattern narrowed to the smallest possible bracket.
  `drawFirepit` and `drawBoulder` used to be in there too; each was rebuilt on
  a ground point (§12g, and the boulder note in §15) and left.
  **Where a demo asserts a NUMBER it asks the app**: `driftCount()` decides how
  many a drift lays, **`DRIFT_OFFSETS`** (lifted out of `stampDrift` for this)
  is the cluster it lays them in, `brushOffsets()` is the disc,
  `woodyRadiusTiles()` the mature crown, and `potTileSize`/`seatTileSize`/
  `supportTileSize`/`waterFeatureTileSize`/`boulderTileSize`/`firepitTileSize`
  the footprints — which decide both centring and depth, so a hand-written `w`/`h`
  is exactly the drift to avoid. Tests pin all of it.
  **Two authoring traps, both hit and both now tested.** A demo must force
  `bloomLvl` to 1 the way every other preview surface does: left to `drawPlant`'s
  default it resolves through `bloomLevel()` against **`absDay()`** — the live
  clock — which is both a game-state read and a demo that shows a different
  flower depending on when the session started. And a demo may only plant a
  species that is UP in its own season: the first cut potted a **crocus in
  Summer**, when a crocus is underground and `drawPlant` correctly draws
  nothing, so the containers demo made its claim over two empty pots (measured,
  69 pixels). A test walks every demo's whole loop and refuses a species with no
  `fol`/`seed`/`bloom`/`twig` in that season.
  **A demo also shows WHERE its tool lives** (`where`, `GUIDE_RAIL`, `gsDrawRail`,
  `gsApplyWhere`, `guideWhereTrail`), because showing only the RESULT teaches the
  second half of the lesson: for most of these tools the harder half is which
  button and where, the rail being a column of compact icons with small labels and
  a landscape material three taps down a catalog. So the plate carries a mini
  tool rail down its left edge — where the real one is, which is half the
  message — and the catalog path as one breadcrumb row across the top, with the
  armed control rippling. Both are painted by **`drawCanvasIcon`**, the same
  42x32 function `makeCanvasTool` hands every rail button, so the guidebook
  cannot show a button the rail does not have.
  **Rail icon treatment:** shared artwork uses rounded 1.8px outlines in the
  42x32 logical space, with theme-aware neutral ink and restrained warm details.
  Rail canvases render at 3x backing resolution; CSS keeps their existing
  responsive display sizes. Armed tools retain their two-tone art on a tinted
  surface with an accent border and edge marker (red for Erase), never a
  silhouette filter. Labels are 8.5-9.5px and touch targets remain at least 44px.
  The top bar's Rotate/Layers/View icons and the phone View-tools popover draw
  the same artwork through **`paintIconCanvas`** (tray.js) at the same 3x
  backing — they were 1x shown at 32x24 and read soft beside the rail. It uses
  `setTransform`, since a canvas may be painted more than once and a `scale`
  would compound (the top-bar ones now paint once per theme,
  `paintIconCanvasOnce`, where they used to repaint on every `syncTopTools`).
  Rotate is an orbit arrow round an iso plot tile (a plain
  circular arrow reads as reload); Layers is one sheet over two near edges, the
  warm one the ground (three full diamonds overlapped into a lattice and ran off
  the canvas). Menu's SVG hamburger is sized to 24px in `#btnMenu` to sit level
  with them. A test pins the backing, the art's bounds and the Menu size.
  **`where` lives on the DEMO, not the chapter entry**, so the drawn affordance
  and the written breadcrumb under the title are one piece of data; a test pins
  every label against `buildCanvasTools`' source, `TRAY_GROUPS` and `TRAY_CATS`
  (including the rail's ORDER — a mini rail in a different order than the real
  one teaches the wrong muscle memory). It is applied AFTER `run`, so all 25
  demos got the affordance without 25 edits and a demo's own option row lands
  below the path it was reached through.
  **The rail is declared only where the rail is genuinely the route.** A
  landscape material DOES light the rail's Plant button (`isBrushTool` is true
  for bed, path, fence and the rest), but "Plant" lit beside a demo about
  gravel answers a question nobody asked and raises one they now have; those
  demos show the catalog path instead.
  Three things measurement forced here. The rail **reserves its column before
  the stage is fitted** — on a 375px phone the plate is 343x280, the rail 130 of
  it, and the bed's left corner sat at x=120, so affordance and subject were
  fighting over the same pixels. It **drops out entirely below scale 0.45**,
  degrading to the written trail rather than to a blur — and that floor is also
  the guard, because a plate a few pixels tall for one frame after a resize
  produced a NEGATIVE scale and `arcTo` throws outright on one. And a chrome row
  that will not fit is **scaled, never clipped**: at the narrowest plate three
  rows overflowed, and for the Layers demo the option clipped away was "Land",
  the one its last beat is about.
  **`GUIDE_DEMOS` and `guideChapters()` are PURE tables** — the
  `settingsSections`/`tourSteps` split, and for their reason: the sandbox has no
  selector engine, so a test counting rendered DOM would pass without testing
  anything. A demo is a pure function of one number, `u` in 0..1, and rebuilds
  its stage from scratch every frame rather than accumulating — which costs
  nothing at this size and buys two things worth more: the reader can SCRUB to
  any point (the transport bar, and the only way a reduced-motion reader sees it
  move at all), and a dropped frame cannot strand a demo in a state its script
  never described.
  **Cost**: one rAF, owned here, which **stops rather than spins**. The first cut
  re-armed unconditionally and skipped only the draw, leaving a 60Hz wake-up
  behind a paused demo, a list view, and — worst — a reader who had turned
  motion off. `guideCanAnimate()` is the one predicate; `startGuideLoop` is
  called from the Play button, from selecting an entry, and from
  `visibilitychange`. `fullScreenRenderBlocked()` counts `guideScreen`, so the
  menu meadow stops painting behind it. **It draws about 60 times a second,
  whatever the display** (`GUIDE_FRAME_MS`, `guideTick`, 0.9.120): every Nth
  animation frame, N the display interval into 16.7ms, rounded. On every frame
  at 164Hz seven demos could not keep up (erase, replace and estimate spend
  4-5.5ms of script a draw, then the GPU's raster) and missed 70-96 of every 100
  frames; move, the one the guidebook opens on, 25. A demo is a function of the
  clock, so a skipped frame does not slow it.
  **The list is NAMES; the description is inside.** Each row carried its lead
  clamped to two lines, and each chapter its blurb, on the theory that bare
  titles would read as a menu of jargon — but the lead is the very next thing
  the detail pane says, so the list was a wall of text you had to read twice
  when the one job of a contents list is to be scanned. Both survive as the
  row's `title` and `aria-label`, where they cost no ink.
  **The detail pane is ONE measured column** (`.guide-doc`). Every child used to
  carry its own `max-width` and auto margins, which three of them silently
  defeated with a `margin` shorthand — equal specificity, later in the file —
  so the figure and the headings centred while the transport and the copy
  stayed hard left, 600px apart on a wide monitor. The FIGURE is allowed to be
  wider than the prose (72ch): a demo is a picture and wants the room. The
  plate is sized by ASPECT rather than a fixed height, so it grows with the
  window instead of sitting at 640x340 in the middle of a 2560px monitor —
  measured 1120x616 at 2000px wide — with a `max-height` for short laptops and
  a floor above the size at which `gsDrawRail` gives up.
  Layout is the plant library's, deliberately — two reading surfaces that
  navigate differently is two things to learn for no reason: DOCK is a
  master-detail split, SHEET two VIEWS (`list` → `detail`) read only through
  `[data-guideview]` selectors inside the SHEET query. **Unlike the library
  there are no thumbnails in the list**: a guide thumbnail is a whole stage, and
  24 of them on every open is the 156ms mistake `buildLibraryList` was
  restructured to avoid. Escape sits **above input.js's hidden-HUD guard** (the
  library's and settings' trap: the guidebook opens from the MAIN MENU, where
  the HUD is hidden) and walks the views back rather than closing outright.
  **The season demo draws the REAL season box** (`gsDrawSeasonBox`,
  `GUIDE_SEASON_BOX`), and that is the one place this guidebook has been caught
  teaching a control the app does not have: it drew "Spring | Summer | Fall |
  Winter" as a segmented row, and there is no season picker. There is one
  compact readout you press and HOLD to fast-forward, and a short tap opens the
  time menu — so four tabs taught a gesture that does not exist and hid the one
  that does. It is now drawn from the real thing's own numbers (150x34, the
  `SEASON_FILL` tint at .58 with its 2px leading edge, 15.5px Fraunces over an
  8.7px uppercase phase) and plays three beats: reach, ARM the hold, then run
  the year while it is held. A test pins all of that, including that the year
  runs Spring→Winter once and that no segmented row appears beside the box —
  a four-tab row being the obvious shape to reach for again.
  `where.top.drawn` marks a control the demo paints ITSELF in its own real
  place: it gets no chip (two mocks of one button a few pixels apart is the
  ambient-beats-during-the-tour mistake in miniature) but still earns its line
  in the written trail.
  **A stage prop turns with the stage** — `gsAxes(st)` is the garden's own
  `isoAxes()` on `st.rot`, and `gsBorrowCamera` takes the rotation along with
  the camera. Pinned to `ISO_AXES_FLAT` the drawing basis was rot-0 forever
  while POSITION rotated correctly through `gsFootCentre`, so in Turn the view
  the bench and the pot held their original facing as the plot turned
  underneath them. A test pins the two bases equal at all four rotations.
  **The mini rail SCROLLS rather than shrinking**, which is what the real one
  does: on a 390px-tall viewport the seventh row pushes Undo and Redo past the
  fold and `#canvasTools` scrolls. Eight buttons squeezed onto a 257px phone
  plate put the labels at 4.7px, so `gsRailWindow` shows as many as fit AT FULL
  SIZE, windowed around the armed one, and draws the divider where the real
  rail has one.
  **The top edge is a STACK**: the season box reports the height it claimed and
  the chrome rows start under it. Both began at `box.y0+14` and drew over each
  other the moment one demo wanted both — the preview lens, which reaches its
  Today/Established seg by tapping that box.
  **Four lifecycle rules, each of which was a reported bug.**
  *`syncGuideView()` runs BEFORE `renderGuideDetail()`*, in `openGuide` and
  `selectGuideEntry` both. It is what sets `data-guideview`, and on SHEET the
  detail pane is `display:none` until it does — so a draw before it measures a
  0x0 canvas, `sizeGuideCanvas` returns null and nothing is painted. With
  motion on the loop repaints on the next frame and nobody sees it; with
  reduced motion there IS no next frame, so the reader keeps a solid-colour
  rectangle until they scrub. `drawGuideFrame` returns whether it drew and an
  unmeasurable plate is retried once, as the guard behind the ordering.
  *A resize restarts the loop*, because a resize crosses TIERS: rotating a
  tablet from the SHEET contents list into DOCK landscape makes the detail pane
  visible for the first time, and redrawing without restarting left the demo
  frozen under a button reading "Pause".
  *Pausing parks on the frame that is on screen* (`guideCurrentU`). Left
  implicit, `guideScrub` stayed null and the next redraw fell through to
  `demo.rest` — the reader stopped it where they wanted and resizing moved it.
  *Focus follows the reader*, by TIER (`guideRestoreFocus`): rebuilding the
  list throws away the row the keyboard was on, so on DOCK focus goes back to
  the selected row and on SHEET it goes into the detail pane — that row is a
  0x0 box inside a `display:none` pane there and cannot take focus at all.
  Whether focus was in the list is read BEFORE `syncGuideView` can hide it,
  since a browser blurs an element the moment it becomes `display:none`.
  **The extent measures the stage, the pan is the camera.** `gsProject` adds
  `st.pan` to every point, so an extent taken through it moves WITH the pan and
  the fit then subtracts exactly what the pan added: "Move and zoom" panned
  70px and was recentred 70px, every frame, so the one demo about the camera
  never moved. `gsExtent` takes the pan back out.
  **Captions are drawn in SCREEN space**, after the chrome, clamped clear of
  the rail's column and of whatever the chrome band claimed. Inside the stage
  transform the type was multiplied by the fit scale — measured 0.42 on a
  343x257 plate carrying a rail, i.e. every caption in the guidebook at about
  5.5px — and being painted before the chrome put the option row on top of the
  drift demo's count label, the single sentence that demo exists to say. The
  size now follows the PLATE (12-17px) rather than the stage, so one caption
  is legible on a phone and against a 616px desktop plate alike.
  **The stage borrows the SITE as well as the camera** (`gsBorrowSite`). The
  shade demo cannot be drawn without north and the season, and both live on
  `game`: `treeShadeScore` reaches `orientedSunPath()` for the sun's bearing and
  `shadeSeasonScale()` for how far a shadow runs. Left alone it would swing with
  whatever north the last garden was set to and lengthen in the reader's own
  winter — the `bloomLvl` trap in a second costume, a picture that depends on
  when the session started. Four fields, one synchronous call, restored in a
  `finally`, `game.dayOffset` nudged so `absDay()` lands mid-way through the
  STAGE's season. **A TREE is the only thing in this app that casts shade** —
  `ensureShadeMap` walks `treeIndex()` and nothing else — so the demo's house is
  what you design AROUND rather than a second caster, and the copy says so
  instead of implying a feature that is not there. The three band colours are
  read off the renderer's own overlay pass; the reach is `woodyRadiusTiles`, the
  T2 rule, never a drawn width.
  **The site photograph is the ONE mark in the module that is not the app's own
  painter, and it cannot be**: `drawSiteUnderlay` is a `drawImage` of the
  reader's own photograph, and the guidebook does not have one — a stock aerial
  would cost the precache budget and a licence for a picture of nobody's garden.
  So the image is a deliberately crude stand-in, and everything AROUND it is the
  real editing chrome, colour for colour: the dashed cyan frame, the dark corner
  dots, the gold calibration line with its numbered ends. Two things measured
  there. The frame has to **rebuild its path before stroking** — `clip()` does
  not consume a path but the sketch's own fills each begin one, so a single
  `beginPath` left the outline stroking whatever blob the sketch finished on,
  which came out as a small dashed lozenge in one corner of the thing the reader
  is dragging. And it is drawn INSIDE the stage transform (it has to follow the
  photo's quad), so every width it names is multiplied by the fit scale — about
  0.42 on a phone plate — and the factor divides that back out, bounded, the way
  `GUIDE_SEASON_BOX`'s 1.5 does by hand.
  **A mocked dialog is ONE painter** (`gsDrawPanel`): the catalog's result list,
  the Replace dialog's and the materials estimate are all a titled box of rows,
  so they share a painter for the reason `gsDrawChromeRow` serves both a
  segmented control and a breadcrumb — they are the same box. A row carrying `s`
  is drawn through `drawPlant`, so a result row cannot advertise a species the
  canvas does not draw; a row carrying `value` is a readout; a row carrying `seg`
  is a segmented control, painted by `gsDrawChromeRow` itself. **A seg that
  belongs to a dialog is drawn IN it** — the replace scope and the catalog's
  source picker both live inside the surface they govern, and drawn as top
  chrome they sat behind the mocked dialog on a phone while telling the reader to
  look in the top bar. Text goes through `planFitText`, the plan sheet's own
  fitter, with the VALUE measured first and keeping its room: on a readout the
  number is the thing being read. `GUIDE_PANEL_W` is 252 on measurement — at 228
  the estimate truncated to "Purple Coneflower at sp…", losing the word the row
  exists for, and the catalog lost a cultivar epithet.
  **The panel is SCALED rather than clipped, and it leaves the caption
  somewhere to go.** Below `GUIDE_PANEL_MIN_K` it drops out and the caption
  carries the beat, which is what the rail and the compass do at their own
  floors. Where there is no room BESIDE it (a phone plate with a rail and a
  full-width panel leaves about 6px of caption box, and the caption's own clamp
  then pushed it out over the very panel it described) the panel goes to the top
  of the plate and hands the caption the strip underneath — and the chrome rows
  and the top chip, which want that same top edge, are given the box that is
  left and **drop out below `GUIDE_CHROME_MIN_K`** rather than shrinking into
  it. Height bounds the scale as well as width, or the last row — the one
  answering "how many have I actually planted" — runs off the bottom.
  **Where a demo prints ARITHMETIC it calls the function the dialog calls.** The
  estimate's six rows come out of `selectionEstimate` over the tiles the stage is
  carrying, through `fmtAreaSqFt`/`fmtFeet`/`fmtLengthIn`/`fmtVolumeCuYd` so they
  follow the units preference like everything else. That function names the ARMED
  species, which it reads off `game.lastBrushTool`, so `gsBorrowArmed` pins and
  restores it — otherwise the panel prints whatever the reader last painted with
  in a different garden. Same rule one demo over: the replace dialog's "N of M
  can change" and the swap on the canvas come off one list, and the coneflower
  family's "9 choices" is counted out of `PLANTS` (five species and four
  cultivars under one `group`, so a hand-written "4 varieties" would have been
  wrong about the one thing that beat explains).
  **It caught the guidebook naming a control the app does not have, for the
  second time.** The selection pill is Move / **Copy** / Fill / More —
  `renderSelectionActions`' second button is Copy — and the demo drew
  "Duplicate", sending a reader along a four-button row looking for a fifth that
  is not on it. A test now pins the mocked pill and every mocked More row
  against those two functions' own source, the way the rail is pinned against
  `buildCanvasTools`.
  43 demos in seven chapters. **Steps and Berms and swales** (0.9.157) sit beside
  the Terrace demo: the stage draws a step as the garden does (its riser through
  `gsElevationSides`, its nosing through `drawStepNosing` in `gsStepNosing`, and no
  coping, which `gsWallCapEdges` leaves off a tile carrying `s`), and draws soft
  ground through the garden's own `softTileGeom`, `softCornerValue` and
  `drawSoftTileGround` (`st.soft`, `gsSoftTris`, `gsCornerView`), with the berm
  itself laid by the garden's `bermLevels` on the stage's ground. Those three and
  `bermLevels` were split out of the garden's code for this, pure of game state,
  so the guidebook's mound IS the garden's. Adding one is a row in `guideChapters()` plus an
  entry in `GUIDE_DEMOS` — and a `where` on it, or the reader is shown a tool
  with no way to find it.
  The catalog now covers every tool with a gesture: the camera, rotation,
  tap-to-identify, the season hold and the preview lens; tracing a calibrated
  site photo and setting north against the shade overlay; finding a plant and
  keeping it in a palette; planting one, by the drift, by the drag, as a matrix,
  bulbs, grid-vs-free, woody age and mature spread; paths, lawn, water, edging,
  grade and fill; fences, containers, seating, focal points, climbers, lighting,
  building footprints and pets; select, save-and-paste an area, replace a
  species across a design, pick, erase, ruler, undo, layers and schemes; and the
  three documents behind the Menu button plus the materials estimate.
- **`screens.js`** — §16 screens (menu, worlds, plot, design setup),
  the daily challenge, all the button wiring, §17 menu meadow + `loop` + the
  `init` IIFE — and the **crash boundary**. `loop` is now a three-line wrapper
  that try/catches `frame(t)` (the old loop body, renamed): rAF swallows
  nothing, so an uncaught throw inside `render()` used to leave a black canvas
  with no way back, no save and no report, killing the session's work. Two
  failures get two deliberately different responses — a throw in the render
  loop IS fatal (the frame never completes, the garden is frozen), so
  `reportCrash` banks the garden via `saveSolo(true)` and shows a way out; a
  throw anywhere else (a click handler, a rejected promise) leaves a working
  app, so `noteError` records it into the `errLog` ring buffer for the report
  and otherwise leaves it alone — panelling the screen over a stray rejection
  would be worse than the bug. `crashed` latches so a throwing frame reports
  once rather than storming. **`buildCrashPanel` builds raw DOM with inline
  styles and calls no app function**: whatever broke the frame may equally break
  `showConfirm` or a token lookup, and a recovery screen that needs a working
  app is not a recovery screen. The save is async, so the panel says "Saving…"
  and tells the truth once the write actually lands rather than guessing.
  Also the **first-run offer**: `maybeOfferDemoGarden` fires from `init` (after
  the loop starts, so the meadow is already drawing behind it) when
  `hortus:welcomed` is unset AND the device has no saved gardens — **having
  gardens is the stronger signal**, so someone who cleared their preferences is
  not greeted as new. Either answer sets the flag, so it asks exactly once;
  declining lands on the menu. That key is a device preference and must stay
  OUT of `IDB_KEYS`: the offer is decided during `init`, and IndexedDB would
  answer after the menu had already painted (a test pins this).
  `openDemoGarden` fetches `demo-garden.json` and hands it to
  **`installWorldBlob`** — the same validator a friend's shared file goes
  through, extracted out of `importWorldFile` so the two cannot disagree about
  what a valid garden is. The demo garden is therefore an ordinary exported
  garden file: no bundled format, no seeding code, no special loader, which
  makes replacing it a gardening job rather than a programming one (author it
  in the app, Share, drop the file over the top — `docs/demo-garden.md`).
  Why it exists: a stranger's first path through the app was the questionnaire
  — zone, style, natives, deer, rabbit, then a plot to name, size and shape —
  about eleven decisions before a single plant existed, opening on a USDA zone
  question the app already ships two fallbacks for because most people cannot
  answer it cold. Onboarding proper is **three coach beats** (ui.js), fired by
  DOING rather than by a step counter, and reusing the existing one-shot
  `showCoachTip` instead of introducing a tour: beat 1 names the core loop on
  entering a garden (`coachBeatEnter`), beat 2 names drag-to-plant once the
  FIRST plant is in, and beat 3 is the season box — the actual pitch — once
  five are. `coachNotePlanting` counts from **`plantFx`**, the one choke point
  every planting route funnels through (tap, drag, drift, fill, matrix) and
  which undo, paste and loading a garden deliberately never call, so opening
  the 323-plant demo garden leaves the counter at zero. Beat 3 IS the old time
  coach, re-timed: it used to fire 900ms after `enterGarden`, naming a control
  attached to nothing the gardener cared about yet. All three are **armed only
  for a device that saw the first-run offer** (`hortus:coach:armed`, set when
  the prompt is shown rather than on its answer — someone who declines the demo
  and starts from scratch is exactly as new), so a gardener of six months is
  never told how to plant.
- **Start here** (`#startHere`, `START_STEPS`/`syncStartHere`/`runStartStep`,
  ui.js; 0.9.29) is a new garden's first steps, in the order a design is really
  made: set north, trace a site photo (optional), draw the house and buildings,
  lay out beds and paths, choose plants. A new garden used to be a plain lawn and
  one tip about planting, while the site tools sat in the LAST Landscape category
  (Site now leads it). Each step DOES its step — opens the north dialog or the
  photo picker, or opens the library on the right category with the footprint or
  bed tool armed (`openLibraryAt`, tray.js) — and each tick is read off the garden
  itself (a footprint, any terrain, a photo), except north, whose default may be
  right, so confirming it in the dialog is the tick. It shows in a garden with no
  planting that is not a daily challenge, top-right beside the library on the
  dock and collapsed to one line on a phone; the first plant retires it, and ✕
  dismisses it for that garden. `game.startHere` `{north,dismissed}` saves as
  `blob.start`. It STANDS IN for beat 1 in an empty garden — the tip was step 5
  alone, in a second widget beside it — and `syncStartHere` runs from `updateHUD`,
  so it returns on booleans unless the list is up.
  **One of those booleans walked every plant in the garden, every frame**
  (`gardenHasPlanting`, 0.9.123). It reads as an early exit, `for (k in
  game.plants)` returning on the first live record, and is not one: a layer map
  is a dictionary-mode object, and `for...in` over one collects ALL its keys
  before the first iteration. Measured 15ms a second at 164Hz on a 1,482-plant
  garden. It keeps a WITNESS now, the last live record it found, re-read from the
  map on each call: still live in the same map object is proof in O(1), and
  nothing is remembered about an empty garden, so no revision is involved and a
  direct write, an erase, an undo or a scheme switch cannot make it wrong. **Any
  `for...in` over a layer map that means to stop early costs the whole map**;
  where one runs per frame or per pointer event, keep an index or a witness.
  **On a phone a step folds the list before it runs** (`runStartStep`, 0.9.118):
  open, the list is 293px over 288px of clear ground at 375x812, so "Choose plants
  and plant" left nothing to tap and the next tap armed another row of the list.
  Folded, its bar stands exactly where a toast appears, so `syncStartHere` writes
  `--toast-floor` (measured on a change, never per frame) and the toast drops below
  the bar; `toastClearOfHint` (commands.js) then steps it under a tool hint that is
  up in the same strip, asked once per toast. And a new gardener's first plant is
  not announced three times: the toast leaves "try the Drift toggle" to the coach
  tip that says the same (`coachSaysDrift`). North set on the New garden page
  arrives ticked (`plotNorthSet`, §16).
  **The tool hint steps round it** (`statusAroundStartHere`, `placeStatusByStartHere`,
  tray.js; 0.9.73). Both want the strip under the top bar, and the hint's top was a
  fixed CSS value where the list's is measured, 7px apart on a phone, so in a new
  garden the hint printed over "Start here 0 of 5" for four seconds after every tool
  press, and for the whole of a footprint draft, which the list's own step starts.
  The same thing happened on a short dock (1024x768, 932x430), over "Set north". The
  list is what stays, so the hint gives way: narrower into the gap beside the list
  (the dock, down to `STATUS_MIN_W`, 120px), else under it (a phone, where the list
  fills the strip), and only where an open list leaves no room at all, where it was
  on a solid plate (`.over-list`, `--color-surface`; its usual `--surface-overlay` is
  72% in dark, which is why the two read as one garble). With the list out of the way
  it is at its CSS home with nothing written, so a planted garden and a wide dock are
  unchanged. It compares `offset*` boxes rather than rects, because the hint's reveal
  and the list's entrance both move a rect; the two share an offset parent, and
  `usableCanvasRect` speaks the same coordinates. The list moves on its own (opens,
  shuts, retires, follows a resize), so `syncStartHere` re-seats a hint that is up
  (`reseatActiveToolStatus`), inside its changed-signature path and so never per frame.
- **The controls tour** (`tourSteps`/`tourNote`/`tourRender`, ui.js) is the
  explicit half of the same system, and it exists because in the DEMO garden the
  ambient beats mostly do not run: beats 2 and 4 are gated on planting, and
  `coachBeatEnter` deliberately steers a finished garden AWAY from planting, so
  measured, 45s in the demo produced exactly two tips and neither named a
  control. Seven anchored callouts (eight on SHEET) in the order **read → run →
  edit → payoff** — camera, tap-to-identify, the season box, plant, drift, the
  Plants/**Landscape** switch, the planting list. It **starts** on entering a
  planted garden rather than being offered. It rode `ready-garden`'s `action`
  first and that was too easy to miss: the tip auto-dismisses at 7.5s, looks
  like the five other tips that are pure prose, and was distinguished only by an
  underline, so a gardener who glanced at the garden for eight seconds never
  learned there was a tour. Forcing it is fair only because **Skip is one tap on
  every callout** and taking it never asks again. `hortus:coach:tour` rides
  `COACH_PREFIX`, so Settings' *Show tips again* replays it; a **Tour the
  controls** row offers it on demand, in-garden only.
  Five things it must keep right. It **advances on DOING**, and specifically on
  the action the step's copy TEACHES, after that action has produced its result
  — not on a setup step along the way. Two were wired to the wrong point and
  made the tour feel like it was running ahead of the gardener: **drift**
  completed on arming the Drift chip, so it moved on having never shown a
  drift (it now completes in `stampDrift`, on a cluster of >1 actually landing),
  and **season** completed the instant the 360ms hold threshold passed, before
  anything on screen had moved (it now completes in `maybeStartSeasonFade`, on
  the season genuinely turning — the same point, and for the same reason, as
  that function's existing funnel event). A test stringifies the real function
  behind every step and asserts the fire lives there, so "somewhere in js/ fires
  this" is no longer enough. Where an instruction has two parts, `body` may be a
  **function** so the callout can say which part is done — turning Drift on
  otherwise looked like a no-op, since the step deliberately no longer completes
  there. `tourNote(evt)` is
  called from the one choke point per event, and a LATER step's gesture
  advances past it while an earlier one is ignored, so it cannot rewind.
  `tourSteps()` is a **pure table** (the `settingsSections()` split, and for the
  same reason: the sandbox has no selector engine, so a test counting rendered
  callouts would pass without testing anything) — but `startTour` **freezes it
  as `tourPlan` for the run** and persists the **step ID, not an index**,
  because the table is a live function of the tier: rotating a tablet across
  SHEET/DOCK adds or drops the sheet step and would renumber the tour under the
  gardener. A step declares the `sheet` state it needs and may declare `arm` to
  put its own control on screen (the Drift chip lives in the brush bar, which is
  hidden outright unless a placement tool is armed — without it that step was a
  dead end); `arm` is keyed on the PREFERRED anchor being missing, since testing
  the whole candidate list let the fallback always catch first and `arm` never
  ran. And the **ambient beats stand down while it runs** (`TOUR_COVERS`,
  suppressed *and* marked seen) — every beat is a tour step without an anchor,
  so both firing put the same advice in two widgets a few pixels apart.
  And the emphasis ring is a **separate `#tourHalo` element animating `transform`
  and `opacity` only**. It began as `animation:tourPulse` cycling a `box-shadow`
  on the target, which cost real frames: `box-shadow` is a PAINT property, so
  every frame repainted chrome sitting over the animating garden canvas, forever
  — the same cost the glass governor exists to fight ("the compositor re-blurs
  every backdrop-filter region over the animating canvas each frame"), except
  unconditional, and worse because most targets sit inside the backdrop-filtered
  `#hud`. Transform and opacity are compositor-only; the static ring and glow are
  painted once. It is a separate element rather than a `::before` on the target
  because the targets' own pseudo-elements are spoken for — `.season-box::after`
  is the hold-to-fast-forward sweep, and the season box is step 3.
  It is never modal: no scrim, no focus trap, nothing blocking input, because
  every step is completed by using the app. `.tour-target` sets **neither
  `position` nor `border-radius`** — a `position:relative` there re-ran the
  cascade on `#zoomPill` and threw it from bottom-left to the top corner, and an
  outline already follows the element's own radius. `tourRender` also bails on
  `!game.inGarden`, or the callout follows the gardener out to the title screen.
  **And `quitToMenu` has to call it** (0.9.108): that bail only runs when the
  tour is next rendered, and nothing rendered it on the way out. Reproduced in a
  browser: open a planted garden for the first time, Menu, Save & quit, and the
  "Move around" callout was standing on the title screen.
  Two traps in anchoring, both hit: `visibleEl` alone is not enough, because a
  control inside a CLOSED library has a display and a **0x0 box** — that
  resolved as the anchor and pinned the callout to the top-left corner, so
  `tourAnchorVisible` rejects zero-size (falling back to accepting when the
  environment has no layout at all, or the sandbox would reject everything). And
  `step.sheet` is read per tier: literal on SHEET, but on DOCK the library only
  has to be OPEN, and a canvas step must NOT close it — gated on
  `mobileSheetUi()` alone, DOCK never opened it and steps 5-7 anchored into a
  minimised library. Opening it is an animated FLIP, so `tourRepin` re-pins two
  frames and one `--motion-panel` later; measuring straight after the drive puts
  the halo where the control was passing through.

Rough order of the logic, top to bottom (the numbering predates the split):

1. **Constants** — `SEASONS`, `DAYS_PER_SEASON` (16), `DAY_MS` (20s real time
   per garden day), `GW`/`GH` (plot size in tiles — per-garden, set by
   `setWorldSize()` from the plot screen or save; 31x31 classic default),
   `SPAWNX`/`SPAWNY` (plot center, where players start), tile dimensions,
   `TILE_IN` (18 — real-world inches per tile side; `ftToTiles()` converts,
   so 1 tile = 1.5 ft), `HOUSE_SIZES`/`WALL_COLS`/`ROOF_COLS` (house chips).
2. **`AMBIENCE`** — per-season sky gradient, grass/soil tones, light tint, snow
   flag. This is what makes the world *look* like each season.
3. **`PLANTS`** — in `plants.js`, the data model for every species (see
   below). The heart of the game's Oudolf character.
4. **`mulberry(seed)`** — tiny seeded RNG. Used so each plant clump looks unique
   but renders identically every frame. Never use `Math.random()` for anything
   that must be stable across frames — derive a seed and use `mulberry`.
6. **`drawPlant(ctx, x, y, key, growth, season, seed, sway, variant,
   bloomLvl)`** — procedural renderer. Resolves `plantDef(key, variant)`
   (cultivar overrides merged over the species, cached) and branches on its
   `form` (`bunchgrass`,
   `vertgrass`, `turkeyfoot`, `cloudgrass`, `oatgrass`, `cone`, `globe`,
   `spike`, `agave` (symmetric succulent rosette), `cycad` (low multi-crown
   pinnate fronds), `fanpalm` (clonal segmented fan leaves), `ocotillo` (fan of
   red-tipped canes), `shrub` herbaceous mound, `fern`, `leafmound` hosta, `bush`
   woody shrub, `hydrangea` (`look.bloomShape` 'mop'|'lacecap'|'panicle';
   grouped in the tray by flower type — mophead/lacecap/panicle/oakleaf —
   not by species), `tree` deciduous, `conifer`, `palm` a trunked palm, 0.9.137). Conifers use one data-driven
   renderer with `look.coniferHabit`: `spruce` for whorled spruce/fir/hemlock
   plates, `pine` for open limbs and needle tufts, `cedar` for shelf-like true
   cedars, `scale` for arborvitae/juniper/cypress sprays, and `weeping` for
   pendulous curtains. Shared `look` knobs (`tiers`, `taper`, `columnar`,
   `droop`, `pads`/`density`, `needleLen`, etc.) carry species differences.
   `fullness` scales foliage reach and visual mass without changing `cw`,
   `space`, `spread`, or height; naturally open pines/cedars/hemlocks should
   author a lower value instead of losing their characteristic gaps.
   Broadleaf orchard trees opt into a bounded fruit grammar with
   `look.fruitShape`; `look.fruitCluster` groups the authored `seedN` total
   without multiplying the glyph budget. Fruit uses a separate seeded RNG so
   bloom-count changes do not make it jump, and entries without `fruitShape`
   preserve the older seed/fruit rendering path. `seedN:0` deliberately
   suppresses fruit for male pollinizers and fruitless selections.
   **West Coast phases 1A/1B:** 22 species plus 'Howard McMinn' bring the
   catalog to 495 base records / 377 nested choices. Botanical source reviews
   and authoring decisions live in `docs/plant-data/phase1-implementation.md`.
   This expansion does not change the zone picker, continental native model,
   or seasonal growth rules. (Phase 0's first deliverable landed later: the ZIP
   zone lookup and the reviewed notes in `PLANT_GUIDANCE`. Still open: choosing
   a region or ecoregion and matching plants to it, and local bloom timing.
   Hawaii is out of scope.) Library and tray
   search include botanical synonyms, as exact discovery already does.
   New shared, opt-in drawing controls: `vertgrass` uses `foliageHeight` and
   `plumeW`; mound `bunchgrass` uses `seedStems` with `seedStyle:'openPanicle'`
   for fine grass panicles, or existing sedge seed styles. `bush` supports
   bounded `pinnatePairs`/`pinnateLen`/`pinnateLeafW`, `exposedBranching` with
   `twigW`/`leafStart`, `bloomStyle:'whorls'` with `whorls`/`whorlGap`/`whorlR`,
   and matte `seedStyle:'dryCluster'`. `leafmound` supports `compoundLeaves`
   with `leafletHW` and `floretStyle:'reflexed'`. Defaults preserve previous
   seeded geometry; no species-key branches. `dev/west-coast-review.html`
   provides both renderer modes, four-season previews, and sprite-edge checks.
   Low Oregon grape and salal remain woody shrubs with mature spreads.
   **Florida Phase 2:** ten straight species bring the catalog to 505 base
   records / 377 nested choices. Source reviews and authoring decisions live
   in `docs/plant-data/phase2-implementation.md`. There is no region matching.
   Coontie and saw palmetto are shrubs for mature-spread purposes and use
   reusable `cycad` and `fanpalm` forms; neither renderer checks a species key.
   Low `shrub`/`matflower` plants can opt into `matHeadStyle:'button'|'puff'|
   'spike'`, and runner leaves can opt into `compound:'pinnate'`. Defaults keep
   existing mat geometry unchanged. `look.sideScale` reserves and fits unusually
   wide low architecture in sprites and library previews; `fanpalm.verticalScale`
   keeps the fan crown at its authored real-world aspect. Florida bloom calendars describe the
   reviewed warm-site display; blurbs retain freeze, provenance, spreading,
   toxicity, regulated-stock, and lookalike limits that the deferred regional
   metadata/filter work cannot yet enforce. `dev/florida-review.html` provides
   both renderer modes, four-season previews, and sprite-edge checks.
   **Colorado/Rockies Phase 3:** ten straight species bring the catalog to 515
   base records / 377 nested choices. Source reviews and authoring decisions
   live in `docs/plant-data/phase3-implementation.md`. There is no region matching,
   so elevation, ecotype, provenance, drainage, host-risk, and local legal
   qualifications stay visible in the plant descriptions rather than becoming
   automatic regional claims. Prairie Junegrass and Indian ricegrass keep
   their cool-season identities; Colorado blue columbine remains part/medium
   and outside the dry matrix roles. The three shrubs carry mature woody
   spreads. Reusable data-gated drawing options add `cloudAwn`, radial
   `airywand` flowers, `globeStyle:'columbine'`, small `shrub` flowers through
   `flowerR`, and `seedStyle:'plumedAchenes'`; existing plants keep their
   previous paths unless they opt in. Wild columbine now shares the reusable
   columbine flower grammar. `staticPlantRoles()` treats a declared
   `look.fruitStyle` as fruit rather than a dry seedhead and assigns winter
   interest only when a Winter seed color is authored. The dev-only
   `dev/colorado-review.html` contact sheet covers both renderer modes, all
   seasons, and sprite-edge checks.
   **Texas/Arizona Phase 4:** twelve straight species bring the catalog to 527
   base records / 377 nested choices. The independent Texas and Arizona source
   reviews and implementation decisions live in
   `docs/plant-data/phase4-implementation.md`. There is no region matching, so
   Texas subregions, Arizona low desert versus high country, local origin,
   rainfall response, drainage, humidity, and safety limitations stay visible
   in descriptions rather than becoming automatic regional claims. Eight
   shrubs carry their authored mature woody spreads; blue palo verde uses
   normal tree placement with a 25-foot planning crown. Reusable data-gated
   drawing options add rolled `flowerShape:'turkscap'`, bounded `daisy` and
   `pea` flowers, filament `bloomStyle:'powderpuff'`, propagated shrub flower
   `eye` colors, and broadleaf-tree `twigCanopy`/`canopyWash:false` controls for
   an airy green-barked canopy. No renderer checks a Phase 4 species key.
   `dev/phase4-review.html` covers the Texas and Arizona batches in both
   renderer modes, all seasons, and sprite-edge checks.
   The 27 cultivar-free Southwest/desert forbs carry a sourced `heightIn`
   (2026-11-03, plant work log), the typical height in flower — except the
   agaves and sotol, whose flower stalk is rare or once-in-a-lifetime and
   whose `heightIn` is the rosette's; ocotillo's is its canes (15 ft).
   **Carolinas/humid Southeast Phase 5:** eight straight species bring the
   catalog to 535 base records / 377 nested choices. The independent woodland
   and meadow/woody source reviews and implementation decisions live in
   `docs/plant-data/phase5-implementation.md`. There is no region matching, so
   Carolina mountain/Piedmont/coast distinctions, local origin, propagation,
   spreading, wet-site, sex/fruit, leaf-persistence, and regional mature-size
   limits remain explicit in descriptions instead of automatic claims.
   Yaupon holly carries its mature shrub spread; sweetbay magnolia uses
   normal tree placement and permits ground-layer planting beneath its canopy.
   Blue mistflower joins the existing mistflower presentation group and swamp
   sunflower joins the sunflower group while both remain exact species in
   search and saved references. Reusable, data-gated drawing controls add
   raised mat flower heads (`matHeadRise`), five-lobed tubular spikes
   (`spikeStyle:'starTube'`), optional trumpet throats (`tubeThroat`), nodding
   vertical-grass plumes (`plumeNod`), and broadleaf magnolia flowers
   (`flowerShape:'magnolia'`). No renderer checks a Phase 5 species key.
   `dev/phase5-review.html` covers both four-plant batches in both renderer
   modes, all seasons, and sprite-edge checks.
   **The branch plates are texture on a crown, not the crown itself**
   (`drawConiferCrownMass` + `CONIFER_MASS`): measured on the plate passes
   alone, an upright conifer carried only 13-27% ink inside its crown box
   (Atlas cedar 13%, hemlock 17%, white pine 19%, blue spruce 21%) — every
   whorl had sky behind it and the tree read as a lattice, which is what
   "evergreens look empty" is. Each habit now lays one filled, scalloped
   underwash sampled off the SAME `coniferHalfWidth` profile the plates use, so
   mass and silhouette cannot disagree; one path, one fill, no new cache key.
   Its `inset` is load-bearing: a full-width cone took white pine to 61-99% and
   Atlas cedar to 75-97% crown ink, i.e. it flattened the two species whose
   openness IS the species, so pine and true cedar get a narrow core (~0.5) and
   the airiness lives at the rim where the whorls stick out past the wash,
   while spruce and scale sit near full width (0.86-0.90). Plate depth is also
   floored against the gap between whorls rather than left to `padThick` alone
   — free, since thickness costs no shape instance (§11a) — with the open
   habits taking a smaller floor. Result: dense habits 73-102% crown ink, open
   ones 38-69%, and luminance spread HELD or rose (Norway spruce 37.7→40.9), so
   they are fuller without going flat. Weeping
   forms also use `leaderBend`, `scaffoldDroop`, `asymmetry`, and numeric
   `leaderDroop` so their bowed leader and pendant secondary branches are
   structurally different from an upright conifer — and both of their length
   knobs are measured against **the ground**, not against `h`. Sizing a curtain
   as a fraction of `h` made it ~1.2x the gap between whorls, so it only filled
   the whorl it hung in: the tree measured 90% ink inside a plain cone, i.e. an
   ordinary conifer wearing tassels, which is what "weeping trees don't look
   weeping" is. Now `scaffoldDroop` is the fraction of its OWN length that an
   arm falls (so the tip finishes below its origin) and `weepFall` the fraction
   of the remaining drop to the ground a strand covers, which self-scales: a
   low broad cascade and a tall narrow drape come out of the same numbers, the
   upper limbs carry the long curtains because they have the room, and strands
   now cross 3-5 whorls instead of 1-2. Curtains carry foliage down their whole
   length (`drawConiferCurtain`, one tapering ribbon per strand — a needle
   habit tufts instead, and thins by strand COUNT, since a fascicle is
   `needleLen` long whatever the branch does and capping its radius just made
   wisps). Weeping gets no crown mass at all: a conical underwash behind the
   curtains is the exact silhouette the habit exists to avoid. Do not add
   per-species renderer branches. Reads the season's `fol`/`bloom`/`seed`/`eye` colors; woody
   forms draw trunk/twigs every season and leaf out only when `fol` is
   present (redbud blooms on bare branches: `bloom` without `fol`). Bloom
   staggering: `bloomLevel(key,variant)` resolves the exact cultivar and
   rises/holds/fades across its authored month window; the flower pass thins
   to that fraction of stems. Tray icons/previews pass
   `bloomLvl=1` to force full bloom. Adds snow caps when
   `AMBIENCE[season].snow`.
7. **`game`** — the single mutable state object (mode, plants map, `bulbs` map — a second layer sharing tiles with plants —
   `terrain`, `houses`, `buildings`, `fences`, tool, timing).
8a. **Cache revisions** (`LAYER_CACHES` + `markLayerCacheChanged`, world.js) —
   `game.rev` bumps on EVERY mutation, which is right for undo and for "is the
   model dirty" and wrong for the render caches. Each layer edit declares what
   it actually invalidates: `scene` (`game.sceneRev`, the renderer's entity
   list), `plants` (`game.plantsRev`, the shrub index), `pots` (`game.potsRev`,
   the pot tile index), `trace` (`game.terrainRev`, the organic region cache —
   implies ground; it also keys the elevation grid), `ground` (`game.groundRev`,
   the baked ground layer), and `shade` (`game.shadeRev`). **A layer not in the
   table invalidates everything**, so adding a layer is correct by default and
   only gets cheaper once deliberately classified.
   **`shade` is set by nothing in the table — only by the unclassified
   fallback.** The shade map is keyed on a signature of the TREES (§9), which
   covers every layer above by construction; the flag exists so that a layer
   nobody has classified yet — a pergola, an awning — cannot silently leave the
   map stale. A test pins that.
   **`houses` and `buildings` carry `trace`, not merely `ground`**, because
   `isLawnTile` put walls into the organic edge classification (§11): a footprint
   drawn against an existing bed has to retrace that bed's arcs, or they stay
   soft until the next unrelated terrain edit and the fix looks like it never
   ran. That is this table's trap in reverse — both were deliberately classified
   cheap BEFORE they mattered to the trace. Cost is one retrace plus one full
   bake per structure mutation (retrace measured 2.7ms on a 1072-tile, 8-region
   garden), and it lands only on footprint editing, house placement and structure
   erase — never on planting, painting or panning. The footprint editor mutates
   per brush STAMP, so a long edit drag pays it repeatedly; if that bites, route
   structure damage through the located `groundDamage` path so
   `GROUND_EDIT_SETTLE` can absorb the burst.
   Before this, the scene list, the shade map and the shrub index were all keyed
   on `game.rev`, so painting one path tile rebuilt an entity list holding no
   terrain, a shade map fed only by trees, and an index of shrubs — measured
   11.1ms → 4.6ms per edit frame on a quarter acre (69x69, 1486 plants), i.e.
   ~6.4ms/frame of pure waste for the whole length of every brush drag, on top
   of the ground rebake. The residue is the terrain trace, which genuinely did
   change. Two traps this has to keep clearing: **elevation still bumps
   `scene`** even though nothing in a scene record is elevation-shaped, because
   `screenOf` subtracts the terrace lift and `plantRenderDetail` bakes
   hedge/bamboo neighbour offsets in SCREEN space (depth is elevation-free, so
   the sort was never at risk — only the baked detail); and **`addBuilding` and
   `removeBuildingAtIndex` mutate their layer IN PLACE**, so `sceneStale`'s
   object-identity check is blind to them and the revision is the only signal.
   (The removed multiplayer `mergeMap` was the third such mutator and the reason
   this trap was found — any new in-place layer edit has to bump its revision
   itself.)
9. **Time helpers + phenology** — `absDay()`, `calClock()`
   (day/season/year/frac). Drawn plant size = `plantGrowth(p)` =
   `plantEstab(p)` (0..1 over 10 *growing* days — `growingDays()` skips
   winter, so winter planting waits for spring) × `seasonEnvelope(key)`
   (the perennial year: cut back to 0.12 at spring day 1, regrow on the
   species' `phen` schedule — cool wakes day 0/full day 14, mid 4/24,
   warm 7/28 — full through fall, winter holds full-size dead structure).
   A plant that keeps its top skips that cutback and stands at full size all
   year: `holdsWinterLeaves` reads an `evergreen` role or a green Winter `fol`,
   and a record's own **`noCutback:true`** says it outright (0.9.95) for the
   thirteen yuccas, agaves, sotols, hesperaloes and ocotillo, whose grey and
   blue-green winter leaves that colour test cannot read, and whose canes, for
   ocotillo, are wood. It is a field rather than the `evergreen` role because
   that role also weights the Japanese and Formal style lists. False aloe dies
   back and is not marked. Establishment still grows a new planting in.
   Woody plants (`type` shrub/tree) skip the envelope entirely — no spring
   cutback — and establish over `grow` *years* of growing days instead of
   10 days. Bulbs (`type` bulb) use `bulbEnvelope()`: spring bulbs are up at
   spring day 0, full by day 1.5, yellowing away by day 15, and underground
   (growth 0, render-culled) the rest of the year. `bulbSeason:'summer'|'fall'`
   moves that envelope for later geophytes. A fall bulb may opt into
   `springFoliage:true` when its leaves are a separate spring event (Colchicum
   and ivy-leaved cyclamen), and `winterFoliage:true` when that leaf carpet also
   persists through winter (ivy-leaved cyclamen only); the seasonal `sea` slots
   keep those leaves separate from the naked fall flowers. `bloomDay` sequences compact,
   single-season bloom (crocus 1 → camassia 9) and overrides the phen center in
   `bloomLevel`; long-running bulbs such as Dahlia omit it and use one continuous
   `bloomMonths` window. `canopyRadius()`/`shadeAt()`: trees shade `woodyRadiusTiles(P)`
   tiles, derived from real `spread` inches and scaled by establishment; never
   use `cw` for shade or footprint radius. Planting in active true-establishment
   shade is refused unless the plant is `sun:'part'` (T9 may soften that into a
   warning, but the radius source stays the same). **Display vs rules (woody T1)**: `effectiveEstab(p)`
   is the display lens — real establishment normally, 1 under the design
   "Established" preview — and every establishment-derived *visual* reads it
   (shade washes + stunting, the plan sheet's canopy circles, shrub-footprint
   styling, the card's "Shown at mature size — N% established today" line).
   Placement RULES always read true establishment: `shadeAt` /
   `shadeInfoAt(x,y,future,real=true)` hit a second rules-map slot
   (`ensureShadeMap(real)`; outside the preview the maps coincide and the
   real slot is never built), so toggling the preview never changes what's
   legal — full-sun plants CAN be placed under a preview-mature canopy; they
   render stunted, their card says Struggling, and the hover diamond warns
   amber (red only where placement will actually refuse). `sceneKey` and
   `shadeMapKey` carry the preview flag so shade trees/stunting rebuild on
   toggle. The plant card reports establishment, and since 0.9.196 what the
   season is doing where that is why a plant looks small.
   **A tree or shrub is planted at a HEIGHT and stays it** (0.9.221; `sz` on the
   record, `fixedWoodySize`, `woodyDraft`, `woodySizeChoices`, `woodySizeFromFt`/
   `woodyFtFromSize`, `woodyBrushChoice`, `freezeWoodySizes`, world.js;
   `resizeWoodyPlant`, `woodySizeRow`, commands.js; `chooseWoodySize`, tray.js).
   Kevin: watching trees get bigger every year made a design hard to judge,
   especially stepping through the years to check the bloom, and somebody
   drawing their yard has a 10 ft serviceberry, not one heading for 20 ft. The
   brush's New/Young/Mature became HEIGHT chips: what a nursery sells (a tree
   3-8 ft, a shrub 1-3 ft, never below the drawing's sapling floor of 0.12 of
   mature for a tree and 0.25 for a shrub), round steps between (a ladder of
   round numbers in the reader's units, about evenly by ratio), and mature: a
   serviceberry 6, 10, 15, 20 ft, a white oak 11, 20, 30, 50, 90 ft. A chip's
   label is read back off the size it stands for, so it says the height drawn.
   `game.woodySize` is WHERE along a plant's chips the brush is (0 smallest, 1
   mature), so switching species keeps "the second size", not "10 ft".
   The record's `sz` is the growth 0..1 for that height through the floor, and
   `plantEstab`, `effectiveEstab`, `displayPlantGrowth` and `sceneEntGrowth`
   all answer it, in BOTH views: the clock never grows a sized tree, and Today
   and Established now differ by the herbaceous plants alone. So its shade, plan
   circle, footprint and card follow the height chosen, and a sized tree bakes
   one sprite bucket for good. Its card says "Shown at 10 ft. Mature: 20 ft."
   and carries the same chips, which resize it as one undo step through a NEW
   record (the tree index signature carries `sz`). `d` is still backdated by the
   years the size stands for, so an older build draws it near that size. A
   record without `sz` (a hand-made test record, `stressGarden`) establishes by
   the clock as before. **Opening a garden saved before this freezes each tree
   and shrub at the size it was DRAWN** (`freezeWoodySizes`, from `loadSolo`
   once the clock is restored, active and inactive schemes): 1 under
   Established, which drew woody plants full grown, its real establishment at
   the saved clock under Today. Nothing is marked changed; the next save writes
   them. An import refuses an `sz` outside 0..1. Not done: shade by canopy
   density (a birch or a serviceberry casts light shade), which is the next step.
   **Trees are drawn at their real height** (0.9.224; `TREE_TRUE_FT`/`TREE_SQUEEZE`,
   `treeDrawnFt`, `treeVisualH`, `treeDrawGrowth`, core.js; `treeDrawGrowthOf`,
   world.js; `treeTrunkW`/`TREE_TRUNK_MAX`, `TREE_WASH`, draw.js; `TREE_SPRITE`,
   renderer.js). Measured once sizes were chosen: perennials and shrubs stood at
   a median 100% and 96% of their real height on the `PX_PER_FT` scale, trees at
   37% (24-63%), so a 10 ft serviceberry stood as tall as Joe Pye weed and a 12 ft
   lilac twice its height. T10's log blend of the art width toward the real crown
   is gone: a tree's drawn height is its real height up to 30 ft and squeezed above
   (`30*(h/30)^0.4`: a 55 ft birch draws as 38 ft, a 90 ft oak as 47), its width
   the art's own cw:h of that, never past the real crown. A tree at a chosen size
   is drawn at the scale of ITS height: `treeDrawGrowth` turns its growth into the
   one the drawing needs (identity under 30 ft), applied where growth is handed to
   the drawing (`displayPlantGrowth`, `sceneEntGrowth`, the guidebook stage), never
   to `plantEstab`, so shade and rules are untouched. Three things the bigger trees
   showed, each fixed: the art's trunks (a median 6% of the height, 8% on small
   trees, a 20 ft serviceberry on stems near a foot thick) are held to 5% of the
   drawn height, which the pipe model shares among a multi-stem tree's stems; the
   crown's underwash (a few tenths opaque, the foliage 30 darker) read as a ghost
   over the lawn and is now 3.4 times denser, at most 0.9, the foliage 10 darker,
   with 15% more leaf masses (a layered or open habit, which has no wash, stays
   airy); and memory, since the trees on screen are the cache's working set: at
   100% on the arboretum and woodland test gardens 106/85MB uncapped, so a tree's
   picture is held to 250k device pixels (55/48MB), a mature oak at 100% baked at
   about half the screen's resolution. Measured: Firefox stayed accelerated on the
   arboretum (pan 82 -> 94fps, fast-forward 81 -> 95 against the release before),
   and WebKit's whole-session check ran clean with its sprite memory the same as
   before (it zooms to 140%). Not measured on a device.
   **The Established view lives through the year** (0.9.196; `seasonGrowth`,
   `displayPlantGrowth`, `NEW_GARDEN_DAY`, world.js; `sceneEntGrowth`,
   `seasonGrowthNow`, renderer.js; `dailyOpenDay`, screens.js;
   `plantSeasonNote`, commands.js). `displayPlantGrowth` was a flat 1 under
   Established: the design at full summer size wearing each season's colours.
   So the default view had no spring. On March 1 every perennial stood full
   size, where a real one has been cut to its crown, and the bulbs that carry a
   garden through April were drawn under three feet of foliage (Kevin, looking
   at a recreation of a published design: "bulbs appear small and not a lot of
   them"). It is now `seasonGrowth(key)`: a perennial's cutback and regrowth, a
   bulb coming up and going under, 1 for a tree or shrub. So **Established is
   Today with every plant grown in**, and the two differ by establishment alone
   (a test walks eleven kinds of plant through the year and holds the views
   equal for a plant long in the ground). `effectiveEstab` and everything read
   off it (shade, stunting, plan circles, footprints) are unchanged, and it is
   still not a clock. Four things had to move with it.
   *A new garden opens in late summer* (`NEW_GARDEN_DAY` 28, the first day
   every herbaceous plant is at full size; `resetNewGardenState`). It was day
   0, March 1, which was harmless while Established drew full size and would now
   greet a gardener with a cut-back crown for everything planted. The demo
   garden was already saved on that day.
   *A daily challenge opens in mid-season, not on the first day of its season*
   (`dailyOpenDay`): Spring on day 7, bulbs in flower over low perennials;
   Summer on `NEW_GARDEN_DAY`; Fall and Winter on their first day, when
   nothing is still growing. A saved attempt keeps its day.
   *What cannot be seen says why.* A new garden opens with spring bulbs under
   ground, so the planting message says "It is under ground now and comes up
   in spring", and in spring a perennial's says it is cut back
   (`plantSeasonNote`, in place of the Drift hint; a drift and a drag say it
   of all of them). The plant card's status reads "Shown grown in." and adds
   "Cut back for spring: N% regrown." or "Under ground now.".
   *The per-record answer is kept by clock AND view* (`sceneEntGrowth`'s
   `_gE`): the two views give different sizes at one instant. Under
   Established it is one answer a species, so a running clock asks once a
   species a frame (`seasonGrowthNow`), not once a plant.
   A garden SAVED in spring now opens showing spring: there is no way to see
   full-size perennials while the clock stands in March but to move it. That
   was the choice (Kevin picked "replace, open in summer" over a third view).
   Cost, headless Chrome, a held fast-forward through a year in Established,
   0.9.195 -> this: frame spacing through spring 53.7 -> 51.4ms at the whole
   view of the 16,000-plant garden and 17.4 -> 17.3 at 45% (the bake allowance
   was already spent either way), 10.6 -> 10.7 on the woodland test garden, 2.4
   -> 2.7 on the demo garden; sprite bakes a frame in spring 0.3-1.9 -> 1.6-5.7
   on the demo garden, since plants now pass through their growth buckets as
   they do in Today. A paused garden re-bakes nothing either way.
   **Established display caches use the season, not the absolute day** (0.9.37).
   `sceneKey` and the display `shadeMapKey` retain their records throughout an
   unchanged season: those canopies are already mature. Today scene/shade and
   the separate placement-rules map still use the absolute day, because true
   tree age can change them. Growth and bloom buckets remain live draw inputs;
   this optimization must not freeze them. A 2,735-plant stress garden's Summer
   day 24→25 previously spent 32–33ms rebuilding identical scene records and
   shade values (about 22ms of that shade). Both caches now retain their identity.
   `shadeMapKey` is keyed on **`treeIndex().treesRev`, not `game.plantsRev`**:
   shade is cast by trees and nothing else in the model can change it. The
   rebuild is O(trees x reach²) and a mature cottonwood's reach spans the whole
   plot, so it is not cheap to redo for nothing — 5.35ms on a quarter acre, and
   design mode's default Established preview forces every tree to maximum
   radius, i.e. the default IS the worst case. (Measured with zero trees it is
   0.14ms: the cost is the sun-path math, not the six `GW*GH` arrays it
   allocates. Don't "fix" the allocation.)
   **`plantsRev` was the right LAYER and the wrong granularity.** It bumps for
   any plant edit, so a drag-to-plant stroke threw the map away on every stamped
   tile — and a groundcover casts no shade. Measured on a 46x46 garden with 63
   trees, a forb drag frame cost 13.13ms of which **3.92ms was this rebuild
   producing a byte-identical map**. `treeIndex()` (world.js) scans the plants
   once per `plantsRev` and compares a signature of what actually feeds the map
   — which trees exist, where, of what species and cultivar, planted when — then
   turns that into a small integer. The signature is compared THERE and not in
   the key, because `shadeMapKey` is rebuilt on every `ensureShadeMap` call
   (~690 of them a frame from `buildScene`, via `shadeScoreAt`) and a 2KB key
   would cost more than it saves. `ensureShadeMap` iterates the index too, so
   there is one definition of "casts shade" and no second scan of the planting.
   This is the `LAYER_CACHES` idea one level in: the layer was classified, but
   not the kind of edit within it.
10. **Iso math + view rotation + world layout** — `isoX/isoY`; the camera
    looks at VIEW space: `worldToView`/`viewToWorld`/`viewDirToWorld` rotate
    world<->view per `game.rot` (90° steps, R key / ⟳ button; `rotateView()`
    snaps the camera). `screenOf` (world->screen via view), `viewScreen`
    (view->screen), `viewDepth` (depth-sort key), `tileAt` (screen->world).
    **The tile-CORNER lattice is a second space and rotates differently:**
    `worldToView` reflects around tile INDICES (`GW-1-x`) and tile x owns
    corners {x, x+1}, so putting a corner through the tile transform lands on
    the next tile's corners. It happens to be right at rot 0 — `screenOfFlat`
    of a tile index IS that tile's top corner, so the two lattices coincide —
    which is exactly why this shipped broken: at rot 1/2/3 every corner-space
    drawing sat a whole tile height (38px) off its own tiles, visible as the
    building outline floating away from its footprint and the organic terrain
    blob sliding off its bed. **`cornerToView`/`screenOfCorner` is the corner
    transform** (`GW-cx`, since the lattice has GW+1 points; equivalently
    `worldToView(c-0.5)+0.5`), and anything holding tile-corner geometry —
    building `vertices`, `traceOutlines` loops in `paintGround` — must project
    through it. A test walks all four rotations. Separately, a screen-space
    face drawn from a neighbour test must ask **view** directions via
    `viewDirToWorld`: `drawElevationSides` always did, `drawBuildingTile` did
    not, and struck its extruded rim across the footprint's interior at rot 2.
    **The DRAWING BASIS is a third thing, and it has to be a rotation, not a
    mirror.** `isoAxes(rot)` (draw.js) is the screen step of one tile along world
    x and y — what every turned piece (pots, seats, supports, water features,
    fire pits, the dressed boulder, the guidebook's props via `gsAxes`) is drawn
    from — and it is DERIVED: `worldDirToView` (world.js, the linear part of
    `worldToView`, pure in `rot`) through `isoX`/`isoY`. It used to be a typed
    table whose rot 1 and rot 3 rows had x negated, i.e. the rot-0 basis
    reflected rather than turned; `gsAxes` carried a copy. Positions were right
    (every piece centres through `groundCenterRot`), so `measureFootprintCentres`
    and `verifyStructureSprites` never saw it — what it did was draw each piece as
    its mirror image at those two rotations. Measured before the fix: every boxy
    pot, trough and basin lit on the screen-RIGHT at rot 1/3 and the left at 0/2;
    a face-1 sun lounger drew exactly as a face-3 one, head at the wrong end of
    its footprint; bench backs and the wall spout's backboard on the wrong side;
    a fire pit's seeded stones and logs flipping as the camera went round it. Of
    572 piece x facing x rotation cases, none at rot 1/3 drew as any real facing;
    after, all 572 draw exactly as their own. (Fire pit LIGHTING was never wrong:
    `fpLight` projects its normals through the same basis, so it stayed
    screen-consistent — steel measured lit-left by 27 levels either way.)
    `isoBox`'s 5th colour is the screen-RIGHT face and its 6th the LEFT one — it
    reads that off the corner order, which only a proper rotation preserves, and
    the parameters used to be named the other way round. Note the rot-0
    conventions themselves differ, untouched here: pots, seats and fire pits are
    lit from the left, the reflecting basin, the spout trough and the dressed
    boulder from the right. A test pins the basis to `screenOf`'s own step at all
    four rotations, its handedness, the stage's copy and isoBox's sides.
    World logic never rotates — only the mapping. `rotateView(dir)` also
    fires from the R key or the ⟳ button, and crossfades into the new view while
    the compass marks orbit round to their new edges (§11i). (Two-finger twist was removed — it
    fought the pan/zoom gesture; see the note above.)
    **Irregular lots**: `game.plotShape` (optional, saved;
    null = full rectangle) is a 4-vertex polygon on the tile-corner lattice
    masking the GW×GH rectangle into the player's real lot. `setPlotShape`
    validates (4 clamped integer verts, non-self-intersecting, ≥9 enclosed
    tiles) and rebuilds the derived `plotMask`; `onPlot(x,y)` is the ONE
    legality predicate every placement guard funnels
    through (`applyToolAt`, shrub/house/fence/firepit/boulder/building
    placement, `selValidDest`, flood fill, erase). `setWorldSize`
    always clears the shape. Rendering agrees with the mask: `paintGround`
    skips off-lot tiles (void draws nothing — styling deliberately deferred),
    organic terrain edges treat the lot line as HARD (beds butt exactly into
    it), the compass ray-casts the polygon (`rayPolygonExitT`), the plan
    sheet strokes the deeded boundary, and worlds-list thumbnails
    point-in-polygon test the saved blob's own shape (`blobOnPlot`). Cache
    keys ride `plotRev`/`groundRev`/`terrainRev` — nothing new per frame.
    `seedWalkway()` lays the
    starter walkway as ordinary path terrain at world creation (so the
    shovel can remove it like anything player-laid; saves without `wv` get
    it seeded once on load). Houses live in `game.houses` — an array, so a
    garden can hold any number (each `{x,y,w,h,wall,roof,sizeFt}`, sized in
    real feet via `HOUSE_SIZES`). `houseAt(x,y)` finds the house on a tile;
    `inHouse`/`isDoor` iterate the array; `doorPos(h)` takes a
    specific house (door tile centered on its south side). `game.houseDraft`
    holds the settings the **Place** tool stamps the next house with; placing
    adds a house (overlaps with another house are refused), and the **Erase**
    tool on the
    *landscape* layer removes any house it sweeps (`eraseBrush`). Existing
    houses can be recoloured/resized through the model by erasing and re-placing. **No tray arms the
    House tool any more** — its size/wall/roof chips lived in the story-mode
    branch of the Site tab, which the design branch (site photo / north / Draw
    footprint) always shadowed; houses now reach a garden through a legacy save
    or a shared one. `placeHouse` remains for compatibility; the current
    planner's structure-authoring UI is Draw/Edit footprint, described below.
    `defaultHouse()`/`defaultDraft()` pick a shed on small plots, a cottage
    on big ones; legacy single-house saves (`house`) migrate to the array.
    **Design-site footprints are separate from houses.** `game.buildings` is
    an array of `{id,vertices,status,label,fill,edge,t}` polygons whose
    vertices sit on the tile-corner lattice (see the corner-transform note in
    §10 — they must project through `screenOfCorner`). `buildingTiles()`
    derives (and WeakMap-caches) their occupied tiles;
    `buildingAt`/`siteStructureAt` make them non-walkable and non-plantable
    without adding an interior model. `buildingAt` tests the cached
    **`buildingTileSet`**, not the tile array — it sits under every
    `applyToolAt`, so a `.some()` down a 280-tile footprint was ~280 compares
    per painted tile (same lesson as `shrubIndex`).
    **`fill`/`edge`, not `roof`/`wall`.** Those names came wholesale from the
    house model, which really does have a roof and walls; a footprint is a
    diagram, where the "roof" was the entire shape and the "wall" was a few
    pixels of rim. `normalizeBuildingStyle` reads the old keys, so existing
    gardens and shared files keep their colours, and the tray says Area / Edge.
    **A placed footprint is editable** (`building-edit`, the Site tray's *Edit
    footprint*): a brush-bar seg picks Add / Remove / Rename, the first two
    take the shared disc size. The MODEL does not change — an edit rasterises
    the polygon to tiles, applies the brushed tiles, and traces the result
    straight back to a polygon with `traceOutlines`, the same function the plan
    sheet and organic terrain edges use. So the save format is untouched and an
    older build just sees an ordinary footprint. The price: a footprint stays
    ONE simply-connected ring, so an edit that would punch a hole or split the
    building is refused — both are `loops.length!==1`. Two supporting seams in
    the `TOOLS` table: **`overSite`** exempts this one tool from
    `applyToolAt`'s "nothing goes on top of a building" guard (its hook
    re-checks houses, doors and occupancy itself), and **`stamp`** hands it the
    WHOLE brush disc at once — per-tile is right for paint, where each tile is
    an independent write, and wrong here, where every tile rebuilds and
    re-traces the polygon: measured **6.11ms → 1.33ms** for one 7-wide stamp on
    a 280-tile footprint. Batching is also more correct, since a disc applied
    tile-by-tile can transiently look like a hole and be refused. Rename is
    tap-only (a drag would open one dialog per tile) and goes through
    `showPrompt`, showConfirm's panel with a text field. The canvas label is
    the NAME, falling back to the status — a garden has sheds and a garage, and
    `label` had been in the model all along with no way to set it.
    The Site tray's **Draw footprint** tool collects orthogonal corners, closes
    at the first corner or the on-canvas action, and validates a clear, flat
    site before `commitBuildingFootprint` stores it. Drafts are transient;
    only committed polygons save/sync/undo. Existing vs Proposed changes the
    visual treatment, not collision behavior. The live draft edge uses the
    same dominant-axis orthogonal snap as placement, projects directly onto
    the visible tile-corner lattice, and labels its length in feet. Committed
    footprints render as translucent, per-tile depth slices
    with a strong polygon perimeter: nearby plants can sort in front and plants
    behind remain legible, while the building still clearly defines bed edges.
    Erase removes a whole footprint.
    `tileTerrain()` reads player-laid terrain from `game.terrain`.
    **`elevationAt` reads a flat `Int8Array` grid, not the keyed map**
    (`elevationGrid`, world.js). `screenOf` calls it on every lookup — ~2,600
    times a frame — and the `` `${Math.round(x)},${Math.round(y)}` `` key was
    ~85% of its cost: `screenOf` measured 0.0965µs against `screenOfFlat`'s
    0.0075µs, the identical maths without this call. Most gardens have no
    elevation at all and were paying it in full. The grid rides `terrainRev`,
    which an elevation edit already raises (`elevation` carries a `trace`) and a
    planting edit never does, plus map identity and the plot size. Two things it
    must keep: `Math.round`, not `|0` — a free-planted clump passes a sub-tile
    offset and must round onto its tile rather than truncate off it — and the
    keyed map as a fallback for coordinates outside the grid, which is the only
    way a legacy blob's off-plot record stays visible. A test compares the two
    paths tile by tile, fractional coordinates included. The grid also records
    `lo`/`hi`, the lowest and highest level any tile stands at, and **`tileAt` probes
    only those levels** (0.9.71): it runs on every pointermove and in the renderer's
    corner inversions, and used to try all six non-zero levels on a garden that has
    none. A test compares it with the full probe at all four rotations.
    Fences live in `game.fences` as tile structures (`{style,height,gate}`):
    normal fence tiles block movement, gate tiles are walkable, and adjacent
    fence/gate tiles visually connect. **They are drawn at `PX_PER_FT`
    (§11d)** — a real height in feet, not the hand-picked 26/36px they carried
    before, which made a 6 ft privacy fence the drawn height of a 22-inch
    sedge. `FENCE_STYLES` names a `infill` panel recipe per material and
    `fencePanel` is the one painter (see §11d); `FENCE_HEIGHTS` is
    3/4/5/6/8 ft with a per-material `heights` range, and `fenceHeightFor`
    snaps rather than resets when you switch material.
11. **`render(t)`** — sky, then a camera-windowed pass: the four screen
    corners invert (via `tileAt`) to a padded world-tile bounding box, and
    only those tiles draw.
    **The ENTITY pass culls in screen space instead**, because that tile bbox is
    the bounding box of a DIAMOND — the same trap the ground bake's margin note
    records below, and the same conclusion: ask a containment question in the
    space the containment happens in. Measured, the surplus was 60% of the pass
    on a 375x812 phone and 71% on a quarter acre, and every one of those
    entities had its sprite key built, its cache looked up and a `drawImage`
    issued before the browser clipped it away. `setEntScreenBounds` (renderer.js)
    bakes each record's camera-free screen box once per `buildScene` — the camera
    is a pure translation and W/H only shift the origin, so the frame adds
    `W/2-cam.x` and `H*0.24-cam.y` and rejects with the same four numeric
    compares as before. Elevation is baked in too, which is safe because it bumps
    `sceneRev`.
    Three things that box has to keep right, each of which cost a wrong answer
    first. It is the tile diamond **plus** the drawing's reach, not the max of
    the two — taking the max let two seats out of their boxes and they drew
    visibly from off screen. It allows for the **wind**: `drawPlantMaybeCached`
    skews the blit by `sway*0.05` of the drawing's height, and leaving that out
    was the last 16-41px of error. And the reach comes from `plantDrawBox` /
    `structDrawBox`, which the SPRITE bakes also use — one definition, so a box
    cannot be right for the cache and wrong for the cull.
    **`structDrawBox` also fixed a live rendering bug it inherited**: measured
    against the real ink at all four rotations, a seat escaped its box by 79px,
    a pot by 47 and a boulder by 12 — so those sprites were being clipped at
    rot 1/2/3 today. A piece's drawn LENGTH is its real length along its own
    axis, which projects past the diagonal span of the tiles it claims by a
    different amount at each rotation; one rotation proves nothing. (The
    boulder's 12 turned out not to be reach at all but its own POSITION — it
    drew through the corner lattice, half a tile off at rot 1-3 — and the box
    widened to hold it hid the bug from `measureStructBoxes` for months. A box
    that passes is not a drawing that is in the right place.)
    **The sprite KEYS are baked once per scene, not rebuilt per frame.** Both
    caches are content-addressed, which is what makes them work — but computing
    the key was itself uncached: `structSpriteSpec` ran 1.265us x 295 structures
    and the plant key 0.494us x 645 clumps (with a `JSON.stringify` of the
    detail bake in it) on every frame, for values whose only moving parts are
    two integers off the clock. `structSpriteSpec` memoises `_spec` on the scene
    record and `bakePlantKeyParts` bakes `kSlot`/`kTail`/`sv`/`hasBloom` in
    `buildScene`. **The invalidation is the record's own lifetime** — a rebuild
    makes new objects, so there is nothing to remember to clear — and that holds
    only while every input the key reads also rebuilds the scene, which is why
    `season`, `rot` and `lit` stay OUT of `spec.key` and are appended by
    `drawStructMaybeCached`: a night toggle does not rebuild the scene.
    `bloomLevel` is memoised per FRAME per species (off `PSPRITE.frame`), since
    every clump of a species has the same answer within a frame — 532 calls
    become one per species. Measured after: `computeStructSpriteSpec` 0 calls a
    frame, `structRecordSig` 0, `bloomAppearanceFor` 0, `bloomLevel` 532 -> 140.
    **What a frame still worked out for every record, and no longer does**
    (0.9.123). A sampling profile of perfBench's quarter acre (1,482 plants,
    2,101 records) with every frame drawing found a third of the frame's script
    in answers that had not changed since the last frame. Each is now kept, and
    each is kept against the thing that can change it:
    *The clock.* `bloomLevelForFrame`, `leafStageForFrame` and
    **`sceneEntGrowth`** (Today view's `plantGrowth`, on the record) keep their
    answer until **`gardenClockStamp()`** moves: the garden instant, or NaN
    while the clock runs on wall time, which never equals itself, so a running
    clock asks every frame as before. A planner opens paused and mostly stays
    paused; fast-forward and a Skip move `game.elapsedMs`, which moves the
    stamp. The look-ahead bakes borrow the clock and ask `bloomLevel` and
    `displayPlantGrowth` directly. `bloomWindowsFor` is kept per definition
    object (it rebuilt its arrays on every call) and its result is SHARED, so a
    caller may not write to it; `bloomLevel` reads the clock once, not four times.
    *The camera.* **`setEntDrawPoint`** bakes each record's draw point with the
    camera taken out (`e.px`/`e.py`: `plantScreenOf` for a plant or bulb,
    `structAnchor` for a structure, asked with the camera and canvas zeroed and
    the camera put back in a `finally`), and a frame adds `W/2-cam.x` and
    `H*0.24-cam.y`, as it does to the cull box. Pots, elevation and plants all
    carry `scene` in `LAYER_CACHES`, and rotation and plot size are in
    `sceneKey`, so nothing it reads can change without a rebuild.
    **`scene.bounds`** is the cull boxes again as one `Float64Array`
    (`[ox0,ox1,oy0,oy1]` at `i*4`): read off the records, the cull was a cache
    miss a record, 19ms a second. `scene.boundsFor` names the array they were
    built for, so a list a dev tool swaps into `scene.ents` falls back to the
    records.
    *The bucket.* The sprite key STRING (`rec._kk`, `spec.kk`) is rebuilt when a
    growth, bloom or leaf bucket (or the season, rotation or lighting) moves,
    not concatenated per record per frame. Only the string is kept: every cache
    lookup still runs, so no rule about what is in the caches changed. A draw-time
    memo on a scene record is named with an underscore (`_kk`, `_g`, `_spec`):
    `tests/browser-skips.cjs` compares a prepared scene with a fresh build, and
    a record's content is everything without one.
    *The wind* is three context calls a plant, not six (`blitPlantSprite`,
    `plantBlitScale`): inside `render`'s entity pass the garden canvas's
    transform is a plain scale, stated at the top of the pass, so the sheared
    matrix is SET (`setTransform(s,0,s*k,s,-s*k*by,0)`) and the scale set back.
    Composing the inverse shear measured the same and was not used: it leaves a
    matrix that is exactly a scale again only where the multiply is not fused,
    and it is on ARM. Any other caller (the selection ghost, the opening
    preparation's own canvas) keeps save and restore.
    Together, script per frame with every frame drawing: 3.47 -> 2.33ms on the
    quarter acre, 0.98 -> 0.73ms on the demo garden. Against the release with a
    software raster (where the release is bit-identical to itself), at most 122
    of 789,000 pixels differ, by 1/255: the folded matrix rounds differently.
    Not done, on purpose: keeping the cache ENTRY on the record, and skipping
    the LRU re-insert for a sprite drawn last frame. Both touch what the caches
    hold (35 tests clear `PSPRITE.map` directly) for about 3% each.
    **The shrub-footprint pass culls the same way**, and it is the third place
    this trap was found: the resting `'base'` discs were drawn for every shrub
    surviving the tile bbox, and each is a large translucent ellipse fill and
    stroke, so the surplus is pure overdraw. `buildScene` bakes the ellipse's
    camera-free screen bounds onto the shrub record. Measured on a quarter acre
    at phone size, **67 passed the old test and 13 were on screen**.
    `verifySceneCull` covers both passes.
    Three dev-only verifiers hold this up, beside `verifyStructureSprites`:
    `measureStructBoxes()` (does every box contain its drawing, at all four
    rotations), `measureFootprintCentres()` (does a multi-tile piece's INK sit
    over the tiles it claims — the blind spot the other two share, and the one
    that has cost three bugs; see §12e) and `verifySceneCull()` (diff the frame
    against one rendered with the cull disabled). The latter needs three things to be honest, each of
    which cost a wrong answer: both sprite caches pinned OFF (the no-cull arm
    draws ~700 more entities, which perturbs the bake budget and the LRU, so an
    ON-screen plant lands procedural in one arm and blitted in the other — a 1-6
    level difference smeared over the whole canvas); the clock PAUSED (growth
    and day/season boundaries otherwise change the scene underneath the
    harness); and each arm rendered until two consecutive frames
    are byte-identical, since the frame after a camera move is a warm-up. It
    still reports a handful of isolated pixels at ±1-8 of 255 — that is
    rasteriser batching between two draw sequences, does not respond to the
    slack, and is not what a dropped entity looks like (that is a contiguous
    blob of hundreds). **Its no-cull arm has to switch off the PACKED boxes
    too** (`scene.boundsFor=null`, 0.9.123): it widens each record's box, and
    the entity pass no longer reads the records (`scene.bounds`, above), so
    without that both arms cull alike and it passes whatever the cull does.
    Checked both ways: 0 of 16 cases on the demo garden, and 7 of 16 with every
    box cut 260 units short.
    The ground (grass / walkway / laid path /
    bed / flagstone doorstep) was the whole frame cost — 961 tiles of
    fills/strokes/blades redrawn every frame — so it's **cached in a
    world-anchored layer**: `paintGround` bakes viewport + a 200-CSS-px margin
    into `groundCanvas`, keyed **without** cam/zoom (season / rot /
    `game.edgeStyle` / canvas size / landscape-layer vis + `groundDataSig()`, a
    cheap signature of the sparse terrain/elevation/house data). The camera is
    a pure screen translation (`viewScreen` subtracts `cam`), so a pan frame is
    one integer-offset `drawImage` — measured 5.6ms → 0.08ms (65% → 2% of a
    panning frame on a 570-plant stress garden at 1600×900). Rebakes happen on
    key change, on leaving the baked margin, ~140ms after the last zoom tick
    (mid-gesture frames scale-blit the stale bake — briefly soft, never slow),
    and ~180ms after a pan ends (resting frames are freshly rasterized, never
    resampled). Water ripples freeze except at rebakes.
    **Mid-zoom, the ground bakes only when it has to** (`groundZoomDriftDue`,
    `plotGroundExtentDevice`, `GROUND_ZOOM_IN_MAX` 1.6; Sep 2026): when the
    scaled stale bake would leave ground missing on screen, or a zoom IN has
    magnified it past 1.6×. It replaced a flat 18% drift from the baked zoom,
    and a mouse wheel moves 12% a notch, so every second notch was a full bake
    — 13-15 in one wheel gesture on a 261-plant garden, each ~100ms of GPU
    raster at 2114×1241. Zooming OUT is where the question had to be asked
    properly: the minified bake shrinks toward the zoom anchor and stops
    covering the screen after ~16%, but what it no longer covers is only a gap
    if there is ground there, and once the whole plot sits inside the bake the
    gap is sky the sky pass already painted. Both tests run in DEVICE pixels
    with the blit's own arithmetic — the 0.8.39 lesson below, applied. The
    plot box pads the corner tiles' diamonds for terraces, faces and edging;
    verified in a browser by baking the whole plot into a scratch canvas and
    finding where ink actually landed, at all four rotations and three zooms:
    every pixel inside, 14-91px to spare. Measured live on top of the sprite
    stand-ins (Chrome 153, 164Hz, two runs a side): wheel zoom 51-53 →
    87-96fps, p95 frame 115 → 18-24ms, ground bakes 13 → 5-6 a gesture. The
    worst frame left (~150ms) was the settle bake itself, which is now a
    ground job (next paragraph). In Firefox 156 the
    same gesture went 25 → 40fps, but its sprite re-bakes (564, from 1578)
    still trip the acceleration give-up described with the sprite cache, so a
    wheel zoom there is one more way into the slow path.
    **The next ground picture is baked a band at a time, behind the one on
    screen** (`groundJob`, `ensureGroundJob`/`stepGroundJob`/`adoptGroundJob`,
    `groundJobTick`; Sep 2026). Three things asked for a
    full bake on a frame the gardener was watching — the settle at the end of a
    zoom, a season turn, a rotation — each ~100ms of GPU at 2114×1241. Each is
    now baked into a SECOND canvas (`groundSpare`), through smaller rectangles
    in `bakeGroundRect`: the clipped-strip path a pan already
    scrolls by, so there is no second way of painting the ground to get wrong.
    The finished picture is swapped in whole and the old canvas becomes the
    next job's spare, so the cost is one extra ground canvas, not one per job.
    The original 12 full-width bands now have four columns apiece:
    `GROUND_JOB_ROWS=12`, `GROUND_JOB_COLS=4`, `GROUND_JOB_BANDS=48` (the retained
    `band` counter counts chunks). Ordinary opening/zoom/rotation work advances
    four chunks per frame. Seasonal look-ahead charges each chunk to the SAME
    `AHEAD.budget` as sprites, reserving half for plants; explicit skips can use
    the whole allowance on ground before preparing sprites. Check time after
    each indivisible canvas operation; this is a cooperative limit, not a hard
    ceiling on one expensive draw. Pixel checks of the chunked ground versus a
    full rectangle found 0.075–0.115% changed pixels, confined to raster seams,
    with no missing ground; all 28 `dev/ground-verify.cjs` arms passed.
    *zoom* — past `GROUND_ZOOM_SETTLE` the soft stale bake stays up while the
    crisp one fills in behind it. *season* — while the clock runs toward a
    boundary (`seasonTurnAhead`: `GROUND_SEASON_LEAD_MS`, 1.5s of REAL time at
    the rate the clock is running, so fast-forward starts it a season-day
    sooner) the next season is baked ahead of it, and a Skip bakes its
    destination before it lands (see the prepared Skip, below the sprite
    look-ahead); a turn nothing got ahead of keeps the old season's ground
    until the new one is ready. That fallback is invisible under a crossfade
    and NOT under a Skip, which has none — the first cut claimed otherwise and
    a Skip showed a Fall sky over a Summer lawn for 12 frames. *rot* — once the view has been quiet `GROUND_IDLE_MS` (600), the
    NEXT rotation (the ⟳ button and R both turn one way) at the camera
    `rotateView` will snap to. That is why **`snapCamFor(rot)`** (world.js)
    exists: snapCam and the pre-bake must agree to the bit or the finished
    picture is on the wrong footing. One rotation cannot stand in for another,
    so a rot job not finished when the gardener rotates is finished on that
    frame — the bands already baked are the saving.
    A job is a promise about ONE picture — season, rotation, zoom, ground data,
    the layer objects, canvas size (`groundJobValid`) — dropped the moment any
    of those moves, and never swapped in on a stale footing. The camera is
    deliberately NOT part of it: a job baked at another camera is still the
    right ground, and the ordinary pan logic scrolls it into place. Work a
    frame is WAITING for (zoom, season) is queued by `render` and never
    displaced by a guess (ahead, rot); a real bake supersedes any job heading
    for the same picture; `game.photo` neither stands in nor queues. Camera and
    rotation are borrowed per band and restored in a `finally`; the season
    travels in `amb`, which is all the painters read of it.
    Measured live (rAF spacing, Chrome 153, 164Hz, 261-plant garden at
    2114×1241, same session, worst frame before → after): rotating after an
    idle 188-194 → 6-12ms; zoom settle 146 → 30ms; a Skip to the next season
    115-188 → 42ms; fast-forward across a boundary 206 → 48ms; pans unchanged
    (149/159 → 153/157fps). A band costs 2.5-8.7ms. `dev/ground-verify.cjs`
    still passes, and a job-baked canvas against a full bake of the same
    picture differs on 0.37-0.50% of pixels, all anti-aliasing along the band
    seams — compared GPU canvas to GPU canvas, since a CPU raster against a GPU
    one differs on 6-11% and would swamp it. Left: a wheel zoom OUT still does
    ~4 synchronous ~170ms bakes a gesture, because ground missing on screen
    (`groundZoomDriftDue`) cannot wait for bands.
    **A zoom on a big plot no longer bakes on its own frames** (0.9.190;
    `GROUND_SYNC_TILES`, `groundZoomNeed`, `groundWindowTiles`, `groundWide`,
    `groundWideTarget`/`groundHoldsPlot`/`groundWideValid`/`groundWideWanted`,
    `adoptGroundWide`/`storeGroundWide`, free jobs in `ensureGroundJob`/
    `stepGroundJob`). That bake costs by the TILE, and zoomed out on a big plot
    the window holds all of them: one wheel zoom out was 5 full bakes and frames
    to 153ms on a 93x93 plot, 7 bakes and 414ms on a 229x123 one; a zoom in, 3-4
    bakes and 130-352ms. `groundZoomNeed` is `groundZoomDriftDue` as two answers
    (1 SOFT, the old bake magnified past 1.6x; 2 GAP, ground missing on screen),
    since they want different things done. Where the bake window's tile bbox
    holds more than `GROUND_SYNC_TILES` (1,500; `dear`):
    *A gap is filled by a kept picture of the WHOLE plot* (`groundWide`, at the
    zoom and camera where the plot's ground just fits the bake canvas,
    `groundWideTarget`), swapped in for nothing. Once the whole plot is in the
    bake no further zoom out can uncover ground, so the rest of the gesture
    bakes nothing; the picture is MAGNIFIED until it ends, and the settle's job
    bakes the crisp one behind it as after any zoom. It comes from four places:
    the ground on screen whenever that holds the whole plot and is about to be
    replaced, by a job's swap (`adoptGroundJob`) or a bake on the spot (the full
    bake branch goes to another canvas); a job started on the first frame of a
    zoom out, finished on the spot if the gap arrives first (the chunks already
    baked are the saving); and a job while the view is idle, ahead of the
    rotation pre-bake. With none of those, the gap is ONE bake at the whole-plot
    target (`wideAhead`, the eased Fit's `viewTweenGroundTarget` idea) where it
    was one every 1.4x.
    *A zoom IN gone soft is baked behind the picture on screen*: a `chase` job
    at the zoom and camera of the frame that asked, stepped within
    `GROUND_CHASE_MS` (6ms of JS a frame, at least one chunk) and swapped in
    when done. It lands a little behind the gesture and the next starts; the
    last is the settle's. A chase is dropped when the wheel turns the other way.
    A whole-plot job is held to the same few ms whenever somebody is steering
    (`!groundViewIdle`), whoever started it: the idle one is a whole plot of
    chunks, and a pan begun while it bakes should not pay for them. With nobody
    steering it bakes a row of chunks a frame, as the rotation job does.
    *A FREE job's zoom is its own* (`j.free`: chase and wide). `groundJobValid`
    no longer asks it to equal the live zoom, `stepGroundJob` borrows the zoom
    with the camera and rotation and puts all three back, and `ensureGroundJob`
    reuses a job only at the zoom asked for (and, for `wide`, the camera: it is
    the one job whose camera is part of what it is).
    *The pan-margin rebake stands down for a dear gesture*: the coverage test
    already asks whether ground is missing, in the blit's own arithmetic, and a
    job's picture is always a camera or two behind.
    A window at or under the limit bakes on the spot exactly as before, so a
    plot of 38x38 or less, the classic 31x31 among them, takes none of this
    (a test drives a small plot through a zoom and holds it to full bakes and
    no third canvas). 1,500 is measured: at 2,500 a 46x46 plot kept three bakes
    and 45ms frames in a zoom out. **The price is softness and a canvas.** The
    whole-plot picture is stretched until the gesture ends: about 3x on a 93x93
    plot at 1440x900 and 5x on a 229x123 one, where paths and bed edges blur
    while the wheel moves and come sharp a quarter second after it stops. And a
    dear plot holds a third ground-sized canvas (9.6MB at 1440x900, about 15MB
    on an iPad), handed back on quitting and under `spriteMemoryPressure`.
    Measured live with a wheel of 12% ticks (headed Chrome, 164Hz, 1440x900),
    full bakes in the gesture and worst frame, before -> after. Zoom OUT: 46x46
    woodland 3 and 45ms -> 0 and 15ms; 69x69 arboretum -> 0 and 17ms; 93x93
    estate 5 and 153ms -> 0 and 29ms; 229x123, 7 and 414ms -> 0 and 52ms. Zoom
    IN: woodland 2 and 39ms -> 1 and 22ms; estate 3 and 130ms -> 0 and 25ms;
    229x123, 4 and 352ms -> 0-1 and 49ms. The demo garden is unchanged (2-3
    cheap bakes, 16ms). `node dev/ground-zoom-verify.cjs` holds each swapped-in
    picture to a full bake (Run/test). Firefox 161 stays accelerated on the
    estate garden (2,049 frames) at the same rates as the build before, and
    `webkit-check` is clean there. Not measured on a phone, where the viewport
    is smaller and the same plot is dear at fewer zooms.
    **The margin rebake looks wasteful and is not — do not "optimise" it the way
    0.8.39 did (shipped, broke the garden, reverted in 0.8.40).** Panning is the
    dominant desktop cost: measured on a real 70×39 garden, ONE SECOND of
    mouse-drag panning forces 2 bakes at a slow drag, 5 at a normal one and 9 at
    a fast one, each ~30ms. The tempting inference is that the bake window is
    CLAMPED to the plot, so once the whole plot is inside it a pan can reveal
    nothing new and the `panDev>=MD` rebake can be skipped. **The containment
    test is the trap.** Asking it in TILE space — does the tile bbox of the four
    canvas corners contain `0..GW-1 × 0..GH-1` — is wrong, because the preimage
    of a screen rectangle under this projection is a **diamond**, and the bbox of
    its corners is far larger than the diamond itself. So the bbox contains the
    plot while the plot's own corners sit outside the canvas, get drawn past its
    edge and are clipped away; skipping the rebake then slides that clipped edge
    into view as a hard vertical line with fence and plants drawing over bare
    sky. Measured on that garden: the tile-bbox test said "complete" at **every**
    zoom including fully zoomed out, while the plot's real screen span (4066 draw
    units) never fit the canvas (3275 at best) at **any** of them. So the
    premise is not merely mis-tested, it is false in practice — a correct
    screen-space test returns false always here, and the optimisation buys
    nothing. Two lessons rather than one: ask a containment question in the space
    the containment happens in, and note that the 0.8.39 pixel verification
    passed (0% differing over 600px, 1200px and diagonal pans) because it
    photographed the frame AFTER `GROUND_PAN_SETTLE` had re-baked, which is the
    one frame where both arms necessarily agree. **The artifact lives in the
    frames DURING the gesture** — verify those, or a pan test proves nothing.
    **A bake is FAR more expensive than `dev('bake')` says, and the fix is to
    bake LESS OF IT rather than less often** (`bakeGroundRect`,
    `scrollGroundBake`, `groundMarginStale`; Sep 2026). That event closes over
    command SUBMISSION and reports ~10ms; a readback-flushed frame carrying one
    bake measures **96ms against 13ms** for the same frame without it (Chrome
    153, 1440x900, the demo garden — Firefox 155: 46 against 3). Ablated, the
    bake simply IS the pan: with `paintGround` stubbed out the same drag runs at
    the display's refresh rate instead of 49fps, and with only the per-tile
    texture stubbed it runs at 158 — so the cost is the ~10,000 small
    tessellated path fills the grain lays down, which is what the grain is FOR
    (§11a). Nothing above is a reason to make the grain cheaper.
    The 0.8.39 note above is still right about its own idea, and this is a
    different one: not "skip the rebake" but "the rebake already has nine tenths
    of its answer on the canvas". A pan changes where the ground sits and
    nothing about what it is — `screenOfFlat` subtracts the camera and the
    jitter is seeded off the world lattice, so no pixel is camera-derived — so
    **translating the camera translates every baked pixel by one vector**, and
    the canvas can copy what it holds and repaint only the band that came into
    view. The trigger is unchanged (`panDev>=MD`), which is what makes it
    conservative: the same cadence as before, a cheaper bake.
    Four things it has to keep right, each of which was wrong first.
    The self-copy is **`globalCompositeOperation='copy'`, not source-over**:
    this canvas is mostly TRANSPARENT — any plot smaller than the margin canvas
    is a diamond in a sea of nothing — so a source-over self-draw lays the
    shifted picture OVER the old one and the vacated area keeps a **second ghost
    plot**, measured at 187,496 pixels on a 200px shift. The shift is **rounded
    to whole device pixels** and the sub-pixel remainder rides on the effective
    camera the canvas now records, so the picture is never resampled and the
    error cannot accumulate (the per-frame blit already rounds by exactly that
    much). The two exposed bands **must not overlap** — every tile is painted
    with translucent strokes over a bled base, so a tile painted twice comes out
    darker than its neighbours, a seam exactly where this is trying not to leave
    one. And the camera is borrowed and restored in a `finally`, the
    `gsBorrowCamera` pattern.
    **An EDIT cannot scroll — the data moved, not the camera — so it repaints
    what it changed** (`groundEditRect`, `tracePiecesOf`, `noteGroundBaked`, 0.9.75).
    Repainting only the BRUSHED tiles is the tempting version and is wrong: `dpOpen`
    simplifies a whole traced arc, so one added tile can move an organic contour
    anywhere along its run. Measured with the outline comparison switched off, up to
    4,186 pixels stayed stale outside the repainted box. So each edit also compares
    the trace with the one the canvas was last painted from (`groundBaked`, not the
    cache: a plan sheet can retrace in between), PIECE by piece: a corner's curve,
    or a point and the directions leaving it. Comparing whole arcs would not help,
    since an island bed is one closed loop. On a bed a corner rounds from the middle
    of each run (`TERRAIN_FILLET` Infinity), so a bump on a long straight side
    really does move the outline halfway along the two sides beside it and repaints
    that much; on paving it does not. An edged arc IS one piece, since its joints
    are set out from its start. The box is the tiles ± `GROUND_EDIT_PAD` (3, the
    furthest a flagstone reaches) grown by the changed pieces ± `GROUND_EDIT_ARC_PAD`,
    made one rectangle of the bake, margin included, so **the next pan can still
    scroll**. It costs under 0.1ms a trace.
    **Three things keep the old viewport repaint**, which leaves the margin holding
    older ground and sets `groundMarginStale`, so the next camera move bakes in full:
    a change to WATER (`waterSetSig`: depth and flow are fields over the whole body,
    though measured the colour moves at most 24/255 far from the edit, so this rule
    is cautious rather than vital); ELEVATION, whose walls are traced along their
    whole run (an edit says nothing, `groundDamageFull`; an undo names its tiles for
    the throttle, so it says so apart, `groundDamageBroad`); and anything unlocated.
    So does a box dearer than the viewport, which is usually a heavily edged bed.
    **A region now paints its grain in a fixed order** (`paintTiles`,
    `tilesInPaintOrder`), not the flood's. Neighbouring grains overlap slightly, and
    the flood order changes with any edit, so digging one tile out of a bed swapped
    which shred lay on top dozens of tiles away: pixels the edit does not repaint, and
    a later full bake would then change under a gardener who had touched nothing.
    Known and accepted: removing the first-laid tile of one of two materials of one
    rank that share a hard edge can flip their paint order, which moves only that ~1px
    seam until the next full bake.
    On a 31x31 garden, 0.9.74 -> 0.9.75: a tap 96 -> 15ms in Chrome and 51 -> 14ms in
    Firefox, painting a bed 34 -> 94fps and 60 -> 98fps, an undo 88 -> 14ms and 50 ->
    12ms, the first pan after an edit 99 -> 8ms and 56 -> 11ms. The demo garden in
    Chrome: tap 70 -> 13ms, paint 45 -> 99fps, first pan 74 -> 8ms. Most edits repaint
    8-30% of the canvas. A full bake itself is unchanged.
    **An edit retraces only the regions it touched** (0.9.185; `layerLog`/
    `layerLogSince`, world.js; `retraceChangedRegions`, `traceAllRegions`,
    `traceRegionFrom`, `exposedSkirtTiles`, `terrainRingRows`, renderer.js). The
    repaint above was bounded and the TRACE behind it was not: every edit rebuilt
    every tile's lookups, flooded and outlined every region, and tried every skirt
    against the region over it, so the cost of one bed tile followed the size of
    the garden. Found on a 229x123 recreation of a published design (18,900 terrain
    tiles, 16,000 plants; not in the repo), where a stamp was 176-183ms. A region
    can only change if an edited tile is in it or touches it, corners included: it
    floods by 8-connection, an edge is classified by the tile across it, and a
    pinch, a saddle and a skirt's mitre read the four tiles round a corner. So the
    per-tile lookups and each tile's owner are kept (`terrainLoopCache.st`), and the
    regions owning an edited tile or a neighbour of one are traced again by the
    same code; every other region is the object it was. Four rules, each with a
    test that fails without it. **A flood starts where a full trace would start
    it**, at the region's first tile in the map's own key order (`info[k].i`), since
    `traceOutlines` follows the order the tiles were flooded in and the simplifier
    follows that. **Equals are ordered by that same place** (`ord`), which is what
    the old stable sort did by accident. **A skirt under a retraced region is
    worked out again** although its own region was not (`s.all` keeps the tiles the
    band crosses; `s.tiles` is what shows). **Anything that is not a terrain record
    is a full trace**: the grade, a house or footprint, the lot, another map, more
    than `TRACE_EDIT_MAX` (400) tiles at once, or `terrainLoopCache.sig=null`.
    **`layerLog(layer)` is how a cache learns WHICH tiles changed**: one pass over
    the map per edit comparing each record with the one it saw last, by identity,
    the invariant `locatedGroundDiff` already rests on. A reader keeps a mark and
    takes the keys noted since; a new map object is a new `epoch`, and a reader on
    another epoch rebuilds. The terrain log also counts what three whole-map scans
    were asking per edit: `water` moves when a tile's water changes (`waterSetSig`
    is that number now, where it was a string of every water tile), and `nPool`/
    `nCross` let `poolOutlines` and `crossingRegions` answer "none" without looking.
    `innerTerrainGrid` reworks the 3x3 round each edited tile into a new grid, and a
    region's outline pieces are kept on it (`pc`). The ring test behind a skirt's
    exposure sorts its edges into the tile rows they cross (`terrainRowsHit`): it
    was 30% of an edit, tried against every edge of a path network a garden long.
    Same answers: a test makes 260 random edits (stamps, lifts, edging, undo and
    redo, the grade) and holds regions and pieces to a full trace's, and
    `dev/ground-verify.cjs --soft` prints the same table, line for line, on the old
    build and the new. Measured in headed Chrome at 164Hz, before -> after. That
    garden: a bed tap's worst frame 214 -> 44ms, its undo 247 -> 47ms, a 24-tile bed
    drag 17 -> 139fps. The estate test garden: tap 76 -> 37ms, drag 122 -> 152fps with
    no frame over 33ms where there were ten. What is left of an edit there is the
    log's pass (2.5ms at 19,000 tiles) and the repaint itself.
    **A partial bake must bound its tile LOOP, not just its raster.** A clip
    saves the pixels and not the path setup, and a thin band's tile bbox is a
    wide diagonal parallelogram — on a small plot, very nearly every tile. On
    Firefox a 200px band submitted **12ms against 8.9ms for the whole canvas**:
    all the pixel cost gone and none of the path cost. `paintGround` therefore
    takes an optional screen-space `rect` and rejects a tile in four compares,
    with slack for the tile's own diamond, its standing grain and an elevation
    face below it.
    **The blob pass has to be bounded the same way, and for a long time it was
    not** (`paintRegionGrain`, `tileReachesRect`, 0.9.74). `paintGround` culled its
    own tile loop and called `paintTerrainBlobs` without the rectangle, so in an
    organic garden every band relaid the grain of every bed tile in its tile bbox,
    all of it clipped away: one background ground job (48 chunks) cost 11,661 tile
    draws where a full bake costs 1,618, and the rotation pre-bake after every edit
    was a visible hitch in Firefox. Firefox sustained pan 29 -> 6.1ms, pan worst-1%
    frame 36 -> 6ms, the hitch after a tap 78 -> 12ms, on a 31x31 garden with 469
    bark mulch tiles. A region with no tile near the band now skips its fill, clip
    and stroke too. Byte-identical on a software canvas.
    Measured end to end on the demo garden, before → after, as rAF spacing
    rather than JS (the bake's cost is mostly outside every phase timer):
    **pan 50 → 131fps desktop, 66 → 136 phone, 44 → 60 Firefox**, with the
    gap p95 falling 78.8 → 12.2ms and the worst frame 96.8 → 42.4ms; **a bed
    drag 36.8 → 51fps desktop and 46 → 83 phone.**
    **`node dev/ground-verify.cjs` is the gate, and it tests the one invariant
    that matters: the canvas claims to be a bake at `(groundCamX, groundCamY)`,
    so it bakes there for real and diffs.** Comparing against a bake at the LIVE
    camera instead tests the stale-blit margin, which is deliberate behaviour —
    that mistake reported every arm as a failure. It diffs the GROUND CANVAS,
    not the frame (the plant cache bakes on a per-frame budget, so two frames of
    one scene legitimately differ), and its bar is a CONTROL rather than zero:
    two full bakes half a device pixel apart, which is 9.56% of pixels at max
    118/255. Every arm — single scrolls, chains of 12/40/200, a reversing drag,
    formal edges, a furnished garden with terraces and faced walls, and the edit
    path — lands at **0.09-1.0% of pixels, mean 1.3-2.7, max ≤36**, with no
    drift over a chain and no blank mismatches. Firefox is tighter still
    (0.002-0.031%, max ≤16). The residual is antialiasing along the band's own
    clip edge.
    **The edit throttle** (`groundEditThrottled` + `GROUND_EDIT_SETTLE` 90ms)
    is the same trick for the one gesture the design never covered: a brush drag
    bumps `groundRev` on every tile it paints, so the key changed every frame
    and the whole viewport rebaked — the app's most common interaction was its
    most expensive frame. Now a burst settles at ~11Hz and
    **`drawGroundDamage`** paints the tiles edited since the last bake straight
    onto the live canvas (per-tile, not blobs — it is standing in for a contour
    that has not been retraced yet). Measured end to end through `render` on a
    331-plant 41x41 garden, a half-second 7-wide bed drag: **30 bakes → 5, and
    30 region traces → 5** — the trace falls with it because
    `buildTerrainRegions` runs INSIDE `paintGround`, so the `bake` event
    strictly contains the `trace` event and deferring one defers both. (That
    nesting is also why `bake` and `trace` must never be added together;
    `perfBench({edit:false})` is the arm that separates them.)
    Two things the throttle has to keep right, both tested: it needs the tile
    KEYS, so `markGroundChanged({tile})` names them and anything unlocated —
    undo, load, plot reshape, **elevation** (its sides read neighbours and draw
    in tile order, which a partial overlay cannot reproduce), houses — sets
    `groundDamageFull` and bakes at once; and the leading edge is anchored to
    the last EDIT, not the last bake, because a bake-anchored window leaves a
    settle-long dead zone in which an isolated tap gets deferred and pops.
    A flood fill exceeds `GROUND_DAMAGE_CAP` and takes the immediate path.
    The overlay reads live model state every frame, so it cannot go stale — an
    erased tile repaints as grass. The canvas backing
    scale is capped at `DPR = min(1.5, devicePixelRatio)` (view.js) — matching
    the sprite cache's cap, so sprite blits stay 1:1 and 4K/retina full-screen
    passes don't quadruple the pixel budget.
    **Organic terrain edges (Wave 3 + Tier 1)**: when `game.edgeStyle==='organic'`,
    `paintGround` draws terrain tiles' *grass* base and overlays the material as
    a **smoothed blob** — `buildTerrainRegions()` floods same-material tiles
    (kind+colour, **8-connected**, and **split by elevation level** — a raised
    bed is its own terrace region drawn lifted by `elev*ELEV_STEP`, regions
    painted low-to-high), `traceOutlines` (reused from the plan sheet) walks
    each boundary, and the geometry is cached in world tile-corner space in
    `terrainLoopCache` keyed by `terrainRev` (elevation edits bump it too), so
    tracing runs only on edit, **never per pan frame**. Each boundary is
    classified into **arcs** (`terrainUnitEdges`/`terrainLoopArcs`), and what
    decides the classification is **`TERRAIN_RANK`** (core.js) — which material
    is laid ON which, `lawn:0 < water:1 < bed:2 < path:3` (§11f — lawn is the
    matrix the other three are cut into):
    **soft** arcs — facing grass, *or* facing a material this region outranks —
    are Douglas-Peucker'd (`dpOpen`, eps ≈ 0.9: staircases collapse to straight
    diagonals; unit-tile lobes are exempt so they can't collapse to slivers),
    jittered inward (`planJitter`) on interiors only, and drawn as **bounded-fillet**
    curves **pinned to their endpoints**. Two things about that are load-bearing.
    **The corner radius is per MATERIAL (`TERRAIN_FILLET`, core.js)**, because the
    two kinds of edge want opposite things and one global number cannot serve
    both. The spline uses each vertex as a quadratic control point, which cuts a
    corner by `|(A-B)+(C-B)|/4` — a fraction of the runs either side — so the
    rounding GROWS with the shape.
    For **paving that is the bug**: an 11x12 tile gravel patio lost **3.76 ft** at
    its corners and bowed **2.34 ft** off a straight 10-tile run. `path` is
    therefore clamped to **1 tile** (0.57 ft / 0.58 ft after), which makes the
    smoothing scale-free there — a one-tile jog is bound by its own half-length
    and rounds as it always did, a long run stays straight and turns a real corner.
    For a **bed or a pond that same growth IS the look**, and clamping it was a
    real regression, reported as "the bed doesn't curve like it used to": measured
    on the same garden, corner softening by run length went 0.54 / 0.68 / **1.38**
    ft (short / mid / long runs) to a flat ~0.4 ft everywhere. The gradient — a
    long lazy edge rounding three times as hard as a one-tile wobble — is what
    reads as drawn rather than cut out with scissors, so `bed` and `water` are
    `Infinity`, byte-identical to the pre-clamp renderer.
    The clamp is computed in TILE space and applied as a FRACTION of the projected
    segment — in projected units the radius would mean pixels and change with zoom
    and between the garden and the plan sheet. The trace stamps each loop/arc with
    its material's radius (`terrainLoopArcs(...,fillet)`) so the three curve
    consumers below all agree without re-deriving it.
    **And `LAID_OVER_BLEED` is applied AFTER simplification**, not to the lattice
    points going in. Bled first, a run whose neighbour changes material partway
    along — a path crossing a bed, the case rank exists for — got a 0.45-tile step
    in its middle, which pushed the run's real corner off the chord DP measures
    against: the patio's west edge came out as a diagonal. Applied last it is also
    strictly *better* at the job it exists for — across every laid-over tile side
    of that garden, 0.000 tiles of retreat inside the shared line, against 0.138
    (0.21 ft) on 2 of 5 sides when bled first. The jitter is still seeded from the
    UNBLED integer lattice point, which is what planJitter's "neighbouring blobs
    nest" property depends on.
    **The bleed is not enough on its own, so the covered region lays a SKIRT**
    (`terrainSkirts`, `TERRAIN_SKIRT` 0.5, renderer.js; 0.9.67). The bleed lands a
    straight run on the tile line, but a JOG does not survive simplifying: a
    one-tile step deviates ~0.6-0.8 tiles from its chord, under the 0.9 eps, so it
    becomes a long shallow diagonal that cuts back inside the path's own tiles by
    more than 0.45, while the bed stays exact on the line — and nothing painted
    the strip between, so LAWN showed down the joint. A 45-degree staircase path
    through a bed drew a sawtooth of lawn triangles down one side; the daily
    woodland and gravel sites measured up to 63% of a path tile bare. So each
    covered edge facing its coverer AT THE SAME ELEVATION carries a band of the
    covered material half a tile into the coverer's tiles, painted under it:
    wherever the coverer reaches, the band is invisible; wherever its curve falls
    short, the bed shows instead of the lawn. Raising the bleed was the
    alternative and is wrong, because it moves the path's VISIBLE edge out over the
    bed, i.e. changes the shape the gardener drew. Four rules, each tested and
    mutation-checked: a band point that also touches a SOFT edge (lawn, or
    something laid under this region) stays put, so the band TAPERS from nothing
    there — next to lawn the coverer's rounding is the design, and without the
    taper a bed whose side faces lawn and then a path stands a square spur in the
    path's rounded corner; a mitred corner is kept only when the diagonal tile it
    reaches is the coverer too; the band's inner side starts
    `TERRAIN_SKIRT_OVERLAP` (0.08) INSIDE the region, because two antialiased fills
    that only abut leave a hairline of the grass base and drew the outline of
    every cut triangle; and the band's base is painted BEFORE the region's grain so
    the grain covers that overlap. The band's own grain is drawn only on the
    coverer tiles where some of it is actually exposed (`exposeSkirtTiles`, once
    per trace): texturing every skirt tile cost ~2ms of a ~52ms demo-garden bake
    for grain nobody could see, and the filter keeps 2 of 44. Net: bake within
    noise of no skirt, +0.5ms per trace. The plan sheet fills the same bands.
    **`terrainCurveWalk` is the single definition of that curve**, walked by three
    consumers through an emitter: the fill path, the outline stroke, and
    `edgingCurvePoints` (the sampled polyline the edging strip follows). They were
    three copies of one spline and had drifted once already; a test now pins them
    together. Splitting arcs at long-run corners before simplifying was also built,
    measured at **zero** difference on both the real garden and a synthetic
    reconstruction, and removed rather than shipped as an untested tuning constant;
    **hard** arcs — facing a peer (another bed style, another path colour), the
    **plot boundary**, or a **house/building wall** — draw as exact tile lines
    with no jitter, so peers **butt seamlessly** and painted corners stay corners
    (a bed painted to the plot edge or to the house runs exactly into it; leave a
    grass tile for a margin). **`isLawnTile` (world.js) is the one predicate that
    answers "is the neighbour lawn"** — a painted LAWN material (§11f) answers
    yes, and bare ground still does — and FOUR surfaces ask it: this
    classification, `edgingSidesAt` (which bills edging AND, through
    `edgingDrawsAt`, decides whether a tile's edging draws at all),
    `drawTileEdging` (the formal per-tile renderer), and the planting list via the
    first. It used to ask only "does the neighbour carry terrain?", so a house
    answered the same as open lawn and **a bed curved away from its own
    foundation** — measured on a real 70x39 garden, 54 ft of terrain ran along the
    house sitting 0.50 ft off it on average and 3.17 ft at worst (0.01 / 0.07 ft
    after). Nobody builds a rounded bed edge against a house. Measure this on the
    GEOMETRY — flatten terrainLoopPath through an identity projector and compare
    against the tile lattice. A canvas pixel probe was tried first and reported a
    confident 43% before/0% after that turned out to be sampling the wrong points:
    the main canvas backing store is not always DPR*ZOOM times the draw units, so
    derive the scale as cnv.width/VW rather than assuming it. Re-run correctly,
    that probe does not discriminate at all. A fence is deliberately NOT in the
    predicate: `canPlaceFence` allows terrain under a fence tile, so painting the
    bed under the fence line already gives a straight edge, whereas a house tile
    refuses terrain outright and leaves the wall as the only boundary available;
    **covered** arcs are hard arcs facing a material that outranks this one —
    exact, and **not stroked** (`terrainLoopStroke`), because the region above is
    painted after and its curve lands on this fill.
    Rank is why **a path crossing a bed stays one flowing ribbon**. Judging an
    edge merely by "is the neighbour solid" made a path smooth over lawn and a
    raw tile staircase the instant it entered a bed — one run flipping treatment
    four times, which is the tilemap showing through exactly where the design is
    most deliberate. Regions sort by `elev` then `rank`, so the winner paints
    last, and the winner's laid-over edges bleed outward by `LAID_OVER_BLEED`
    (≈0.45 tile, roughly what DP then cuts back) so its curve lands *on* the
    tile line rather than inside it. Bleeding the LOSER under the winner closes
    the same gap and was tried first: it eats the winner from both sides, and a
    one-tile path crossing a bed broke into disconnected lozenges. The bleed is
    applied per **point**, not per arc, so the corner where a laid-over arc meets
    a lawn-facing one moves with both and no step opens between them.
    **Pinch corners** are pinned exact so lobes kiss instead of gapping — both
    same-region 8-connected diagonal touches (`useCount>=2`) and
    **cross-material saddles** (a soil bed corner touching a path corner
    diagonally pins the shared corner in BOTH regions).
    `terrainLoopPath(ctx, loop, proj)` renders the
    cached arcs through an arbitrary projector — the garden uses
    `screenOfFlat` + terrace lift, and **`openPlan` uses the same function**
    projected to paper, so the plan sheet finally matches the garden (formal
    gardens keep crisp per-tile cells in both); `terrainLoopStroke` is the same
    geometry minus covered arcs, and both surfaces stroke through it. Known
    limitation, pre-dating all of this: a **one-tile-wide diagonal** region necks
    into lozenges under the smoothing, on lawn as much as in a bed. The per-tile texture pass runs
    **clipped** to the blob (grain/ripples preserved) with one
    continuous edge stroke — grass still shows in soft cut corners; it passes
    `skipBase` (§11a) because the region silhouette already filled the base.
    Perf: organic tracks formal even on a pathological
    573-terrain-tile / 48-region stress rebuild; a still view just blits. **Dense gardens draw
    plants from a sprite cache** (`PSPRITE`, `drawPlantMaybeCached`): `drawPlant`
    was ~88% of a heavy frame, re-running each plant's procedural recipe every
    frame, so each plant renders once to a small offscreen canvas — keyed by its
    own `tileSeed` so every clump stays unique (no shared variant pool) — and is
    blitted after, with sway applied as a cheap skew on the blit and growth/bloom
    bucketed so the key is frame-stable. A **governor** (`updateSpriteMode`)
    engages it when the measured draw phase stays heavy (>6ms for 3 straight
    frames, 3-plant floor — 40 until 0.9.60, 12 until 0.9.171) rather than at a fixed plant count — so a mid-size
    garden gets sprites on a weak GPU or huge window while the same garden on a
    fast desktop keeps the pristine, smoothly-growing procedural path. Because
    sprites make draw fast, disengaging reads the *predicted* procedural cost
    (plant count × a per-plant ms learned while procedural) rather than the live
    number, and releases only when that stays under ~2.5ms for ~45 frames.
    **0.9.171: what was found by building big gardens, and by reading a report
    of plants "spinning"** (three shared gardens of ~350 plants in Today view, an
    iPad that crashed "after planting and moving the time a bit", ninebark being
    slow; measured on `dev/test-gardens/` and those gardens, headed Chrome at an
    iPad-sized viewport unless said). Seven things, each its own fix:
    *The opening pass did not bake what it prepared.* Since 0.9.121 its batch was
    12ms and 96 clumps while a frame's bake allowance stayed 4ms, so past the
    first few bakes each clump was "prepared" by blitting a SIBLING into the
    scratch canvas. At the reveal 228 of 293 clumps on screen had no sprite of
    their own (3,471 of 4,707 on the estate) and changed shape a few a frame
    afterwards, at the 30fps idle cadence: a third of a second on a small garden,
    several seconds on a large one. `PSPRITE.cold` lifts the allowance and
    refuses stand-ins behind the cover; the pass has its own batch
    (`OPEN_PREP.BAKE_MS`/`BAKE_CAP`). Now 0 missing on both, the reveal 1.10s
    against 1.11 and 2.19 against 1.84. The test that should have caught it kept
    its clock still inside a bake, so the allowance was never spent; the new one
    advances it.
    *A clump with no sprite is not handed a sibling's shape if anything else
    will do.* `PSPRITE.waiting` counts clumps drawn as a stand-in and
    `spritesPending()` keeps full-rate frames coming until it is none. A clump
    drawn LIVE last frame (`rec._pf`: the cache has just engaged) goes on being
    drawn live until its bake lands, held to the count and not the time, since a
    bake costs what the live draw does. And **clumps just off screen are baked
    ahead of the camera** (`PREBAKE`, `prebakeReach`/`prebakeNote`/`prebakePlant`/
    `prebakeRun`): a record the cull rejects is tested against the screen grown
    by a ring, nearest band first, and baked with what is left of the frame's
    ordinary allowance (half of it while the view moves), only while the garden's
    clock stands still, never past the budget except that the near band may trade
    against the cache's oldest stale sprite. `plantKeyNow` is the one definition
    of a clump's key for the frame and the ring. Panning the 11/23 garden at 110%
    with the CPU slowed four times: 1,782 sibling draws, now 0. A dense garden
    zoomed in on a slow CPU is still bake-bound (the woodland: 26,836 to 22,997),
    because one screenful there is the whole 48MB budget.
    *Sprites share atlas pages* (`ATLAS`, `atlasFrame`/`atlasAdopt`/`atlasAlloc`/
    `atlasFree`/`releasePlantEntry`). Chrome pays about 10us for every SEPARATE
    image a frame draws, whatever its size: 4,707 sprites of 18px were 60ms a
    frame with 16ms of script, a bare page reproduces it to the millisecond, and
    the same blits from shared canvases take 12ms. A sprite up to `MAX` (224px)
    is moved, at the START of the frame after it was baked, into a cell of a
    1024px page and drawn from there with a source rectangle. Whole garden on
    screen: estate 16 -> 54fps, arboretum 39 -> 107, shrub border 49 -> 122.
    Written only at frame start because a canvas drawn from and then written to
    is copied (0.25ms in Chrome, and WebKit's CG backend does the like), so a
    bake still goes to a surface of its own first. **Not in Firefox**
    (`atlasWanted`): it already batches separate bitmaps (165fps on the same
    4,700) and draws from an OffscreenCanvas page at a third of the speed.
    **Nor in WebKit by default** (0.9.172): in Playwright's WebKit build the
    same pages drew about 10% slower than separate canvases (54ms a frame
    against 49 for 1,800 sprites), and that is the only WebKit measurement
    there is, so the atlas is Chromium's; `?atlas=1` turns it on anywhere for a
    comparison on a device, `?atlas=0` off. A sprite in the atlas is charged
    `ATLAS.COST` (1.4) times its cell against the budget, because a page is held
    whole: over a session the pages came to 1.36-1.49 times the cells in them. Page
    COUNT does not matter in Chrome (130 pages: 82fps against 86 for one), which
    is why pages are small. Pixels against 0.9.170 on a software canvas:
    `?atlas=0` is byte-identical; with it 0.05-0.06% of pixels differ by 1/255.
    A tool that clears `PSPRITE.map` directly is caught by `atlasSweep`.
    *One planted tile is one scene record* (`SCENE_EDITS`/`noteSceneEdit`,
    world.js; `sceneApplyEdits`, `scenePlantRec`, `sceneBulbRec`, `sceneFinishRec`).
    The list was rebuilt in full after any plant edit: 2.3ms at 350 plants,
    18-25ms at 4,750, per stamped tile. `setTile`/`clearTile` now name the tile,
    and a perennial or bulb going in or out is put into the existing list at the
    place a full build would give it. `q` is the order a build pushed records
    in, which is what breaks ties between equal depths (plants in their map's
    key order, then bulbs, then the rest): a new key goes last, a replanted
    tombstone goes between its neighbours (`sceneOrderFor`). A tree, a shrub, a
    climber, a bamboo, any other layer, a bare `sceneRev++`, more than 64 edits
    or anything else `sceneKey` reads rebuilds as before. A test makes 500 random
    edits and compares each result with a full build, record for record.
    `plantsRev` moves only when a tree or shrub is added or removed, so the two
    indexes kept on it are not rescanned per perennial. Estate: the frame after a
    tap 54 -> 15ms, a planting drag 15 -> 50fps.
    *The governor's floor is 3* and the per-plant cost is learned at any count
    over it: ten ninebarks (0.6ms each in summer, 2.6 times an arrowwood) cost
    6.3ms a frame on a desktop and could never be cached at twelve or fewer; a
    garden of fifteen shrubs engaged with nothing learned and flapped. Now 0.2ms.
    *Canvases are given back, not dropped* (`releaseSpriteImage`,
    `dropSeasonFadeCanvas`, `radialSurface`'s `reuse`, `releaseGardenSurfaces`).
    In WebKit every sprite is a `<canvas>`, and a dropped canvas keeps its pixels
    until a collection that canvas memory does not hurry. A game year of
    fast-forward in Today view on a 353-plant garden bakes 5,144 sprites, 196MB;
    thirty ninebarks at close zoom are 1.2MB apiece and re-bake ~25 times a year.
    A retired canvas is emptied a frame later, the season-fade snapshot when it
    ends, the wash surfaces are painted over in place, and quitting to the menu
    hands back the sprite caches, atlas pages, ground canvases, night map and
    washes before the border bakes its own. A bake the browser refuses (no 2D
    context) is a procedural draw and a trimmed cache (`spriteMemoryPressure`),
    where it threw inside `render`. **None of this is verified on an iPad**, and
    the crash it answers was not reproduced. What IS checked (0.9.172) is that
    WebKit runs it: `node dev/webkit-check.cjs` drives a whole session in
    Playwright's WebKit build, where sprites are canvases, and found nothing
    thrown on the three shared gardens, the demo garden and the shrub border,
    with the atlas off and forced on.
    Firefox stays accelerated on both kinds of garden (`ff-accel-check`: 4,034
    frames on 11/23, 2,338 on the shrub border).
    **Small plants share a few looks** (0.9.187; `SHARE`, `sharedPlantRec`,
    `plantBigOf`, `shareSeed`, `setShareScale`, `clumpSpriteSlot`). Every clump has
    a sprite of its own, which is what makes a drift read as plants. Zoomed far out
    that is wasted twice: a clump is a dozen pixels, and a garden seen whole is
    every clump at once. Found on a 16,000-plant recreation of a published design:
    the fitted view baked 16,245 sprites before it could open (9.4 s), went soft
    for 7.6 s after a zoom out while they were all baked again, and in Firefox put
    16,000 new bitmaps through the canvas in its first frames, which demoted it for
    good (7-9 fps). A clump whose whole sprite would be at most `SHARE.PX` (24)
    device pixels on its longer side (`rec.big`, from `plantDrawBox` at full
    growth) now draws from a LOOK its kind shares: one of `LOOKS` (4) sprites per
    species, cultivar, season and growth bucket, picked by the clump's seed and
    baked from a seed that belongs to the look (`shareSeed`), so the picture is the
    same whichever clump asks first. **Nothing else in the cache changed, because
    the clump is handed the look's RECORD in place of its own** and everything
    downstream reads a record: the key (`plantKeyNow`), the slot and its
    retirement, the stand-ins, the look-ahead (`aheadBakePlant`), the ring
    (`prebakePlant`), the opening pass and a prepared Skip. Since the sibling index
    is keyed on a key without its first field, a look and a clump of one kind
    stand in for each other as two clumps do. Four rules, each with a test that
    fails without it. *The growth bucket is in a look's slot*
    (`~<look>g<bucket>|species|cultivar|season`): clumps planted on different days
    share a species and not a size, and two in one slot would retire each other's
    sprite every frame, the reason a clump's slot carries its seed. *A clump
    joined to its neighbours or its frame (`detail`) never shares*, nor does
    anything while `game.photo` is set. *Which plants share follows a zoom OUT at
    once and a zoom IN when the gesture settles* (`SHARE.scale`, set in
    `pspriteFrame`): going out, a look is a few bakes, and the plants a zoom out
    brings on screen are the ones that used to be baked one each; coming in, a
    clump going back to its own sprite is a bake a clump, which waits like every
    other re-bake. A garden being opened is not a gesture. *A look found once in a
    frame is one blit for the rest of its clumps* (`_ff`/`_fe`): its key cannot
    move inside a frame. At most `STILL` (14) px a look stands still, since the
    wind's shear moves the top of a plant that size by under half a pixel and its
    two matrix sets were half that frame's script. Anything that asks which sprite
    a clump holds goes through `clumpSpriteSlot` (the reveal check in
    `dev/webkit-check.cjs`) or `sharedPlantRec` (`tests/browser-skips.cjs`); the
    erase lift follows `e._sh`. Tests' `setup()` resets the zoom to 100%, because
    which plants share follows it.
    Measured in headed Chrome at 164Hz, before -> after. That garden: click to
    reveal 9.4 -> 2.9 s; sprites at the fitted view 16,245 (17.7MB) -> 426 (0.4MB);
    the fitted view 18.5 -> 25.7fps standing still, 51 -> 32ms of script a frame;
    sharp after a wheel zoom out in 7.6 -> 1.2 s. The estate test garden: reveal
    2.9 -> 2.2 s, fitted pan 54 -> 60fps, 45% and 100% unchanged (151 and 164fps).
    The demo garden draws no shared look at any zoom it reaches. Firefox 161 on
    that garden: demoted on frame 11 -> accelerated for all 2,618 frames, pans
    7.7 -> 44fps. On screen the two are not told apart at the fitted view or at
    14% (the largest a shared plant gets). What is left of the fitted frame is
    16,000 `drawImage` calls, 69% of it: fewer calls, not cheaper ones, is the
    next step.
    **And that step is one picture of the whole planting** (0.9.188; `FAR`,
    `farLayerMay`/`farLayerFits`/`farLayerNote`/`farLayerBake`/`farLayerDraw`,
    `farSceneBox`, `farOwnSprites`, renderer.js). Where the entity pass has
    measured dear (`HI_MS` 14, `HOT_N` 3 frames running), nothing in it is moving,
    and the WHOLE planting at this zoom is small enough to keep (`MAX_PX` 4M device
    pixels, and at most `MAX_OWN` 600 clumps drawing a sprite of their own), it is
    drawn once into a canvas of its own, through the same `drawSceneEnt`, in the
    same order, from the same sprites, and a frame is one blit of that. It is the
    ground bake's idea one layer up and simpler: the picture holds everything
    (`farSceneBox`, the union of the cull boxes), so the camera only says where to
    put it. A pan never bakes; a zoom gesture stretches the picture it has (to
    `MAX_STRETCH` 2.5) until the gesture ends. Six rules, each with a test that
    fails without it. *It is the picture of one scene OBJECT* at one season,
    rotation, lighting and garden instant (`farLayerBase`), sharp at one zoom
    (`farLayerZoom`): any edit makes a new scene and it is baked again; while the
    clock runs it is baked `STEPS` (4) times a garden day. *The pass runs as
    before, with no picture*, while a plant sprouts, waits in a fill's wave or
    grows between lenses (`sproutLive`), while the coming season is baked ahead,
    behind the opening cover, in a photo, and with the House tool's ghost up.
    *Baked from stand-ins (`PSPRITE.waiting`), it is baked again next frame.* *It
    lets go* when a bake with no sprite work in it comes in under `LO_MS` (6), and
    its pixels are handed back once the planting no longer fits or a garden
    closes. *The sprite governor is not fed a frame that ran no pass.* *Memos kept
    on the scene are keyed to its ENTS LIST* (`scene.boxFor`, `scene.ownFor`):
    `sceneApplyEdits` copies the scene object, memos and all. **The first cut
    kept a screen-and-margin canvas like the ground's and was wrong twice**: it
    stayed on at middle zooms, where the pass has only part of the planting to
    draw and the picture cost more than it saved (pans 84 -> 65fps at 45%), and a
    pan past its margin was a full bake. The whole-planting picture is simply not
    kept there. `MAX_OWN` is the other measured bound: at ~20% zoom the planting
    fits but most clumps want their own sprite, and baking the ones off screen
    for the picture took 7 s to come sharp. **The wind stands still in it**, which
    is the price and why it waits for the pass to cost 14ms: a garden that
    already draws at the display's rate keeps moving. It is also set down on
    whole device pixels, so it sits up to half a pixel from where the pass puts
    each sprite; `node dev/far-verify.cjs` holds it under that (Run/test).
    `dev()` returns 0 unless the debug HUD is up, so the bake is timed with
    `performance.now()`; timed with `dev` it read 0ms, "cheap again", and let go
    on the next frame. Measured on that garden, headed Chrome at 164Hz, 0.9.187
    -> 0.9.188: the fitted view 25 -> 164.7fps standing still and 23 -> 163.3fps
    panning, 32 -> 0.3ms of script a frame; 45% and 100% unchanged (84 and
    159fps: no picture there); sharp 1.1 s after a wheel zoom out. Firefox 161:
    accelerated for all 4,602 frames of `ff-accel-check`, fitted pans 44 ->
    153fps. `dev/webkit-check.cjs` clean. The demo garden and the estate test
    garden at their usual zooms never engage it.
    **Not under fast-forward, and not for anyone measuring the pass** (0.9.191;
    `farLayerMay`). Held forward the picture is baked STEPS times a garden day,
    eight a second, each a whole pass and more. Measured on that garden (4 s of
    fast-forward at the fitted view, picture on / off): 35-42 against 22-24fps
    in Established and 26 against 15 in Today, and it looks worse for the higher
    number: most frames 6ms with one of 100-175ms eight times a second, and the
    garden itself changing 8 times a second where the pass changes it 23. So a
    held fast-forward runs the pass. Nor with either sprite cache pinned off
    (`PSPRITE.off`, `SSPRITE.off`), which is `verifySceneCull` or
    `verifyStructureSprites` comparing two ways of drawing the pass; and the
    picture is of one `scene.ents` LIST as well as one scene (`FAR.ents`), so a
    tool that swaps the list is not answered with a picture of the old one.
    `drawProfile` turns it off outright and puts it back: its ablations swap
    the list every run, and with the picture on it read a 16,000-plant garden as
    a 0.9ms frame with every class nearly free, where the pass is 35-60ms.
    **Opening a garden prepares its first picture before revealing it**
    (`beginGardenOpen` / `prepareGardenOpen`, renderer.js). A cold cache has no
    picture of each clump to reuse: borrowing siblings made plants change shape
    for about a second on a saved garden. The opening status covers the canvas
    while ground is baked one band per frame and visible entities are processed
    in batches bounded by `OPEN_PREP` (12ms / 96 entities, 12 ground chunks a
    frame; 0.9.121 — it was the live frame's 4ms / 24, but the cover is a still
    plate with nothing on screen to stutter). One procedural plant-only measurement,
    also batched, seeds the governor using its existing 6ms and 12-plant thresholds,
    and STOPS once the answer cannot change (`OPEN_PREP.DECIDE`: past FLOOR plants
    and twice HI_MS, both sums only grow). Together, demo garden click to reveal:
    500 -> 300ms on a desktop, 1.95 -> 0.87s at a phone viewport with the CPU
    slowed 4x, the same sprite decision every time. What is left on a slow phone
    is mostly `enterGarden`'s synchronous setup (~370ms there, 63 on a desktop);
    cheap gardens stay procedural, heavy gardens prepare every visible clump's
    own sprite. No three expensive full-scene trial frames on entry. Cache aging
    runs once for the whole preparation so early batches cannot be evicted before
    reveal, even when the visible set exceeds the memory budget. A changed scene,
    viewport or camera restarts preparation; entry setup cannot render half-ready
    state. The HUD and keyboard garden shortcuts wait until the first complete
    frame, and quit/crash cleanup always removes the opening status. Existing
    season, zoom, photo and ongoing governor behavior is retained. Layout settles
    draw synchronously only when canvas size or zoom changed, avoiding duplicate
    full draws when a ResizeObserver notification changed no pixels.
    **Preparation draws into a temporary viewport-sized canvas, never the live
    garden canvas.** Drawing the partial measurement and sprite batches onto
    the live surface caused a persistent Firefox opening regression: normal
    frames stayed slow after the opening status disappeared. Clearing batches
    on that surface was not a reliable fix — the frames had already been
    SCORED: batches made mostly of first uploads are failed frames to
    Firefox's accelerated canvas, and enough of them early in its life demote
    it permanently (the sprite-bitmap note in §11 has the rule). The temporary surface uses the same
    device scale and painters; structure caching is explicitly enabled there
    (`drawSceneEnt`'s `cacheStructures` argument), while portraits retain their
    uncached structure path. Neither offscreen route starts season look-ahead.
    The live surface receives its first complete frame only after preparation,
    and finish/quit/crash cleanup releases the temporary pixel buffer. Keep the
    visible-window before/after check alongside the synthetic budget tests:
    canvas backend regressions cannot be detected by the Node canvas stub.
    **A clump retires its own superseded sprite** (`PSPRITE.slot`). The key
    carries a growth and a bloom BUCKET read off the clock, so the moment either
    moves the sprite at the old key is dead — nothing will ever ask for it again
    — and leaving it for the memory ceiling to notice took a real 282-plant
    garden to **3522 sprites at 30.5MB** over a game year, against **996 at
    13.4MB** once each clump drops its predecessor on the spot (+3% bakes, since
    a re-visited bucket is no longer a hit). A live session was seen at 2020
    sprites sitting exactly on the 48MB budget. The slot is
    `seed|species|variant|SEASON`: season stays in it rather than superseding,
    because flipping between seasons to compare a planting is what this app is
    for, so a clump keeps at most one sprite per season it has been seen in —
    against re-baking every plant on every season change, which would land in
    the middle of the 1.1s crossfade. The seed must stay in it too, or two
    clumps of one species would evict each other every frame. `detail` is
    deliberately OUT: it is a neighbour-derived bake, as dead as an old bucket
    when it changes. The slot is carried ON the cache entry so eviction can
    clear the index — parsing it back out of the key would be wrong, the key's
    last field is JSON and may contain the separator.
    **All plant retirement paths share `retirePlantSprite`**: budget eviction,
    growth/detail replacement, and look-ahead replacement remove both the slot
    and sibling (`PSPRITE.spec`) pointers if they still name the retired image.
    A pointer already naming a newer sibling must survive. LRU reinsertion is
    not retirement and leaves both indexes intact.
    **It is a MEMORY fix and not a frame-time one, measured.** Eviction only
    ever discards sprites that were not drawn last frame, so sitting on the
    ceiling costs bytes rather than milliseconds: at the ceiling (47.9MB) against
    clear of it (41.6MB) the same garden measured 39.0ms and 40.1ms a frame,
    which is noise, and four configurations were tried before accepting that.
    Worth having anyway on a phone target — but do not reach for it expecting
    frames back.
    Eviction runs once per frame and only on off-screen sprites
    (never the visible set, so the cache can't thrash/flicker), sprite scale is
    capped at 1.5× DPR (retina memory), and a zoom change re-bakes crisp over a
    few frames rather than wiping (the blit auto-scales).
    Both plant and structure sweeps skip protected entries and continue to
    older eligible images until the budget is met. Look-ahead renews leases
    in place, so Map insertion order is not a guarantee of age order; stopping
    at the first protected entry can strand stale images behind it.
    **That never-the-visible-set rule means the budget is not a ceiling, and on
    a phone it stops being one entirely.** Measured on a quarter acre at
    375×812 with DPR 1.5: 61.7MB against the 48MB budget with **zero** evictable
    sprites — the whole working set was on screen, so eviction could not act in
    exactly the situation it exists for, and 51 sprites held 80% of it. The
    per-sprite resolution clamp was a flat 1024px, so a phone baked sprites
    larger than its own screen; it is **`spriteMaxPx()`** now, the canvas's
    shorter side × 1.15, floored at 512 and capped at the old 1024 so big
    screens are untouched. A sprite much larger than the screen is one you can
    only ever see a fraction of. Measured deterministically against a true 1:1
    bake of the largest species (cottonwood, 813×962 draw units): the old 1024
    clamp ALREADY differed by 2.9% of pixels at a mean of 11.5/255 — the trade
    was being made already — and the new cap takes that to ~4.1% and 14.8 while
    cutting the biggest sprite from 3.39MB to 1.38MB and the scene peak from
    67.5MB to 53.4MB. Do NOT measure this by clearing the cache and diffing two
    rendered frames: the bake budget makes the frame non-deterministic and the
    control comes back at 19% differing, which swamps the signal. Bake one
    species offscreen and diff that.
    What is left is not waste: ~58 medium woody sprites at screen resolution.
    A hard byte ceiling was considered and rejected — over budget by ~5MB is
    about seven sprites, and refusing to bake them puts the most expensive
    plants in the garden on the procedural path every frame.
    **But that re-bake must wait for the gesture to END** (`noteSpriteZoom` /
    `SPRITE_ZOOM_SETTLE` / `spriteRescaleDue`, shared by both caches). A sprite
    whose baked scale drifts 12% off the current one re-bakes so the blit stays
    1:1 — right at rest, a storm mid-zoom: a **mouse wheel is a stream of
    discrete ~6% ticks**, so the threshold is crossed every other tick and every
    visible sprite re-bakes, up to `BUDGET` (160) of them in one frame. Measured
    on a real 70×39 garden (220 plants, 150 fence tiles, a 196-tile footprint),
    one 15-tick wheel zoom did **780 plant bakes and 17 structure bakes**;
    with the settle it does **270 and 4**, and the gesture's total frame time
    fell from a 1046ms median to 438ms. Neither cache ever fell through to a
    procedural draw. This is a **PC-shaped** bug and is most of why the desktop
    stutters where a phone does not — a pinch is one gesture that ends, a wheel
    is seven threshold crossings. The pattern is the ground bake's, one system
    over: `GROUND_ZOOM_SETTLE` already deferred the crisp bake ~140ms past the
    last tick and blitted the stale one meanwhile ("briefly soft, never slow");
    the sprite caches had the identical 12% threshold and no settle at all.
    Three things the guard must keep right, each mutation-tested: a **MISS
    with nothing to stand in never waits** (a plant entering the viewport
    mid-zoom would otherwise fall to a procedural draw, which is the cost this
    cache exists to avoid); `game.photo` overrides it, because `takePhoto`
    renders ONE frame straight into a downloaded PNG, where softness outlives
    the gesture and there is no next frame to stutter; and `SPRITE_ZOOM_DRIFT`
    (0.6) re-bakes mid-gesture anyway once a zoom IN has upscaled a sprite
    past 1.6×, as a **ratio** of the two scales rather than the
    difference-over-current form the 12% test uses. **Zooming out never
    re-bakes mid-gesture**: a minified sprite reads fine, and the escape used
    to fire at 1.6× in both directions, so a wheel spun out from 2.8× to 0.4×
    re-baked every visible plant four times, each thrown away at the next
    crossing. Side effect, verified by comparing cache contents rather than
    pixels: the settle rebake lands on the EXACT current scale, where the old
    path stopped at its last threshold crossing and blitted a ~5.4% upscale at
    rest — legal under the 12% tolerance either way, but the new one is
    crisper. Do not chase a worst-frame number here without a compositing tab:
    capping the settle burst to spread it over several frames measured *worse*
    and the run-to-run variance exceeded the effect, so no such constant ships.
    What did spread it, measured live, is the time budget with stand-ins below.
    **A bake that has something to show meanwhile waits for a frame with
    time** (`PSPRITE.BAKE_MS` 4ms of baking a frame, `BAKE_CAP` 24 as a
    backstop for the GPU side, `plantStandInKey`; Sep 2026). A frame could bake
    up to `BUDGET` (160) sprites, and the bursts that ask for that many are the
    moments a gardener is watching: a season turn re-bakes every plant
    (measured on a 261-plant garden at 2114×1241, frames of 103, 279 and
    127ms), a scheme switch or a replacement a whole planting, a wheel zoom
    every plant several times, fast-forward through spring several hundred a
    second. Once BAKE_MS is spent, a rescale shows its own stale sprite and a
    miss shows the first of: the clump at its previous growth or bloom bucket;
    the clump in another season, the one being left first, drawn under the
    crossfade that is showing that season anyway; or — only for a clump with no
    sprite of its own at all, i.e. a scheme switch or a replacement — the same
    species, bucket, season and detail baked for a sibling clump
    (`PSPRITE.spec`, keyed on the sprite key minus its seed). **That order is
    the fix for plants that "spazzed" at a season change** (0.9.16): with the
    sibling tried before the clump's own other season, a turn's first few bakes
    filled the sibling index, every clump after them wore a sibling's SHAPE in
    the new colours until its own bake landed, and each plant twitched out to
    another shape and back, all across the garden. A clump's own picture always
    beats a sibling's, **as long as it is the picture that was on screen, or is
    near the size wanted** (0.9.197; `standInFits`, `STAND_IN`, a sprite's
    `g`). The slot holds the last picture a clump was drawn from in a season,
    and that can be a year old: a spring bulb is under ground from summer on, so
    its Spring slot holds last spring's picture, often at full size, and a
    summer bulb's Summer and Fall slots hold full-size ones too. When the bulbs
    came up again in a frame whose bake time was spent (in spring it is, with
    every perennial regrowing), that picture stood in, so they appeared full
    grown and dropped to a sprout as their own bakes landed. Reported after a
    Skip to next year as "the bulbs first show at fully grown and then go back
    down"; reproduced on the 16,000-plant garden at 60%, where on the first
    frame the bulbs came up every anemone tile and some of each other bulb drew
    at full height. A picture drawn this frame or the last is continuity (a
    growth tick, a season turn under its crossfade, a lens switch, where the
    blit scales it) and stands in whatever its size. One that was not on screen
    is only a guess, so it must have been baked within `STAND_IN.NEAR` (2)
    growth buckets of the one asked for; refused, the clump takes a sibling's at
    the right size, or bakes. A leased sprite (look-ahead, `used` in the future)
    was not on screen and is judged by size. It only shows on a garden big
    enough to spend a frame's bake time, which is why the demo garden and the
    woodland test garden never showed it. The frame the bulbs come up costs the
    same before and after (17-18ms of script, 96 bakes, at 60% on that garden).
    A miss with none of those still bakes up to BUDGET —
    its alternative is a procedural draw on every frame until it does — and
    `game.photo` is exempt. The stand-in is re-inserted in LRU order like any
    hit, so eviction considers it according to when it was last drawn.
    Measured live (rAF spacing, Chrome 153, 164Hz, two interleaved runs a side
    on a clean machine): wheel zoom 25-27 → 51-53fps (worst frame 236-249 →
    170-176ms), a scheme switch's worst frame 109-158 → 18-42ms, the first
    frames of a 754-plant scheme 12-14 → 123-124fps (worst 352-364 →
    24-30ms), season turns' worst 212-261 → 115-188ms, fast-forward's worst
    303-309 → 206ms, panning unchanged. What remained in those worst frames was
    the full ground bake, since moved into ground jobs (§11, beside the mid-zoom
    note), and the season turn's own sprite burst, since baked ahead (below).
    **While nobody is touching the garden, a frame bakes more** (0.9.189;
    `PSPRITE.QUIET`, `quiet`/`quietMs`/`quietCap`/`passMs`/`drawn`/`bakePx`,
    renderer.js; `spriteViewQuiet`, screens.js). `BAKE_MS` and `BAKE_CAP` are
    sized for a frame the gardener is steering. After a zoom has come to rest
    there is only the wind to keep smooth, and at that allowance a big garden
    stayed soft for seconds. So `frame()` marks a frame QUIET (no input for
    `QUIET.AFTER` 200ms, no gesture, nothing easing, fading, sprouting or
    fast-forwarding, no Skip pending, not opening) and takes the mark back when
    `render` returns, so a test, a tool or a portrait calling `render` is never
    quiet. A quiet frame may bake until it has spent what is left of
    `QUIET.FRAME` (30ms, the idle cadence's own interval) after the pass itself
    (`passMs`, last frame's pass without its bakes), at most `QUIET.MS` (16) and
    never under `BAKE_MS`; and up to `QUIET.CAP` (96) sprites, never fewer than
    `BAKE_CAP`. Three bounds, each measured or reasoned. *The allowance follows
    the pass*: a flat 16ms was right where the pass is cheap, and where it is
    already 21ms (16,000 plants at 20%) frames went to 60ms for no more bakes a
    second than 9ms gives, the frame waiting on the GPU by then; 40ms and 200
    sprites was 66-130ms frames and no faster. *`QUIET.PX` (2M device pixels of
    sprite a frame) is the backstop for what JS time cannot see*: at far and
    middle zooms a frame bakes 0.02-0.3M, a screen of trees at 100% reaches it
    in a few and then bakes as it always did. A first cut at 0.6M was no
    backstop but the limit. *`QUIET.SHARE` holds the count to half of what the
    last pass drew*, for Firefox, which fails a frame whose draws are mostly
    first uploads: at 96 a garden with a hundred clumps on screen would do that
    after every zoom, where 24 never did. **Quiet frames are kept from the glass
    governor**: they are long on purpose, and 1.2 s of 34ms frames would have
    switched blur off for the session. The prebake ring keeps the ordinary
    allowance. **Measure "sharp" as no clump waiting** (`PSPRITE.waiting`), not
    as no bakes: the ring goes on baking off-screen clumps for seconds after the
    view is sharp, and timing that made this look half as good as it is.
    Measured in headed Chrome at 164Hz, 1440x900, time from the last wheel tick
    until every clump on screen has its own sprite, before -> after. The
    16,000-plant garden: to 45% 1.29 -> 0.84 s, 45% to 20% 4.08 -> 2.68 s, 100% to
    30% 3.53 -> 1.86 s. Estate test garden: 1.08 -> 0.61, 2.46 -> 1.32, 2.21 ->
    1.19 s. Woodland: 0.62 -> 0.47, 0.68 -> 0.47 s. Demo garden: 0.33 -> 0.29 s.
    Frame spacing while it sharpens goes from 11-26ms to 15-38ms median, the
    idle cadence. A pan with the real mouse begun straight after the zoom is
    unchanged (77 against 76fps, no quiet frame in it). Firefox stays
    accelerated (`ff-accel-check`: 4,393 frames on that garden, 6,577 on the
    demo, 5,309 on the woodland); `webkit-check` clean. Not measured on a phone.
    **The coming season's sprites are baked before it arrives** (`AHEAD`,
    `aheadBakePlant`/`aheadBakeStruct`; Sep 2026). The stand-ins made a turn
    smooth but not pretty: ~375 bakes spread over the frames after it meant the
    plants changed colour one by one, a wave across the garden under the
    crossfade. So while `seasonTurnAhead` says a boundary is close (the ground
    jobs' 1.5s lead), each live frame spends up to `AHEAD.budget` baking the
    NEXT season's sprite for whatever it draws — growth and bloom
    evaluated at the instant of the turn, by borrowing the clock and putting it
    back — and the turn finds every clump's picture waiting, so the whole
    garden changes at once. Those sprites are LEASED (`used` set `AHEAD.LEASE`
    frames ahead), because the eviction sweep discards what was not drawn last
    frame and nothing draws a season that has not arrived; a garden whose cache
    already sits at 1.5× `MEM` can still turn progressively on a natural clock
    boundary. A memory refusal or failed bake increments `short` and NEVER marks
    the record complete. Explicit skips use the held-view path below instead.
    A clump's sprite
    from that season last year is retired when the new one lands. Never for a
    portrait (`ctx!==cx`) or a photo, and never while paused unless a Skip is
    coming (below). Measured live, a running clock crossing Summer→Fall,
    Fall→Winter and Winter→Spring (same garden and setup as above): worst frame
    after the turn 158-188 → 24-30ms, fps over the second after it 114-130 →
    149-153, plant bakes after the turn 333-357 → **0** (Spring: 120, which are
    not the turn at all — a spring bulb is at growth 0 the instant Spring
    starts and grows over the next day and a half, a bake per growth bucket).
    The bakes land in the 1.5s before instead, whose worst frame is 12-18ms.
    **A bulb is looked ahead from underground**, because some DO come up at a
    turn: the summer bulbs — alliums, lilies, dahlias — go 0 → 0.67 grown at
    Spring→Summer and Colchicum 0 → full at Summer→Fall, and a clump with no
    sprite of its own has nothing to stand in. So `drawSceneEnt` asks before
    its underground test.
    **The budget is a share of the DISPLAY's frame interval** (`aheadFrame`:
    30% of `AHEAD.vs`, the smallest recent gap drifting back up 2% a frame,
    between 2 and 6ms). A flat 2ms bakes 490ms in the 1.5s lead at 164Hz and
    180ms at 60Hz, half of what a 374-plant turn needs, so a 60Hz display was
    left wiping plants over under the crossfade. It must NOT be a share of the
    LAST gap: a slow frame then buys the next one more baking and the budget
    feeds on its own cost — measured, that took fast-forward's worst frames from
    48ms to 61; with the display interval they are back at 48.
    **A Skip lands in ONE frame** (`pendingSkip`, `requestSkipTo`,
    `landPreparedSkip`, `skipPrepared`, ui.js/renderer.js; 0.9.19). A Skip is
    the one turn the clock does not run up to, and it is the palette-comparison
    control, so it has no crossfade. Applied on the click it showed 355 plants
    in the old season on the first frame, clearing from the top of the garden
    down over 21 frames (bakes happen in drawing order, back to front), with a
    Fall sky over a Summer lawn until the ground's 12th band. Reported as "the
    plants update from the top down". So a Skip names its destination and
    WAITS: `preparePendingSkip` captures the last complete frame and prepares
    the actual destination scene, ground and visible sprites under one
    `AHEAD.SKIP_MS=6` allowance. The former independent 16ms sprite allowance
    plus two ground bands stacked into 35ms preparation frames on the demo.
    **Scene and shade preparation also yield** (0.9.37): `sceneBuildSteps` and
    `shadeMapSteps` are shared by the synchronous builders and held skips.
    The scene yields between small groups of records; shade also yields every
    64 tree/tile samples, so a single large canopy cannot occupy the frame.
    Only complete maps/scenes are published. The skip retains a finished shade
    map privately while the remaining scene batches run, and revalidates both
    revision keys and layer object identities before resuming. An edit or map
    swap discards unfinished work. Depth sorting remains a single operation
    between yield points; an individual sprite/ground draw is also indivisible.
    The destination scene uses its own day, growth, bloom and shade/stunting;
    the clock, scene and shade cache are borrowed synchronously and restored in
    `finally`, so HUD and saves never observe a half-committed skip. Once ready,
    its scene/shade and ground are adopted and the clock lands before drawing.
    `AHEAD.readyFor` alone is no longer sufficient. The former 1200ms timeout
    is removed: elapsed time or the speculative memory cutoff cannot declare
    missing artwork ready. A wait over 250ms shows “Preparing [season]…”.
    **Memory pressure retires old artwork behind the held frame.** Above 1.5×
    either sprite budget, the held skip drops other seasons (and other
    rotation/lighting variants for structures), then continues preparing the
    destination. A visible destination working set may exceed MEM, like normal
    rendering; do not impose a cap that prevents it ever completing. Age caches
    once for each preparation view, not once per batch, and lease completed
    images through the reveal. Camera, zoom, canvas size, layers, lighting,
    preview or scene edits restart validation; a changed destination releases
    the held canvas, obsolete ground job and abandoned leases. The held bitmap
    also survives a resize; partial preparations never draw on the live canvas.
    An intervening render (notably taking a photo of the current day) advances
    the sprite frame counters and forces revalidation: in a same-season year
    skip, that photo may have replaced already-prepared destination slots.
    `hasTransientGardenWork` keeps it at full rate. **Opening the time menu
    starts that preparation** (`skipPrewarm`, at 6ms on the paused planner's
    idle frames), because Skip is only ever reached from that menu: measured,
    the menu open for 0.7s had the destination ready and the Skip landed on its
    first frame. Without the prewarm the wait is 142-444ms of still picture. A
    second Skip while one is pending goes a season further. **Same-season year
    skips prepare too**: Today growth, bloom and canopy age can all differ, and
    the held bitmap makes replacing the current season's sprite slots safe.
    **Garden time is held for the whole pending skip** (`game.skipClockHeld`,
    `holdSkipClock`/`releaseSkipClock`). Bank the instant used to validate the
    destination before starting work; both `clockActive` and the frame's
    fast-forward advance respect this transient flag. Release resets `startTs`
    so waiting time is never caught up. The user's pause and fast-forward
    controls remain intact, including changes to them during preparation.
    Retargeting keeps the hold; landing/cancellation releases it. Previously a
    running clock could overtake the destination, cancel preparation and reveal
    2,233 wrong-season draws in the stress fixture. Quitting, hiding the page and
    pagehide land a pending Skip rather than lose it, and opening a garden
    drops one meant for the last. `AHEAD.epoch` moves whenever the destination
    does, so a clump marked done for one lead is checked (and its lease
    renewed) again for the next. The Sept 28 regression checks (headless Edge,
    actual desktop and phone-sized canvases, not physical-phone FPS) found zero
    stale sprites on landing and subsequent frames in the demo and a seeded
    2,735-plant/bulb stress garden. The stress case previously landed with 1,078
    wrong-season draws. The desktop demo's maximum measured JS work fell from
    35.3ms to 8.8ms. The 0.9.37 batching follow-up split the dense destination's
    roughly 38ms scene/shade block into eight roughly 6–8ms preparation batches
    in the headless browser check. These are JS diagnostics, not phone FPS;
    normal drawing of the large visible garden still has its own cost. Repeated clicks,
    Today-mode Summer/Spring arrivals, memory pressure, and combined resize,
    rotation, lighting, zoom and planting changes also landed with exact sprites.
    Earlier measurements, Chrome, every Skip path — Summer→
    Fall, Fall→Winter, a year skip into Spring, the menu path — 0 plants in
    the old season and the ground on the same frame; natural and fast-forward
    turns unchanged. `turnlook`-style probing (count stand-ins whose season is
    not the frame's, with their screen y, per frame, plus a contact sheet) is
    what found it; a frame-time measurement never would have, since the wipe
    was smooth.
    **Sprites are ImageBitmaps, not canvases, and that is what keeps Firefox
    on the GPU** (`spriteBitmapsSupported`/`spriteBakeSurface`/
    `spriteBakeImage`, renderer.js; 0.9.38). Firefox's accelerated canvas
    (`DrawTargetWebgl`) scores every frame — read from its source, not
    guessed: a frame FAILS when texture uploads + readbacks + layers exceed
    66% of its draw requests (`gfx.canvas.accelerated.profile-cache-miss-ratio`),
    and after 10 frames (`profile-frames`) a canvas whose failed frames exceed
    30% of ALL its frames (`profile-fallback-ratio`; the counts never reset) is
    dropped for good to a software canvas in the content process. A small
    canvas — under 128x128 in AREA (`min-size`), or past the 200-target cap
    (`max-draw-target-count`, shared with the garden canvas itself) — is a
    software surface, and blitting one into the garden RE-UPLOADS it every
    frame, cached or not. So a frame of sprite blits was a failed frame, and
    **the tenth frame after a garden opened was its last on the GPU** —
    measured on a 261-plant garden in Firefox 157 at 2130x1259, demotion on
    exactly frame #10, then ~80ms every frame (12fps panning, 11.5
    fast-forwarding): ~60% Skia's software raster on the main thread and ~20%
    blocked on synchronous per-sprite IPC readbacks, because the garden canvas
    had gone local while its sprites stayed in the GPU process. The earlier
    diagnosis here ("a few hundred NEW sprite canvases — one season turn") was
    that effect seen late: the garden had usually been demoted since it opened.
    A page with NO app code reproduces it (100 small canvases blitted per frame
    demote a big canvas at frame 10; the same sprites as ImageBitmaps, or in one
    atlas canvas, never do). Bakes now go to one reused OffscreenCanvas per
    cache and leave as `transferToImageBitmap()`, which is synchronous, so a
    bake is still usable in the frame that makes it. After: 165fps panning, 158
    fast-forwarding, a frame's JS ~80ms -> ~1.5ms (a remote-canvas blit costs
    ~20us of recording; a bitmap's is nearly free). Chrome equal or slightly
    better (JS 2.1 -> 1.7ms a frame; 2,823 sprite canvases per session -> 30).
    Pixels: identical in Chrome; Firefox antialiases a small OffscreenCanvas
    slightly differently from a small `<canvas>` (5% of pixels, mean 2/255, max
    39, all on edges, invisible side by side at 2x). Retired bitmaps are
    `close()`d one frame LATER (a stand-in drawn earlier in the frame may still
    be in its recorded commands) and a blit skips a closed one rather than
    letting drawImage throw. **WebKit keeps canvases** — unmeasured there, and
    the phones already run smoothly; `spriteBitmaps=false` A/Bs the old path.
    (0.9.171: a retired canvas is emptied, and small sprites are adopted into
    atlas pages, in WebKit as in Chrome; see the 0.9.171 note above.)
    `node dev/ff-accel-check.cjs` is the regression guard, and the only one:
    every other browser test runs in Chromium, where this cannot happen.
    ~2.7–3.4× on dense
    frames; `PSPRITE.off` A/Bs it, dev-only `stressGarden()` packs the plot. A
    perf **debug HUD** (`dbg`, toggled by backtick or `?debug`, zero-cost off;
    `dnow`/`dmark`/`dtime` are the phase timers) shows FPS + a per-phase
    frame-time breakdown — ground / shade / cursor / gather / sort / draw / fx,
    plus move / hud — sorted by cost. **Phase averages are the wrong instrument
    for this app's expensive work**, which is invalidation-triggered rather than
    per-frame: folded into a bucket that is averaged over a ~500ms window and
    then `dbgReset()`, a 70ms ground bake either smears into +2ms across 35
    frames or misses the window and reads 0.00 — the HUD showing `ground 0.00ms`
    while the bake was the thing under investigation is what motivated the split.
    So rare work is timed as **events** instead (`dev(label,t0)`, which returns
    its own ms; `devTime` wraps a call): `dbg.ev` holds `{last,max,n,total}` per
    label, reported as last/max/×count, and it deliberately **survives
    `dbgReset`** — `devReset()` is the explicit clear, also fired by
    `toggleDebug`. Instrumented events: `bake` (ground bake), `trace`
    (`buildTerrainRegions`), `scene` (`buildScene`), `shadeM`/`shadeR` (the two
    `ensureShadeMap` slots), `snap` (`snapshotState`, every pointerdown),
    `fill` (`doFloodFill`), `blob` (`buildSaveBlob`). The `ground` PHASE now
    charges the per-frame blit alone (~0.02ms) — `dmark('ground',tG0+bakeMs)`
    subtracts the bake back out — and `buildScene` no longer shares the `gather`
    bucket with the cheap per-frame dynamic gather. `dgap(rawGap)` tracks real
    rAF spacing (max + over-budget count), fed the UNCLAMPED delta and gated to
    interaction frames exactly like `updateGlassMode`, because JS phases can sum
    to 3ms while frames land 30ms apart — GPU composite, blur recomposite, GC
    and layout are all outside every phase timer. Dev-only **`perfBench(opts)`**
    (beside `stressGarden`) is the repeatable comparison: it builds a
    mulberry-seeded deterministic garden in NORMALIZED plot coords (same real
    layout at any grid size, so two plot sizes are comparable), forces `rounds`
    bakes and reports min/median/max for `bake` and `trace` —
    `perfBench({gw:46,edge:'formal',rounds:25,edit:false})`; `edit:true`
    (default) also invalidates `terrainRev` so the trace is included, which is
    what a brush stroke really costs. **Canvas timings taken in a hidden or
    backgrounded tab are worthless** — it does not rasterize, readings swing 3x
    and can show strictly less work costing more — so `perfBench` warns on
    `document.hidden` and returns `compositing`.
    **`perfBench` builds the hardscape too (`furnish`, default on).** It used to
    build plants, bulbs and terrain — the whole app as it stood in July — so
    every layer added after the ground-bake work landed in a bench garden
    containing none of it, and the bench reported a fortnight of new hardscape
    as free. `furnishGarden(opts)` is the shared populator (perimeter fence,
    one faced terrace, edging on the beds, containers, seating, one building
    footprint), mulberry-seeded so two builds are comparable; `furnish:false`
    restores the bare comparison and the console line says BARE so the two
    cannot be confused. Edging and the wall facing are the two that matter most
    here — both land INSIDE the bake, so a bench without them cannot see them
    at all (measured on a 69ft garden: edging +1.4ms, wall facing +1.4ms,
    elevation entirely +3.9ms of a 27ms bake).
    **The phase timers were measuring command SUBMISSION, not execution — and
    still are, unless you ask otherwise.** A canvas 2D call queues work the
    backend rasterizes later, outside every `dmark`. Measured on a furnished
    69ft garden the phases summed to 7.0ms against a 10.4ms frame, and the
    missing third sat almost entirely in the three FULL-SCREEN passes the HUD
    was reporting at 0.00-0.15ms: `sky`, the `ground` blit and the `light`
    wash. `dbg.flush` (toggle: `toggleFlushProfiling()`) forces a 1px readback
    at each phase boundary so the backend finishes the queue before the clock
    is read; the same frame then attributes 29.17ms of 29.25ms, and those three
    read 3.9 / 6.9 / 3.5ms. **Read that as SHARES, never as a frame budget** —
    the HUD stamps `[FLUSH: shares only]` while it is on — and the reason is
    sharper than "the readback costs something": a bare readback on an empty
    queue measures **1.7us**, so the floor is nothing. What it costs is
    PIPELINING. The ground blit is 33.5us amortised across 200 back-to-back
    calls and **4.8ms** when you wait for one to land, because normally it
    overlaps the next frame's JS and under a readback it cannot. So flush mode
    tells you WHERE the GPU work is and overstates what removing it would give
    back; when you need a number you can subtract, use `drawProfile`, which
    A/Bs whole frames differing only in which entities are present, so the
    pipelining is identical on both sides and the delta is real.
    **Flush mode also takes the garden canvas off the GPU for the rest of the
    page**, and it stays off when the mode is switched off (Nov 2026). It is
    ten-odd `getImageData` calls a frame on `cnv`, and Chrome moves a canvas
    read back that often to the CPU for good after about 100 (the ff-bench note
    in Run/test). Measured: thirty frames of it made 684 reads, and a frame that
    bakes nothing went from 3.7ms to 87ms. So the figures above may describe a
    CPU canvas. Reload after using it, and trust nothing measured later in the
    same page. `drawProfile` used to read it about 50 times a call, so a second
    call in one page reached the same limit, which is what broke
    `dev/perf-audit.cjs` on the shrub border; since 0.9.191 it flushes through
    a 1x1 scratch canvas and does not count.
    (A hypothesis this killed: the ground blit copies the whole baked canvas,
    margin included, so source-cropping it to the viewport should be ~2.3x
    cheaper. Measured, 1.39MP -> 0.60MP of source changed the blit by **-1.5us**,
    i.e. nothing — the browser already clips to the destination. Op counts are
    not a cost model, same lesson as the season wash.) `dflush` is guarded on `dbg.on` and
    `dbg.flush` both, so it costs one boolean when off; `dev(label,t0,ctx)`
    flushes only when handed a context, because flushing a pure-JS event
    (`trace`, `scene`, `snap`) would bill it for whatever was queued behind it.
    So the standing note that `ground` charges the per-frame blit alone at
    ~0.02ms is true of SUBMISSION; the blit's raster is real and is the second
    largest block in the frame.
    **`drawProfile(opts)` splits the `draw` phase by entity class**, which is
    the other thing the HUD could not do: plants are sprite-cached and every
    other kind — fence, building, pot, seat, boulder, firepit, pet, house — is
    re-run procedurally on every frame forever, yet they interleave in ONE
    depth-sorted pass, so there is nowhere to hang a per-class timer that does
    not cost something every frame. It ablates instead: render the scene
    holding one class against an empty-scene baseline, min over several rounds,
    with a readback so it is not measuring submission either.
    `drawProfile({sprites:'off'})` pins the procedural worst case.
    **Both it and `verifyStructureSprites` restore what they pinned in a
    `finally`.** They were written without one, and an interrupted run left the
    pin behind: one aborted `drawProfile({sprites:'off'})` left `PSPRITE.off`
    true and silently disabled the plant cache for the rest of the session, so
    the demo garden measured 143ms instead of 4.7ms and the governor could not
    turn it back on — `off` is precisely the flag telling it not to. verify is
    the louder one, since it also TURNS the garden. An instrument that leaves
    its subject in a different state than it found it is worse than none.
    It also refuses to print a per-entity figure below `NOISY` (8): an ablation
    of ONE entity measures a frame against a frame, so on the demo garden a lone
    pet read 140us on one run and -87us on the next. The `us`
    column is what comparisons want — what one more chair, or one more tile of
    footprint, costs on every future frame. Measured on a modestly furnished
    69ft garden (651 plants, 85 fence tiles, a 195-tile garage, 14 pots, 10
    seats): **uncached structures are 43% of the frame**, as much as all the
    sprite-cached planting — fence 42us/tile, building 14us/tile, pot 53us,
    seat 100us, against 13us for a blitted plant.
    **`SSPRITE` is the answer to that reading** (renderer.js, beside `PSPRITE`).
    None of those draws animates — unlike `drawPlant` they take no `t` and no
    `sway` (a test asserts it) — so a structure is a pure function of
    (record, season, rot, camera) and is exactly as cacheable as the ground.
    It has to be per-ENTITY rather than one baked layer because structures
    depth-sort INTERLEAVED with plants, so a single blit would break the sort;
    the shape is `PSPRITE`'s — bake small, blit in sorted position.
    **The key is the CONTENT, not the position, and that is what makes it pay.**
    A key names everything the drawing reads and nothing else, so identical
    tiles SHARE a sprite: measured, 318 structure entities collapse to **39
    distinct sprites** — a 195-tile garage is 4 (only the two camera-facing
    edges are conditional) and 85 fence tiles are 9. It also means there is no
    invalidation machinery at all: edit a fence and its own key moves, and so
    do its neighbours' masks, and the stale sprites fall out by LRU. Keying on
    a layer revision instead looks equivalent and is **strictly worse than no
    cache** — every stamp of a drag would invalidate every fence sprite, so the
    drag would pay the full procedural cost plus a bake. Measured on a 30-tile
    fence drag as built: **36 bakes, 6744 hits / 36 misses**, and the drag frame
    is faster than procedural (23.3ms vs 28.9ms), not slower.
    Correctness rests on those keys being complete, so the record is serialised
    WHOLESALE (`structRecordSig`, everything but `t`/`removed`) rather than
    field by field — hand-listing is how a `face` added to a pot later starts
    silently sharing a sprite with an unturned one. Only the two draws that
    read outside their own record name it explicitly: the fence (4-neighbour
    mask, `fenceRunAxis`, `fencePostHere`, five elevation samples, and the seed
    ONLY for masonry, the one infill that reads it) and the building tile (its
    two view-direction neighbours). **Ask `fencePostHere` rather than restating
    it** — it folds in run ends, corners, tees, gate jambs AND
    `coord % FENCE_POST_TILES`, and restating it is how a cached fence loses its
    posts. A GATE is deliberately not cached: it spans a contiguous run, so its
    key would have to carry the whole run, for something a garden has one of.
    **`verifyStructureSprites({rot:true})` is the proof, and it is two tests,
    because the pixel diff alone is weak exactly where this fails.** A clipped
    box is localised — a fence post shaved off the top rounds to nothing as a
    share of the canvas — so `ssprClippedSprites` asks each sprite whether its
    drawing reached its own border (0 across all four rotations). The diff then
    catches staleness, and it needs a CONTROL to be readable at all: procedural
    against procedural with the camera nudged a third of a pixel. Fences come
    in BELOW that control (0.15% vs 1.27%); pots and seats sat at ~2x it until
    the bake was supersampled, because their fine members — a chair leg is
    1.6in, about 2px — were being rasterised onto the sprite grid and resampled
    back. **`SSPRITE.SS` is 1.5 on measurement, not taste**: pots 0.203% ->
    0.047% and seats 0.270% -> 0.112%, while 2.0x measured NO better for 1.8x
    the memory. It also costs nothing in time (interleaved min-of-rounds:
    9.2ms at 1.5x against 10.2ms at 1.0x — the naive sequential reading that
    said otherwise was drift).
    Net on a furnished 69ft garden: **frame 21.5ms -> 12.7ms (41%)**,
    structures 8.9ms -> 1.9ms, for 3.1MB against a 24MB budget. `SSPRITE.off`
    A/Bs it and the debug HUD carries a `sprites` line for both caches.
    One thing this leaves open: a structure that ever starts animating must
    leave `drawStructEnt`, or the cache will freeze it.
    **`updateSpriteMode` takes the structures back out of the pass it is
    handed.** It gets the WHOLE entity-pass time and used to divide it by plant
    count alone, charging every fence, footprint tile, pot and seat to the
    planting. That went wrong in both directions. A courtyard — light planting
    under heavy hardscape — pushed the pass over `HI_MS` on structures alone
    and engaged the plant cache for planting that did not need it: measured on
    a 60-plant, 481-structure garden, the old governor engaged at frame 2 and
    baked 60 sprites (0.59MB) for a planting costing 4ms, where the fixed one
    never engages. And the per-plant cost it learned was inflated by the
    structure share (7.0ms charged against a directly measured 5.2ms, **+35%**;
    1.9% after) — a constant that outlives the frame, since the disengage
    predictor is `plantCount x plantMs`, so an inflated one means the cache
    never releases for the rest of the session.
    The split is **sampled**, one frame in `PSPRITE.SAMPLE`: a `performance.now`
    pair costs 0.358us, so splitting ~400 structures exactly would be 0.14ms on
    every frame, and at the 0.1ms clock resolution this app ships with (no
    cross-origin isolation) a single ~3us structure rounds to zero anyway. It
    also samples unconditionally **until the first measurement lands**, because
    `hot` engages after 3 frames and a purely periodic sample can arrive on the
    8th — a garden could otherwise commit to the cache having never subtracted
    its structures once, which is the whole bug narrowed to the frames that
    decide it. That was a real defect in the first cut of this fix, caught by
    measuring rather than by reading.
    **The estimator is a MEDIAN of the last 8 samples, and both obvious
    choices are biased — both were tried.** A mean is dragged UP by real spikes
    (one 11ms frame took it from 1.8 to 2.65ms and it stayed there); a MINIMUM
    is dragged DOWN by quantization luck, latching onto whichever sample had
    the most roundings fall downward (1.0ms against a directly measured 1.5).
    The median is unbiased against the rounding, which is symmetric, and a
    spike cannot carry it — it lands at 1.7ms against a measured 1.9ms, and
    slightly under is the safe side, since under-subtracting only makes the
    planting read heavier and errs toward engaging. Over-estimating is the
    dangerous direction: it under-states the planting, so the cache fails to
    engage on a garden that needs it, which is the jank the governor exists to
    prevent. Sorting eight numbers once every eight frames is nothing.
    Ground drawn back-to-front, a single
    depth-sorted entity
    pass for the cottage + plants (`houseDrawDepth()` uses the
    current-rotation max view depth over the footprint, so large houses sort
    consistently from every side). That pass reads a **persistent scene list**
    (`scene` / `buildScene` / `sceneStale`): plain depth-sorted records built
    once per edit / rotation / layer toggle / Today game day or Established
    season (since 0.9.171 a perennial or bulb edit changes one record in place,
    `sceneApplyEdits`) — invalidated by
    **`game.sceneRev`** (see `LAYER_CACHES`, §8a) plus map object identity for
    wholesale swaps (load / new garden) — so a frame only culls (numeric
    bounds compares) and draws, merging in the one per-frame dynamic entity
    (the house ghost) by depth. The old gather allocated
    a `{depth, draw:closure}` per visible entity and re-sorted EVERY frame —
    thousands of objects/frame of pure GC churn (stutter). Growth/sway/bloom
    are computed at draw time from live plant refs so nothing visual goes
    stale; day-granular facts (tree shade reach, canopy stunting — `plantEstab`
    is integer-day) live in the records, and stunting is now computed against
    the FULL tree list (the old per-frame pass used the viewport-culled list,
    so an off-screen tree stopped stunting a visible plant). Planting
    pulse fx (`game.fx`) and the baked season wash (§11c). **Falling snow is
    not drawn here** (0.9.121): it is a canvas of its own over the garden's and
    the menu's (`#gardenSnow`/`#menuSnow`, `snowFrame`/`snowStep`, `SNOW`,
    screens.js), so the garden is never redrawn for it. Each flake's place is a
    function of the clock, so it falls at one speed at any frame rate: drawn
    into the frame and moved a step per frame DRAWN, it fell five times faster
    whenever the garden was being used (display rate) than when idle (30fps),
    and it started from an empty sky. Three depths, faded in and out with the
    season, put away at once under a covering screen, none under reduced
    motion. It draws about 60 times a second (`FRAME_MS`, the guidebook's
    every-Nth-frame cadence) and STAMPS one soft dot rather than tracing arcs:
    a layer changing on every frame at 164Hz has the whole screen composited on
    every frame, and measured as GPU time a second (winter menu / idle garden /
    panning) old 72/130/805, every frame with arcs 376/314/909 with frames
    dropped, as shipped 95/153/798 with none. The dot is an ImageBitmap through
    `spriteBakeSurface` for Firefox's sake; `ff-accel-check.cjs --menu` times
    the snow layer too. (The
    golden-hour photo, `takePhoto()`, and its wash went in 0.9.114 with the
    garden menu's regrouping. `game.photo` outlives it as the renderer's
    "this frame is kept, bake everything exactly" flag: nothing in the app sets
    it now, and the sprite and ground tests still do.)
    Full-sun plants under a tree canopy render stunted (growth × 0.45,
    `shadeTrees` precomputed per frame); the plant card says "Struggling".
    **The tree-shade wash keeps what it works out, by block, and draws it one
    of two ways** (0.9.123; `SHADE_WASH`, `shadeWashBlocks`, `drawShadeWash`).
    Every tile a canopy shades is tinted under the planting, and that was a
    loop over the visible tiles every frame: project the tile, build an
    `rgba()` string, set it (which parses it), trace a diamond, fill. 0.83us a
    shaded tile a frame, measured, which under a canopy is a large part of the
    frame: 0.28 of 0.97ms of script on the demo garden with fourteen trees
    added, and on the quarter acre with seventy (2,002 shaded tiles, fitted)
    8.0ms and 37fps. The shaded tiles are now kept in camera-free space,
    grouped into 4x4 BLOCKS of tiles and, within a block, by alpha stepped to
    0.01; a frame culls the blocks to the screen, counts the shaded tiles on
    it, and then: **few (`TILES_MAX`, 900): a fill a tile**, from the kept
    points and style strings, which is the drawing the old loop sent for less
    script; **many: each block's tiles of one step as ONE kept `Path2D`**,
    translated, which is next to no script and far fewer draws. After: 1.24 ->
    0.86ms a frame on the small garden, and 8.0ms/37fps -> 4.4ms/45fps on the
    quarter acre (Chrome); in Firefox that quarter acre pans at 141 against
    124-130fps and fast-forwards at 106-135 against 89-91, and the small plots
    are level. It is laid out again when the shade map object changes (a tree
    edit, the season, a rotation) or a tile's HEIGHT does (`shadeWashElevSame`
    compares the heights, since the elevation grid object is replaced by any
    terrain edit). **Every simpler shape was measured and loses somewhere**:
    one path per alpha for the whole plot is free in script and slower than
    the old loop once zoomed in (139 against 161fps at 100%: the tiles off
    screen are still tessellated); batching the same on the context every
    frame is slower in script too (13.6 against 5.3ms); blocks of 8 or 16
    tiles a side give back some or most of the zoomed-in parity that 4 has;
    and block paths ALWAYS, which is best in Chrome, run 1-2% behind the old
    loop in Firefox on a small plot (338 and 729 shaded tiles), which is what
    the count is for. Both ways use the stepped tint (the map's alphas run
    0.09-0.24), so the wash does not change as a view crosses from one to the
    other; against the old wash it differs by at most 3/255, mean 1, on shaded
    pixels (5 where paths have closed the hairline between two diamonds). A
    FUTURE canopy's dashed outline is still drawn a tile at a time. Without
    `Path2D` (the test sandbox) it is always a fill a tile.
    Woody visual rings are separate from legality: placement ghosts,
    plan circles, and the Mature Canopies overlay all draw dashed mature crowns
    from `woodyRadiusTiles(P)` (`spread` inches), while `drawPlant` keeps using
    `h`/`cw` as px-art. `drawMatureCanopyOverlay` is flag-gated by
    `game.layerVis.matureCanopies` and `layerShown('woody')`, so the off path
    costs only that boolean check.
    Small screens render at `ZOOM` 0.75 (~1.3x more world); all pointer
    math divides by it (`evPlacement`). Cost scales with screen size, not `GRID`.
    **"Small" is `PHONE_ZOOM_MAX_SIDE` (600) against the SHORTER side**, and the
    shorter side is the right question because a phone in landscape is still a
    phone — it is DOCK for layout, so the responsive tier cannot answer this one.
    The threshold was 760, which is not a phone number: the largest phone is
    ~440 CSS px across its short side, while a 1280x720 laptop is 720. So every
    720p desktop and every browser window under 760 tall silently took the phone
    zoom and drew 1.8x the world area — measured on the bench garden, 1,794
    tiles and 1,068 entities against 1,248 and 795, and 8.95ms of frame
    JavaScript against 5.92ms. A 34% cliff crossed by resizing a window. 600
    leaves every real phone below it and every tablet and laptop above it, so
    the only framing that changes is in the 600-759 gap this never meant to
    catch. A test walks the real device sizes.
11a. **Ground material grain** (`drawMaterialGrain` + the `grain*` primitives,
    world.js) — what makes gravel look like gravel and mulch like mulch rather
    than like one speckle in different tints. Each material names a `texture`
    recipe and a four-slot `tones` palette **in its data entry**
    (`BED_STYLES` / `PATH_COLORS`, core.js); the draw code hardcodes no colour.
    `tones:null` means "derive from the tile's base" and is for materials whose
    base is seasonal (soil follows `AMBIENCE`). A `texture` is shared, so the
    **Bark mulch path and the bark-mulch bed are the same material**, and the
    path colours — which used to differ only by tint — now get crushed gravel,
    limestone fines, shredded bark, cut flagstone, crazed clay, dark chip,
    brick and concrete paver respectively.
    **Timber decking and a grey composite** joined the paths (Sep 2026) and
    needed no new recipe: a deck board is a LAID UNIT exactly as a paver is —
    5.5in wide, laid in a stagger — so it is `texture:'brick'` with its real
    `unit`, and its `fill` is the shadow gap between boards, which is what a laid
    material's fill means. It is the one paving here you would really build ABOVE
    grade: raise the ground under it with the Grade tools and face the drop.
    Beds are soil / gravel / river rock /
    leaf litter / bark mulch / **pine straw** / **pea gravel** — the aggregate
    ones deliberately span three sizes (crushed fines, 3/8in rounded pea,
    2–4in cobble) because that is the distinction a designer is actually making.
    **The materials pass (0.9.68)** judged every material against what it is
    called, at 2x zoom in a real garden, and added the common landscape options
    that were missing. Paths are now 20 under three tray headings
    (`PATH_GROUPS`: gravel & mulch, stone & paving, decking) and beds 13 under
    two (`BED_GROUPS`); each row carries its `group`, a `short` chip name and
    its `plan` colour, and a test holds all three. New paths: grey gravel, pea
    gravel, decomposed granite, wood chips, bluestone, herringbone brick,
    granite setts, porcelain and poured concrete. New beds: black mulch, wood
    chips, lava rock, slate chippings, decomposed granite and raked gravel.
    Ids are storage keys and never change, so 'slate' is now labelled Slate
    flagstone; the chip used to be the label's first word, which gave chips
    reading "Red", "Grey" and "Timber". What was fixed: **flagstone** was a few
    big shards overlapping on a slab and read as broken crockery, and is now a
    jittered lattice of stones in view space with an even joint, a quarter of
    them split corner to corner (`drawFlagstone`, `FLAG_INSET` 0.93); every
    **gravel** was a flat base with sparse speckle (charcoal read as tarmac),
    and has the same stones larger, since a polygon costs the same at any size;
    **bark mulch** was hairlines and is two to three times wider, and the bark
    PATH is paler than the bark bed (trodden, weathered) because at the bed's
    brown it sat 0.009 OKLab from leaf litter and vanished in a woodland bed —
    a test holds the pair at least 0.08 apart (0.9.69); **river rock**
    and **pea gravel** read as polka dots, pale stones on a contrasting base,
    and are close packed over a base in the middle of their own range; **leaf
    litter** is bigger leaves with a russet among them; decking and composite
    tones are close, because a wide spread read as stripes. New recipes:
    `ashlar` (random rectangular on a 6in module, from short cycles offset per
    course so any stone's position is computable from the tile alone),
    `concrete` (cure blotches and saw-cut joints every `bay` tiles, drawn by
    the tile on the joint's far side), `chips`, `lava`, `slatechip`, `raked`
    (rake lines as thin filled quads: stroked they measured 94ms a plot), and
    laid-unit `bond:'stack'|'herringbone'` plus a `joint` override. Herringbone
    was found by search: a staircase of a flat unit over a standing one,
    repeated every four unit widths. **A laid unit's colour now comes from its
    own lattice position** (`latHash`), and that fixed a live bug: it came from
    the unit's index in each tile's own staging order, so a unit clipped to the
    tile — a 5ft deck board, a 16in paver — changed colour where it crossed a
    tile line, and on decking most boards did. Units are staged once with
    their tone and painted a pass per tone (`grainUnitsOf`), and culled to the
    tile, which took brick from 77.5 to 66ms a plot. `bedFill`'s snow mix is a
    `snow` field on the row now rather than an id chain. The measured costs of
    every material are in the block comment over the grain painters.
    A recipe stages its grains once into module-level scratch (`grainSite` /
    `grainPush`, the fcPush/fcDraw pattern from draw.js) and paints them in
    several tones with a **stride**. Painters: `grainGrit` (3-gon fines),
    `grainChips` (5-gon crushed stone / leaves / flagstone), `grainPebble`
    (6-gon water-worn cobble), `grainShreds` (tapered quad — bark shreds, pine
    needles), `grainUnits` (laid brick/paver). Silhouettes are baked at load;
    there is deliberately **no ellipse painter**.
    **Laid units** (`texture:'brick'`) read their size from `unit` in real
    inches and are set out in **view space**, not tile-local, so the bond runs
    continuously across tiles and turns with the garden rather than the screen.
    A unit overhanging onto the next tile is exactly where that tile would draw
    it, so the bond needs no per-tile clip to be seamless — but big units get one
    anyway, because a 16in paver is larger than the tile it is drawn for and
    unclipped it measured ~19x the tile area in overdraw (59ms vs 38ms). Brick
    is small enough that the clip is pure overhead, so `bl>0.5||bw>0.5` gates it.
    The mortar joint is the base colour showing between units, which is why a
    laid material's `fill` is the JOINT tone rather than the unit tone.
    **The cost model is measured and counter-intuitive — read the block comment
    before changing a recipe.** `fill()` is free (961 fills = 0.17ms), so tone
    groups cost nothing; the currency is **shape instances** at ~0.4–1.8us each,
    and polygon cost does not grow with radius while ellipse cost does. So
    batching grains into one fill buys nothing on its own — what it buys is free
    hue variety. Repainting a staged set a second time as a shadow or sheen
    doubles the instance count and is the trap that put a first cut 2–3x over
    (soil at 12.8x); where a material needs dark between its grains that is the
    base colour showing through. Budget ~21us of grain per tile. Do not batch
    across tiles — one path holding a 961-tile region measured 199ms vs 35ms.
    Two artifacts this fixes and must not regress: a material tile draws a
    **flat base with no bevel and no seam stroke** (that per-tile bevel was a
    grid stamped across every bed; grass and the doorstep keep theirs, and so
    does everything under snow, where the bevel is the only relief), and that
    base is **bled 0.6px past the tile** so neighbouring antialiased fills
    overlap instead of leaving a hairline of the layer beneath along every
    shared edge. Grains are placed uniformly over the WHOLE tile diamond, inset
    by `GRAIN_INSET` of their own radius — the old texture scattered inside a
    box a quarter of the tile, which left a bare ring on every boundary.
    Bed base tone no longer jitters per tile; the grain carries the unevenness.
    **Material swatches render the real tile.** `drawMaterialIcon` (tray.js)
    clips to the icon's diamond and calls `drawGroundTexture` at TRUE tile scale,
    cropped rather than scaled down — a 2px grain shrunk to fit is mud. The
    library grid, the landscape search results, the brush swatch and the sheet
    swatch all go through it, so a new material needs no icon code. They used to
    keep a private copy of the texture recipes, which is how the library ended up
    still drawing the pre-grain speckle, and every path COLOUR was drawn as
    `gravel` whatever it actually was. Icons are pinned to Summer so a bed does
    not read as snow while you are picking it.
    Measured on the ground bake (the texture lands on REBAKE, never per frame):
    a 62ft designed garden went 76.5ms → 58.7ms organic (the default — the
    skipped per-tile base fill more than pays for the richer grain) and
    28.0ms → 34.3ms formal; the all-terrain worst case 185ms → 159ms; lawn
    unchanged. **Three things ablation later found in a bake** (0.9.74, a garden of
    656 terrain tiles): *Grass nobody can see.* Under organic edges a terrain tile
    paints a whole grass tile that its region then covers; where all eight
    neighbours are terrain at its own height (`innerTerrainGrid`, 443 of the 656) it
    now lays a flat base and nothing else. Byte-identical in Winter and across the
    demo garden's grain. The base stays so a hairline between regions shows grass
    rather than sky. *Blades.* Grass strokes one path a tile in one of four inks
    (`BLADE_INKS`), not 2-3 strokes with a built colour string each; the seeded
    stream is drawn in the same order so nothing later in the tile moves, about
    0.1% of pixels change, by at most 5/255. *Flagstone.* Inside a region a stone is
    drawn once by the first tile that meets it (`flagRegionSeen`, a per-pass list:
    a skirt clips elsewhere, so it needs its own) and the region's clip trims it,
    with no clip per tile, which saves Firefox ~41ms a bake on 70 tiles and Chrome
    ~3ms. It is also the one visible change: clipped to its tile a stone stopped
    short of the outline, leaving a sawtooth and a flat strip of joint colour along
    every path. `FLAG_REGION_REACH` has to clear `LAID_OVER_BLEED` or a wedge of
    that strip survives. Outside a region (formal edges, swatches, the damage
    overlay) the tile keeps its own clip. Together with the band cull above, on that
    garden: a full bake 112 -> 84ms Chrome and 142 -> 61ms Firefox at a new zoom
    (89 -> 31 and 122 -> 51 at the same zoom, where path caches help), painting a
    bed 27.5 -> 34fps and 31 -> 61fps, a tap 126 -> 98ms and 99 -> 52ms.
    No new cache key: `texture`/`tones` are static data and the
    material id is already in `groundDataSig()`.
11b. **Water** (`waterField` + `drawWaterTexture`, world.js) — pond, river and
    lake used to be three tints of one thing: the same bevelled tile, the same
    two ripple ellipses, and a `t` term that looked like an animation but could
    not be one, because the ground is BAKED. All it did was make each rebake
    differ slightly from the last. It is gone.
    What separates them is **depth and flow**, and neither is a property of a
    tile — depth is how far the tile is from the bank, a river's flow runs along
    its channel. Both are derived into a field cached on `terrainRev`
    (`waterField`), never per frame, and read by `waterDepthAt` / `waterFlowAt`.
    Depth is a **two-pass chamfer** transform, not a 4-connected flood: a flood
    measures Manhattan distance, whose contours are diamonds, and banded into
    colours that renders a pond as a stepped pyramid with the tile grid running
    through it. Flow is the axis along which water runs FURTHEST, probed a few
    tiles each way — on a channel that is the channel, on open water no axis
    wins, which is the right answer for a pond. (Deriving flow from the gradient
    of the depth field is tempting and wrong: the gradient vanishes along the
    centreline, exactly where the flow matters.) Only a river is probed; that
    test alone took the field build on a solid-water quarter acre from 15ms
    to 0.7ms.
    Each style names a `texture` (still / flowing / wind chop) and a **`reach`**
    — how many tiles it takes to shelve from `fill` to `deep` — and reach is
    most of what tells them apart: a pond drops away at once, a lake barely
    shelves inside a garden. Reach is deliberately more generous than reality
    because a tile holds one flat colour, so the ramp is only as smooth as the
    number of TILES it spreads across. Rasterising the field one pixel per tile
    and blitting it through the isometric matrix looks marginally better and was
    rejected on measurement: a `drawImage` that is both SHEARED and upscaled
    ~76x is a slow path, 74ms a bake for one pond against 0.6ms for the per-tile
    fill, and bounding the source rect changed nothing.
    Water keeps the same two fixes as the materials — flat base, no bevel, and
    a shoreline stroked only on the sides that face a bank (`inRegion` says the
    region outline already drew it). Measured 31x31 all-water, same session:
    pond 102ms → 39ms, lake 102ms → 43ms.
    Note `mixHex` parses HEX ONLY, so feeding it its own `rgb(...)` output
    yields NaN channels that clamp to black — that is what made the first frozen
    lake solid black. `mixCol` goes through `colorParts` and takes either form.
11b2. **Formal pools, bogs and crossings** (0.9.154). The audit's water gap:
    a pond, a river and a lake were all a garden could hold, nothing could be
    built over water, and a path painted over a pond replaced it.
    **A formal pool** is a fourth `WATER_STYLES` row (`formal`): `reach` 1, so
    it is deep to its edge rather than shelving; `crisp`, so every edge of it is
    HARD in `terrainUnitEdges` whatever `game.edgeStyle` says, and so is a
    neighbour's edge facing it (`crispAt`), or a path round it bled half a tile
    over its stone; its own surface recipe (`texture:'formal'`, a dark mirror
    with now and then a band of sky, none of a pond's reeds); and a stone
    COPING round its traced outline (`poolOutlines`, `paintPoolCopings`,
    renderer.js), laid by `drawWallCap` with `POOL_COPING` a foot wide INSIDE
    the pool's tiles. The outline is traced with the pool on its right, so the
    stone goes on side +1. On the far sides, where you look into it, the pool's
    own wall shows down to the water 3 in below (`POOL_WATER_DROP_IN`). The list
    bills the coping by the foot; the plan draws it as a band.
    **A bog** is a `BED_STYLES` row (`bog`, group `wet`, `wet:true`): planted
    like any bed, dark peat with moss and a little standing water
    (`texture:'bog'`). `marginalOutOfReach` counts it as wet (`wetBedAt`), so a
    marginal planted in one is not told to find water, and the toast that does
    tell it now names the bog. Its line on the list is the soil for a lined bog,
    `BOG_DEPTH_IN` (18) deep, not a mulch.
    **A crossing** (`CROSSING_TYPES`: stepping stones, a stone slab bridge, a
    timber plank bridge, and a none row) is laid ON water as `x` on the tile's
    terrain record, by the `crossing` tool on its own Ground shelf, so the water
    stays water underneath and undo, saves, selections, copy and import carry it
    for nothing. `placeTerrainAt`'s `keep` drops `x` when the tile stops being
    water; repainting the water style keeps it. Nothing is planted on a crossing
    and no solid piece stands on one (`footprintBlocker`, reason `crossing`);
    Erase lifts the crossing before it takes the water. A plank or slab bridge is
    a DECK: `crossingRegions` (world.js, on `terrainRev`) floods tiles of one
    kind into decks and gives each the axis it SPANS, the long way of its box or,
    square, toward the land at its ends. `crossingDeckRect` is one tile of it:
    its inner sides joined to the next tile, its ends LANDING `CROSSING_LAND`
    (0.42) of a tile onto the bank. `drawCrossingDeck` draws its shadow, its
    thickness on the sides that face the camera, and boards or slabs across the
    span laid out on the WORLD lattice (a board every `unitIn`), so a deck drawn
    tile by tile is one run of boards, each toned off its own index. A stepping
    stone is one irregular stone a tile (`steppingStoneShape`, shared with the
    plan) with a ripple ring. Both are drawn in the ground bake, in a pass of
    their own after the terrain (`paintCrossings`, back to front), and that is
    why there are NO HANDRAILS: a rail baked under the planting would have every
    plant behind it drawn over it. **A deck's look is its whole deck's**, so a
    terrain edit beside one repaints every tile of the decks it touches, before
    and after (`noteCrossingDamage`, from `markLayerCacheChanged` and from undo's
    `applySnapshotGround`): adding a column to a square deck turns its every
    board. Measured: an eighth column on a 7x7 deck left 4,045 pixels stale
    (303 badly) without it, and 214 slightly (antialiasing) with it, against a
    full bake. The list orders stepping stones by the stone and a bridge by its
    deck's width and length; the plan draws each deck with its boards.
11b3. **Existing and proposed** (0.9.155). Only a building footprint could
    be marked Existing or Proposed (its `status`), and a site survey needs the
    trees, the patio and the fence you are keeping. Any record of the plants,
    bulbs, terrain, fences, lights, pergolas and the placed pieces
    (`SEL_FOOTPRINTS`) may carry `ex:true`; grade (walls, steps) is not marked.
    **The tool** is `survey` on the Site tab ("Existing or proposed"): Mark
    Existing or Proposed (`game.surveyDraft`), on Everything, Plants or Landscape
    (`game.surveyLayer`, `SURVEY_LAYERS`), with the shared brush size (its
    `stamp` hook takes the whole disc and keeps a count, `lastSurveyCount`, which
    a tap reports; a drag names its message by the hook's return, 'survey') and
    Fill for a whole patio. `surveyRecordsAt` is what a tile holds: its plant, or
    the shrub whose spread it is in, its bulb, surface, fence, light, the piece
    whose footprint it is in, and a pergola's whole roof. A selection's More menu
    marks everything in it in one undo step (`markSelection`). A surface
    repainted in another material drops the mark (new work); one repainted the
    same keeps it.
    **The orders leave it out and list it apart.** `exportRows`,
    `plantingQuantities`, `planComponents`, `shrubPlanComponents` and the
    plan's planted ids skip `ex`, so the schedule, the stand labels and the order
    are the new planting only. `hardscapeRows(opts)` takes `{existing:true}`;
    the run tallies (`edgingRunFeet`, `fenceRunFeet`, `fenceGateOpenings`) take
    `exWant` (`exMatch`), and a deck, a pool's coping and a pergola roof are
    existing when every tile of them is. Mown lawn, walls, steps and raised-bed
    soil are proposed only (`raisedBedSoil` skips an existing bed: it is filled).
    `existingRows()` is the list's **Already there** section and the CSV's last,
    with no sub-lines, since nothing in it is ordered.
    **Hatched, on the plan and in the garden.** `existingTiles()` (renderer.js,
    on game.rev) is every tile carrying a mark, a piece's whole footprint
    included. The plan hatches those tiles last, over every piece
    (`drawPlanExisting`, after `drawPlanStructures`), draws an existing tree or
    shrub with a grey, DOTTED crown (a proposed one is dashed) and names it
    "ex. <name>", since no schedule does, and keys it ("Hatched = existing, to
    remain"). The garden hatches the same tiles over the planting
    (`drawExistingOverlay`) while the tool is armed or the Layers menu's
    **Existing (hatched)** overlay (`layerVis.existing`) is on; otherwise an
    existing thing draws as itself. Imports refuse an `ex` that is not a boolean.
11c. **The season wash** (`SEASON_WASH` / `seasonWashGradients` /
    `seasonSkyBake` / `drawSeasonSky` / `applySeasonLighting`, world.js) — the
    sky ramp + sun + haze before the frame and the tint + beam + vignette after
    are **six full-screen gradient fills every frame**, and they were ~11ms of a
    15.5ms frame (65–71%) — flat across all four seasons and independent of
    plant count, while drawing the garden itself was a fifth of the frame.
    All six are a pure function of `(season, canvas size)`.
    **`SEASON_WASH.mode` picks how that is exploited — `'live'` rebuilds the
    gradients every frame in draw units (the original), `'cached'` builds them
    once in DEVICE pixels and still paints with `fillRect`, and `'surface'` —
    the SHIPPED default — additionally pre-renders the two RADIAL washes to
    bitmaps and blits them.**
    **The radial is the one wash idiom with no accelerated path in Firefox**, and
    that is worth more than the whole `live`→`cached` fix on a machine without
    canvas acceleration. Measured in Firefox 155 at 2130x973: one full-screen
    radial fill is **12ms**, against 2ms for a linear gradient, 2ms for a flat
    fill and 2ms for THREE HUNDRED AND THIRTY sprite blits. A Gecko profile of a
    real session put **57.6% of the content process's CPU in Skia's software
    raster pipeline** — 51.8% of it under `drawPlantMaybeCached`, 23.0% under
    `applySeasonLighting` and 23.0% under `drawSeasonSky`. Those last two fill
    exactly two radials a frame (the sun and the vignette), which is why that
    HUD read `sky 9.18ms` and `light 9.18ms`, identical to two decimals.
    Firefox's accelerated canvas (`DrawTargetWebgl`) has a
    `LinearGradientToSurface` and no radial equivalent, so the fill falls back to
    `DrawTargetSkia`. Only the RADIALS are baked: the linear washes measured the
    same as a flat fill, so baking those trades a cheap fill for a blit.
    Verified by **`node dev/wash-verify.cjs`**, three runs, both engines, against
    a control of the same mode photographed twice — Firefox control 0% and
    surface **0%, byte-identical**, frame **8.08ms → 1.42ms (5.7x)**; Chrome
    control 18.1% at max 3/255 (GPU rasteriser noise) and surface 14.0% at max
    **1/255, quieter than its own control**, frame 4.23ms → 3.76ms. Faster on
    both, visible to nobody. **Read the FRAME column, never the per-pass one**:
    flushing between fills is free on a software canvas and stalls the pipeline
    on a GPU one, and that artifact is precisely what made the earlier `baked`
    attempt read as a Chrome regression. A DOWNSCALED bake was built and measured
    beside it and is **not** shipped: 1.42ms → 1.33ms for a real 2/255 error over
    2.5% of the picture. **The night path has it too** (`duskWashSurfaces`,
    0.9.38): `applyDuskLighting` filled two more radials, a moon and its own
    vignette, IN ADDITION to the day wash, and in Firefox 157 at 2130x1259 that
    was the whole cost of night — 48fps panning, ~160 with the pass removed,
    still ~50 with every light and fire-pit glow removed instead. Baked the same
    way (full size, device-pixel key, the moon still composited with 'screen'):
    night panning 48 -> 163fps, and 0 differing pixels against the gradient
    path in Firefox and Chrome. Chrome night measured within ~1% either way.
    The verifier's own trap, which cost a wrong answer first: `render(t)` derives
    `sway` from its timestamp and shears every plant blit by it, so photographing
    two frames at `performance.now()` put the CONTROL at 26% of pixels differing
    and made every comparison unreadable. One frozen `t` for every arm.
    `'live'` and `'cached'` were verified **pixel-identical** against each
    other (0 differing bytes of 5,143,480 across four seasons, both passes,
    the light pass diffed over a noisy backdrop so the `screen` blend was
    exercised). Switch between all three at runtime from the console. The
    garden portrait ignores the mode: both painters take a `direct` flag that
    forces the `'live'` branch, because the baked surfaces are accelerated
    canvases and the portrait must not composite one (§16). A third mode,
    `'baked'` (pre-render each gradient to a canvas-sized bitmap and blit), was
    built, measured, and **removed** — its numbers are kept below so nobody
    rebuilds it. Measured mid-session on one garden (145 plants, 1490×863):

    | mode | `light` | `sky` | `frame` |
    | --- | --- | --- | --- |
    | `live` | 5.5ms | 5.4ms | 17.6–18.6ms |
    | **`cached`** | **0.00ms** | **0.02ms** | **1.7–5.1ms** |
    | `baked` | 9.0ms | 4.1ms | 22.5–24.4ms |

    **The cost was never the pixels.** `cached` changes exactly one thing
    against `live` — it reuses the gradient objects — and paints the same three
    `fillRect`s, so the whole ~11ms was `createLinearGradient` /
    `createRadialGradient` + `addColorStop`: five shader/LUT constructions a
    frame, 300 a second. The fills are nearly free once the shader exists.
    That is why `baked` read as it did — it removed the construction, which is
    why it visibly killed the pan/zoom stutter, but paid ~4ms of full-canvas
    `drawImage` to do it, so the static means got worse while the feel got
    better. Two true measurements pointing opposite ways because neither was
    measuring the actual cost. **The inference that produced both wrong fixes:
    the wash scaled linearly with canvas area, read as "per-pixel evaluation
    dominates" — but gradient LUT setup also scales with the gradient's extent,
    so linear-in-area never distinguished construction from fill. Don't trust a
    scaling law to identify a mechanism.** `live` stays as a one-word A/B
    reference and a fallback if a browser regresses gradient reuse — it is ~25
    lines and buys a free comparison in a system that has now mismeasured itself
    twice. `baked` was deleted once `cached` was confirmed smooth in the hand,
    that hands-on signal being the only thing that caught the previous mistake.
    The **light trio never collapses** — its order is
    tint (source-over) → beam (**`screen`**) → vignette (source-over), and a
    blend mode against the live scene does not commute with the source-over
    passes around it. The flat tint always keeps its `fillRect`.
    Every cache is keyed on **device pixels**: each stop is a fraction of W/H
    and `W*DPR*ZOOM === canvas.width`, so ZOOM cancels and a gesture cannot
    invalidate them. Caching a gradient built in DRAW units and painting it at
    another zoom would NOT cancel — canvas gradient coordinates resolve in user
    space **at paint time** — so that variant is a rendering bug wearing an
    optimisation's clothes, and the tests assert the key carries the device
    size.
11d. **Built height + the fence renderer** (`PX_PER_FT`, core.js;
    `fencePanel`/`drawFence`/`drawGate`, draw.js) — **`PX_PER_FT` (21) is the
    one place a structure's real height leaves real units.** Ground distance
    and height are separate scales in this projection, and it is
    `HERB_SCALE * 12` by construction (a test pins them), because herbaceous
    `h` is px≈inches drawn at `h*HERB_SCALE` — so a 6 ft fence and a 6 ft
    viburnum arrive at the same height, which is the whole point of a planner.
    Measured before it existed: herbaceous drew at **1.67–1.78 px/inch** and
    shrubs at 1.61, while a fence drew at **0.53–0.59**, i.e. a 6 ft privacy
    fence was 38px — the drawn height of a 22-inch sedge — and the entire
    4→6 ft range was 10px. Houses are deliberately NOT on this scale: like a
    mature oak they are big enough to need the log compression `woodyVisualCw`
    gives trees; 3–8 ft is inside the range that draws true.
    **LIGHTING was the system that never got this fix** (`LIGHT_TYPES`, core.js;
    `drawLightArt`, draw.js; Sep 2026). It stored hand-picked PIXELS — 18/42/30 —
    so against `PX_PER_FT` the *lantern post* drew **2 ft**: half the drawn height
    of the little bluestem beside it (81px) and a third of the 6 ft fence it
    stands next to (126px). A row names `ft` (the top of the POST, where the
    fixture mounts) plus `postIn`/`headIn`/`headWIn`, and `lightDrawH` is
    `fenceDrawH`'s sibling. Members are sized in real INCHES for the seating
    reason — as a fraction of the post, a 6 ft fixture grows a fat head — and
    `lightHeightFt` (post + head) is the real overall height, which the chip fits
    itself to and `structDrawBox` must contain, so the lantern's cap peaks at
    exactly `headIn` and not past it. Measured after: path light 33px of ink,
    lamp 69, lantern **146** against the reserved 202, `measureStructBoxes` 0 of
    1684 escaping and `verifyStructureSprites` 0.000–0.001% with nothing clipped.
    `poolFt` (the night glow's radius) is the one number here that is an EFFECT
    rather than a measurement: a real 6 ft lantern throws far more than 5 ft and
    a pool that big washes the screen — it still scales with the fixture.
    **The tray chip paints through `drawLightArt` too**, like the fence, pot,
    seat and water-feature chips: it used to be a second hand-written copy of all
    three fixture branches, its own heights and its own hardcoded metal, i.e. the
    `fencePanel` lesson unlearned in the one system nobody had revisited. Its
    scale is a CAP each fixture shrinks below to fit (the water-feature rule),
    because at one SHARED scale the honest 5:1 ratio puts a path light at seven
    pixels — the true height goes in the chip's `title`, where it costs no ink.
    **`LIGHT_FINISHES` is the third axis**, as `POT_FINISHES`, `SEAT_FINISHES`
    and `WATER_FINISHES` are: the metal a fixture is made of is not a different
    fixture. A row names the finishes that piece is really made in IN ITS OWN
    ORDER (§12d's rule — filtering the global table defaults a copper-and-brass
    path light to black), and `lightFinishFor` SNAPS rather than resets the way
    `fenceHeightFor` does. **`graphite` is first wherever it appears and is the
    metal every light was drawn in before finishes existed** (`#3f4038` /
    `#6c6958`), so a saved garden reopens looking exactly as it did; a test pins
    that literal. `drawLightArt` reads `lightColors` and never a hardcoded metal,
    which a test greps for.
    **`placeLightAt` must WRITE the finish** (F12): it stored `{type,tone,t}`,
    so the finish chips changed the tray and never the garden. It stores
    `finish` now and compares it through `lightFinishFor`, so a legacy record
    without one reads as graphite and re-placing graphite on it is a no-op.
    The same restyle-in-place rule holds for pots (F13: `finish` is compared,
    and a pot's OWN planting no longer refuses its restyle; a trough that would
    shrink out from under its planting still refuses) and pets (F16: `paws`).
    **Two fixtures joined the three**, and the UPLIGHT is the one that mattered:
    every other fixture lays a POOL on the ground, and the thing that actually
    makes a garden at night is a can aimed up the trunk of a specimen tree —
    which this catalog has two hundred of. `glow:'up'` is the branch in
    `lightEmitters`: it lights the CROWN of the tree or shrub the scene aims it
    at (§11g), never a pool. Drawn as a pool it would have been a shorter path
    light, which is the whole reading the fixture exists to avoid. A STEP light
    joined it — a louvred bar that shows no lamp, because what you see of one is
    the wash it lays down.
    **Three more joined in 0.9.148**: a BOLLARD (a filled column, `postIn` its
    diameter, a band of louvres under a lid, a pool all round), a SHEPHERD'S HOOK
    LANTERN (`hangIn`, `lanIn`: the crook arcs over and the lantern hangs to one
    side, so its light is not over its post -- `lightHeadAt` is the one answer to
    where a fixture's light comes from, which the art, the glow and the pool all
    read) and a GARDEN TORCH (`flame:true`: unlit by day, a wick; by night
    `drawTorchFlame`, laid again in screen blend by the glow pass as the fire pit
    is). A torch has no lamp colour: `lightToneOf` hands back
    `LIGHT_FLAME_TONE` whatever its draft says, the tray offers no tone row for
    it, `lightLabel` names none, and the planting list does not split two torches
    on one. `bamboo` is the one finish that is not a metal, and only the torch is
    made in it. STRING lights are a RUN, which is the pergola's idiom, and that is
    where they went: festoons hang from a pergola's rafters (§12f).
    **One panel painter, no per-style branches.** `FENCE_STYLES` rows name an
    `infill` recipe the way a plant names its `form` — `bar`, `picket`,
    `privacy`, `slat`, `rail`, `mesh`, `chain`, `masonry`, `woven`, `screen` —
    plus `cap`, `gateLeaf` (a brick wall's gate is an iron gate, not a brick
    slab), `header`, and a `heights` range. `fencePanel(ctx,x1,y1,x2,y2,h,st,
    infill,seed)` walks a panel as `P(t,u)`: t along the run, u up. Height is a
    straight screen offset — the projection has no vanishing point — which is
    why **an open gate leaf reuses the same function** by handing it a
    foreshortened segment, and why the tray chips (`miniFence`) paint through
    it too and cannot advertise a fence the canvas does not draw.
    Two things the recipes must keep right. **Vertical members divide the run
    (always the same 9-inch half-tile, so a constant count); horizontal members
    divide the HEIGHT and must be derived from real feet** via `over(inches)`,
    or a 6-inch slat board becomes a 19-inch plank the moment the fence goes
    4 ft → 8 ft. And `over`'s upper caps are a **budget, not tidiness**: a tile
    is 18 INCHES, so a run redraws every horizontal member once per tile —
    uncapped, a 6 ft brick wall's true ~24 courses measured 45 shape instances
    a tile and 4.80ms for a 112-tile perimeter, against 12 and 1.34ms for the
    fence this replaced. Capped it is 27 and 2.78ms. Instances are the currency
    (§11a) and fences are **not** sprite-cached. The plain wood/vinyl/privacy/
    aluminium fences came out *cheaper* than the old ones (10.6–13/tile)
    despite far richer panels, because posts went from one per tile to one per
    `FENCE_POST_TILES` (4 tiles = 6 ft on centre — a post every 18 inches is a
    stockade), with `fencePostHere` always posting ends, corners, tees and gate
    jambs.
    **A gate is an opening, not a decal.** `fenceRunAxis` gives the run through
    the tile — the old gate drew on a fixed screen-horizontal axis, so a gate
    in a north-south fence faced sideways — and the gate tile paints nothing
    between its two posts; the neighbours' half-segments already stop at 0.48,
    which lands on the jamb. Over it goes an arched header (an arbor, or a real
    voussoired masonry arch) or a squared `lintel` where an arch would be a lie
    — no rose arbor over a chainlink gate — and the leaf stands ~55° open,
    its far foot a WORLD offset through the same anchor so the swing
    foreshortens at any camera rotation. Because a tile is 18 inches, one gate
    tile is an 18-inch opening and anyone wanting a real 3–4 ft gate paints two
    or three: **`fenceGateSpan` makes a contiguous run of gate tiles ONE
    opening**, drawn by its leading tile (the rest draw nothing) rather than
    three arches stacked on each other, and the arch deepens with the span.
    `openPlan` applies the same span rule, breaking the plan line and drawing
    one leaf-plus-swing-arc symbol across the real run.
11e. **Edging** (`EDGING_STYLES`, `drawEdgingRun`) — the strip that separates a
    bed or a path from the LAWN, and the last thing the Wave 5 estimator could
    measure and the app could not draw: `materialPerimeterFt` had been
    reporting exposed bed edge in feet for a material that did not exist.
    **It rides the terrain record** (`{k, c, e}`) exactly as a retaining wall
    rides the elevation record, so it inherits the ground-bake and
    region-trace invalidation terrain edits already trigger — no new layer, no
    new cache key.
    **It is a property of the whole BED, and a tap sets it** (0.9.142;
    `edgingRegionAt`, world.js; `paintEdgingAt`/`edgingTapText`, commands.js).
    It was painted a tile at a time with the disc brush, while the organic
    renderer has only ever drawn one material round a whole region, so changing
    a bed's edging meant repainting every tile on its outline and the old one
    stayed on screen until the last tile was found. Now a tap writes the armed
    edging to every tile of the region the tap lands in (8-connected, one kind,
    colour and level: `buildTerrainRegions`' own flood key, and a test holds the
    two equal), a tap in another style changes all of it, No edging lifts it
    (deleting the field), and a drag edges each bed it crosses once and counts
    beds. The tool lost `sizable` and `paints` (no disc, nothing for Fill to
    add). A bed with no lawn-facing side refuses, saying why. The toast names the
    material and the bed's lawn edge in feet. **A tile painted onto an edged bed
    takes its edging** (`edgingInheritedAt`, inside `placeTerrainAt`'s `keep`):
    without it a widened bed drew its steel all the way round while the planting
    list billed only the old tiles. A tile that already carries edging keeps it
    (repainting the material is not an edging act). Storage is still per tile,
    so saves and older builds are unchanged. While Edging is armed and the
    pointer is over a bed, `drawEdgingGhost` (renderer.js) draws the whole
    outline in the armed material over a pale halo, or a red dash with No
    edging armed; the region is kept in `edgingGhostCache` until the pointer
    leaves it or `game.rev` moves.
    **It draws only where the tile meets lawn**: an edge that later becomes
    interior stops drawing, and stops being billed, on its own.
    `edgingRunFeet` counts exactly the sides that draw, and a test pins it
    against `materialPerimeterFt` so the planting list and the estimator can
    never drift apart.
    **`edgingDrawsAt` is that "meets lawn" test, and all three surfaces have to
    ask it** — the list bills those sides, the formal renderer draws them per
    tile, and the organic renderer resolves ONE material for a whole traced
    region and so must ask which of its tiles carry edging that draws at all.
    `regionEdging` used to ask every tile in the region, which let a tile
    buried in the middle of a bed — drawing nothing, billed for nothing —
    decide the outline: lifting the edging off the edge you can SEE emptied
    the planting list and changed nothing on screen, and the bug read as *the
    edging cannot be removed* (0.8.3). Its answer is memoised onto the region,
    which rides `terrainLoopCache` and is therefore rebuilt by exactly the
    edits that could change it, so the bakes that reuse a cached trace — a pan
    or zoom settle, a season turn, a rotation — no longer re-scan (2.4ms a call
    on a solid 39x39 bed edged only in its interior). A mixed region (two edged
    beds painted together, or an older save) takes the material with the most
    lawn-facing SIDES, not the first tile the flood reached, so what is drawn
    does not depend on painting order; 'none' never votes. One material still wins a
    mixed region on purpose: edging is deliberately NOT part of the region
    flood key, since splitting a bed into two blobs because half of it is edged
    would be a far worse artifact. Per-ARC material is the available follow-up
    if partial edges are ever wanted, and it is not free — an arc would have to
    be cut at every material change, and a cut pins an endpoint, so painting
    edging would then slightly change the bed's own silhouette.
    **Each edge style draws it its own way, because each draws its bed edge a
    different way.** Organic strokes the region's **soft** arcs — the ones the
    blob renderer already classified as facing grass — sampling the same
    midpoint spline the fill used, since edging drawn on the control polygon
    sits visibly outside the bed. Hard arcs (a bed butting a path) get none:
    that joint already reads, and it is not where a restraint goes. Formal
    draws per-tile strips on the sides facing lawn, matching its crisp cells.
    **The plan sheet strokes the same arcs** through its paper projector, so
    the two documents agree — drawn per tile there it came out as a staircase
    running alongside a smooth bed, which is exactly the mismatch
    `terrainLoopPath` exists to prevent. `TILE_EDGE_PX` is the seam: one tile
    SIDE as a screen segment, so widths and joint spacing scale from the garden
    to the sheet (`cell`) through one painter.
    A closed loop is a WRAPPING spline that starts halfway along its last
    segment; treating it as an open polyline left one side of every bed
    unedged with a tail hanging off the start.
    **Every edging STANDS on its line** (0.9.142; `drawEdgingRun`, world.js).
    Each row names a `kind`, the painter, the way a fence names its `infill`:
    `strip` (steel, aluminium, corten, timber, rope-top tile), `cut` (spade),
    `units` (brick soldier, setts, concrete mow strip), `stones` (fieldstone),
    `teeth` (brick sawtooth), `logs` (log roll) and `weave` (woven willow), in
    three tray groups (`EDGING_GROUPS`). `w` is the width across in draw units
    (about 2.36 an inch), `rise` how far it stands proud in inches on the
    built-height scale (`EDGE_RISE_PX`, `PX_PER_FT`/12), `unitIn` the joint or
    unit spacing along the run. The FACE you see is one subpath, forward along
    the top and back along the foot (`edgeFacePath`), filled nonzero: on a
    closed bed that is the far strip's inner face and the near strip's outer
    face, which are the two a camera looking down from the south sees. A laid
    unit is a polygon that follows the run (`edgeSpanPoly`); as a chord a 4 ft
    concrete slab cut straight across a curved bed. Tones and stones come from
    `seed`, which `strokeEdgingArc` takes from the arc's first WORLD point
    (`edgingArcSeed`): the ground is baked a band at a time, so anything taken
    from the camera would differ across a band's edge. `ground-verify.cjs` has
    brick and stone arms for that.
    **Nothing is drawn thinner than a screen can show** (`EDGE_MIN_W` 1.8,
    `EDGE_MIN_RISE` 1.1, `EDGE_MIN_UNIT` 3.2 device px, read off
    `ctx.getTransform()`). Measured before: at the 38% a 31-tile plot opens at,
    a true 2-unit steel strip was 0.76px and every metal edging vanished; only
    brick read at all. Units smaller than the floor are drawn as a plain band
    (stones below 5px, where they also cost 2ms of a bake). The plan sheet asks
    for `flat`, the top alone. Measured on the bench garden's outlines, every
    style but fieldstone costs nothing distinguishable from an empty bake.
    The Ground chip is a little bed in a lawn diamond with the edging all round
    it (`drawEdgingIcon`), which is also the brush swatch.

11f. **Lawn** (`LAWN_STYLES`, `lawnFill`, world.js's blade grains) — grass was
    the ABSENCE of terrain, so the app shipped nine paving materials, seven bed
    materials and no way to say what the green was: no long meadow, no clover,
    no moss, and above all **no mown path through rough grass**, which is the
    signature move of the planting style the whole app argues for. It could not
    be billed either — the Wave 5 estimator reported bed area and edging feet
    and had no idea how much turf it was looking at.
    It is an ordinary terrain `kind` on the existing record, so undo, save,
    schemes-adjacency, the ground bake, the region trace and `groundDataKey`
    all came for free; no new layer and no new cache key.
    **`mown` is the "none" row**, the third table to carry one after
    `EDGING_STYLES` and `WALL_STYLES`, and it is the decision the rest hangs
    off: painting it **removes** the record, because a tile with no terrain has
    always drawn as mown lawn. That makes mowing a path the SAME gesture as
    painting one — same tool, same disc brush, one chip along — rather than an
    erase that would also take the plants and the edging with it. It is also
    why lawn needs no per-material rank: the two things meeting along a mown
    path are a region and bare ground, not two regions, so the existing
    soft-arc treatment smooths that edge with nothing added. It turfs a bed or
    a path over too, which is right — the record IS the material.
    **`TERRAIN_RANK` is now `lawn:0 < water:1 < bed:2 < path:3`** (§11): lawn is
    the matrix the other three are cut into — you cut a bed out of it, lay a
    path across it, dig a pond in it — so it never bleeds over anything, and a
    gravel path crossing a meadow stays one flowing ribbon by exactly the
    mechanism that already carried a path through a bed.
    **`isLawnTile` answers yes for a painted lawn**, and has to: all four of its
    surfaces want the same answer for a meadow as for bare ground, so a steel
    edge between a bed and a meadow is drawn and billed like any other. Reading
    only "carries no terrain" would classify that joint as a peer BUTT — the
    hard tile staircase the predicate exists to produce against a house wall,
    which is right there and wrong here.
    **Lawn is the one ground material that may be laid over a planting**, and
    the exception is specific rather than lenient: every other material is a
    surface you would have to lift the plant to lay, but long grass with
    perennials standing in it is the planting style, not a conflict — and
    refusing it would mean a meadow could only ever be painted before anything
    was planted in it, which is backwards. A shrub stands in lawn the way a
    tree does (0.9.61): lawn may run into its spread and round its own tile.
    **Colour follows the season, `follow` says how far.** `tint`/`mix` sit on
    `AMBIENCE.grass`, so a meadow browns off with the garden around it; but
    grass goes over in autumn and clover, thyme and moss do not — moss is at its
    best in November. At a flat rate every natural surface collapsed to one tan
    in fall (measured: five of six inside rgb(148-167,140-149,81-91)), which is
    both wrong about the plants and throws away the distinction the materials
    exist to draw. `follow` holds a reluctant surface back toward its Summer
    colour; artificial turf declares a flat `fill` and has no season at all.
    **That blend is CHAINED — tint onto grass, then season onto the result — so
    it must use `mixCol`, not `mixHex`.** `mixHex` parses hex only and reads its
    own `rgb(...)` output as NaN channels that clamp to black; the first cut did
    exactly that and rendered clover, thyme and moss as black tiles. Same trap
    the frozen lake hit (§11b), one system over.
    **The grains are the first in the file that STAND UP.** Everything else in
    `drawMaterialGrain` is stuff lying on the ground, placed inside the tile
    diamond; a blade grows out of its site, so it is staged from a full-tile
    scatter and allowed to overhang the tile above — tiles paint back to front,
    so that overhang lands on ground already drawn, and inside an organic region
    the clip trims it at the mown line where the region's own edge stroke covers
    the cut. `grainShreds` is exactly a blade for free: it draws its wide end at
    -u and its narrow end at +u, so pointing +u up-screen gives a leaf broad at
    the base and fine at the tip. One wind drift per tile, because grass lies the
    way the wind left it and a tile of independent angles reads as weeds.
    Recipes: `tussock`, `meadow`, `flowermeadow` (blades, the tall two carrying
    seedhead culms above the leaf mass), `clover` (rounded pebble leaflets),
    `tapestry` (the finest grain in the file), `moss` (cushions at two scales,
    no blades), `synthetic` (the same blade, length and lean over and over —
    **the tell is that nothing varies**, so it is the one recipe that spends
    none of its rng on variety). Measured on the pathological case — a whole
    31x31 plot of one surface, organic edges, on the ground REBAKE and never per
    frame — meadow 13.6ms, moss 12.8, artificial turf 14.5, clover 17.7, against
    the existing gravel path at 13.3 and soil bed at 14.9 on the same plot in the
    same session. So lawn lands inside the envelope its neighbours already set,
    and 18.4us a tile is under §11a's ~21us budget. Bare ground is untouched at
    2.9ms: painting a surface is opt-in, and not painting one costs nothing.
    **Flowers are a SEASON, not a material.** `AMBIENCE` gained one field,
    `bloom`, and the clover, thyme and wildflower recipes read it — a wildflower
    meadow in October is seedheads and bleached stems, and painting it in June's
    yellows all year would be the one thing on this surface a gardener could
    point at and call wrong. Winter never reaches the grain at all;
    `drawGroundTexture` returns on snow before any of it runs.
    A lawn material takes the **flat base and no bevel** every other material
    takes (§11a): the blade grain supplies the relief, and the per-tile bevel
    stamped across a continuous region is the tilemap artifact that note exists
    to prevent. Bare ground keeps its bevelled checker, which is what makes a
    mown path read as continuous with the lawn around it.
    **STEPPING STONES are a lawn, not a path** (Sep 2026), and filing them here
    is the whole trick: what you are looking at is grass with slabs set into it,
    so the grass has to be the surface and the stones the grain. As a path it
    would have needed a material that draws no base — every other paving covers
    its tile, which is what `TERRAIN_RANK` is about — and the region machinery
    assumes a continuous surface. As a lawn it costs almost nothing: the base is
    the season's own grass, `mown` already proves the table can carry a row that
    is really an absence, and lawn is rank 0 so it never bleeds over anything.
    One slab per tile, because a tile is 18 inches and that IS about the spacing
    a stepping stone is set at, so painting a line of tiles lays a line of
    stones. `noEdge` is the one thing the arrangement needs: a region strokes its
    outline, and a line drawn round a field of stepping stones marks a boundary
    where the grass is the same grass on both sides of it.
    **Turf area finally reaches the planting list** (`hardscapeRows`), and mown
    lawn is still an absence, so it is the one tally there counted by walking
    the plot rather than the terrain map — O(GW*GH), affordable because it runs
    when the list is opened and never in a frame, and measured the way
    `isLawnTile` defines lawn so the two cannot disagree. The sheet's heading is
    **Surfaces & hardscape**, which it has needed since edging and retaining
    wall joined it in Wave 5.

11g. **Night lighting** (`NIGHT_DARK`/`nightDark`, world.js; `lightEmitters`,
    `woodyCrownAt`, `lightGlowImage`, `firepitEmitters`, draw.js;
    `NIGHT_MAP`/`nightLightMap`, `nightEmitters`, `uplightAims`, `drawFestoonGlow`,
    `FIREFLY`/`drawFireflies`, renderer.js; 0.9.148). Night was a 26% blue tint
    with each fixture's glow added over it in screen blend, so a lamp could only
    ADD colour to a scene barely darker than day: pools hardly showed, and the
    uplight painted a cone of fog in the air. Night is now dark (about 0.62 of a
    navy, a little lighter and bluer over winter snow), and LIGHT is what takes
    the darkness away. Every fixture, fire pit and lit pergola bay hands over
    EMITTERS, ellipses in screen px with two strengths: `a`, how much of the night
    it lifts, and `g`, how strongly it tints in the lamp's colour. The NIGHT MAP is
    the darkness with each emitter ERASED from it (`destination-out` blits of one
    soft white dot), laid over the garden in place of the old tint
    (`applyDuskLighting`'s `lightMap`); then `drawLightGlowAt` tints the same
    emitters, so the colour can never land somewhere the light does not. A pooling
    fixture lays an ellipse at the ground's 2:1, sized in GROUND feet
    (`GROUND_PX_PER_FT`, not the built-height `PX_PER_FT`), plus the air round its
    head. Cost: the map is drawn at a quarter of the canvas's device size and
    stretched (light is soft, so it is the same picture at a sixteenth of the
    pixels), and it is KEPT while the scene, camera, canvas, season and garden
    clock stand still, so an idle night redraws nothing; the glow is one baked dot
    per colour (`lightGlowImage`, an ImageBitmap) where it was two radial gradients
    built per light per frame. Measured on the demo garden with 12 lights and a
    fire pit, headless Chrome (software raster): night 8.8ms still / 9.3 panning
    against the release's 8.6 / 9.2, i.e. noise; `ff-accel-check.cjs` on a lit
    garden stayed accelerated (one run flagged a single spiked frame while holding
    165fps; the repeat stayed clean, and so did the release).
    **An uplight is AIMED**: `uplightAims` (scene build) hands each uplight the
    scene record of the woody plant it stands under -- a tree while the light is
    inside 0.8 of its real spread, a shrub within its spread and a little, the
    nearest relative to its reach, a tree beating a shrub -- and the night pass
    lights that plant's crown (`woodyCrownAt`: drawPlant's own height and width
    floors) and the trunk below it. A rebuilt scene re-aims, so moving or felling
    the tree moves the light with it. Unaimed, it washes a little way up behind it.
    **Fireflies** flash over a SUMMER night's herbaceous planting (never a tree;
    their daytime counterpart, bees and butterflies, is §11j):
    up to 64, seeded off the scene's plant records so they stay on the garden as
    the camera moves, each flashing a third of a second every few with a rising
    swoop, timed off the frame clock. They cost no frames of their own: the garden
    already redraws at 30fps when idle. None under less motion. The GUIDEBOOK's
    lighting demo lays the same night on its stage when its lights come on
    (`gsNight`, a scratch canvas of its own, reading no game state).

11h. **Edit feedback at the tile** (`EDIT_FX`, `drawEditFx`, renderer.js;
    0.9.179). Planting had its 550ms diamond (`game.fx`) and an erase, an undo
    or a refused tap had only a toast at the top of the screen, which in a big
    garden says that something happened and not where. Four answers at the tile,
    each capped so a frame's cost is bounded whatever a fill or sweep does:
    *Sprout* (`fxSprout`, from `plantFx`): a new plant or bulb grows in from its
    foot, 0.6 -> 1.05 -> 1 over 220ms, as a TRANSFORM on that record's own draw in
    the entity pass (`drawPlantSprouting`), so it sorts and occludes as the plant
    does. The key is the plant's own and nothing extra is baked. The entity pass
    SETS the matrix for a sheared blit, which would discard the scale, so
    `plantBlitScale` is lifted for that one draw and the blit takes its
    save/restore path. Every other plant pays one compare (`sproutLive`). At most
    `SPROUT_BURST` (12) start in one frame (a fill's wave, below, starts its plants
    through the same cap) and `SPROUT_CAP` (32) run at once, the oldest finishing early. A drift
    staggers its plants `DRIFT_STAGGER_MS` (35) apart (`plantFxDelay`, set round
    each placement in `stampDrift`), and a plant whose turn has not come is not
    drawn. *Lift* (`fxLiftPlant`, in `eraseBrush`): an erased plant or bulb
    shrinks and fades for 180ms, drawn from its scene record's sprite LOOKED UP
    BY KEY each frame and never held (a retired bitmap leaves the map at once and
    is closed a frame later), else procedurally within `LIFT_PROC_MS` (2ms) a
    frame, else as a diamond; 40 a gesture (a new `counts` object is a new
    gesture), then red diamonds, which is also what anything else an erase takes
    gets (`fxLiftMark`, `MARK_CAP` 240, drawn in four fade bands, a stroke each).
    *Flash* (`historyFlash`, in `doUndo`/`doRedo`): the tiles an undo or redo
    changed, outlined for 400ms. Ground tiles come from `applySnapshotGround`
    (`snapshotGroundTiles`); the other keyed layers, which applySnapshot swaps
    whole, are compared by record identity (`historyDiffKeys`); none past
    `FLASH_CAP` (240) tiles or across a scheme switch. *Refuse* (`fxRefuse`): a
    red diamond with one small shake. `rejectPlacement(msg,x,y)` flashes where it
    is told, or inside `actHere` (now a wrapper over `actOnTile` that keeps
    `refuseTile`) at the tapped tile; the pergola and terrace rectangles point at
    the tile in the way. The in-the-way and lift-it-first toasts of a tap became
    `rejectPlacement`, so they also buzz (`hapticFeedback('invalid')`).
    `EDIT_FX.until` is when the last effect ends, and `editFxBusy()` in
    `hasTransientGardenWork` keeps full-rate frames only until then. Effects run
    on `performance.now()` (`EDIT_FX.now`, set by `editFxFrame` before the entity
    pass), the clock they were stamped on, not rAF's. Under reduced motion
    nothing scales, expands or shakes: no sprout, no stagger, no ghost, and the
    pulse, diamonds and refusal hold still while they fade.
    Measured (Chrome 158, demo garden and the woodland test garden): with
    nothing running, an in-page A/B against the previous `drawSceneEnt` and
    `render` is within the 0.1ms timer resolution (woodland min 9.0 vs 9.0ms,
    demo 2.6 vs 2.6, phone density); with every effect at its cap at once (32
    sprouts, 40 ghosts, 240 diamonds, a 240-tile flash) a demo frame is 4.4ms
    against 3.3, for at most 400ms. Live, the idle cadence stays 28-30fps before
    and after an effect.
    **What a bulk edit or a comparison changed** (0.9.183). *A fill comes in as a
    wave* (`fxSproutWave`, `plantFxWave`, `EDIT_FX.wait`, `FILL_STEP_MS` 28,
    `FILL_SPREAD_MS` 420): `doFloodFill`'s breadth-first walk carries each tile's
    flood distance, and every plant it places waits, not drawn, until that many
    steps have passed (the whole wave held to 420ms however far the region runs),
    then sprouts through `fxSprout`, so the caps are a sprout's own: at most
    `SPROUT_BURST` begin in one frame and `SPROUT_CAP` grow at once, the oldest,
    behind the front, finishing early; a plant reached when the frame's burst is
    spent simply appears. `editFxPrune` starts what the wave has reached. Registered
    at once, a fill's sprouts were the twelve nearest the tap growing in while
    everything else stood there from the first frame. The planting pulses ride the
    same delays. *A scheme switch outlines what differs* (`schemeFlash`,
    `schemeDiffTiles`, `samePlanting`, commands.js; `SCHEME_FLASH_MS` 600): the tiles
    whose plant or bulb is another species or cultivar, or there in one scheme and
    not the other, compared by CONTENT, since a copied scheme holds a copy of every
    record and identity would call every tile changed; none past `FLASH_CAP`. A
    switch is never a crossfade: two palettes blended show colours neither scheme
    has, which is why a Skip lands in one frame. *A replacement outlines the tiles
    it changed* (`applyPlantReplacement`, tray.js), with the undo flash.
    `fxFlashTiles` takes a duration (`flash.ms`). Under reduced motion the wave is
    off and the fill lands at once; the two outlines still show, held still, as
    the undo flash does (0.9.184), since an outline says what changed and moves nothing.
    `sproutLive` is now the count of every plant an effect acts on (`plantFxCount`:
    sprouts, a wave's waits and a lens growth, §11i), still the one compare an
    idle plant pays in the entity pass, and `drawPlantFx` is the dispatch behind
    it (a wave's plant hidden, a sprout, a growth, or a sprout inside a growth).
    Measured with `node dev/perf-audit.cjs --only compare` (Chrome, 164Hz,
    1440x900; a "-cut" arm takes the same change with the motion off): on the
    demo garden a 255-tile fill's frames are 6.2ms worst either way, a scheme switch
    flashing 60 tiles 6.2-6.3ms; on the estate test garden a 2,173-tile fill is a
    ~210ms frame for the placing itself in both arms and the wave adds nothing, and
    the scheme diff over two 4,707-plant schemes is 1.4ms in the click.

11i. **View transitions** (0.9.179; `viewTween`, `startViewTween`/`stepViewTween`/
    `cancelViewTween`/`finishViewTween`, `zoomStep`, `fitPlotTarget`,
    `compassPlacements`/`beginCompassTurn`/`compassTurnLerp`, view.js;
    `requestViewFade`/`takeViewFade`/`VIEW_FADE_MS`, `finishGardenOpen(fade)`,
    renderer.js). Five ways the view changed were hard cuts that lost the
    gardener's place: Fit, the zoom pill's +/- and the +/- keys jumped the camera
    in one frame, a turn of the view snapped a quarter turn and toasted, the lights
    came on in one frame, and the "Opening garden…" cover vanished. Now:
    *Fit and the zoom steps EASE* over `VIEW_TWEEN_MS` (240) on an ease-out cubic:
    the camera point at the zoom anchor moves in a line and the zoom in equal
    ratios, advanced from `frame()` (`stepViewTween`, before the frame's signature
    is read). The last step lands on the exact target, so an eased Fit ends where
    an instant one does, to the bit (a test). A zoom step pressed while one is
    easing goes on from the TARGET of the last, so three quick presses are three
    steps. To the renderer this is a short zoom gesture: ZOOM moves frame to
    frame, so the ground blits its stale bake scaled until `GROUND_ZOOM_SETTLE`
    after the last step and the sprites wait out `SPRITE_ZOOM_SETTLE`, as after a
    wheel. **With one exception, a Fit that zooms OUT, and it is a cost fix**
    (`viewTweenGroundTarget`/`viewTweenGroundHeld`, view.js; the full-bake branch
    of render). Treated exactly as a wheel, the shrinking old bake stopped covering
    the plot every ~1.4x of zoom (`groundZoomDriftDue`) and the camera ran past the
    margin (`panDev>=MD`), so one eased Fit from 200% on a corner did 4 FULL ground
    bakes at 1440x900 and 6 at a phone viewport, where the instant Fit it replaced
    did 1 — on a phone, several 50-100ms bakes inside 240ms. A Fit's destination
    shows the whole plot, so the first time that frame must bake it bakes at the
    DESTINATION's zoom and camera instead (borrowed and put back, like a ground
    job's camera), which holds every frame on the way; while that bake is the
    ground (`viewTweenGroundHeld`) the margin and the 1.6x-magnification triggers
    stand down and only the coverage test (`groundZoomDriftDue`, device space, the
    blit's own arithmetic) is asked. The frames on the way blit it magnified — soft
    for the frame or two where it moves fastest — and the last frame IS that bake,
    so nothing settles afterwards: 1 full bake per Fit at both sizes. Asked once a
    tween, so a bake that somehow did not cover falls back to an ordinary one rather
    than repeating. A zoom step and a Fit zooming in bake as a wheel does. The gardener always wins:
    `setUserZoom` (a wheel tick, a pinch) cancels it before it writes, so does any
    press on the canvas (the first line of input.js's pointerdown), a rotation,
    `restoreGardenView`, a canvas resize (`sizeCanvas`: the target was worked out
    for the old canvas) and entering a garden; Save & quit lands it first
    (`finishViewTween`) so the saved view is the target. The wheel stays instant
    (`zoomBy`), and an OPENING is never eased: `enterGarden`, `settleOpeningFit`
    and every other caller of `fitPlot()` without `{ease:true}` fit in one frame.
    *A turn of the view and the lights CROSSFADE*, on the season crossfade's
    machinery, which is now the one crossfade (`seasonFade` keeps its name and
    fields): `requestViewFade(kind)` asks for the next render to snapshot the canvas
    at the top of the frame, where the season fade already did (the canvas still
    holds the frame the gardener was looking at), and the snapshot fades out over
    `VIEW_FADE_MS[kind]` — `rot` 300, `night` 600, `season` 1100. One snapshot at a
    time: a request while one is fading snapshots the blend on screen, so nothing
    jumps, and the longer remaining time runs on, so a turn never cuts the
    season's crossfade short. Refused under reduced motion, in a photo, behind the
    opening cover, and while a Skip is preparing; a Skip landing
    (`suppressNextSeasonFade`) drops any fade asked for or running, since a turn
    still fading over the Skip would blend the old palette in just the same. The
    camera still SNAPS on the rotateView call: the ground pre-bakes the next
    rotation at `snapCamFor`'s camera, and `rotateView` cancels an eased Fit first so
    nothing carries it off that point afterwards (a test steps frames after the
    turn and holds the camera there). The compass marks ORBIT for the length of the
    fade: `beginCompassTurn` records where they were before the rotation changes,
    and `updateCompass` interpolates each mark round the plot's on-screen centre
    (which slides from where it was to where `snapCam` puts it) by the shorter way,
    which on a quarter turn is the same way for all four; a second turn pressed mid-
    orbit starts from where the marks are. The toast is left for reduced motion,
    where the cut is the whole of it. The night map is not rebuilt per frame: the
    snapshot is the only thing that moves, and the night frame under it keeps its
    map as it always did while the view stands still. The snapshot stays a
    full-screen `<canvas>`: at that size Firefox makes it an accelerated surface
    like the garden's own (§11's re-upload trap is SMALL canvases), and it is made
    in the frame that needs it, which an ImageBitmap's promise cannot do.
    *The opening cover fades out* over `OPEN_COVER_FADE_MS` (250) once the first
    complete frame is on the canvas: `finishGardenOpen(true)` from render takes the
    canvas's `visibility:hidden` off and gives the cover `.leaving` (opacity 0,
    `pointer-events:none`), hidden for good 290ms later; quitting, a crash and every
    other ending hide it at once, and the live canvas still receives nothing before
    preparation ends. Each eased change and each fade is in
    `hasTransientGardenWork` (`viewTweenActive`, `seasonFadeActive` which counts a
    pending request), so frames run at full rate only while one runs; the cover's
    fade is CSS over a finished canvas and asks for no garden frames. Not done: the
    Your gardens card's portrait growing into the garden.
    **Measured** with `node dev/perf-audit.cjs --only view` (new: four events each of
    a turn, a Fit from 200% on a corner, a zoom step and the lights, fired into the
    running loop and followed 45-60 frames; `--repo` serves an export of the old
    build for the before), demo garden, Chrome 153, 164Hz, worst rAF gap per event
    and full ground bakes, before → after. Desktop 1440x900: turn 6.2 → 6.2ms, no
    bakes either way (it now draws every frame of its 300ms); Fit 12-24 → 12-18ms,
    1 → 1 bake (6 at a phone viewport with the wheel-equivalent first cut, hence the
    exception above); zoom step 6-12 → 6.2ms; lights 145 → 115ms on the FIRST toggle
    of a session and 6.2 after, both builds (that frame builds the night map and
    bakes the lit structures; the fade adds nothing measurable). Phone profile
    (390x844): Fit 12-18 → 12.2ms, 1 → 1 bake; turn 6.3 → 18ms on the first turn of a
    session only (one dropped frame), 6.2 after. `node dev/ff-accel-check.cjs` has
    rotate, lights and Fit phases now and fails on an app error: Firefox stayed
    accelerated for all 5,467 frames. `dev/ground-verify.cjs` passes and
    `dev/webkit-check.cjs` (which rotates and toggles night) is clean.
    **Today / Established grows the plants** (0.9.183; `LENS`, `lensSwitch`/
    `lensBegin`/`lensHeightOf`, `plantHFactor`, `lensDrawnH`, `plantGrowT`,
    `drawPlantLive`, renderer.js). The lens was a cut, and in a garden of young
    plants that was the whole planting jumping at once, so nobody could follow
    which plant had become which. Now the plants on screen grow from their size
    today to their mature size over `LENS.MS` (500, ease-in-out), or shrink back,
    each by a SCALE about its foot as a sprout is drawn. Never a crossfade: two
    sizes of one plant laid over each other read as two plants. Four rules.
    *What is drawn is the destination's*: its own sprite key at its own growth, and
    nothing baked at any size in between (drawing a growth in between would also
    redraw the plant's SHAPE every frame, since drawPlant's stem counts and random
    streams follow growth; `drawPlantLive` scales the procedural draw the same way).
    *The scale is against the picture actually blitted*: a sprite carries the
    height it was baked at (`entry.h`, `plantHFactor`, drawPlant's own 0.12/0.25
    floors), so a clump still shown by a stand-in while its new sprite waits for
    bake time (and a switch re-bakes every plant on screen: Today and Established
    are one sprite SLOT, so the old size is retired) comes out at the same size its
    own sprite would; the size moves smoothly whichever picture is up and only the
    detail changes when the new sprite lands. Heights are bucketed as a sprite is
    baked while sprites draw, so the last frame is exactly what is drawn after.
    *It is two steps*: `lensSwitch`, from `setPreviewMode` before the mode changes,
    notes the height each plant on screen is drawn at (from what is on screen, so a
    plant still growing from a switch a moment ago starts where it is); `lensBegin`,
    on the new lens's first frame (`editFxFrame`, which now takes W and H), keeps
    the plants whose height changed by more than 1% with their start and end
    heights (`LENS.grow`, p -> [h0, hE, sprites]), so an established planting in
    summer is mostly left alone. A bulb under ground in one lens comes up from
    nothing; one going under ground is a cut (there is nothing of its own to draw).
    `LENS.armed` counts in `editFxBusy` until that first frame. *The growth folds
    into the sheared blit's own matrix*: `blitPlantSprite` sets
    `s·(bx + g(x-bx + k(y-by))), s·(by + g(y-by))` in its one `setTransform` rather
    than the save/scale/restore a sprout uses, and the end height is `lensBegin`'s,
    asked again only if the sprite governor has flipped since; those two took the
    growth's own cost from 0.9us a plant to 0.13us.
    `LENS.CAP` is there to cap the plants that grow, nearest the middle of the
    screen first, the rest cutting to their new size; it is `Infinity`, because
    measured nothing needed it (below). Off under reduced motion.
    *A layer shown or hidden crossfades* (`VIEW_FADE_MS.layer` 250): every row of
    the Layers menu that shows or hides something, overlays and the site photo
    included, calls `requestViewFade('layer')` before it changes the layer; "All"
    only when something was hidden.
    **Measured** with `node dev/perf-audit.cjs --only compare --ab-old <old
    renderer.js>` (Chrome, 164Hz, 1440x900, the eased Fit from 200% on a corner as
    the bar; a "-cut" arm is the same change with the growth off; one warm event
    discarded). Demo garden (323 plants, 45 grow): worst frame a switch 6-12ms
    with growth, 6-7ms without, against the Fit's 18-24ms. Estate test garden
    (4,707 plants, 4,615 grow at the fitted view): median 24.3ms and p95 30.4ms in
    both arms, worst 67ms against 67-79, under the Fit's 30 / 73 / 103-133ms;
    those frames are the re-bake of every plant, which the cut arm pays too. Held
    mid-growth with every sprite baked (5,231 records on screen), a frame's script
    is 13.5ms against 12.8 still; with save/scale/restore round each blit it was
    17.8 against 13.0. `lensSwitch` is 1.7ms in the click and `lensBegin` 2.0ms on
    the first frame. A layer toggle's frames are the same with and without the
    fade (re-showing the perennials is an 85-127ms frame on the demo garden in both
    arms, a cost of the toggle itself, not looked into). With NOTHING running, an
    in-page A/B of render() against the previous build's `drawSceneEnt`,
    `drawPlantMaybeCached`, `blitPlantSprite` and `editFxFrame`, both compiled
    fresh from source and interleaved: 0.8 vs 0.8ms on the demo garden, 12.0 vs
    11.9ms (min; 12.1 vs 12.1 median) on the estate. (Against the LIVE functions
    the estate read 14.4 vs 13.7: those carry every scenario before them in the
    JIT; compile both arms the same way.)

11j. **Signs of life by day** (0.9.183; `POLLEN`, `pollinatorField`,
    `pollinatorAt`, `drawPollinators`, `PET_FLICK`/`petFlickPose`,
    renderer.js; `drawPollinatorBee`/`drawPollinatorButterfly`, `drawPet`'s
    `pose`, draw.js). By night the garden had its fireflies (§11g); by day only
    the wind. Two small additions, held to the fireflies' bar: no frames of their
    own.
    *Pollinators.* On a spring or summer DAY, bees (honey and bumble) and
    butterflies (monarch, cabbage white, sulphur, swallowtail, spring azure; the
    spring list has no monarch or swallowtail) work the flowers: at most
    `POLLEN.MAX` (12) over the whole garden, about one per `PER_PLANTS` (6) plants
    in flower, and only over a plant that is in flower NOW (`bloomLevel` past
    `BLOOM_MIN` 0.35, a bloom colour this season, the record's `hasBloom`) and
    carries the `pollinator` role, never a tree. A bee hovers at a flower, dips
    onto it and zigzags to the next of three or four close by (`BEE_REACH` 3.6
    tiles); a butterfly sits opening and closing its wings, then flaps a looping
    way to another a little further off (`FLY_REACH` 6.5). A visitor's place is a
    pure function of the clock (`pollinatorAt`: dwell, then a quadratic arc with
    a zigzag, round its flowers), so a dropped frame or a long gap cannot lose
    one. They are drawn in render after the entity pass and before the season's
    light, so the wash tints them with the garden; over the planting rather than
    depth-sorted, as the fireflies are. **Chosen by a hash of each plant's own
    seed, not a random draw down a list**: the homes are the first N candidates
    in that order and each one's flowers are its nearest, so a rebuilt scene of
    the same plants (another day, an edit elsewhere, `sceneApplyEdits`'s new
    scene object) hands back the same visitors in the same places, and only a
    visitor whose flowers changed is new (it fades in over `BORN_MS`). The field
    is rebuilt only when the scene object or the day changes, and not while they
    are fading out of a gesture, when a drag can rebuild the scene every frame.
    **They keep out of a planner's way**: they fade out over `FADE_OUT_MS` (220)
    while a gesture, a placement pulse (`game.fx`), an edit effect (§11h),
    fast-forward, a Skip or an opening is under way (`pollinatorsBusy`) and back
    in over `FADE_IN_MS` after; a butterfly comes in from `ZOOM_LO` to `ZOOM_HI`
    (0.36-0.5) and a bee, a third its size, from `BEE_LO` to `BEE_HI` (0.55-0.75),
    so at the demo garden's fitted 46% only a few faint butterflies show and the
    bees are gone. Never at night, in a photo, with less motion, or off the live
    canvas (the portrait and the plan sheet do not call render). **Not in
    `hasTransientGardenWork`** (a test holds that): they draw in the 30fps idle
    frames the wind already costs, and a fade asks for none either.
    Measured in headless Chrome (1440x900, zoom 100%, render A/B with
    `drawPollinators` stubbed out, two runs each): demo garden 0.1ms a frame for
    the visitors, render median 0.9 against 0.8ms, the idle cadence 27.3-27.7fps
    either way; woodland (1,266 plants) and estate (4,707) the same 0.1ms. The
    field builds in 0.3ms on the demo, 0.5ms on the woodland and 1.7ms (3.4 at
    worst) on the estate, once per scene or day.
    *A pet's flick.* A pet is a still pose and has to be (§12a). Every 15-30s
    (`PET_FLICK`, a rhythm per pet from its tile's seed, `petFlickRhythm`, so
    two pets do not flick together) each pet ON SCREEN swishes its tail (a cat
    once, 460ms; a dog wags three times, 620ms) or twitches its right ear
    (300ms), which of the two decided per flick. **The rest pose stays the cached
    sprite** (`SSPRITE`, key `T|`); the flick is drawn LIVE in `drawSceneEnt`'s
    PET case by `drawPet(...,pose)`, never through `drawStructEnt`, which is what
    "a structure that ever starts animating must leave drawStructEnt" asks. With
    no pose `drawPet` is call for call the rest pose (a test). Full-rate frames
    only while one plays: the idle cadence notices the start within a frame,
    `PET_FLICK.until` is how long, and `petFlickBusy` is in
    `hasTransientGardenWork`. Only a pet the entity pass draws, so only one on
    screen; none with less motion, in a photo, or off the live canvas. Measured:
    frames went to full rate across a 460ms flick and back to 28fps after.
    Checked in Firefox (`ff-accel-check.cjs`'s `visitors` phase: accelerated for
    all 5,797 frames on the demo garden, the same as the base build, and all
    4,631 on the woodland test garden) and WebKit
    (`webkit-check.cjs`'s "visitors by day": 12 visitors, a pet flick, nothing
    thrown).

12. **Actions** — `actHere` (lay/lift terrain, plant or lift on the tile
    `game.actX`/`actY` names — the last one a tap or the E key addressed),
    **`inspectPlantAt(x,y)`** (the Hand tool's tap-to-inspect). The plant card
    used to hang off `actHere` alone, which returns early unless
    `PLANTS[game.tool]` resolves — i.e. only while a plant brush is armed. But
    `enterGarden` arms `'hand'`, so in the state every garden OPENS in, tapping
    a clump merely panned and there was no way to ask what a plant is; that
    also put the card's Replace… action, its Struggling warning and its
    establishment readout behind arming an unrelated species. Inspecting and
    planting were literally the same gesture, distinguished only by whether the
    tile was occupied. So a Hand press is now ambiguous until it ends:
    `pointerdown` records the tile on `panDrag` (`tap`/`tx`/`ty`), and
    `pointerup` calls `inspectPlantAt` if the pointer travelled under
    `TAP_SLOP_PX` (6). Middle-mouse and Space-drag opt out — they are
    unambiguously panning — and a pinch cannot reach it because the second
    pointer runs `cancelCanvasGesture`, which nulls `panDrag`. Lookup order:
    what is ON the tile — the plant, then a bulb — and only then a shrub whose
    mature spread overhangs it (so tapping the visible edge of a big shrub still
    finds it). The shrub has to come last since 0.9.61, when bulbs and
    perennials began standing inside a shrub's spread; a plant on a hidden
    layer is skipped, since a card for something you cannot see comes from
    nowhere.
    `placeHouse`/`applyHouseSize`/`paintHouse` (the
    House tool: hover draws an RTS-style ghost — tinted footprint, red where it
    would overlap another house, translucent house via `drawHouse` override —
    and click/tap places; placing or resizing onto planted tiles
    `displacePlants()` them with a count in the toast; drifts also skip
    the door tile; chips resize/repaint), the left **canvas toolbar**
    (`buildCanvasTools`, the paint/edit tools only: Hand / Plant / Erase /
    **Pick**, a divider, then **Undo** / **Redo** as one-shot actions — each
    greyed via `disabled:!undoStack.length` when its stack is empty;
    `updateUndoBtn` just calls `refreshCanvasTools`.
    **The rail is BUILT ONCE and kept in step** (`railDom`, `syncCanvasTool`,
    0.9.36). `buildCanvasTools`' `add()` creates a button the first time and
    updates it in place after that — state classes, title, pressed state,
    handler — so the source keeps the `add('Label','kind')` / `sep()` shape the
    guidebook test reads. It used to rebuild the rail on every refresh, and a
    refresh follows every tool change, undo, redo, Day/Night press and the end of
    every planting gesture (`pushUndo` -> `updateUndoBtn`): eight new 126x96 icon
    canvases (~390KB of backing store) and a dozen 3x icon repaints a time. The
    rail is rebuilt only when the theme changes (its icons are painted in the
    theme's inks via `uiInk`) or it has been emptied (`railIntact`). The Plant
    swatch is redrawn only when the PLANT on it changes (a `drawPlant`); any other
    swatch is a few shapes or a cached bitmap and is just redrawn, rather than
    keeping a key that would have to name every draft it reads. The top-bar
    icons paint once per theme (`paintIconCanvasOnce`), and `syncTopTools`
    alone renders the view and layer menus (`buildCanvasTools` rendered them a
    second time). Measured on the demo garden: the end of a planting tap
    0.8 -> 0.1ms with 0 new canvases, undo 1.2 -> 0.5ms, a layer row 3.6 -> 1.8ms.
    **True north** is `game.siteNorthDeg`, an arbitrary
    clockwise bearing from plot-up that is independent of `game.rot`.
    `updateCompass` ray-intersects its rotated N/E/S/W vectors with the plot
    boundary, then projects those geographic edge markers through the current
    camera rotation. **Its chrome signature is built on every frame, before its
    own early-out can fire**, because that signature is part of the key the
    early-out compares — measured at 3.05µs of the 3.55µs a fully-cached
    `updateCompass` cost, i.e. the whole call was the string. Two things made it
    that: twelve `getElementById` lookups for elements that never move, and a
    `map`/`join` building thirteen intermediate strings. The elements are cached
    now (re-resolved only when one is missing or detached, which is the case for
    the ones built on demand) and the key is concatenated in place: 1.6µs. The
    remaining `className` reads are the semantic part and stay.
    Small, but it is per-frame DOM traversal for a question the model already
    knows the answer to, and it is the pattern most likely to be copied into the
    next per-frame helper. The same bearing rotates the cached derived sun path and
    exported plan arrow; Rotate View never changes site orientation. The
    non-painting view tools — Rotate and **Layers** — live in the top bar
    beside the season dial (`syncTopTools` keeps their icons/state in sync).
    **Select is NOT among them: it lives on the canvas rail**, because it is
    the only control in that group that sets `game.tool`, and arming it disarms
    Plant/Erase/Pick. Beside Rotate (a one-shot action) and Layers (a menu) the
    one genuinely modal control was the odd one out, and arming it silently
    un-highlighted the rail on the other side of the screen. Fill moved into
    the Select tray. `game.tool` uses `'hand'` for safe panning and keeps `'shovel'` for
    Erase back-compat; the mobile rail shrinks the icons/rows so all clear the
    bottom tray). The device-local **Left-handed layout** preference in the
    Garden Menu mirrors only this rail to the right, moves dependent transient
    chrome away from it, and makes `usableCanvasRect()` reserve the actual rail
    side without changing the top bar, bottom palette, camera, or garden save.
    The rail's Erase **drag-sweep**
    (pointerdown starts a sweep; tap or drag both run `eraseBrush(cx,cy)`,
    a centered **disc brush** of `game.brushSize` tiles (the shared
    paint/erase size — `brushOffsets`, see the disc-brush note below) that clears
    the layers `game.eraseMode` selects: `all` wipes plant+bulb+landscape on
    each tile in one pass, or `plant`/`bulb`/`terrain` (Landscape) only; one
    toast at pointerup via `endSweep`), tap and keyboard input.
    The top-bar **Layers** button opens a flyout (`buildLayerPopover` builds
    it, `renderLayerMenu` pins it as a `position:fixed` dropdown under the
    button — measured from its rect like the garden/time menus — and rebuilds
    it in place on `refreshCanvasTools`; `toggleLayerMenu` flips
    `game.toolMenu`) over
    `game.layerVis` and `game.layerFocus` — a *Visible* section (All,
    Perennials, Bulbs, Woody Plants, Landscape/Hardscape), an *Edit* section
    (which layer is currently editable, or All), and an *Overlays* section
    (Shade Overlay, stored as the `shade` flag). Each whole visible row
    toggles its layer; the row mutes (`.off`) when hidden and stays put so it
    can be turned back on.
    **The flyout re-renders IN PLACE** (0.9.28): `renderLayerMenu` keeps the
    `#layerPop` element and swaps its rows (`replaceChildren`), carrying the
    scroll offset over and returning focus to the row it was on, found by
    `data-layer-row` rather than index. It used to remove the popover and append
    a new one, and every row click goes through it, so toggling an overlay near
    the bottom threw the reader back to the top (a new element has scrollTop 0),
    dropped keyboard focus on the body and replayed `popoverEnter` as a flicker.
    `placeLayerMenu` gives it the whole height below its button; the CSS cap
    (`min(54vh,330px)`) was a phone number applied everywhere, so at 1440x900 a
    thirteen-row menu scrolled in a 330px box, and the scrollbar then pushed
    "Landscape/Hardscape" into a sideways scroll too (214px wide now, labels
    ellipsize rather than overflow). Visibility rows do not toast — the row
    changes under the pointer and the garden beside it. **"All" answers for its
    own section**: every LAYER drawn (`layerDefsAllShown`). It used to also
    require every overlay off and switched them off when pressed, so turning on
    the shade map un-checked "All" with every layer still showing, and pressing
    it to get a layer back took the overlay away. Overlays have their own rows.
    **On a phone it hangs off the View tools button, and `visibleEl` asks the
    ANCESTORS** (0.9.226). The phone tier hides the full Layers button by hiding
    its group (`.top-tools-full{display:none}`), and `visibleEl` asked only the
    button's own display, so it said visible: the menu was pinned under a 0x0
    box at the screen's top-left corner, its first rows under the iPhone status
    bar, and Escape focused a button nobody could see. It asks
    `checkVisibility()` now, else walks the parents. Any "which of these two
    buttons is on screen" check has the same trap.
    `render` skips hidden layers (`layerShown`:
    landscape gates terrain+doorstep+houses+fences, bulbs gate the bulb pass,
    perennials/woody split plants via `plantLayerOf`); the shade overlay
    washes every tile by canopy reach (amber full sun → teal part → blue
    shade). `eraseBrush` only clears layers that are visible and allowed by
    edit focus (`layerEditable`/`layerShown`), so hidden and unfocused layers
    are protected. **Drawing onto a hidden layer is intercepted**: the
    pointerdown placement guard checks `toolTargetLayer(game.tool)` and, if
    that layer is hidden, calls `promptRevealLayer` — a `showConfirm` modal
    ("Show the *Bulbs* layer?") that, on confirm, reveals the layer and
    plants the held tile via `withUndo`; Cancel places nothing.
    `showConfirm(title,body,okLabel,onOk)` builds a themed `.screen` panel
    (`#confirmPop`) on the fly; the key handler treats it like the other
    overlays (Escape closes, game keys ignored).
    The **Select** tool (`game.tool==='select'`) marquee-selects a tile
    region: pointerdown outside the current selection starts a `selDrag`
    rectangle; release commits it to `game.sel` ({x0,y0,x1,y1}, inclusive).
    Pointerdown *inside* the selection starts a `selMove` drag whose intent
    (`game.selMode` 'move'|'copy') is set by the marquee action pill
    (`renderSelectionActions`, anchored to the selection) which
    shows **Move | Duplicate** — one joined toggle pair, `.selection-mode`, since it
    says what a DRAG does — then **Fill**, **Erase** and **More** (Estimate, Replace,
    Rotate, **Copy area**, **Paste area**). 0.9.29 renamed the pair's second half
    from Copy and the clipboard rows from Save area / Paste saved area: there were
    two copies and neither was named for what it does. Erase came out of More onto
    the pill. Keys (input.js): **Delete/Backspace** erases a selection, **Ctrl/Cmd+C**
    copies, **X** cuts, **V** pastes at the selection or, with none, at the tile under
    the pointer (`pasteAreaFromKeys`, arming Select). The guidebook's mock of the
    pill and its More rows is pinned to these functions by a test. On commit the marquee snapshots its contents once
    into `game.selItems` (via `selectionPayload`, plants/bulbs/terrain/fences); every
    op then works on those **owned** items — so a plant that later lands
    inside the rect is never scooped up. `commitSelectionOffset(dx,dy,copy)`
    moves/copies (read-all → clear-source → write-dest, so overlaps are
    safe) and updates the items' coords; `rotateSelection` spins them 90° CW
    about the rect center, `eraseSelection` deletes them — each wrapped in
    `withUndo` for a single undo step. Moves/rotations
    are refused if any destination fails `selValidDest` (off-plot or into the
    house/door). **One table, `SEL_LAYERS`, lists everything a selection
    carries** (payload, validation sets, write, erase) — pergolas and climbing
    frames were missing from five hand-kept copies of it (F04); a frame carries
    the climbers on its footprint. Validation runs on the POST-MOVE world: every
    tile of every multi-tile piece (`SEL_FOOTPRINTS`, F06) and the ordinary
    planting rules for a moved plant (`selectionPlantDestValid`, F07 — a potted
    plant may land on paving with its pot, a vine must land on a support; shade
    and spacing advice are not re-asked). **A moving piece is judged against what
    is STAYING** (`selectionStayingSolidAt` and its siblings): a move, a copy and a
    turn are rigid, so two pieces of one selection can only meet at the destination
    if they already overlap where they stand, which an older garden can (the placers
    used to disagree, F08, and water could be painted under a pot or a seat, F09).
    Counting that as a collision left such a group immovable wherever it was
    dragged, and the demo garden has no overlaps, so only a test written for it can
    see it. Rotation turns each piece's `face`
    and lands it on the turned image of its far corner, in an item of its own
    (`rotatedSelectionItems`, F05); four turns restore the original exactly.
    `drawSelectionOverlay` (called near the end of `render`)
    draws the marquee, the resting selection (blue fill + outline), and the
    move/copy ghost (destination diamonds tinted green/red for valid/invalid
    plus translucent plant ghosts, blitted from the sprite cache). Escape cancels an
    in-progress move or resize, then the selection; switching tools drops it.
    **A committed selection resizes in place** (`SEL_HANDLES`, `selHandlePoints`,
    `selHandleAt`, `selResizeRect`, commands.js; `drawSelHandles`, renderer.js):
    eight handles on the outline (corners round, edge midpoints square) drag that
    side to the tile under the pointer, flipping past the opposite side, clamped
    to the plot's rectangle. It changes which tiles are selected, never the
    contents; release re-owns them through `selectionPayload`, and no undo step
    is made because no garden data moved. Handles are hit-tested in SCREEN space
    (44px target on a coarse pointer, 24px on a mouse) before input.js's off-plot
    return, so a corner on the plot's edge is still reachable.
    **A handle must not take the press that means move** (`selHandleGrab`,
    `selActiveHandles`, 0.9.71). A tile is ~32x16px at the opening zoom, so a
    handle's whole reach covered a small selection: measured against real
    pointerdowns, a press anywhere on a 1x1 or 2x1 selection took a handle, on a
    phone up to 4x1, and a selected pot could not be dragged at all. Outside the
    marquee a handle has its full reach; inside, it reaches nothing while two
    reaches would meet across the selection and 14% of the shorter side after that,
    and an edge midpoint drops out on an edge under 48 screen px. A press is now a
    move on at least ~75% of any selection at any zoom, and on all of a small one
    at the opening zoom. Handles ride on their tile's elevation like the tiles do,
    or they float below a terrace. `selHandleGrab` is where to look if the feel of
    this needs changing; a test bounds it across six zooms and both pointers.
    **The action pill is placed by its real size** (`selectionPillSpot`,
    `positionSelectionActions`, tray.js; `usableCanvasRect().clear`, view.js; 0.9.72).
    It was anchored on one edge midpoint with `translate(-50%,-100%)` and clamped by
    `safe.top+26` and `±78`, numbers for a pill 156 wide and 26 tall, against a real
    one of 291x75. It reached `top:-88` on a phone with Move and Duplicate off the
    screen and Menu's centre under it. On a seeded sweep of 1,440 selection x camera x
    zoom x rotation x sheet states per viewport, it was over the bar in 310-719 of them
    and took Menu in up to 201 (on the dock the stage clips it instead, so the top
    of the pill was simply gone). After: 0 of each, and the share of the on-screen
    marquee it covers fell from 9-16% to 0-5%. Four things had to change together.
    **Its width depended on where it was put**: an absolute box shrink-fits to the room
    between its `left` and the edge, so it was 415px wide on the left of an iPad and
    137px and five rows tall near the right of a phone, and every clamp was aiming at
    a size that moved. It is `width:max-content` now, placed by its top-left corner,
    with the buttons in a row of their own so that natural width is theirs (the summary
    as a sibling flex item made it the two laid end to end). **`usableCanvasRect`'s
    fallbacks are for framing**: with a full sheet up there is no room, so it hands back
    `top:8`, which is the bar. `.clear` is the same rect before those fallbacks, and it
    also keeps off a collapsed sheet's handle, which framing ignores on purpose. A
    control should read `.clear`; it may have no height at all. **The signature never
    saw the chrome**, so the pill sat where it was when the sheet moved, right up to the
    next pan; `usableRectRev` rides it now, moved by `invalidateUsableRect`. **The rule**:
    above the marquee, flipped below when that leaves the clear rect, and where neither
    fits, whichever end hides less. Its top edge never leaves the clear rect, because a
    pill too tall for the room costs a sliver of sheet handle where the alternative
    costs Menu. A full sheet stands it down (`visibility`, so its size still reads): the
    selection is underneath anyway. A selection's box is read off `selHandlePoints`, so
    it rides terraces and turns with the view; the old anchor was the far edge at half
    the rotations. Its size is read only when the chrome or the summary text moved, never
    for a camera move, and those frames do no layout reads (~1us to ~2us a call). On a
    canvas with no row to spare (`max-width:359px` or `max-height:420px`) the summary
    joins the buttons' last row, 123px to 104px on a 320x568 phone. That phone remains
    the tight case, with 179px between the bar and a half sheet, and collapsing the sheet
    is the way out. The More menu follows the same rule, opening downward when above
    would meet the bar. Note the fix can cover MORE of a selection than the old pill did
    in the cramped cases: the old one covered less there by being over the bar instead.
    **A dragged selection ghosts through the SPRITE CACHE, on the SOURCE tile's
    seed** (Sep 2026). Drawn procedurally this was the most expensive thing in
    the app: every selected plant re-ran its whole recipe every frame, so a
    241-plant marquee cost **30ms a frame in Chrome and 63ms in Firefox — 12.9
    and 5.6fps** on the demo garden, against 165 for the same garden sitting
    still. It also had a free cache sitting next to it, because a move is not
    committed while it is being dragged: the source clumps are still in the
    scene, so their sprites are already baked at this growth bucket, this season
    and this zoom. Keying the ghost on the DESTINATION tile seed is what made
    that unreachable — a new seed is a new sprite and a drag is a new
    destination every frame, so a cached ghost would have baked a fresh set per
    frame and thrashed the budget rather than saving anything. Keyed on the
    source it is a pure hit, and it carries the source tile's
    `plantRenderDetail` as well as its seed: detail is out of the sprite SLOT
    but in its KEY, so a ghost that disagreed with the scene about a hedge's
    neighbours would share the clump's slot, miss on the key, and the two draws
    would retire each other's sprite every frame — a bake apiece per frame for
    exactly the plants a cache helps most. What it costs is that a clump's
    seeded variation no longer changes under the pointer as it crosses tiles;
    the committed plant still takes its destination's seed on drop, as before.
    **Growth is part of that agreement** (`scene.stunted`, `STUNT_GROWTH`, 0.9.74):
    a full-sun plant under a canopy is stunted in the scene, and its ghost was not,
    so the two sat in different growth buckets of one slot. 18 such plants in a
    whole-plot marquee were ~1,700 bakes over 90 frames in Chrome and now none, 22
    -> 30fps. An underground bulb draws no ghost, as it draws nothing in the scene.
    A ghost of a struggling plant is therefore small, even over open ground.
    **And the verdicts are resolved per POSITION, not per frame**
    (`selectionMoveValidity`, renderer.js). Everything the overlay asks is a
    pure function of (the items, the offset, copy-or-move, the world), and a
    drag changes the offset perhaps 60 times a second while the screen redraws
    at whatever the display runs at — so it was rebuilding twelve Sets and
    twelve Maps over every selected tile and re-running the whole placement
    rulebook per item on frames where nothing about the answer had moved.
    `game.rev` is in the key because it bumps on any model mutation, which is
    the only other thing that can change a verdict.
    Under that sat an **O(items²)**: `selectionShrubAt` walks the destination
    plants asking "does any shrub claim this tile", and it was resolving
    `plantDef`+`isShrubDef` for every plant in the selection, for every plant in
    the selection — ~58,000 lookups a frame on a 346-item marquee. The context
    lists its shrubs once (`selectionDestShrubs`), so the inner loop is over the
    two shrubs rather than the whole planting, and a selection with none in it
    stops looping. Together: `over` 30.2 → 5.8ms a frame, and the drag
    **12.1 → 26.4fps desktop, 19.7 → 37.4 phone, 7.6 → 12.4 Firefox**. What is
    left is the 346 translucent destination diamonds and the blur under the
    action pill, not the planting.
    All placement funnels
    through `applyToolAt(x,y)` — now a thin dispatcher: it applies the universal
    guards (off-plot, house/door) then calls the armed tool's `apply` hook from
    the `TOOLS` table (`placePlantAt` for species, `placeTerrainAt` for
    path/bed/water, `placeFenceAt`/`placeLightAt`/`placeFirepitAt`/
    `applyElevationTool` for the rest; house has no hook — it places via
    `placeHouse` from pointerdown). The hooks are silent and handle the rules —
    bulbs tuck under perennials, a tree's canopy and a shrub's spread, refusing
    only a woody plant's own tile (and a newly planted tree/shrub clears a bulb
    on that one tile), plants check `shadeAt`; a shrub claims its own tile and
    nothing more (see **Shrub spread is advice** below). Its mature spread is a
    visual affordance: a faint base under each shrub, a stronger outline when
    hovered or when its plant card is open, and a brief amber pulse naming the
    shrub when a placement will be crowded by it. Paths refuse planted tiles, beds store
    a material `c` (`soil`/`gravel`/`rock`/`leaf`/`mulch`) and can be repainted
    like path colors, and fences refuse planted/water/house tiles).
    **Shrub spread is advice (0.9.61).** A shrub used to hard-reserve its whole
    mature spread: perennials, bulbs, paths, water, fences, lights, pots, seats,
    fire pits, boulders, supports and building footprints were all refused
    anywhere inside it. Gardeners could not see why, and measurement agreed with
    them: the disc came out of the tile lattice lumpy (a 3-5 ft shrub — 90 of the
    197 choices — blocked the four tiles touching its sides and allowed the
    diagonals between them, while a 2.5 ft one blocked nothing), it always
    blocked the MATURE size however young the shrub, and the ring drawn for it is
    three quarters of the blocked radius. Planting a shrub also silently deleted
    every bulb in its spread, which is backwards: spring bulbs under a deciduous
    shrub are a textbook pairing. Now a shrub holds exactly what a tree trunk
    holds — its own tile (`canPlaceShrubAt`, world.js; `woodyTrunk` in
    `PLANT_PLACEMENT_POLICY`) — and the spread is `shrubSpacing`, a SOFT rule.
    **`shrubCrowding(x,y,ref,ignoreKey)`** (world.js) is the one question:
    two plants closer than the average of their on-centre `space`, at least one
    a shrub — the rule `nearestTreeCrowder` already uses for trees, and since a
    shrub's `space` is a median 0.83 of its spread it means "their mature
    spreads overlap", not "somewhere in the disc". Out of it: trees (their
    relationship to what is under them is shade), bulbs, climbers, anything in a
    pot, and plants of one clipped hedge (`shrubHedgeCompatible`). A tap places
    and says so in an amber toast naming the shrub and the distance in real
    units (`shrubCrowdingText`), and pulses that shrub's footprint
    (`pulseCrowding`); a drag, drift or fill says it once for the whole gesture
    (`gestureCrowdingNote`). **A drag or fill of SHRUBS spaces itself**
    (`withShrubAutoSpacing` around `stampToolDrag` and `doFloodFill`): without
    the reservation a line drawn with a viburnum armed would plant one on every
    18in tile, so placePlantAt skips a tile that would crowd another shrub while
    that flag is set — the old footprint's useful side effect, kept on purpose.
    A tap is never second-guessed. Three things followed from opening the spread:
    **Erase** takes a shrub only by its own tile, because a stroke clearing a
    drift beside one (a matrix drift is bare every other tile) would otherwise
    take the shrub too — a TAP that erased nothing else still lifts the shrub
    whose spread it hit (`eraseShrubBySpread`, from `endSweep` via `sweepTap`,
    and from `actHere`). **Inspect and Pick** answer what is on the tile before
    the shrub whose spread covers it. **A house** displaces only the plants
    inside it; a shrub beside it is a foundation planting. Selection moves and
    replacement validate a shrub's stem tile like a trunk's
    (`selectionWoodyStemDestValid`), which deleted the O(items²) spread lookup
    the selection overlay used to need.
    **Disc-brush engine (Wave 2)**: one shared `game.brushSize` (diameter in
    `BRUSH_SIZES` = 1/2/3/5/7) drives paint and erase alike. `brushOffsets(size)`
    (world.js) returns the tile offsets of a *rounded disc* centered on the
    cursor — size 3 is the full 3×3, size 5 a rounded 5×5 (21 of 25, corners
    cut), so a fat dragged stroke reads as a curved ribbon (the base of Wave 3
    curves) and erase clips its corners instead of a hard square. The tap/drag
    paint paths funnel through `stampBrushAt(x,y,opts)` (commands.js), which
    stamps the disc for the `sizable` tools (path/bed/water + raise/lower/level,
    flagged in the `TOOLS` table) and falls through to a single `applyToolAt`
    for everything else — **plants are deliberately not sizable** (a solid disc
    would break spacing; that's the Wave 3 Matrix brush's job). Fill and
    `stampDrift` still call `applyToolAt` directly (they already cover an area).
    Size dots live in the brush bar (`renderBrushBar`, sizable tools only) and,
    reusing the same `setBrushSize`, in the Erase tray. A **cursor footprint
    ghost** (`drawBrushGhost`, renderer.js) tints the disc under `game.hoverTile`
    before commit — cream for paint, red for erase — reusing the same
    `brushOffsets` so the preview can't disagree with the stamp (desktop hover;
    touch paints on contact). `pointermove` updates `game.hoverTile` up front,
    before the sweep/toolDrag early-returns, so the footprint tracks the cursor
    mid-drag instead of freezing where the gesture began. **Drag-to-plant**: pointerdown with a
    plant/bulb/path/bed/water/fence armed defers; crossing a tile line turns the
    gesture into a paint-drag that applies the tool to every tile crossed
    (one toast at pointerup via `finishToolDrag`), while a plain
    tap resolves at pointerup to acting on the tapped tile (`tapAction`). With
    the Drift toggle on, single planting calls `stampDrift()` — a loose
    shuffled cluster sized by spacing (`driftCount`: ≤6" → 9, ≤12" → 7,
    ≤18" → 5, ≤30" → 3); woody plants always plant singly.
    **Matrix scatter (Wave 3)**: a third plant-pattern mode (`game.matrix`,
    exclusive with Drift, the `Matrix` chip beside Draw/Drift in the brush bar).
    When on, `placePlantAt` runs the tile through `matrixSpacingBlocks(x,y,def)` —
    it refuses if a *same-species* plant sits within the species' real spacing
    (`round(space/TILE_IN)` tiles, Euclidean), so a dragged/filled region
    self-thins to a natural stand (~a checkerboard at 18" spacing) and *flows
    around whatever is already there*. Occupancy still blocks any species, so the
    workflow is: scatter the feature forbs first, then flow the grass matrix into
    the gaps — authentic two-layer interplanting. Woody/bulb/water types opt out
    (they place normally even with Matrix armed). The **Fill** tool
    (`game.fillMode`, a mode layered over the armed brush — the bottom
    catalog still picks what you fill WITH) bucket-fills: a tap runs
    `doFloodFill`, which BFS-floods the 4-connected region sharing the
    tapped tile's ground material (`groundMat`: grass/path/bed/water) and
    applies the armed brush to every tile via `applyToolAt`, wrapped in one
    `withUndo`. The Fill toggle sets the `fillMode` flag; `fillActive()`
    gates it (`fillMode && toolMeta(tool).paints` — `paints` is true for the
    continuous fills (plants + path/bed/water/elevation) and false for the
    discrete hardscape/structure tools house/fence/light/firepit/boulder); the Plant rail
    button clears the flag. **Pick** and a **tap of Erase** on an otherwise
    empty tile in a shrub's spread act on that shrub, so its visible edge still
    reaches it; anything on the tile answers first, and an erase DRAG never
    reaches a shrub through its spread (0.9.61). The **Pick** tool (`game.tool==='pick'`,
    eyedropper) samples the tapped tile via `pickAt` — plant > bulb > fence >
    terrain priority — arms that species/material/structure as the brush
    (copying path colour, bed material, water style, or fence material/height/gate mode and
    switching `trayCat`), then drops into plain Plant/Hardscape mode so the
    next tap paints with it. **Erase is just another brush**: arming it
    (`armEraseTool`) shows its options in the `#brushBar` itself, right where
    the path/bed options sit — a **layer** seg (All/Plants/Bulbs/Land →
    `eraseMode`; Land includes terrain, houses, and fences) and the **size**
    seg (the shared `game.brushSize` disc, 1/2/3/5/7 → `setBrushSize`), which is
    literally the same `seg()` builder and icons as the paint size dots, so the
    two can't drift. `renderBrushBar` branches on `game.tool==='shovel'` (a red
    "Erase" `brush-lab`, no Draw/Grid/Fill segs); the bar's `paints` gate lets
    shovel through. There is no erase rail popover (the old `renderErasePopover`
    /`renderEraseTray` were removed) — so on a collapsed phone sheet the erase
    width/layer stay visible because the brush bar persists. The WASD/arrow
    movement keys went with the avatar; the keyboard now carries E (act on the
    last-addressed tile), R (rotate), L (show/hide the library, `toggleLibrary`),
    Space-hold (pan), +/- (zoom), undo/redo, and the scheme keys.
12a. **Garden pets** — the cat and dog, back as ornament after the avatar was
    retired. `game.pets` is an ordinary keyed layer (`"x,y"` ->
    `{species,coat,mark,paws,t}`) registered in `GAME_LAYERS`, so undo, save/load
    and schemes-adjacent plumbing come for free; `LAYER_CACHES` classifies it
    `{scene:1}` — one sprite in the depth pass, no ground bake, no shade map.
    `PET_SPECIES`/`PET_COATS`/`PET_MARKS`/`PET_PAWS` + `normalizePetDraft`
    (core.js) are the data; `game.petDraft` is what the **Furnishings** tab's Pet page arms.
    That tray is **contextual like the Ground tab**: Cat/Dog are always up and
    the coat, marking and sock rows only unfold once a pet is armed, the same
    shape as picking Bed and getting bed materials. Every chip previews the real
    `drawPet`, so you choose by looking rather than by reading a label.
    In `PET_COATS`, **`d` (the shadow tone) is what gives a coat its
    structure** — it draws the tail, legs, dog ears and eye patch — so a pale
    coat needs a far deeper `d` than its body colour suggests. Birch shipped
    with `d:'#c9c2b0'` and read as a featureless blob on grass; it is
    `#a1957f` now. Two other legibility fixes ride with it: the body and head
    are **stroked in `d`**, which gives every coat a crisp edge instead of only
    rescuing the pale ones, and the eyes carry a **catchlight** — without it a
    dark eye sitting on an eye patch (or on the Ink coat) disappeared and the
    patch read as a monocle. `PET_PAWS` is socks, `c:null` meaning "same as the
    coat's shadow"; a sock is the whole visible leg below the body rather than
    a band, because there are barely two units of leg down there and a band
    inside that reads as noise. `drawPet` (draw.js)
    is the recovered `drawCritter` with its animation **folded to the t=0
    resting pose**: a breathing pet would have to join `hasTransientGardenWork`,
    which keeps the whole garden repainting forever for a 0.7px bob. The one
    exception is an occasional flick of the tail or an ear, a few hundred ms every
    15-30s, drawn live beside the cached rest sprite (§11j).
    **A pet is the one placeable thing that claims nothing.** `canPlacePet`
    refuses only water, hardscape, the house/door and off-lot ground — it does
    NOT reserve its tile, so a cat may sit in the middle of a drift or under a
    shrub, and adding one can never change what the design will take. The
    asymmetry is deliberate: planting over a pet is fine, flooding it is not
    (`placeTerrainAt` refuses water on a pet tile, and a house clears one the
    way it clears terrain). It sorts at `viewDepth+0.42`, in front of everything
    else on its tile. Pets erase as **Landscape**, move/rotate/copy in
    selections, and eyedrop with Pick — though Pick prefers a plant sharing the
    tile, since the planting is the work and the pet is the ornament.
    **Tap-only** (`brush:false`), alone among the placers: a drag laid 24
    identical cats across the plot, which nobody wants and which is also the
    only route to a measurable cost. Measured on a 562-plant stress garden,
    **registering the layer is free** — `snapshotState` (the per-pointerdown
    clone, the hot path) 115.0µs without it vs 115.5µs with it and zero pets,
    `buildScene` unchanged at 400µs, and 73 chars of save against a 2.4M budget.
    What was NOT free was drawing them: a pet redrew procedurally every frame
    at ~37µs (measured as a frame delta; 18µs for the draw calls alone, the
    rest being its scene record, cull and `screenOf`), so 200 would have cost
    7.4ms. A pet has since joined the structure cache (`SSPRITE`, key `T|`), so
    at rest it is a blit like a fence; only a flick (§11j) draws procedurally.
    **Deliberately absent from the client-facing documents**: no line in
    `exportRows`, no symbol in `openPlan`/`buildPlanMap`, no dot in
    `drawWorldThumb`. That exclusion is a product rule, not an oversight — a
    test asserts it. Automatic garden portraits include placed pets as part
    of the garden's actual appearance; they are not planning documents.
12b. **Containers** (`game.pots`, `POT_STYLES`/`POT_SIZES`, `drawPotArt`) —
    **a pot is the one thing that makes PAVING plantable.** Every planting route
    refuses `path` terrain (five call sites, and correctly — you cannot dig a
    gravel drive), so before containers a courtyard, patio or roof terrace was a
    garden the app could draw and could not plant. That is why they exist; the
    ornament is a bonus.
    **The vessel is a keyed layer and its planting stays an ORDINARY plant in
    `game.plants` on the same tile.** That is the load-bearing decision: the
    planting list, the bloom calendar, the plan sheet, discovery counts and the
    coach beats all iterate the plant layers and keep working untouched, where a
    pot that owned its own plant would need a second iteration path in every one
    of them and would become a second source of truth for "what is planted".
    `potAt(x,y)` is the predicate that changes the RULES, and because the
    vessel's presence IS the flag there is no field to fall out of sync.
    **It goes through `potIndex()`, a tile->vessel Map, and must stay O(1).**
    It sits under `plantScreenOf`, which every drawn plant and bulb calls once
    per FRAME to ask whether it is standing on a rim, so scanning the layer made
    it O(plants x pots) with a string split and two array allocations per pot
    per plant: measured 2.99µs a call against `screenOf`'s 0.097, i.e. 2.2ms a
    frame at 14 pots and **14.4ms at 60** — which is the courtyard this feature
    exists for. Same shape as `shrubIndex()`, keyed on `potsRev` + map identity,
    with a NUMERIC `y*GW+x` key so a miss allocates nothing (the misses
    outnumber the hits by the whole planting). The bounds test is what makes
    that flattened key safe — without it a negative x aliases onto the previous
    row — and the lookup floors rather than rounds, because the old scan tested
    `x>=px && x<px+w`. A test pins the answer against the old scan, tile by
    tile. **`seatAt`, `firepitAt`, `waterFeatureAt` and `boulderAt` are on the same
    footing** (`footprintIndex`, commands.js; 0.9.71), sitting under every placement
    guard, keyed on `LAYER_REV[layer]` (a per-layer counter bumped by
    `markLayerCacheChanged`, so a planting drag does not rebuild them) plus map
    identity and plot size. **That key is why these four layers must only ever be
    written through `setTile`/`clearTile`**: a direct `game.seats[k]=...` moves no
    revision and leaves the index answering from before the write. A record with a
    non-integer origin or a footprint off the plot (only an odd imported file) drops
    the layer back to the old scan, `footprintScan`. `structureSupportAt` is still a
    scan, and the next one to convert.
    A pot exempts its plant from the in-GROUND rules — bed spacing, matrix
    thinning, shrub crowding advice, the free-planting jitter — and from
    nothing else. **Hardiness is deliberately NOT relaxed**: the library is
    filtered by `plantFits`, so a tender plant is not reachable to put in a pot
    in the first place, and surfacing one only inside containers would need a
    parallel browsing mode, which is confusion bought with a feature nobody
    asked for. `potFitWarning` is horticulture, so it warns (T9) rather than
    refusing; trees are refused outright — a tree needs open ground, and a
    dwarfed one casting a full mature canopy shade map would be worse than the
    omission. Lifting a pot takes its planting with it (`clearPotAndPlanting`),
    because leaving it would silently turn a container specimen into an
    in-ground one breaking the spacing it was exempt from.
    Seven vessels — terracotta, glazed, cast stone, timber, galvanised, urn and a
    multi-tile trough — with `form` naming the silhouette the way a plant names
    its `form`. Everything to 30 in claims ONE tile and overhangs it the way a
    shrub canopy does; only the troughs take a multi-tile footprint (a 30 in pot
    is 2x1, the troughs 2x1 and 3x1 — the `w` from `potTileSize`, not the
    diameter).
    **The plant has to be IN the pot, and for eleven months it was not.**
    `plantScreenOf` is the one choke point the plant and bulb passes share, so
    both moves live there: the plant is centred on the vessel's own ground
    centre (`groundCenterRot`, the function `drawPot` positions itself with —
    asked rather than re-derived, so the two cannot drift) and lifted by
    `potSoilLiftPx`, which is the vessel's drawn height, i.e. exactly where
    `drawPotArt` puts the soil (`cy-hh` for a round form, `isoSlab`'s top face
    for a boxy one). Two separate defects compounded: the lift was **0.86** of
    that, anchoring the plant part-way down the flank, and the vessel sorted at
    `viewDepth+0.30` — **the plant's own depth**, and a stable sort hands a tie
    to whichever pass pushed last, which is the pot's — so the pot painted over
    its planting. Measured by ablation in a browser (render the pot, render
    pot+plant, diff): **22% of the plant visible in a 10 in pot, 3 PIXELS in an
    18 in one, and NOTHING AT ALL in a 24 or 30 in one.** After: 97-100% at
    every size, centred to ≤1px, at all four rotations. Note that fixing only
    the lift would have hidden the plant slightly higher up — it needed both.
    The vessel is now `footprintDrawDepth+0.24`, which also clears the bulb
    layer at +0.25, and **a potted plant or bulb takes its depth from the
    VESSEL'S footprint** (`potPlantDepth`) rather than its own tile: a plant
    recorded on the origin tile of a 3-tile trough sorted a whole tile in front
    of the far end of the thing it stands in, which is the trellis-leg bug of
    §12e in a second costume. The cull box carries `POT_LIFT_MAX` and
    `POT_CENTRE_MAX` for both moves, charged to every plant rather than only to
    potted ones — ~40px against a pad in the hundreds, and a box that depends on
    a second layer is a box that goes stale when that layer moves without this
    one. Nothing else can share a pot's tile (`canPlacePot` refuses every other
    placeable), so 0.24 is unreachable by anything but its own planting. The
    guide stage carries the identical pair (`gsPropDepth`, `gsPaintEntities`) —
    its containers demo was drawing the same wrong picture.
    **Colour is a third axis, not more styles** (`POT_FINISHES`,
    `potStyleFinishes`, `potFinishFor`, `potColors`): a style is the SHAPE, so
    seven forms times a handful of colours is far more range than seven more
    near-duplicate rows, and it is the axis `SEAT_FINISHES` and
    `WATER_FINISHES` already set. A style names the finishes that vessel is
    really MADE in, **in its own order** (§12d's rule — terracotta does not come
    in cobalt), and `potFinishFor` snaps rather than resets the way
    `fenceHeightFor` does. The style's own `body`/`rim` stay on the style as its
    **natural** finish: it is the first chip, it is what `finish:''` means, and
    it is what a garden saved before colours existed comes back as — which is
    also why there is no stone entry in the table duplicating cast stone's grey
    to three decimals, since three indistinguishable swatches in the picker
    would cost more than the tidiness bought. A test pins the seven shipped
    colours LITERALLY, because asserting the natural finish equals the style's
    own field only proves the two move together. `drawPotArt` reads `potColors`
    and never the style directly; the finish rides the record, so
    `structRecordSig` puts it in the sprite key for free, the eyedropper picks
    it up, and the planting list bills each colour as its own order line.
    Recolouring a planted pot in place keeps its planting (F13).
    **Both pots and seating draw at real size**, and the geometry has two traps
    worth not rediscovering. The tile diamond is `TILE_W` wide but a tile is
    `TILE_IN` inches on a SIDE, so that width spans the tile's DIAGONAL — sizing
    a 24 in pot as `(24/18)*TILE_W/2` drew it root-2 too wide, visibly a barrel
    (`inchesToTiles` plus the root-2 in the ellipse semi-axes is the fix). And
    A round vessel's foot is the FRONT of its base ellipse — `pi -> pi/2 -> 0`,
    which is decreasing angle, i.e. anticlockwise, since canvas +y is down.
    Sweeping the other way draws the BACK of the base, leaving the pot open
    underneath and standing a foot above its own shadow: it reads as floating
    and cut off. A test measures the lowest point of the body's PARTIAL arcs —
    partial is what makes it a real guard, because the soft shadow and the soil
    disc are full rings drawn either way, and measuring those made a base drawn
    backwards indistinguishable from a correct one.
    **Seating is built as SOLIDS in depth order** (`seatSolids`, `solPaint`,
    draw.js; Sep 2026), the fire pit's idiom (§12g) and for its reason. Every
    member — leg, rail, slat, arm, stringer, drum — is laid out in the piece's
    OWN frame in real inches (u across, v deep with +v the side you sit on, z
    up) and projected through `fpProjector`. It replaced a FIXED painting order
    of `isoBox`es, and the order was the bug: whichever part the code drew last
    won, so at the rotations nobody checked a bench's back legs drew over its
    seat and a lounger's back fell through its own deck. The chip was wrong
    separately — scaled by INCHES (34/the longer side), which is not how big a
    piece draws, so every seat chip was cropped and the lounger lost both ends;
    `drawSeatChip` now fits `seatArtExtent`, the reach of the very solids the
    painter draws, the `drawFirepitChip` pattern.
    A solid paints only its camera-facing faces (its normal against
    `solViewDir`, the one direction the projection flattens to a point), so it
    never sorts against itself, and `solOrder` topologically sorts the list over
    pairs whose OUTLINES overlap on screen (`solHull`/`solClip`). Three rules,
    each tested and mutation-checked: a face plane with the whole other solid
    beyond it decides the pair; failing that, the view ray through their overlap
    (`solNearest`) — two solids touching INSIDE each other, where the centres
    give the wrong answer; failing that, centres. Bounding BOXES are the trap in
    choosing which pairs to order at all: two solids that do not really overlap
    can each lie beyond a face of the other, and those spurious edges closed
    false cycles through the Adirondack's back that drew its rails across the
    front of the fan. What is left is a GENUINE cycle — seen from behind, six
    Adirondack members occlude each other in a ring — broken where the fewest
    pixels are wrong (worst ~70px² at 1x, rear views only; a test bounds it at
    100). No other piece has a cycle at any facing or rotation, and a test holds
    every one of their pairwise orders.
    **What makes each piece that piece is its construction, not its box.** An
    **Adirondack**: stringers that ARE the back legs, raking the seat ~17° down
    toward the back; a fan of five slats reclined ~24°, crowned in the middle
    and narrow enough at arm height to pass between the arms; wide flat arms on
    front legs with brackets under them, resting behind on a rail. A **bench**:
    end frames of a raked back post and a front leg up to the arm, slats between
    them, and a back of rails and upright slats leaning with the posts. A
    **lounger**: a long deck on side rails with its back on its own stiles,
    hinged where the deck ends and propped behind. A **picnic table**: A-frame
    legs, a cleat under the top and a longer one under both seats.
    Every member is sized in REAL INCHES — sized as a fraction of the piece, a
    big object got fat members (the old lounger's backrest measured 24 inches
    thick), the fence panels' lesson — and a seating surface is BOARDS WITH
    GAPS, because at this size the gaps are most of what reads as timber.
    **A finish is a MATERIAL** (`SEAT_FINISHES[].mat`): timber (`teak`,
    `weathered`) gets per-board tone and grain on each board's broad face, paint
    (`painted` — labelled White, keeping its id for saved gardens — and `forest`)
    one even coat, metal (`black`) thin section and a sheen on anything facing
    up (without it a black bench was one flat silhouette and vanished on the
    dark tray), and STONE BUILDS DIFFERENTLY: a slab on plinths for a bench, a
    drum for a stool, slabs on piers for a picnic table. Each `SEAT_TYPES` row
    names the finishes it is really made in, in its own order, and
    `seatFinishFor` snaps rather than resets (the fire pit's rule) — there is no
    stone Adirondack or lounger, and the planting list bills the snapped finish.
    A board's colour and grain come from its place in the BUILD order, which is
    the same at every rotation (`fpUnitRng`), so a board keeps its colour as the
    view turns.
    Two geometry rules, both cycles before they were fixes: a member butting a
    RAKED post starts at the post's face at its own lowest point (`rv(z0)+lg/2`),
    or its end pokes into the post; and a seat slat alongside the back posts
    stops between them, as a real seat is notched round its posts.
    Measured: `measureStructBoxes` 0 escaping, with the seat box tightened from
    pad 129 / up 121 / down 72 to 38 / 105 / 49 — the drawings reach 28 / 66 /
    13, plus the boulder's slope allowance, since a seat may straddle a level
    change; `measureFootprintCentres` ≤1px for every seat, lounger included;
    `verifyStructureSprites({rot:true})` 0.28-0.49% of pixels against a
    0.81-1.34% procedural control, nothing clipped. `dev/seating-review.html`
    draws every piece at four rotations beside its chip, and takes
    `?fin=&season=&scale=&face=&only=&rots=` so a headless screenshot can ask
    for one view without clicking.
    **Tables come WITHOUT chairs, and a chair is its own placeable.** Bundling
    them looked like a convenience and was three problems at once: one object
    cannot depth-sort against itself, so the chairs drew over the table top;
    the footprint claimed ground the table does not occupy; and you could
    neither seat three people nor turn one chair to face the view. A picnic
    table keeps its benches because they really are bolted to it — which the
    solid order now handles like any other overlap.
    Seating and troughs carry a `face` (0-3 quarter turns of the OBJECT, nothing
    to do with the camera's `game.rot`): `turnAxes` rotates the drawing basis and
    `seatTileSize`/`potTileSize` swap the footprint to match, so the claim always
    follows the drawing. The tray offers one **Turn** chip rather than four
    compass chips — the chip preview shows the result, and the plot has no fixed
    on-screen north once the view is rotated.
    **Both position through `groundCenterRot`, and that is not cosmetic.** They
    used `groundCenterOf`, which offsets a footprint by the rot-0 screen
    direction, so every piece standing on more than one tile slid off its own
    footprint as the camera turned. Measured horizontally against the tiles each
    piece claims: the 6 ft bench **114px** out at rot2 and rot3, the sun lounger
    110 at rot1 and rot2, the dining table 114, the picnic table 76, the 54in
    trough 76 — and a 30in pot, which is **2x1 rather than 1x1** in every style,
    38. Every 1x1 piece read 0 at every rotation, which is why it lasted: the
    stool, the dining chair and the bistro table were always right, and they are
    what you reach for first. After: 0-4px everywhere, the residue being the
    old lounger's own recline asymmetry (under 1px since the solids rebuild).
    **The sprite cache could not see any of it**, and that is the lesson worth
    keeping. `verifyStructureSprites` draws both arms through the same function,
    so a shared wrong position cancels: pots and seats measured 0.009-0.09%
    before the fix and 0.009-0.09% after, comfortably inside the fence's band,
    because `structDrawBox` then padded a seat by 1.7 tiles and the drifted
    drawing still landed inside its own box. A cache diff catches STALENESS; it can
    never catch a drawing that is confidently in the wrong place. What found it
    was measuring the ink against the tiles the piece claims, at all four
    rotations — the same probe the water features needed (§12d).
    `isoBox` (the boxy pots and troughs; seating left it for solids) picks its
    two visible faces from **the ground corner lowest on screen**, not by
    testing each edge against the centre — the latter drew one, three or no
    faces depending on rotation, which is what turned a sun lounger into a kite.
    It also takes a base height `y0`, without which every part stood on the
    ground. `drawPotArt`/`drawSeatArt` take a ground point and the rotation
    axes, so the garden, the tray chips and the guidebook paint through one
    function (the `fencePanel` lesson) — and neither reads the camera.
    Unlike the pets, containers and seating **do** appear on the client-facing
    documents: on the plan each is drawn to scale in its own outline through
    `planPieceFrame` (0.9.150; `drawPlanPot`, `drawPlanSeat`, docs/plan-sheet.md),
    and a Containers & seating table on the planting list — a pot is one plant,
    one vessel and a bag of compost, which is a different line from an area at a
    spacing.
12c. **Retaining walls** (`WALL_STYLES`, `drawWallSurface`) — the elevation tools
    could raise ground and gave no way to hold it back, so a terrace read as
    bare earth. A wall lives on the exposed FACE of a level change, and that
    face belongs to the HIGHER tile — so the material is stored there.
    **A wall is drawn as a traced CONTOUR, not as one face per tile.**
    `buildElevationRuns` (renderer.js) traces the elevation lattice the way
    `buildTerrainRegions` traces the material lattice: flood by level, walk each
    outline with `elevationUnitEdges`, and cut a RUN wherever the drop, the
    material or the continuity of the face changes. The run is smoothed (`dpOpen`
    + `planJitter`) only to MEASURE it for the bill (`makeWallRun`); it is DRAWN
    on the exact tile edge (`wallRunDrawPoints`), in organic gardens too, since
    0.9.144. Measured before: smoothed on its own, a wall drifted off the tile
    edge its terrace's top was drawn on and the sky showed in the gap, and, cut
    into camera-facing pieces BEFORE smoothing, a diagonal terrace's wall came
    apart (every other edge of a staircase faces away, so each piece was one
    tile edge, smoothed alone).
    **A bed on a terrace runs to the terrace's edge** (`terrainUnitEdges`'
    `dropSoft`): an edge across a change of level is HARD, where it used to be
    soft whenever the ground over the drop was lawn, so a raised bed drew as an
    oval of soil on a box of lawn and a sunken patio rounded its corners off
    inside its own walls. **A RAISED BED is the exception** (`raisedBedInfo`,
    `RAISED_BED_FILLET`, `raisedBedTiles`, `paintRaisedBedWall`, renderer.js): a
    bed that is the WHOLE top of its terrace, faced all round in one wall
    material at one height, against no plot line or house. Its outline stays
    soft, its corners round by a tile at most (so a rectangle keeps straight
    walls and a blob still curves), the tile pass leaves its tiles alone, and
    its wall is drawn along that same curve, segment by segment on the smoothed
    curve, facing judged by the trace's winding (`loop.side`; a tile lookup
    fails at a rounded corner, where both sides of the curve are bed). Organic
    gardens only, and banks keep the lattice. **The ground under every raised
    tile is painted first, in a pass of its own** (`paintGradeUnder`, in
    `paintGround`), so whatever a wall or a raised top leaves uncovered is lawn,
    never sky. It has to be its own pass: the tile loop runs in WORLD order,
    which is back to front only at rotation 0, and painted per tile it landed
    on earlier tiles' lifted tops at rotation 1. Never under a hollow, where the
    far rim's face hangs. `drawElevationRim` no longer strokes a tile outline
    (a cream grid over every terrace top), and a bank under a bed or path is
    earth-coloured. `drawWallSurface`'s course line now follows the run's bends
    when its ends sit at different heights (`betweenT`): a dry-stone course cut
    straight across the terrace top at every corner.
    Two things the split has to keep right. **Camera facing is applied in
    `paintWallRuns`, never in the trace**: baked into the trace it made the runs,
    and therefore the linear feet the planting list bills from them, change when
    the gardener turned the view — 24.2 / 24.7 / 25.9 / 25.6 ft for one wall at
    the four rotations. A materials estimate cannot depend on where you are
    standing. **And `billTiles` halves a RIDGE face**, where the far side of the
    same tile also falls away: a terrace's contour IS its wall, but a wall
    painted one tile wide runs up one side and back down the other, so counting
    every face bills it twice. That is most of why the old per-tile tally read
    54 ft for a 24 ft wall (the rest is a diagonal step contributing both sides).
    `drawWallSurface` takes a `wallGeom` — `P(t,u)`, t along the run and u down
    the face — so every coursing recipe is written once and serves a tray chip, a
    single tile edge and a whole curved contour alike (the `fencePanel` idiom).
    Its `units` is the run's length in tile edges, and it is what keeps the
    masonry the right SIZE: joints are laid out per unit, not as fractions of the
    run, or a perpend every half tile would stretch to every six feet on a long
    wall. Drawn per tile they were fractions of a tile and it never came up.
    **Bare earth banks stay per tile** (`drawElevationSides`) — they are tinted
    from each tile's own ground colour and read as a bank rather than as masonry.
    Ordering: runs paint after the ground and after `paintTerrainBlobs`, low
    terrace first. Known limit, shared with the blob pass: a much higher terrace
    standing in front of a low wall can still overdraw it.
    The plan sheet (`openPlan`) and the planting list (`hardscapeRows`) read the
    SAME runs, so all three documents agree — the sheet drew its own per-tile
    staircase alongside a bed it had already drawn as a curve, which is the
    mismatch `terrainLoopPath` exists to prevent, one system over. Unlike the
    garden the sheet draws every face: a plan is read from above and has no
    camera to hide behind.
    **The scale was already in the file.** `ELEV_STEP`/`PX_PER_FT` makes one
    level **5.14 inches** (`ELEV_RISER_IN`), about one course of walling, so
    `courseIn` counts real courses against a real drop.
    **The material rides the elevation record** (`{h, w}`) rather than being a
    layer of its own, so it inherits the ground-bake invalidation that
    elevation edits already trigger — no new cache key, no new signature.
    It is PAINTED, not automatic: a grass bank and a dry-stone wall are both
    real answers to the same terrace. Painting the `none` material strips a
    facing and keeps the terrace; the Landscape ERASE removes the earthwork,
    and the facing goes with it because it lives on that record — so a
    wall-stripping branch in `eraseBrush` is dead code, which is exactly what
    the first attempt shipped before a test caught it. `face` names the
    coursing recipe the way a fence names its `infill`. Linear feet reach the
    planting list; a heavy line reaches the plan.
    **Steps were built here and then cut** (0.8.1), and the reasoning is worth
    keeping: nothing in this app walks — the avatar went in Aug 2026 — so they
    were purely decorative, and `ELEV_MIN`/`ELEV_MAX` caps a level change at
    **20.6 inches**, four risers, with one or two being typical. A flight-and-
    cheeks apparatus for something that is almost never more than two treads
    was over-built, and it was the fiddliest thing in the file to draw well.
    (They came back in 0.9.151, differently: see the Steps note below. A terrace
    now reaches 36 in, seven risers, and a flight is TILES a level apart rather
    than treads drawn on a face.)
    **A HOLLOW shows its face too, as of Sep 2026** — it did not, and that was
    the standing limitation here. `ELEV_MIN` is -2, so Lower digs two courses
    below grade, and a sunken patio drew no cut face, traced no wall and billed
    nothing. The cause is worth keeping: a face belongs to the HIGHER tile, and
    the higher tile of a hollow is ordinary ground at GRADE, which carries no
    elevation record — so `buildElevationRuns`, which indexes the elevation map,
    had nothing to find however the guard was written. Three parts. The per-tile
    guard was `h<=0` where the per-EDGE test below it already asks the only
    question that matters (is this tile higher than that neighbour), so it is now
    `h<=0 && !elevationHasSunken()` — a flag on the elevation grid, which keeps
    the one comparison per tile that every garden without earthworks was getting
    for free inside the ground bake. The trace collects the RIM explicitly: any
    in-bounds neighbour of a below-grade tile that stands above it, added to its
    own level, with raised ground indexed exactly as before so a terrace still
    traces one solid set rather than a ring. And `paintWallAt` asks for a FACE
    rather than for a record, so the rim can be faced at all — it creates
    `{h:0,w}` and REMOVES it again when the facing is stripped, because at grade
    the record exists only to carry the wall and an emptied one is a tombstone
    riding every save from there on. Measured: a 5x5 hollow traces 30 ft where it
    traced none, a stepped hollow gives both its grade->-1 and -1->-2 faces, and
    the raised control is unchanged.
    **The Terrace tool is the wall-first route (0.9.66)** (`TERRACE_LEVELS`/
    `normalizeTerraceDraft`, core.js; `setTerraceTile`/`tapTerraceAt`/
    `finishTerraceDrag`/`terraceRegionAt`, commands.js; `drawTerraceGhost`,
    renderer.js). Raise then Wall had the gardener build the CONSEQUENCE first:
    earthwork in 5-inch steps, one level per stroke (`once`), so a 15 in bed was
    three identical strokes, and a tile missed on one of them stayed a pothole
    with its own little walls; then a second tool and a material to face it. A
    terrace SETS a height — `game.terraceDraft` `{h,w}`, the height offered as
    real inches (`terraceHeightText`), a negative one a sunken patio — and the
    facing in the same write, so repeating it is a no-op and overlaps leave no
    step. **It writes the same `{h, w}` elevation record** Raise and Wall do, so
    the traced runs, the plan, the planting list, older builds and the save
    format are all untouched. Gestures: drag corner to corner (`TOOLS.terrace.
    rect`, the pergola's rect drag); a tap on level ground lays a 5x3-tile bed,
    about 4 by 8 ft (`terraceTapRect`); a tap ON a terrace rebuilds the whole
    4-connected same-height region to the armed height and facing, which is how a
    bed goes 10 in to 15 in or bank to brick without redrawing it; and because
    it `paints`, Fill raises a bed of any shape (lay the bed, Fill it with
    Terrace). Built whole or refused, naming a building in the way. A SUNKEN
    terrace faces its RIM (the higher tile owns the face): `setTerraceTile` writes
    `w` onto neighbours at or below grade that now stand above it, never onto a
    raised terrace beside the hollow, and removes a grade-level record whose
    hollow has gone — the paintWallAt tombstone rule, applied as the terrain
    changes under it. The ghost is a box at the target height, its two
    camera-facing walls painted through `drawWallRun` (flat tone past
    `TERRACE_GHOST_UNITS` edges), red where blocked; hovering a terrace traces
    its boundary. The guidebook's grade demo teaches Terrace.
    **0.9.145 made Terrace the one tool for this.** *36 in*: `ELEV_MAX` is 7
    (was 4, 21 in), `TERRACE_LEVELS` 7..1 and the two sunk; heights read in
    inches to 36 (`terraceInches`, ftAt 48, since a chip row read "3 ft",
    "2.6 ft", "21 in"); `wallCourses` caps at 14 so a 36 in brick wall keeps
    3 in courses; the ground pass keeps a tile whose wall hangs into the top of
    the view (`-ELEV_MAX*ELEV_STEP` in its cull). Everything else follows
    `ELEV_MAX`: `tileAt`'s probe range, `plotGroundExtentDevice`, the slope
    allowance in seat, ornament and boulder sprite boxes (which grew by 13.5px
    each way), save validation. An older build refuses a garden file holding
    a level above 4. *A top*: the draft is `{h,w,top}`, `top` one of
    `TERRACE_TOPS` (bed, path, lawn, keep; default bed, so a tap on level ground
    lays a raised bed), laid by `setTerraceTop` through `placeTerrainAt` with the
    matching Ground tool and the material last chosen under Ground, so it obeys
    the painted-surface rules (no paving over a plant; edging inherited).
    `buildTerraceTile` is height, wall, then top, and is the tool's `apply`, so
    Fill lays the top too. *A tap on a terrace changes only what was picked*:
    the panel's chips mark their field (`touchTerrace`, `terraceTouched`), and
    `tapTerraceAt` applies only marked fields (a new height keeps each tile's
    own wall; a new wall keeps the height; nothing marked changes nothing and
    says so). It rebuilt to every armed choice, so refacing a 15 in terrace with
    the panel at 10 in lowered it too. Marks clear when a garden opens
    (`enterGarden`) and when the eyedropper picks a terrace (which sets the
    panel from it, top included). *The Grade tab*: Terrace, then a "Shape the
    ground" heading over Raise, Lower and Level; the Wall row only while Wall is
    armed (from search or the rail's memory), since Terrace now refaces without
    touching height. The tool and its `TRAY_CATS` entry stay.
    **The Wall tool's hit-test aims at FACES** (`wallTileAt`/`wallFaceAt`/
    `wallFaceQuads`, world.js; `evPlacement` uses it when Wall is armed).
    `tileAt` answers "whose top is under the pointer". On a low raised terrace
    that happened to work: its grade fallback lands inside the raised tile's own
    flat footprint, which is where its face hangs (measured: 1-2 steps, every
    point on the face correct). It failed in two places, measured. On a SUNKEN
    patio the visible walls are the rim's, hanging over the floor, so a tap on
    the wall resolved to the floor and was refused with "raise or lower the
    ground first" beside the wall. On a 3-4 step terrace the upper half of a face
    resolved to the next tile along the edge. A face under the pointer now wins
    unless a raised top nearer the camera is drawn over it. A test walks all
    four rotations.
    **A Wall tap faces a whole terrace or sunken patio** (0.9.144; `wallTargetAt`,
    `faceTerraceAt`, `wallTapText`, commands.js). It used to face one tile's edge
    per stroke with a sized brush, so refacing a terrace meant dragging along every
    face, 10px tall at the opening zoom, and a tap on the top was refused. Now a
    tap on a terrace's top or any face writes the armed facing to every tile of
    it (the 4-connected same-height region `terraceRegionAt` finds); a tap on a
    hollow's floor or rim faces the grade ground round it, never a raised terrace
    beside it (setTerraceTile's rule), and Bare earth there removes the grade
    records rather than leaving tombstones. Height is never touched, which is the
    difference from a Terrace tap. A drag faces each terrace it crosses once. The
    tool lost `sizable` and `paints`. `drawWallFaceHover` tints every
    camera-facing face of the target (red dashes for Bare earth), cached per
    hovered tile and `game.rev`. The eyedropper picks up a terrace: height and
    wall into the Terrace draft, the top's material into its own draft. Fill
    floods one material at one LEVEL (`doFloodFill`): it ignored height, so
    filling a raised bed's lawn top with soil flooded every lawn tile in the
    garden. `paintWallAt` is still the one-face writer and is kept for callers
    that want exactly one face.
    **0.9.146: a wall has a top, dry stone is stones, and a wall is billed by its
    face.** *Tops* (`drawWallCap`, `wallCapMiters`, world.js; `wallCapProj`,
    renderer.js): each `WALL_STYLES` row names `cap` (slabs, coping, rowlock,
    timber, cage, flat, lip), `topIn` (at most 10, since a plant on an edge tile
    stands 9 in in), `capIn` (how far it stands proud), `overIn`, `copeIn` (one
    unit along the run) and `capTone`; a row naming `cope` has a separate coping
    course. The top is drawn in WORLD tile-corner coordinates through a projector,
    so a lattice run, a raised bed's curve (`paintRaisedBedWall`, sgn `-loop.side`),
    a tray chip (`drawChipWallCap`, at 40% width) and the guidebook stage
    (`gsWallCapEdges`, per tile in the view lattice) share one painter. It goes ALL
    the way round, not only where the face shows: a far side shows its top and its
    inner edge, which is what makes a raised bed read as built. Facing is judged
    on screen per segment; corners mitre (`wallCapMiters`, clamped when sharp). A
    sunken patio's rim traces as several open runs (its corner tiles are not rim),
    so `paintWallRuns` hands each run the inward normal of the run it meets at
    either end (`ends`, keyed by vertex and level), or every corner of a coping
    left a notch. Snow lies on a top in winter. *Dry stone* (`drawDryStoneFace`):
    courses from the top down, larger toward the foot, stones of their own lengths
    as rough six-sided polygons over the gap colour, four tones, light on each
    top edge, batched by tone; under 2.6 device px a course it draws course lines.
    *Billing* (`hardscapeRows`, `wallRunFaceIn`): a wall's quantity is its face
    area (length along the traced contour x drop, plus a proud top that is not a
    separate coping); the sub-line says how long, how high (a range where heights
    differ) and how many feet of coping. *Plan*: a wall is drawn at its thickness,
    heavy face line, light back line, band tinted by material. *Culling*:
    `paintWallRuns` takes paintGround's `ex` and `rect`; it culled to the viewport
    alone, so a wall in the bake's margin was left out until the pan-settle rebake,
    and a band bake drew every wall in view, clipped away. Bake with a dozen walled
    terraces: level at the fitted view, 41 against 38 ms at 100%. (Steps were
    considered and left here, as terraces a level apart; built that way they drew
    as a stack of planter boxes, each with a coping round it. 0.9.151 built them.)
    **0.9.147: a plant on a capped edge tile is drawn in the bed** (`plantWallBounds`,
    `WALL_PLANT_CLEAR` 6, in `plantScreenOf`). A plant stands at its tile's middle,
    9 in from the face, and a brick top is 8 in across, so the back row stood on the
    back coping and the front row over the front one. The drawing is kept the top's
    width plus 6 in clear of every capped face of the plant's own tile (a free
    offset clamped the same way, within +-0.45 so it rounds onto its own tile); a
    wall one tile wide keeps the middle, and a top too thin to reach (corten) moves
    nothing. Only the drawing moves: tile, spacing and rules are unchanged. A sunken
    patio's rim plants stand back from its coping by the same rule.
    **0.9.151: Steps** (`STEP_WIDTHS`/`STEP_RISERS`/`STEP_TREADS`/`normalizeStepDraft`/
    `stepsName`, core.js; `stepDirAt`, world.js; `stepsAim`/`stepFlightPlan`/
    `buildStepFlight`/`tapStepsAt`/`stepFlightAt`, commands.js; `drawStepNosing`,
    world.js; `stepFaceOccluders`/`drawStepsGhost`, renderer.js; `drawStepsIcon`,
    tray.js). Terraces reached 36 in and nothing showed how you got up one. One
    level is `ELEV_RISER_IN` (5.14 in) and one tile 18 in, so a tile a level lower
    than the one behind it IS a step, a 5 in riser and an 18 in tread, which is an
    ordinary gentle garden step. So a flight needed nothing new about height: each
    step is an elevation record marked `s`, the direction it goes down (1-4,
    `ELEV_DIRS[s-1]`), with `w` its riser and paving laid on it as the tread
    (through `placeTerrainAt`, so a tread obeys every rule paving does). An older
    build reads the record as a terrace a level high.
    *Laying one*: the **Steps** row on the Grade tab, after Terrace, with Riser
    (the faced `WALL_STYLES`), Tread (nine paving materials) and Width (3, 4.5,
    6 ft). Tap-only (`brush:false`). A tap aims at the level change on the edge of
    the tile NEAREST the pointer (`evPlacement`'s sub-tile offset; for a press on a
    wall face `wallTileAt` resolves the owner and the offset lies past its edge,
    toward the face), and lays the flight straight out from that edge onto the
    LOWER ground, a level lower each tile until it lands: a 36 in terrace gets
    seven risers, nine feet of flight. The same rule puts a flight INTO a sunken
    patio, on its floor. It centres under the pointer (an even width on the half
    of the edge the pointer is on) and slides along the edge if the edge ends
    short; it is laid whole or not at all, and the refusal says why (no edge, a
    single step already, an edge too short, off the plot, ground not level, a
    building, water, a plant or a placed piece in the way, another flight). A tap
    on a flight, or just below one, restyles all of it (riser and tread; width
    and heights kept). Hover shows the flight before it is laid
    (`stepsHover`, set on pointermove, in `hoverSig`), red where refused. The
    eyedropper picks a flight up into the tool. A step whose HEIGHT changes
    (Raise, Lower, Terrace to another height) stops being a step; refacing keeps
    it. A selection's quarter turn turns `s` with it, and an import refuses an
    `s` outside 1-4.
    *Drawing*: `elevationUnitEdges` marks each face `step` (its owner is a step)
    and `riser` (it faces the way that step, or the step below it, goes down);
    runs split on both (`wallRunSplits`). The face down ONTO the top step is the
    flight's top riser: faced in the step's riser material (`wall`) under the
    terrace's own coping (`capWall`), so the coping reads as the top nosing. A
    step run draws a NOSING instead of a coping (`drawStepNosing`): the tread's
    lit front edge standing 1 in proud, its 2 in slab and its shadow on the riser,
    mitred at a step's corners through `wallRunEndsFor` (step runs join only each
    other); a loose tread (gravel, bark) is held by a flush strip of the riser's
    top instead. Built as terraces a level apart, a flight drew as a stack of
    planter boxes, a coping round each step. **Walls are drawn after all the
    ground**, so a face behind taller ground paints over it; rare for terraces,
    every flight seen from its terrace's side for steps. A step's faces are
    therefore clipped by the tops of taller tiles in front of them
    (`stepFaceOccluders`: a 4 x 4 window toward the camera from each face, each
    tile clipped out on its own, since a clip intersects the last), grown a little
    so the seam between two shows no hairline.
    *Documents*: the planting list counts steps by the step (risers), one line
    per riser and tread material ("Stone steps with bluestone treads", "6 steps",
    "4.5 ft wide, 5 in risers, 22.5 ft of tread"); risers are not billed as wall,
    a flight's sides are, without the coping they do not have. The plan draws a
    flight as stairs are drawn: a line at each riser and along its sides, an arrow
    from its foot to its top tread (`planStepFlights`) and UP at its foot through
    the label placer (on the bottom tread where the foot is the plot's edge); a
    step carries no spot height. Not done: a terrace whose height changes after
    its flight is laid leaves the flight at the old heights (lay it again).
    **0.9.156: berms and swales are SOFT EARTH** (`BERM_LEVELS`, `BERM_SLOPE_MAX`,
    `normalizeBermDraft`, core.js; `softCentreGrid`/`softCornerGrid`/`isSoftTile`/
    `drawnLevelAt`/`softTileHeight`/`groundHeightAt`/`softTileTris`/`softSlopeLight`/
    `softTileFill`/`softComponents`, world.js; `bermPlan`/`buildBerm`/`tapBermAt`/
    `finishBermDrag`, commands.js; `paintSoftTile`/`softShadeOverlay`/`drapedEmitter`/
    `softDrapeProj`/`drawBermGhost`, renderer.js; `planContourLoops`/`marchContours`/
    `drawPlanContours`, io.js). Raise and Lower built earth in 5 in steps, each a
    vertical bank, so a berm drew as a stack of terraces. An elevation record may
    now carry `m` (mounded): a tile with it and no wall, no step and no water is
    SOFT, drawn as a surface with no face anywhere. **The rules still read whole
    levels** (`elevationAt`); only the drawing is continuous, so nothing about
    placement, shade, steps or saves changed shape.
    *The surface*: a soft tile is four triangles meeting at its centre. The centre
    stands at the tile's DRAWN level (`drawnLevelAt`): a berm's exact profile height
    `z`, or for a hand-shaped tile its level eased 4/2/1 toward its eight
    neighbours. A corner is the mean of the soft tiles round it, PINNED to the flat
    tile's level where a built or flat tile touches it, so soft ground meets the
    lawn with no face and no gap: to ground at GRADE always (a swale's rim is the
    lawn above it; without that a steep swale opened a gap there), and to other
    ground only at or below it (within half a level), so against a terrace
    standing higher the corner stays the soft mean, and
    the terrace's wall runs on down to the berm's foot (`softFaceDrop`, which the
    wall runs, `elevationDropDirs` and `wallFaceQuads` all read). `screenOf` stands everything on the drawn level,
    and a free-planted clump on the surface where it is (`plantScreenOf`).
    `BERM_SLOPE_MAX` (2 levels a tile, to any of 8 neighbours) is what keeps a
    triangle from FOLDING over its neighbour; with no fold nothing overlaps, so the
    tile pass's world order is still safe. Raise and Lower refuse a step past it
    (`softSlopeOk`, "Too steep there").
    *Drawing*: the light is per VERTEX: the centre from central differences of
    drawn heights, a corner from the mean of its four tiles, zero at a corner on
    flat ground (so a berm fades into the lawn). `paintSoftTile` fills the tile's
    lifted outline with the linear ramp that best fits its five lights, one canvas
    gradient (`softTileFill`), then draws its marks (blades, grain: the `'marks'`
    form of `drawGroundTexture`, no base and no bevel) ONCE, clipped to the tile,
    through the least-squares plane of its five heights (`tris.plane`). Flat
    shading per triangle read as facets, a binned translucent overlay as seams, and
    marks drawn once a triangle cost four flat tiles. A material's grain covers its
    base, so a region on soft ground gets a `soft-light` wash over the grain, one
    ramp a TRIANGLE (`softShadeOverlay`, `softWashFill`): a ramp fitted a tile met
    its neighbour a shade off and drew the tiles as a mosaic.
    Measured on a software canvas: a soft tile 44 µs against 17 for a flat one, and
    a 31x31 garden with 179 soft tiles (two berms, a swale, a bed and a path on
    them) bakes in 20 ms against 18 without them.
    **The wash follows its tone through every bend** (0.9.168; `softWashFill`,
    `SOFT_WASH`, world.js). A bed, gravel or long meadow over a berm drew a diamond
    grid across the mound, one cell a triangle, in Chrome and Firefox alike, which
    is why the daily challenge's gravel-garden berm went out as bare grass. The
    light was continuous and the TONE was not: `softWashTone` is white over light and
    black over shade, each with an alpha rising to a cap, and each triangle's
    gradient ran straight from tone(lo) to tone(hi). Canvas interpolates colour stops
    unpremultiplied, so across the turn from shade to light that passes through grey,
    and two triangles sharing an edge, each with its own lo and hi, laid two washes on
    it. Measured as soft-light over mid grey along every triangle edge of a berm and a
    swale: 26 levels off the tone along a triangle's own edge and 8.7 between
    neighbours; after, 0.25 and 0.23. Each gradient now takes a stop at every bend it
    crosses (a clear black-then-white pair at 0, and each cap), and a ramp starting or
    ending at exactly 0, which is every corner on flat ground and so every toe tile,
    takes the clear colour of its own side; between stops only the alpha moves, so
    straight and premultiplied interpolation agree. Without that zero rule the toe
    kept a crenellated lit edge. Rendered (the wash alone over grey, four berms), the
    largest pixel-to-pixel step went 16 levels to 4 at 130% and 13 to 3 at 240%, and
    pixels stepping 5 or more from 5,665 and 7,766 to none. A test walks every
    triangle edge of a berm and a swale, and reads 26 and 8.7 against the old ramp.
    Cost, a full ground bake of a 31x31 garden with four berms, three under soil,
    gravel and long meadow (183 soft region tiles), interleaved min of 15, before and
    after: headless Chrome 44-52 ms both ways over three runs, headed Chrome 52.1 /
    52.0 at 100% and 46.3 / 46.5 fitted, Firefox 63 / 63 and 39-40 / 40-41. Within
    noise. That wash is more than half of such a bake (20-22 ms without it), and the
    cost is the soft-light BLEND, per draw: the same triangles filled flat in
    soft-light 49 ms, flat source-over 21, the gradients 2.5, the region clip
    nothing. `dev/ground-verify.cjs` gained an arm with berms under gravel and meadow.
    **So on a ground bake the wash is ONE draw** (0.9.169; `softWashBatch`,
    renderer.js). The region's triangles are laid into a scratch the size of their
    box in DEVICE pixels, whole pixels, with `lighter`, and the scratch goes down once
    in soft-light under the region's clip. `lighter` ADDS, so the two partial
    coverages along a shared edge sum to the whole, where the triangle-at-a-time
    soft-light blended an edge pixel twice and left a faint line along each edge of
    the darkest part of a mound (3-4 levels; the batch differs from it by 1 level on
    average, at most 4, and exactly there). The scratch is `spriteBakeSurface('wash')`
    leaving as an ImageBitmap, retired a frame later, the sprite pattern that keeps
    Firefox's canvas on the GPU; a band of a partial bake takes no more scratch than
    the band. Only `groundCtx`/`groundSpareCtx` take it: the portrait is a software
    canvas with nothing accelerated composited into it (§16), and it, the sandbox (no
    `getTransform`) and anything else fill a triangle at a time. Same garden, full
    bake, per triangle -> batched -> no wash at all, min of 15: headless Chrome 56-61
    -> 25 -> 21 ms at 100% and 45 -> 26 -> 22 fitted; headed Chrome 40 -> 22 -> 19 and
    45 -> 26 -> 22; headed Firefox 54 -> 43 -> 41 and 31 -> 26 -> 25; headless
    Firefox (software) 62 -> 60 -> 48 and 39 -> 38 -> 33. `ff-accel-check.cjs` on the
    demo garden with two of its beds raised on berms: accelerated for all 3,225
    frames, pans 155-165 fps. `ground-verify.cjs`'s berm arm, scrolled against full,
    batched / per triangle: `--soft` 0.24 / 0.24% of pixels and 0.53 / 1.55% on the
    drag, Firefox 0.28 / 0.28%. In Chrome on the GPU the batched arm reads ~5% (thin
    lawn edges and blades all over the plot, not the wash): the tool's own readbacks
    put the ground canvas on the CPU and the GPU-made bitmap moves its rasteriser
    between the old picture and the new one, which the app, never reading that
    canvas back, cannot do. Check a wash change with `--soft`.
    Left as it was: the light is per vertex on the
    tile mesh, zero at a flat corner, so the lit area at a berm's toe follows its tile
    footprint, as it does on bare grass. A berm's TOE is soft
    ground at grade (`{h:0, m:true, z}`), so it feathers out rather than starting
    half a level up; `tidyGradeWallsAround` leaves it alone and Level takes it.
    *Regions*: a soft tile counts as grade to the terrain trace (`regionLevelAt`),
    so a bed over a berm and on past its foot is ONE bed, `region.soft`, and its
    outline is DRAPED: a projector marked `drape` makes `terrainLoopPath`,
    `terrainArcPath`, `terrainSkirtPath` and `edgingCurvePoints` walk the curve in
    TILE space and lift a sample every third of a tile. Projected only at its
    corners, a path across a swale stayed straight while its gravel dipped (a bed's
    outline can be four points). Wall runs, banks, `elevationDropDirs`,
    `wallFaceQuads`, `terraceRegionAt`, `wallTargetAt` and `raisedBedSoil` all see
    no face, terrace or raised bed in soft ground. Picking finds the soft triangle
    under the pointer (`softTileAtScreen`), nearest the camera.
    *The tool*: **Berm** on the Grade tab under Shape the ground, heights 10-36 in
    and swales 5 and 10 in deep. A drag lays the oval inscribed in its box, a tap a
    box sized for its height (`bermTapRect`); the profile is a broad crown
    (`BERM_CROWN` 0.25) falling on a cosine, held to the slope limit by relaxing
    against neighbours, and a box too small for the height asked keeps it lower and
    says so. It leaves built ground, water, buildings and doorways alone, adds to a
    berm already there (each tile the higher), and lifts what is planted or laid on
    it. The ghost is its contours over the ground as it is. Pick takes a berm up
    into the tool at its crown height. Terrace and Steps make ground built again
    (`m` and `z` dropped). A record's `m` must be a boolean and `z` within a
    level of `h` (`gardenFileProblem`).
    *Documents*: the list bills **Berm fill** (the earth under the surface as drawn,
    four triangular prisms a tile, `softComponents().fillCuIn`) and **Swale dug
    out**, which says it can build the berm when there is one. The plan draws a
    berm in CONTOURS, one a level, by marching squares over the drawn heights at the
    tile centres (a tile outline per level, smoothed each on its own, crossed), the
    toe dashed, Chaikin-smoothed and drawn over the ground; one spot height at the
    crown and a key line. Not done: formal edging on a soft tile is not drawn; a
    flagstone on a slope is clipped per triangle; the wall a terrace keeps against a
    berm is drawn to the nearest whole level, so its foot may sit a little off the
    slope.
12d. **Water features** (`WATER_FEATURES`/`WATER_FINISHES`, `drawWaterFeature`) —
    pond, river and lake are AREAS: you paint them, they shelve from a bank, and
    until 0.8.71 they were the only water the app could draw. The water that
    makes a garden is usually an OBJECT — a birdbath, a bubbling urn, a basin at
    the end of a path — and that is the argument seating was added on, one
    system over: you plant toward the view from a bench, and a water feature is
    what a path leads TO.
    Eight pieces: birdbath, bubbling urn, bubbling millstone, tiered fountain,
    stone water basin (tsukubai), wall spout and trough, stock tank pool, and a
    reflecting basin. **`form` names the drawing branch** the way a plant names
    its `form` and a fence its `infill`; `water` names how the water reads
    (still / welling / falling); `bed:true` puts the vessel on a gravel
    reservoir, which is what a modern bubbler actually is — no open water, which
    is exactly why those two are the ones that go into a garden with small
    children in it.
    **Structurally it is the fire pit**, deliberately: an origin tile, a claimed
    rectangle, its own Hardscape sub-page, and a mutual refusal with everything
    else that stands on ground. The two are siblings — the built focal points —
    and they sit next to each other in the tray for that reason.
    **The DRAWING is the container idiom, not the fire pit's as it then was.**
    Real inches through `feetToPx`, and a round vessel described by a PROFILE —
    `waist`, `belly`, `foot`, the `drawPotArt` grammar — so a birdbath and a
    bubbling urn are two sets of numbers rather than two branches. That matters
    because these are objects whose HEIGHT is their character: a birdbath is 34
    inches to the rim and a millstone is nine, and deriving everything from the
    footprint (as the fire pit then did) cannot say that — which is why the fire
    pit was later rebuilt on this idiom too (§12g). The profile trick is REUSED rather than
    extracted, so pots stay byte-identical; the root-2 note in `drawPotArt`
    applies here too, and dropping it draws barrels.
    **Nothing here animates, and that is a hard constraint.** Every structure
    goes through `SSPRITE`, whose key carries no time, so a fountain that moved
    would freeze at whatever frame it was baked on — the note §11's cache ends
    on, now with a second occupant. The splash is SEEDED and still, exactly as
    the fire pit's flames are, and the fire pit is the precedent that this reads
    fine. `drawWaterFeature` is in the "takes no `t`, no `sway`" test alongside
    the other eight structure painters.
    Verified with `verifyStructureSprites({rot:true})` across all 21
    form/finish combinations at four rotations: **0.146-0.178% differing**,
    which is the fence's band (0.15%) and far under the ~1.27% procedural-vs-
    procedural control, with **no sprite drawing to its own border**. The key
    carries `tileSeed` like a boulder's, because the gravel bed and the ripple
    jitter are seeded off the tile.
    **Water TERRAIN used to refuse it**, on the grounds that the drawing would
    have to know it was in water -- no plinth, ripples against the rim rather
    than a shadow on grass -- and half of that is worse than a clean refusal.
    The drawing knows now (Sep 2026): `drawWaterFeatureArt` takes an `inWater`
    flag and drops the two marks that say GROUND, the cast shadow and the gravel
    reservoir, for rings running out from where the piece breaks the surface.
    What SURVIVES of the refusal is the part no drawing could have fixed: the
    piece must be wholly in or wholly out, because half a basin on the bank is
    the picture the rule was really protecting against. And the flag has to be
    named in the SPRITE KEY -- it is the one thing the drawing reads that is not
    on the record, the same reason the fence names its neighbour mask -- or
    dropping a pond around a birdbath leaves the dry sprite, gravel and all,
    sitting in the water. And **a
    form's `finishes` list is ordered by the FORM, not by `WATER_FINISHES`**:
    filtering the global table instead defaulted a stock tank to corten, because
    corten sits earlier there than galvanised, which is the one finish a stock
    tank is made in. `waterFinishFor` snaps rather than resets when the form
    changes, the way `fenceHeightFor` does.
    **The chip paints through `drawWaterFeatureArt`, not `drawWaterFeature`** —
    the split `drawPot`/`drawSeat` already make, and for the reason their
    comment gives: one painter for the garden and the tray, so a chip cannot
    advertise a basin the canvas does not draw. `drawWaterFeature` positions
    itself with `screenOf`, which reads the live CAMERA, so the first cut drew
    all eight chips hundreds of pixels off a 48x44 canvas — every one blank
    while the tray still reported the right labels, which is exactly why
    checking `textContent` proved nothing. The chip scale is a CAP each piece
    shrinks below if it would not fit: the cap alone ran the stock tank 9px off
    one edge and 8px off the other, and the basin pool 12 and 11.
    **And the ground centre must be `groundCenterRot`.** `groundCenterOf`
    offsets a footprint by the rot-0 screen direction, so a multi-tile piece
    drifts as the camera turns — 152px for the 4x4 stock tank at rot2, clean
    outside its own sprite box, which `verifyStructureSprites` reported as a
    1.06% diff where every 1x1 piece sat at 0.01%. The four footprint CORNERS
    are the other trap and the one §10 documents: that lattice rotates
    differently and agrees with the tile lattice only at rot 0, which is why
    the first cut looked right. Averaging the two extreme TILE centres through
    `screenOf` is correct everywhere; measured, the corner form is a full
    `TILE_H` out in y at rot 2. After: 0.001-0.042% at every rotation.
    `drawPot` and `drawSeat` had the same bug and were fixed with it in 0.8.73;
    `groundCenterOf` is deleted, so **`groundCenterRot` is the one helper every
    piece standing on more than one tile positions itself from** (§12b).
    Unlike the garden pets these DO reach the client documents — somebody buys
    one and somebody installs it, the same reason containers and seating do: a
    line on the planting list naming the finish, and on the plan each form to
    scale in its own outline (`drawPlanWaterFeature`, 0.9.150) with the
    concentric rings that are the standing convention for water on a drawn sheet.

12e. **Vertical supports + climbers** (`SUPPORT_STYLES`/`SUPPORT_MATERIALS`,
    `drawSupport`; `type:'vine'`, `form:'climber'`, `climberRenderDetail`) —
    the catalog had 554 species and, until 0.8.74, **not one plant that goes
    up**. Everything grew from the ground to its own mature height, so a garden
    could have a 6ft fence, a house wall and a pergola-shaped gap in the middle
    of it and nothing to put against any of them. Vertical is the one dimension
    a small garden has spare, and it is most of what a boundary is FOR.
    It shipped three frames — **obelisk** (7ft, 1x1), **trellis panel** (6ft,
    2x1) and **garden arch** (8ft, 3x1) — in timber, black metal and woven
    willow, plus the fence the garden already has; 0.9.158 added four more and
    four materials (below). `form` names the drawing branch the way a
    plant names its `form` and a fence its `infill`; each style declares its
    real `wIn`/`dIn`/`ft` and the materials it is really built in.
    Structurally it is the fire pit and the water feature: an origin tile, a
    claimed rectangle, its own Hardscape sub-page behind `game.drill`, and a
    mutual refusal with everything else standing on ground.
    **The climber REQUIRES a support, and the rule is symmetric.** A vine in
    open ground is refused and a support tile refuses everything that is not a
    vine — three lines in `placePlantAt`, and the second is the one that carries
    the meaning: an obelisk OCCUPIES its tile, so a coneflower standing inside
    it is nonsense. That is the container precedent one system over (§12b),
    where the vessel is what makes paving plantable and `potAt` is the predicate
    that changes the rules; here `supportAt` is. Lifting a frame takes its
    climber with it, for the same reason lifting a pot takes its planting: a
    vine left behind would be standing on ground the placement rule refuses,
    which an ordinary erase should not be able to reach. A **gate** is
    deliberately not a support — it swings, and a rose grown across it is a gate
    nobody opens twice.
    **A fence is a support and cost nothing to make one.** It already carries a
    real height in feet (§11d) and a run axis (`fenceRunAxis`), which is exactly
    what a climber needs to know, so a climbing rose on a 6ft cedar fence — the
    commonest climber in any garden — needed no new object at all.
    The PERGOLA was the other half of that observation and is now built (12f).
    A WALL is still the obvious follow-up and is deliberately not here: it would
    need the facing to know which side is exposed.
    **`climberRenderDetail` is the seam, and it rides the existing one.**
    `plantRenderDetail` already baked neighbour-derived geometry into the plant
    sprite key (`kTail`) for hedges and bamboo, so a climber's frame reaches the
    drawing through a path that was already correct: it returns `{climb, ft}`
    plus, for anything that runs along a LINE — a fence, a trellis panel, an
    arch — a unit `axis` **in screen space**, so the foliage turns with the
    camera; and for an arch a `span` and which `leg` this is. An obelisk gets no
    axis, because it is symmetric and there is no run to lie along. `ft` is
    `min(support height, the species' own reach)`, so a climber never draws
    above its frame — and the branch bounds itself by construction, using the
    SAME growth ramp `plantDrawBox` uses, because a drawing that can exceed its
    box is a clipped sprite and clipped sprites are invisible on the procedural
    path (§11).
    Two things about the depth, and the second is why the first was not enough.
    A climber sorts in FRONT of what it climbs: a fence record sits at
    `viewDepth+0.34` and an ordinary plant at `+0.30`, so a rose on a fence drew
    BEHIND the panel, visible as a few leaves at its foot. And it is measured
    against the **frame's footprint**, not its own tile — a piece standing on
    more than one tile sorts on the far corner of its footprint
    (`footprintDrawDepth`), so a climber on the near leg of a 2-wide trellis or
    a 3-wide arch came out a whole tile behind the very thing it climbs. A fence
    is 1x1, so that case looks fine and hid this until the frames arrived; a
    test reads both depths off a built scene rather than restating the constants.
    **A climber has to COVER its frame, and the first cut did not.** The nine
    species were authored with `leafN` 16-22, by eye against the other forms —
    where a plant is a compact mound and that is plenty. Spread up a 7ft
    obelisk the same glyph budget reads as a few leaves on a stick. Measured by
    ablation (render with the climbers, render without, diff, and count the
    climber's own ink inside the frame's screen rect): **18.4% of the obelisk,
    14.3% of the trellis and 17.2% of the arch**. At 3x — 48-66, the fern range
    — it is **28.3 / 22.2 / 29.0%**, and the coverage is distributed up the
    frame rather than pooled at its foot. Those are shares of a BOUNDING BOX
    around a frame that is mostly open air, so ~25% is "covered but you can see
    through it", which is what a climber on a lattice should look like.
    `h:100` on every climber is the other half of the same fix: `plantVisualH`
    puts that at 175px, and `feetToPx(8)` — the arch — is 168, so a climber is
    drawn tall enough for the tallest frame it can be offered. A test pins that
    against `SUPPORT_STYLES` rather than a literal, so a taller frame added
    later fails loudly instead of quietly clipping.
    **Verification, and a gap it closed.** `verifyStructureSprites({rot:true})`
    puts supports at 0.48-0.79% of canvas pixels differing at the four
    rotations, with **no sprite drawing to its own border** — high against the
    fence's 0.005% and low against the ~1.27% procedural-vs-procedural control,
    and the reason is the shape rather than a stale key: a support is almost
    entirely THIN MEMBERS on open sky, so its antialiased edge is most of its
    ink where a fence panel's is a rim around a fill. Normalised against the
    supports' own ink on one scene, the cached arm differs by **15.6%** and the
    procedural control by **66.5%** — the cache is four times tighter than the
    noise floor for this kind of drawing.
    `measureStructBoxes` gained a SUPPORT case (mutation-tested: shortening the
    box to 3ft reports 144 escaping cases, the real box reports 0). But it
    **cannot see a mis-centred multi-tile piece** — `pad` is deliberately wide
    enough that a whole tile of drift still fits — and neither can
    `verifyStructureSprites`, whose two arms draw through the same function so a
    shared wrong position cancels. That blind spot has now cost three bugs
    (§12b, §12d, and this one, caught by mutating it), so
    **`measureFootprintCentres()`** is the fourth verifier: draw each multi-tile
    piece alone and compare its ink's mid-x to the tiles it claims, at all four
    rotations. 400 cases, worst 4.5px — the sun lounger, which honestly reclines
    at one end — against 19.5px (trellis) and 38.5px (arch) for a deliberately
    mis-centred support, which is where the 6px flag comes from.
    **The species.** Nine climbers, `type:'vine'` (an eighth `type`, added to
    the tests' allowlist) and `form:'climber'`: Virginia creeper, trumpet
    honeysuckle, crossvine, American wisteria, Italian clematis, climbing
    hydrangea, climbing rose, golden hops and star jasmine — natives and the
    garden staples, in a **Climbers** plant category. They browse and search
    like anything else and are eligible under the same `plantFits` gate; nothing
    about the catalog needed a special case. Like containers and seating they
    DO reach the client documents: the frame is a line on the planting list
    naming its material and is drawn on the plan over its climber
    (`drawPlanSupport`, 0.9.150), and the climber is an ordinary plant on it.
    **0.9.158 rebuilt the frames, added the missing ones, and made a climber fit
    its frame.** *What was wrong*: the trellis lattice was a row of V's standing
    on the soil, every lath running past both posts and over the top rail; the
    arch was ONE flat hoop where the plan (and every real arch) has four legs;
    the shadow was sized in tiles, about a pixel; and every climber was the same
    1.6 tiles wide whatever it was on, so two roses on a 3 ft trellis spilled a
    tile past both posts and a wisteria on an arch leaned the same way on both
    legs. *The painter* (`supportMembers`, `drawSupportArt`, draw.js) builds a
    frame as MEMBERS in its own space (u along the run, v across, in tiles; z up
    in px through `PX_PER_FT`), projects them through the turned axes and paints
    far to near by the ground under each member's middle, so an arch's near rungs
    and far hoop sort. Natural rods (`rod`: willow, bamboo) wander a little,
    seeded by BUILD order so a kink keeps its place as the view turns; bamboo has
    `nodes`; metal has a `sheen` along each bar. *The frames* (`SUPPORT_STYLES`):
    the **trellis panel** is two posts, a bottom rail 6 in off the soil, a top
    rail and the lattice clipped inside them, `pat` diamond or square
    (`SUPPORT_PATTERNS`; a panel's record only, a record without one is the
    diamond it was drawn as), in a 3 ft and a 6 ft width (`family`, the bench's
    idiom; `trellis` widened 34 to 36 in, still two tiles); a **fan trellis**
    stands on one tile (`footIn`) and spreads to 32 in (`slats`); a **wire
    trellis** is two braced posts and `wires` tensioned wires, 6 ft long; the
    **arch** has two hoops, rungs over its round head (springing at
    `SUPPORT_ARCH_SPRING`) and a ladder up each side; a **wigwam** is `poles`
    canes tied near the top with two rings of twine; a **rose pillar** is a post
    with a cap, a ball and a wire spiralling up it (three rods and rings in
    metal); the **obelisk** gained a lath up each face and a finial. New
    materials: painted white, painted sage, Corten and bamboo, each frame naming
    the ones it is really made in, in its own order (snap, not reset).
    *An arch is walked through* (`supportTileOpen`, core.js; `supportHoldsGround`,
    commands.js): the tiles between its legs are open ground, like a pergola's
    roof between posts (`supportAt` answers `open` and `way`). A path can be laid
    or painted under it, an arch can go up over a path or a low planting already
    there (`supportBlocker`'s `plantOk`), a perennial or bulb may stand there,
    and a climber, shrub or tree may not ("Plant the climber at a leg"). Water is
    still refused under it. The selection rules ask the same
    (`selectionSupportAt`). *The climber fits its frame* (`climberSupportDetail`,
    world.js, pure, so the guidebook's stage calls it with its own axes and its
    climbers now take their frames' shapes too). A flat frame (fence, panel,
    wires, fan) hands over `axis`, `step` (px per tile along the run) and `ext`
    (how far the frame reaches either side of this tile, in tiles; along a fence,
    as far as the run goes, up to four tiles, stopping at a gate), and the plant
    spreads by its own real `spread` inside that, its window as centred as the
    frame allows, so a rose at the end of a run of wires is trained along them;
    a fan's foot is narrower (`ext0`). A round frame hands over its radius at the
    foot and the top and its height (`r0`, `r1`, `fh`). An arch hands over its
    run, its depth, which leg this tile is (`side`, `off`, `hw`) and the arch's
    height and springing, and the climber goes up that leg and over the head
    toward the crown, as far as its real reach allows. The reach is held to
    `CLIMB_REACH` (0.72 of the drawn height) and `plantDrawBox` keeps a climber's
    sprite wide and deep enough for exactly that, both ways along an iso run.
    With no frame (the tray chip, the library card) the drawing is the implied
    frame it always was. *Woody climbers keep their stems*: rose, wisteria,
    honeysuckle, crossvine, climbing hydrangea, Virginia creeper and star jasmine
    carry `noCutback`, so they stand on their frames in spring instead of being
    cut to a stub like a perennial; golden hops and Italian clematis still start
    again. *Documents*: the planting list splits a panel by its lattice and says
    what each frame is (`supportTakeoffText`: wires and their length, canes and
    their length, width and height); the plan draws wires dashed, a wigwam's ring
    of canes, a fan's line and a pillar's post. *Chips* fit `supportArtExtent`
    (`drawSupportChip`, tray.js) and draw their members heavier (`thick`): the
    old chip scaled a run as if it ran along the tile diagonal, a third of the
    size it had room for, and black metal vanished on the dark tray. Measured:
    `measureStructBoxes` 0 escaping, `measureFootprintCentres` within the
    boulders' 3.8px, `verifyStructureSprites({rot:true})` 0.49-0.72% with nothing
    clipped. `dev/support-review.html` shows every frame at four rotations beside
    its chip (`?sheet=1`, `?only=`, `?vine=<climber>`, `?growth=`, `?pat=`,
    `?bench=1`).

12f. **Pergolas** (`PERGOLA_MATERIALS`/`PERGOLA_HEIGHTS`/`PERGOLA_SPEC`,
    `pergolaRegions`/`pergolaFrameIn`/`pergolaFrameAt`, world.js;
    `drawPergolaBay`/`drawPergolaArt`, draw.js; rebuilt 0.9.62) — the thing over
    a patio, and the structure a small garden asks for most often. **A pergola
    is a ROOF FOOTPRINT, not a run**: the tiles you lay are the area it covers,
    and every member is DERIVED from that shape the way one is built — a beam
    along each long side on posts at the corners and every
    `PERGOLA_POST_TILES` (8, 12 ft) along, rafters across the short span ONE
    per tile (a tile is 18 in, which is what a rafter is set at) with their
    tails overhanging the edge beams by `PERGOLA_OVERHANG` (8 in), a middle
    beam once the span passes `PERGOLA_SPAN_TILES` (8), knee braces on the
    timber frames, and a pair of beams `PERGOLA_NARROW` either side of a
    one-tile run's centre, which has nowhere to overhang.
    **Why it was rebuilt, because each of these was a shipped bug.** It began
    as a one-tile-wide RUN modelled on the fence, so every bay drew its own pair
    of posts 11 inches apart under a roof two feet wide, and a pergola painted
    over a patio was a forest of posts. `drawSceneEnt` **never listed
    `SCENE_K.PERGOLA`**, so from the day it shipped every pergola was built into
    the scene, sorted, culled — and never drawn (a test now holds every kind
    `drawStructEnt` paints to being routed there; `verifyStructureSprites`
    could not see it, because it draws both of its arms itself). A tap did
    nothing at all, since `actHere` had no pergola branch. The tray chip was
    three sticks that read as a doorway. And it refused every table, chair and
    pot, which left the commonest pergola there is — over a dining table — the
    one you could not draw.
    **The frame is plain data, and that data is the sprite key.**
    `pergolaFrameIn(has,info,x,y,pin)` returns, for one tile, which world axis
    the beams run along (the LONG way of the roof's bounding box), the beam
    lines crossing it and whether each ends here, the posts, the braces, and
    which ends of its rafter are real ends rather than joints with the next
    tile's. `drawPergolaBay` reads nothing else, so `computeStructSpriteSpec`
    keys on `JSON.stringify(pergolaFrameAt(x,y))` and identical bays share a
    sprite: measured, two pergolas of 279 bays bake **9** distinct sprites. A
    pergola is the 4-connected run of tiles sharing one material and height;
    `pergolaRegions()` floods them once per `pergolasRev` (a revision of its
    own in `LAYER_CACHES`, the pots rule — keyed on `sceneRev` it would rebuild
    on every stamp of a planting drag) plus map identity and plot size. One
    function serves the garden, the tray chip (`drawPergolaArt` builds a 5 x 4
    one through the same `pergolaFrameIn`), the plan sheet, the materials list
    and the climber rule, so none of them can disagree about where a post is.
    Each member is a BOX in real inches projected through the camera's axes:
    its long face is whichever side looks toward the camera, lit when that face
    looks left (the upper-left light every structure here uses), and a segment
    draws its end face only where the frame really ends, so a rafter crossing
    three tiles is three sprites that read as one member. Inside a bay posts,
    braces and beams paint far to near and the rafters last. A bay costs ~3.5us
    to draw procedurally and ~0.5us to look up its frame.
    **Laying one.** It drags CORNER TO CORNER (`TOOLS.pergola.rect`, a
    `toolDrag.rect` in input.js that paints nothing until pointerup,
    `finishPergolaDrag`), and a TAP lays a whole one `PERGOLA_TAP_TILES` (7,
    10.5 ft) square centred on the tap, the way a tap with a bench lays a
    bench (`tapPergolaAt`). A footprint is laid WHOLE or not at all
    (`pergolaRectBlocker`) and the refusal names what is in the way: a pergola
    with a fence through it would come out with a hole and posts round it.
    Tapping an existing pergola restyles the WHOLE roof to the armed material
    and height (`restylePergolaAt`), because restyling one bay splits it into
    two frames. While dragging, `drawPergolaGhost` shows the footprint (red
    where blocked) and the translucent frame it will build; hovering shows the
    footprint a tap lays, or outlines the pergola a tap would restyle.
    **What stands under it** (`pergolaBlockerAt`, both directions): paving,
    beds, lawn, plants, bulbs, pots, seating, lights, boulders, water features
    and pets all may. A building or doorway, water, a fence line, a climbing
    frame (its posts are the climbing frame), a tree (it would grow through the
    roof) and a fire pit (fire under a timber roof) may not.
    **Climbers: anywhere on the roof.** `supportAt` returns the pergola for any
    of its tiles, and a climber planted on one PINS a post at its foot
    (`pergolaFrameIn`'s `pin`, `pergolaVineAt`) — under the beam where the tile
    carries one, otherwise standing up to the rafter — so a wisteria may go
    anywhere and reshaping the roof can never leave it climbing nothing. Only a
    tile where a post stands is closed to other planting (`open` on the
    support); the rest of the roof is open ground. On a pergola the climber
    branch of `drawPlant` (`onPergola`) twines up the post `climberRenderDetail`
    hands it as a screen offset and spreads over the rafters in a disc, with
    the lower third of the leaf and flower passes landing on the post.
    It does not shade: `LAYER_CACHES` names a pergola as its own example of a
    layer that must not silently leave the shade map stale, so leaving `shade`
    out is a statement — a tree is the only thing in this app that casts any.
    Erasing a bay takes its climber, for the reason lifting a support or a pot
    takes its planting. The planting list bills it as a thing you BUY, one per
    roof, named by material and height with its footprint and post count on the
    sub-line ("10.5 x 13.5 ft, 4 posts"); it was billed by the foot like a fence
    while it was one, which quoted a 10 ft square pergola as 74 ft of something.
    **Festoon string lights** (`PERGOLA_LIGHTS`, draft `lights`; `FESTOON`,
    `festoonRunIn`/`festoonRunAt`/`festoonLine`, world.js; `festoonGeom`,
    draw.js; 0.9.148) are a property of the ROOF: `pergolaRegions` gives each
    region `lights`, lit if ANY bay is, because half a roof of festoons is
    nobody's design and a roof laid in two strokes is one roof. A string hangs
    across the span on every `FESTOON.EVERY`-th rafter (evenly spaced stops,
    `info.festB`, so both ends of the roof get one), from edge beam to edge beam
    in one parabolic swag, a bulb every foot. A bay draws only its own piece of a
    string, and the bulbs sit at fixed places along the WHOLE run, so none is
    lost or doubled at a seam (a test sums them); the run (`[ri,nR]`) joins the
    frame in the sprite key, and `lit` reaches `drawPergola` so a bulb is a warm
    lamp at night and clear glass by day. A tap with the pergola armed lights or
    unlights the whole roof (restyle compares `lights` too); the eyedropper takes
    the roof's lights, not the bay's. The planting list orders the string by the
    foot along the curve, in runs, with its bulb count (one line, "Festoon string
    lights"), off `festoonLine`, the definition the drawing reads.
    The plan sheet draws it the way an overhead structure is drawn: the roof's
    edge dashed, rafters fine, beams heavier, posts solid. Measured:
    `measureStructBoxes` 0 escaping, `verifyStructureSprites({rot:true})`
    0.18-0.34% of pixels at the four rotations with nothing clipped.
    A selection carries a pergola only when the WHOLE roof is inside the
    marquee (`selectionRoofs`); a cut roof stays put and the move's toast says
    so, since splitting it would leave two frames. Known limit: a climber
    still cannot be planted into PAVING under one, because a plant cannot be dug
    into gravel — the answer is a container under the frame (§12b).

12g. **Fire pits** (`FIREPIT_STYLES`/`FIREPIT_FINISHES`/`FIREPIT_SIZES`,
    `firepitDims`, `firepitMasonry`, `drawFirepitArt`; Sep 2026) — rebuilt as a
    solid at real size. It had been three ellipses stacked two pixels apart: no
    height, no material, no inside — the last hardscape object still drawn as a
    DIAGRAM beside pots, seats and water features that stand at real size. It
    also positioned itself through `footprintScreenPoly`, i.e. the corner
    lattice, so it sat a whole tile off its own footprint at rot 2 (§10's trap;
    the boulder had it too, and was rebuilt the same way — see §15).
    **Three axes, the water feature's (§12d).** The STYLE is how it is built and
    `form` names the drawing branch — `masonry` (stacked stone, brick, concrete
    block), `ring` (steel), `bowl` (a fire bowl on legs); the FINISH is what it
    is built in — Fieldstone/Limestone/Bluestone/Sandstone,
    Red/Tumbled/Buff/Charcoal/Whitewashed brick, Grey/Tan/Charcoal block,
    Black/Corten/Stainless steel, Cast Iron/Copper/Corten bowls; the SIZE is the
    shape and outside dimension it is sold at. A style names its finishes in its
    own order, the first being its default, and switching SNAPS: a charcoal brick
    pit switched to block stays charcoal, a corten ring switched to a bowl stays
    corten. Only the bowl narrows the sizes — round, to 36 in, because a 48 in
    bowl on legs drew as a wok on 4 in stilts and is really a concrete bowl on
    the ground. An oblong pit carries `face` (0 or 1: turning it twice is the
    same pit) and swaps its footprint the way a seat does; round and square
    pits normalise it to 0.
    **A record saved before styles existed resolves to stacked FIELDSTONE at
    the same size and footprint** — fieldstone is first because it is the grey
    every pit was drawn in, and the same footprint because a pit that grew on
    reopening would stand on whatever is planted beside it. A test pins both.
    **Everything is laid out in the pit's own frame** (u, v, z in inches,
    through `fpProjector`) and decided before anything is culled to the side
    facing the camera: `fpUnitRng` hashes a unit's course and index rather than
    counting draws, and `firepitFireLayout` is a pure function of the record and
    the seed (tested camera-independent), so turning round a pit never
    reshuffles a stone or a log. Masonry is laid in running bond from
    `firepitMasonry`'s own count — a ring closes on a whole number of units,
    opening its joints a touch rather than cutting one at the back — and stone
    from the seed, courses and stones of uneven size; a unit cut by the
    silhouette keeps its straight edge on that side, or the pit's outline gets a
    notch knocked out of it. Faces shade by `fpLight`, the upper-left light
    `isoBox` and the pots already use.
    **The opening is the occlusion.** Under this projection a point inside the
    pit and below the rim is visible exactly when it projects inside the
    opening's outline, so everything in there — far inner wall, bed, coals,
    logs — is drawn through that clip (`fpClipOpening`), extended straight up
    because nothing of the pit can hide a flame above the rim.
    **The bed is filled up toward the rim** (`firepitDims`: the rim-to-bed depth
    is at most ~0.72 of the opening's half-width), the way a built pit is filled
    with gravel under its fire: from a gardener's eye height the near rim hides
    anything deeper, and the first cut — the bed at the pit's foot — was a pit
    whose fire nobody could see. A test asserts the bed's centre projects inside
    the opening for every style and size. A small pit takes a thinner wall
    (at most 40% of its half-size) rather than closing up its own opening.
    **The cap is laid in tapered units with tight joints, brick included.** A
    real rowlock keeps each brick's width and leaves a wedge of mortar opening
    toward the outside; drawn that way a 36 in cap was more joint than brick —
    a sunburst, not a coping.
    **Day and night are two drawings**, reached through the `lit` flag every
    structure sprite key already carries (`drawStructEnt` passes it on): by
    night a bigger fire, sparks, the inside lit and a steel ring's vents
    glowing; by day the fire burns at `FP_DAY_FLAME` (0.7) of that height — a pit
    that reads as a fire pit at noon without a bonfire in a summer border. Smoke
    was tried by day and dropped: over the dark interior it read as a stain.
    `drawFirepitGlow` lays the SAME tongues again in screen blend after the
    dusk pass (a glow round a dimmed flame reads as a lamp), centred on the fire
    rather than the footprint — a bowl holds it 16 in up — and its radius is
    capped at 180, inside `FIREPIT_GLOW_REACH`.
    The sprite key gains `tileSeed` (the stones and logs are seeded — a
    boulder's rule). The box is measured: across every style, size, turn,
    season and day/night at all four rotations the tallest drawing (a bowl's
    night fire) reaches 55px over the footprint's top vertex, and the box leaves
    ~18px over that and ~12 either side. `measureStructBoxes` 0 escaping;
    `measureFootprintCentres`, which now covers fire pits, worst 0.5px;
    `verifyStructureSprites({rot:true})` **0.75%** of pixels against a
    **4.86%** procedural control (the camera nudged a third of a pixel), nothing
    clipped.
    **Cost.** A procedural draw is 0.5-1.4ms (a 48 in brick pit is the worst) —
    five to ten times a tiered fountain, most of it the fire and the interior —
    and it is paid once per bake: six pits in the demo garden cost **0.01ms a
    frame** together, and the night glow 0.14ms a pit. The tray chips and the
    brush swatch go through `drawFirepitChip`, which keeps the fitted bitmap per
    draft and size (a pure function of the draft, so it cannot go stale): the
    fire pit page builds in 14ms cold and 6ms warm, the water feature page's
    figure. Both used to be hand-drawn copies of the old ellipses.
    **Both documents follow.** The plan sheet draws each pit TO SCALE with its
    wall tinted by the finish — it drew a fraction of the tiles claimed, so a
    24 in and a 36 in pit were the same circle (both claim 2x2). The planting
    list splits a line by `style|finish|shape|size` (`face` is how it is
    turned, not what you order) and its sub-line is the masonry take-off from
    `firepitMasonry` — the count the drawing lays: bricks with the cap, wall
    blocks and caps, natural stone by the wall-face area it is quoted in; steel
    and bowls say nothing, being one thing you buy. Labels name the material in
    the reader's units and in ASCII, because they reach the CSV: "36 in round
    tumbled brick fire pit", "36 in corten steel fire ring", "24 in copper fire
    bowl", "61 x 122 cm rectangular grey block fire pit".
    The guidebook's focal demo had asked for `size:36` — not a size id — and
    silently drew the 24 in; it now places a 36 in tumbled brick pit through
    `drawFirepitArt`, off the stage's own axes, without borrowing the camera.

12h. **Boulders and rocks** (`BOULDER_FORMS`/`BOULDER_TYPES`/`BOULDER_STONES`,
    core.js; `RK_SHAPES`/`boulderRocks`/`rockMesh`/`paintRock`/`drawBoulderArt`,
    draw.js; 0.9.63) — rebuilt as SOLIDS at real size. A boulder was two flat
    seeded 12-gons a few pixels apart: a pebble seen from directly above, the
    same from every side, no height, one grey per type — and two pairs of types
    (small1/round1, small2/medium2) differed only in that grey and drew as the
    same rock under two names.
    **Three axes, the fire pit's.** The TYPE is form and size together (22 of
    them, because the footprint is a fact about both): Rounded 12 in to 5.5 ft
    plus two Long ones, Angular (quarried, fractured into planes), Ledge (a low
    stack of beds, flat-topped — the sitting stone), Standing (a tapering, leaning
    upright stone to 5 ft), Grouping (3 or 5 rocks set as a scalene triangle, one
    big and the rest falling away, as rocks are grouped — never a row), basalt
    Columns (one, or three nested as a honeycomb) and Dressed blocks. The STONE —
    fieldstone, granite, limestone, sandstone, basalt, slate, moss rock, river
    rock — is colour, grain and marks; each form names the stones it really comes
    in, in its own order (no river-rock ledge, columns only in basalt), and
    `boulderStoneFor` SNAPS rather than resets. `face` (0-3) turns it: a long or
    oblong stone swaps its footprint like a seat, and on a square one it is how
    you choose which side of the stone shows — what a landscaper does when
    setting one. **Every shipped id keeps its footprint** (a rock that grew on
    reopening would stand on the planting beside it); a stoneless record is
    fieldstone, the grey every boulder was drawn in (a dressed block granite).
    **The drawing.** Each rock is a shell in its own frame — u along its width, v
    its depth, z up, in real inches (the fire pit's frame) — built as rings from a
    PROFILE (`RK_SHAPES`: height fraction, radius fraction per ring) with
    low-frequency harmonic noise round each ring, per-point jitter, a twist so
    facets do not line up, a tilted top and, for a standing stone, a lean; then
    RESCALED to exactly its stated width, depth and height. That rescale is what
    makes `boulderReachUp` a bound rather than a guess, so `structDrawBox` grows
    the box by a stone's real height (a 5 ft standing stone ~80px over its tiles,
    a pebble not at all) while the sides stay inside the diamonds — a type's
    width fits its footprint, and a test holds every shell, seed, facing and
    rotation to both. The shell is projected through `turnAxes(axes,face)` and
    `fpProjector`, back faces dropped by `solViewDir` (the seats' test), the rest
    painted far to near over an UNDERLAY of all of them (the seam between two
    antialiased fills otherwise shows the ground through the stone), shaded under
    `RK_LIGHT` — fpLight's upper-left light, fixed to the SCREEN — on a per-stone
    14-step ramp. A weathered stone takes most of its shading from its CORNERS
    (`smooth`, area-weighted vertex normals): shaded face by face, its rings of
    equal height read as the courses of an igloo. A ledge is stepped beds whose
    narrow up-facing set-backs catch the light; that, not a texture, is what
    reads as layered stone.
    **Hidden faces, measured not assumed.** A stone is not convex — a lump, a
    ledge's set-back beds — so a face can turn toward the camera and still be
    behind the stone. The fill order covers it; the marks and the outline, drawn
    after, do not, and showed through as wire across a ledge's top. A face whose
    screen centre lies inside a NEARER face is flagged hidden (bbox-prefiltered;
    on a convex shell no two visible faces overlap) and gets no marks, no snow and
    no outline. The outline is every edge with a visible face on one side only,
    one stroke. **Snow goes on last**, over the marks and an underlay of its own,
    only on faces facing up and standing clear of the ground; laid face by face
    onto dark stone the seams showed and the cap was igloo panels again.
    **Marks are laid out in the rock's frame, per face, from that face's own
    random stream** (`fpUnitRng`), so a crack keeps its course and a lichen patch
    its place as the view turns: bedding planes dipping with the top, cracks
    wandering down from near the crown, grain flecks, limestone pits, lichen on
    upward faces, moss (seasonal colour) on the moss rock's tops and shaded foot —
    all batched one fill per colour, density by area.
    **Cost, measured** (`dev/boulder-review.html?bench=1`, headless Chrome's
    software raster, the pessimistic case): 0.08-0.5ms a procedural draw, a
    five-rock grouping ~0.7ms, against 0.04-0.08ms for the old blobs. It is paid
    once per SPRITE BAKE — every boulder is in `SSPRITE` — so a frame pays a
    blit: 60 boulders on screen measured **0.65ms a frame together (11us each)**
    with `drawProfile`, and `verifyStructureSprites({rot:true})` 0.09% of pixels
    at all four rotations against a ~1.3% procedural control, nothing clipped,
    22 types in 1.4MB. Three things keep the bake cheap, each found by profiling
    rather than guessed: the shells are CACHED (`boulderMeshes`, keyed on type,
    smooth stone and seed — never camera, season or zoom — a seventh of a draw),
    a small stone takes fewer points and a four-ring `pebble` profile, and a
    grouping's rocks take a one-fill contact shadow under one soft group shadow.
    Batching the face fills by colour was built, measured at NOTHING (35 fills
    are 0.027ms; half the draw was an O(F^2) overlap test the batching needed)
    and removed. **The structure cache now has a re-bake time budget**
    (`SSPRITE.BAKE_MS` 4ms, PSPRITE's rule one cache over): a re-bake that has
    its own stale sprite to show waits for a frame with time, on the live canvas
    only, so a zoom settling over a rock-heavy garden lands over a few frames —
    measured 24 / 22 / 12 re-bakes at ~4ms each for 58 boulders, where it would
    have been one frame. A miss never waits; a photo never waits.
    **Both documents follow.** The plan sheet draws each rock TO SCALE in the
    outline of the very shell the garden draws on that tile (its standing ring,
    turned by `face`), tinted by its stone — it drew a tile-fraction ellipse.
    The planting list splits by `type|stone` (`face` is not something you order)
    and its sub-line is what the stone WEIGHS (`boulderWeightLb`: the whole stone
    including the buried third, by form and density, "about 1,500 lb each, 3
    tons in all"), because a quarry quotes by the ton; `fmtWeightLb` is pounds then
    US tons, or kilograms then tonnes. Labels are ASCII for the CSV:
    "Fieldstone boulder (34 in)", "Granite standing stone (5 ft tall)",
    "Basalt columns (set of 3)", "Moss rock grouping (5 rocks)".
    The tray page is Form / Size / Stone / Facing, every chip the stone itself
    through `drawBoulderChip` (cached per draft, the fire pit chip's pattern),
    which also became the brush swatch — it was the tinted-tile-and-initial
    fallback. `measureStructBoxes` and `measureFootprintCentres` cover every type
    at four facings; a rock is honestly lopsided, so the centring check compares
    the ink with the mesh's own projected centre (`lop`) rather than assume
    symmetry. `dev/boulder-review.html` shows every type at four rotations beside
    its chip (`?view=sheet`, `?view=stones&only=<type>`, `?season=`, `?face=`,
    `?ground=`, `?bench=1`).
    **A stone keeps its shape when it moves** (0.9.64): the record carries the
    `seed` its shell is built from (`boulderSeedAt`), so Select's move, turn,
    duplicate and Copy/Paste area all land the SAME stone — and a moved stone
    keeps its sprite key, so nothing re-bakes. It was the origin tile's seed read
    at draw time, so dragging a rock two tiles made it a different rock. A record
    saved before this has no seed and still draws from its tile;
    `selectionPayload` stamps that tile's seed onto it the moment a selection
    picks it up, so an old stone survives its first move too. A NEW stone gets a
    fresh seed (`newBoulderSeed`) rather than its tile's — tied to the tile, a
    stone moved away and another placed on the spot came out an exact twin;
    restyling a stone in place keeps its seed, and the draft never carries one,
    so the eyedropper copies a stone's kind and never its shape. A duplicate IS
    a twin, deliberately: the drag ghost shows the record it carries, and a copy
    that landed as a different rock from the one previewed would read as a bug —
    Turn shows it another way round. The guidebook's props never move and keep
    the tile seed.
12i. **One occupancy rule for solid objects** (`solidBlockerAt`, commands.js;
    F08). Fences, lights, fire pits, water features, climbing frames, boulders,
    pots, seats and ornaments (§12j) never share a tile, and every placer asks
    this one function rather than its own hand list -- the lists had drifted, so
    pot-then-fence worked and fence-then-pot was refused. What may share: a pet
    claims nothing (it keeps itself off solids; nothing refuses a cat), and under
    a pergola roof lights, pots, seats, boulders, water features and every
    ornament but the 7 ft feeder pole stand while a fence, fire pit or climbing
    frame do not. Water paint skips pots, seats, ornaments and
    pergolas too (F09); erasing a fence takes its climber as a support does
    (F11). A grade-level `{h:0,w}` record keeps its wall while a lower neighbour
    remains, is erasable by the record rather than its height, and
    `tidyGradeWallsAround` drops it once the hollow it faced is gone (F14, F15).
    **Every solid placer's check is `footprintBlocker`** (commands.js, 0.9.149),
    which returns WHY as well as whether (`off`, `building`, `water`, `shore`,
    `solid` naming the piece in the way, `roof`, `plant`, `strand`), and
    `blockerText` says it; `canPlaceX` is `!xBlocker`. Each placer had its own copy
    of the same five checks and its own vague refusal ("No room for that here").
    A pet keeps off solids through `solidBlockerAt` too, a gate opening excepted:
    its own list missed pots, seats and climbing frames, so a cat went in a pot.
    **A tap restyles a piece from ANY of its tiles** (`SOLID_TAP`, `tapSolidTool`):
    the record lives on one corner tile, which at some rotations is the far one,
    and a tap elsewhere on a bench with a new finish armed was refused. A lawn tap
    asks `terrainBlockedByPlant`, the rule placeTerrainAt applies, so it lays lawn
    over a planting as a drag does and says "Long meadow laid", not "Soil bed dug".
    **Landscape labels are sentence case and carry no units** (the audit of
    0.9.149): "Cedar privacy", "Stone water basin"; a proper noun goes in `noun`
    ("Adirondack chair"). Sizes are said through the formatters (`fenceLabel`,
    `potSizeText`, `seatSizeText`), never typed into a label ('Garden Bench 4 ft',
    `6'`, '18 in' all printed imperial in a metric garden). Composite names go
    `lowerFirst(label)` into a sentence and `cap()` to start one (both core.js); the
    planting list uses the same label builders as the toasts. A piece sold in two
    sizes is one chip with a Size row (`family` on SEAT_TYPES and ORNAMENTS). Every
    Hardscape and Decor page orders its rows what it is, material or finish, size,
    facing; built things say "Material", bought objects "Finish". The app's copy is
    British ("colour", "aluminium"): keep the landscape tables to it.
12j. **Garden ornaments** (`ORNAMENTS`/`ORNAMENT_FINISHES`/`ORNAMENT_GROUPS`,
    core.js; `ornamentBuild`/`drawOrnamentArt`/`ornPaintBall`, draw.js;
    `placeOrnamentAt`, commands.js; `drawOrnamentChip`, tray.js;
    `drawPlanOrnament`, io.js; 0.9.143). The decor a planting is planned AROUND
    that is neither furniture nor water, chosen by an audit of what was missing:
    **focal points** (an 18 in and a 30 in stone sphere, an armillary sphere, a
    sundial, a gazing ball, a kasuga stone lantern), **for wildlife** (a bird
    feeder pole, a nest box on a post, an insect hotel) and **the working
    garden** (a rain barrel, a 1 cu yd compost bay). Each is the ornament one of
    the app's garden styles is planned around -- the lantern for Japanese, the
    hotel, feeder and nest box for Pollinator and wildlife planting, the barrel
    for a rain garden, the gazing ball for Cottage, the armillary and sundial for
    Formal -- and the sphere is the commonest sculpture set in grasses. **Dropped,
    with reasons** (so nobody re-audits them): figurative statuary (unreadable at
    ~40px, and spheres plus standing stones cover sculpture); wind chimes, rain
    chains and bat boxes (they hang from eaves, trees or walls the app does not
    model); signage (illegible at garden scale; the plan's codes do that job);
    stepping logs (a ground material, and stepping stones exist); raised timber
    planters and obelisk planters (Terrace with a timber wall, containers and
    supports cover them); arbours and gazebos (the arch and building
    footprints); cold frames, potting benches, beehives, hedgehog houses
    (kitchen-garden or specialist); hanging lanterns (Lighting has lantern posts).
    **The water feature's shape exactly** (§12d): one keyed layer `game.ornaments`
    (`"x,y"` origin -> `{kind,finish,face,t}`), a row per piece with real
    `wIn`/`dIn`/`hIn` and the finishes it is really made in IN ITS OWN ORDER (no
    cobalt lantern; `ornamentFinishFor` snaps), a footprint by the seat's
    rounding (everything 1x1 but the large sphere and the compost bay, 2x2), a
    `face` that a quarter turn swaps, and `turns` naming the pieces a Turn chip
    changes. One tool, `ornament`, with a card and a page of its own on the
    **Features** tab (0.9.153; it was laid out flat on Decor), in the pots' idiom: every piece on that page under its group's heading,
    the Finish and Facing rows unfolding once one is armed. Placement is the
    seat's: lawn, a bed or paving, never water and never a planting, through
    `solidBlockerAt` both ways (`SOLID_PLACERS` in the F08 test carries it); the
    one rule of its own is the roof -- `ORNAMENT_ROOF_IN` (72 in), so the 88 in
    feeder pole is refused under a pergola and a pergola over it
    (`pergolaBlockerAt` 'tall'), in a selection move too. Erase (Landscape),
    Pick (to its page on Features), selection move/turn/copy/paste (one row in
    `SEL_LAYERS` and `SEL_FOOTPRINTS`), the sweep report, saves and the import
    validator all come through the tables those already read.
    **The painter is the seat's** (§12b): every part laid out in the piece's own
    frame in real inches, +v its FRONT (the side a nest box's hole and a bee
    hotel's cells face), projected through `fpProjector`; boxy parts are solids
    put in depth order by `solPaint`. Two opt-in hooks were added to the solid
    painter for what is ON a face: `s.face(ctx,P,i,n)` in `solDrawHex` (i is the
    SOL_FACES index, so +v is 4) and `s.side(ctx,Pc,D)` in `solDrawCyl`, each run
    in that solid's own depth slot -- the lantern's windows, sun and moon, the
    hole, the hotel's six kinds of nest (`ornHotelCell`), a barrel's staves,
    hoops, inlet and tap (drawn only when the tap faces the camera), a sundial's
    hour lines. Seats and boulders carry neither hook and draw call for call as
    before. What is not a solid -- a ball, an armillary's three rings (stroked
    back halves, then the polar arrow, then the front halves, by depth along
    `solViewDir`), a gnomon, a feeder's crook -- is drawn after the solids it
    stands ON. **A ball is drawn halfway to round** (`ORN_BALL_ROUND`): the
    honest projection makes it 1.3x wider than tall, because height here is
    drawn at ~0.68 of a true view, and a ball that shape reads as a cushion. A
    gazing ball is a mirror -- sky above a horizon that curves down at the rim,
    the season's own grass below it, a hard sun spot. **Nothing reads the camera,
    the clock or the tile seed**: these are made things, so two of a kind share
    a sprite (`'D|'+structRecordSig`) and a moved piece keeps it. The chip
    (`drawOrnamentChip`) fits `ornamentArtExtent` -- the piece's stated box plus
    the shadow's reach, inside which `ornamentBuild` keeps every part (a test
    walks every piece, finish, facing and season through a recorder) -- and a
    tall piece names `chipTop` to show the top, where what it is lives.
    **Documents**: one line per piece and finish on the planting list
    ('Ornament'), its sub-line what you would ask a supplier for
    (`ornamentTakeoffText`: a sphere's diameter, a barrel's 55 US gal / 210 L, a
    compost bay's cu yd, else its height); on the plan each is drawn TO SCALE in
    its own plan outline with one mark (`drawPlanOrnament`). **Measured**
    (0.9.143, headless Chrome, software raster): `measureStructBoxes` 0 escaping,
    `measureFootprintCentres` within 3.8px (the worst case is an existing boulder),
    `verifyStructureSprites({rot:true})` 0.157-0.198% of pixels with nothing
    clipped over all 30 piece-and-finish combinations; a procedural draw (one per
    bake) 0.10-0.62ms, the insect hotel dearest, against seats' and boulders'
    0.08-0.5; and `drawProfile` put 30 on screen at **0.22ms a frame together,
    7.3us each**. `furnishGarden` now scatters 8 one-tile ornaments after
    everything else it lays, so perfBench gardens include them and the earlier
    pieces land where they always did. `dev/ornament-review.html` shows every
    piece at four rotations on its own tiles beside its chip (`?only=`, `?rots=`,
    `?fin=1`, `?season=`, `?face=`, `?sheet=1` for every finish, `?bench=1`).
13. **Storage** — async `sGet`/`sSet` over IndexedDB, with a localStorage
    fallback when IndexedDB is unavailable. Worlds
    are named slots: `hortus:worlds` is the index `[{id,name,ts,gw,gh,stamp,sum}]`
    (`stamp`: the two-tab check, under Known constraints; `sum`: what the lists
    show, `worldRowSummary` — plant count, season, schemes, and a daily attempt's
    date, done and title — written by EVERY writer of a row from the garden in
    hand, so Your gardens and the daily screen need not read every garden.
    `backfillWorldSummaries` reads rows from before 0.9.129 once and writes theirs;
    bump `WORLD_SUMMARY_VERSION` if the fields change and they are re-read once),
    each save lives at `hortus:world:<id>` (built by `buildSaveBlob()`; layer maps from `GAME_LAYERS` +
    the optional `schemes` block of §13a +
    gw/gh + rot + `siteNorthDeg` + houses + building polygons + name + `wv` walkway flag + current path/bed/water
    material choices, hardscape/light drafts, and the per-garden `discovery`
    lens). `hortus:plant-collections:v1` holds device-local Favorites and named
    palettes separately, so they can be used in every garden without changing a
    garden's plant criteria. The old single `hortus:solo` key
    migrates into the first slot once. Older saves with only `grid` load
    square; 13x13-era saves recenter from (6,6). Edits autosave after 750 ms of
    quiet even while the clock is paused; day change, quit, and backgrounding
    also save. Sharing is file-based: `shareCurrentGarden` exports the live
    garden inside a small envelope, including edits that could not reach
    storage. `importWorldFile` validates it with `gardenFileProblem` before
    installing a fresh local slot. Nothing syncs in the background.
    Retired plant identities are canonicalized through `PLANT_REF_ALIASES` on
    load in the active plant/bulb maps, every inactive planting scheme, and the
    device-local Favorites/palettes. Alias sources are retired keys only; a
    canonical target must never itself be an alias source, so migration is
    idempotent and does not need a save-version branch.
13a. **Planting schemes** — several plantings over one shared site plan, so a
    designer compares schemes instead of forking gardens. `SCHEME_LAYERS`
    (`['plants','bulbs']`, world.js) is the per-scheme subset of `GAME_LAYERS`;
    everything else is shared. `game.schemes` is `[{id,name,t,plants,bulbs}]`
    and `game.schemeActive` names the live one. **One invariant, mirrored in the
    save blob: the ACTIVE scheme's maps live in `game.plants`/`game.bulbs` and
    never in its list entry** (which holds `null`); `stashActiveScheme()` is the
    only writer of a scheme's stored maps. `ensureSchemes()` keeps runtime at
    ≥1 scheme; `activateScheme(id)` stashes the outgoing scheme, adopts the
    incoming one, and calls `markModelChanged()` **but deliberately not
    `markGroundChanged()`** — shared layers did not move, so the ground bake and
    terrain region trace stay valid and `sceneStale`'s map-identity check
    (renderer.js) does the invalidation for free, with no new cache key.
    Commands live in commands.js: `switchScheme` (resets the selection, which
    owns the outgoing scheme's plants), `cycleScheme`, `schemeAtIndex`,
    `createScheme(copyCurrent)`, `renameScheme`, `deleteScheme`. Switching is
    navigation, not an edit, so it pushes no undo snapshot.
    **Storage** is additive: `blob.schemes` is `{active, list}` where the active
    entry omits its maps because they are already at `blob.plants`/`blob.bulbs`,
    exactly where they have always been — so `drawWorldThumb`, `worldSaveMeta`,
    the import validator, `loadSolo`'s `GAME_MAPS` loop, `duplicateWorld` and
    `shareCurrentGarden` all work untouched, and an older build just sees the
    active scheme. Below two schemes the key is omitted entirely, so ordinary
    gardens save byte-for-byte as before. `serializeSchemes`/`restoreSchemes`
    (io.js) are the pure two halves — `restoreSchemes` is synchronous precisely
    so it is testable without awaiting `loadSolo`. Inactive maps get
    `compactSoloMap` on write, since they are never re-loaded-and-compacted
    while idle and would otherwise accumulate tombstones forever.
    **Undo** is one shared stack; `snapshotState()` tags each snapshot with
    `scheme`, and `applySnapshot` re-enters that scheme before restoring layers.
    Without the tag, editing in A, switching to B and undoing silently
    overwrites B with A's plants. Per-scheme stacks were measured at ~73MB heap
    on a quarter acre (and ~491MB at max plot), and cloning every scheme into
    each snapshot would multiply an already-2.5ms per-pointerdown cost, so
    neither is affordable — the tag is a string.
    **Storage budget**: a planted tile is ~53 bytes; per-scheme cost is 21.9KB
    (classic 46ft) to 108KB (quarter acre, realistic) of JSON, against 50.4KB of
    shared layers and a 928KB `UNDERLAY_DATA_LIMIT` site photo that N schemes
    share rather than multiply. `MAX_SCHEMES` is 6 and `saveHasRoomForScheme`
    preflights `SAVE_BUDGET_CHARS` (2.4M, half of iOS Safari's ~5MB counted in
    UTF-16) so creation is refused before the work, not after. This is where
    schemes differ from **Duplicate garden**, which stays useful for forking
    into a genuinely separate project: duplicates copy the whole blob including
    the photo (3 duplicates of a photo-calibrated quarter acre = 3,259KB vs
    1,303KB for 3 schemes), fork the site plan so moving a patio means moving it
    three times, and can only be compared by quitting to the worlds list, which
    loses camera, zoom, rotation and season.
    **UI**: creation lives in the Garden Menu (`#btnSchemes` → `#schemeScreen`,
    beside Plant filters); switching lives on `#schemeChip` in the top bar,
    which is `hidden` until a garden has a second scheme — `.hud-top` is tight
    enough that the season box already `flex-shrink`s to fit 360px, so a
    permanent chip would cost every single-scheme garden width it does not have.
    Below 360px the chip drops its name and keeps the index. `syncSchemeChip` /
    `renderSchemeMenu` (tray.js) hang off `syncTopTools` and follow
    `renderLayerMenu`'s fixed-dropdown pinning; `game.toolMenu==='schemes'`.
    Desktop A/B is `[` / `]` to cycle and `1`–`6` to jump (input.js).
14. **Export / planting list** — `exportRows()` tallies planted tiles per
    species (plants + bulbs) and converts to real quantities
    (`ceil(tiles × TILE_IN² / space²)`) plus bed area; `openExport()` renders
    the overlay table, `exportCsv()` downloads it. **The table's area total is
    the planted GROUND, each tile once** (`plantedGround`, 0.9.208): a bulb
    shares its tile with the perennial over it, so the species' areas add up to
    more than the beds hold (36,554 sq ft of planting on 30,742 sq ft of bed in
    a 16,000-plant garden). The rows are unchanged, and where tiles are shared
    the note under the table says how many. `hardscapeRows()` builds a
    second table beside it, **Surfaces & hardscape**, because those things are
    bought by the item, by the foot or by the roll, not by area at a spacing.
    **It is a materials take-off, and for a long time it left out most of the
    materials** (Sep 2026): it billed lawn, edging, retaining wall, containers,
    seating and water features, while the FENCE — usually the biggest single
    line in a build — the PAVING, which nobody can order without a square
    footage, and every fixture you buy one of were absent. Turf area went in
    (§11f) because a garden that is two thirds grass came out of here with no
    mention of the surface it is mostly made of; the gravel path beside that
    lawn had exactly the same problem, one material over. It now also carries
    paving, bed and water area, fence footage, gates, pergolas (one per roof,
    with its footprint and post count, §12f), fire pits (split by what they are
    built in, with the masonry take-off — bricks, blocks, or natural stone by
    face area — on the sub-line, §12g), boulders (split by stone, with what each
    weighs on the sub-line, §12h), supports and
    lighting, the last split by FINISH the way a container's colour splits it. Three units, and which one a thing takes is a fact
    about the thing: **area** for a surface, **feet** for a run, **count** for a
    thing you buy.
    Four rules it has to keep. **A gate is billed as an ITEM, not as fence**:
    `fenceRunFeet` skips gate tiles (billing them sells panels to stand in a
    doorway) and `fenceGateOpenings` bills only the LEADING tile of a run, since
    a contiguous run of gate tiles is ONE opening (`fenceGateSpan`) and counting
    tiles sells three gates to somebody who drew one. Unlike a wall a fence
    needs no contour trace — a tile is simply one 18in section of panel, where a
    wall's faces double-count a diagonal step and count a far side you build
    once. **A loose surface also quotes its VOLUME** on the row's sub-line,
    because a cubic yard of gravel is what a supplier sells; `depth` in the
    material table is what says a surface is loose, and its ABSENCE is the safe
    default — a new material with none is billed by area, never by an invented
    yardage. Asking the table rather than writing `id==='brick'||id==='paver'…`
    is the `brushTrayCatForTool` lesson: a chain duplicating a table is missed
    by every row added after it was written. **A garden PET stays off it**, the
    same product rule that keeps it off the plan sheet. And **the row's `n` is
    the magnitude in the app's own units** — square feet and feet whatever the
    units preference says (§18), so a metric gardener is never quoted a
    different quantity; it is also what the sort reads, where the old
    comparator subtracted formatted strings and got NaN.
    **The CSV carries both sections in ONE file**, the hardscape after a blank
    line with its own header row: two programmatic downloads from one gesture
    raise Chrome's "Download multiple files?" prompt — the trap §14b documents
    and answers with a toggle, which a CSV has nowhere to put. It also no longer
    refuses a garden with no plants in it, a courtyard drawn before a single
    plant is chosen being a normal state. Print CSS in `styles.css` strips
    everything but the sheet; `.hard-note` (the sub-line) must stay
    `display:block` or it runs on from the material name.
    **Raised-bed soil is billed, and every surface is measured inside its
    walls** (0.9.152; `raisedBedSoil`, `raisedBedFillCuIn`, `surfaceSqInAt`,
    world.js). The list priced a raised bed's wall and not the soil that fills
    it. One **Soil** line, "Raised bed soil", in cubic yards: each bed tile
    above grade (a step never) filled from the ground to the underside of its
    surface layer (`BED_DEPTH_IN`, which the Bed row already bills, so nothing
    is counted twice), less what its walls stand on. A wall's top is `topIn`
    thick and stands on the tile whose face it is, so a 5 x 3 tile bed in 8 in
    brick holds 74 x 38 in of soil, not 90 x 54. It is summed a LEVEL at a
    time, because a wall stands only where its neighbour is lower: the upper
    wall of a two-tier bed stands on the lower tier's soil. A bank takes no
    room. The sub-line counts the beds (4-connected, any height), the area
    inside the walls, the depths and what is on top, and under 2 cu yd the
    bag-scale volume as well. The same wall tops now come off every SURFACE
    on the list, lawn, paving, bed and water (a terrace's patio stops at its
    coping), and off the selection estimate's bed area, which also gains the
    soil row, under the mulch depth its slider is set to. A step's tread is
    whole: it is laid over its riser. **A volume that rounds to "0 cu yd" is
    said by the bag** (`fmtVolumeFit`, `fmtVolumeBagCuYd`, core.js: cubic
    feet, or litres in metric), mulch notes included. NOT billed: fill under a
    terrace with a lawn or paved top, which is subsoil or hardcore rather than
    soil.
14b. **Design plan** — `openPlan()` draws an Oudolf-style top-down drift
    map to `#planCanvas`. `planComponents()` flood-fills contiguous
    same-species/cultivar tiles (8-connectivity) into drifts;
    `traceOutlines()` walks each drift's 4-connectivity boundary into loops
    (collinear runs merged), `buildPlanMap()` smooths them into organic
    blobs (quadratic midpoint spline + `planJitter` lattice wobble) tinted
    from `planColor`. A faint tile grid underlays the whole plot so bare ground
    reads as blank tiles. Trees → dashed canopy circles + trunk dot, the circle
    sized to `canopyRadius()` through the display lens: Today shows current
    reach, Established preview shows mature reach, and the legend says
    "Dashed = mature crown". Shrub plan blobs use `woodyRadiusTiles(P)` from
    `spread`; bulbs -> scatter rings; building footprints, house, fences/gates, paths/beds,
    edging (§11e, following the same smoothed arcs the garden strokes) and
    retaining walls (§12c) as heavier lines, title block,
    true-north arrow (rotated within the fixed plan), a plant schedule, and
    a 10-ft scale bar. `downloadPlan()` saves a 2× PNG; the plan
    also prints (own page). Empty gardens render an empty sheet, no crash.
    `docs/plan-sheet.md` is the full record — how the sheet compares with how a
    planting plan is really drawn, and what is still open.
    **A layer sets a TARGET LIGHTNESS, not a fraction to mix toward paper**
    (`PLAN_LAYER_STYLE`/`planTintAt`/`planSheetTints`/`planTintOf`, and
    `oklabOf`/`oklabToRgb`/`oklabDist`/`oklabChroma` in core.js). A fraction
    preserves whatever lightness the source happened to have, so the layer
    weight was only advisory: measured across all 554 species it left **114 of
    them (21%) within 0.03 OKLab of the paper** — Culver's Root, Snowy Woodrush
    and White Wood Aster at 0.006, a drift you cannot see at all, spread across
    39 shrubs, 30 forbs, 27 trees and 7 grasses. Structure was the worst in
    principle: its band claimed to be darkest and its lower quartile sat 0.015
    from paper. With targets it is **0 of 554** and the bands no longer overlap
    — no matrix tint is ever as strong as the weakest drift. On the review
    garden's render the ladder went 16/30/47 RGB distance from paper to
    **39/66/77**, same ordering, everything further off the page.
    **Use OKLab, not `mixHex`, for these two questions**: sRGB distance is not
    perceptual, and mixing cannot set a lightness while keeping a hue. Roughly
    0.02 OKLab is a just-noticeable difference over a large flat area and 0.035
    is comfortably two colours.
    **A SHEET's species are tinted together**, in the schedule's order, so the
    biggest planting keeps the colour its plant gave it and the small ones do
    the moving (the label-placement principle again). Across the catalog 74
    pairs of forbs sat under 0.02 and Culver's Root and Common Yarrow at exactly
    ZERO. Hue rotation alone cannot fix it — at these chromas a full 60° moves
    only ~0.03 — so lightness (±0.015, small enough that a nudge cannot invert
    a ladder whose bands are 0.05 apart) and chroma are candidates too.
    Measured on realistic mixed palettes: 14 species → 0 pairs under 0.02,
    21 → 0, 30 → 1 of 435.
    **A cream bloom has JUST ENOUGH chroma to look like a hue and carry none.**
    `PLAN_TINT_C_USEFUL` went in at 0.004 — near zero, which seemed safe — and
    was wrong for the wrong reason: every cream in the catalog points the same
    yellowish direction, so twelve white-flowered forbs passed the test, all
    landed on one hue at the chroma floor, and the separation pass had nothing
    to turn (45 of 66 pairs under 0.02, closest exactly 0.0000). At 0.045 they
    fall through to FOLIAGE, which is the honest fallback — always a real green,
    blue-green or grey-green, and it varies between species. Same set after:
    0 pairs under 0.02, closest 0.035.
    **How far a hue may be rotated depends on how much it MEANS**: read off a
    real bloom it stays within 60° so a blue aster never comes out green; a
    hue that fell through to foliage may go to 110°, which is what gives a
    sheet of white-flowered forbs anywhere to go.
    **The KEY swatch is the colour on the drawing.** It mixed 0.5 toward paper
    while a drift filled at 0.66, so the key was a different colour from the
    thing it keyed; both read one resolved tint now (13 of the review garden's
    14 match to the pixel, the 14th a one-tile shape where the probe hit its
    own outline). `edgeDrop` is checked against what the OLD strokes resolved
    to, which is the only way to keep the sheet in its own register: the old
    drift stroke landed near L 0.56 and 0.30 reproduces it at 0.555; the old
    structure stroke landed at 0.50 and 0.40 takes it to 0.405, deliberately a
    little heavier but not the 0.355 a first pass gave, which read as ink
    rather than as a plant. Side effect on the bulb sheet, reachable only with
    a lightness target: the zone went from LEVEL with the bare bed (37/37) to
    above it (47 vs 37) and the ghost from 24 to 17, so the reading order is
    finally zone over ground over ghost. Past what colour can carry it accepts
    a collision — colour is indicative on a planting plan and the CODE
    identifies. `planColor` itself is unchanged and still means "this plant's
    bloom colour", which is what the bloom calendar wants.
    **The sheet is drawn to a STANDARD SCALE** (`planScale`/`planScaleCell`/
    `PLAN_SCALES_IMPERIAL`/`PLAN_SCALES_METRIC`/`PLAN_DPI`/`PLAN_CELL_MIN`).
    `cell` used to be `max(9,min(24,floor(1000/side)))` — an arbitrary fit that
    gave a 31-tile plot 24px a tile and a quarter acre 9, so the sheet was a
    picture rather than a drawing and nothing on it could be measured except
    through the graphic bar. It now picks the most detailed standard ratio at
    which the plot AND ITS SCHEDULE still fit a portrait page, derives `cell`
    at PLAN_DPI (96) units to the paper inch, states it in the title block, and
    publishes `--plan-in` so the print CSS sizes the canvas in real inches and
    a rule laid on the page agrees.
    **The budget is the page LESS the sheet's own furniture** (`planChromeIn`,
    `PLAN_PAGE_W_IN` 7.2, `PLAN_PAGE_H_IN` 9.4). 0.8.84 constrained the WIDTH
    only and never asked how tall the finished sheet was, so a real print of
    the review garden came out 6.88 x 9.90in onto a ~9.5in printable area and
    lost the last two schedule rows and the scale bar — and a reader cannot
    tell that anything is gone. A longer schedule now pushes the scale coarser,
    which is the whole mechanism: that garden goes 1:96 -> 1" = 10 ft (1:120)
    and 9.90in -> 8.54in, the drawing about a fifth smaller, which is the trade
    (a plan that prints whole beats one drawn larger and cut off). 9.4 is
    deliberately pessimistic: Letter portrait is ~10.2in at default margins,
    but browsers print a header and footer unless told not to, and that is what
    ate the difference. **The scale bar sits in the gap between the drawing and
    the schedule** (`PLAN_SCALEBAR_GAP`), not at `H2-18` on the foot below the
    whole table — wrong on the convention, since a graphic scale belongs with
    its drawing, and the first thing a short page cuts off. **A sheet that
    still cannot fit SAYS so** (`planOverPage`), printing its real size and
    naming the way out: silently overflowing is the one outcome worth ruling
    out. Note `planGeometry(bodyPx)`'s scale DEPENDS on bodyPx, so a probe
    passing 0 gets a different cell from the real sheet — use
    `planSetGeometry`, or pass what it passes. bodyPx is the table's real
    HEIGHT rather than a row count, because a wrapped name makes a row two
    lines tall.
    **And the budget is the PAPER, not the drawing** (`planSheetWidth`, 0.8.87).
    `planScale` tested the drawing's width while `planGeometry` then added
    `PLAN_PAD_L` either side, so the margins were spent off-budget: a 27 ft plot
    claimed to fit 7.2in and produced 7.46in, a 69 ft one 7.61in. Both
    functions go through the one expression now.
    **That change would have cost two rungs, so the ladder gained the rungs it
    was missing**: with only 1:48 and 1:96 in the small range, a 27 ft plot
    missing the quarter-inch scale by a quarter inch of PAPER fell all the way
    to the eighth and lost three quarters of its drawn area. 3/16"=1ft (1:64)
    and 3/32"=1ft (1:128) are standard architectural scales, so nothing is
    invented to soften a constraint — the rungs were simply absent. Metric
    keeps its 50/100/200/500 ladder, which is the real metric convention.
    13 tiles → 1/4"=1ft (1:48, cell 36); 18 → 3/16"=1ft (1:64, cell 27);
    27 → 1/8"=1ft (1:96, cell 18); a quarter acre coarser still; metric picks
    a metric ratio (1:100 at 31).
    **The scale is always TRUE and it is the PAPER that grows**: a plot too big
    for the page at every legible scale keeps the coarsest legible one and
    produces a wider sheet, which is what `PLAN_CELL_MIN` (8px) enforces — a
    real site goes onto a bigger sheet rather than being drawn at a ratio
    nobody can read. And **a browser's fit-to-page rescales the print and no
    stated ratio survives it**, so the title block says "at full size" and the
    graphic bar stays true either way; that is why a real drawing prints its
    paper size beside its scale.
    **Labels are PLACED, not just drawn** (`planLabelPlacer`/`planLabelBox`/
    `drawPlanLeader`/`PLAN_LABEL_PAD`/`PLAN_LABEL_RING`/`PLAN_LEADER_MIN`).
    A label is measured, tried at its anchor, and on a collision moved outward
    to the nearest free spot with a LEADER LINE back — the convention for a
    label that will not fit inside its own shape. Candidates step vertically
    first, since a drift is wider than it is tall on this projection and there
    is more clear paper above and below a shape than beside it. Shrub codes go
    down in the DRAWING pass and cannot move, so `drawShrubPlan` records its
    box into `shrubLabelBoxes` and the placer is seeded with them.
    Two refusals matter as much as the placement: when nothing is free the
    label **stays on its anchor and overlaps**, because a label far from the
    thing it names is worse than two labels touching (the reader cannot tell
    which shape it belongs to) — `PLAN_LABEL_RING` bounds the wander for the
    same reason — and the drawing bounds are hard, so a label is never placed
    off the sheet.
    **These two shipped together because the first created the problem the
    second solves.** This document previously recorded that label collision
    "ranks lower than it looked — measured, exactly one overlapping pair". That
    was true AT CELL 24. Drawing to scale took the cell to 18 and the same
    garden to **11 overlapping pairs**; the placer takes it to **0**, with 9
    leaders and displacements of 17-21px, about a tile. A ranking measured
    under one set of constants does not survive a change to those constants.
    **The SITE BASE is split out of `drawPlanSheet`**: `planGeometry` (paper
    size, the 660px floor, the centred origin, the `X`/`Y` projectors),
    `drawPlanPaper`, `drawPlanGround` (grid, grade, terrain, hardscape,
    fixtures), `drawPlanStructures` (footprints, houses, lot line — the base
    that goes OVER the planting), `drawPlanKeyRows` and `drawPlanScaleBar`.
    `drawPlanSheet` keeps only what differs per sheet. **None of the base
    functions may read `shared`, `sheetIndex` or `onBulbSheet`, or recompute
    the geometry** — a test asserts all of that, and it is the whole point: a
    third sheet becomes a small change rather than surgery on a 480-line
    function. They also deliberately **do not wrap themselves in
    save/restore**, because canvas state leaks between blocks today and later
    blocks rely on it (the grid inherits the north arrow's `textAlign`);
    isolating them would be a behaviour change wearing a tidy-up's clothes.
    Proved pure two ways — every canvas call with its arguments plus an FNV
    hash of all 3.6M pixels, identical across four gardens; and each moved
    block diffed character-for-character against the previous file, which
    covers the branches no test garden reaches (an irregular lot, the
    small-plot floor, formal edges, legacy houses). `fixtureRows` rides the
    `site` object because the tree-note row positions itself with it — that
    only fires on a garden with trees, so the demo garden's oak is what caught
    it while every bulb test stayed green.
    **A garden with bulbs is a SHEET SET** (`planSheets`/`drawPlanSheet`), and
    it has to be: Oudolf's bulb design is an OVERLAY of the perennial design,
    two independent designs on the same ground, and one drawing cannot show
    both honestly. Bulbs used to be one stroked ring per tile over the top of
    everything, with no code — two bulb species told apart by hue alone,
    landing on drifts already carrying their own fill, outline and label.
    `buildPlanMap` is now an orchestrator and `drawPlanSheet` is the old body;
    what differs per sheet is only which planting is the SUBJECT and which is
    CONTEXT. On the bulb sheet the perennials drop to a ghost (88% paper, fill
    only, no stroke, no label), trees and shrubs stay solid but **unlabelled**
    (a code the sheet's own schedule cannot explain is a dangling reference —
    hence `drawShrubPlan`'s `label` flag), and the bulbs get ZONES (below).
    Measured as RGB distance from paper (luminance is the wrong metric — it
    calls a daffodil's yellow "pale"), the perennial ghost is 24 against bare
    bed's 37: fainter than the ground it sits on, which is what makes it read
    as underneath rather than as a second planting. The planting sheet's bulb
    tiles measure 37 — identical to bare bed, i.e. genuinely absent.
    **A bulb stand draws as a ZONE, not a drift** (`drawBulbZones`,
    `bulbZoneTiles`, `BULB_ZONE_GROW`, `BULB_STAND_GAP`, `bulbDotsPerTile`).
    A bulb sheet states a DENSITY OVER AN AREA — "scatter this many through
    here" — where a drift states "this plant, on this ground". Drawn as drifts
    they said the wrong thing twice: a scatter at the spacing bulbs are really
    naturalised at came out as forty one-tile shapes, and the per-tile ring of
    0.8.81 was a per-tile SYMBOL, the exact claim this convention exists to
    avoid (those rings are gone, replaced by the stipple). A zone is the
    planting grown by a tile, a DASHED boundary, a stipple at the real planting
    density, and the count on the label — the number is authoritative and the
    shape is not, which is what a dashed line means. **The count still comes
    from the PLANTED tiles** via `plantsForTiles`, never the grown zone, so the
    label, schedule and planting list cannot disagree.
    **`BULB_STAND_GAP` is DERIVED**: `2*BULB_ZONE_GROW+1`, the distance at
    which two grown zones touch and therefore trace as one loop. At the
    perennial gap of 2 a scatter three tiles apart stayed 42 stands whose zones
    abutted — 42 dashed shapes with seams, the opposite of the one flowing area
    a zone exists to draw; derived, it is 2. **A zone never crosses paving,
    water or a building**, so a path through a naturalised area comes back as
    an inner LOOP and the fill must be one accumulated path with **even-odd** —
    filled loop by loop that hole paints solid and the tint covers the path,
    undoing the exclusion that made it. Stipple density is bulbs per zone tile,
    SQUARE-ROOT compressed: linear it spans 36:1 across the catalog and would
    go from solid to one dot; compressed, a crocus carpet and a camassia
    scatter on the same tiles measure 6 dots against 2, while a sparse scatter
    of a dense bulb and a tight drift of a sparser one land together, which is
    the truth about them. Dots are seeded off `tileSeed`, so a sheet reprints
    the same. **The tint does NOT mark the zone** — the stipple does, 118
    darkest ink against 226 for bare bed and for the ghost. Its only jobs are
    telling two bulb species apart by hue and not reading as a HOLE: at 0.80 it
    measured 27 against the bed's own 37, i.e. paler than the ground it sits
    on. It is 0.72, level with the bed. Distance is linear in (1-t) and scales
    with the species colour's own distance from paper, so a pale bulb always
    tints more weakly — which is why the marking cannot rest on it.
    **Codes are assigned across the SET, never per sheet**: *Campanula* and
    *Camassia* both reduce to `CAM` and live on different sheets, so a
    per-sheet assignment hands the same tag to two different plants (a test
    pins that pair). `planComponents(layer)` takes the layer, so bulbs get
    drifts and stands for free. A garden WITHOUT bulbs is one sheet, titled
    "Design plan" as before, with the toggle hidden — `game.planSheet` is
    transient and falls back when a garden has no such sheet.
    **ONE geometry for the whole SET** (`planSetGeometry`, `planSharedState`,
    0.8.87): same scale, same paper, same origin, so the sheets can be compared
    and overlaid. Each sheet used to size itself from its OWN row count, so a
    garden with bulbs drew its planting at 1:120 and its bulbs at 1:96 with the
    origin 49px further left — the garden visibly grew when you switched tabs,
    and the two prints could not be laid over one another, which is the one
    thing a bulb OVERLAY exists to be. `drawPlanSheet` therefore computes NO
    geometry at all; it reads `shared.g` (a test asserts both). The schedule's
    height feeds the scale and the scale feeds the schedule's width, so
    `planSetGeometry` iterates to a fixed point rather than guessing — monotone
    growth, a short ladder, and a cap so a pathological palette cannot spin.
    All three canvases (`#planCanvas`/`#planBulbCanvas`/`#planSchedCanvas`) are
    built on open and stay in the DOM, so the toggle is instant and PRINT emits
    the set a page at a time;
    a `has-sheet` class gates that, or a bulb-less garden prints the undrawn
    default canvas as a blank page. `downloadPlan` saves the sheet you are
    LOOKING AT (named `-plan.png` / `-bulb-plan.png`) rather than both: two
    programmatic downloads from one gesture raise Chrome's "Download multiple
    files?" prompt, which is worse than one tap on a toggle that is right
    there. **THREE CSS traps, all hit**: `.seg` is `display:inline-flex`, `#planCanvas`
    was `display:block`, and `.seg .seg-opt` is `display:flex` — all three beat
    the UA rule for the `hidden` attribute, so the toggle showed on bulb-less
    gardens, the canvases stacked, and the sheet TABS could not hide themselves
    (a garden with no bulbs offered a Bulb plan tab). Each needs an explicit
    `[hidden]{display:none}`.
    **Print takes two more fixes** (0.8.87). Both documents are
    `.modal-screen`, whose whole job on screen is to darken the garden behind
    the panel — and with background graphics on that scrim printed as a dark
    surround, because the print block cleared the panel and not the surface
    under it. And the page break is `canvas.has-sheet ~ canvas.has-sheet
    {break-before:page}`: `break-after` on all of them plus a `:last-of-type`
    exception looks equivalent and is not, since of-type counts every `<canvas>`
    in the wrap whether it is a sheet or not, so a bulb-less garden let the
    exception land on a hidden canvas and printed a trailing blank page. The
    general sibling combinator asks the right question: is there a printed
    sheet BEFORE this one.
    **A DRIFT is what the brush left connected; a STAND is what a reader sees**
    (`planStands`/`PLAN_STAND_GAP`). The Matrix brush lays a CHECKERBOARD, so
    `planComponents` returns dozens of one-tile components and the sheet used
    to put a code on each: a real 326-tile garden drew 86 labels, 32 of them on
    a single tile. Components of one species within 2 tiles are grouped
    transitively — union-find, probing each tile's 5x5 neighbourhood in a
    tile->component map, exact for Chebyshev distance and O(tiles·25) where the
    pairwise form is O(tiles²) — and the group is labelled ONCE, on the stand
    tile NEAREST its centroid (a scattered or L-shaped stand has a centroid
    outside its own planting, and a label on bare ground reads as another
    drift). Measured 86 labels → 53, single-tile labels 32 → 5. **The gap is 2
    on measurement**: 1 reaches nothing (a scatter sits two tiles apart), 3
    buys three labels, and **4 fuses two separate plantings into one 42-tile
    stand** whose label then sits between them. Trees are excluded and keep a
    label per component over the trunk — a tree is a specimen, not a
    population. Line two of a label is `×N` from `plantsForStand`, dropped at
    `×1`; a clipped HEDGE blob carries the same `×N` (`shrubPlanQty`), because
    a schedule saying 5 over a drawing showing one shape left the reader unable
    to tell whether that was five plants or one.
    **`plantingQuantities()` is the one definition of how many plants to buy,
    and it is the SUM OF THE NUMBERS THE DRAWING CARRIES** — three documents
    quote it (the stand labels, the schedule, the planting list), an installer
    adds the labels up, and it has to come to the same number or the set
    contradicts itself. It did, twice over. **A placed plant was billed by
    AREA**: `plantsForTiles` is `ceil(tiles·18²/space²)`, right for painted
    ground and catastrophic for anything placed one at a time, because a woody
    plant's spacing is enormous against an 18in tile — a redbud at 20 ft on
    three trunk tiles is `ceil(3·324/57600)` = ONE plant for three trees, and
    measured across the catalog **all 209** woody and climbing species
    underbilled, 204 of them turning three plants into one. `isIndividualDef`
    (core.js) is the distinction and it is a fact about the PLANT: a tree, a
    shrub and a climber each stand where they are put, so the quantity is the
    count; a drift or a bulb scatter is painted GROUND, billed by area at the
    species' spacing. `plantsForStand(def,tiles)` is the unit both go through.
    **And the rounding was in the wrong place**: each stand's label rounds up
    to a whole plant (you cannot buy four tenths of a plant twelve times over)
    while the schedule rounded the garden's total once — 52 against 48 on the
    demo garden's twelve moor-grass stands. `isPlanStandDef` is the one
    predicate that partitions the planting, so the drawing and the quantities
    cannot bill a plant twice or not at all.
    **Three drawing weights** (`planLayerOf`/`PLAN_LAYER_STYLE`): Oudolf sheets
    are legible because the groundcover matrix recedes and the structure
    advances, and ours gave a 53-tile grass matrix and a single climber the
    same fill, outline and label — on that garden the grasses and sedges were
    141 of 326 tiles, so nearly half the noise was the layer that should be
    quietest. `matrix` paints first in the lightest band with a whisper of an
    edge, `drift` in the middle at 1.3px, `structure` darkest at 1.9px — these
    were paper-MIX fractions (0.80/0.66/0.60) until 0.8.85 made them lightness
    targets, for the reasons in the tint note above. It asks
    `staticPlantRoles` rather than restating a type chain — that table already
    tags every grass/sedge `matrix` and every woody `structure`, so the two
    cannot drift apart — and `groundcover` is deliberately NOT folded in
    (it would demote hosta and fern drifts, a taste call the data does not
    make). Verified in the pixels, median luminance at every planted tile
    against paper at 243: matrix 227, drift 213, structure 196.
    **The legend is a plant SCHEDULE**: swatch + code, botanical name (with the
    cultivar epithet, via `planBotanicalName` — which leaves a `fullName` or a
    cultivar carrying its own `latin` alone), common name (without it),
    quantity, and spacing **o.c.** through `plantMeasure` so it follows the
    units preference (§18). Quantity is `plantingQuantities` (above), never
    plan tiles — `shrubPlanComponents` tiles are the mature footprint, so
    counting those bills one viburnum as nine — and `exportRows` calls the same
    function, so the sheet and the planting list cannot disagree. The paper has
    a **660px floor** (`PLAN_SHEET_MIN_W`) and the drawing centres inside it,
    because a sheet sized to a small plot cannot fit the schedule.
    **A long name WRAPS rather than truncating** (`planWrapText`,
    `PLAN_WRAP_LINES`, 0.8.87). `planFitText` measured it back to an ellipsis
    and the ellipsis landed exactly where the cultivar epithet lives, so the
    one thing a reader needs in order to buy the right plant was the one thing
    it ate (`Hylotelephium (Herbstfreude Grou…`). A schedule is an ordering
    document and can be two lines tall; the cap stops a pathological name
    pushing the drawing off the page, and a single word wider than its own
    column is the one case still cut, having nowhere to break. Rows are
    variable height, so `planScheduleLayout` MEASURES and DRAWS through one
    description — two descriptions and the band reserved stops matching the
    table put in it — and `planScheduleCols` is the one column geometry.
    **The SCHEDULE GOES ON ITS OWN PAGE when it is costing the drawing**
    (`planScheduleSplits`, `drawPlanScheduleSheet`, `drawPlanKeyBand`). It is a
    MEASUREMENT, not a threshold: the table sits inside the same page the
    drawing has to fit, so it moves off exactly when keeping it would cost a
    rung of the scale ladder — or, at the bottom of the ladder where there is
    no rung left to lose, when it would cost the PAGE — and stays put when
    moving it would buy nothing, because one sheet beats two for nothing. A
    fixed species count cannot answer that: the demo garden's 21 species cost
    it two rungs (1:192 against 1:96) while 14 species on a 69 ft plot cost
    nothing at all, that plot already being at the coarse end. The drawing
    sheet keeps a compact KEY — swatch, code, COMMON name, two columns — and
    says where the rest went; common rather than botanical because that is the
    sheet somebody carries into the garden, and because a half-width column
    cannot hold `Molinia caerulea subsp. caerulea 'Moorhexe'` without wrapping
    every row of the band the split exists to shorten. The schedule page takes
    the same paper as the rest of the set and draws NO north arrow
    (`drawPlanNorth` is its own block), because a table has no orientation; its
    table starts at `PLAN_SCHED_TOP`, one row below the drawing sheets' padT,
    since its heading sits 8px above its first row and that is exactly the row
    `PLAN_WARN_Y` puts the over-page warning on.
    **`planSheets()` must stay a pure function of the garden**, because the
    toggle, the download and `syncPlanSheets` all ask it and a set that came
    out differently per caller would have the toggle and the drawing disagree
    about which sheets exist. It measures wrapped names through `planMeasurer`,
    a private 1x1 canvas, rather than through whichever sheet canvas happens to
    be in hand.
    **`planCodes` is three genus letters plus a digit**, and the digit appears
    only when the garden holds more than one selection of that species. Two
    defects that fixes: the cultivar suffix used to be the first two letters of
    the internal KEY slug, so `'theblues'` rendered as `SC'TH` and nobody could
    read it back; and a lone genus collapsed to two letters, making *Nassella*
    `NA` — indistinguishable from N/A on a sheet. Every tag on that garden is
    now exactly 3 characters. Letters were kept over numbers deliberately (a
    tag should be a hint, not a cipher); switching to `1..n` is a change to
    that function alone, since nothing else reads a code's shape.
    **A tag is cut from the name's WORDS, letters only** (`planCodeWords`,
    0.9.208). Where three letters collide a tag grows into the name's second
    word, and that word is often not an epithet: a hybrid sign, a quoted
    cultivar, a rank. A garden with Veronica, Veronicastrum and Vernonia, or an
    *Anemone × hybrida*, printed `VER'`, `ANE×`, `IRI'`, `TUL'2`. Non-letters
    are dropped, `x`/`×`/`subsp.`/`var.` are not words, accents fold to their
    letter, and a nothogenus (× Heucherella) is tagged by its name. A test tags
    every plant in the catalog at once: letters then at most a number, each once.
    **A garden too big for one page is a SET with a sheet a bed** (0.9.209;
    `planBedSet`, `planBedAreas`, `planBedOrder`, `planBedMerge`, `planBedFit`,
    `planBedParts`, `planBedQty`, `planPieceResolve`, `planPieceGeometry`,
    `planKeyNeed`, `planBedKeyBox`, `planSchedulePages`, `planSheetModel`,
    `drawPlanBedMarks`, `drawPlanBedFrame`, `drawPlanKeyMap`, `drawPlanBedKey`,
    `setPlanBed`, `preparePlanPrint`, io.js; `#planBedNav`, `#planPrintSet`,
    `#btnPlanPrint`). The scale is always true and the paper grows, so a
    16,000-plant garden drew on ONE sheet of 22 by 27 in at 1:192, its labels
    crowded and a hundred-row schedule under it (the Detroit audit's finding
    13). Where the DRAWING alone is over the page (`planDrawingOverPage`) and
    the garden has beds, `shared.beds` is a bed set and the plan is an
    OVERVIEW (the whole plot as before, each bed sheet's ground boxed and
    numbered, no drift named, no table under it), a sheet a BED on page-sized
    paper at one finer scale, for the planting and again for the bulbs, and the
    SCHEDULE on pages of its own. A garden that fits a page has `beds` null and
    is unchanged (a test).
    *What a bed is.* A connected run of bed ground, with planting outside any
    bed gathered with what is within two tiles of it. An area gets a sheet only
    if it holds PAINTED planting (a drift, a bulb scatter: `bed`); trees and
    shrubs on their own are labelled one by one and stay on the overview, which
    names whatever is on no bed sheet (`mine` in `drawPlanSheet`). Areas within
    `PLAN_BED_JOIN` (6) tiles that fit one page together share a sheet, which
    is also how a tree beside a bed lands on the bed's sheet. Numbered in
    reading order by their TOPS (`planBedOrder`): by middles, a short bed at
    the head of a row of long ones was numbered before the bed to its left.
    *One scale for the set*, so every sheet measures alike: the standard scale
    finer than the overview's that takes the FEWEST sheets, and of those within
    a sheet or `PLAN_BED_SHEETS_SLACK` (15%) of that, the finest. "The finest at
    which half the beds go on whole" was the first rule, and on a garden with
    one great bed among small ones it cut the great one into 24 sheets.
    *A bed too long for a page is cut* into the fewest parts that fit, lettered
    (6a, 6b), with a MATCH LINE on each cut side naming the sheet the bed
    carries on to. A cut side has no margin; the others show one to three tiles
    of the ground round the bed.
    *The fit is measured, never estimated.* A part fits when its ground AND its
    key do, and its key is asked of the plants that stand in that part
    (`planBedParts` over `planBedTileIds`), through `planKeyNeed`, a bound the
    layout `planBedKeyBox` never exceeds (a test). So `planPieceResolve` always
    finds the room `planBedFit` promised it; `piece.over` marks the guard that
    it did not. Two cuts of this were wrong first: a height guessed from the
    row count overflowed where names wrapped, and the bed's WHOLE key as the
    bound gave the estate test garden's one great bed (150 species) no page at
    any cut.
    *The key* stands beside a narrow bed, taking the page's remaining width, or
    under a wide one in three columns: swatch, tag, name WITH its cultivar
    (`planKeyName`: the key has no botanical column, and 'Fatal Attraction'
    and 'Virgin' are both Purple Coneflower), wrapped to two lines sooner than
    cut, and the count for THAT sheet. A bed's two sheets are placed for the
    taller of their keys, so the bulbs lay over the planting.
    *Counts* (`planBedQty`): a stand is counted, and labelled, on the sheet
    whose ground its label tile is on, a tree or shrub where it stands; the
    keys and what is on no bed sheet add up to the schedule plant for plant (a
    test, and true of all 118 kinds in that garden).
    *The schedule* is a sheet of the set whatever `planScheduleSplits` said, so
    **`shared.sheets`, not `planSheets()`, is the authority once a plan is
    built** (`planBuiltNow`; `activePlanSheet` and `syncPlanSheets` read it).
    `planSchedulePages` sets the table once at the page's width and cuts it
    between rows: one long sheet on screen, a page each in print. The overview's
    geometry is `planGeometry` of its site key alone. Sheets are numbered
    through: `Planting plan · Bed 4 of 15 · Sheet 5 of 41`.
    *Drawing.* A bed sheet is the same painters through a WINDOW:
    `planPieceGeometry` hands them a page-sized `g` whose `X`/`Y` put the
    window's corner at the origin, `drawPlanSheet` clips to it and walks only
    what can reach it. `planSheetModel` works the drifts, stands, shrubs and
    trees out ONCE a plan, where each sheet worked its own out.
    *On screen* only the sheet in view is drawn (`ensurePlanDrawn`; a set is
    forty sheets of ten megabytes each): a row under the tabs steps the beds
    or picks one, a press on a bed on the overview opens it
    (`planCanvasPress`), the tabs keep the bed, Download saves the sheet in
    view. `game.planBed` is 0 for the overview.
    *Print* cannot use the canvases, which hold one sheet, so it takes a
    PREPARED set (`#planPrintSet`, `.plan-wrap.print-set`): the Print button
    draws a sheet a frame through one scratch canvas into PNG images and then
    calls `window.print()`; a print that did not come through the button builds
    the same list as canvases inside `beforeprint`, at whatever backing keeps
    the lot under `PLAN_PRINT_BYTES`; `afterprint` hands it back. Each sheet
    prints at `planPrintInches`: its true width, except the overview, reduced
    to the page and saying so under its title.
    Measured on that garden in headless Chrome: 15 beds on 18 sheets at
    3/32 in = 1 ft (1:128) under an overview at 1:192, 41 sheets in all (19
    planting, 19 bulbs, 3 of schedule); the plan opens in about 0.4 s where it
    took 0.6; a bed sheet draws in 3-9 ms; the Print button prepares the set in
    2.9 s; and it prints to a PDF of 41 pages by either route. The estate test
    garden is 7 beds on 20 sheets at 1/8 in = 1 ft; the woodland, arboretum,
    shrub border and demo gardens fit a page and are unchanged. Eleven tests,
    27 deliberate breaks caught. **Not checked**: Firefox, WebKit, a real
    printer, or a phone beyond one screenshot; the PDFs were counted, not
    looked at page by page (the print layout was photographed instead). A
    garden that would need more than `PLAN_BED_SHEETS_MAX` (60) bed sheets at
    every scale gets none and keeps its one sheet.
14c. **Bloom calendar + live phenology** - `bloomRows()` reads planted plants +
    bulbs, groups them by species/cultivar, and maps `bloomMonths` to
    real-world Jan-Dec columns; missing month data falls back to conservative
    season-to-month estimates. The renderer also turns each consecutive
    resolved species/cultivar `bloomMonths` run into one continuous
    year-relative window, so a bloom does not restart at a visual season
    boundary and a cultivar can carry its own window. `bloomDay` remains the
    exact within-season override for deliberately staggered bulbs and onions.
    `openBloomCalendar()` renders the in-game `#bloomScreen` table. The catalog
    reuses the same `bloomMonths` timing for discovery; renderer bloom color is
    considered only in an authored bloom season, so foliage or plan colors never
    create false flower-color matches.
14c2. **After the bloom: spent heads** (0.9.159; `bloomSpansFor`, `bloomAfterAt`,
    `seedCarryTable`, `seedCarriedSlot`, `bloomAfterBucket`, world.js; `spent` in
    `drawPlant`; `plantBloomKey`, `bloomAfterForFrame`, renderer.js). A flower
    that finishes becomes its seedhead, and the drawing had no way to say so:
    seedheads were drawn only from the season's own `seed` colour. So prairie
    smoke (flowers April and May, plumes authored for Summer) thinned to a bare
    rosette through late May and came back as full plumes on June 1, which reads
    as "about to bloom, goes back down, blooms in summer"; and a plant whose
    flowers end a season or more before its seed is authored (candytuft, wild
    geranium, astilbe, baptisia, the alliums, the hydrangeas) stood headless for
    weeks or a whole season and then grew dead heads. A survey counted 290-odd
    herbaceous choices with one gap or the other.
    Two facts, both a pure function of the record and the day of the year:
    **AFTER** — the plant is past the peak of its latest bloom THIS year (fading,
    or finished and not started again), so a stem that is not flowering has
    finished: where the season has a seed colour it carries a seedhead, not a
    bud. **CARRY** — after the bloom, a season with no `seed` of its own borrows
    the one a later season of the same year authors, so the head stands from the
    day the flower fades until its own season takes over.
    Four rules it has to keep, each of which was wrong first. *Not last year's
    bloom* (`sinceFade>d`): "after" is cyclic, so every summer bloomer was
    "after" its last bloom all spring and bugbane stood seed spikes in March;
    the spring cutback ends it. *Never across the cutback*: the lending season
    is later in the same year, or a Colchicum's spring capsules become a winter
    seedhead. *Never past another bloom*: a flush starting before the lending
    season blocks the carry. *Herbaceous plants and the hydrangeas only*
    (`seedCarries`): a tree's or shrub's `seed` is fruit, which colours months
    after the blossom (red crabapples in June); the climber form draws no seed;
    a record opts out with `look.seedCarry:false`.
    **Colour**: a head carried from the very next season keeps that colour (the
    same head a few days earlier); one carried further back sits 30% toward the
    leaf colour; FRUIT is carried 80% toward it, green until its own season
    (`fruitStyle`, the berry seed styles, or `look.seedCarry:'unripe'` on the six
    records whose berries the drawing has no style for), or a jack-in-the-pulpit
    held red berries in May. The carried colour is a hex string, since season
    slots are hex by contract and `mixHex` reads nothing else.
    **Most forms needed no change**, because a stem that is not flowering was
    already drawn as `(headOn?S.bloom:null)||S.seed`: handing the slot a seed
    colour is the whole fix there. The ones that drew a BUD on such a stem take
    `spent` (the monarda, eryngium, blazing star, dalea, betony and torch-lily
    phases, the tiered bee balms, a bracted umbel), prairie smoke's finished
    stems stand up as plumes, and a hydrangea head that has finished dries where
    it stands. Forms that switch the whole plant at once (the grasses, a mound's
    scapes) still thin through the fade and then show the carried head.
    **A plant in full bloom is untouched** (`BLOOM_FULL`, 5/6, the level at which
    the bloom bucket reaches 3), and so is every forced-bloom picture: a test
    walks the catalog and holds both, and that only a carried head changes a
    picture with no clock. Such a picture (a Library season tile, a catalog
    card) shows a season with no flowers as it stands at its middle
    (`bloomAfterMid`); about twenty species' tiles gained heads.
    **Cost.** The state rides the sprite key as part of the bloom bucket: the
    key's bloom number is the bucket (0-3) plus four times `bloomAfterBucket`
    (0-2), 0 wherever it changes nothing drawn, so the fade passes through the
    same three keys it always did (3, then 2, 1, 0 with the flag) and costs no
    extra bakes. `rec.seedAfter` (baked with the key parts) lets every plant
    with nothing to show skip the question, the answer is one per species per
    frame and kept while the clock stands still, like bloom, and the carried
    slot object is made once per plant and season. The look-ahead builds the
    same number (`tests/browser-skips.cjs`: 0 stale sprites on every Skip).
    Measured with `dev/ff-bench.cjs` on the demo garden against
    `--query afterbloom=0`: sprites 3.92 -> 4.02ms a frame on desktop and 3.93 ->
    4.03 on the phone viewport, bakes a frame 4.7/6.4/4.8/4.7 -> 4.8/6.5/4.8/4.8
    by season, cache size identical: all inside run-to-run noise. The
    procedural path (small gardens) draws the extra heads, which is the point.
    `?afterbloom=0` (`BLOOM_AFTER.on`) draws the old way for an A/B.
    `dev/afterbloom-review.html` draws any plant through a year, a column every
    few days, old over new (`?ab=1&only=key,key:cv&step=2&zoom=1.6&from=&to=`),
    and `?sheet=1` shows every species whose Library tile changed.
14d. **Plant photographs + image attribution** (`photos.js`, `credits.html`) —
    the Plant Library's four seasonal illustrations say how a plant BEHAVES
    across a year, which is what this app is for and what a photograph cannot
    show. A photograph answers a different question — what it looks like in a
    real garden — so it sits BELOW them, capped, and is absent for most species,
    which is a normal state rather than a degraded one. Card order is
    illustrations → photo → name → latin → blurb → facts → cultivars → Learn more.
    **It replaced a filename GUESS.** `plantPhoto(key)` used to try
    `photos/<key>.jpg`, then `.jpeg`, then `.png`, and delete itself when the
    third 404'd — fine while a photo was just a picture, useless the moment one
    carried licence terms, because a guessed file has no creator, no source and
    no licence to show beside it. It also cost up to three failed requests per
    plant viewed (now zero, measured). A photograph is now **declared in
    `plants.js`** as a structured `photo` record — never one opaque attribution
    string — and a file with no record is never displayed.
    **The record is structured because the fields are separately load-bearing**:
    `file` is local (the app self-hosts everything and makes zero third-party
    requests — a privacy-policy and store-label claim, so never hotlink
    `upload.wikimedia.org`) while `sourceUrl` keeps the ORIGINAL Commons file
    page, which is the only evidence the licence claim can be re-checked
    against. Collapsing those two costs either offline use or the provenance.
    `attributionOverride` is reproduced verbatim where the author specified
    their own credit string; `copyrightNotice` survives the EXIF strip;
    `warrantyDisclaimer` is the notice everyone forgets.
    **Three engineering rules come from the compliance review**
    (`docs/plant-photos.md`) and are easy to undo by accident, so each is
    tested. (1) **Never write a modified derivative to disk** — downscale and
    re-encode only; framing is `aspect-ratio` + `object-fit` in CSS at render
    time, so the stored file stays the licensor's unmodified work and no
    "Adapted Material" question can arise to drag ShareAlike toward the app.
    (2) **A photograph never reaches the game canvas** — not a texture, not the
    sprite cache, not `takePhoto()`'s PNG; a test greps the renderer modules
    for the reader's names. (3) **The credit is complete OFFLINE**, so every URL
    is printed as transcribable text as well as being a link.
    `PHOTO_LICENSES` is an ALLOWLIST (CC0/PD/CC BY/CC BY-SA, prefer the first
    three) and `PHOTO_LICENSES_REFUSED` names why for NC, ND, GFDL, the Free Art
    License and CC 1.0. That it is machine-enforced is the point: **quality
    signals on Commons are uncorrelated with usability** — the most decorated
    *Echinacea purpurea* image there is GFDL-only — so a human's eye cannot
    overrule it. The validator also rejects a `wikipedia.org` source URL
    outright, because English Wikipedia hosts non-free files LOCALLY and
    appearing in an article is not permission.
    The `ⓘ` is a **disclosure in normal flow, not a floating popover** — which
    is what makes "must not overflow the viewport" true by construction rather
    than by arithmetic — with `aria-expanded`/`aria-controls`, 44px at a coarse
    pointer, and an opaque plate (it sits over an arbitrary photograph, the same
    reason the compass marks got one). Alt text describes the PLANT, never the
    licence.
    **`credits.html` is generated from `PLANTS`**, loading `plants.js` +
    `photos.js` and formatting through the same `photoCreditParts`; a second
    hand-kept attribution list is the specific failure being avoided, since a
    stale credit is a licence breach rather than a typo. A test asserts no
    licence NAME is typed into that page. Its "credits" link used to be a word
    inside the version anchor pointing at the GitHub repo, so there was nowhere
    to credit an image at all.
    **Every declared photo must be in `PRECACHE`** (a test fails until it is):
    the credit is only complete offline if the picture is there offline too.
    Watch the shell budget — it is ~1.7MB and photographs will dwarf it.
    **`?photodemo`** renders the component with an unmistakable SAMPLE placard
    rather than a fabricated credit; `photoIsSample` gates it, it lives in
    `photos.js` rather than `plants.js`, and a test asserts no species ships it.
    `dev/commons-photo.js` drafts a record from the Commons API (refusing
    off-allowlist licences) and `--verify` re-checks every shipped record before
    a release — the only defence against a file being deleted from Commons after
    we shipped it offline.
    **`--write` rewrites the whole table**, in catalog order, and re-resolves what is
    already there: in 0.9.77 it would have changed 8 unrelated articles to whatever
    they now redirect to. Add new rows by hand from its report when that is not wanted.
    **The "Learn more" Wikipedia reference is generated, not authored**
    (`WIKIPEDIA_ARTICLES` in plants.js, `dev/wikipedia-links.js`). All 545
    species carry one. It is a table copied over `PLANTS` at load, exactly like
    `BLOOM_MONTHS` and with the same footgun — a key in the table WINS over an
    inline `externalLinks`, so put the article there, not on the entry.
    **Do not string-build `/wiki/<latin>`.** It is trivially tempting and wrong
    for about one species in ten: a cultivar epithet, a nothospecies ×, a Group
    name or a subsp./var. usually has no article of its own; a reclassified
    taxon is filed under a newer genus (*Calylophus berlandieri* →
    `Oenothera berlandieri`, *Thelypteris noveboracensis* →
    `Amauropelta noveboracensis`); and a genus that doubles as a given name
    resolves to a DISAMBIGUATION page, so *Rosa* → `Rose` and *Veronica* →
    `Veronica (plant)`. The tool walks a ladder — exact taxon, binomial,
    declared synonym, `Genus (plant)`/`Genus (genus)`, then a qualified search
    — and accepts a page only if it exists, is not a disambiguation, and its
    opening sentences mention the genus **or** the species epithet (the epithet
    survives a genus change, which is what rescues the reclassified taxa).
    Two API details cost real accuracy and are easy to hit again: `prop=extracts`
    silently caps `exlimit` at **20** pages, so batching titles higher returns
    half of them with no text and quietly demotes good species articles to a
    genus fallback; and a bare genus search is useless for these names — "Rosa"
    returns Rosa Parks — so the search is qualified with "plant genus" and the
    result must contain both the word *genus* and the genus name.
    `--verify` re-checks every shipped article before a release.
15. **Plant eligibility, discovery + HUD** - `plantFits()` is the hard garden
    gate (zone range, range-aware native mode, deer/rabbit-resistant plants, and
    squirrel-resistant bulbs). `game.discovery` is a reversible saved browsing
    lens over that gate: source (`recommended`, all eligible, Favorites, or one
    named palette), category, common/Latin/cultivar search, light, moisture,
    flower-color family, bloom season, and progressive result limit. `allPlantRefs()` expands every
    selectable species and cultivar to an exact `{s,v}` reference; card
    selection, Favorite status, named palettes, bloom metadata, and planting all
    preserve that exact reference. Discovery filters exact references first,
    then groups each matching base species and its cultivars into one family
    card. Opening a family pushes an in-catalog variety view whose exact rows
    retain their own heart, palette membership, bloom/size metadata, and bronze
    selected state; an exact cultivar search can still surface that cultivar
    directly. Progressive result limits count family groups, not raw cultivars.
    A new garden opens on `recommended`. (The questionnaire used to ask **Start
    with**, the same source picker a screen early; it went in 0.9.118, see §16.)
    **`recommended` is the garden style's own list** — `discoverySourceRefs`
    keeps the refs `plantStyleRecommended` admits, the predicate that had been
    written for exactly this and wired to nothing. Before, it returned the
    identical array as `all` and differed only in the sort, so the source picker
    offered two entries producing the same catalog, and the questionnaire's
    "Recommended for <style>" row could only ever echo the headline eligibility
    count: Cottage and Formal both read "486 plants available" on a zone-6
    garden, i.e. the one knob naming a style visibly did nothing. It is 255 and
    20 now, and the catalog it opens matches. The gate is **species-level**
    (`v` is never passed on): judged per cultivar a garden hybrid drops out of a
    prairie or pollinator palette — `native` is worth 4 and 3 in those weights —
    thinning a family card's varieties for a reason no label could explain, and
    provenance is the native chips' axis anyway. **A style that recommends
    nothing GROWABLE recommends everything instead**: 48 of the 600 zone x
    origin x style corners come out empty (zone-2 Mediterranean, zone-3
    European-native formal), and an empty starting palette reads as a broken
    app. The test must be the intersection with eligibility rather than the
    recommended list's own length — zone 2 fails precisely because the styles
    still name plenty of plants and none survive the cold — and it lives in the
    data path rather than the questionnaire, since Plant filters can narrow a
    garden long after setup. `paletteCounts(sel,type)` mirrors both, so the
    number promised at setup and the catalog cannot disagree; its `eligible`
    half is what the headline means and what a style must never move.
    **It counts FAMILY CARDS, which is what the catalog counts**, by asking the
    catalog's own two questions — `plantRefFitsCriteria` per exact reference,
    then `plantFamilyId`, extracted out of `groupDiscoveryRefs` so the card's
    identity has one definition. It used to run a hand-copied mirror of those
    gates over `PLANT_KEYS` and count species RECORDS, a different number under
    the same word: 486 against the catalog's "328 plants" on a zone-6 garden.
    The mirror could not have closed that gap by counting families either, since
    a **cultivar carries its own `zones`** — a family whose base species is too
    tender still earns a card when one of its selections is hardy enough, which
    creeping phlox does at zone 3 (326 against 328). Counting per REFERENCE is
    what makes the two agree by construction rather than by maintenance; a test
    pins them across 24 zone/origin/style combinations through `discoveryRefs`
    itself, and is mutation-checked against both the species-record form and the
    base-species-only one. It returns the PAIR because one walk produces both
    and the panel wants both: asked separately it crossed the catalog twice per
    keystroke, and `openDesignSetup` now recomputes only when a knob feeding the
    tally has moved (re-rendering after a starting-palette choice recomputes
    nothing). Measured in Chrome: 2.3ms uncached with a style, 0.5ms for plain
    eligibility, inside a style-chip click that costs 3.6-7ms end to end and is
    mostly the meadow replant. The cost is `plantRoles` (3.0ms per 935 refs in
    the Node sandbox) rather than `normalizeFilters` (0.19ms), which is the
    opposite of the obvious guess — measure before trimming it.
    Side effect, measured: filtering BEFORE the
    style-score sort took `discoveryRefsUncached` on `recommended` from 71.5ms
    to 9.8ms, since the comparator now runs over 101 refs rather than 826.
    An empty result under this lens says so and offers to widen the SOURCE
    alone, keeping the query — searching an oak in a Mediterranean garden is
    the new way to arrive at a blank catalog, and "Clear filters" would throw
    away the search they came with.
    `trayKeys()` remains the filtered species helper for legacy/build surfaces.
    The catalog is one connected docked shell: Plant library/Landscape
    library heading and count, then the controls **paired two-to-a-row** by
    `catalogControlRow()` — row 1 is *what you're browsing* (the compact
    **Plants / Landscape** segmented switch + source picker), row 2 is *how you
    narrow it* (Find + Filters) — then pointer-draggable counted category
    facets with native touch scrolling, one independently scrolling result
    region, and a fixed contextual placing/brush footer. The pairing is
    load-bearing, not cosmetic: as five stacked full-width rows the controls
    were 268px of fixed, non-scrolling chrome, and because the result list is
    the only flexible row it absorbed every pixel of vertical pressure (1.5
    cards at 1366x768, 0.2 at phone-landscape). Two rows plus a 104px card put
    it at 4.3 / 3.1 / 2.1 cards at 1440x900 / 1366x768 / 1280x620.
    Switching catalog modes selects
    Hand so browsing cannot paint; it preserves the last brush for restoration.
    **Light and moisture filter every tab** (`DISCOVERY_LIGHT`, `DISCOVERY_MOISTURE`, `discovery.light`,
    `discovery.moisture`, 0.9.86), in the same filter tray as flower colour and bloom season, named as
    the cards name them. They read the exact reference, so a cultivar answers for itself. A floating
    lily is no answer to Moist, though its record says moist. A new discovery field has to reach
    `discoveryMemoKey`, or two filters in one render share an answer.
    The docked grid shell is a 56px full-width header,
    canvas in the lower-left cell, and a flush dark-loam right-side library
    separated only by a 1px divider (370-430px desktop and 340-390px tablet).
    Closing the library collapses its grid column; the `ResizeObserver` on
    `#canvasStage` (view.js) then re-runs `settleViewportChange()` so the canvas,
    `VW`/`VH`, the design camera clamp, and any open dropdown all follow.
    Phone **and portrait tablet**
    keep the tri-state bottom sheet with the same internal hierarchy.
    **The category control is a GRID** (0.9.115; `renderDiscoveryCategories`,
    `categoryCell`, `categoryKeyIndex`, `.catalog-category-strip`): All and the
    nine plant categories five across in two rows (ten across on a portrait
    tablet), the six Landscape categories three across. It was one scrolling row
    of pills, and measured on every phone and every dock width **3 of the 10
    fitted**: reaching Trees was a 700px swipe on a phone or four chevron
    presses on a desktop, the mouse wheel did nothing over it, and a category
    with nothing in it was REMOVED, so the cells moved whenever the source or a
    search changed. Now every category is one tap away and no cell ever moves:
    **an empty one is dimmed in place** (`.empty`, `aria-disabled`), except the
    open one, which stays live so it can be left. A cell says a short name
    (`short` in `TRAY_CATS`: Sun, Shade, Water) over its count, with the whole
    of it in its title and accessible name; the open cell carries a bar as well
    as a fill, since forced colours discard the fill. It costs about 50px more
    than the row did (103px against 52 on a phone, 86 on the dock), which the
    sheet pays for by moving the Plants/Landscape switch into its handle (below).
    Cells are built once and updated in place, because the search refresh keeps
    them mounted; their two spans are kept in a WeakMap (`categoryCells`), not
    on the button, for the reason `cardDetails` gives. The fades, the chevron
    gutters and the drag scroll went with the row. Arrow keys still rove, and Up
    and Down move a row (`categoryGridColumns` reads the row length off the
    laid-out grid). `--strip-clear` is still spent twice, as the nav's margin
    and as inert padding inside the grid, so a tap aimed a few px high does not
    focus Find. The
    plant categories are Grasses, Sedges, Sun Perennials,
    Shade Perennials, Bulbs, Water Plants, Climbers (§12e), Shrubs, and Trees;
    Landscape categories
    are Site, Ground, Grade, Structures, Features and Furnishings — **Site first** (0.9.29): a
    design starts from the site, and it was last in the strip, scrolled out of view.
    **What stands, what you look at, what you use** (0.9.153): Structures (fence,
    pergola, support), Features (water feature, fire pit, boulder, ornament) and
    Furnishings (seating, container, lighting, pet) replaced Hardscape, Lighting
    and Decor, which filed a birdbath and a bird feeder, or a boulder and a stone
    sphere, on different tabs and gave one tool a tab of its own. A tab's `hay` in
    `TRAY_CATS` keeps the old names findable ("hardscape", "decor"). The tab is
    never saved (`game.trayCat` is runtime), so nothing migrates. **The Site tab
    is laid out as Grade is**: a row per thing a site is set up with (Site photo,
    North, Draw footprint, Edit footprint), each saying what it is for and what
    it is set to, and the next footprint's name, status and colours opening
    under Draw footprint once it is armed; it was a row of bare chips over status
    and colour rows that were always up. Its chips carry `data-site-status`,
    `-fill` and `-edge`, so `refreshTray` marks the one in hand.
    The strip follows `TRAY_CATS` order, not `TRAY_GROUPS`. `#toolTray` is the primary
    scroller so the header, discovery controls, and footer stay visible; below
    `max-height:700px` the control stack becomes a scroller too, because
    `#sheetCatalog` is `overflow:hidden` and used to simply swallow the overflow
    (at 932x430 the category strip and the Filters button were 0% visible with
    no scrollbar to recover them).
    `usableCanvasRect()` detects the side-docked library and reserves its right
    edge for Fit Plot, selection/build actions, and camera recovery.
    **It is CACHED, and that is load-bearing rather than an optimisation.** Its
    own comment already said it reads live DOM bounds "never in render()" — and
    `positionSelectionActions` called it from render, so with a selection live
    every frame did a `getComputedStyle` and five `getBoundingClientRect`s, and
    `updateCompass` writes `style.transform` earlier in the SAME frame whenever
    the camera moved. Write, then read, every frame: textbook layout thrash.
    Measured, a `getBoundingClientRect` on a dirty layout costs **463us** in
    this 1,645-node DOM, and the call was 330us of every frame of a marquee
    drag. Nothing it measures moves with the camera, so the answer is cached and
    dropped two ways: explicitly by `invalidateUsableRect()` from
    `settleViewportChange`, `applySheetState` and `setLeftHandedLayout` (the
    rail changes SIDE without changing size, which an observer cannot see), and
    by a `ResizeObserver` over the four elements as the safety net. VW/VH ride
    the cache key, so a resize needs no explicit drop. `positionSelectionActions`
    also answers "has anything moved" before doing any work — the DOM write was
    already change-guarded, the work to decide it was not.
    Note `setLeftHandedLayout`, not `applyLeftHandedLayout`: the latter also
    runs at core.js LOAD time, where view.js's `let` is still in its temporal
    dead zone — the function declaration hoists across the shared scope and the
    variable does not, so a `typeof` guard passes and the read throws.
    The
    dropdown includes Recommended, All eligible, Favorites, and every named
    palette; a separate **Manage plant palettes** action creates, renames, and
    deletes named palettes. Favorites and named palettes always open to a real
    **All** view across every saved plant category; category choices become
    optional counted facets and never inherit the previous catalog category.
    **Filters are a tray in the catalog, and what the garden asks is a dialog
    of its own** (0.9.116; `discoveryFilterRegion`, `toggleDiscoveryLens`,
    `setFilterTrayOpen`, `discoveryLensPills`, `discoveryGardenLine`; `.qf-*`).
    One Plant filters dialog held both. Measured, it was 1.5 to 3.3 screens long
    with Apply below the fold and about 30% of it controls: open it, press a
    chip, find Apply, close it, look, open it again. The Filters button now
    TOGGLES a tray of the four browsing filters (light, water, flower colour as
    seven dots, bloom season), `discovery.filterOpen`, which was in the model
    and unused. **Each chip applies as it is pressed** and the list changes under
    it; there is no Apply. Shut, the ones that are on show as pills, each removed
    by its own press, with Clear all past one. The dock mounts either under its
    control rows (in `.discovery-controls`, so it is a flex item of `#trayTabs`
    with the nav's order); the sheet mounts it **at the head of the list**
    (`renderDiscoveryTrayInner`), where it scrolls away with the plants: in the
    fixed chrome it would take 249px of a phone for as long as it was open.
    Half height hides both (the old summary chip's rule) and the line that
    counts the plants carries "2 filters" (`.ds-filters`) as the way in.
    **The badge counts the browsing filters only** (`discoveryLensCount`): with
    the garden's criteria in it, a native garden showed "1" over a tray with
    nothing pressed. Those are named in the tray's foot (`discoveryGardenLine`:
    zone, style, natives, what it resists; hiding flagged plants is the default
    and goes unsaid) beside **Garden criteria**, which opens the dialog.
    A press rebuilds the catalog, so focus is handed back to the same chip by
    its `data-qf`, and the tray's entrance and a chip's pop are one-shot markers
    (`pulseIs`, the non-plant form of `catalogPulsed`). An empty list with
    filters on says so and offers to clear THEM, keeping the list, category and
    search; it used to blame the garden style and send the gardener to another
    list with both filters still on.
    **The dialog is Garden criteria** (`#discoveryFilterScreen`, `.gc-*`; the
    garden menu's row has the same name): zone and style, native planting as a
    radio-group segment (`criteriaSegment`; it was a 44px select), the region,
    and what it resists as three chips. The draft
    (`discoveryCriteriaDraft`) IS what is being edited, pressed into by
    `patchDiscoveryCriteria`; only the two selects are read back off the DOM
    (`readDiscoveryCriteria`). The body scrolls and the footer does not, and the
    button says what pressing it gives ("Show 12 plants", or "Apply anyway" at
    none). On SHEET it is a sheet from the bottom edge with an opaque surface:
    at `--surface-dialog`'s .97 the catalog's chips read through it.
    `discoveryFilterDraft`, `clearDiscoveryFilters`, `discoveryFilterSummary`
    and `discoveryCriteriaLabels` are gone, with the dialog's old CSS.
    **The zone and the garden style can be changed there** (`#discoveryZone`/
    `#discoveryStyle`; `renderGardenCriteria`, `applyGardenStyle`, tray.js; 0.9.29). The zone used to be a fixed gate "not
    repeated in the in-garden filter sheet" while the questionnaire promised "you
    can change any of this later", so a wrong zone meant starting the garden again.
    Both only change what the library OFFERS — nothing planted is ever removed —
    and the modal's live count previews the style too, `recommended` being the
    style's list. Plot size and shape really are fixed, and the plot screen now
    says so instead of "you can always start small". **A card says what you choose a plant BY, and the rest opens under
    the one you choose** (0.9.115; `discoveryResultCard`, `discoveryFamilyCard`,
    `plantCardLine`, `plantCardDetail`, `catalogView`). There are two views,
    switched by `.catalog-view` in the line over the results and kept per
    device (`hortus:catalogView`, default pictures):
    *Pictures* (`.pc-tile`): the plant on a 5:4 plate, its mature height on the
    picture (or "N choices" for a family), its name, and a dot with the months it
    flowers. *List* (`.pc-row`): a 71px row with the Latin name, one line of
    bloom, size and light, and a heart. A card used to carry eight runs of text,
    six of them under 12px, beside a picture whose plant measured a median
    22x34px, and was 110-119px tall: **whole plants on screen went 3 to 9 on a
    375x812 phone with the sheet full, 1 to 3 at half height, 1 to 3 at 320x568,
    and 4.6 to 9 on a 1440x900 dock**. Choosing a plant arms it, as before, and
    opens `.plant-card-detail` under its card: Latin name, provenance and
    spreading tags, the twelve-month bloom strip, the site line, any site notes,
    and Favorite and Add to palette as named buttons. The detail is a SIBLING of
    the card, handed over through the `cardDetails` WeakMap and mounted by
    `addCard`, so in the picture grid it takes a whole row (`grid-column:1/-1`,
    with `grid-auto-flow:row dense` so the tiles after the chosen one fill its
    row). **It is a WeakMap and not a property on the card** because the test
    sandbox's stub element answers any unknown property with a function:
    `card._detail` read as true for every card and doubled every list. A family
    card opens its own page, as before, where each choice states its SIZE (what
    you are choosing between) and keeps its note; under its family heading a
    variety is named by its own part (`plantVariantLabel`). Reviewed origin and
    site notes wait in the detail. "Spreads" stays on the card's line. The line over the
    results (`.discovery-summary`) names what is listed and how many; a family's
    page drops it, since it described the list behind.
    **Pictures are fitted to their box** (`trayPlantArt`, `TRAY_ART_KINDS`):
    through `paintLibCanvas`, the Plant Library's own fit, enlarged up to 2.6x
    for a tile and 1.7x for a row, where the old fixed 1.15 left a 24in forb
    27px tall in a 124px canvas. Relative size is lost that way, which is why a
    tile states the height. A tile is 224x180 (161KB) against a row's 112x124
    (55KB), so the cache is bounded by bytes (`TRAY_ART_BYTES`, 12MB) as well as
    by count. On paper the picture keeps the Library's dark plate: pale plants
    all but vanished on a pale card.
    **A list that is not ranked reads by the name on the card**
    (`discoveryGroupsInOrder`). Family cards were ordered by their first
    member's species name and showed the family label, so Trees read Red
    Mulberry, Arborvitae, American Basswood, Beech, and Oak came 22nd.
    Recommended keeps the garden style's ranking. Site headings are sticky.
    A rebuild costs less than it did: 378 nodes for 36 tiles (543 as rows)
    against ~950, 5-9ms in Chrome.
    **A press inside the catalog rebuilds it**, so the heart's pop, the Placing
    badge's drop and the detail's entrance are set off by a one-shot marker the
    press leaves and the rebuild consumes (`catalogPulse`, `catalogPulsed`); a
    class the rebuild re-applies would replay on every later rebuild.
    The older `.plant-result-main/-copy/-actions` rules are still in styles.css
    and match nothing the catalog builds; the cards use `pc-*` inner classes and
    their rules are the LAST block of the file, because a media query adds no
    specificity and the old rules sit in five places.
    The selected card has a terracotta ring plus a visible
    **Placing** badge, never color alone. A heart toggles Favorites and the
    detail's second action adds to or
    removes from a named palette. Adding a card opens a separate assignment
    view that lists only named palettes with green **Add** / red **Remove**
    actions and create-and-add; the normal source picker is never mixed into
    that action. Saved retired or garden-ineligible references remain visible
    with a reason and removable from Favorites or named palettes in the palette
    manager rather than falling back to their base species. The
    planted tile stores `v`; tool state is `game.tool` + `game.toolVar`.
    **A Landscape tab opens on what its tools are and what they lay** (0.9.116;
    `renderGroundShelves`, `renderGradeTools`, `renderCardTabHome`,
    `hardscapeArt`, tray.js; `.lg-*`, `.lt-row`, `.lh-card`). Ground, Grade
    and Hardscape each opened on five to seven small icons over an empty panel:
    measured, Ground used 58% of it and Grade and Hardscape 35%, on a phone and
    the dock alike. What a tool does was a tooltip, which a finger never sees,
    and every material was an arm-then-scroll away. **Ground is a shelf per
    tool** (Lawn, Path, Bed, Water, Crossing, Edging; §11f, §11a, §11b2, §11e): its name, a line
    saying what it is for, and its surfaces face up at 72x42 through
    `drawMaterialIcon`. A shut shelf shows the surface in hand, then the common
    ones (`GROUND_SHELVES[].pop`, `groundShelfFace`), then "All 20", which opens
    that shelf under its group headings (`landscapeShelfOpen`, in
    `trayStateSig`). One press arms the tool with that surface: a bluestone path
    was three taps and a scroll. The garden-wide Edges setting closes the page
    as a row with a segment. **Grade is a row per tool** with the sentence its
    tooltip held; **Terrace** leads (a raised bed, terrace or sunken patio built
    with its wall, §12c), then **Steps** (a flight down from one, 0.9.151, §12c),
    and the armed tool's options (Height, Wall and Top; Riser, Tread and Width; or
    Wall material) open directly under its own row, not below the last. **Hardscape
    is four quick picks over a card per tool** (below). Decor's two kinds of
    thing carry the same headings. The chips and cards are items of
    `#toolTray.landscape-results`' own grid, so the sub-pages' `.tool` chips sit
    beside them, and `refreshTray` moves their `.sel` (it runs from `setTool`
    with no rebuild), which is why the tick is always in the chip and shown by
    the class. A rebuild costs 2.6ms for Ground and 2.3ms for Hardscape, against
    1.3 and 1.5; they are pressed, not drawn per frame. Its dedicated debounced search spans all
    Landscape categories and routes a result into the correct tool/category;
    its result region is a responsive, vertically scrolling tool grid rather
    than the legacy horizontal strip. **It finds every material and fixture ROW,
    not only the tools** (`SEARCH_OPTION_SOURCES`/`searchOptionItems`, tray.js):
    each source names a tool, its table and the draft a row is armed into, so
    "deck", "composite", "stepping", "uplight" or "step light" find their row
    and a click arms that row, and a row added to a table is searchable without
    touching the search. Tools no tab lists (Edit footprint) sit in
    `SEARCH_EXTRA_TOOLS`. A multi-word query matches its words anywhere in a
    row ("corten fire"). A test walks every row of every table. The Structures tab draws fences and
    gates from `game.fenceDraft` at 3/4/5/6/8 ft in twelve materials —
    Black Aluminum, Wood Picket, Cedar Privacy, Horizontal Slat, Split Rail,
    Vinyl, Chainlink, Garden Wire, Brick, Stone Wall, Woven Hurdle and Bamboo
    Screen — the height chips showing only the spans that material is really
    built at (`fenceStyleHeights`). Its chips paint through the garden's own
    `fencePanel`, so a chip cannot advertise a fence the canvas does not draw,
    and the chip height tracks the real feet. Plus **fire
    pits** (§12g) from `game.firepitDraft` — a style (stacked stone, brick,
    concrete block, steel, fire bowl), the finish that style is made in, a
    shape and size (round 24/36/48 in, square 36 in or 24x48 in, the bowl round
    to 36) and, for the oblong one, a Turn — `FIREPIT_STYLES`/`FIREPIT_FINISHES`/
    `FIREPIT_SIZES`/`firepitTileSize`, behind their own drill-in whose chips are
    each the pit itself. Fire pits live in `game.firepits` keyed by origin tile
    (`{style,finish,shape,size,face,t}` or `{removed:true}`; an older
    `{shape,size}` record is fieldstone), reserve a mature footprint via
    `firepitFootprint`/`canPlaceFirepit`
    (refused under house/door/water/plants/bulbs/fences/lights/shrubs),
    claim their whole footprint (`firepitAt`), and render through
    `drawFirepit` → `drawFirepitArt` (a real-size solid with a visible inside
    and a fire, bigger by night, snow on the cap in winter).
    Boulders live in `game.boulders` keyed by origin tile (`{type,stone,face,t}`
    or `{removed:true}`), a form-and-size TYPE, a STONE and a turn (§12h), use
    `boulderTileSize` for the footprint (a turned long stone swaps it), block
    planting, render through `drawBoulder` → `drawBoulderArt` as solids at real
    size, and reach the plan sheet to scale and the planting list by weight.
    **A boulder is drawn from `groundCenterRot`, not from its corners** (Sep
    2026). It positioned itself through `footprintScreenPoly`, the four footprint
    CORNERS pushed through `screenOf` — the tile-corner lattice run through the
    tile transform, §10's trap — so every boulder sat a half-tile off its ground
    at rot 1-3: measured on the ink, ~+39px in x at rot 1, -39px in y at rot 2,
    -38px in x at rot 3, for the 1x1 stones as much as the 3x3 ones (the corner
    mean is not the tile centre even for one tile, so "1x1 is right by
    construction" held only for pieces already on `groundCenterRot`). The dressed
    stone also drew its two side faces behind its own top at rot 2, so it lost
    12px of height there. `drawBoulderArt(ctx,cx,cy,b,season,axes,seed)` is the
    camera-free half: a rounded stone takes its radii from the footprint's own
    screen span, `(w+h)·TILE_W/2` by `(w+h)·TILE_H/2`, which is the same at
    every rotation, with **`BOULDER_FILL`** holding the old fractions exactly —
    so every type at rot 0 is **byte-identical** to before (0 differing pixels,
    Summer and Winter). Rounding those to two places moved 6-10% of a stone's
    ink by up to 128/255, the thin outline stroke landing a sub-pixel over; the
    root-2 inscribed-ellipse basis agrees for a square footprint and cannot
    reproduce both oblongs with one constant. The dressed stone is a box in its
    own frame through the camera's axes, so it turns with the view, and its faces
    are shaded by SCREEN side rather than by which edge of the stone they are, so
    the darker face stays on the left. `footprintScreenPoly` is deleted with its
    last caller. `structDrawBox` for a boulder went from pad 42 / up 123 / down
    24 to pad 15 / up 39 / down 39 — it needs 1px beyond its tiles on flat
    ground, and the up/down are a SLOPE allowance, half the earthwork range,
    because the centre is the mean of two tiles' elevations and the sprite is
    anchored on one (removing it, 52 of 72 sloped cases escape by up to 12px).
    Sprites 54% of their old memory; `verifyStructureSprites` 0.002-0.003% at
    all four rotations, nothing clipped; `measureFootprintCentres` now covers
    boulders and flags the old painter at up to 41.5px. (The flat painter this
    paragraph describes, `BOULDER_FILL` and all, was replaced by the solids of
    §12h in 0.9.63; the positioning lesson is what still stands.)
    Plus **pergolas** (§12f) behind their own drill-in, in four materials at
    7/8/9 ft — a roof you drag out corner to corner (a tap lays one 10.5 ft
    square), with tables, pots and planting under it and climbers on it.
    Plus **water features** (§12d) — birdbath, bubbling urn, bubbling
    millstone, tiered fountain, stone water basin, wall spout, stock tank pool
    and reflecting basin, each in the finishes that piece is really made in,
    behind their own drill-in beside the fire pit.
    Fire pits, boulders and water features erase as Landscape, move/rotate/copy
    in selections, and eyedrop with Pick. The **Furnishings** tab holds **seating**, **containers** (§12b),
    lighting and **garden pets** (§12a); **garden ornaments** (§12j) are on Features. Seating is bench 4/6 ft, Adirondack chair,
    dining chair, stool, bistro table, dining table, picnic table and sun
    lounger, each in the finishes it is really made in (`SEAT_TYPES` /
    `SEAT_FINISHES`, §12b), each claiming its real footprint.
    **Every tool on a card tab is one idiom** (`cards:true` in `TRAY_CATS`:
    Structures, Features and Furnishings): each has a CARD on the tab's
    opening page (0.9.116 for Hardscape, every card tab since 0.9.153;
    `TOOL_CARDS`, `renderCardTabHome`, with each tool's draft, normaliser and
    label in `TOOL_DRAFTS`: the tool's own draft drawn by the
    painter the garden uses for it, on a lawn-green plate that is the same in
    both themes, since a black aluminium fence on loam is invisible; a line
    saying what it is; and what it is set to, in the brush bar's words). Over
    them are the things people place most on that tab (`TOOL_PICKS`, `armToolPick`,
    `toolPickOn`: a cedar fence, a stone wall and a pergola; a birdbath, a brick
    fire pit and a sphere; a teak bench, a terracotta pot and a path light), each
    armed in one tap with nothing further to choose; a pick is the one in hand
    whichever way it is turned. Lighting, containers, ornaments and pets were
    laid out flat on their tabs and now have a page each like the rest. A card
    hands the whole tray over to the tool's own options behind `game.drill` (one
    shared `backBtn` serves them all — it was three byte-identical closures and
    the fourth was what prompted extracting it). Seating was the exception until
    Sep 2026: nine chips laid flat under a `Seating` heading below the summary
    buttons, which read as a different kind of thing from the tools beside it
    and needed a `!game.drill` guard to keep those chips off every other tool's
    sub-page. Its page is Seating / Finish (only the armed piece's) / Facing,
    every chip the piece itself through `drawSeatChip`.
    **Every landscape-piece branch of `pickAt` therefore has to name its own
    destination**, because the eyedropper is the one route that arms these tools
    from outside the tray: each calls `openToolPage(k)`, which sets the tab that
    holds the tool and `game.drill` to its own sub-page, because
    that is where the picked material, height, shape, size or finish is a
    visible selected chip. Fence used to set nothing and inherit whatever page was open,
    so eyedropping a brick fence while the Fire Pit page was up left you looking
    at fire pit chips. Set it BEFORE `setTool` — `rememberBrushTool` reads
    `game.drill` from inside it, so a stale one is also written into
    `lastBrushDrill` and the rail restores the brush onto the wrong page later.
    The House tab
    is its own icon tray: Place tool + size/wall/roof buttons in labeled
    sections (`.tray-sep`, now a horizontal small-caps label, not rotated).
    The left canvas toolbar owns every tool that sets `game.tool` —
    Hand/Select/Ruler/Plant/Erase/Pick — plus Undo/Redo below a divider; the
    view tools that do NOT (Rotate, Layers) sit in the top bar beside the
    season dial, and Fill lives in the Select tray. On a 390px-tall viewport
    the seventh row pushes Undo/Redo past the fold and the rail scrolls for
    them; that is accepted rather than shrinking rows below the 44px touch
    minimum, and both also have Ctrl+Z and the two-finger tap. Plant
    arms the last drawable brush (plant, path, bed, or water; house/fence do
    not overwrite that memory) — **and nothing else** (`visiblePlantChoice`,
    0.9.28). With nothing chosen yet, or the remembered plant filtered out of
    this garden, it opens the library on the plants and says to pick one. It
    used to fall back to the first species in the open category, so pressing
    Plant in a fresh garden armed blue grama with nothing on screen saying so
    (the library was shut, taking its "Now placing" row with it), and the next
    tap planted a species nobody chose. Whether the remembered plant still fits
    is asked of `plantFits()` directly: it was `trayKeys().includes(k)`, and
    `trayKeys()` SORTS the catalog by style score and name, 7.4ms to answer a
    membership question (0.9.33; a test compares the two for every species).
    **The brush bar's Draw/Drift/Matrix, Grid/Free and Age do not re-arm**
    (`applyBrushOption`): with a plant armed, which is the only time the bar
    shows them, they set their flag, repaint the bar and the sheet label
    (`renderCvRow`) and stop. Going through `armPlantToolFromRail` rebuilt the
    catalog, the sheet and the rail for a change only the brush bar shows, 24ms
    a tap (34 in the phone layout). Kept from re-arming: Fill goes off and an
    open tool menu closes. Dropped: jumping the catalog back to the armed
    plant's category. With nothing armed they still arm, since that is the point.
    **`brushTrayCatForTool`/`toolFitsBrushTray` answer which TAB a tool is
    browsed on, and both read `TRAY_CATS` rather than restating it.** They were
    hand-written `k==='fence'||k==='firepit'||…` chains duplicating that table,
    so every tool added to a tab after they were written was missed — four of
    seventeen. `wall` answered `landscape`, because the chain asked "is it a
    material" before it asked which tab it is on; `pot`, `seat` and `pet`
    answered `null`, which makes `rememberBrushMenu` bail and leave
    `lastBrushTrayCat` pointing at whatever was browsed before, so arming a pot
    and restoring it from the rail opened the **Grasses** catalog with a pot on
    the brush. The table is the fact — asking it is both shorter and correct by
    default for the next tool that joins a tab. A test pins all seventeen.
    Its style toggles — Draw/Drift/Matrix and
    Grid/Free for herbaceous plants, a **Height** seg (`woodySizeChoices` →
    `game.woodySize`/`chooseWoodySize`, 0.9.221; it was T10's New/Young/Mature
    Age seg) in their place for woody brushes,
    plus the shared disc **size** dots for the sizable
    material/elevation brushes, and the **Fill** chip — dock in the palette as
    the `#brushBar` segmented controls (`renderBrushBar`), not a floating flyout.
    In the docked library this is the fixed final row: a selected swatch,
    **Now placing** name, contextual **Grid/Free** placement toggle for
    herbaceous plants, and the remaining tool-contract controls below. It is a
    real layout row rather than an overlay, so the last result card stays visible.
    (The Ground tab ends in an **Edges** row, Organic/Formal — `game.edgeStyle`
    — after the shelves. It hangs off the TAB, not off an armed
    tool: gated on `game.tool==='path'||'bed'||'water'` it vanished the moment
    you armed Edging, which it governs, and — since entering a garden arms Hand
    — was simply absent every time you reopened one, with no hint that arming
    Path was the way back to a garden-wide setting.) New garden entries start on
    Hand so accidental painting is harder. The **Garden criteria** dialog holds
    the garden's eligibility controls and is opened from the garden menu or the
    foot of the catalog's filter tray; light, moisture, flower colour and bloom
    season are that tray (above).
    The dedicated Plants Find field is debounced and searches common name,
    Latin name, cultivar name, roles, and category across every plant category;
    typing temporarily replaces the category facet with **All matching plants**
    and persists that prior category as `returnCategory`, while clearing or
    escaping returns to the correct per-garden browse category without
    disturbing the active garden criteria or palette source.
    **Plant Find refreshes results in place after its 120ms debounce.** Keep
    the input node, focus, caret/selection direction, source/filter controls,
    category scroller, and placement footer mounted. Only result cards,
    category counts/selection, and the result/header counts change; typing
    must not call `renderCvRow` or reapply sheet state. Category buttons that
    still match retain their nodes. Read `activeDiscovery()` for each edit,
    since the input outlives the query that created it. Composition waits for
    `compositionend`; its Escape must not reach the garden shortcut. Full
    panel rebuilds cancel pending search work. The narrow refresh shares
    `trayStateSig` with the full renderer, ignoring only the discovery search
    fields and transient category-focus request, so unrelated changes still
    rebuild normally. Real DOM regression coverage lives in
    `tests/browser-search.cjs` (installed Chromium, or `PP_FIREFOX_PATH` for
    stock Firefox; optional `PP_SEARCH_GARDEN` imports a local garden fixture).
    **Discovery caches have separate lifetimes.** Exact-reference search text
    and bloom/color metadata are indexed once for the page's immutable plant
    catalog. Eligibility is retained only for the current normalized garden
    filters plus the challenge's actual `match` rules, including in-place rule
    changes. The current source's eligible references are sorted once per
    criteria/style/source change; queries, categories and flower filters narrow
    that ordered list. Favorites/palette membership also keys off the collection
    revision, which advances when asynchronous storage loading completes. Do
    not key eligibility on a challenge ID alone, or mix style recommendations
    into the underlying planting eligibility. Query-result memoization still
    ends with each synchronous render; caches do not accumulate past queries
    or past garden criteria.
    **Discovery thumbnails allocate artwork near the visible results.** A
    same-size placeholder reserves each offscreen image's space. One
    `IntersectionObserver` per result view paints within a 120px margin of the
    results viewport; the existing 128-entry artwork LRU supplies the actual
    canvas node, avoiding a second canvas allocation and bitmap copy. Each
    exact reference appears at most once in a view. Retiring a view disconnects
    its observer and detaches its mounted canvases so cached images cannot keep
    old card trees alive. Collapsing pauses observation explicitly (the phone's
    clipping animation alone is insufficient); expanding resumes it without a
    panel rebuild. Browsers without the observer paint synchronously. Preserve
    exact cultivar/season keys, deterministic pixels, scroll restoration, and
    the artwork's independence from UI theme.
    The planner top chrome is one connected dark loam bar: the season/day-night
    cluster stays top-left, view tools remain centered on desktop, tablet/phone use
    the compact view-tools menu, and Menu stays at the far right within the same
    surface. `.hud-top` spans `grid-column:1/-1` as a grid row in the docked
    shell, so it does not need to dodge the library and never has since the grid
    landed (an old `right:calc(--organic-library-width …)` on it was dead code —
    `position:relative` + `inset:auto` meant `right` only ever resolved to 0).
    The glass
    performance fallback removes blur without changing the loam/seedhead/bronze
    palette. Safe-area padding keeps phone controls
    below a notch; `viewport-fit=cover` remains required for those insets. Left = the
    **season dial**: a local stroke-icon sun/moon day/night toggle (`#btnDayNight`/
    `updateDayNightBtn`, promoted out of the Layers menu — it flips
    `layerVis.night` to relight the world and switch lighting on) next to the
    **season box** (`#btnSeasonBox`): a compact readout (season name +
    early/mid/late phase) whose interior `#seasonFill`
    fills left-to-right with the season's progress, tinted by `SEASON_FILL`
    (Spring easter green, Summer dark green, Fall the bronze, Winter a darker
    blue) — this replaced the old thin progress line and the Advance/Pause
    buttons. **The fill is MOVED, not resized** (0.9.123): it is the box's full
    width, slid in from the left by `updateHUD` (`translateX(progress-100%)`)
    and clipped by the box. As a `width` it was a layout of the top bar every
    time it stepped, which under fast-forward is every frame (113 layouts a
    second measured, under 1 now), and it left the layout dirty for whatever
    read it next. No `will-change` on it: a layer there would take the season
    name off sub-pixel text. The fill runs at `.55` opacity with a crisp 2px ink-channel
    leading edge (`.season-fill::after`): at the old `.18` it washed out to
    grey and the season's end was invisible, and the edge is what makes "how
    far through am I" legible rather than a soft gradient guess. **The opacity
    is bounded by dark theme over Spring** — the lightest band under the
    lightest text — which measures 5.34:1 at `.44`, 4.66:1 at `.50` and 4.17:1
    at `.55`; the last fails WCAG AA, since the name is 15.5px/600 and gets no
    large-text allowance. `.55` is therefore paid for by deepening Spring's
    `SEASON_FILL` 5.5% (`#7fc24e` → `#78b74a`), restoring **4.52:1**, the floor
    across every band in both themes (light theme would tolerate `.71`). The
    fill also goes flat grey `#8c867c` while the clock is paused, which design
    mode starts as. **Hold** the box for 360ms to
    fast-forward (`game.ffActive`; the loop adds `FF_RATE` game-ms per real-ms,
    ~2 garden days/sec). **That advance reads REAL elapsed time, capped at
    `FF_MAX_STEP_MS` (250) — it must not share the frame loop's 50ms `dt`
    clamp**, which silently made the fast-forward RATE a function of
    framerate: full speed only while a frame fits in 50ms, and proportionally
    slower past that. Measured against the intended 2.00 days/sec — 67.88ms
    frames gave **1.47** (74%), a 169.7ms stall **0.59** (29%), a 552ms one
    **0.18** (9%) — so a season took 8 seconds on a fast machine and up to a
    minute and a half on a slow one. It was reported as one heavy garden that
    "can't fast forward" while every other garden felt fine, which is the
    shape of a bug that scales with frame cost rather than switching on. The
    cap stays because a resumed tab hands back one enormous gap; it is just
    the app's own threshold for that (`dbg.GAP_SUSPEND`) rather than a frame
    budget, so 4fps and up now runs true and one frame can never jump more
    than half a garden day: a **masked conic ring** (`.season-box::after`, animated
    through the registered `--hold-sweep` property) traces the hold and the
    calendar line changes to **Fast-forwarding** while it is active.
    **That 360ms deadline is checked from BOTH a `setTimeout` and the frame loop**
    (`pollFastForwardHold`, called by `frame()`), through one idempotent
    `armFastForward`. A timer alone is not enough: Firefox prioritises the
    refresh driver, so a main thread saturated by rendering can starve a
    normal-priority timer outright. Measured in a 23.05s Gecko profile of a heavy
    garden — 320 long tasks totalling **22.90s**, median 71.4ms, the thread ~99%
    busy — **four** long presses (5737, 4618, 1180 and 3649ms) never ran the
    360ms callback at all; the only timer callbacks inside those holds fired at
    +70..74ms and belonged to something else. All four `--hold-sweep` transitions
    completed on schedule, because the COMPOSITOR drives those, so the box looked
    like it was arming the whole time — then each press released still in
    `hold-arming`, took the short-tap path and toggled the Time menu. A
    five-second hold read as a tap, and fast-forward appeared not to work at all
    on the one garden heavy enough to starve the timer. The frame loop is the one
    thing guaranteed to run there, because it IS the work doing the starving. The
    timer stays: it keeps activation crisp at 360ms on an idle thread, where the
    next frame could be a frame late. Reproduced deterministically by dropping
    only the 360ms timer — before, it never armed and the menu opened; after, it
    arms at ~438ms and time advances. The ring
    takes `border-radius:inherit`, so it always matches the box — it replaced
    an SVG `<rect rx="5">` in a fixed `150x34` viewBox with
    `preserveAspectRatio="none"`, which drew 5px corners inside a 10px box and
    distorted to a 4.4×6.5px ellipse on a phone: visibly a square sitting
    inside the rounded box. Do not reintroduce fixed-viewBox chrome geometry
    over a box whose size changes per breakpoint. A short **tap**
    TOGGLES the time menu (`openPause`/`closePause` → `#pauseScreen`), a
    **dropdown** that `openPause` pins just under the season box
    (`position:fixed`, JS-set `top`/`left`), whose primary button is a
    Pause/Resume toggle. The dropdown's backdrop is **pointer-transparent**
    (`#pauseScreen{pointer-events:none}`, panel `auto`) so the season box
    keeps working while the menu is open — a hold still fast-forwards (and
    dismisses the dropdown); dismissal is a document-level capture
    `pointerdown` outside the panel (`pauseOutsidePress`), not a backdrop
    click, so the press also acts on whatever it hit. Crossing a season
    boundary naturally or mid-fast-forward runs a **season crossfade**
    (renderer.js `seasonFade`, now the one crossfade a turn of the view and the
    lights also use, §11i): the last frame of the
    old season is snapshotted once and dissolves over the new season's live
    frames for ~1.1s (one `drawImage`/frame; the season-keyed ground bake
    and sprite caches are untouched; skipped when `reducedMotion()` says so
    — the app's own Motion preference, not the raw media query — and reset by
    `enterGarden`; `hasTransientGardenWork` keeps frames live
    while it runs). The menu's explicit Skip suppresses this once so it lands
    on the destination palette immediately; Skip doubles as the gardener's
    seasonal-colour comparison control, and blending old green foliage over
    new burgundy creates a misleading olive/bronze transient. Having no
    crossfade to hide behind is also why a Skip is PREPARED and lands in one
    frame (the prepared-Skip note in §11, beside the sprite look-ahead). After the
    box sit the **view tools** — Rotate and Layers
    (`#btnRotateTool`/`#btnLayersTool`, the controls that do not set
    `game.tool`; Select and Ruler moved to the rail); the season box `flex-shrink`s (explicit
    `width` + lower `min-width`, not `flex-basis` — a content-sized parent
    ignores the basis) so the box + tools + Menu all fit a 360px phone, with a
    `≤359px` query tightening gaps/buttons for legacy widths. Right =
    the **action bar**
    (`#actionBar`): the **Library** toggle (`#btnLibraryToggle`, docked tiers
    only — see below) and a stroke-icon Menu (Undo/Redo moved down to the canvas
    rail). **Not `#btnLibrary`**: that is the main menu's Plant Library button,
    and the toggle first shipped with the same id, so `getElementById` wired the
    toggle's handler onto the MENU button and its SHEET `display:none` would have
    hidden the main menu's Plant Library on every phone. A test now refuses any
    duplicate id in `index.html`. The Menu opens `#gardenMenu`, so the infrequent
    outputs sit one tap behind Menu rather than in a permanent row.
    **It is three groups and a pinned footer** (0.9.114; `.gm-head`, `.gm-body`,
    `.gm-group`, `.gm-row`, `.gm-foot`, styles.css): *Plans and lists*
    (Planting list, Design plan, Bloom calendar, Share garden), *This garden*
    (Garden criteria with its value on a second line, Planting schemes with its
    count) and *Help* (Tool guide, Tour the controls), then Settings and Save &
    quit side by side in a footer that does not scroll. A daily garden adds
    *Today's challenge* (View brief, Finish design) on top; outside one its two
    rows are `.hidden` and `.gm-group:not(:has(.gm-row:not(.hidden)))` hides
    the empty group, heading and all. Each row is an icon from the sprite and a
    `.gm-name`. It was eleven identical outlined buttons and a Close: measured,
    236x657 on a 375x812 phone with the filter row wrapped to two lines, and at
    320x568 it scrolled (655 in 498) with Save & quit and Close under the fold.
    Now 272x572 and 272x485, no scroll, the footer always on screen; under
    600px tall the headings drop and the rows keep their 44px. Three things to
    keep: **a row's label is written into `.gm-name`**, never the button's own
    `textContent`, which would take the icon (`syncChallengeFinishButton` checks
    the span is the button's own child, because the test sandbox's
    `querySelector` hands back a stub that is not); **the value spans keep their
    ids** (`#filterLbl`, `#schemeLbl`), and the filter value ellipsizes with
    the whole of it in the row's `title`; and focus on open goes to
    `.gm-body .gm-row:not(.hidden)`, the first row on show. **The Golden-hour
    photo row is gone**, with its handler and `takePhoto()`.
    **The Menu glyph is three bars that cross into a close mark while the menu
    is open** (`.menu-bars`, keyed on the `aria-expanded` that `openOverlay`
    already keeps). They are elements, since the sprite's hamburger is one path
    and cannot move its bars apart, and they move by transform and opacity only;
    forced colours discard a background, so that block restates theirs.
    `#gardenMenu` is a compact **dropdown**, not a centered
    modal: `openGardenMenu()` measures the action bar's rect and pins the panel
    just under the Menu icon, right-aligned to it (`position:fixed`, JS-set
    `top`/`right`); `--garden-menu-top` also caps its height to the remaining
    dynamic viewport, with bottom safe-area space and internal scrolling so
    Save & quit stays reachable on small phones. Clicking the transparent
    backdrop dismisses it. So it drops
    from the corner over the still-visible garden instead of covering the
    screen. The readout shows the season + early/mid/late phase
    (`clockMeta`/`seasonPhase`), never a Year/Day count — a garden day is 20s of
    real time, so the calendar was meaningless to a planner and its markup is
    gone along with End Day. At 767px and below
    the library has collapsed/half/full states: `#sheetHandle` moves among them
    while you paint (`applySheetState`, `game.sheetCollapsed`). The half state is
    capped at 55dvh (480px maximum) and gives its remaining height to the result
    scroller so it cannot quietly become a nearly full-screen sheet. **Half state
    keeps only what you browse WITH** — the counted category strip, the results and
    the brush footer. The title, the Plants/Landscape switch, the source picker,
    Find, **and Filters** (trigger and `.discovery-filter-summary` alike) belong to
    full, one tap up. Hide the two control STACKS rather than their contents one at
    a time: `.discovery-controls` and `.landscape-controls` each carry a 44px
    `min-height`, so emptying them leaves a band of nothing across the one state
    whose point is seeing the garden. That is also why the filter row went — a lone
    full-width trigger was the last 50px of chrome between the strip and the
    results, and the summary chip would have re-opened the same band whenever a
    filter was active (the strip's own counts already report the narrowed set).
    Half `#trayTabs` measures 73px (plants) / 80px (landscape), against 227px at
    full. **The sheet has
    no in-header close control** — the handle's down/up chevrons already own sheet
    state, and a second, differently shaped collapse control no longer sits one
    row under them. (Since 0.9.28 no tier has one: the round `.catalog-close` is
    gone from the markup, and on the dock the top-bar toggle is the door.)
    **Since 0.9.115 the sheet's handle carries the Plants/Landscape switch at
    half and full height** (`#sheetMode`, mounted by `buildToolTrayInner` when
    `mobileSheetUi()`; collapsed, the handle still says what is on the brush),
    the title block is hidden on the sheet, and the three controls left (source,
    Find, Filters as an icon with a count) share ONE row
    (`renderDiscoveryControls` with no `modeControl`). Above the first plant a
    phone had 332px: handle 48, title 71, two control rows and the strip 179, a
    second count line 23. It is 281px now WITH the category grid, and at half
    height the control stack is hidden whole. A press on the switch is not a
    press on the grip (`wireSheetHandle` ignores `.sheet-mode`). Find is 16px on
    the sheet, since iOS zooms the page to a smaller field it focuses. The notes
    below about the switch's row describe the DOCK, where it is still the first
    control row. **The "Now placing" footer is two 44px rows on the sheet**
    (0.9.116): it was 132px with a plant armed, two rows of 50 and 54px for 44px
    targets under 10px of padding, and is 108px (100 with a surface). The
    eyebrow over the name is clipped, not removed, and a seg option keeps its
    44px target by reaching 2px into the track's own inset. On a 320x568 phone
    that is 179px of list against 155; with a plant chosen and its detail open
    that is still less than one row of pictures.
    The **Plants / Landscape switch stays usable in the Landscape catalog** on the
    sheet: its `.catalog-control-row` pairs the switch with the landscape search,
    and the search's old `flex:1 0 100%` (from when it owned a full row) claimed
    the whole row and crushed the switch to 8px — i.e. the sheet's Landscape view
    had no way back to the plant library.
    **The switch is content-sized (`flex:0 0 auto`) in BOTH catalogs, and that is
    load-bearing rather than incidental: it is the control your finger is still
    on when the catalog changes under it, so its box must not depend on which
    catalog is open.** It used to — `.catalog-mode` grew to fill its row
    everywhere except `.landscape-controls`, and since the row partner differs by
    catalog (source picker vs search) the switch measured **249px in Plants
    against 147px in Landscape** at 375px full, **359 against 147** at half, with
    the *Plants* segment going 121px to 56px. A second rule compounded it:
    `#trayTabs.has-discovery` re-declared the tray padding, and being id+class it
    out-specified the later SHEET `#trayTabs` block, so the padding ALSO changed
    with the catalog (8px sides / 5+6 ends under Plants, 12px / 8+10 under
    Landscape) and the switch shifted 4px across and 3px down as well as
    resizing. Both are gone: one `.catalog-mode` rule serves both catalogs, and
    `has-discovery` no longer pads. Segments are equal because the control is an
    `inline-grid` with `grid-auto-flow:column;grid-auto-columns:1fr` — equal
    columns sized to the widest label, for any number of `TRAY_GROUPS`, where
    `repeat(2,1fr)` would break silently on a third. Measured after: **174px with
    83px halves** in all four sheet cases (Plants/Landscape × half/full) at 320,
    359, 375 and 820px, and 178px with 85px halves everywhere on the dock, which
    had a milder version of the same jump (170.2 vs 157.7). Neither label
    truncates at 320px, where the partner still gets 122px.
    Collapsed leaves
    only a compact context label + swatch of the armed plant
    (`drawSheetSwatch`); the brush bar returns in half/full. The mobile palette is full-bleed
    (edge-to-edge, 28px top corners, docked to `bottom:0` with
    `padding-bottom:calc(6px + env(safe-area-inset-bottom))` so the catalog
    clears the home indicator while the tray background runs to the screen
    edge behind it). `#sheetCatalog` remains mounted across those states, so
    its scroll position survives. `applySheetState` performs a measured-height
    FLIP on the parent (px start/target, then clears the inline height), because
    transitions still need concrete start/target pixels even though the half and
    full resting heights are CSS-governed;
    this makes all six directed collapsed/half/full transitions reversible,
    including rapid interruptions. Reduced motion skips the interpolation.
    **Because that inline height is cleared the moment the transition ends,
    `sheetTargetHeight` must return where the CSS will REST the sheet — so it
    MEASURES (clear the inline height under `.sheet-measuring`, which kills
    transitions, and read the rect) rather than re-deriving a number from
    viewport rulers.** `full` used to be
    `min(trueViewH(), visualViewport.height) - --sheet-safe-top`, and a soft
    keyboard shrinks `visualViewport` while `100dvh` — what the CSS actually
    uses — does not move: measured at 375x812 the sheet rests at **751px** while
    that expression returned **451px**, within 5px of the half state's 447. And
    `renderCvRow` calls `applySheetState` on EVERY `buildToolTray`, so the
    debounced catalog Find rebuild ran one per keystroke — **typing in the
    search collapsed the full sheet to half height and snapped it back, once
    per letter** (0.8.41; both the plants Find and the landscape one). The clamp
    never bought the keyboard clearance it looked like it was buying, since it
    only ever held for the 200ms of the transition. It also disagreed with the
    CSS on iOS Safari with the URL bar expanded, where `trueViewH()` is the
    largest ruler (100lvh) and the CSS is 100dvh — so measuring is right in both
    cases. Consequence to know: with the keyboard up the full sheet keeps its
    751px and the keyboard overlays its lower third (the Find field sits at
    y=243, well clear, and the results scroll internally). Making the sheet
    genuinely sit above the keyboard is a separate job and has to be done in
    CSS — a `--sheet-vv-h` the JS keeps in sync with `visualViewport` — or the
    two sources of truth diverge again and the flicker comes back.
    **`applySheetState` lays the sheet out only when its GEOMETRY changed**
    (`sheetLaidOut`, 0.9.33): the state, the tier, and whether the photo editor
    has hidden it (visibility, which the rail reservation and
    `usableCanvasRect` both read). Otherwise it refreshes only its words and
    pictures (`syncSheetChrome`: the Now placing label, handle, chevrons,
    swatch and library chip, which follow the armed tool) plus
    `syncDiscoveryArtVisibility`. Because `renderCvRow` calls it on every tool
    change and every catalog rebuild, the full path was a tax on every tap: on a
    phone the measuring classes swapped across the whole ~950-node catalog and
    its height read twice, 6-7ms even going Hand to Ruler; on the dock it ran
    `settleViewportChange` — both canvases, the compass, the chrome menus, eight
    throwaway measuring divs, 29-31 `getBoundingClientRect` calls — for a
    library that had not moved. A FLIP already in flight to the same state is
    left to finish, which is what restarting it from mid-flight amounted to.
    Only the collapsed state clips its content
    (half/full must let the category popover escape above the sheet). In phone
    half/full states the handle spans and visually joins the full-width sheet;
    collapsed returns it to a compact inset bar. At 768px and above `.hud-bottom`
    is the right-docked dark library; desktop/tablet deliberately have only
    two levels, open and shut, and **one door: the top-bar Library toggle**
    (`toggleLibrary`/`syncLibraryChrome`, tray.js; the L key; 0.9.28), pressed
    (`aria-expanded`, border and fill) while the library is open. It replaced two
    controls for one job in two places — a round ✕ in the library header, which
    read as "close" and minimised, and a launcher in the canvas corner that wore
    Menu's hamburger icon and said "Plant library" even on the Landscape tab.
    Closing still flies a ghost of the panel (`flyLibraryToLauncher`), now UP into
    the toggle. Escape also minimizes. **The corner now holds the "Now placing"
    chip** (`#btnLibraryPlacing`): the brush bar and its Now placing row are the
    library's footer, so shutting the library took them with it and nothing on
    screen said what a tap would plant. The chip shows the armed brush's swatch and
    `sheetContextLabel()`, only while a placement tool is armed with the docked
    library shut, and reopens the library to change it. The phone sheet has no
    toggle and no chip — its handle already carries both jobs. Zoom/Fit sits in a
    dark loam pill at the bottom-left on these sizes.
    The active plant result card uses the same terracotta selected treatment independently of
    its Favorite heart. **Canvas full-bleed under
    `viewport-fit=cover`:** an iOS standalone PWA with `black-translucent` has a
    short *fixed* layout viewport (e.g. 812 on a 874 screen, screen minus the
    top inset), and iOS clips every `position:fixed` layer to it — so a
    full-height fixed canvas still left the bottom safe-area strip showing the
    propagated root `--viewport-fill` background. The root bg *does* paint the
    whole screen, so the fix is to paint the canvas + HUD as **document
    content, not fixed layers**: `html,body` get `min-height:100lvh`
    (the full screen) + `position:relative`, and `#gameCanvas`/`#menuCanvas`/
    `#hud` are `position:absolute` inside that full-height body. `sizeCanvas()`
    still forces the canvas box to `trueViewH()` = `max(innerHeight,100vh,100lvh)`
    (the largest ruler; `innerHeight`/`100%`/`100dvh` report the short height)
    and derives the buffer + `VW`/`VH` (used by `render`, `evPlacement`,
    `snapCam`, `menuRender` in place of `innerWidth/innerHeight`) from it — so
    the garden fills the screen and clicks stay true. **Width** is *not* forced:
    `sizeCanvas` clears its own inline `style.width` before measuring, then reads
    the CSS `width:100%` back off `getBoundingClientRect()` — otherwise the inline
    width it set last time wins over the CSS and freezes width across resize /
    rotation (only height escaped, via the fresh `trueViewH()` probe), stranding
    a dead body-bg strip. `trueViewH()` is **memoised for the rest of the current
    task** (0.9.33): each probe appends a div and removes it, dirtying layout
    for the next geometry read, and one `settleViewportChange` probed eight
    times. It is deliberately NOT kept until the next resize, because the rAF
    re-settles after an iOS rotation are tasks of their own and must each probe
    fresh — that late re-measure is what the pair of rAFs is for. `resizeCanvases` (on `resize`/`orientationchange`) then
    re-`snapCam`s and re-pins open chrome.
    **The root background is the colour of the iOS status bar band**
    (`syncStatusBand`, `statusBandColour`, `statusBandPick`, view.js;
    `menuTopColour`, screens.js; 0.9.213). Since iOS 26.1 (WebKit bug 301994,
    still reported in iOS 27.2) a Home Screen web app no longer shows its page
    behind the status bar: the page is still laid out under it,
    `env(safe-area-inset-top)` still reports the inset and black-translucent is
    still set, but iOS covers the strip with an OPAQUE band filled with the root
    background colour, and nothing on the page draws over it. The garden set a
    fixed `#4b5044` there (it had been a bottom-strip fill), so the top bar's
    59pt of safe-area padding sat under a grey-green strip and the bar looked as
    if it stopped short of the top of the screen (reported Dec 2026, measured
    off his screenshot: the band was exactly that colour, the bar's buttons
    flush against it). The root colour now follows what meets the band:
    `elementsFromPoint` at five points across, 12px below the inset (a panel
    just shown is still rising the 8px of its entrance), looking through
    controls (a button sits on the surface that meets the band) and laying any
    translucent layer (a dialog's scrim) over the first opaque one; the colour
    covering most of the seam wins. A canvas is not a CSS colour, so the menu's
    border is worked out at the seam (`menuTopColour`: the sky gradient, the
    sun's glow, the title's shade while the menu is up) rather than read back
    off a GPU canvas. It is asked on `show()` (and 400ms later, for screens that
    fill in from storage), `openOverlay`/`closeOverlay`, `applyTheme`,
    `settleViewportChange`, `enterGarden`, `finishGardenOpen` and a menu season
    change, never per frame. `setViewportFill` skips an unchanged colour and
    still writes the theme-color meta, which Android reads. **Check it with an
    emulated inset**: Chrome's CDP `Emulation.setSafeAreaInsetsOverride`
    (`{top:59,topMax:59,...}`) gives `env()` a real value, and a fixed div of
    `height:env(safe-area-inset-top)` painted the root colour stands in for the
    band; compare its pixels with the row just below it. A `?debug`/`?vp`
    URL or a **3-finger tap** shows a viewport diagnostics panel. The chrome
    panels are glassy (`backdrop-filter` blur). There is no Save
    button — autosave fires after settled edits, on day change, quit, and
    visibilitychange/pagehide.
    Pausing/resuming (now the time menu's primary toggle) freezes or resumes day
    progression without blocking editing; the menu (opened by tapping the season
    box) also offers Skip to next season/year, with no confirmation; a Skip
    toasts the season it lands on, and lands once its destination is baked
    (§11), which opening this menu has usually already done. Zoom: `ZOOM = baseZoom (0.75 on phones) ×
    userZoom`, driven by pinch (two-pointer tracking in the canvas
    handlers), mouse wheel, and +/- keys. The phone zoom pill stays hidden to
    protect canvas space; the one-time Time coach also teaches pinch zoom.
    **Two fingers are a pan until they are a pinch, and a pinch zooms about the
    fingers** (`beginPinch`/`movePinch`, input.js; 0.9.39). It used to zoom
    about the renderer's fixed anchor (half the width, 24% down) while panning
    with the finger midpoint, with no dead zone — so the ordinary wobble in
    finger spacing during a two-finger PAN zoomed the view and slid the garden
    under the fingers by (zoom change) x (distance from the anchor). Fingers sit
    below that point, so the slide was mostly vertical and grew with screen
    height, which is the shape of a report of plants "stuttering up and down",
    mildly on an iPhone and badly on an iPad (found by reading, not yet
    confirmed on the device). The zoom it caused also kept `zoomStale` true, which
    denies a pan the cheap scrolled ground bake and can force a synchronous one
    (`groundZoomDriftDue`). Now the world point under the starting midpoint is
    held under the current one (tested through `worldPointAt`, the renderer's
    own inverse), and zoom engages only once the spacing moves past
    `PINCH_SLOP_PX`/`PINCH_SLOP_FRAC` (16px / 8%), measured from that moment so
    it cannot jump. A pan inside the slop leaves `ZOOM` bit-identical.
    **A two-finger tap (undo) or three-finger tap (redo) is judged over the
    whole touch sequence**, first finger down to last finger up (`touchSeq`,
    `noteTouchDown`/`noteTouchMove`, the pure `multiTapAction`; 0.9.40). It was
    judged from the second finger's landing, so a finger that dropped out and
    landed again — which is how a pinch-in usually ends, the screen merging two
    close touches — restarted it with a fresh clock and no movement, and the
    end of a zoom said Undo. A `pointercancel` also finished it like a lift.
    Now a tap needs every finger to land exactly once (`downs===max`), none to
    move past 10px from where it landed, no cancel, and the whole sequence
    under 320ms. And `pointermove` records every tracked pointer FIRST: the
    one-finger pan branch returned before that, so a second finger began its
    pinch from where the first had landed and the view jumped by the whole pan
    (250 draw units in the browser check).
    **The mouse wheel zooms about the cursor** (`zoomAt`, view.js; 0.9.214), as a
    pinch does about the fingers: the world point under the pointer is held there
    (the same camera arithmetic as `movePinch`). It zoomed about the fixed anchor,
    so zooming in on a corner of the plot slid that corner off screen (10-56 tiles
    over a dozen notches near a corner of the demo garden). The zoom pill and the
    +/- keys still ease about the anchor (`zoomStep`). An anchored tick moves the
    camera, so **the ground's pan-margin rebake stands down mid-zoom**
    (`!zoomStale` on the `panDev>=MD` trigger, renderer.js): while the zoom
    differs from the bake's, `groundZoomNeed` already asks whether ground is
    missing in the blit's own arithmetic, camera offset included. Without that a
    zoom in near a corner was 4 full bakes against 2. Measured on the demo garden
    (1066x844 canvas, 12 notches): the same bakes as before with the cursor anywhere
    but the extreme corners, where a zoom OUT from 200% takes 6 against 4, since the
    old picture shrinks toward the cursor and the far side runs out sooner.
    **A plot that does not fit at 40% may zoom out to where it does** (`zoomFloor`,
    `ZOOM_FLOOR`, `lowerZoomFloor`, `plotFitZoom`, view.js; 0.9.119). `ZOOM_MIN`
    (0.4) was the limit for every plot and `fitPlot` clamped its own answer at
    42%: a quarter acre needs 18% on a 1440px desktop and the smallest plot 13%
    on a phone, so those gardens opened as lawn from edge to edge, Fit fitted
    nothing, and no gesture could show the whole plan. Now the floor is the fit
    for this plot in this layout, never below `ZOOM_FLOOR` (0.045, where the
    largest preset fits a 320px phone) and never above 0.4, so a plot that fits
    at 40% is unchanged. It only ever FALLS within a garden (`fitPlot`,
    `restoreGardenView`, and `setUserZoom` when a zoom-out reaches it): raised
    by a roomier layout, the view would jump in by itself at the next
    `calcZoom`. `enterGarden` resets it. `userZoom` is clamped from the floor
    itself (`zoomFloor/baseZoom`): the phone's base zoom used to leave it a
    dead band, 0.4 to 0.53, where a pinch moved the number and not the view. A
    saved view keeps a zoom below 0.4 (`normalizeGardenView`).
    **A fitted opening is fitted again once the chrome has come to rest**
    (`settleOpeningFit`): `enterGarden` fits before the tray and rail are built
    and before a phone's sheet has travelled to its height, which the 42% clamp
    used to hide; with a true fit a quarter acre opened with one corner under
    the library. It refits two frames on and after the sheet lands, unless the
    gardener has moved the view.
    Cost, measured in headless Chrome (software raster, so read the ratios):
    a frame at the fitted view costs the same or LESS than at 42%, since every
    sprite is smaller (quarter acre, 1,482 plants: 8.4 -> 6.3ms desktop, 15.7
    -> 8.0ms phone; 31x31: 14.4 -> 12.9 and 11.0 -> 12.7). A full ground bake
    is the same for a plot that nearly fitted already and about a third dearer
    for a quarter acre on a phone (320 -> 429ms there), because the bake then
    holds every tile of the plot. The worst case is bounded by the plot: the
    largest one that can be made (134x134, 0.9 acre) fully out on a phone is
    several times today's phone bake, and was the one reading that looked bad
    (about 2s in software raster). Not done: a time budget on the ground job's
    four chunks a frame, which would spread that case.
    **Two ceilings, and they are not the same number**: `ZOOM_MAX` (2.0) is the
    on-screen scale the pill reports, `USER_ZOOM_MAX` (2.8) the multiplier
    applied before `baseZoom` — which has to be larger or a phone can never
    reach the top, since 200% on screen there needs `userZoom` 2.67. They were
    1.8/2.2 as three copied literals, which capped the display at 180% and a
    phone at 165%, i.e. the least magnification on the device with the smallest
    plants. Named constants now, so the three clamp sites cannot drift.
    Zooming IN is cheap — fewer tiles are visible, so the ground bake and the
    entity list shrink, and the sprite cache is already capped at 1.5x DPR.
    **Pinching the chrome must not zoom the PAGE.** Only the canvases carried a
    `touch-action`, so the rail, top bar, zoom pill and catalog were all `auto`
    and a pinch starting on any of them zoomed the browser — easy to do by
    accident, since the rail is a thumb-width strip down the edge of the
    drawing area, and unpleasant to undo in a fixed full-viewport layout with
    nothing to scroll back. `#hud` (plus `.hud-top`/`.hud-bottom` explicitly, so
    the guarantee does not rest on one distant rule) is `pan-x pan-y`: every
    scroll still works, pinch-zoom and double-tap-zoom do not. `#canvasTools` is
    `pan-y` — it only ever scrolls vertically. The canvas keeps `touch-action:
    none`, and because the effective value is the intersection down the tree,
    its own JS pinch-to-zoom-the-garden is untouched. Scoped to `#hud`
    deliberately: the reading surfaces — Plant Library, planting list, design
    plan, bloom calendar — are `.screen` elements OUTSIDE it and keep normal
    browser zoom, so text can still be enlarged where that is the point.
    `setUserZoom` clamps and snaps the camera. On phones (`baseZoom<1`) a
    big contextual action button (`setActButton`: Plant here / Plant a
    drift / Erase here / Lay path / Dig bed; hidden for the House
    tool) calls `actHere()` and replaces the instructional hint. The **plant
    card** (`showPlantCard(p,x,y)`, which adds a shade warning when coords are
    given) is placed **beside the plant it describes** (`placePlantCard`,
    `plantCardSide`, commands.js; 0.9.28), inside `usableCanvasRect()` — never
    over the docked library or the rail. It was pinned `top:108px;right:10px`,
    which on the docked layout IS the library: it covered the plant list and the
    library's own controls on every tap. With room beside the plant the card
    takes the far side of it (plant right of centre, card on the left, and vice
    versa); where there is not — a phone, a narrow window — it goes above or
    below, whichever has more room, capped to that room with a 120px floor
    (`PLANT_CARD_MIN_H`; 180 measured straight over the tapped plant on a phone
    with the sheet at half). The side is chosen on open and again when the canvas
    area changes (`repositionOpenChrome`, and the phone sheet settling), never as
    the camera moves; it is written to the card's className because that is what
    keys the compass labels' chrome avoidance.
    The plant it describes gets a **ring** (`game.focusTile`,
    `drawPlantFocusRing`, renderer.js) — only shrubs were ever marked, so a card
    about one coneflower in a drift of them said nothing about which. It is drawn
    OVER the planting like the planting pulse: under it, a mature clump hid the
    ring completely. It is sized to the plant's `spread` (capped at 3 tiles; a
    tree is ringed at the trunk), and `focusTile` rides `renderStateSig`.
    The card **stays until it is put away** (`hidePlantCard`): ✕, Escape, a Hand
    tap on open ground, a change of tool, any editing gesture (a tap that lands
    on a planted tile reopens it), undo/redo, a scheme switch, entering or
    leaving a garden. It closed itself after 8s, shorter than reading it and
    reaching for Replace…. **Escape is answered by the card before the library**
    — it had no Escape of its own, and the branch below it in input.js collapsed
    the library instead, so the card stayed and the list behind it vanished.
    Plant filters persist as `hortus:filters`.
16. **Screens** — menu, worlds list (`#worldsScreen`: open saved gardens or start
    a new one, with rename/duplicate/delete behind a per-row overflow menu).
    The single **Your gardens** menu entry opens it via `openWorlds()`.
    **It is a gallery** (0.9.108; `worldCard`): each garden is a card with its
    **automatic garden portrait** across the top at 4:3, its name (two lines at
    most), then plant count/season (`worldSaveMeta`) and size/date. The date is
    words (`worldDateLabel`: Today, Yesterday, then a short date), where every
    row read 11/14/2026. It was a list of rows with a 136px thumbnail, 3.3 to a
    phone screen; the picture is what tells one garden from another, and two
    cards to a row show five or six. `#worldList` is
    `repeat(auto-fill,minmax(var(--world-card,208px),1fr))`, 124px under 520px
    wide, which is two to a row down to a 320px phone, and
    **`grid-auto-rows:max-content`**: a card clips its picture to its corners, a
    grid item that clips has no minimum height, and in a list shorter than its
    cards the auto rows shrank until every card had lost its text. That shows on
    a phone and never on a desktop. A daily-challenge garden carries a badge
    (Daily, Daily · done: short, because on a 320px phone the card is 131px wide
    and the overflow control has the other corner). The overflow control's
    target is 36px (44px for a finger) and what is drawn is its 30px `::before`.
    An empty list shows the menu's own garden picture and offers the demo garden
    (`worldsEmptyState` → `openDemoGarden`), which the first-run offer makes
    exactly once. `captureGardenPortrait` draws a
    420×315 JPEG on Save & quit using the real ground and depth-sorted entity
    painters. It fits the actual lot plus plant/structure bounds, uses rotation
    zero, Established planting and daylight in the saved season, and omits
    editing overlays, site-photo references and transient effects. Projection
    state is temporarily overridden synchronously and restored in `finally`;
    the visible canvas and plant/structure sprite caches are never touched.
    `drawSceneEnt` accepts an optional output context; offscreen structures use
    the procedural painter. **The portrait canvas is a software one**
    (`willReadFrequently`), and **nothing accelerated is composited into it**:
    the sky and light washes are painted directly (`drawSeasonSky`/
    `applySeasonLighting` with `direct`) instead of blitted from the shared
    baked surfaces, which also leaves the live canvas's wash caches alone. An
    accelerated canvas is not bit-exact from one draw to the next (see the
    browser-check note under Run/test), so the same garden came out a few pixels
    different depending on what the GPU had just drawn. The software raster
    draws sub-pixel florets a shade lighter than the GPU did (mean 2.3/255 over
    the cover); the direct wash is byte-identical to the baked one. A cover
    measured ~110ms draw plus encode, down from ~170ms, since the old path also
    paid a GPU readback. A test pins all three requests.
    **Small plants in a portrait share a few pictures** (0.9.186;
    `portraitSmallPlant`, `PORTRAIT_SMALL`). The portrait fits the whole garden and
    drew every plant's full recipe, so its cost followed the plant count while each
    plant shrank: on a garden of 16,000 plants a plant is 3 px tall, and Save &
    quit blocked for 5.5 s, 4.9 s of it here. A plant under `PX` (10) pixels tall is
    now drawn once per look on a software canvas of its own, and every clump of
    that species, cultivar and growth is that picture set down in its place. It is
    the real drawing (season, bloom, seedheads, snow), and what is given up is the
    clump's own shape at a size where that is a pixel or two; `LOOKS` (4) pictures a
    kind, chosen by seed, keep a drift from reading as one stamp. Under `CRISP`
    (5) px the picture is drawn at `SS` (3) times the scale and shrunk as it is set
    down, which is nearer a careful render than drawing the plant that small was
    (mean error against a 4x render shrunk: 2.3 against 3.1; 1x gave 4.7, 2x 2.7);
    from 5 px it is drawn at the portrait's scale and set on whole pixels, since
    shrunk a plant that size went soft, which showed on the demo garden's cover. A
    plant joined to its neighbours or frame (`detail`) is always its own drawing.
    The pictures are software canvases too, emptied when the portrait is done.
    Cover capture, before -> after: that garden 5,425 -> 695ms, the estate test
    garden 2,385 -> 583, arboretum 1,238 -> 383, woodland 647 -> 233, demo 155 -> 94;
    Save & quit in headed Chrome 5.5 -> 0.8 s and 2.3 -> 0.6 s. What is left on the
    big one is the ground (0.43 s: every tile's grain at 2 px a tile) and the scene
    build. The daily share cards draw through the same function; their sites are
    small, so their plants are over the size and drawn as before. Capture costs no work
    in the animation loop or autosave. The optional save field `portrait:{v:1,day,image}` is bounded to
    120,000 characters and accepts JPEG data URLs only. A revision/day/scheme
    key invalidates an old cover on subsequent autosaves; loads and new gardens
    reset the session cache. Failed writes retry without the optional portrait.
    `openWorlds` waits for pending saves. **A card reads its garden only as it
    nears the screen** (0.9.129, audit P01; `queueWorldPicture`,
    `pumpWorldPictures`, `paintWorldPicture`): an IntersectionObserver on
    `#worldList` (`WORLD_PIC_MARGIN` 240px) hands it to a queue that reads
    `WORLD_PIC_PARALLEL` (3) at a time, and `worldPicGen` drops a read that lands
    after the list was rebuilt. The portrait is tried first and `drawWorldThumb`
    runs only where there is no current portrait or it fails to load; it used to
    draw every map and then cover it. The card's two lines and its Daily badge
    come from the ROW (`sum`, below), with no read at all. Measured in Chrome
    with 100 gardens (a third with a 0.9MB site photo): 100 full reads and 400ms
    to settle, now 16 reads and 185ms; 10 reads on a phone-sized list. Older saves
    and damaged/missing covers keep the map until their next Save & quit. Menu opening never loads saved
    gardens into the live renderer. Covers travel with duplicate/export/import
    and are deleted with their garden.
    The panel is **locked to the viewport and only `#worldList` scrolls**, so
    the heading and the actions stay put however many gardens
    you have; previously the whole `.screen` scrolled and at a dozen gardens
    the panel ran 2604px on an 844px phone, putting the title above the
    viewport and every action below the fold. The panel is a grid of three
    parts, the header, the gardens and the two actions (New garden, Import
    garden): the actions share the header's row on DOCK and run along the bottom
    on SHEET, where a thumb is. One element, placed by `grid-template-areas`.
    **A card is a list item, not a button** (U04): it was a `<button>` holding the
    Actions `<button>`, which is invalid HTML. The garden NAME is the Open
    button (`.world-open`) and its `::after` covers the whole card, so the
    picture still opens it; the focus ring is drawn on that overlay, inside the
    card's edge since the card clips, and Actions sits above it (`z-index:1`) as
    its own button. The name's two-line clamp is on the button itself, with a
    `max-height` under it for a browser that will not clamp a button.
    **New garden is one page** (`#designScreen`, `openDesignSetup`, screens.js;
    `.ng-*`, the last block of styles.css; 0.9.118), reached from Your gardens.
    It was a questionnaire and then a plot screen (`#plotScreen` and
    `btnDesignNext` are gone; `openPlotScreen()` is kept as an alias): two 560px
    panels with a text Back at the foot and their one button 200 to 1,300px
    below the fold, eight questions about plants ahead of the two about the
    site. The plot screen's top was cut off and could not be scrolled back on a
    768px laptop and on every phone (a `.screen` centres its panel, and a panel
    taller than the screen overflows upward). Now it is the shape the other menu
    screens have: `.page-head` (the way back is `#btnDesignBack`, to Your
    gardens, where New garden was pressed; it used to go to the title screen),
    `.ng-body`, which scrolls, and `.ng-foot`, which does not and holds a
    one-line summary and **Break ground** (`#btnPlotStart`). The panel is the
    criteria dialog's flex column, so no sticky box has to own a padding. From
    768px wide the plot is the left column and the planting the right; under
    that it is one column in a panel that fills the screen. The live count is
    the header's `.page-sub` (`#dgnCount`): it sat 1,100px down the form on a
    phone, below every control that moves it. No `backdrop-filter`: the old
    panels blurred the animating border on every frame.
    **Nothing has to be answered.** New garden, Break ground is a garden, and so
    is a name and Enter. What follows from that:
    *The zone is not guessed.* A device never told one opens on "Not set ·
    plants for every climate are shown" (`design.zone`/`filters.zone` null,
    which Garden criteria and the daily challenge already carried); it opened
    on Zone 6 with nothing saying so. The row is the zone in words and one
    pill, **Find my zone** (accented while unset) or **Change**, which opens
    the finder: the ZIP field, six winter-cold chips (`WINTER_BANDS`), the zone
    chips (the number, named "Zone N" for a screen reader, plus **Not sure**,
    which unsets it) and the USDA map link. All of them set the one
    `sel.zone`. A postcode that is not five digits is told so; it got no answer.
    *Answers are remembered.* Zone, origin and resistance come from
    `game.filters` (`hortus:filters`): after a reload the zone went back to 6
    while the native mode beside it was kept. The style and the plot's size
    come from `hortus:lastSetup` (`readLastSetup`/`writeLastSetup`), a device
    preference read while the page is built, so it stays out of `IDB_KEYS`.
    *Leaving keeps the page* (`newGardenDraft`): Back or Escape (input.js,
    above the hidden-HUD guard), then New garden again, restores the name,
    size, shape, north and answers. Back from the plot screen used to throw the
    plot away. Break ground spends the draft.
    *"Start with" is gone.* It was the catalog's own source picker asked a
    screen early, and Favorites could be chosen at "0 saved", which opened an
    empty library. A new garden's library opens on `recommended`.
    **Controls are built once per opening and changed in place** (`syncZone`,
    `syncStyle`, `syncPlot`). Each press used to empty its row and build it
    again, so keyboard focus fell to the body (the next Tab began again at
    Zone 1, and it was 33 stops to the button) and nothing could animate, the
    pressed chip having been replaced. Style cards and size chips are radio
    groups with one tab stop and arrow keys (`roveGroup`); from the name it is
    eight stops to Break ground. On opening, focus goes to the name where the
    pointer is fine and to the heading on a touch screen, where focusing a
    field would raise the keyboard.
    *The plot*: a name, four size chips, and ONE plot diagram that owns size,
    shape, and orientation together. A size chip leads with the side it really
    builds over a caption (`plotPresetSize`; "Classic" is "Small yard"), and
    which chip is on is read off the fields (`syncPlot`): the chips were built
    once and the fields reset on every opening, so a second garden stood at
    46.5 ft under a chip still saying 1/10 acre. **One size, everywhere**: a
    plot is whole 18in tiles, so every figure on the page — the fields, the
    diagram's labels (to the half foot), the note, the footer, and later the
    worlds list — reads the real side `plotRealFt` (0.9.29), and a field snaps
    to it on change; it quoted 46, 47 and 2,116 sq ft for one 46.5 ft plot. The
    canvas draws the plot to scale with two handle kinds — **squares** at the
    right/bottom edge midpoints drag-resize width/length (writing the inputs
    live, tile-snapped, frozen scale during the drag, refit on release) and
    **circles** at the corners shape the lot (snapping to the tile-corner
    lattice, live per-side lengths in feet). A **north dial** in the canvas
    gutter rotates `plotNorthDraft` on drag (5° snaps); a plain tap on it, or
    the **North** button beside the fields (`#btnPlotNorth`, which a keyboard
    can reach and which says which side north is on), opens the shared bearing
    dialog (`openSiteNorthEditor('plot')`, also reached from Start here). The
    shape draft lives in `pendingPlotShape` (never on `game` while editing;
    invalid drags — crossed corners, sub-9-tile slivers — show danger styling +
    a hint and revert on release). Any resize (inputs, presets, or edge drag)
    resets the shape; Break ground applies it AFTER `setWorldSize` via
    `setPlotShape`, since sizing always clears any shape.
    Five things the diagram had wrong (0.9.118). *The dial opens the dialog
    from the CLICK* (`plotDialTap`): opened on pointerup, the click made out of
    the same tap then landed on the dialog's scrim, whose handler closes it, so
    on a tablet and a phone on its side it opened and shut inside one tap. *Its
    inks are the theme's* (`uiInk`, `resolvedTheme`): the outline, grid and dial
    caption were cream literals, cream on cream on paper. *A side caption
    starts beside its edge*, and steps past a resize square it would cover:
    centred 13px out it reached back under the square, so "46.5 ft" read
    "5.5 ft" on every plot. *The hint names all three handles*
    (`plotShapeHintText`); the markup's sentence was replaced before anyone saw
    it. *The note quotes the lot's own area* (`plotLotSqFt`, shoelace over the
    shape): a 93 ft plot with a corner cut off still read 8,649 sq ft. And
    **north chosen here is north confirmed** (`plotNorthSet`): the garden opens
    with Start here's first step ticked (`game.startHere.north`), where it was
    asked a second time.
    *Winter cold* is described above. `data/zip-zones-2023.json` bundles 40,502
    ZIP/half-zone pairs from OSU
    PRISM's four 2023 listings; source URLs, retrieval date, counts, and raw-file
    hashes accompany it. `dev/build-zip-zones.cjs` reproduces the compact data
    from local CSVs; see `docs/zone-lookup.md` for source and terms.
    Source attribution and the map disclaimer live in Credits. The ZIP status
    line stays empty until there is lookup progress, a result, or an error.
    `loadZipZones` reads the fixed, precached same-origin JSON path on demand,
    shares a pending fetch, validates once, caches success, and allows retry on
    failure. It never sends or persists the entered ZIP. `halfZoneFromZip`
    searches packed sorted groups; `zoneFromZip` returns the whole zone.
    Source half-zones are displayed unchanged, and the status line explains the
    whole-zone filter. `hardinessTemperatureRange`/`zoneTemperatureText` show
    full or half-zone intervals in the selected units, whole degrees in metric
    ("−23.3 to −17.8°C" claimed a precision no winter has). An average annual
    winter minimum is not a record low or a complete site recommendation.
    **Offered zones remain derived from the catalog** (`zoneRange`/`clampZone`,
    currently 1–11). The old 3–9 limit was removed in 0.8.66. The ZIP listing
    also contains zones outside catalog coverage: the page displays these
    without clamping and disables Break ground until the gardener chooses a
    supported zone or another valid ZIP. Missing/unavailable results also
    require another choice. Manual choices invalidate pending responses, and a
    reopened page ignores an earlier page's request. No ZIP lookup changes
    existing saved gardens.
    *Garden style* is thirteen cards (Chinese since 0.9.205), each picturing three of the plants the
    style puts first, drawn by `drawPlant` (`styleCardKeys`, `paintStyleArt`,
    `STYLE_ART`): the menu's idea, that an entry shows what it opens. The three
    are the style's top-ranked plants for the zone and origin
    (`styleMeadowKeys`), one of each drawing form so a prairie is not three
    grasses, tallest in the middle, on the Library's dark plate in both themes.
    **A card is plain blocks, its picture sized by the canvas's own proportions**
    (0.9.119): as a grid in a button, with an `aspect-ratio` box and a canvas at
    `height:100%`, Chrome laid it out and iOS Safari made it too short, so on an
    iPhone every card cut its own name in half. There is no WebKit on this
    machine to test in, so a layout here should avoid those three together.
    A canvas is kept per style for the session and repainted only when its three
    plants change, a card a frame after the page is up. The line under the
    cards says what a style DOES, which nothing said: its N plants lead the
    library and the rest stay available, and beds get soft or crisp edges
    (`edgeStyleFromType`).
    *Plant rules* is one line shut ("Any origin · no animal limits") and, open,
    the Garden criteria dialog's own controls and words: the native-planting
    segment (`criteriaSegment`, which now takes a callback as well as a field
    name), the region select and the three resist chips. They were two
    vocabularies for one question ("Continent" here, "Natives + selections"
    there). The region stays a `<select>`: a geographic list is reference data,
    not a toggle.
    A live **palette count** (`paletteCounts` in ui.js, which asks the
    catalog's own questions and never touches game state) follows every knob.
    Answers commit to `game.design`/`game.filters` on Break ground. **A
    criterion must be in `paletteTally`'s key** or the count freezes (a test
    pins the key to `normalizeFilters`' fields).
    **Motion** is transform and opacity only, finite and plain CSS, so the one
    `[data-motion="reduce"]` rule reaches it: the sections rise in turn
    (`ngRise`), the style cards are dealt in (`ngDeal`, `.dealing`), a pressed
    choice pops (`chipPop`), the chosen card's tick scales in, the count ticks
    over when a press changes it (`ngTick`), a new size settles the plan
    (`ngPlotPop`), an opened section drops in and is scrolled into view, the
    North arrow swings to its bearing, and **the segment's thumb slides**
    (`.gc-seg::before`, placed by `--i` of `--n`, which `criteriaSegment` sets
    on the host so it outlives the rebuild of the buttons; the Garden criteria
    dialog gets it too). Three rules it has to keep. Every animated class is
    ONE-SHOT (`ngPop` takes it off on its own `animationend`, ignoring a
    child's): the controls are kept across presses, so a class left on never
    plays twice. An element that pops must not also carry an entrance
    animation, or the entrance runs again each time the pop ends, which is why
    `.dealing` is taken off the card grid once the cards have landed. And the
    reduce rule shortens an animation without removing its DELAY, so the
    delayed entrances are switched off outright there, or an element filled
    backwards through its delay sits invisible for it.
    The page sits over the menu's
    border (§17), which **replants live** to the chosen style + zone
    (`styleMeadowKeys`/`applyMeadowPalette`, called on every style/zone change):
    the tray's own `plantStyleScore` ranks a herbaceous, zone-filtered palette,
    `menuSchemeFromKeys` sorts it into a border's parts (grasses and sedges the
    matrix, the tallest few the emergents, the lowest the front), and the border
    is replanted over the same ground, since its rows and the outlines of its
    drifts are seeded by the season and not by the palette (Prairie → grasses,
    Cottage → forbs, Shade → ferns/sedges; 'Any garden' keeps the season's own
    scheme). The click itself only records the palette; the planting happens
    over the next frames. Going back to the menu clears it (`menuSeasonOwnScheme`).
    The daily challenge is the other panel here (`#dailyScreen`).
    Plain DOM, toggled by `show()`. The planting-list
    (`#exportScreen`), plant filters (`#filterScreen`), design plan
    (`#planScreen`), and bloom calendar (`#bloomScreen`) overlays sit outside
    `show()` — in-game overlays toggled directly; the
    keyboard handler ignores game keys while one is open (Escape closes).
17. **Menu border + main loop** — the title screen's planted border, then
    `loop(t)`.
    **The border** (`MENU_SCENES`, `MENU_BORDER`, `menuBorderPlan`,
    `menuBorderBuild`, `menuRender`, screens.js; 0.9.98) is the backdrop of the
    menu and of every screen reached from it. It replaced 54 plants scattered
    along the bottom edge at 58-72% opacity and redrawn procedurally every
    frame, which measured **32-37ms of JavaScript a frame** at 1024x768 for a
    picture that read as confetti on a dark gradient. Each season is now a
    planting SCHEME, authored from contact sheets of the real art: a `matrix`
    of grasses, `drifts` of forbs that come round again across the width, tall
    `emergents`, and a low `front`, running from a hazed far field to
    foreground clumps under a low sun. A test holds every listed plant to being
    herbaceous and UP in its season (the guidebook's rule).
    **Plan and bake are separate.** `menuBorderPlan(season,W,H,sheet,scheme)`
    is pure: no canvas, no clock, no `Math.random`. Each row walks left to right
    on its own seeded stream, so a wider window keeps the plants it had and adds
    more on the right (tested). `menuBorderBuild` is a generator that bakes the
    plan into images and is stepped by `menuBorderWork`, on every frame the menu
    is the backdrop and not only the 30fps ones that draw, so the border on
    screen keeps moving while the next is planted behind it and the two
    crossfade. **A frame's planting is 30% of the DISPLAY's frame interval**
    (`menuBakeBudget`: `STEP_SHARE`, between `STEP_MIN_MS` 1.5 and `STEP_MS` 6;
    0.9.120), the garden look-ahead's rule (`aheadFrame`). It was a flat 6ms,
    and the time budget counts only a bake's SCRIPT: the clumps are drawn on an
    accelerated surface, so their raster lands in the GPU process afterwards at
    several times the cost. Every turn of the season dropped 6-8 frames, worst
    42-67ms, with no main-thread task over 12ms and the GPU process busy 680ms of
    1.4s, and until 0.9.121 a turn happened on every return to the menu.
    Measured at 164Hz, 1440x925: 7 missed frames a turn
    (worst 48-67ms, planted in ~190ms) became 1-1.4 (18ms, ~270ms); on a phone
    viewport 3.3 (48-54ms) became 1 (12ms). The one long frame left is the far
    field's: Chrome rasterises that layer when it is transferred, not as it is
    stamped, so ending frames between stamps only moved it. It hands back the border with only
    its sky and shade first, which goes up at once on a cold start, and
    publishes everything else together, so a half-planted border is never drawn.
    **The first border of a visit is planted faster** (0.9.121): while no planted
    border is on screen only the still sky shows, so a frame plants
    `FIRST_STEP_MS` (16), the frame that hands back the sky ends there so it
    paints at once, and the planting comes up over it in `FIRST_MS` (300, was
    600). Cold start to a planted border 315 -> ~250ms, to a finished menu
    ~900 -> ~550ms (desktop, local server); the frames dropped meanwhile are
    over a sky that does not move.
    The first eight rows are stamped small from a pooled set into ONE still
    layer, veiled row by row for distance; the five near rows are a sprite a
    clump, and the wind is a shear on each blit, the garden's own trick.
    Measured in Chrome at 1024x768: 169-198 clumps, 14-17MB of sprites, 110-180ms
    of baking a season, and **0.5ms of JavaScript a frame**; on a 375x812 phone
    at the 1.5 device scale, 83-92 clumps and 13-17MB. Live in the pane at
    1396x1240 every frame landed on the display's 6.1ms.
    **Memory is what it costs, and three things bound it.** Near sprites share
    `MENU_BORDER.MEM` (48MB, the garden cache's figure) and are baked softer on
    a very large canvas rather than exceed it (`q`, floor 0.5). The part of a
    front-row clump below the bottom of the screen is never baked. And
    `releaseMenuBorder()` hands the whole border back when a garden opens
    (`enterGarden`), so it never sits beside the garden's own sprite cache; it
    is replanted, sky first, when the menu returns. Images a border no longer
    uses are closed a frame after they were last drawn (`menuRetired`).
    **The sprites are ImageBitmaps, through the garden's `spriteBakeSurface`**,
    and that is load-bearing in Firefox: with `<canvas>` sprites the same menu
    measured 23-26ms a frame and ~6fps at 1920x995 once it had been demoted,
    against sub-millisecond frames with bitmaps. `node dev/ff-accel-check.cjs
    --menu` is the guard, and `--menu --canvases` is its negative control.
    **Legibility is painted into the picture** (`menuPaintShade`): a
    season-tinted shade the title stands in, fitted to the column from
    `MENU_BORDER.SHELL_*` rather than from a layout read (a test holds those to
    the CSS), laid only while `#menuScreen` itself is up; the other screens'
    panels carry their own plates over the unshaded border.
    **It is neither planted nor painted behind the Library or the guidebook**
    (`menuBackdropCovered`): both are full-bleed plates, and the old meadow kept
    drawing at 30fps behind them with their backdrop blur recomposited for every
    frame. With motion reduced nothing in it moves, so `menuRender` draws only
    when the border, the canvas or the shade has changed.
    The loop throttles itself: garden frames render full-rate only while
    something is happening (`shouldRenderGarden` — a state signature +
    gesture/fx checks + a **250ms** activity grace, `IDLE_GRACE_MS`), else at a
    30fps idle cadence.
    **That grace was 700ms and bought nothing.** Responsiveness does not depend
    on it: an input that changes anything changes `renderStateSig`, and the very
    next frame renders regardless. What it genuinely has to cover is the repaint
    an input DEFERS and the signature therefore cannot see — the crisp ground
    rebake at `GROUND_PAN_SETTLE` (180ms) and the sprite rescale at
    `SPRITE_ZOOM_SETTLE` (140ms). At 700 it cost ~50 of the 60 frames in the
    second after every pause in a gesture, on a garden that was not changing;
    at 250 it costs 37, and the pauses in design work are constant. This is a
    battery and thermal fix rather than a frame-time one, which on a phone is
    the same thing in the end — sustained draw means throttling, and a throttled
    phone makes every other cost in this file worse for the rest of the session.
    The shorter grace is only safe because the **signature is now honest about
    the footprint draft**: its rubber-band edge follows a tile CORNER, finer
    than `game.hoverTile`, and used to be covered only because any pointermove
    kept the long grace alive (`buildingDraftSig`).
    **Input is not a change to the picture, and no longer restarts the grace**
    (0.9.123; `markLoopActivity`, `lastInputAt`, `hoverSig`, `underlaySig`).
    Every pointer, wheel, key and touch event anywhere on the page used to set
    `lastMeaningfulChange`, so the garden was redrawn at the display's rate for
    as long as a pointer moved over the plant library, a wheel scrolled its
    list, a finger scrolled the sheet on a phone or a key went down in Find.
    Measured at 164Hz (Chrome 153): on perfBench's quarter acre (1,482 plants)
    the main thread was 20% busy with the pointer still and 74% while it moved,
    for the same picture; on the demo garden 63 against 306ms of task time a
    second. After: 117 and 69ms a second with the pointer moving over the
    canvas, 159 and 127 over the library (what is left there is the library's
    own hover styling). Raw input is now only remembered (`lastInputAt`), for
    `groundViewIdle`, which holds speculative work until the gardener is quiet.
    What asks for a frame is: a change in `renderStateSig` (a frame, then the
    grace, since a pan or zoom defers a repaint); a change in **`hoverSig`** (a
    frame and NO grace: a ghost that moved a tile defers nothing); a gesture or
    effect in progress; and the 30fps cadence, which draws the wind. `hoverSig`
    is the hovered tile for a tool that draws there (a plant, the eraser, a
    sized brush, the house, wall, terrace and pergola tools) and, for Hand,
    Select, Ruler and Pick (`HOVER_RING_ONLY`), only WHICH shrub's spread the
    pointer is in, the one thing hovering changes under those. A tool that is
    not listed gets the tile, so a new one is right by default. Three things
    were repainted only because input restarted the grace, and are in the
    signature now: the site photo (`game.underlayRev`, moved by
    `markUnderlayChanged`; its sliders never touch `game.rev`), its editing and
    calibration state, and `game.actX`/`actY`, the cursor diamond a Hand tap on
    open ground moves. Anything else that is missed still repaints inside 33ms,
    by the cadence. The debug HUD's FPS counts frames DRAWN, so it now reads
    about 30 while the pointer merely moves, as it always has with it still.
    Render is skipped entirely under the full-screen Library/Plan/Bloom/Export
    overlays, and the menu border draws at 30fps. A **glass governor**
    (`updateGlassMode`, `GLASS`) watches frame *spacing* on interaction frames
    only — the backdrop-blur recomposite is GPU cost the JS phase timers can't
    see — and on sustained jank adds `body.no-glass` for the session (blur off
    everywhere, near-solid chrome fills; force with `?noglass`; state shown in
    the debug HUD). Per-frame HUD DOM writes are change-guarded (`hudText`/
    `hudDisplay`/`hudClass` in ui.js) so identical values never touch the DOM. A
    `classList` write is an attribute write even when the class is already in that
    state, which was six mutation records a frame before `hudClass`.
    Garden time uses accumulated open-play milliseconds (`elapsedMs`) instead
    of raw wall-clock time since creation. `suspendClock()` banks elapsed time
    before hidden/pagehide saves, and `resumeClockSession()` restarts the session
    timer when the app is visible again, so days/years do not advance while the
    app is closed.

## The plant data model

Each entry in `PLANTS` (in `plants.js`) is the contract the game renders and
plans against:

```js
key: {
  name: 'Little Bluestem',
  latin: 'Schizachyrium scoparium',
  form: 'bunchgrass',          // drives the drawing branch
  type: 'grass',               // grass | sedge | forb | bulb | water | shrub | tree
  h: 46,                       // px-art: mature render height, not real height
  space: 18,                   // inches-truth: on-center planting distance
  spread: 18,                  // inches-truth: mature clump/crown width
  zones: [3,9],                // USDA hardiness range
  nativeTo: ['north-america'], // explicit broad wild native ranges
  provenance: 'species',       // species | selection | hybrid
  sun: 'full',                 // full | part
  moist: 'dry',                // dry | medium | moist
  phen: 'warm',                // cool | mid | warm — spring wake order
  bloomMonths: [7,8,9],        // calendar + continuous live bloom months
  grow: 10,                    // woody only: years to mature size
  cw: 150,                     // px-art: woody canopy/twig drawing width
  cv: { theblues: {...} },     // optional cultivars (see plants.js header)
  group: 'coneflower',         // optional: species sharing a group collapse
  chip: 'Pale Purple',         //   to one tray button; chips pick the species
  look: { rays:7, droop:6 },   // optional cone-form carriage (see plants.js)
  stem: '#3a3038',             // optional stem color override (salvia)
  blurb: '...',                // shown on the plant info card
  sea: {                       // per-season appearance
    Spring: { fol:'#7fa07a' },                 // foliage color
    Summer: { fol:'#6e8f9b' },
    Fall:   { fol:'#c0623b', seed:'#efe6d3' },  // seed = persistent seedhead
    Winter: { fol:'#a35a35', seed:'#f3ecdd' },
  }
}
```

`drawPlant` uses `form`/`h`/`cw`/`sea`/`stem`; planner/rules features use
`type`/`space`/`spread`/`grow` plus the site data. Valid `type` values are
`grass`, `sedge`, `forb`, `bulb`, `water`, `shrub`, `tree`, and `vine` (§12e —
a climber, which is the one type that may not be planted without a support).
Per-season keys:
`fol` (foliage), `folTip` (optional contrasting last third of a grass blade),
`bloom` (flower this season, omit for none), `seed` (seedhead/structure —
present in fall/winter is what makes it Oudolf), `panicle` (optional branch
colour when an airy seedhead needs a different scaffold and seed colour), `eye`
(cone center or other authored flower-center/accent colour), `twig` (bare-stem colour for the `bush` form — the winter
red/yellow of the dogwoods, ninebark's cinnamon bark; defaults to a neutral
brown when absent, so only declare it where the stem IS the show). A winter
that declares only `twig` draws bare coloured stems and nothing else, which is
exactly the red-twig dogwood effect. `bloomMonths` drives the real-world Bloom Calendar and,
unless a precise `bloomDay` is set, the continuous live bloom window. Keep
`bloomDay` for intentionally staggered within-season animation.

For non-mound `bunchgrass`, `look.seedStyle:'bluestem'` replaces the default
terminal oval with the bluestems' racemes down the upper culm (`drawBluestemCulms`;
little bluestem, broomsedge, splitbeard bluestem). Their hairs lengthen as the
bloom window fades, giving late fall and winter a fluffier read without adding
more visual seasons. The `fluffyRaceme` style it replaced (a zigzag of tufts at a
culm's tip) was removed in 0.9.180, when its last plant left it.

**October 2026 audit additions:** Wild Strawberry, Spicebush, Bunchberry,
Prickly Rose and Woolly Geranium are straight-species records; source notes
and planning limits live in `docs/plant-data/audit-additions.md`. Bunchberry
remains `type:'shrub'` with a low `form:'umbel'`: drawing form does not change
its woody placement/counting contract. Woolly Geranium's zones 3–7 are
provisional, Prickly Rose's upper zone 6 is a planning limit, and spacing and
woody `grow` values are estimates rather than promises of colony containment
or local performance. Four shared options are opt-in: `shrub` with
`habit:'matflower'` accepts `compound:'trifoliate'` and `fruitStyle:'fleshy'`
for runner leaflets and post-flower fruit; `stemLeafArrangement:'terminalWhorl'`
adds six leaves below each shoot tip; `umbelStyle:'bracted'` accepts `bractN`
clamped to 3–6 with `bractLen`/`bractW`, and omits flowering bracts at fruiting.
Counts and dimensions remain bounded and seeded; entries without these
options retain their existing grammar. No species-key drawing branches.

**Ostrich fern is native to North America, Europe and Asia on one record**
(0.9.78). `NORTH_AMERICA_EXCLUSIONS` held it Europe-only, which holds only if the
American plant is a separate species (*Onoclea pensylvanica* in POWO,
*M. pensylvanica* in WFO), so a North American native garden could not get it. Go
Botany ranks that plant under this species and the Wildflower Center gives USDA's
status as native under this name, so the record follows them and carries the split
as `synonyms`. Lady fern stays European by review (audit D02 gave its North American
selection its own identity), yarrow is open as audit D07, and pasque flower has not
been reviewed.
Native status is relational, never inferred from hardiness: `nativeRelation`
compares a resolved species/cultivar's `nativeTo` with the garden's
`nativeRegion`, while `passesNativeFilter` also applies provenance. The first
selectable ranges are `north-america` and `europe`; Asia, Africa, Mexico/Central
America, South America, and Australasia remain valid non-selectable origin
values so cards do not mislabel introduced species as garden-origin. `any`
places no origin restriction, `regional` includes straight taxa plus named
selections of a taxon native to the chosen range, and `straight` admits only
`provenance:'species'`. Hybrids are excluded from both native modes even when a
natural hybrid has a recorded wild range. Every base and `cv` resolves explicit
`nativeTo` and `provenance`; ordinary cultivars default to `selection`, with
explicit exact-species and hybrid overrides. Keep regional facts out of
`ROLE_CACHE`: `plantRoles` adds native/naturalistic roles after resolving the
active/requested range and exact cultivar.
**A record may state `nativeTo`/`provenance` inline, and the migration keeps
it** (0.9.43). The key tables in plants.js (`EUROPE_NATIVE_KEYS`,
`BASE_HYBRID_KEYS` and the rest) are the migration for records written before
those fields existed, and they used to overwrite every record: the nine
climbers, the first written with the fields inline, all came out with NO range,
so a North American native garden was never offered Virginia creeper, trumpet
honeysuckle, crossvine or American wisteria — and nothing failed, because an
empty array is a valid range. New records should state both fields inline
rather than join the tables.

Cultivar definitions are sparse overrides. `plantDef` deep-merges `look` and
each seasonal `sea` slot over the base, so a compact habit or variegated leaf
edge does not have to copy the species renderer contract. A tree or shrub
cultivar that changes rendered or recommended size (`h`, `cw`, `space`,
`spread`, or for a tree `heightIn`) must declare both its exact `heightIn` and
`spread`; otherwise it silently inherits the base plant's mature dimensions.
**For a tree that was the norm until 0.9.44, and spread is the ONLY source for
shade, the plan circle and the mature-canopy ring**: 35 ornamental tree
cultivars drew narrower than their species while carrying its full spread, so
'Slender Silhouette', eight feet wide, cast the shade of a fifty-five-foot sweet
gum. The test used to cover orchard trees only.
**A tree cultivar's `h`/`cw` are SOLVED from its real size, not chosen**
(`node dev/cultivar-size.cjs <species> <heightIn> <spreadIn>`). Across the
catalog's broadleaf trees drawn width grows as real spread^0.76 and drawn height
as real height^0.70 (the T10 compression curve, measured), so a cultivar is
anchored on its own species with those exponents and `woodyVisualCw` inverted
for `cw`. Picked by eye the px-art drifted badly off it: a narrow cultivar's
small `cw` raises its compression factor, which scales `h` with it, so
'Slender Silhouette' drew 45% TALLER than the species it is a selection of. A
test holds every sized tree cultivar within 8% of the curve; a shrub draws near
true scale and is solved linearly. **Since 0.9.224 a tree's drawn HEIGHT comes
from its `heightIn` alone** (`treeVisualH`, §9), so for a tree only the ASPECT of
the solved `h`/`cw` matters: still solve it with the tool, and the test now holds
each sized tree cultivar's cw:h against its species' to 16% of that curve. **A cultivar of a different taxon carries its own `latin`, `synonyms`,
`nativeTo`, `provenance` and `zones` inline** (D01-D03): 'Standing Ovation' is
*Amelanchier alnifolia* 'Obelisk' on the smooth-serviceberry record, 'Lady in
Red' the North American *Athyrium angustum* on the European lady fern, and
'Palace Purple' (disputed parentage) is `Heuchera 'Palace Purple'`, a hybrid
with no wild range. The saved keys are unchanged; the Library indexes a
cultivar's `synonyms`, and `planBotanicalName` prints its own `latin` alone.
**A hybrid selection carries its own `latin`, always** (0.9.208;
`docs/plant-data/hybrid-name-sources.json`). A selection with none prints its
record's species name with its own after it, which is right for a selection and
wrong for a hybrid: 22 printed *Achillea millefolium* 'Moonshine', *Baptisia
australis* 'Purple Smoke', *Ulmus americana* 'Accolade' (an Asian hybrid elm).
Thirteen more were marked `selection` on a species they are hybrids of (seven
Baptisia, 'Twilite' and 'Starlite' whose names already held a ×, two yarrows, two
daffodils), so a native garden was offered them. Each now has the name its source
prints, mostly Missouri Botanical Garden's (genus and cultivar, the accepted form
for a hybrid of mixed parentage), and is a hybrid. Where the record's common name
is false for the hybrid it takes a `fullName` too: "Yarrow 'Moonshine'" (not
Common Yarrow), "Elm 'Accolade'", "Magnolia 'Jane'", "Bee Balm 'Marshall's
Delight'". A trade name stays the name shown, with the registered cultivar as the
`latin` and the trade name a synonym (*Prunus* 'Snofozam', *Ulmus* 'Morton',
*Vaccinium* 'Tophat'). A test walks every selection: a hybrid on a species record
has its own name, it is not that species' name, and a name written with a × is a
hybrid's. 'Beaumont' macadamia (*M. integrifolia × tetraphylla*) is the one whose
name starts with its record's species and is right.
`fullName` is reserved for the rare nested
exact-species choice whose common name should replace, rather than append to,
the base name. `synonyms` is an array of accepted or recent botanical names;
discovery search indexes it while `latin` remains the canonical display name.

`group` is presentation identity, not botanical identity. Discovery collapses
matching base species and nested cultivars with the same `group` into one
family card and retains every exact `{s,v}` choice in the drill-in. This lets
different Hylotelephium lineages, Joe Pye species, burnets, and the two Molinia
subspecies share a useful family without pretending one is a cultivar of
another.

Some repeated base taxa are architectural aliases and are excluded from a
botanical species count: `Iris versicolor` has separate perennial and water
placement records; hydrangea mophead/lacecap pairs, single-/multistem river
birch, and the boxwood/yew shape records preserve different renderer or tool
contracts. Tests keep this allowlist explicit. Other duplicate base taxa are a
catalog defect, not a precedent for another pseudo-species.

**Broadleaf tree habits are `look` data too (0.9.44).** A **column** is
`trunkH:0.14, canopyY:0.42, canopyH:0.44, branchLift:0.4, branchReach:0.2`
with about 1.6x the species' `leafN`: the crown runs nearly to the ground. A
narrow `cw` alone only made a smaller lollipop -- a short crown on a tall bare
trunk -- which is what 'Armstrong', 'Slender Silhouette' and the columnar oaks
drew as. **`weep`** is a real armature now: each limb arches out and falls as a
thinner strand (`weepFall`, the fraction of the drop to the ground it covers,
default 0.72) with two thinner strands beside it; the flowers, fruit and part of
the foliage hang along those strands. It used to keep the upright armature and
add eight wisps under the crown, so a weeping cherry in bloom and in winter --
the two seasons it is planted for -- drew as an upright tree. The strand points
become the tree's `tips`, interleaved by a golden-ratio stride, because the
flower and fruit passes take tips in order and in strand order every flower sat
on the first two limbs (a test checks both sides). Only `weep` trees take the
new path: every other tree's canvas command stream is byte-identical (3,464
draws compared against the previous build). A weeper costs ~50% more per
procedural draw (126 -> 178us for a cherry in bloom), paid once per sprite bake.
**`berryN:0` is a male shrub** (winterberry 'Jim Dandy', 'Southern Gentleman'):
the species' `seed` colour stays for the family, the plant draws no fruit --
`seedN:0`'s convention for trees. A cultivar's `sea` cannot clear a colour (the
data contract wants hex), which is why it is a `look` switch.

Shared herbaceous morphology stays data-driven. Shrub-form forbs can use
`look.flowerStyle:'double'` with `flowerR`/`flowerPetals` for large layered
flowers; leafmounds can tune `leaves`, `scapes`, `florets`, `floretR`, and
`floretGap`, set `scapes:0`, and add `spots`; rosettes can use
`flowerStyle:'daylily'` for branched scapes with open six-tepal flowers.
Archbells can select `archStyle:'bleedingHeart'`, while spikes can select
`spikeStyle:'poker'` or `'delphinium'`; cone forms can use
`rayShape:'poppy'` for four broad petals with basal marks. Omitted values
preserve the defaults.

**North American perennial morphology (0.9.12):** the seasonal shrub-form
foliage pass requires `sea[season].fol`; its independent seed pass survives,
and an empty shrub-form season catches no floating snow. For genuine seasonal
dieback, `look.dormantWhenBare` suppresses all drawing when there is no foliage,
seed, or active bloom, including the shadow and full-growth library/Established
previews. Virginia bluebells use it with empty Summer/Fall/Winter slots; ordinary
forbs retain their standing stems and establishment floor.
**Every herbaceous choice in `SNOW_BARE_FORMS` with an empty Winter slot opts
in too** (Oct 2026): hosta, brunnera, daylily, the five deciduous ferns,
Jacob's ladder, forget-me-not, poppy mallow, 'Rozanne', inside-out flower and
sunshine mimosa. Those forms gate every organ on the season colours, so each
drew a ground shadow with no plant over it all winter. A test walks the catalog
and fails on any such choice that still draws. Brunnera lost its Fall `seed`,
which leafmound never drew and which only earned it a false `seedhead` role.

Shared stemmed forms accept `leaves:0` to omit a basal fan, and opt into
`stemLeafArrangement:'alternate'|'opposite'|'whorled'`, with `stemLeaves` naming
nodes (capped at six), `stemLeafLen` and `stemLeafHW` sizing blades. Existing
`stemLeaves` without an arrangement retains its previous meaning. Petiolate
basal leaves use `leafStyle:'petiolate'`, `petioles`, `leafSpread`, `leafLen`,
and `leafHW`; the shared leaf painter adds true `palmate` and `sagittate`
outlines, with clefts that cannot be represented by a tapered ribbon.

Umbels can use `umbelStyle:'milkweed'|'bracted'|'looseFlowers'|'whorls'`;
milkweed seed seasons use `seedStyle:'milkweedPods'` with bounded pods and
`podLen`/`podW`/`podCurve`, showing closed and opening follicles in Fall and
split pods with retained silk in Winter. Bracted heads read `sea.bract` apart
from flower colour. Spikes add `spikeStyle:'bellCyme'|'hooded'|'lobelia'|
'curvedRaceme'` with bounded `florets`, `floretR`, `racemeSpan` or `cymeReach`.
These architecture controls work in both visual styles. Allium heads also
share their pedicel grammar in Classic; pendant bells are bloom-only and
autumn heads carry capsules. Aster rays are likewise bloom-only. The water
placement record of blue flag uses `form:'iris'` while retaining `type:'water'`.

`look.topScale` now supplies headroom to every herbaceous sprite form as well
as icon/library scaling; cloudgrass retains its measured panicle bound.
Tray previews also respect authored `sideScale`, as library previews do, so
the wider 'Fast Forward' muhly cloud fits without losing its outer branches.
Fine cloudgrasses use `panicle:'mist'` to batch their subpixel florets into
three depth tones in both styles, keeping the larger veil affordable to bake.
The dev-only `dev/native-perennial-review.html` covers the changed species,
cultivars, four seasons, two growth sizes, three seeds and both visual styles.
Sources and authoring details are in `docs/plant-data/native-perennial-visuals.md`.

**Stem-built mounds: the bluestars and silver artemisias (0.9.20).** Two
shrub-form habits are built from STEMS (`drawThreadDome`, `drawLeafyStems`,
draw.js), where the rest of the form scatters leaves over a box. Both were
wrong about the plant's shape, not its detail: `threadleaf` drew *Amsonia
hubrichtii* as a fan of ~30 bare strokes — a grass — where the plant is a
billowy dome of arching stems clothed to the tip in needle leaves, and the old
`broadamsonia` put *A. tabernaemontana* in a column ±6 units wide, where it is
a vase of leafy stems nearly as wide as it is tall. Silver Mound and fringed
sage rode `threadleaf` too and came out as a few white hairs; broad-leaf prairie
sage was a `mound` scatter of 26 floating leaves.
Both habits lay three things. A scalloped, lit MASS under everything (one fill,
the conifer crown-mass idea — a few hundred threads cannot stand in for
thousands of leaves); its outline alternates in and out into lobes, and the
dome's underside tucks in to a narrow crown, because a smooth outline read as a
loaf and a flat underside stacked into shelves in a drift. Then the stems. Then
the foliage over the mass and past its rim. `threadleaf` foliage is needles up
each stem's top half, a single-stroke NAP over the face (`hatch`), feathered
SPRIGS on the outer shell (`tufts`, with a skirt drooping over the underside),
all batched into three LIGHT buckets by position against `LIT` — three strokes
for ~500 needles. `leafystems` blades are batched by tone too under ART2
(`ribbonPath` gained an `append` flag so many blades share a path; a blade
under `LEAF_LO_LEN`, 14 units, is two quadratic curves instead — see 0.9.21
below): drawLeaf is a fill and a stroke per blade, and one leaf at a time cost
willow bluestar 848us. Classic keeps one `leafDot` per blade.
Flowers sit on the recorded stem TIPS (`drawStemTipHeads`): a bluestar's
terminal star cluster on a flattened golden-angle spiral (`clusterFlorets`,
`clusterR`), or an artemisia's narrow nodding `panicle` — at the tip for
prairie sage, on `wands` rising clear of the cushion for fringed sage. The
generic head pass put every flower on a stalk within `flowerW/2` of the crown,
which is what made the spring bluestar a broom. Snow anchors ride the same
tips. `winterMass` keeps the mass for the evergreen cushions (Silver Mound and
fringed sage hold their foliage; a bluestar thins to stems), and drawPlant's
closing highlight strokes skip these habits — they assume foliage fills the H
box and hung in the air over fringed sage's low cushion.
The dome is a half-ellipse squared off by a 0.72 power (`domeX`/`domeY`), since
a true half-ellipse this tall is a bell. Every one of these plants is wider
than 0.62H, so each declares **`sideScale`** — measured off its own ink (0.53H
prairie sage to 1.02H Silver Mound) — or the library card and tray chip clip
it. A test pins `sideScale` against `dome`.
Measured interleaved against HEAD in one session (controls: aster 283→288us,
baptisia 673→655): threadleaf bluestars 85-100 → 218-297us, leafy ones
305-690 → 488-617, Silver Mound 67 → 165, fringed sage 115 → 220, prairie sage
145 → ~290 — i.e. from nearly-empty drawings to the aster-to-baptisia range the
catalog already carries. `dev/mound-review.html` shows every choice in
four seasons, both renderers, as library cards or as a drift at game scale, with
the sprite-edge check (0 of 1600 sprites and 320 previews touching an edge).

**Catmint, baptisia, peony, Russian sage and lamb's ear (0.9.21).** The same
failure five more times, found by a contact sheet of all 267 forbs: each was a
STALK where the plant is a mound. Catmint was five straight stems with a dot on
top (it is a sprawling grey mound hazed lavender); baptisia a column 18 units
wide (a shrub-sized dome of trifoliate leaves, racemes above it); peony three
lollipop stalks (a bushy mound of divided leaves with the blooms ON it); Russian
sage eleven stems in a tight column of dots (a see-through vase of silver stems
under a branched haze); lamb's ear two or three leaves (a carpet of felted
rosettes). The first four moved onto `leafystems`, which grew one knob per
missing idea: `arch` (a high control point, so outer stems climb and bow over
— catmint), `leafSpan` (Russian sage's leaves are on the lower stem),
`leaflets:3` (a trifoliate or ternate leaf — baptisia, peony), `mass:'dome'`
and `mass:false` (below), `stemW`; and four head styles: `raceme` (pea
spikes standing clear, a few fat pods in seed), `whorls` (rings of florets up
every stem's top), `haze` (short side branches studded with florets) and
`bloom` (one flower per tip — `drawDoubleBloom`, lifted out of the generic
shrub head pass, which still uses it). The old `baptisia` habit had no other
user and is gone. Russian sage changed form, `spike` → `shrub`; nothing
outside draw.js reads a forb's form but `ui.js`'s role tags for fern,
leafmound and hydrangea.
**`mass:'dome'` is the threadleaf mass** (`domeMassPath`, extracted), fitted
to the stems' extent, because the tips-hull of an arching clump is a FUNNEL and
its V underside showed in every drift. A dome needs leaves on its FACE
(`faceLeaves`, uniform over the dome, leaning out of it): the stems carry theirs
high and out along the arch, and without them the lower front of baptisia and
peony was a smooth bowl — a rim-only skirt was tried first and read as ears.
Both go in winter unless `winterMass`: round baptisia's black stems the summer
bulk read as fog. `mass:false` is for a plant you see through.
**Lamb's ear is `leafmound` + `rosettes`**: rosettes on a golden-angle spiral
in the tile's own 2:1 ground plane, painted back to front and each one's leaves
back to front, `woolly` giving every blade a paler felted rim through drawLeaf's
edge pass; the spikes rise from rosettes, felted silver with the pink tucked into
whorls. The leaf angles use a fixed pattern rather than rnd(), because the two
passes (away, then toward) must agree which leaves point back. drawPlant's
closing highlight skips rosette mats too.
**Cost, and the lens.** First cut, interleaved against HEAD (controls aster
292→298, eastern bluestar 540→540): baptisia 702 → 1258us, peony 358 → 1027,
catmint 217 → 796, Russian sage 408 → 794, lamb's ear 165 → 408 — over the
~700us ceiling baptisia itself had set. Ablation put it in blade count (baptisia
and peony 300-380 leaflets) and tiny ellipses (Russian sage 600 florets). Counts
were trimmed, and every batched blade under `LEAF_LO_LEN` became TWO QUADRATIC
CURVES instead of a sampled ribbon — 3 path calls against 22, invisible at a
blade that small. That one change took baptisia BELOW its old cost and made
last round's plants cheaper too. Final, same method: baptisia 658 → 517, peony
342 → 523, catmint 206 → 375, Russian sage 375 → 483, lamb's ear 156 → 348;
eastern bluestar 517 → 398, willow 610 → 438, Ozark 483 → 377, prairie sage
427 → 315; aster 277 → 279. Every plant was re-measured for `sideScale` (catmint
0.92H, Cat's Pajamas 1.01, cream wild indigo 0.91, lamb's ear 1.25, Big Ears and
Silver Carpet 2.21), and the edge sweep covers all 13 stem-built plants: 0 of
4800 bakes and 960 previews touching an edge, both renderers.

Bulb morphology uses the same data-first rule. `bulbcup` selects
`look.bulbStyle:'crocus'|'tulip'|'daffodil'|'snowdrop'|'snowflake'|'aconite'|
'colchicum'` and optional `flowerStyle`, `pattern`, `flowersPerStem`, or
`doubleFlower`; bulb racemes use `spikeStyle:'bulbRaceme'` with star, grape-bell,
striped-star, or one-sided nodding-bell florets. `martagon` uses `lilyStyle` for
recurved lilies, trout lily, checked fritillary, and naked-scape Lycoris.
Allium globes author `globeStyle:'allium'` plus sphere, hemisphere, ovoid, or
loose-pendant head shape; Dahlias author decorative-double, peony-semidouble,
or ball flower classes. These are shared silhouette grammars, never species-key
branches. Summer-flowering Alliums use warm straw/tan `seed` colors in Fall and
Winter rather than carrying their purple, red, pink, or blue bloom hue forward;
flower accents such as a topknot are bloom-only. Omitted values preserve the
pre-audit renderer for unrelated plants.
Every water plant, and every bulb without cultivars, carries a sourced
`heightIn` (2026-10-30: typical height in flower, `h` untouched); bulb
families with cultivars wait until each cultivar has its own sourced height.

**The bulb audit (0.9.124): a bulb's `h` is its drawn height in PIXELS.**
`plantVisualH` scales every other herbaceous plant by `HERB_SCALE`, so a forb's `h`
is its height in inches, and passes a bulb through, so a bulb authored like a forb
drew at 1/1.75 of its height: Turk's-cap lily 46 in for 72, 'Gladiator' 31 for 42,
'Apeldoorn' 15 for 24. Every bulb choice now has a `heightIn` (Missouri Botanical
Garden first, then John Scheepers and DutchGrown; `docs/plant-data/bulb-sources.json`)
and an `h` set so its top lands on it; `every bulb draws at its sourced height`
holds all 114 within 15% or 1.5 in. A small bulb's flower is a fixed size, so its
`h` can be far under 1.75 x its height; crocus, aconite and colchicum flowers were
brought to real size and crocus stems shortened (`lenBase`) so the leaves survive.
Redrawn: daffodils (`drawDaffodil`: tepals turned sideways round a corona tube,
`reflexed`, `doubleFlower`), the tulip/crocus/colchicum goblet (round-tipped cup,
the eye in its mouth, not a dot on its side; lily-flowered keeps its pointed fan),
English bluebell (`arch`: a crook with bells hanging off one side), the fritillary
(bell hangs beside the stem tip), *Scilla peruviana* (`dense`), dahlias (leafy
stems), and **no bulb draws drawPlant's closing highlight strokes**, which floated
above every one. Added: Siberian squill, glory-of-the-snow, dwarf iris, Dutch and
autumn crocus, *Muscari latifolium* (`topShare`), wild tulip, crown imperial
(`lilyStyle:'crown'`), spring beauty, regal, Oriental and Asiatic lilies
(`lilyStyle:'trumpet'|'bowl'`), red spider lily (`spider`), golden garlic,
tumbleweed onion (`uneven`) and crocosmia (`spikeStyle:'crocosmia'`), with new
cultivars only where the look is new. Look-alike cultivars were FOLDED by alias
('King Alfred' and 'Carlton' into 'Dutch Master', and five more); `no two choices
of one bulb draw alike` holds that within a record every pair differs in colour,
eye, drawing or height. Record: `docs/plant-data/bulb-audit.md`;
`dev/bulb-review.html` shows every choice close up, in four seasons and at true
scale with its height marked.
**The audit's open items (0.9.136).** Added: poppy anemone (*Anemone coronaria*,
`flowerStyle:'coronaria'`: a saucer of broad tepals round a boss of dark stamens,
`ring` the pale base, over `leafStyle:'feather'` leaves; 'Mr. Fokker', 'The Bride'),
Persian lily (*Fritillaria persica*, the unused non-arching `noddingBell` raceme with
`pedicelW`; 'Ivory Bells'), foxtail lily (*Eremurus stenophyllus*,
`spikeStyle:'foxtail'`: a cylinder of florets opening from the bottom, `budCol` at the
top and `fadeCol` at the foot, stamens whiskering the open band; 'Cleopatra'),
Byzantine gladiolus (`spikeStyle:'gladiolus'`: a one-sided zigzag spike of hooded
funnels, `eye` the streak on the lower tepals), round-leaved cyclamen (*Cyclamen
coum*: the fall envelope with `springFoliage` and `winterFoliage`, parasol leaves,
`petalShape`, flowering on its February-March month window with no `bloomDay`;
'Album'; one Cyclamen card with the ivy-leaved), and the native Canada lily
(`lilyStyle:'nodding'`: bells hanging from stalks arched round the stem top,
`pedicelReach`, over `leafWhorls`) and wood lily (`bowl` with `tepalShape:'obovate'`
for its clawed tepals, alternate leaves and one whorl). The trout lily NODS (`nod`:
the scape crooks over, a bell hangs under it, its tepal tips swept back up past it).
`snowOnLeaves` puts a few-inch plant's winter snow on its leaves rather than in caps
bigger than its flowers. The height test now holds all 126 choices. Every option is
opt-in: the catalog as it stood, drawn through the old and new draw.js, is call for
call the same over 97,280 drawings, and with the new data only the new choices, the
trout lily and the re-heighted records differ. The estimated heights now have
sources; the Oriental and Asiatic group records take the median of MBG's 13 and 28
cultivars (42 and 30 in). A bud colour lives in `look` (`budCol`), because `sea`
admits only the colour keys `plants.test.js` lists. Spanish bluebell is left out by
decision: invasive in parts of North America, and it hybridises with the English
bluebell. Record: the 0.9.136 section of `docs/plant-data/bulb-audit.md`;
`dev/bulb-review.html?zoom=1` zooms on the top of each drawing, `?bench=bloom` times
each in its bloom season.

**A bulb tile is drawn as the clump it is billed as (0.9.195;** `BULB_CLUMP`, `bulbClumps`, core.js;
`bulbClumpSpots`, `drawBulbTile`, draw.js; `gnd`, `plantTileBox`, `clumpDetail`, `stampBulbTile`,
renderer.js**).** The planting list counts a planted bulb tile at the bulb's spacing (9 daffodils, 13 tulips, 36
crocus) and the drawing was one sprig of about three stems at the middle of the tile, whatever the bulb. On the
16,000-plant recreation (2,582 bulb tiles) the list ordered 45,000 bulbs and the garden drew about 9,200 stems, a
spring of specks. A tile in the ground now draws that sprig once for every `PER` (3) bulbs it holds, up to `MAX`
(7), scattered through the tile: three for a daffodil (9 stems of 9), four for a tulip (12 of 13), seven for
anything planted 3 in apart (about 20 of 36). A bulb planted wider than about a foot holds four or fewer to a tile
(the big alliums, lilies) and is the one sprig it was. Stems drawn on that garden: 9,200 -> 40,200. The rules:
*It is a garden TILE, not the plant's picture.* The count reaches drawPlant as `detail.clumps`, and only the garden
and the guidebook's stage pass it. The catalog, the Library, chips and the menu draw one sprig, so no preview's
`sideScale` moved, and a count of 0 or 1 is call for call the old drawing (a test).
*A bulb in a pot is one sprig*: the pot, not the tile, says how much room there is (`sceneBulbRec` sets `gnd` 0).
*`gnd` lives on the scene record and closes the sprite KEY (`kTail`, after the detail); it is not in `detail`.*
In `detail` it would stop a small clump sharing a look (SHARE refuses any detail) and put 2,582 sprites back in
the whole-garden view. In the key, a tile whose bulb changes between ground and pot under one seed (an undo) leaves
a dead key in its slot, retired like an old growth bucket, and never the wrong picture. So a caller with no record
must say the count itself: a selection's ghost hands `{gnd:bulbTileClumps(x,y,bulb)}` from the SOURCE tile, like
its seed, or the ghost would ask for another key in the scene's slot and the two would retire each other's sprite
every frame (the hedge-detail trap, §12).
*Three things follow `gnd`, together*: the box a sprite is baked into (`plantTileBox`, one sprig's box grown by
`INSET` of half a tile each way), what drawPlant is handed (`clumpDetail`: with no other detail, one frozen object
a count), and the look a small clump shares (`sharedPlantRec`'s id carries `c`, so ground and potted bulbs of a
kind never share a slot). The cull box needed nothing: it is already the tile's diamond plus one drawing's reach.
*What is small enough to share a look is still judged by ONE sprig* (`big`). Judged by the tile, a spring garden
seen whole would bake a sprite a bulb tile where it bakes four a kind.
*The spots* (`bulbClumpSpots`) are seeded by the tile, each the best of eight tries (furthest from those placed),
far ones first, laid out in the tile's own square so they stay inside its diamond. They are screen offsets and do
not turn with the view, as a plant's sprite does not. Each sprig takes a seed of its own.
*A small bake draws ONE sprig and copies it to each spot* (`stampBulbTile`, `STAMP` 32 device px a sprig, every
other copy mirrored), on a bake surface of its own (`'sprig'`) handed straight back. Seven drawings tripled what a
bulb costs to bake, and the bakes that come in hundreds are the small ones, re-made at every zoom. Bulb bake time
on that garden in April, before the clumps -> seven drawings -> stamped: zooming to the whole garden (80 looks)
15 -> 60 -> 21ms; to 30% (166 sprites) 26 -> 90 -> 44; to 45% (496) 77 -> 254 -> 149; to 100% (150, never stamped)
24 -> 66. The spots are the same either way, so clumps do not move when a zoom crosses the line.
*drawPlant is still never begun inside another*: a tile's sprigs are whole draws one after the other, and the
dispatch sits above the batch reset.
Measured in headless Chrome at 1440x900, April, Today view, 0.9.194 -> this: frame spacing unchanged at 130%, 60%,
30% and the fitted view on that garden (6ms median either way) and on the woodland test garden (163 bulb tiles);
time to sharp after a zoom within run-to-run noise once stamped; sprite cache at 60% 23.3 -> 26.4MB, at 30% 19.1 ->
19.9, fitted 22.1 -> 23.1, and at 130% at its 48MB budget either way. One tile drawn live costs 0.14 -> 0.48ms on
average (grape hyacinth 0.3 -> 2.2), which only a garden small enough to stay off the sprite cache pays per frame.
Not measured on a phone, in a window, or in WebKit beyond `webkit-check`.
Limits, as built: a tile's sprigs are ONE scene record, so they sort by the tile's depth and a sprig at the front of
a tile is still painted before the perennial that shares the tile; a free-planted bulb's offset is added to the
scatter, so its outer sprigs can stand a little over the tile's edge. And the default Established view still has no
spring: full-size perennials cover much of this in April (audit finding 11), which Today view does not.
The recreation still has bulbs on 19% of its tiles, which is how it was planted, not how the app draws.
`tests`: nine, each mutation-checked (23 breaks, all caught).

**Leafy ground (0.9.198, SHELVED in 0.9.200;** `GROUND_LEAF`, `GROUND_LEAVES`, `groundLeafId`/`groundLeafOf`, `tileCovers`,
`drawGroundLeaves`, `GL_PAINT`, `glRay`/`glReach`/`glPad`, draw.js; `GROUND_LEAF_GENUS`, `GROUND_LEAF_SPECIES`, plants.js;
`plantTileGnd`, `plantTileBox`, renderer.js**).** **No garden draws it: `GROUND_LEAF.on` is false unless the page is opened with
`?leafy=1`.** Kevin, on seeing it in his own gardens the day it shipped: it does not look right, and it repeats under plants
that should not have it. He asked for it to be shelved, so it is switched off and not removed: the painters, the twenty
families and the genus tables stay behind the flag so the look can be worked on again, and its tests run with the flag set
(`withLeafyGround`). Do not turn it back on, or start the plant-by-plant check of leaf families, unless he asks.
*What off means.* `plantTileGnd` answers 0 for ONE plant (a single plant was a tile of its own only to lay these leaves),
so an ordinary garden's scene records, sprite keys and sprite boxes are 0.9.197's. Checked in headless Chrome against a
0.9.197 export: on the demo garden every plant is handed the same `drawPlant` arguments and holds the same key parts, in 16
frames over four seasons, two views and both lenses (5,168 draws; the same build twice agrees with itself), and draw.js
differs from 0.9.197 by additions only. A close-planted tile draws its clumps on bare ground (key `#n`, no `~`). Whole-frame
pixel hashes were tried first for that check and are not repeatable in headless Chrome, even with `game.photo` set and both
sprite caches off: compare what is drawn, not the pixels.
*The lesson.* The sample Kevin picked from was a mock: one plain foliage patch under every plant. What shipped was another
drawing (leaves by family, laid from the crown) that he first saw after it was live. When what is built differs from the
sample that was approved, show the built look and wait before it goes to master.
What follows describes it as it was built. A perennial standing in the garden's ground lays low foliage over its tile, in
its own leaf and the season's own colour. Ground is drawn at about 3 px an inch and a plant's height at 1.75, and a clump's width follows its
height, so a clump covers a little over half its real width: planted a tile apart, a border showed bare soil between every
plant (the Detroit audit's finding 9). Kevin picked this from samples, and asked that the leaves match each plant.
*Which leaf is read from the plant.* Twenty families (`GROUND_LEAVES`: blade, thread, ribbon, strap; lance, narrow, oval, broad,
small; lyrate, fern; lobed, cut, fingers, ternate, fleshy; fine; trefoil, pinnate; needle), each a row naming one of nine
painters. `groundLeafId` asks, in order: the record's `look.groundLeaf` (a family, or false for none); its binomial in
`GROUND_LEAF_SPECIES`; a sedge's own blade width (`look.leafW`: thread to 0.95, ribbon from 2); its genus in
`GROUND_LEAF_GENUS`, which lists the 241 herbaceous genera of 0.9.198 (while it is shelved a new plant need not be added: an
unlisted forb falls back to a lance leaf and a grass to a blade). Bulbs, water plants,
woody plants, climbers and the rosettes of spines lay none. This is a first pass by genus: check a tab by eye and correct a
species in the species table or a record with `look.groundLeaf`.
*When is the garden's to say.* With the flag set, a plant's scene record carries `gnd` (`plantTileGnd`): 0 for a pot, a water
tile, a woody plant, a climber or anything with `detail`, else 1, and `clumpDetail` hands drawPlant `{clumps:1}`, the bulb-tile machinery's own
signal. drawPlant lays the leaves at `detail.clumps===1`, after its early returns and BEFORE its ground shadow, which then
falls on them; `drawBulbTile` and `stampBulbTile` lay them once for a tile of several clumps. No other picture has them (the
catalog, the Library, chips, the menu, the guidebook's stage). They grow in with the plant (nothing to a fifth grown, all by
`FULL` 0.7), a season with seedheads and no leaves leaves a thinner thatch halfway to straw, and under snow there is none.
*Where.* The tile's own shape with its corners rounded, not the ellipse through its corners (`glReach`: 1 toward a corner, 0.85
toward the middle of an edge), so neighbours meet along their edge, four close a corner, and a plant beside a path leans an
inch or two over it. A wash of four rings (`glPad`; held to the depth of shade under a green plant, `GL_WASH_LUM`, or a silver
plant's glowed on the soil), then leaves in three tones, the light ones last, and ribs. Leaves spring from the crown and lie
outward (`glRay`, by the golden angle, two in three reaching the edge), or are scattered where they stand on stalks (lobed,
trefoil, pairs, needle). The first cut put them in small clusters, which read as stars on a dark disc. Each tone's pass re-runs
one random stream and keeps its third, so every number is drawn before a pass decides (a test counts them).
*It is in the plant's own picture, not the ground bake.* The ground bake was the other place for it: no sprite pixels and
nothing per frame, but every planting would repaint ground, and a scheme switch, a lens switch and spring regrowth would each
bake it. In the sprite it inherits everything that already knows when a plant's picture changes. So `~` closes the key of a
plant that has it (`kTail`; a shared look's id takes `v`), `plantTileBox` widens a box narrower than `HALF` 40 or shallower
than `BOT` 23 and no other, a selection's ghost passes the SOURCE tile's `plantTileGnd` like its seed, and the portrait's
small-plant key says `gnd`. What it costs is that a patch is sorted with its plant: a front tile's can lie over leaves the
plant behind hangs into it. Terrain is otherwise not the scene's business, with one exception: water put under a plant that
stands in it, or taken away, moves `sceneRev` (`markLayerCacheChanged`, `terrainRecWater`; an undo asks the same).
Measured while it was on for every garden (headless Chrome, against `?leafy=0`, which turned it off then): one drawing costs 35-45 us more, 12% over twenty
plants; the demo garden held forward is within noise (Summer 3.96 -> 4.25ms a frame, cache 18.5 -> 19.3MB); the 16,000-plant
garden opens in the same 2.85 s, pans the same at 120% (script 3.1 -> 3.3ms, 66 -> 67MB) and whole, and at 50% script goes
9.3 -> 10.4ms a frame and sharp after a zoom 0.74 -> 0.87 s. The sample mock cost 46MB at 120% because it forced every box to
the tile's; most plants' boxes already held the patch. Firefox stayed accelerated (6,640 frames), `webkit-check` is clean,
`test:skips` stale 0, the release checks pass. Not measured on a phone or tablet. Seven tests, 33 deliberate breaks caught.

**Close planting (0.9.199;** `CLOSE_PLANTING`, `closePlantedDef`, `plantingDensity`, `plantingSpaceShown`, `closeClumps`,
world.js; `setClosePlanting`, commands.js; `syncClosePlantingRow`, screens.js; `#btnClosePlanting`**).** A garden's own
choice, off unless its gardener turns it on (the garden menu's **Close planting** row under This garden: a switch, so the
menu stays open and the row says what it is set to). The catalog's spacing is a nursery's, each plant given room to reach its
spread; a naturalistic border is planted closer, and the Detroit recreation held half the real garden's plants (finding 8).
In a garden planted close a grass, sedge or perennial is counted at TWICE the density on every document, and its tile draws
two or three clumps. Kevin picked this as an option, so existing lists do not change. It shipped on leafy ground (0.9.198),
which was shelved the next release; since 0.9.200 the clumps stand on bare ground.
*Counting.* `plantsForTiles` takes a density and `plantsForStand` passes `plantingDensity(def)`, so the stand labels, the
schedule, the planting list, what is already there and a selection's estimate all double together. It is the density that is
kept whole (2 x 324 / 18^2 is exactly 2 a tile; a spacing divided by root 2 and squared again is not), and the spacing a
document prints is that density's to the nearest inch (`plantingSpaceShown`: 18 in reads 13). Bulbs already draw and bill
the clump they are; trees, shrubs and climbers are counted one by one; water plants are left. The list's note says it is on.
*Drawing.* `closeClumps(P)` is three for a plant set a foot apart or closer, two up to two feet, one from two feet, and
`plantTileGnd` returns it where it is two or three; one plant is 0, the plant's own picture, as in any garden. That count is
the record's `gnd`, so the tile is drawn by the machinery a bulb tile's clumps use (each sprig from a seed of its own; a
small bake stamps one sprig), keyed `#n`, boxed by `plantTileBox`, shared as a look far out. Turning it on or off moves `sceneRev` and crossfades like a layer toggle; it is a setting, not an undo step.
*Saved* as `close:true` only where it is on, so an ordinary garden's file is what it was; an import refuses a `close` that is
not a boolean; a new garden starts without it.
Measured on the 16,000-plant garden against the same garden not planted close (headless Chrome, 1440x900; again in 0.9.200
without leafy ground, which moved nothing): the list orders 25,512 perennials where it ordered 12,920 (the real garden holds
26,737) and the garden draws 23,971 clumps for 13,618; it opens in the same 2.8 s; at 120% frames are level (script 3.5ms
against 3.1) and sprite memory is 97MB against 67; at 50% the median frame is level, one in twenty drops a refresh, sharp
after a zoom is 1.2 s against 0.75, memory 55MB against 48; the whole view is unchanged. **The memory is
the cost**: a tile of clumps is baked into the tile's box, and on an iPad that is a risk nobody has measured, which is one
reason it is a choice. Firefox stays accelerated on a close garden (6,450 frames, pans 150-165 fps) and `webkit-check` is
clean on one. Six tests, 24 deliberate breaks caught.

**The Detroit species (0.9.201;** the last block of `PLANTS`; `docs/plant-data/detroit-species-sources.json`**).** The species
on Piet Oudolf's plans for Oudolf Garden Detroit that the catalog lacked, so the recreation planted look-alikes (the audit's
finding 15). Eighteen perennials: wild quinine, hyssop-leaved thoroughwort, winged loosestrife, Stokes' aster, shrub hollyhock
'Parkallee', hoary skullcap, Appalachian mountain mint, purple milkweed, tuberous Jerusalem sage, sweet coneflower, calico
aster, Armenian cranesbill, meadow clary, fernleaf yarrow, long-leaved speedwell, sea lavender, soapwort 'Max Frei' and bottle
gentian. Seven bulbs: nodding star-of-Bethlehem, star-of-Bethlehem 'Sochi', twisted-leaf garlic, black garlic, early squill,
*Tulipa humilis* and celandine crocus. Eleven selections came with them where the plan's plant is one ('Peachie's Pick',
'Little Henry', 'Horizontalis', 'Pink Delight', 'Parker's Variety', 'Eveline', 'Pink Eveline', 'Persian Pearl') or a near
relation costs nothing ('Amazone', 'Henry Eilers', 'Lady in Black'): 949 base records, 860 nested choices.
*No drawing code was added.* Each is drawn by a grammar the catalog had: the yarrow plate (wild quinine, fernleaf yarrow), the
Joe Pye dome made flat and white with whorled narrow leaves (thoroughwort), the mountain mint dome with bigger knots, the
milkweed umbel, the Jerusalem sage's tiered whorls on dark stems, the Susan's cone with `rayW:1` and spoon rays for the
quilled selections, the aster leafy-stem habit with small heads and a rose `eye`, the wild geranium's parasol leaves and loose
flowers, the salvia spike with a long hood, the generic spike (loosestrife, speedwell), the turtlehead's closed `hooded`
florets (bottle gentian), the cornflower's pincushion (Stokes' aster), the cranesbill mat (soapwort), gaura's `airywand` made
into a forked haze (sea lavender), and for 'Parkallee' the foxglove spire with its bells facing `out` all round the stem,
which reads as a hollyhock. The bulbs use the camas raceme, the allium ball and dome, the squill, the species tulip and the
feathered crocus. A June bulb (both alliums, 'Sochi') needs `bulbSeason:'summer'`, or it is under ground when it flowers.
*Figures.* Missouri Botanical Garden's Plant Finder first; New Moon, Prairie Moon and Minnesota Wildflowers for the natives it
lacks; Walters, the RHS and bulb merchants for the rest. Five rows say ESTIMATE (the zones of 'Parkallee', nodding
star-of-Bethlehem and celandine crocus; 'Pink Delight' and 'Pink Eveline', given their species' or sister's size): a test
holds the list of them, and holds every record's height, spread, zones and bloom months to the file. Every `h` was solved in
the renderer to draw within 3% of `heightIn`; all 2,016 real-size pictures and 1,728 sprites of the 36 choices clear their
edges (the cranesbill needed `sideScale:0.66`). Each record states `nativeTo`, `provenance`, `bloomMonths` and its resistance
roles inline, so no key table was touched; the two garden hybrids claim no wild range. Blurbs say what travels: meadow clary
is a listed weed in Washington, nodding star-of-Bethlehem has escaped in the mid-Atlantic, and winged loosestrife is not
purple loosestrife.
*Two things about the work.* Another session was editing `plants.js` and `draw.js` at the same time, and a script of mine
that rewrote the whole of `plants.js` on each run found the file unparseable mid-way once (the other session's edit in
flight): with two writers, make small edits in place and never rewrite a shared file whole. And a lookup script keyed its
results by species, so a cultivar's page silently replaced its species': key a result by the whole query.
*Not done.* *Geranium* 'Raven' and the plan's other missing selections were still stand-ins (they came in 0.9.203, below;
"about forty" was a guess, and they were thirty). The recreation's
generator now plants these species, but sea lavender and the soapwort are still not in it: their marks were never transcribed
from the plans. Nothing here was checked against a living plant by eye; the drawings are first cuts on borrowed grammars.

**The Detroit selections (0.9.203;** `docs/plant-data/detroit-cultivar-sources.json`**).** The named selections on those plans
that the catalog held only as the species, or as another selection of it: 29 choices on 22 records that were already there
(949 base records, 889 nested choices, 138 bulb choices). Garden phlox 'Blue Paradise' and 'Laura'; coneflower 'Fatal
Attraction' and 'Virgin'; globe thistle 'Star Frost'; mountain fleece 'Alba' and 'Orange Field'; ironweed 'Summer's
Surrender'; astilbe 'Vision in Pink'; moor grass 'Crystal Veil'; little bluestem 'Smoke Signal' and 'Blue Paradise'; Culver's
root 'Cupid' and 'Challenger'; Siberian iris 'Perry's Blue'; meadow sage 'Crystal Blue' and 'Rhapsody in Blue'; sneezeweed
'Kupferzwerg'; the asters 'October Skies', 'Twilight' and 'Little Carlow'; Baptisia 'Midnight'; Allium 'Summer Beauty';
daffodils 'Lemon Drops' and 'Segovia'; tulip 'Shirley'; grape hyacinth 'Peppermint'; cornflower 'Amethyst Dream'; dusky
cranesbill 'Raven'. Left out: *Veronica* 'Goodnight Irene' (one thin source, identity unsure).
*No drawing code and no new record.* Each is a colour, a size and a few `look` numbers on its species' record, so no existing
choice changed.
*A record that is itself one named selection takes siblings with their whole name.* `phlox` is 'Jeana', `persicaria`
'Firetail', `allium` 'Millenium', `swansongironweed` 'Summer's Swan Song'. `plantDef` names a choice `fullName`, else the
record's name plus the choice's, so without a `fullName` 'Blue Paradise' reads "Garden Phlox 'Jeana' 'Blue Paradise'". Each
such sibling carries `fullName` and its own `latin` (the 'Skyracer' pattern), and a test holds it. A white selection on a record
named for its colour takes one too: "Globe Thistle 'Star Frost'" on Blue Echinops.
*Hybrids* say `provenance:'hybrid'` inline. 'Kupferzwerg' also clears its range (`nativeTo:[]`, the 'Rubinzwerg' pattern);
'Rhapsody in Blue', 'Twilight', 'Little Carlow' and 'Midnight' keep their record's, as the other Baptisia hybrids do. Either way
a hybrid is in neither native mode.
*Figures.* Missouri Botanical Garden first, then Walters, Lurie Garden's own plant pages (the nearest garden to this one; it
gives height and spread as ranges), the RHS for what only Britain lists, and a nursery each for 'Challenger', 'Shirley', 'Raven'
and 'Midnight'. Every page was fetched again before it was cited. Two rows say ESTIMATE: 'Laura' (the garden's list prints
'Sweet Laura', a name no reference has; taken to be 'Laura') and 'Little Carlow' (Lurie's 1.5-2 ft is short for it; 36 in).
Where a source disagrees with the record's zones or bloom months, the record's are kept and the row says so. A test holds all
29 to the file. *Geranium* 'Raven' was first taken for a hybrid with no species; the trade and the RHS list it under
*G. phaeum*, which is where it is. Two traps for a lookup script: gardenia.net answers 403, and a Walters page that does not
exist answers 200 with about 1,300 characters of page shell, so read the length before the figures.
*Drawn.* `h` solved for each: all within 3% of `heightIn`. 1,624 real-size pictures and 1,392 sprites clear their edges. Kevin
was sent sheets of each beside the plant it sits on (`docs/oudolf-audit/detroit-selections-*.png`, uncommitted). 'October
Skies' first read white, its yellow discs outweighing pale rays: a selection drawn smaller than its species needs a stronger
colour or longer rays to keep its hue at garden scale.
*The recreation* (uncommitted) plants 28 of the 29: 118 kinds of plant on the same tiles. Six of those marks are inferred from
the mark's letters and the garden's printed list, not re-read off a legend: 'Cupid' (the block plan's Culver's root), 'Kupferzwerg'
(the matrix plan's sneezeweed), 'Smoke Signal' (the block plan's bluestem), 'Lemon Drops' and 'Shirley' (its daffodil and its
`Ts` tulip) and 'Raven' (a quarter of its 'Summer's Surrender' blocks). Bluestem 'Blue Paradise' has no mark I can place.
*Not done.* The garden's printed list (2023) names selections the plans do not ('Fashionably Early Lavender Ice', 'Sailboat',
'Potter's Wheel', 'Red Arrows', 'Blue Glow', 'Hula Dancer' and more); nobody has checked that list against the catalog.

**The Chinese garden (0.9.205;** `CHINESE_GARDEN_KEYS`, `LISTED_STYLES`, ui.js; the last block of `PLANTS`;
`docs/plant-data/chinese-sources.json`**).** Kevin asked what a Chinese garden needs and whether the app had it. A
classical Chinese garden is water, rock and buildings, with plants chosen one at a time for what they mean; about half
of those plants were in the catalog. Added: flowering apricot (*Prunus mume*, the winter plum, with 'Peggy Clarke' and
'Alba'), weeping willow, yulan magnolia (on the Magnolia card), crape myrtle ('Natchez', 'Tuscarora'), sweet olive
(*Osmanthus fragrans*, with the orange form), tree peony, Chinese wisteria ('Alba'), heavenly bamboo ('Fire Power'),
wintersweet, winter jasmine, garden mum ('Hillside Sheffield Pink') and the hardy Chinese ground orchid (*Bletilla*):
961 base records, 897 nested choices. Each is drawn on a grammar the catalog had, a tree or shrub sized off a similar
record with `dev/cultivar-size.cjs`. Figures from Missouri Botanical Garden and NC State; 'Alba' plum is the one estimate.
*Which plants are Chinese garden plants is two sources*, not a word match: Wikipedia's "Chinese garden" (pine, bamboo,
plum, peach, pear, apricot, pomegranate, willow, orchid, peony, lotus, chrysanthemum) and Lan Su Chinese Garden's
seasonal plant guides (PDFs; their text comes out through a Node script that inflates the streams and maps glyphs
through each font's ToUnicode). Matching "chinese" in a name would have taken Chinese chestnut and Chinese astilbe.
*The Chinese style recommends that list and nothing else* (`LISTED_STYLES`, beside `PLACE_STYLES` in `styleCouldAsk`):
as a sum, its structure and evergreen weights would have recommended every tree and holly. 33 plants, 25 family cards
in zone 7 and 17 in zone 5; beds curve (`edgeStyleFromType`). *Two opt-in shrub knobs* (draw.js, the habit's flower
pass): `flowerScale` multiplies the `rose`/`scattered` flower radius (the tree peony's six-to-eight-inch flowers, 2.4,
5.8 times the area), and `flowerN:0` is a shrub that never flowers, as `berryN:0` is one that sets no fruit
('Fire Power'). No other record sets either, so every other drawing is unchanged. The weeping willow declares
`sideScale:0.83`, the least that clears its catalog and Library pictures plus 0.03. 960 sprites, 320 previews and 1,120
real-size pictures of the new choices clear their edges. *Left out, with reasons in the sources file*: banana (no
drawing for it), Chinese elm and Chinese parasol tree (invasive in several states, and no garden source), mondo grass
(the sources name lilyturf, which the catalog has). *Not done*: the built half of a Chinese garden: whitewashed walls
with tile coping, moon gates, lattice windows, a pitted scholar's rock, a pavilion, a zigzag bridge, pebble mosaic paving.

**Bamboo names three species (0.9.127, audit D08).** It was one record, latin
'Fargesia / Phyllostachys selections', whose choices ('Clumping bamboo', 'Golden
groove', 'Black bamboo') named no plant. Now: `bamboo` is yellow groove bamboo
(*Phyllostachys aureosulcata*, the green grove the old record drew) with its old
`golden` choice kept on its key as 'Spectabilis', the yellow-caned form it drew;
`blackbamboo` (*P. nigra*); `umbrellabamboo` (*Fargesia murielae*), the clumping one.
Saved 'Clumping' and 'Black' choices open as the new records through
`PLANT_REF_ALIASES`. **A running bamboo's `spread` is a planted clump, not a colony**:
MBG's 12-25 ft is how far yellow groove runs, which has no end, and sized to that it
drew squat. The blurbs say which run, and that MBG lists yellow groove as a Midwest
noxious weed and NC State says not to plant it. Opt-in look keys in the `bamboo` form,
none of which spends a random number: `caneStripe` (the groove; at 0.7 wide the
green species read yellow), `caneYoung`/`youngShare` (black bamboo's green new
canes), `caneW`, `caneArch` and `leafScale` (the Fargesia fountain). Snow lies on the
leaves through `_snowLeaves`; the generic scatter hung it in the air between the
canes. **A grove links within a SPECIES** (`bambooRenderDetail` compares `p.s`), not
the presentation group: with all bamboo in one record the group was the species.
The fall and winter `seed` colours went, since bamboo rarely flowers, and with them
the `seedhead` and `winter` roles they earned; bamboo is named in the Japanese role
list and its form in the architectural one, so it is still a Japanese and Modern
plant (and Shade where it takes part shade, which yellow groove does not). Sources:
`docs/plant-data/bamboo-sources.json`; `dev/bamboo-review.html` (`?grove`, `?check`).
**Two more in 0.9.128.** `rivercane` (*Arundinaria gigantea*) is the bamboo native
to North America, so a native garden there has one; it runs, and takes `moist` but
not `wades`, since NC State says it will not thrive in standing wet. `greenpandabamboo`
is ONE clone, sold everywhere as Green Panda and labelled *Fargesia rufa* by MBG and
NC State, which the RHS calls misapplied: the record is *Fargesia dracocephala*
'Rufa' (provenance `selection`), with the names it is sold under in `synonyms` so a
search for "rufa" finds it. The true *F. rufa* is a larger plant and is not here.
Green Panda carries `deerOk` (MBG, NC State). Five bamboos in all.

Broadleaf fruit and nut trees can use `look.fruitShape:'round'|'pear'|'fig'|
'oval'|'pod'|'nut'|'husk'|'bur'|'pomegranate'`, plus an optional bounded
`fruitCluster` of 1–4. `seedN` remains the total fruit-glyph budget and `seedR`
the px-art fruit radius. The seasonal `sea.*.seed` color remains the single
source for whether and when fruit is visible. Home-orchard pome and stone-fruit
records use an explicitly stated semi-dwarf rootstock assumption; rootstock and
training often affect mature size more than the fruiting cultivar, so cultivar
size overrides are reserved for genuinely columnar or compact choices.

### Units and footprint policy

The plant model deliberately separates **inches-truth** from **px-art**. If a
rule, export, plan, or footprint needs real size, it must read inches fields and
convert through the shared helpers. If a renderer needs a pleasing sprite, it
may read px-art fields. Do not let those two paths drift together again.

| Field | Unit | Policy |
| --- | --- | --- |
| `space` | real inches | On-center planting distance. Used for export quantities, matrix spacing, spacing copy, and tree soft-spacing warnings. |
| `spread` | real inches | Mature width. The source for woody crown/footprint radius through `woodyRadiusTiles(P)`; also used in cards/library/plan labels. |
| `h` | pixels | Mature render height, a drawing hint for `drawPlant` and sprite sizing — displayed through **`plantVisualH(P)`** (the universal drawn-height transform: a tree stands at its real height on the `PX_PER_FT` scale up to 30 ft and squeezed above, `treeVisualH` (0.9.224), a shrub rescales by the woody compression factor, herbaceous grass/sedge/forb/water scale by `HERB_SCALE` ≈1.75 so drifts read as masses (H1), bulbs pass through). Every herbaceous form derives its whole geometry from the drawn height, so this one factor scales width and height together and preserves each species' proportions. `h` is not a footprint, shade, order, or spacing unit. Cards/library report `heightIn||h`; herbaceous px h sits near 1:1 with inches. (`woodyVisualH` is a back-compat alias for `plantVisualH`.) |
| `heightIn` | real inches | True mature height. Required on every woody (`type:'tree'` or `type:'shrub'`) species and on resized woody cultivars. `matureSizeText` (card + Library) prefers it; the height overlay reads `heightIn||height||h`. Every herbaceous record has one now (sourced flowering height; a hosta's or heuchera's is the leaf mound): the last forbs were backfilled on 2026-11-17, and a cultivar overriding `h` must state its own, or the card quotes the species' height for it — tests hold every forb, grass and bulb to that. |
| `cw` | pixels | Woody canopy/twig drawing width, via `woodyVisualCw(P)` (a tree: its drawn height times the art's cw:h, never past the real crown, 0.9.224; it was T10's log blend toward true screen width), so the stored value is the shape signal, not the on-screen size. It must not define shade reach, shrub reservations, plan circles, or mature canopy overlays. |
| `look.topScale` | display multiplier | Optional extra sprite/canvas headroom for a plant whose flowering structure rises materially above its foliage mass (for example sotol). `plantArtTop(P)` applies it only to bounds and icon scaling; it must not change physical dimensions or placement footprint. |
| `grow` | years | Woody establishment horizon. `plantEstab(p)` scales real age; `effectiveEstab(p)` is the visual lens described below. |
| `PX_PER_FT` | px per real foot | Not a plant field — the **built-height** scale (§11d), used by fences and anything else drawn from a real height in feet. It equals `HERB_SCALE * 12` so structures and planting share one vertical scale; a test pins them together. Houses are exempt (they take tree-style compression). |

Every one of the real-unit rows above is **displayed** through the formatters in
§18 (`fmtLengthIn`, `fmtFeet`, `fmtAreaSqFt`, `fmtVolumeCuYd`, `plantMeasure`),
never printed with a unit string built at the call site. The stored value does
not change with the units preference — only the caption does.

Footprint rules are intentionally asymmetric:

| Plant/object | Hard footprint | Soft or visual reach |
| --- | --- | --- |
| Herbaceous grasses/sedges/forbs/water plants | One plant tile, or a stored sub-tile art offset when free planting is on. They do not reserve `spread`. | `space` drives matrix/export spacing; `spread` is mature-width metadata. |
| Bulbs | One bulb-layer tile. They may share with non-woody plants and sit under a tree canopy or a shrub spread, but not on a woody plant's own tile. | Seasonal bulb art comes from `bulbEnvelope()`, `bloomDay`/`bloomMonths`, and optional split `springFoliage`. |
| Shrubs | One hard tile, their own, exactly as a tree trunk (0.9.61). The mature spread, `shrubFootprintTiles(..., true)` from `woodyRadiusTiles(P)` and `spread`, refuses nothing: planting inside it is advice (`shrubCrowding`, the average of the two plants' `space`), and a drag or fill of shrubs spaces itself by the same advice. Because that spread overhangs its own tile, "which shrub covers this tile" (inspect, Pick, a tap of Erase, the hover ring) cannot be a map lookup — `shrubAt` consults **`shrubIndex()`**, a list of the shrubs alone cached on `plantsRev` + map identity, and bounding-box rejects before the exact test. It used to scan every PLANT (1486 to consult 26 on a quarter acre, with two allocations each): instrumented, that scan was ~97% of the cost of painting terrain, back when it also sat under every placement. Keep it O(shrubs). | Faint base/hover/focus/pulse/ghost rings reuse the same mature spread; the pulse is amber and names the shrub a placement crowds. |
| Trees | One hard trunk tile. Canopy area is deliberately open for underplanting except for the separate shade-suitability rule. | Shade, plan circles, placement ghosts, and the Mature Canopies overlay use `woodyRadiusTiles(P)` from `spread`; spacing is a soft warning from `space`. |

`effectiveEstab(p)` is **display-only**: it equals true `plantEstab(p)` in
normal views and `1` in Design mode's Established preview.
**`previewMode` is saved per garden and is a real performance characteristic,
not just a view.** Until 0.9.196 `displayPlantGrowth` returned a constant 1
under Established, so a clump's sprite growth bucket never moved and
fast-forward re-baked almost nothing, while under Today it tracks the clock and
every plant's bucket churns as time runs (0.6 bakes/frame against 1.9 on one
326-plant garden). Since 0.9.196 Established follows the year too (§9), so the
two differ only while plants are still establishing: in spring and early summer
both re-bake as plants regrow, and from late summer to the end of winter an
Established garden's buckets stand still. Gardens open Established,
so a garden carrying `today` behaves differently from every other one — and
because the flag rides the save blob it follows an exported garden to another
machine, which is what made one garden look individually broken. Direct consumers
include shade washes/stunting, tree plan circles, and shrub footprint styling;
related mature ghosts/cards must match the same mature radius/copy contract
without changing placement rules. Placement legality reads true establishment,
and shrub crowding advice plans for maturity whatever the preview, so changing
the preview never changes what can be planted or what is advised.

**To add a species:** add an entry in `plants.js`, reuse an existing `form` or
add a new branch in `drawPlant`. It automatically appears in the tool tray
(built from `PLANT_KEYS`). Match real botany — Kevin grows these; accuracy
matters more than prettiness, and that includes spacing/zone/native/resistance data.
Winter must show *structure*, not bare ground; that's the whole point.

**Water plants (0.9.77):** 34 records, 14 cultivars. `marginal:true`
(`isMarginalDef`, core.js) marks the 27 that stand in shallow water OR on wet
ground; the 7 without it float and stay on water tiles, so `type:'water'` alone no
longer means "only on water". Planting a marginal more than two tiles from water
is soft advice (`marginalOutOfReach`, `marginalDry` in `PLANT_PLACEMENT_POLICY`),
not a refusal, since a bog or a rain garden is wet ground no water tile describes.
Water can be painted under a marginal, and lawn cannot be laid over a floating
plant. A marquee move carries its water tile along, so the rule only bites on a
selection whose terrain stays behind. Water DEPTH is not modelled; depth guidance
is in the blurbs. `form:'emergent'` (`drawEmergent`) draws the uprights (rushes,
horsetails, cattails, sweet flag), and `waterleaf` lays pads flat with `padSpread`
and `padFlat`. Sources and estimates are in `docs/plant-data/water-sources.json`,
decisions in `docs/plant-data/water-implementation.md`, and `dev/water-review.html`
shows them all at library size and at true garden scale. The zone picker is derived
from the catalog, so a record must stay inside 1-11 or it widens the chips for
everybody: NC State's 12b for thalia is clamped.

**Wet-ground perennials (0.9.79):** 24 records and 17 cultivars for the ground beside
a pond, ordinary `forb`s plus one `sedge`. They carry no `marginal` flag, which means
a plant standing in the water, and a test holds that. The batch was chosen by counting
20 published lists, 2 needed to stay: that dropped cotton grass, and put Ligularia (8),
Rodgersia (7) and bog Primula (7) on top, none of which the catalog had. Count pond
lists as well as bog lists, or British wildlife-pond plants such as ragged robin score
zero. One shared option does most of the drawing: **`leafStyle:'parasol'`**
(`drawParasolLeaf`) in the basal foliage pass, a big leaf on a stalk seen from above,
whose `lobes`/`lobeDepth`/`lobeCut` run from a round Darmera to a Rodgersia cut nearly
into leaflets. **Near leaves must stand lower than far ones**: at one height they merged
into a flat table on a stem, and Darmera and Gunnera read as small trees. Also
`leafStyle:'pitcher'` (a rosette laid out on the ground plane), `flowerStyle:'mallow'`
with `petalW`, `umbelStyle:'nodding'`, `whorlPetals` (arrowhead and water plantain keep their 3),
`spikeStyle:'plume'`, and `bloomStemsOnly:'seed'`, which keeps stalks through the seed
season where `true` does not. **Plain stem leaves stacked on parallel stems read as a fir
tree**, which is why monkey flower and marsh spurge use the leafy-stem mound. A plant
whose height belongs to a flower stem sets `lowRosette` or one of those leaf styles
(`basalFoliageOnly`), or `drawPlant`'s closing highlight strokes hang in the air above
it; older `bloomStemsOnly` plants still draw them, to stay identical. Hardy hibiscus moved
to *Muenchhusia* in 2025; labels have not, so `latin` stays *Hibiscus* and the new name is
a synonym. `Filipendula ulmaria` is in Wisconsin's NR 40 and `Lychnis flos-cuculi` in
Connecticut's statute under that older name, which is what to search those lists for.
Sources and estimates are in `docs/plant-data/wetground-sources.json`, decisions in
`docs/plant-data/wetground-implementation.md`, and `dev/wetground-review.html` shows every
choice at library size and true scale beside a 6 ft post.

**Sedge catalog:** keep one Sedge tab rather than adding habitat tabs. It lists its plants
under five site headings (`SEDGE_SITES`, `sedgeSiteOf`, `discoverySiteSections`, ui.js;
0.9.82): Meadow, Wet meadow, Dry shade, Woodland, Moist shade, because a sedge is chosen by
site. They add no state: they
follow the category, so a search, which clears the category, is one flat list again. Every
section is drawn, with no Load more, since the card art paints as it scrolls into view. The
names are habitats rather than "sun" because a meadow sedge may also take part shade, and its
card says so. `moist:'moist'` is the rain-garden classification (the schema has no `'wet'`
value). `docs/plant-data/sedge-audit.md` is the audit: what Mt. Cuba's trial spreadsheet
settled, where it was overruled, the sources for every role below, and what is still open.
**A style recommends a sedge by its site** (0.9.82). Every role used to come from the word:
the type added `woodland` and `groundcover`, the name "sedge" or "carex" added `coastal` and
`wind`, an authored spikelet `bloom` added `pollinator`, and being native added `prairie`.
So Shade recommended 32 of 32 sedges, Coastal 31 and Prairie 30, Lake Sedge included. Now
`plantStyleScore` returns 0 for a sedge that does not carry the role the style is named for,
which is what a sum could not do: `matrix` plus a native's `native` and `naturalistic` clear
Prairie's bar on their own. Keep `matrix` on every sedge anyway, or it leaves the plan sheet's
quiet layer (`planLayerOf`). `prairie` and `coastal` are authored in a sedge's `roles` where a
source names that habitat, and `prairie` counts only in the region the sedge is native to.
**`sedgeOpenGround`** is why Fox Sedge, Broom Sedge and Plains Oval are filed under meadows
and off the Shade list although `sun:'part'`: they take shade, so a canopy does not stunt
them, but nobody plants them as woodland sedges. "Prairie Sedge" is a fen plant and carries no
`prairie` role. A new sedge needs its own review, not a role by analogy.
The same word-and-type roles still run on the other plant types, measured in the audit.
**A sedge may stand in water** where a source says so (`wades:true`, `standsInWaterDef`,
`plantedOnWater`, core.js; 0.9.84), which is what the blurbs of Tussock and Lake Sedge had been
promising while the tile refused them. It is otherwise a land plant: unlike a marginal it earns no
warning away from water, since most wet sedges are grown in a rain garden. **`spreadHabit`** is
`clump` or `colony`, from the Mt. Cuba sheet where the plant is in the trial and from a source read
otherwise, and absent where no source was read; it shows on the Library card, and a colony earns a
"Spreads" tag on its catalog card. Only sedges carry it so far.
**The same rule reaches the other plant types** (`styleCouldAsk`, ui.js; 0.9.85), because a sum cannot
say no. Prairie and Coastal are places, so they need a plant recorded there: `prairie` is added to a
native grass, forb or bulb of full sun and otherwise has to be authored with a source, and `coastal`
is authored or matched by name. A record with an authored `dune` role (0.9.132: the beach and dune
grasses, Spanish Dagger, Seaside Daisy, Beach Sunflower) is coastal and never takes the computed
`prairie`. The name match reads `festuca glauca`, not `fescue`, which made Idaho Fescue a coastal,
Mediterranean and gravel plant. Cottage takes no water plant but its irises, and no palm or spine.
**Rain garden is the third place style** (`rain`, 0.9.132; `PLACE_STYLES`, `rainGardenPlant`,
`RAIN_GARDEN_KEYS`). A plant earns `rain` where two rain garden lists from the garden's continent name
it for the basin or the moist slope, or one puts it in the wet bottom and its record says moist soil
(thirteen lists, every vote in `docs/plant-data/rain-sources.json`, a test holding the table to it),
or where it is a native sedge or grass filed under Wet meadow, which is how Lake and Prairie Sedge get
there. A floating plant never does; a marginal only where a list names it. A list speaks for its own
continent, so the RHS's yellow flag and miscanthus are not recommended in North America, and a
European rain garden is a short list. The old `rainGarden` role, authored with the pond and bog
batches and read by nothing, is gone; most of the 0.9.79 bog perennials are on no list.
`windPollinated` keeps grasses, sedges, rushes and catkin trees off `pollinator`, since a bloom colour
was all it took. The Pollinator list stays broad on purpose: its own label says bees, so any
insect-pollinated flower qualifies and nectar and native plants rank first. Raising its bar was tried
and dropped apples and lilacs. Measured in `docs/plant-data/style-recommendations.md`.
**The 0.9.87 batch** added nine from Mt. Cuba's trial sheet, each for a use the tab lacked, taking it to 67
records: `group:'tuftedsedge'` puts *Carex elata* and Bowles' Golden on one card, and the audit says what
was left out and why. Zones for trial plants come from Izel's copy of the Mt. Cuba chart, a PDF whose text only
comes out by inflating its streams; every other trial figure is in the spreadsheet.
**The 0.9.83 batch** took the tab from 32 to 58 records and 1 to 7 cultivars, closing most of
the audit's gaps: zone 10 had no sedge and has five, Europe had 2 straight species and has 7.
Zone 11 had none until **Sawgrass** (0.9.131, *Cladium jamaicense*, `wades`, colony, coastal), the one South
Florida sedge a source rates for zone 11 (FNPS 8A-11) that native nurseries grow; a big, sharp-leaved marsh
plant, and `sedge-audit.md` lists the smaller ones checked and why none qualified. Sources and estimates are in
`docs/plant-data/sedge-sources.json`, and sedge sizes conflict badly between floras, nurseries
and the trial, so read a row's `estimates` before "correcting" one. Three things it added: `group:
'japanesesedge'` collects 'Evergold', 'Everest', 'Everillo' and 'Ice Dance' on one card without
touching a saved key; `seedStyle:'star'` is White-topped Sedge's white bracts, and it is the one
sedge with a flower calendar and a `pollinator` role, since its bracts draw insects; and
`drawBladeStripe`'s cap went from 1.2 to 4.4 px so a blade can be green with a white edge
(`stripeW` is a width in px, not a share of the blade: a margin-variegated plant wants a pale
`fol`, a stripe most of the blade wide, and `tuftWash:0`). 'Seersucker' is a common name for
plantain sedge, not a cultivar, so it is a synonym there.
A semi-evergreen sedge keeps some green through fall and winter: its `Fall.fol` sits
45% and its `Winter.fol` 40% of the way back to its own Summer colour, a rule of thumb
rather than a measurement. A test holds the order, so winter is never greener than fall.
**`roleMatches` matches whole words** (0.9.80). It was `text.includes(term)`, so "aster"
matched Eastern and Masterwort, "iris" Irish, "stipa" stipata and "stachys" planostachys:
eastern hemlock and white pine sat on the Cottage and Butterfly lists, and a wet sedge on
the Mediterranean one. Fifteen species lost false roles and no plant left a list it
belonged on. A term must be a word as it appears in the name, Latin or group, so a genus
is written in full (`hakonechloa`, not `hakone`).
Every sedge carries a sourced `heightIn` (2026-10-29: typical garden height
in flower), so the card and Library quote a real size; a cultivar
shorter than its species ('Oehme') states its own.
**Its leaves and heads are drawn to it (0.9.140)**, held by `every sedge draws at its sourced
height` at 10% or 2 in, as the grasses are. `h` had never been solved: heads stood over the height,
some low sedges' leaves at 60-70% of it, and drawPlant's three closing highlight strokes floated
above every clump (a sedge skips that pass now; its blades light themselves).
`docs/plant-data/sedge-heights.json` gives each choice's targets and why: Mt. Cuba's foliage and
flower heights scaled to `heightIn` where the trial grew it and they differ by over 15% (Gray's heads
below its leaves, Rosy's leaves below its heads), otherwise leaves between 0.86 of `heightIn` (the
trial's lower quartile) and all of it, except the five whose flowers stand well above the leaves.
`look.seedTop` stands the heads at a share of `heightIn`. **Measure a sedge from the ground each
tuft stands on** (put `tuftIn` at ~0 and the stream is spent the same), not its on-screen top: a
clump `tuftIn` wide has its far tufts up the screen by that patch's depth, up to 10 in on a mat.
**Re-solving `h` must hold the width**: every sideways reach is `H*leafLen*spread`, so `look.spread`
and `sideScale` move against `h`. Most sedges already draw at or past their spread. Audit:
the 0.9.140 section of `docs/plant-data/sedge-audit.md`.
Forb `heightIn` backfill is in progress by batch (2026-11-02: 38 prairie forbs
— milkweeds, blazing stars, sunflowers, ironweeds, coneflowers, prairie
clovers — typical height in flower, `h` untouched; see the plant work log).

**Grass catalog (0.9.88):** `docs/plant-data/grass-audit.md` is the audit: what Chicago Botanic
Garden's trial of 109 grasses and Hoffman's catalog say, which species are missing, and what the
drawings get wrong. `dev/grass-review.html` shows every grass as a drift and at true scale, and `?check`
sweeps the sprites and the library and tray pictures. Steps 1-3 have shipped, and two batches of
step 4: the twelve "Add first" species (0.9.91) and the ten European and design grasses (0.9.92), both
sourced in `docs/plant-data/grass-sources.json` by `batch`, and step 5, site headings (0.9.93). The
third batch (0.9.130) is "Worth adding next" with 'Black Mountain' and 'Canyon Prince', plus Giant
Miscanthus from "Decide before adding" (Pampas Grass left out, Cal-IPC High; Buffalograss skipped), all on
existing forms: 75 grass records. It added three cards, Wood Oats, Wild Rye and Miscanthus (`group` on
Northern Sea Oats, Canada Wild Rye and Miscanthus too). Where a grass escapes, runs or is protected, its blurb
says so (the EU list for Broomsedge, Florida's statute for Sea Oats). Giant Miscanthus is the one grass
allowed an `h` over 108. **The seventeen missing cultivars shipped in 0.9.131** (batch `cultivars`, 65 grass
cultivars), each on the record of its species and drawn as that record draws: the Molinia subsp. *caerulea*
selections on `purplemoorgrass`, the tall subsp. *arundinacea* ones on `molinia` ('Transparent'), whose veil they
share, and the feather reed sports on `karl`. A cultivar that is a sibling rather than a selection of its record
carries `fullName` and its own `latin`; none overrides `form`, which has no precedent and would inherit the record's
`look` keys and roles (`staticPlantRoles` is keyed per record). Each sets its own `h` to draw within 10% of its
`heightIn`; 'Transparent' and 'Karl Foerster' themselves drew a third over theirs until 0.9.133 (below). **A low grass needs
the `sideScale` its ink measures**, or the catalog row (56 px, enlarged to fill since 0.9.115) cuts it off at the
sides; fourteen were, and a test now runs `paintLibCanvas` for every grass and sedge onto a recording canvas.
**The Grasses tab lists by site as the Sedges
tab does** (`GRASS_SITES`, `grassSiteOf`, `SITE_LAYOUTS`, ui.js; a category names its layout with
`sites` in `TRAY_CATS`): Dry meadow, Meadow, Wet meadow, Dry shade, Woodland, Moist shade, from light and
moisture alone. **A family whose choices grow in different places is split** (`splitGroupBySite`): the
moor grasses are a card under Dry meadow, Dry shade and Woodland, each with only what grows there, its own
`id` (`group:moorgrass@woodland`) and DOM id, so drill-in looks among the split cards as well as the
catalog's. A family that grows in one place keeps the catalog's own card, which is why no sedge moved. The
category strip still counts families, so a split family is one on the chip and one under each heading.
**A European nursery gives no USDA zone**, and the RHS's H ratings
are its own scale, so a European grass takes its zones from a US nursery (Digging Dog states one for
most) or NC State, with Knoll and the RHS for size and season.
**Step 4 added three opt-in pieces**: `headStyle:'bristle'` (`drawGrassBristles`: `brushSpan`,
`brushNodes`, `brushAngle`, `spkLen`, `spkAwn`, `awnCurl`), pairs of awned spikelets standing off the
culm, out near level for Bottlebrush Grass and close in for Canada Wild Rye; `foliage:'fountain'` on
`oatgrass`, Miscanthus's ribbons under any oatgrass head; and `pennantUp`, spikes held up on both sides
of the culm (the cordgrasses). **An option on a shared painter spends no random number for a plant that
does not ask for it**: `pennantUp` draws its spike length off `rnd` only when set, or Sideoats would
have been reshuffled. A catalog-wide call-for-call comparison against the last release proves it (every
existing draw identical in 0.9.91). The Wildflower Center's bloom months are often a Texas or whole-range
season, so a plant that runs north takes its zone 5-7 window from a northern source.
**The rebuilt forms (0.9.90) are opt-in by `look`**, so a grass that does not ask draws as before. On
`oatgrass`, `headStyle:'panicle'` hangs spikelets on stalks from branches spread round the culm
(`drawGrassPanicle`: `panSpan`, `panBranches`, `panW`, `panRise`, `panDroop`, `panSpk`, `spkLen`, `spkW`,
`spkPed`, `spkAwn`, `spkShape` 'flat'|'locket') and `'pennant'` hangs spikes down one side
(`drawGrassPennants`), both through `drawHeadedCulms` (`stemLen`, `stemFan`, `culmNod`, `culmLeaves`);
`foliage:'dome'` is a hedgehog (`drawGrassDome`, `domeSpread`/`domeLift`/`domeLow`/`domeUp`/`domeDroop`) and
`leafArch` bows a fan's blades over. `moorgrass` takes `headStyle` 'spike' or 'narrow' on culms held clear
(`culmLen`), `feathergrass` a `habit:'mop'` of threads (`drawGrassMop`) or panicle culms, `forestgrass` a
one-way cascade (`flowAz`, `flowSpread`), and `vertgrass` `fountain:true` (`drawGrassFountain`: `ribbons`,
`ribbonLen`/`Spread`/`Droop`/`W`, `bands`, with `culms` and `culmLen` for the plumes, `plumeStyle:'silk'`).
**A batched form cannot draw inside the crown's translate**, so it calls `grassCrownAt` and adds `_crX`,`_crY`
to its own points; anything a form pushes for snow while it IS translated needs the same offset, or the caps
land off the plant. Space leaves all round by even steps of ANGLE, not of depth: even depth steps leave
nothing pointing at the viewer and the middle of a dome goes hollow. A thread that should read as one line
is one polyline: the shared thread batch starts every segment with its own `moveTo`, which the crown test
reads as a stroke starting mid-air. The grass test recorders sample each quadratic along its length,
since endpoints alone hid a curve bulging past its box and called snow on a ribbon's middle "in the air".
**Every grass stands on a crown** (0.9.89): `look.crownIn` is the clump's width at the ground in real inches,
and each blade and culm steps out to its own place on that ellipse and back (`grassCrownRx`, `grassCrownIn`,
`grassCrownOut`, draw.js), so no form's geometry moved: with no plant opted in, every drawing matched 0.9.88
call for call. `drawGrassCrownBase` lays a wash and, where `hairs` is set, a coat of short hairs under the
blades. **A form that leaves its blade loop early must call `grassCrownOut` first** (Oatgrass's `continue`
in Spring), or the rest of the plant draws off its crown; a test holds every form to stepping back. **A
cultivar's crown is scaled by its height against the species'**, because it is drawn inside
`plantVisualWidthScale`, which already stretches it by spread, so on screen the crown follows the cultivar's
real spread. **The sprite box adds the crown to its TOP only**: the far side stands up the screen, while the
padding already holds the sides and foot, and adding it to the width made 20% more sprite for nothing. A
choice that reaches past its box gets a smaller `crownIn` ('Beyond Blue'), and a preview that clips gets a
measured `sideScale`.
**A grass form records where snow lands** (`grassSnowOn`, draw.js): on its heads and arches, using no
random numbers, so the plant is the same with or without it. The box-wide scatter hung ovals in the
air beside thin culms. **`foliageHeight` should come from a source**: Hoffman gives height with and
without bloom, and 'Karl Foerster' is 2 ft of leaf under 6 ft of culm. A culm takes part of its colour
from its head (`culmCol`), or against a lawn it vanishes and the plumes hang over nothing; `culmW`
widens it. **Chicago's widths include the flower spray**, 100 in for 'Dallas Blues' against NVK's
28-39 in, so never widen a `spread` on that trial alone. And **`plantVisualWidthScale` reads a
cultivar's `spread`**, so editing one changes how wide that cultivar draws.
Every grass has a `heightIn` and bloom months, and a test holds both; the calendar test also wants a
`bloom` colour for those months, and a cloudgrass paints `seed` over `bloom` where it has both.
**Every grass draws at its `heightIn` (0.9.133)**, held by `every grass draws at its sourced height in flower`
(`grassDrawnTop`, game.test.js): the top of its tallest culm or head in the seasons a head stands, through every
translate and along every curve, the median of five clumps, in ART2, within 10% or 2 in. 62 of 140 choices drew
outside that (0.71-1.58 of their height; tufted hair grass 44 in for 30, 'Karl Foerster' 81 for 60), and 73 had `h`
solved, everything more than 8% or 1.5 in off, as 0.9.113 did for the forbs; all now draw 0.92-1.09. **Two forms
draw part of themselves at a fixed size**, so `h` is not linear there: a cloudgrass's cloud (`cloudHeight`,
`cloudWidth` are draw units) and a fountain grass's bottlebrush (seven florets 2.1 units apart). Their `h` fell
further than their error, which moved the leaf mass toward the sources (tufted hair grass from 31 in of leaf under a
30 in plant to 17). 'Little Bunny' is the one excuse: its bottlebrush alone is 8 in, so it keeps `h:9`, the floor of
the audited range, and draws 15 in for 12. **A species' `h` sets its cultivars' WIDTH** (`plantVisualWidthScale`
multiplies by the species' `h`), so a species drawn shorter takes its cultivars narrower with it ('Avalanche' and
'Eldorado' 17% narrower, 'Bronzeschleier' 28%), one drawn taller takes them wider (fountain grass's, 11-24%), and a
cultivar drawn shorter over a fixed-size cloud widens that cloud. 25 choices took a wider `sideScale`, measured on real pixels in `dev/grass-review.html?check` and on the
recorded geometry. The dev-only Classic renderer is not held: it draws 'Red October' and Slender Indiangrass 10-12% off.
**Deergrass and blue grama heads (0.9.194; oatgrass `headStyle:'flag'`, `drawGramaFlags`, draw.js).** Deergrass
drew the arrowhead spike; its panicles are 15-60 cm long and 0.5-1.2 cm wide (FNA via SEINet), so it takes the
`reed` painter held slim (`plumeLen` 0.34, `plumeHW` 0.045, `plumeOpen` 0.1). Blue grama and 'Blonde Ambition' drew
straight rakes stuck out from 70-80% of the way up the stem, so the stem ran on above them, as gamagrass's did.
`flag` puts the last spike at the stem's tip and the others below it (spaced about 0.8 of a spike's length,
`headGap`), all to one side of the stem (MBG: they hang from one side), each a curved rachis (four lines, thread
bucket 1) with its comb of spikelets on the outside of the curve (the side the control point bulges toward; buckets
0/2), yellow anthers (`antherCol`, `_dotP[0]`) in flower, curling more dry. No flower stem stands before it flowers.
The species' `headLen` went 10 to 8, `toothLen` 2.4 to 2, `stemLen` 0.74 to 0.69. **A thread bucket holds `THR_MAX`
(720) lines and `thrPush` drops the rest silently**: `drawReedHeads` lays two tufts a step on a clump of more than 24
heads and caps its steps by the number of heads, and `drawFoxtailHeads` caps its bristles likewise, because
'Desert Plains' (14 bottlebrushes) had been dropping about 320 lines since 0.9.192. `no grass drawing overflows a
stroke batch` (game.test) holds every grass in every season to none, and fails on 0.9.193. Only deergrass, the two
blue gramas and 'Desert Plains' draw differently; heights 103-107%; 72 sprites and 168 pictures clean. A bake:
deergrass 0.7 to 1.2 ms in flower and seed, blue grama unchanged. Sources: `grass-sources.json` `heads`, 'heads-3'.
**Indian ricegrass, gamagrass and autumn moor grass heads (0.9.193; `cloudStyle:'fork'`, `plumeStyle:'gama'`,
moorgrass `headStyle:'feather'`; `forkPanicle`, `flushForkPanicles`, `dotPush`/`dotFill`, `drawGamaHeads`, `headSub`,
draw.js).** Indian ricegrass drew five big glossy pearls on bare stems. `fork` lays, per stem, an open panicle about as
wide as it is long (`panLen` 0.38 of the height): `panNodes` (3) pairs of branches spreading wide, each `panSegs` (2)
kinked segments with a pedicel bent away from the kink at each, every pedicel ending in ONE spikelet, two pale glumes
(thread bucket 1) round a dark seed (`_dotP[1]`) in a halo of white hairs (`_dotP[0]`, drawn at 0.6 alpha). Everything
is pushed in plant coordinates (`_crX`/`_crY` added) from a stream of its own and drawn once after the stem loop. The
seed is in every spikelet while the plant flowers, a fifth of them in fall, none in winter, where the empty glumes stand.
Gamagrass (and dwarf fakahatchee) drew a thin blade with rays at its foot, so the stem seemed to carry on above the
head; `gama` pushes one to three fingers from the top of each culm (the culm's tangent, fanned 0.7 rad, arching by
`plumeArch`), and `drawGamaHeads` draws the male part (`femaleFrac` up, 0.3) only while the record blooms: a ribbon
(`headSub` cuts the axis), two rows of spikelets, orange anthers (`antherCol`) hanging; then the female beads as capped
strokes with a notch between, green in flower and the seed colour ripe, stouter ripe, purple stigmas (`stigmaCol`) in
flower, and in winter only the lower 60% left. Autumn moor grass's head was one filled oval with a few ticks;
`feather` lays `drawReedHeads` over the last `headLen` of the culm at `headHW` 0.13 and `headOpen` 0.7. Only these
four choices draw differently (1,773 hashed); heights 93-105%; 96 sprites and 224 pictures clean after Indian
ricegrass's `sideScale` went 0.66 to 0.81 (it spreads to 71% of its spread, from 51%). A bake: ricegrass 0.45 to 0.6 ms
in flower and 0.35-0.41 in seed, gamagrass 0.55 to 0.75 in flower, fakahatchee 0.5 to 0.75, moor grass 0.39 to 0.53.
Sources: `grass-sources.json` `heads`, batch 'heads-2'.
**Feather reed, fountain grass and wild rye heads (0.9.192; `plumeStyle:'reed'|'ear'`, `brushStyle:'foxtail'`;
`headPush`, `headAt`, `headTufts`, `drawReedHeads`, `drawEarHeads`, `drawFoxtailHeads`, `REED_PROF`/`EAR_PROF`/
`FOX_PROF`, draw.js).** Feather reed grass, American Beachgrass, Blue Lyme Grass and Giant Wild Rye drew the `spike`
plume, a tapered blade with five rays at its foot (an arrowhead on a shaft), and fountain grass seven florets of fixed
size stacked 2.1 units apart with ticks off them. Each head is now collected per culm (an axis quadratic and a
half-width) and all of a plant's are laid after its leaves, from a random stream of their own, in a few fills and three
`thrPush` buckets. Spikelets and bristles are laid IN THE ROUND (`headTufts`): each leaves the axis at an angle round it,
so a far one goes to bucket 0, drawn before the head's core, and a near one over it, foreshortened; laid in a row on
each edge they drew a herringbone or a feather. `reed` is a spindle fullest a third of the way up with a feathered edge,
looser in flower (`plumeOpen`, default 0.45; 'Eldorado' 0.75), `plumeHW` its half-width as a share of `plumeLen`
(0.075; beach grass 0.085). `ear` is a cylinder rounded at the top, spikelets in pairs alternating up the axis (`plumeHW`
0.12). `foxtail` (both fountain grass species) carries on along its culm's own tangent and bends over at the end
(`brushNod` times how far the culm leans out), a dense core in a translucent haze of bristles that lean toward the tip,
most of them gone by winter; `brushLen` 0.18 of the height, `brushHW` 0.21, and `culmFan` (1.5) fans the flower culms
less than the leaves so the clump in flower is 96% of its spread (84% before; a fan of 2.0 put it at 110%). Turning
the heads upward to narrow it instead made them kink off their culms. Blue lyme's flowering colour is blue-green
(NC State). The fountain grass cultivars' `h` had made up for the fixed-size brush and drew 65-88% of their heights,
so six were solved again and 'Little Bunny' lost its excuse in the height test; the species keep their `h`, so no
cultivar's width moved. Only the 18 choices on these styles draw differently (1,773 hashed); heights 92-103%; 432
sprites and 1,008 real-size pictures clean after new `sideScale` values for every fountain grass and beach grass. A
bake (headless Chrome, software raster): 'Karl Foerster' 0.47 to 0.86 ms in Summer, Fall and Winter, fountain grass
0.85 to 0.94, blue lyme unchanged. The classic renderer keeps the old heads. Eastern gamagrass, silky spikemelic,
deergrass and dwarf fakahatchee keep `spike`. Sources: `grass-sources.json` `heads`.
**Six more switchgrasses (0.9.182)**, the popular ones the catalog lacked, each on the new drawing with no
new code: 'Cheyenne Sky' (the most compact, wine-red from the tips), 'Hot Rod' (maroon from late spring, before any
other), Ruby Ribbons (a trade name, 'RR1' its synonym), 'Totem Pole' (a six-foot steel-blue column that keeps its
colour into fall), 'Warrior' (tall and arching, reddish brown, then creamed honey) and 'Rehbraun' (deer brown).
Sources and reasoning in `grass-sources.json` `switchgrass`, batch 'switchgrass-added' (MBG, NVK, Walters, Chicago,
Digging Dog, Proven Winners, and the 'Hot Rod' and 'Totem Pole' patents for exact sizes and RHS colours); a test holds
each to its reviewed size, zones and bloom and to three sources. Heights 99-103%, widths 67-86% of spread; existing
plants draw call for call as before (1,767 hashed, 6 new).
**Switchgrass as leafy stems under the smoke (0.9.181).** All eleven switchgrass choices drew a column of
straight blades from the crown under the mist cloud's small dense ball, the lollipop the grass audit named. A switchgrass is
a clump of leafy culms: each tiller stands out of the crown, leaning out a little with its place in the clump, with a long
leaf at every node on alternate sides, held up and bowing at the tip, the top one carrying on up the culm. Cloud grasses
gain `leafStyle:'culms'` (`drawLeafyCulms`, draw.js): `tillers` in the round, far half first and darker, `nodes`
leaves each, `leafLen` the foliage's share of the drawn height, `tillerFan`, `leafAng`, `leafReach`, `leafDroop`,
`leafW`; every leaf a tapered ribbon on one path per light, a `folTip` one more, the culms one stroke, over a soft dark
mass. The panicles are the smoke cloud: about ten branches leaving the axis at `branchAng` 0.45-0.62, short wide
spikelets (`spkLen` 0.8, `spkW` 0.85: switchgrass spikelets are plump and awnless), `panBase` from NVK's foliage and
flower heights. `h` now equals `heightIn` on every choice, so a cultivar's width follows its spread. The audit
(`grass-sources.json` `switchgrass`: MBG, NVK, Chicago Botanic Garden's trial, the 'Purple Tears' patent) changed
'Northwind' to 60 in and 28, 'Prairie Sky' to 60 and 32, 'Cloud Nine' to 78; and colours where the sources disagreed
with the record: Heavy Metal metallic blue-grey and Prairie Sky powder blue (MBG, NVK), Dallas Blues grey blue-green,
Northwind's yellowish panicles, Cape Breeze's red ones, no red tips on Shenandoah or Rotstrahlbusch in spring. An
August test held Heavy Metal and Prairie Sky "green first"; it now holds them blue, within the range the catalog's
other blue grasses sit in (blue fescue +25 blue over green, blue oat grass +26, 'The Blues' +13), Prairie Sky bluer.
Shenandoah drew a squat mound 1.34 times wider than tall at its 38 in spread and is narrowed to an upright clump.
Every choice draws at 95-106% of its height and 60-87% of its spread (the catalog's grasses draw at 50-90%). Only the
eleven switchgrass choices draw differently (1,767 hashed); sprites and 616 real-size pictures clean. Bakes: 1.05 to
1.45 ms in flower and seed, 0.51 to 0.68 in spring.
**Splitbeard bluestem's split beard and ruby muhly's smoke (0.9.180).** *Splitbeard bluestem* drew
`fluffyRaceme`, a zigzag of tiny spikelets at each culm's tip, a row of beaded wires along the top of the
clump. Its seed is pairs of silky white racemes on slender peduncles standing out of the spathes, each
pair parting in a V. It takes the bluestem seed with `pairSplit` (the V's angle, in radians, the two
racemes curving away from each other from a shared point) on a peduncle `stalkLen` of the height long,
at each node from `racemeFrom` and at the tip, and three cotton keys, `cottonHairs` (how many hairs),
`cottonLen` (how long) and `cottonW` (how fat the body), with `culmLen` on the culms. All are read
only where set, so little bluestem and broomsedge draw call for call as before. *Ruby muhly* still drew
the mist cloud, dandelion clocks, and takes the smoke cloud: a smaller, more upright, airier pink muhly
in a rose-ruby (`branchW` thins its branches), its Fall bloom a little lighter (`#c25d82`). Its
`topScale` is gone and its `sideScale` re-solved (0.93, 'Undaunted' 1.37), the mist cloud having been
wider. No plant used `fluffyRaceme` after this, so `drawFluffyRaceme` and its branch were removed, and
`drawBluestemCulms` returns its raceme count for the test. Only these four choices draw differently
(1,767 hashed); heights 97-104%; sprites and 224 real-size pictures clean. Bakes in seed: splitbeard 0.4
to 0.76 ms, ruby muhly 0.71 to 0.8.
**Big bluestem's turkey feet and broomsedge's seed (0.9.178).**
*Big bluestem* drew each head as three short fat strokes splayed from the culm tip with a bead on each,
a cartoon glove, on every other culm. With `feet:true` on the `turkeyfoot` form a head is
`drawTurkeyFeet` (draw.js): two to four slender racemes `racemeLen` of the height spreading from a
peduncle like a bird's foot, curving apart and dipping as they ripen, with spikelets close along each
and a fine bent awn off every one; at every culm's tip, and on some (`sideFeet`, 0.6) a second on a
peduncle from an upper node. In flower they are purplish with a few orange anthers, in fall coppery.
The heads come from a stream of their own (`seed^0x7f0f35`) and are drawn after the culms, so a culm
in seed is the culm it was in spring (a test hides the feet and compares). `culmFan` fans the culm tips
from the values the loop already drew (no new random numbers) so the feet separate, and `culmLen`
(0.93, 'Red October' 0.87, 'Dancing Wind' 1) puts the heads back at the plant's height. *Broomsedge*
takes the bluestem seed (`seedStyle:'bluestem'`) with three new keys: `racemePair`, a second raceme
out of each sheath; `spatheLen`/`spatheW`, bigger sheaths, so the clump stays orange; and `cottonA`
(0.55), fainter cotton, so the fluff reads as flecks along the stems and not as white candles.
Splitbeard bluestem kept `fluffyRaceme` until 0.9.180. Only those five choices draw differently (1,767 hashed);
heights within 2%; sprites and 280 real-size pictures clean. Bakes: big bluestem 0.5-0.7 ms to
0.7-0.9, broomsedge 0.36 to 0.9 ms in seed.

**Little bluestem's seed, prairie dropseed, and the smoke cloud for the lovegrasses and hairgrasses
(0.9.176).** *Little bluestem* drew one short tuft at each culm's tip, a row of flags along the top of the
clump. It is `seedStyle:'bluestem'` (`drawBluestemCulms`, draw.js): `culms` fertile culms, each with
`racemes` racemes down its upper part from `racemeFrom` (0.4 of the way up), alternate, each out of a
narrow leaf-coloured spathe on a short stalk, a curving axis `racemeLen` of the height; in flower slim
and bronze with the odd orange anther, in seed a translucent cotton body and silky hairs in three lights,
so the copper shows through. The culms come from a stream of their own (`seed^0x51b3e5`) and go in
partway through the leaves (`culmsAt`), so the nearest leaves cross them and a clump keeps the same
leaves in every season (a test hides the culm pass and compares spring with fall). Broomsedge and
splitbeard bluestem keep `fluffyRaceme` (until 0.9.178 and 0.9.180). *Prairie dropseed* was a tuft of blades under stiff stems topped
with dots, lollipops. Its leaves are `leafStyle:'fountain'` on a cloud grass (`drawFineFountain`): a
mound of hair-fine leaves built in the round, every one arching over and falling, the outer ones nearly
to the ground, far half first and darker, over a soft dark mass; the panicles are the smoke cloud with
tiny spikelets, thin and see-through, tan branches under darker seed in fall. *Purple, sand and
Elliott's lovegrass, tufted hairgrass (with 'Goldtau' and 'Bronzeschleier') and wavy hairgrass* left
the mist cloud's dandelion clocks for `cloudStyle:'smoke'`. Two opt-in smoke settings: `branchAng`
widens the branches off the axis, and a season's `panicle` colour becomes the branches and haze. A smoke
grass with no cloud in a season lays its snow on its leaves (wavy hairgrass's winter). Its sprite box
follows the culms' real height (`L.cloudStyle==='smoke'` in `plantDrawBox`), so `cloudTop` and
`cloudHeight` no longer size it. Every other plant draws call for call as before (1,767 choices hashed);
heights within 4%; 1,344 real-size pictures and 576 sprites clean after new `sideScale` values for
dropseed, 'Tara', sand and Elliott's lovegrass, tufted hairgrass and 'Goldtau'. Bake cost on a software
canvas: little bluestem 0.46 to 1.3 ms in seed, the hairgrasses 0.7 to 1.6, the lovegrasses 0.7 to 1.7,
dropseed 0.6 to 0.8, the range pink muhly sits in. A purple lovegrass whose lowest panicle branches
reach the ground reads to the crown test as a crown: `panW` 0.42 keeps them clear.

**Mexican feather grass and pink muhly were redrawn from photographs (0.9.174).** Feather grass was a
stiff cream whisk fanned from a point; it is `habit:'ponytail'` (`drawFeatherPonytail`, draw.js): threads
rise together in a tight bundle, part near the top and arch over, the outer ones falling to about a sixth
of the height, the clump leaning a little one way (`comb`), green to the middle and blond above
(`plumeFrom`, jittered per thread so the green fades up), with a finer, fainter awn curling past each tip.
Broad faint locks under the threads (`lockW`, one thread in four, since they overlap and a wide stroke is
what costs) make it a mass at the opening zoom. Pink muhly's mist cloud was spokes from one point out to
round beads, dandelion clocks; it is `cloudStyle:'smoke'` (`drawSmokeCloud`): each culm an arching axis
with branches on alternate sides, widest a third up, forking into hairs that each end in a dash-shaped
spikelet, over a soft haze, painted far to near. The whole clump is lit as one dome (`domeLit`) and tinted
a little per seed, so a sweep billows instead of lying flat; no culm stands in a season with no cloud.
Culms are sized from `heightIn`, so a cultivar's height is right without a fixed `cloudHeight`
(`cloudTop`/`cloudHeight` stay only for the sprite box). **Feather grass's look keys are `strands`, `strandLen`,
`strandSpread`, `strandDroop`, `strandW`, not `hairs`**: `drawGrassCrownBase` reads `hairs`/`hairLen` for
every grass and drew a straight coat of 170 hairs under the first cut, a V that looked like the drawing's
fault. In this projection a thread falling toward the viewer lands BELOW its crown on screen; measure a
grass's foot by its crown stroke, not by screen height. Draw cost on a software canvas: feather grass
0.24 to 0.6 ms, muhly 0.9 to 1.2 ms a bake.

**Desert rosettes are built in the round (0.9.94)** (`drawSpikyRosette`, `ROSETTE_LEAF`,
`drawRosetteScape`, `drawOcotillo`, draw.js). Yuccas, hesperaloe, agaves and sotol were a FAN
of blades left and right of one point: an agave a flat star, a sotol a starburst on the ground.
Each leaf now has an azimuth (golden angle) and an elevation, is built in 3D, projected with
`ROS_TILT`, painted back to front and shaded by the face the viewer sees. The `agave` and `sotol`
forms always use it; `rosette` uses it only when the look names a `leafShape`, so the daylily is
untouched. A leaf's width runs round the crown, so a leaf seen from its side is a sliver and
`thick` keeps it from vanishing. **Nothing goes through the ground**: a leaf that would lies
along it, and the ones lying toward the viewer come down the screen below the foot, which is why
`spikyRosetteBelow` is a term of `plantDrawBelow`; without it the sprite clipped those leaves.
`batch` paints thin leaves (sotol, beargrass, soapweed, beaked yucca) in six depth bands, one fill
per band and tone, with four samples a side. The `margin` look reads the season's `edge` as a
variegated margin, otherwise `edge` is the spine and teeth. Ocotillo is a vase of wavering canes
on reused scratch buffers, bare in winter, half-leafed in fall, and draws about 8 ft (`h` 96).
All of them but false aloe carry `noCutback` (0.9.95, §9), so none drops to 12% each spring.
'Color Guard', 'Bright Edge' and 'Golden Sword' moved from soapweed to the new Adam's needle,
the species they are, through `PLANT_REF_ALIASES`. Sources: `docs/plant-data/desert-sources.json`;
decisions and costs: `docs/plant-data/desert-implementation.md`; `dev/desert-review.html` shows
every choice in four seasons and at true scale (`?nocards&zoom=3`, `?check`, `?bench`).

**The daisy family (0.9.96)** — sneezeweed, daisies, coneflowers, Susans, sunflowers — all
share the `cone` form, so they drift toward one picture: a gold daisy with a dark button on a
bare stalk. **The button colour is the cheapest thing that tells them apart, and it must follow
the plant**: Maximilian, sawtooth, ashy and woodland sunflower and wild sneezeweed have YELLOW
disks; stiff, willowleaf, swamp and beach sunflower and the Susans have dark ones. A Susan's
cone is about a quarter of the head (`discW/rayLen` under ~0.45; a test holds it), and the tall
sunflowers are leafy to the flowers. Opt-in knobs from the audit: `stemLeafDroop` (0..1, leaves
hang from the node) and `stemLeafTop` (how high the nodes run) on the classic stem-leaf pass,
`crowns:0` meaning none (`stemFor` floors any count at three), and matflower `eyeR`. Record:
`docs/plant-data/daisy-audit.md`; `dev/daisy-review.html` shows every choice with its head
close-up and true scale, and takes `?ov=key:field=value` to try a change unedited.

**Four border perennials that drew as other plants (0.9.97)**, each now on a grammar of its own,
all opt-in (old data through old and new draw.js: identical streams over 20,832 draws). **Bee
balm** (`globeStyle:'monarda'`, and `whorlStyle:'monarda'` on `bractstack` for the tiered
horsemint and lemon mint; `drawMonardaHead`) is a whorl of two-lipped tubes built in the round
on a ruff of bracts in the season's `bract` colour, a green knot on a stem not yet in flower, a
bristly seed ball after; drawn as a ball with spokes it was an allium. **St. Johnswort**
(`flowerStyle:'hypericum'`, `seedStyle:'capsule'` on `cone`) is pinwheel petals round a stamen
boss, then an upright pointed capsule; a cone dome made it a coneflower. **Red-hot poker**
(`spikeStyle:'torch'`, `drawTorchLily`) is buds pointing up in `eye` over flowers hanging in
`bloom`, the open part reaching `budFrac` of the torch at peak; every tube is held to an outline
that narrows over the buds, or the turn through horizontal juts out as a bow tie. `poker` stays
as it was for the euphorbias. **Calamint** is the `leafystems` dome with a `haze`. Leafy stems
gained `stemBase` (a clump rising across a broad base), `stemLeafSpan`, `stemLeafRise`,
`decussate` (each opposite pair turned a quarter from the last, or a leafy stem reads as a
ladder) and `winterBare`; the basal fan gained `leafArch`, arching both sides outward, since
`leafBow` curves every blade the same way. Eight sourced Kniphofia cultivars. Record:
`docs/plant-data/border-audit.md`; `dev/border-review.html`.

**Stonecrops, blazing stars, betony and the onions (0.9.101)**, the same treatment: 24 records on
grammars of their own, all opt-in (old data through old and new draw.js: identical streams over
10,480 draws; every unchanged plant identical over 10,272). **Stonecrop** (`habit:'stonecrop'` on
`umbel`, `drawStonecrop`) is stout stems placed in the round, leafy to the top with fleshy obovate
leaves (`LEAF_SHAPES.obovate`), under broad flat broccoli plates that crowd into a dome; a season's
`edge` draws a leaf margin ('Matrona' purple, 'Autumn Charm' cream). Drawn as bare stalks with dot
sprays it was a yarrow. Leaves are placed by `hash01`, not the random stream, so the leaves behind
a stem and those in front can be two passes. Winter keeps a few shrivelled leaves
(`winterLeaves`), or the stems under their snow-capped plates read as toadstools. **Blazing star**
(`spikeStyle:'blazingstar'`, `drawBlazingStar`) is heads spiralling round the axis, each a cup
with a fan of thread-like styles, opening from the TOP down, a stem not yet in flower buds to its
tip, tan pappus puffs in seed; `stemLeafStyle:'spiral'` clothes the stems in narrow upward leaves
to the spike. Beads with a whisker each were a grape hyacinth. `liatris` stays for mountain
fleece. **Betony** (`spikeStyle:'betony'`, `drawBetonySpike`) is whorls of two-lipped flowers
built in the round, the lowest whorl set apart, over basal `leafStyle:'rosette'` (stalked leaves
laid out on the ground), stems only in flower and seed. **Alliums** (`headShape:'ball'|'egg'|
'dome'|'starburst'`, `drawAlliumHead`) put florets on a Fibonacci sphere tilted toward the viewer,
each lit by its own normal: a dense ball with a starry skin (it was a flat spoke wheel, a
firework), an egg of small bells for the drumstick and 'Red Mohican' (`floretShape:'dot'`), a
3D starburst for Star of Persia only; a stem not yet open carries a bud in its papery spathe
(`drawAlliumBud`), and in seed a head is pedicels tipped with capsules. Nodding and prairie onion
stand stems only in flower and seed and are `dormantWhenBare`, or winter snow hung over an empty
tile. Bakes cost 0.14-0.44 ms, inside the catalog's range. Record:
`docs/plant-data/staples-audit.md`; `dev/staples-review.html`. In 0.9.102 the stonecrops took
sourced `heightIn` with `h` set equal to it (a test holds the pair), and dense blazing star
gained 'Kobold'.

**The meadow audit and Sun Perennial heights (0.9.113)**: seven plants redrawn on grammars of
their own, all opt-in (old data through old and new draw.js: identical call streams over
11,616 draws; every unchanged plant identical over 11,464). **Rattlesnake master**
(`globeStyle:'cyme'`, `drawEryngiumCyme`) is a few stems forking into a dome of small bristly
balls built in the round, kept brown into winter; it was one egg per stalk. **Sea holly**
(`globeStyle:'collar'`, `drawEryngiumCollar`) is an upright cone in a flat ruff of spined
bracts on branched stems, the ruff drying with it; it was a ball in a star of spines with no
collar in seed. **Asters** (all seven) are the leafy-stem habit with `headStyle:'aster'`
(daisies on short shoots up the stem top, pappus tufts in seed); the scattered mound they were
on has no stems, so before the fall bloom they were a translucent blob of leaves. **Mountain
mints** are leafy-stem domes with `frost` (the top of every stem in the season's `bract`
colour) and `headStyle:'knot'`, smaller and darker in seed; Virginia, slender and hoary
mountain mint joined under a Mountain Mint card. **Yarrow** is `umbelStyle:'plate'` (a flat
compound corymb) over `leafStyle:'feather'` (`drawFeatherTuft`/`featherLeafPush`: finely cut
leaves as strokes in three depth tones; `stemLeafStyle:'feather'` up the stem). **Prairie
smoke** is `flowerStyle:'avens'` on its own drumstick branch (`drawAvensStem`): a feather
rosette all year, burgundy in fall and winter, stems only in flower (three nodding urns) and
early-summer seed (wispy plumes). **Prairie clovers** are `spikeStyle:'dalea'`
(`drawDaleaHead`): a thimble with a ring of florets climbing it, silver buds above and spent
calyces below, on wiry stems of feather leaves. The retired `seaHolly`/`rattlesnake` globe
branches and the three aster habits are gone. **Every Sun Perennial's height was audited**:
`h` is the drawn height in inches, and the earlier backfills had set `heightIn` without it
(pale coneflower drawn at 55 in for 36), so every choice was measured in the real renderer,
given a sourced `heightIn` where it lacked one (MBG first, then RHS, Prairie Moon, New Moon,
nurseries), and had `h` rescaled to draw at it; a test holds every one within 25% or 4 in.
Excluded: the desert rosettes (flower stalk drawn) and the stonecrops. **A mat that draws its
width at a fixed size keeps `h:8`** (aubrieta, moss phlox) or clips its sprite. Record and
the full table: `docs/plant-data/meadow-audit.md`; `dev/meadow-review.html`.

**Burnets, Joe Pye weeds and salvias (0.9.160)**: three plants that drew as other plants,
each on a grammar of its own, all opt-in (every other plant draws as before; the shared
loop's new `stemW` and `whorlLeaves` keys are read only where set). **Burnets**
(`habit:'burnet'` on `drumstick`; `drawBurnetLeaves`, `drawBurnetStems`) were a few bare
stalks with one bead each over lance blades. Now: a low rosette of pinnate leaves round the
crown (`leafPairs`, `leafletLen`, `leafletW`, `leafTeeth`; one fill a leaf), and wiry stems
fanning out (`fan`) that fork (`branches` from `branchAt`, `branchAngle`, `branchReach`, a
second fork at the rate `fork`), so a great burnet carries 25-40 heads, with a small
three-leaflet leaf where a branch leaves. A head is a ribbon along a spine, by `headShape`
('egg' a button, 'cylinder' a bottlebrush) and `nod`: 0 upright, about 0.55 held level and
turning down, from 0.75 arching over and hanging below its stalk ('Lilac Squirrel'). Stamens
(`stamens`, in the season's `eye`) are a fuzz of short threads both sides; a head opens from
`openFrom` 'top' or 'bottom', the unopened part in `budCol` (fol and bloom mixed by default);
past the bloom heads stand in seed colour into winter. Everything of one colour is one path.
Head sizes scale with the plant (`hk`). **Joe Pye** (`umbelStyle:'joepye'`, `drawJoePyeHead`,
`jpDome`) was a dozen dots on a thin stem. Now a dome (`head` radius, `dome` height, `domeFlat`)
of `clusters` puffs of three florets in three lights over a dark underside, with the styles as
fuzz, `sideHeads` smaller domes on side branches, a tight dome of buds on a stem not yet open,
fluffy tan in seed; snow caps the dome. Its leaves are whorls in the round (`whorlLeaves` 3-7,
`whorlDroop`) batched into two flat fills a node: the old three-leaf whorl stands one leaf
straight up and stacked into a fir tree. `stemW` thickens a stem of the shared loop. A Joe Pye
has no basal leaves and no stem leaves in winter. **Salvias** (`spikeStyle:'salvia'`,
`drawSalviaSpike`, `salviaSpikeAt`) were stacks of round florets. Now whorls of `whorlN`
flowers round the axis, crowded toward the tip (`whorlGap`), each a calyx in the season's
`bract` colour, an optional corolla `tube`, a broad rounded lower lip (`lowerLip`: 0.45 a
meadow sage, 1.3 a pitcher or autumn sage) and a falcate hood (`hood`, `hoodLen`) lighter than
the lip. They open from the bottom, buds above; after the bloom the calyces stand alone, which
is the colour of a spent meadow sage. `spikeBranches` adds side spikes (a meadow sage's
candelabra; 'Caradonna' has none). drawPlant's closing highlight strokes skip all three.
**Added**: S. obtusa and S. tenuifolia (with 'Alba', 'Pink Elephant', 'Burr Blanc'), and on the
great burnet 'Arnhem', 'Chocolate Tip', 'Morning Select', 'Pink Tanna' and 'Blackthorn' (the
last two hybrids with no wild range), menziesii 'Wake Up'; the four straight Joe Pyes
(E. maculatum with 'Riesenschirm', E. purpureum with 'Little Red', E. fistulosum with
'Atropurpurea', E. dubium with 'Little Joe') and 'Phantom'. 'Gateway' and 'Baby Joe' keep their
keys. Every Joe Pye is browse-resistant (MBG lists deer on every page), and spotted, sweet and
coastal plain earn the Rain garden role from the lists already in `rain-sources.json`.
Every choice draws within 8% of its sourced height. Bakes (headless Chrome, software raster):
burnets 0.1-0.4 ms, Joe Pye 0.4-0.9, salvias 0.1-0.8, against 0.1-0.6 for comparable forbs and
0.06-0.2 before. Sources and estimates: `docs/plant-data/burnet-joepye-salvia-sources.json`;
`dev/burnet-joepye-salvia-review.html` shows every choice in four seasons, its heads close up
and at true scale, with `?check` and `?bench`.

**Foxgloves, native zinnias and more sages (0.9.161)**, all opt-in. **Foxgloves**
(`spikeStyle:'foxglove'`, `drawFoxgloveSpike`) were a column of round bells both sides of the
stem. Now a spire of `bells` flared tubes (`bellLen`, `bellW`, `lip`) on short stalks, hanging
from one side (`secund` 1) or set all round (0, rusty foxglove), held by `face` 'down', 'out' or
'up' ('Candy Mountain'); where a bell faces you its mouth shows a pale `throat` spotted in the
season's `eye`. They open from the bottom and the top 14% is always buds, with a last bud on the
tip; after the bloom pointed capsules stand up the spike. A rosette of stalked leaves
(`leafStyle:'rosette'`) and alternate stem leaves. A foxglove keeps no winter foliage on purpose:
a green Winter `fol` makes `holdsWinterLeaves` skip the spring cutback, and its spires would
stand full height from March. **The native zinnias** (prairie, desert) were a bouquet of bare
stalks under daisies. They are now the moss phlox cushion (`habit:'mossphlox'`, `cushion`,
needle leaves) with few-rayed flowers on its face, `eyeR` sizing the disc and `paperyRays`
keeping the rays on, dry, round a darkened disc in seed where other mats set capsules; a
cushion's winter snow now lies on its flowers, not where an upright stem would end. Both declare
`sideScale:0.83`, the least that clears every real picture plus 0.03. The garden zinnias
(Z. elegans, Zahara, Profusion) are annuals and are left out by decision. **Sages**: `hoodCol`
colours a salvia's hood apart from its lip ('Teresa'). Added meadow sage 'East Friesland',
'Marcus', 'Lubecca', 'Schwellenburg', 'Sensation Rose' and the × sylvestris 'Snow Hill' and
'Rose Queen'; mealycup 'Victoria Blue'; autumn sage 'Furman's Red', 'Wild Thing', 'Teresa',
'Burgundy Seduction'; pitcher sage 'Nekan'; garden sage (S. officinalis, a woody subshrub:
`noCutback`, flower stems only in flower and seed) with 'Berggarten', 'Purpurascens',
'Tricolor', 'Icterina'; whorled clary (S. verticillata) with 'Purple Rain' and 'Alba'.
Foxgloves added: D. purpurea 'Pam's Choice', 'Sutton's Apricot', 'Candy Mountain'; rusty
'Gelber Herold'; yellow (D. grandiflora), strawberry (D. × mertonensis, a hybrid with no wild
range) and sunset foxglove (D. obscura). Every choice draws within 12% of its sourced height,
most within 6%. Bakes: foxgloves 0.3-0.5 ms in flower (0.3 before), zinnias 0.16-0.2 (0.14-0.3),
sages unchanged, whorled clary 0.86. Sources: `docs/plant-data/foxglove-zinnia-sage-sources.json`
(also what was left out and why); `dev/foxglove-zinnia-sage-review.html`.

**Penstemons, the coneflower's cone, Culver's root and the spurges (0.9.162)**, all opt-in.
**Beardtongues** (`spikeStyle:'beardtongue'`, `drawBeardtongue`) were a column of round blobs.
Now a thyrse: at each of `nodes` a pair of cymes on peduncles (each pair turned a quarter from the
last, the lowest reaching furthest, `cymeReach`), `perCyme` two-lipped tubes on each, held
`face` 'out', 'down' or 'up'; `secund` 1 puts every cyme on one side (firecracker, pineleaf,
Rocky Mountain, beardlip). A tube swells from a narrow base to an open throat (`tubeShape`
'inflated', `PT_PROF_I`) or stays slim to a flared mouth ('narrow', the hummingbird ones);
the throat is pale with guide lines in the season's `eye`. They open from the bottom node up,
the top in bud, and leave upright capsules into winter. The tubes are painted by the foxglove's
pass, lifted out as **`paintTubeFlowers`** (`mouth` sizes the throat; the foxglove draws call
for call as before). Every penstemon is on the Penstemon card and has a basal `rosette` with
opposite stem leaves, but pineleaf and foothill, which keep their narrow leaves.
**The Echinacea cone** (`coneStyle:'spiny'`, `drawEchinaceaCone`) was a smooth glossy egg,
taller than wide, black in winter. Now a dome, broader than tall, covered in chaff spines (dark
at the base, orange at the tip, `spineTip`), with a gold ring of open florets part way up it
(`pollen`, `EC_POLLEN`); in seed the dome goes dark and the spines stand out bristly, and a stem
not yet in flower carries a small green bud of the same shape. `coneStyle:'pompom'` is a double:
rings of short petals where the cone is, no pollen. `rayInner` (a colour) lays an inner part
of each ray in another colour ('Green Envy'). Other daisies keep `drawConeDome`.
**Culver's root** (`spikeStyle:'culvers'`, `drawCulversHead`) was strings of beads on bent
wires. Now a candelabra: a central spike and `arms` side spikes rising round it
(`armReach`), each a ribbon tapering to a point (`CV_PROF`, `spikeW`, `spikeLen`), open from
the base up with the top in bud, fuzzy with stamens (`stamen`, a colour); brown spikes in
winter. Its leaves are whorls in the round (`whorlLeaves`, the Joe Pye ones). The old
candelabra* keys are gone.
**Spurges** (`spikeStyle:'euphorbia'`, `drawEuphorbiaHead`): Mediterranean spurge was a yellow
cylinder of beads and cushion spurge a brown blob all summer. A head is now bract cups, each
with an `eye` (the cyathium and its glands), in one of three shapes (`euphHead`): 'column', a
barrel of cups up the top of the stem (`headSpan`, `headW`, `rings`, `perRing`); 'umbel', rays
each ending in a few cups (`rays`); 'cloud', flowering spurge's forked spray of tiny white
flowers. `cupR` sizes a cup. Mediterranean spurge's bottlebrush is `whorlLeaves:7` pointing up
(`whorlDroop` -0.3). Cushion and sweet spurge carry `seedCarry:false`, so after the bloom they
are a green mound, not borrowed brown heads. Cushion spurge and Mrs. Robb's bonnet moved from
the umbel form to spike (Mrs. Robb's reviewed form is recorded in shade-sources.json).
drawPlant's closing highlight strokes skip all four styles.
**Added**: beardlip (P. barbatus, 'Elfin Pink', 'Jingle Bells') and prairie beardtongue (P. cobaea);
foxglove beardtongue 'Pocahontas', 'Onyx and Pearls', 'Blackbeard'; pineleaf 'Mersea Yellow';
foothill 'Electric Blue'; Tennessee coneflower (E. tennesseensis, rays turned up, 'Rocky Top');
coneflowers 'Ruby Star', 'Kim's Knee High', 'Fragrant Angel', Sombrero Salsa Red, 'Green Envy',
'Harvest Moon', and the doubles 'Hot Papaya', 'Milk Shake', 'Butterfly Kisses' ('Pink Double
Delight' became a pompom too); Culver's root 'Album', 'Apollo', 'Spring Dew', 'Temptation' and
Siberian Culver's root (V. sibiricum); Mediterranean 'Tasmanian Tiger', cushion 'Bonfire', Martin's
spurge (E. x martini, a natural hybrid from France, 'Ascot Rainbow', 'Blackbird'), sweet spurge
(E. dulcis, 'Chameleon'), flowering spurge (E. corollata, 'Carolina Snow'), wood spurge
(E. amygdaloides, 'Ruby Glow', on a Wood Spurge card with Mrs. Robb's bonnet). **'Milk and Cookies'
is a boneset** (Eupatorium perfoliatum, MBG), so boneset came in with it, drawn with the Joe Pye
domes made flat and white over perfoliate opposite leaves. Every choice draws within 8% of its
sourced height, most within 3%. Bakes (headless Chrome, software raster): penstemons 0.1-0.7 ms
(0.3-0.5 before), coneflowers 0.1-0.4 (0.06-0.3), Culver's root 0.06-0.5 (0.3-0.5), spurges
0.2-0.7 (Mediterranean 0.31 to 0.73: it is 7 bottlebrush stems now), boneset 0.6-0.8. Sources and
what was left out: `docs/plant-data/penstemon-coneflower-culvers-spurge-sources.json`;
`dev/penstemon-coneflower-review.html` shows every choice in four seasons, its heads close up and
at true scale, with `?check` and `?bench`.

**Hydrangea heads, lupines, pinks, blanket flowers and Baptisia (0.9.163)**, all opt-in but
the hydrangea heads, which every hydrangea draws. **Hydrangea heads** (`hydrangeaHead`,
`hydFloretPath`, `HYD_Q`, `HYD_TONE`) were a loose cluster of round lit beads with gaps between
them, which read as grapes. A floret is now a QUATREFOIL, four broad round sepals notched between
(one subpath of 8 quadratic curves, no allocation), turned in its own plane and foreshortened by
how far it faces away. A mophead is a dome: a dark underwash (the shadow between the florets) and
`florets` (30) set on a golden spiral over the half that faces you, lit by their normals in four
tones, the rim narrow and dark. A panicle is an egg drawn out to a blunt point (`panicleLen`,
`panicleW`, `panicleTaper`), widest a fifth of the way up, a dark cone body under 40 florets
smaller toward the tip; `nod` leans it out from the middle of the shrub (oakleaf: long, narrow,
nodding), and the season's `eye`, where a panicle has one, colours its TIP: a panicle ages from
the base, so 'Pinky Winky', 'Quick Fire' and 'Vanilla Strawberry' are rose below and pale above
in fall. A lacecap is a cap of fertile beads (the `eye`, or the bloom darkened) ringed by sterile
florets, the far half behind the cap and the near half over it. Each head is drawn whole, back to
front, on its own stream (`(seed^0x4ead5)+t*7919`), so a near head overlaps the one behind it and
a head keeps its florets whether or not it is open. Dried heads carry the winter snow. The classic
(non-habit) hydrangea path is untouched.
**Lupines** (`spikeStyle:'lupine'`, `drawLupineSpike`): a column of pea flowers round the stem,
widest at the foot and tapering to a bud-tipped point, opening from the bottom; each flower a banner
standing behind its wings and keel, the banner in the season's `eye` on a bicolour ('The Governor'
blue with white, 'Manhattan Lights' purple with yellow). After the bloom, hairy pods out along the
lower spike; `bloomStemsOnly:'seed'` and `dormantWhenBare` leave only the palmate leaves
(`leafStyle:'parasol'` cut into 9-11 spokes) in fall and nothing in winter. `spikeSpan`, `spikeW`,
`florets`, `floretL`, `whorl`. Added: wild lupine (L. perennis, the Karner blue's host), bigleaf
lupine (L. polyphyllus, its escape in the Northeast and Europe in the blurb), Russell lupine
(Lupinus x hybridus) with 'The Governor', 'Manhattan Lights', 'Masterpiece', 'Gladiator', 'Tequila
Flame', 'Camelot Blue' and the dwarf Gallery series.
**Pinks** (`flowerStyle:'pink'` on a drumstick; `drawPinkStems`, `drawPinkFlower`,
`pinkPetalsPath`, `drawPinkTuft`): five petals, each widening from a claw to a toothed edge
(`teeth`, `tooth`; the fringed pink is cut more than halfway, `petalHalf` leaving gaps), on a calyx
tube, with an `eye` ring, a `laceCol` edge (the laced pinks) or a `double` ruff, on wiry stems that
splay out from the base (`lean`) with narrow leaf pairs. Under them the moss phlox's cushion
(`cushion`) for the mat pinks, or a grassy tuft (`tuftW`). `cluster` puts several on a stem:
'head', a knob of brown bracts with a few flowers open (Carthusian pink, which was a drumstick of
magenta beads), or 'cyme', sweet William's flat clusters, drawn a fill or two per flower: batched
into one path for the whole cluster it measured twice as slow. The cheddar, cottage and border
pinks carry `noCutback`: evergreen blue-grey cushions the winter-colour test cannot read. Added:
cheddar pink with 'Feuerhexe', 'Bath's Pink', 'Mountain Mist', 'Tiny Rubies'; maiden pink with
'Albus', 'Zing Rose', 'Zing Salmon', 'Arctic Fire', 'Brilliant', 'Leuchtfunk'; cottage pink with
'Itsaul White', 'Rosish One'; Border Pink (Dianthus hybrids) with 'Neon Star', 'Devon Xera', 'Frosty
Fire', 'Wicked Witch', 'Rubin', 'Kahori', 'Oakington', 'Dottie', and the old pinks 'Dad's
Favourite', 'Laced Romeo', 'Inchmery', 'Musgrave's Pink', 'Pheasant's Eye', 'Pomegranate Kiss';
sweet William with 'Sooty', 'Heart Attack' and Sweet Black Cherry; fringed pink with 'Crimsonia'.
All on one Pink card (`group:'dianthus'`). Maiden pink 'Albus' (zones 2-9) is a zone-2 Mediterranean
plant, so the test guarding the empty-style fallback now uses North American natives there.
**Blanket flowers** (`flowerStyle:'gaillardia'` on the cone form; `drawGaillardiaHead`,
`gaillardiaRayPath`): each ray a wedge, narrow at the disc and broad at its end, cut into three
teeth, red at the base (`rayInner`, `innerFrac` how far out) and the bloom colour at the tip, round
the maroon dome; `rayForm:'tube'` is 'Fanfare' and the Commotion series, a tube flaring to a
three-lobed trumpet. Added: Hybrid Blanket Flower (G. x grandiflora) with 'Kobold', 'Goldkobold',
'Sun Devil', 'Arizona Apricot', 'Oranges and Lemons', 'Fanfare', 'Frenzy', 'Tizzy', the Mesa
series, 'Burgunder', 'Amber Wheels', 'Tokajer'; 'Arizona Red Shades' and 'Bijou' on G. aristata;
lanceleaf blanket flower (G. aestivalis), a southeastern native. 'Arizona Sun' is now drawn red at
the base and gold at the tips, as it is sold.
**Baptisia**: the raceme takes the season's `eye` as a keel on each flower ('Twilite', 'Chocolate
Chip', 'Starlite') and `ageCol`/`ageFrac` as the colour of the older, lower flowers ('Lunar Eclipse'
cream above and violet below, 'Plum Rosy' mauve above and white below); a plain Baptisia draws as
before. Added: white (B. alba var. macrophylla), yellow (B. sphaerocarpa) and dwarf blue (var.
minor) wild indigo, and 'Screamin' Yellow', 'Lemon Meringue', 'Blueberry Sundae', 'Dutch
Chocolate', 'Chocolate Chip', 'Ivory Towers', 'Lunar Eclipse', 'Twilite', 'Starlite', 'Plum Rosy'.
The lupine, dianthus and gaillardia groups join `BROWSE_RESIST_GROUPS`. Every new choice draws
within 6% of its sourced height (most within 2%); 'Pink Lemonade' and cream wild indigo were brought
in too. 5,616 sprites and 1,872 previews touch no edge, nor do the real pictures (`sideScale`
solved per choice for the pinks and the dwarf blanket flowers). Bakes (headless Chrome, software
raster): mophead 0.68 ms (0.71 before), panicle 0.95 (0.69), oakleaf 0.91 (0.84), lupines 0.3-0.7,
pinks 0.3-0.5, sweet William 0.84, blanket flowers 0.26-0.44, Baptisia unchanged. Sources:
`docs/plant-data/lupine-pink-gaillardia-sources.json` (MBG, Walters, the Wildflower Center,
Prairie Moon, RHS); `dev/lupine-pink-hydrangea-review.html` shows every choice in four seasons, its
heads close up and at true scale, with `?check` and `?bench`.

**Peonies, perennial cornflower, the spiderworts and queen of the prairie (0.9.204)**, four plants
that drew as other plants, redrawn from photographs through the year (Wikimedia Commons) and MBG
Plant Finder's descriptions. All opt-in: every other plant draws call for call as before (58,560
drawings compared), and no size, zone or bloom month changed. *Peony* (`flowerStyle:'peony'` on the
leafy-stem mound; `drawPeonyHeads`, `drawPeonyBloom`, `drawPeonyBud`, `drawPeonyPods`): each double
is a ball of crumpled petals over a ring of broad guard petals flaring out and down, its petal edges a
dark gap and a lit edge scattered on a spiral, its heart in the season's `eye` ('Duchesse de Nemours'
butter-yellow). It was two rings of flat petals round a bead, face up, a pink saucer on the leaves.
The share of stems the bloom has reached are open (which first is a hash of the stem, so a rising
bloom adds flowers and never moves one), the rest carry round green buds showing their colour at the
top, one flower in three has a side bud, and after the bloom about half the stems hold a star of
beaked pods. Red-brown stems (`stem`), rusty-bronze fall leaves (MBG: "may turn rusty orange").
*Perennial cornflower* left the pincushion form for `cone` with `flowerStyle:'cornflower'`
(`drawCornflowerHead`): `rays` long thin tubes, each flaring into a narrow funnel split into four
fingers, round a raised red-purple tuft (`eye`), in an egg of bracts fringed black (`fringe`); a bud is
the cup alone, a seed head a straw cup with a pale brush. Leafy stems of alternate lance leaves, and
`bloomStemsOnly:'seed'`, so before flowering and in winter it is a grey-green rosette. *Spiderwort*
(both; `flowerStyle:'spiderwort'`, `drawSpiderwortHead`; `stemLeafStyle:'arch'` in the cone form's
stem-leaf pass): long channelled blue-green leaves clasp the stem and arch over, placed by a hash so
the random stream after a stem does not move, and each stem ends in an umbel of nodding buds held in
two long bracts with one to `open` three-petalled flowers out, a violet puff and six yellow anthers
in each; capsules in fall, `dormantWhenBare` in winter. It was a three-rayed daisy with a yellow disc on
a bare stalk. *Queen of the prairie* (`umbelStyle:'filipendula'`, `drawFilipendulaHead`): a mound of
big seven-lobed parasol leaves, palmate leaves up the stems, and on each stem a branched panicle whose
twigs end in knots of tiny flowers in three lights over a froth of stamens, deep rose buds (`eye`) at
the top and tips opening to pale pink as the bloom rises, rosy-tan seed in fall and brown in winter,
the snow on top of the plume. It was a small dome of dots over a grassy tuft; its parasol leaves make
`basalFoliageOnly` true, so it no longer draws the closing highlight strokes. Bake costs (headless
Chrome, before -> after): peony 0.21-0.30 -> 0.30-0.39 ms in flower, cornflower 0.19-0.20 -> 0.35-0.39,
Ohio spiderwort 0.19 -> 0.26, queen of the prairie 0.19 -> 0.87 in flower (Joe Pye is 0.75) and 0.70
in seed. `dev/peony-cornflower-review.html` shows each in four seasons, its heads close up and at true
scale, with `?check` and `?bench`. (Meadowsweet followed in 0.9.206.)

**Meadowsweet, anise hyssop, scabiosa, river thistle, the speedwells, prairie verbena, the
Ratibidas and English lavender (0.9.206)**, the same treatment, from Commons photographs and MBG.
All opt-in (every other plant call for call as before, 58,676 drawings), no size, zone or bloom month
changed. *Meadowsweet* takes queen of the prairie's `umbelStyle:'filipendula'` in cream with
yellowish cream buds (`budCol`) on red branches, over a spring mound of pinnate leaves
(`leafStyle:'pinnate'`); its Summer `seed` went, or a stem showed seed before it flowered. *Anise
hyssop* (`spikeStyle:'agastache'`, `drawAgastacheSpike`): leafy square stems with toothed leaves in
pairs, each topped by a blunt cylinder of whorls (dusky calyces, short lavender tubes, a haze of
stamens) opening from the bottom, a whorl or two apart below it and `sideSpikes` on side shoots;
dark seed spikes into winter. It was a column of lilac beads. *Scabiosa* (`pincushionStyle:
'scabious'`, `drawScabiousHead`): a flat dome of frilled outer florets round a paler pinned centre,
a green bud in its collar, a round bristly drumstick in seed, thread-fine leaf pairs on the wiry
stems. *River thistle* (`pincushionStyle:'brush'`, `drawThistleCluster`): a cluster of `headsPer`
shaving brushes on egg-shaped bract cups at the top of each long stem, white thistledown in fall,
brown cups in winter. It was one mauve ball a stalk. *Speedwell* (both; `spikeStyle:'veronica'`,
`drawVeronicaSpike`): a narrow taper filled as one shape with a dot of each small flower on it,
opening from the bottom so the leaning tip stays a paler point of buds, a brown capsule spike after;
long-leaved speedwell branches (`sideSpikes`). Drawn floret by floret it cost 1.9 ms a bake on
long-leaved speedwell's 27 spikes; the taper took it to 0.71. *Prairie verbena* (`umbelStyle:
'verbena'`, `drawVerbenaHead`): a low lacy mat (`leafStyle:'feather'`) with stems turning up into
rounded clusters of small notched flowers, buds at the centre, a calyx spike after;
`bloomStemsOnly:'seed'` and a dull winter mat. *Mexican hat and gray-headed coneflower*
(`flowerStyle:'ratibida'`, `drawRatibidaHead`): a column of a disc (`coneH`, `coneW`), grey-green and
dotted, brown below a ring of yellow florets that climbs it as the bloom rises, over hanging rays
(`rayInner` the red base on Mexican hat, `rayShape` narrow on gray-headed); the brown column stands
into winter. *English lavender* moved from the spike form to the shrub form's threadleaf dome
(`winterMass`, evergreen grey) with `headStyle:'lavender'` (`drawLavenderSpikes`): a halo of long
bare stems radiating past the dome, each ending in a short spike of whorls spaced apart below
(`pedLen`, `spikeLen`, `whorls`), grey-brown in fall. It was a grey column with blobs on top. Bake
costs in flower (headless Chrome, before -> after, ms): meadowsweet 0.16 -> 0.64, anise hyssop
0.09 -> 0.44, scabiosa 0.10 -> 0.19, river thistle 0.11-0.14 -> 0.20, spike speedwell 0.14 -> 0.31,
long-leaved 0.24 -> 0.71, prairie verbena 0.09 -> 0.36, Mexican hat 0.11 -> 0.36, gray-headed
0.34 -> 0.29, lavender 0.31 -> 0.26. Lavender and prairie verbena carry a solved `sideScale` (0.87,
0.91). The review page covers them all.

**Flowering that climbs its stems, and nine more plants redrawn (0.9.207)**: gaura, the globe
mallows, Wright's buckwheat, beach sunflower, Oriental poppy, the columbines, the ten milkweeds and
great coneflower, from Commons photographs and MBG. Every other plant draws call for call as before
(59,456 drawings), and no size, zone or bloom month changed. *The climb* (`look.bloomClimb`;
`bloomClimbAt`, `bloomClimbBucket`, `bloomClimbValue`, `bloomClimbNow`, `bloomClimbMid`,
`BLOOM_CLIMB_STEPS` 6, world.js): a raceme opens from the bottom up all through its season, and
`bloomLevel` (rises, holds, falls) cannot say where along it the flowers are. The climb is the share of
the current bloom window gone: 0 as it opens, 1 at its end and on until the spring cutback, 0 again
after it (the wands are not there yet). It is part of the bloom part of the sprite key, twelve times
the step on top of the bloom and after-bloom buckets (`plantBloomKey`, `plantKeyNow`'s `rec.climb`,
`bloomClimbForFrame`, kept while the clock stands still like bloom; `makePlantSprite` decodes `aB` as
`(bK>>2)%3` and the step as `bK/12`, and hands it to drawPlant as `detail.climb`; the look-ahead and a
shared look carry it too). The procedural path is quantised to the same steps. A picture with no clock
shows the middle of the season's share of the window. Only records that opt in key on it; a gaura's
sprite re-bakes six times across its three-month bloom. *Gaura* (`wandStyle:'gaura'`,
`drawGauraWands`): a vase of reddish stems, leafy below, branching into slender wands; on each a short
band of open flowers (four spoon petals fanned up over arching stamens, white ageing pink) at the
climb, slender pink-tipped buds above, small capsules below, and the wands lengthening as it goes. In
spring green leafy shoots, in winter brown stems and capsules. It was a cluster of butterflies near
the top of bare stalks all season. *Globe mallows* (`headStyle:'mallow'` on the leafy-stem habit,
`drawMallowRacemes`): racemes of cups up the top of each felted stem, opening upward with the climb,
grey buds above, fruit below; lobed (desert) or deeply cut (scarlet) grey leaves. *Wright's buckwheat*:
the leafy-stem dome under a `haze` of tiny white flowers, pink in fall and rust in winter. *Beach
sunflower* (`matHeadStyle:'sunflower'`, `drawMatSunflower`, `runnerLeafL`): heads of broad rays round
a dark disc, tipped toward you, on stems rising off the runners of a deeper leafy mat; it was a flat
squashed disc. *Oriental poppy* (`flowerStyle:'poppyBowl'`, `drawPoppyBowl`): a crinkled bowl, back
petals up, front ones cupping, black blotches, a capsule with its purple disc ringed by dark stamens; a
nodding hairy bud before, a pepper pot after; a broad mound of coarse toothed leaves, fresh in fall,
nothing in winter (`dormantWhenBare`). *Columbines* (`globeStyle:'aquilegia'`,
`drawColumbineHead`/`Lantern`/`Star`/`Follicles`; `leafStyle:'ternate'`, `drawTernateFoliage`): wild
columbine's red lanterns hang under up-pointing spurs with yellow mouths and stamen tassels; Colorado
blue's flowers face up as blue stars round a white cup with spurs swept back (`face:'up'`); two to a
stem, buds nodding, follicles in seed, over a mound of three-part rounded leaflets. It was a grass fan
under flat stars. *Milkweeds* (`flowerStyle:'asclepias'`, `drawAsclepiasHead`): each flower a skirt of
reflexed lobes under a paler crown, on pedicels radiating into a dome (`ball`, radians round from
straight up), several umbels together on butterfly, swamp, whorled and narrowleaf (`umbels`), a
drooping ball on common, prairie and purple, horns on showy (`hornLen`), petals spread up round purple
hoods on green milkweed and antelope horns (`petalsUp`); round buds before. Flowering rush keeps the old
umbel. The opposite-leaved milkweeds took `decussate`. *Great coneflower*: Mexican hat's
`flowerStyle:'ratibida'` with a tall dark cone, long hanging rays and a climbing ring of florets, over
big blue-green `obovate` paddle leaves. Bake costs in flower (headless Chrome, before -> after, ms):
gaura 0.51 -> 0.24, great coneflower 0.26 -> 0.34, desert globemallow 0.14 -> 0.46, scarlet 0.13 ->
0.40, buckwheat 0.11 -> 0.24, beach sunflower 0.26 -> 0.46, poppy 0.18 -> 0.21, columbine 0.13 ->
0.26, Colorado 0.23 -> 0.39, butterfly weed 0.26 -> 0.74, swamp 0.30 -> 0.74, common 0.25 -> 0.53,
green 0.14 -> 0.31. Solved `sideScale`: gaura 0.55, desert globemallow 0.53, scarlet 1.17, buckwheat
0.67, beach sunflower 0.73, antelope horns 0.64. The review page (`dev/peony-cornflower-review.html`)
has all nine families.

**Smoke plumes and the coppiced smokebush (0.9.164).** *The smoke* (`look.smoke`;
`drawSmokePlumes`, `smokeSite`, `smokeAim`, `shrubSmoke`, `treeSmoke`, draw.js) was four
leaf-sized ovals per twig tip, which read as pink confetti on the leaves. A smokebush's smoke is
not its flowers but the panicle they leave, 6-8 in, much branched, its stalks lengthening into
long silky hairs, pink in summer and pale grey by early fall (MBG; Trees and Shrubs Online). A
plume is now that panicle, held up and out from its shoot tip (`smokeAim`): a darker thread up
its axis and to each branch, lobes along the axis broad at the foot (`SMOKE_DENSE`, or
`SMOKE_OPEN` for American smoketree's opener head), three translucent layers of haze
(`SMOKE_LAYERS`, then the body in three lights), a lit core and short hairs on the edge, each
layer ONE path for the whole plant so overlapping plumes read as one haze. A pale plume's lights
are lifted less (`smokeLum`), or its hairs go white like frost. Look keys: `smokeShare` (the
share of tips carrying one: 0.85 by default on a shrub, 0.18 for 'Golden Spirit', whose patent
records no flowering), `smokeLen`, `smokeOpen`. On a shrub a plume is sized to the leaves as well
as the plant (`H*0.17` or 2.5 leaf lengths), since leaves are drawn larger than life on a small
shrub. Fall draws the plumes again in the seed colour, fewer, thinning with the leaf-drop stage,
in place of the berry pass, which had strung glossy berries along the twigs in fall and WINTER;
the Winter `seed` colours are gone (and with them a false `winter` role). Smokebush smokes June to
August (`bloomMonths` 6-8, MBG "throughout summer"). The classic renderer keeps its old ovals.
*Coppiced* is a record of its own in the Smokebush family (`coppicedsmokebush`, chip Coppiced,
with 'Royal Purple', 'Grace' and 'Golden Spirit'): the same taxon grown another way, the
beech-hedge pattern, so it is on the duplicate-Latin allowlist. It draws through the shrub
habit `coppice` (one stem a tip, so no shoot forks; `alongFrom` puts leaves down the shoots;
`twigs:0` now means no winter twig fringe, where `||2` used to read it as 2) and `look.coppice`,
`stoolIn` and `cutWood`: shoots spring from a stool of sawn stubs (`coppiceStubs`,
`drawCoppiceStool`, their own stream so the shoots keep their places), leaves `leafHW` 2.2
against the shrub's 1.35, no bloom or seed in any season. Its year rides the leaf-out stages
(`coppiceShoot`, `COPPICE_SHOOT`): Winter is last summer's bare wands at full height; at Spring
stage 0 only the stool (the cut is late winter or early spring, RHS; Fine Gardening); the shoots
are COPPICE_SHOOT[stage] of their height through spring, full in summer. A preview shows the
spring flush at 0.55. The ground shadow shrinks with the shoots. 'Grace' now carries its own
latin, `Cotinus 'Grace'` (C. coggygria x obovatus), on both records; the coppiced smokebush and
American smoketree joined `BROWSE_RESIST_KEYS` (MBG: deer tolerant). Bakes (headless Chrome,
software raster): smokebush in summer 0.6 -> 1.4 ms, 'Royal Purple' 0.7 -> 1.15, 'Young Lady'
0.29 -> 0.84, American smoketree 0.63 -> 0.74, fall +0.15-0.3, winter a little cheaper, the
coppiced plant about 0.2. Sources and estimates: `docs/plant-data/smokebush-sources.json`;
`dev/smokebush-review.html` shows every choice in four seasons, at true scale, the plumes close up
(`?headSeason=Fall` for the faded ones), and the garden's year stage by stage (`?year=0` hides it),
with `?check` and `?bench`.
**0.9.165 redrew 'Grace' from the gardener's photographs.** Trees and Shrubs Online: its leaves
flush a vibrant red-purple and fade to a dark blue-green, its heads are huge and deep pink, and it
grows into a tree. It was a burgundy dome. Now a crown on four short trunks
(`look.shrubHabit` over `round`: `base` 0.2, `stems` 4, narrow `baseW`), blue-green in summer under
plumes at every shoot tip (`smokeShare` 1, `tipN` 46), red-purple in spring, scarlet in fall. Two
drawn sizes were wrong, both solved with `dev/cultivar-size.cjs`: 'Grace' (15 ft) drew shorter than
the 12 ft species, and 'Royal Purple' drew a quarter taller than it (now `cw:120`). *The coppice
habit* clothes each shoot in overlapping leaves from near its foot, the photograph's fan of leafy
columns: `cover` 4.2 with `capMul` (a multiplier on the leaf cap), `alongBias` (leaves biased up the
shoot, which converge at the foot), `alongAng` (held closer to the shoot), `leafTaper` (smaller
toward the tip; `emit` takes a size for it) and `midribs:false` (dense leaves showed hidden leaves'
midribs as stripes). A `look.newGrowth` colours each shoot's top from `flushAlong` (0.66) with a
bronze band (`mixHex` of the two) below it, in spring and summer only; coppiced 'Grace' carries one.
All these keys are the coppice habit's alone: every other shrub, 2,400 drawings over four seasons
and three leaf stages, draws call for call as before. Bakes: 'Grace' 1.5 ms in summer, coppiced
0.15-0.46 ms. **0.9.167**, from two more of the gardener's photographs: 'Royal Purple' smokes
purple-red (`#b04a5c`; Cornell and UF say purple-red, the RHS pink), where its pale mauve read
lavender over the dark leaves, since a plume is translucent and takes the leaves' colour under it;
coppiced 'Royal Purple' is crimson at the tips (`newGrowth` `#9c1e32`). Data only.

**Ninebark redrawn and its cultivars filled in (0.9.170)**, from the gardener's photographs of
'Summer Wine', 'Amber Jubilee' and the species. *The flowers* (`bloomStyle:'corymb'`;
`corymbSites`, `corymbHeadB`, `corymbBudB`, `corymbPodsB`, draw.js): a ninebark flowers on short
side shoots all along last year's arching canes, so in bloom it is covered in domed corymbs an
inch or two across; 'cluster' drew eight specks at a few twig ends. Each flowering twig now
carries `headsAlong` heads, the terminal one at its tip and the rest down the cane to `headsFrom`
of its length, alternating above and below it (side shoots alternate; in a line they read as
strings of beads), `clusterR` the head's radius. A head is its shaded underside, a lit dome, a
dark gap and two dots of the season's `eye` (the pink of buds and anthers); in spring the twigs
not yet in flower carry tight pink buds (`L.budCol` or `eye`). *The fruit*
(`seedStyle:'follicles'`): the SAME places (laid out once a draw on a stream of their own) carry
a knot of inflated pods on alternate heads, red in summer as the bloom fades (a Summer `seed`
colour, drawn on the twigs no longer flowering), brown and half gone by winter. Pods are
UNROTATED ellipses: rotated, they cost a millisecond of every fall and winter bake. Habit
renderer only; the classic fan draws 'corymb' as 'cluster'. *The leaf* is `leafShape:'lobed3'`
(`LOBED3_OUTLINE`, three lobes, the palmate outline's twelve points; `_shP` now holds which
outline). *New growth on a deciduous shrub no longer flushes in fall* (`flush` in
`drawShrubHabit`): an 'Amber Jubilee' turns purple, not orange-tipped; an evergreen photinia or
pieris goes on flushing, and no other shrub changed. *The cultivars* (sources and estimates:
`docs/plant-data/ninebark-sources.json`, MBG Plant Finder and Proven Winners): Summer Wine Black,
Summer Wine Rosé, Tiny Wine, Panther, 'Lady in Red' (Ruby Spice), Ginger Wine, 'Center Glow',
Coppertina (Diable D'Or, 'Mindia'), 'Dart's Gold', Lemon Candy and 'Nanus', 16 choices in all.
A trade name is the name, unquoted, and the registered cultivar a synonym ("Physocarpus
opulifolius 'Seward'"), so either finds it (Sombrero Salsa Red's convention; Summer Wine, Little
Devil and Amber Jubilee were written as quoted cultivar names). 'Summer Wine' is near-black wine
red with pinkish heads; 'Amber Jubilee' is upright, gold-green with orange new growth, purple in
fall (MBG; it was olive drab); the species is hardy to zone 2 (MBG). Sizes solved with
`dev/cultivar-size.cjs`. Bakes, headless Chrome against the old drawing: summer 0.66-1.31 ms
(0.53-0.92), fall and winter level. `dev/ninebark-review.html` shows every choice in four seasons,
bud to pod (`#pheno`, `?pheno=0` hides it), heads close up (`headSeason=Fall` for pods), at true
scale, and checks sprite edges (`?check`).

**The shrub flower audit and flat-topped heads (0.9.216; `docs/plant-data/shrub-flower-audit.md`,
`bloomStyle:'cyme'`, `cymeBloom`, `cymeHeadB`, `cymeTone`, draw.js).** Every shrub was drawn on
its peak-bloom day at its leaf stage and set against MBG's description of the flower: of 95 that
draw flowers, 55 passed, 28 needed work and 12 failed, and most of the 40 come from a few shared
drawings (the audit groups them). This release fixes the largest group. *`cluster` drew a knot of
eight round pellets* at each flowering twig tip, which read as popcorn on twelve shrubs whose real
heads are flat plates of many tiny florets. A `cyme` head is that plate seen from a little above:
an underside tinted with the leaves' shadow, a body a little inside the florets, a lit cap, and
the florets in a sunflower spiral running just past the body, so the rim is scalloped, lit by
where they sit (three tones, `cymeTone`). `headForm` picks `flat` (arrowwood, blackhaw, red-twig,
Japanese spirea, both photinias), `lacecap` (a cream-green fertile middle in a ring of
`sterileN` larger florets of `sterilePetals`, the far half drawn behind it: cranberrybush,
doublefile), `dome` (rounded, `headAspect`, with `budShare` of the florets closed buds in
`budCol` at its middle: Koreanspice, laurustinus) or `puff` (on a bare `stalk` held above the
leaves, `headAspect` its height over width: New Jersey tea, California buckwheat). `headR` is the
head's radius, about 1.3x the real head so it reads at garden zoom; it is a separate key because
`clusterR` also sizes the seed passes' dry heads. `headsAlong` heads stand on each flowering
shoot, the terminal one and the rest back along it on its upper side (a real viburnum in bloom
carries hundreds; the knot gave one per tip, 22 to 27 a shrub, and it now carries 38 to 105), and
`headShare` overrides the style's share of tips. Places come from a stream of their own per twig,
so a head keeps its place as the bloom rises (a test). Every shape is an unrotated ellipse in the
fill batch, in eight tones a shrub. A head under ten device pixels across (`fine`, read off
`ctx.getTransform()`) draws half the florets, 1.3x larger, and a lacecap's ring florets as one
ellipse each: at that size they are texture. Bakes at 100% zoom, headless Chrome, the twelve
together: 15.3 -> 21.2 ms (none over 2.4), against 29 ms at full detail. Habit renderer only; the
classic fan draws a `cyme` as the knot. Chokeberry and rubber rabbitbrush keep `cluster`, which
fits their small heads. Checked: no shape within 8 units of a sprite box over eight seeds in the
sandbox, 450 real-pixel pictures at three zooms and six seeds with no ink at an edge, and the
1,232 catalog and Library thumbnails of the 22 choices clear their edges. The audit's sheets and
its render scripts are in `docs/shrub-flower-audit/` (not committed).
*No flowering shrub falls back to one blob per twig tip* (0.9.217). A habit shrub with a bloom
colour and no `bloomStyle` drew one egg at each flowering tip (draw.js's last branch of the
flower pass): winterberry, Blue Princess holly, fragrant sumac, flame acanthus, damianita and
Apache plume. Data only, each on a style a passing shrub already uses: the two hollies
`stemAxil`/`star` with `flowerN:2` (yaupon's recipe; winterberry's greenish-white), fragrant
sumac `catkin` with `clusterR:2.5` and `headShare:0.92`, flame acanthus `stemAxil`/`trumpet`,
damianita `scattered`/`daisy` (`flowerScale:1.5`), Apache plume `scattered`/`single` with a
yellow `eye`. Fragrant sumac lost its Spring `fol` and its bloom moved to March and April, so
`woodyLeafOut` holds its leaves until the catkins pass their peak, as spicebush's (MBG: flowers
before the foliage). A test now fails on any flowering `bush` shrub, cultivars included, whose
`bloomStyle` the flower pass does not draw. Left: the sumac's catkins hang, where the real ones
stand or spread (a drawing option), and Apache plume shows its plumes only after flowering.
*The elders, and berries that wait for the flowers* (0.9.218; `cymeCompoundB`, `cymeFruit`,
`heldFruit`, `HELD_FRUIT_UNRIPE`, draw.js; `fruitHeld`, world.js; `rec.fruitHeld`, renderer.js).
An elder flowers in flat plates to 10 in across (MBG), five or six rays from the middle, and the
plate is lacy; it drew small white crescents of a dozen dots. `headForm:'compound'` on the cyme
style is one flat plate (`headFlat` 0.38) with a dark wedge between each pair of `rays` (5) and
fine florets over the face that skip the wedges, so the shade shows through; six separate puffs
were tried first and read as cauliflower. The fruit (`fruitStyle:'cyme'`) hangs where the plates
were, from the same stream per twig as `cymeBloom`, a shallow dome of berries on rays bent under
the weight, red-purple on an elder (`look.fruitStalk`). *Cause 6 of the audit*: the berry pass drew
whenever the season had a `seed` colour, so an elder was in ripe black fruit on June 1, under its
own flowers, and salal, low Oregon grape and coffeeberry the same in June. `look.fruitAfter` makes
the fruit wait: none before the bloom, green (`HELD_FRUIT_UNRIPE` 0.62 of the way to the leaf) on
the twigs that have finished while the bloom fades (the first `ceil(n*blv)` twigs still flower,
the berry pass gets the rest), ripe once it is over. It rides the after-bloom machinery (§14c2):
`seedCarries` admits a woody plant with `fruitAfter`, so the garden asks "after the bloom" of it,
and since a perennial's authored seed is drawn whenever nothing flowers, `bloomAfterBucket` folds
before and after together at bloom bucket 0; for a held shrub they are different pictures, so it
takes a third argument, `held`, and the sprite key (`plantBloomKey`, `plantKeyNow`,
`aheadBakePlant`, a shared look's record) passes `fruitHeld(P)`. Fruit held over from last year
(sweet box, heavenly bamboo, skimmia, laurustinus, the witch hazels) does not opt in.
`?afterbloom=0` (BLOOM_AFTER) draws held fruit the old way too, so it stays a whole A/B. No other
plant draws differently: 52,024 drawings of every species and cultivar compared call for call
against 0.9.217, and only these six differ (the elders in every season, slightly, because
`headShare` 0.7 against flatCorymb's 0.75 picks other flowering twigs). Cost of a bake (headless
Chrome, 1.5 scale, tab order swapped to cancel its bias): an elder in flower 1.5-1.8 -> 2.5-2.8 ms,
in fruit 1.1-1.4 -> 2.2-2.5 ms; the three berry shrubs unchanged. No plant uses `flatCorymb` now;
the branch stays. Left: low Oregon grape's berries are blue from early July, a month early, since
the key knows only before and after.
*Forsythia lined with gold* (0.9.220; `caneBloom`, `CANE_BLOOM_MAX`, `fbRect`, draw.js;
`look.flowerCanes`). A forsythia flowers on last year's wood, a pair of clusters of 2-6 four-lobed
bells at every node, before the leaves (MBG), so in bloom each cane is a rope of gold. The bareStem
pass put about 120 flowers on a shrub's twig tips, and a 10 ft border forsythia read as a bare
broom with yellow specks (cause 3 of the audit). A bareStem shrub with `flowerCanes` now walks the
canes the habit renderer left in `_thSeg` (`drawShrubHabit` returns how many as `segN`, the fringe
of fine twigs past the tips included while it is bare), by arc length, and stages flowers either
side of each node, hanging a little, lit as one mass from the upper left. A main stem is bare below
`caneFrom` (0.4) of its length, old wood. Every random number a node needs is drawn before it asks
whether it is open, so flowers keep their places as the bloom rises and fades. It stays
`bloomStyle:'bareStem'` on purpose: `woodyLeafOut` holds a bareStem shrub's leaves until its
flowers pass their peak, and a style of its own moved that a stage. Thousands of flowers, so each
is the cheapest mark that reads at its size (measured, 3,000 shapes: a rotated ellipse 9ms, an
upright one 3ms, a rectangle 1.8ms, a curved four-lobed outline 27ms): under 1.6 device px a
rectangle (`fbRect`, op 5 in `fbFlush`), under 3.4 an upright ellipse, above that two crossed
upright ellipses. Past `CANE_BLOOM_MAX` (1,700) the nodes spread by the square root of the excess
and the flowers grow to 1.5x, so the count rises as a square root: about 3,400 on a full-size
border forsythia, 780 on Gold Tide. Two cuts were dropped: a curved flower each (40ms a bake), and
the canes stroked as ropes of gold (cheap, and it read as yellow tubing). No other plant draws
differently (every species and cultivar compared call for call against 0.9.219). Cost of a bake at
peak bloom (headless Chrome, software raster, both tab orders): border forsythia 2.0-2.1 -> 4.2-4.6
ms at 1.5 scale, 2.0-3.2 -> 5.5-8.9 ms at 3; mid-bloom +0.3-0.5 ms; Gold Tide and the other
seasons unchanged. Classic (`?shrub=0`) keeps the old flowers.
*Rhododendron trusses and azalea clusters* (0.9.222; `cymeTrussB`, `cymeAzaleaB`, draw.js; headForm
`truss` and `azalea` on the cyme style). A Catawba rhododendron flowers in compact rounded trusses
of 15-20 funnels at its branch tips, with green to yellow-brown throat marks (MBG; reddish-brown
spotting on 'Roseum Elegans'), and a swamp azalea in clusters of 4-9 slender tubes with long
stamens. The shared truss drew nine funnels in one overlapping ring, a single small pinwheel a twig
(cause 5 of the audit). A truss is now a ball at each flowering tip (`headR` 8.5, `headShare` 0.85,
terminal only): the leaves' shadow under it, the shade between its flowers, and `flowerN` (15)
funnels on a sunflower spiral over the half facing the viewer, each a rotated ellipse foreshortened
along the line to the ball's middle (it faces out), lit by which way it faces, back half first.
Close up its throat is a deeper pink toward the middle, and on about 40% of the flowers facing the
viewer two faint freckles in the season's `eye` sit on the upper lobe. Far out (a head under ten
device pixels, cymeBloom's `fine`) it is nine funnels and no throats. An azalea's cluster is
`flowerN` (7) tubes in `tubeCol` fanning over the top of the tip, each ending in a mouth spread
across it (a rotated ellipse) and, close up, two long stamens. Drawn first as lumps of five lobes
with hard dark throats, the truss read as a raspberry. Skimmia and mountain laurel passed the audit
and keep the shared truss. More flowering tips also means more of the dry capsules the berry pass
draws at the tips in fall and winter, one cluster where each truss was. No other plant draws
differently (every species and cultivar compared call for call against 0.9.221). Cost of a bake
in bloom (headless Chrome, software raster, both tab orders): Catawba 2.1-2.4 -> 4.1-4.8 ms at
1.5 and 3 scale, the same far out; swamp azalea and the off-season within noise.
*Racemes as candles and grape clusters* (0.9.225; `cymeRacemeB`, draw.js; headForm `candle` and
`grape` on a `raceme` or `pendantRaceme` style). Summersweet flowers in narrow upright racemes 2-6
in long and cherry laurel in upright 5 in racemes from the leaf axils (MBG), Portuguese laurel in
erect or spreading racemes 6-10 in long, and Texas mountain laurel in hanging clusters of purple pea
flowers. The raceme pass drew each as a ladder of about ten spaced bells on a line, which read as
specks (cause 4 of the audit). A raceme style that names a `headForm` now goes through the cyme head
machinery (`cymeBloom`: `headsAlong`, `headsFrom`, `headShare`, `headR`), each head one spike: a
shaded core (a rotated ellipse along its axis), then flowers along it, spread across it by
`racemeW` of its length and narrowing to its end (a candle as 1-0.55t^1.5, a cluster as 1-0.72t),
lit by where they sit, the end still in bud (`budCol`; the last 22% of a candle, 18% of a cluster,
or `budShare`). A candle stands up from its twig and a cluster hangs from it, leaning by up to
`racemeLean`, and `racemeOut` leans a Portuguese laurel's candles out with the side of the shrub
they are on (by the head's x against 40 units). Close up each flower has a highlight and some carry
the season's `eye` (Texas mountain laurel's white mark); far out (cymeBloom's `fine`, a head under
ten device pixels) a spike is eight plain flowers, which at normal zoom includes summersweet's.
Cherry laurel carries three candles along each shoot, 'Otto Luyken' smaller ones (`headR` 5). The
style stays a raceme, so the leaves keep their timing; the classic renderer and every raceme without
a `headForm` (pieris, salal, low Oregon grape, Vine Hill manzanita) keep the old drawing. Dropped on
the way: several candles fanned from one tip (they read as V shapes and crowns), and candles leaning
far out (sprinkles). No other plant draws differently (every species and cultivar compared call for
call against 0.9.224). Cost of a bake in bloom (headless Chrome, software raster): cherry laurel
about 2 -> 4.3 ms, Portuguese laurel 1.8 -> 3.4, summersweet and 'Otto Luyken' about the same,
Texas mountain laurel cheaper.

**Flowering mats and pussytoes (0.9.122).** *The mossphlox habit drew a stem a full plant
height for every flower* (moss phlox, aubretia, rock rose, periwinkle, trailing bellflower,
blue-eyed Mary), ending nowhere near the flower, which it sited down in the mat beside it:
every mat in flower stood in a thicket of bare sticks. That habit now draws no flower stems,
and in a seed-only season small capsules (half as many, part leaf-coloured) in place of a
second crop of brown flowers. drawPlant's closing highlight strokes skip `mossphlox` and
`matflower` too: they assume foliage fills the H box and hung in the air over every mat as
faint sticks. *Moss phlox, aubretia and rock rose are cushions* (`cushion`, the mound's
height as a share of H; `drawMatCushion`, `matCushionW`/`matCushionH`/`matCushionAt`): a
flat-topped lobed mound in place of the runners, stippled with `cushionLeaves` in three
light tones (`cushionLeaf` 'needle' or 'oval'), the flowers sited on its face. It takes
one random number and seeds the leaves from it, so the passes agree. The runner mats
(periwinkle, trailing bellflower, blue-eyed Mary) keep their runners. *Pussytoes*
(`flowerStyle:'paw'` on a drumstick, `drawPussytoes`) is a carpet of small woolly rosettes
(`drawRosetteMat`, lifted out of the leaf mound's lamb's ear branch unchanged; `ROS_MAX` 8 ->
14) and, in flower, woolly stems each topped by a knob of `heads` fuzzy heads (green cups,
papery tips in `bloom`, a female plant's styles in `eye`), stem leaves with `flags` on field
pussytoes, the stems lengthening by `fruitLen` into cotton in seed and gone by fall. It was
five bare stalks with one bead each, which read as a tiny allium. A Pussytoes card now holds
plantain-leaved (the old `pussytoes` key), field, small-leaf, rosy and mountain everlasting
with 'Rubra'; sources in `docs/plant-data/pussytoes-sources.json`. Bakes: mats 0.08-0.38 ms
(were 0.04-0.24), pussytoes 0.14-0.32 ms. `dev/mat-review.html` shows them in four seasons,
close up as a drift (`?cz=`, `?seasons=`), and at true scale.

**The shade audit (0.9.103)**: 52 records (77 choices) on the Shade Perennials tab, four drawings
that carried most of it, all opt-in (old data through old and new draw.js: identical streams over
20,976 draws; with the new data exactly the 77 edited choices differ). **Ferns** were a bare stick
with ellipse pairs, a fishbone; `frondStyle:'blade'` (`drawFernFronds`) draws each frond as a filled
outline of 15-30 leaflet pairs with its lit side, shaped by `bladeShape` ('oblance' ostrich,
'lance', 'both' New York, 'ovate', 'deltoid' sensitive, 'linear' Christmas and sword) and tuned by
`pairs`, `bladeW`, `stalk`, `gap`, `sweep`, `pinnaWide`, `cut`, `pinnaEnd:'round'`; `'pedate'`
(`drawPedateFronds`) is the maidenhair's level horseshoe of fingers on a wire. The fertile parts sit
where the plant has them: `fertileStyle:'plume'` (ostrich, through winter), `'tassel'` (royal fern's
frond tips), `'interrupt'` (interrupted fern's middle leaflets); a blade fern draws no fertile part
it does not name, since a wood fern's `seed` is its spores. **Cinnamon, royal and interrupted fern
no longer stand fertile parts in winter**: theirs wither by early summer, so they are
`dormantWhenBare` and a test says so; ostrich and sensitive fern keep theirs. **Foliage mounds** were
one fan of folded-paper blades with a bead ball for a flower: `leafStyle:'hosta'`
(`drawHostaLeaves`) builds stalked, cupped, veined leaves in the round (lance and spotted for the
lungworts, `margin` for variegated cultivars), and `leafStyle:'parasol'` now works in a leaf mound
too (`drawParasolFoliage`, lifted out unchanged), with a `sinus` notch and `tipPt` for the
heart-based leaves of heuchera, brunnera, foamflower, lady's mantle and the geraniums. A mound's
`scapeStyle` is 'raceme' (hosta funnels), 'spray' (heuchera, brunnera, epimedium), 'cyme'
(lungwort) or 'nodding' (hellebore cups). **The tall shade perennials** stood on the default grass
tuft; each now carries its own basal leaf (deep-cut parasols for astilbe, cohosh, goat's beard,
monkshood; `leafStyle:'pinnate'` for Jacob's ladder; `rosette` with `mottle` for deadnettle) and
astilbe, goat's beard, black cohosh and foamflower the rodgersia `plume`. A **mat** must not draw its
flower stalks over itself: `flowerLen` keeps them in the mat, or `matHeadRise` ends them at a flower.
Bakes 0.4-0.95 ms (maidenhair the worst); 23 records carry a measured `sideScale` so the previews
fit. Record, including the missing species and cultivars: `docs/plant-data/shade-audit.md`;
`dev/shade-review.html` (`?measure` reports each drawing's real reach against its sprite box and
preview). **The tab lists by site** (0.9.104; `SHADE_SITES`, `shadeSiteOf`, `sites:'shade'`):
Dry shade, Woodland, Moist shade, the same ids and words as the shade half of the sedge and grass
tabs (a test holds them equal), filed by `moist` alone since every plant there takes part shade.
Ferns are filed with the plants of their site, not under a heading of their own.
**The audit's first batch (0.9.105)** added the 21 shade staples the tab had no genus of (wild
gingers, trillium, bloodroot, mayapple, jack-in-the-pulpit, toad lily, variegated and false
Solomon's seal, fringed bleeding heart, celandine poppy, bugbane, Allegheny spurge, sweet woodruff,
bergenia, creeping Jacob's ladder, blue wood and big-leaved aster, zigzag goldenrod, Mrs. Robb's
bonnet, yellow wax bells) and four cultivars, sourced in `docs/plant-data/shade-sources.json`. Opt-in
drawing: `flowerStyle:'spathe'`/`seedStyle:'berries'` (cone), `leafShape:'round'` (hosta leaf),
`archStyle:'plume'`, `leafEdge` and `fernBase` (archbell). **The modules share one scope, so a
top-level function name must be unique across them**: the jack's painter was first called
`drawSpathe`, the water arums' painter already had that name, the later one won and the jack drew
nothing. A test now refuses a duplicate.
**The audit's cultivars (0.9.106)**: 75 new choices on 24 shade plants, plus four lungwort records and
round-leaf ragwort (its own record on a new Ragwort card, so it files under Woodland while golden
ragwort stays under Moist shade), sourced in `docs/plant-data/shade-cultivars.json` from the Plant
Finder, Walters (perennials.com) and Mt. Cuba's trial reports, whose measured sizes win where they
exist. Mt. Cuba's top ten heucheras are all in now; the audit's 'Carousel' was a misreading, and
'Cajun Fire' is the one on their list. **For a hosta or heuchera `heightIn` is the leaf mound**, the
figure the trade quotes, with the flower height in the estimate; for everything else it is the height
in flower. Drawn sizes were SOLVED, not chosen: a hosta's or heuchera's `h`, leaf lift and `scapeH`
fitted so its drawn width, leaves and flowers match the sources, measured in the real renderer
without the ground shadow (whose size does not follow `h`, and which collapsed the first fit). A
hosta's leaf mound tops out at about half its drawn `h`. Narrowing `leafSpread` raises a mound,
but below about 0.6 the plant reads as a vase, which only 'Krossa Regal' is, so three big hostas draw
their leaves a few inches under their sources. Every other choice stands at `heightIn` in flower.
**A cultivar drawn much smaller than its species keeps the species' look in miniature**: its plant
dimensions (stem spread and the like) scale with it, and its flower sizes and stem counts by the
square root, or the same spray crowds into a smaller plant and reads as a blob. Opt-in drawing:
`mottleW`/`mottleLen` on the rosette mottle (a deadnettle silver nearly to its edge). And
`hostaLeafBelow` in `plantDrawBelow`: a hosta leaf mound's front leaves come below the crown by
about a third of its height, which the fixed allowance held at 30 in and clipped at 'Empress Wu';
it changes sprite boxes, never drawings.

**The audit's second batch (0.9.107)**: its "worth adding next" list, 29 species and 7 cultivars,
sourced in `docs/plant-data/shade-sources.json` as batch `add-next`. New cards: Hellebore (the Lenten
rose joined it), Violet and Spikenard; the bleeding hearts, wild gingers and primroses gained members.
× Heucherella is a hybrid with no wild range and, like heuchera, its card height is the leaf mound.
Lily of the valley shipped with two North American cautions (NC State, Go Botany), removed with the
invasive filter in 0.9.117. Yellow archangel and creeping Jenny were left out as invasive. Two opt-in drawing options:
`seedStyle:'berryRaceme'` on a spike (`drawBerryRaceme`: fruit on stalks round the stem top, the
stalks in the season's `eye`, `berryEye` for doll's eyes' black dots, `berries`/`berryR`/`pedicel`/
`berrySpan`), and `bellAt`/`bellW`/`bellH` on an archbell, hanging long bells from the end of the
arch (bellwort). Every existing plant draws call for call as before.
**Every forb now has a sourced height** (the shade backfill, 2026-11-17). The 53 forbs still quoting
their px `h` as inches on the card and in the Library (all 18 ferns, hosta, heuchera, the lungworts,
astilbe, astrantia, bleeding heart, columbine and the rest, nearly all on the Shade Perennials tab)
took a `heightIn` by the 0.9.113 method: MBG first, then RHS, NC State, Mt. Cuba's trials, nurseries,
and `h` solved in the renderer wherever the drawing missed by over 8% or 2 in. 22 of their cultivars
took their own, as did two Sun Perennial cultivars that redraw themselves ('Album' bloody cranesbill,
'Bees' Sunset'). Big fern `h` came down hard (cinnamon fern drew 62 in for a 30 in plant) and the
arching stems went up, since an archbell draws about two thirds of `h`. The generic daylily and hosta
records are read against all of MBG's listings (median 21 in over 178 daylilies, a 15 in mound over
145 hostas), and a hosta's or heuchera's figure is its leaf mound, as in 0.9.106.
The heuchera base record took `sideScale:0.64`: taller, it touched its library preview's edge.
`every forb draws at its sourced height` (game.test) replaced the Sun Perennial-only test: every forb
choice within 25% or 4 in, measured in a season without flowers for a leaf mound, with the runner
mats (trailing bellflower, blue-eyed Mary, periwinkle) excused at `h:8`. Seven already-sourced shade
and wet-ground forbs it caught were redrawn. Record: `docs/plant-data/shade-heights.json`.
**Snow lies on the leaves of a plant with nothing standing in winter** (0.9.110; `_snowLeaves`,
`snowLeafAt`, draw.js). A plant whose stems stand only in flower is its leaves alone in winter,
and the cap scatter put its snow at the height of the stems it no longer has, `snowCrownFrac`
being 1 for its form: every cap over a foamflower, lady's mantle, deadnettle, fringecups or
English primrose hung in the air. While drawPlant lays a plant's foliage it sets `_snowLeaves`
to a list (`snowLv`, winter and mature only), and the shared painters record where each leaf
lies: `drawLeaf` (0.68 along the blade, a cap no wider than the leaf is long; `overlay:true`
marks a mottle or stripe drawn over a leaf already recorded), `drawParasolLeaf`, `drawPitcher`,
`drawHostaLeaves`, the shrub form's `leafDot` and the stroked fans. It is null outside those
passes, so the tray, the library and the guidebook record nothing. A cone, globe, spike or umbel
with no stems this season (`sn` 0) takes the list as its anchors and draws no snow if it is empty
(`basalSnow`); a leaf mound takes it always (its scapes stand only in flower); the shrub form takes
it when no flower stems stand; a water lily's snow goes on its winter pods and a sensitive fern's
on its fertile sticks. On leaves each cap takes a different leaf and is at most `H*0.12` across
at its smallest, or a 5-inch cyclamen's four caps ran into one ball. It spends no random numbers:
every drawing is call for call the same up to the snow, and only 184 of 23,232 drawings moved
(92 choices, winter at full growth). A test holds every cap of fourteen such plants at or below
the plant's own top and fails on the old code.
**And on the tips of the stems a plant stands in winter** (0.9.111). The scatter on a plant that
keeps its stems still put caps in the air between them: lavender, Siberian iris, hummingbird
sage, bluestem goldenrod and Carolina wild petunia had five of twelve there. A cone, globe, spike
or umbel now records every standing stem's tip as a snow anchor, which only the leafy-stemmed
plants, umbels with a style and alliums did before; the plain bractstack and the iris record the
tip of each stem and scape. Measured on every herbaceous choice, floating caps went 481 to 91 and
plants with any 212 to 45, none worse; 478 of 23,232 drawings moved, all winter at full growth
and the same up to the snow. A test holds each cap of eight such plants within a unit of a stem
tip.
**And on everything else a plant stands in winter** (0.9.112), which takes it to none left. The
drumstick puts snow on the top of each button, the pincushion on each head, the archbell on the
crown of each arch (0.72 along it), the recurved lily on its stem top and pods, the shrub form on
the tips of the seed stems of every habit (the mound alone did), and hart's tongue on its straps;
these push into `snowLv`, which drawPlant takes as the anchors of any form that set none. Three
anchors were simply off the drawing and moved onto it: a sedge's two per tuft were guesses at its
shoulders, now a point 0.6 along the real blade nearest each shoulder, plus each head; an oat
grass's arching blade used 0.7 of the tip's x at half its height, now the curve's own midpoint;
and a panicle head's branch used its control point, which lies off the curve. A cloud grass's snow
goes on the spikelet nearest its cloud's middle, an open panicle being mostly air. The pixel
measure (every herbaceous choice, three seeds, a cap floating when under a quarter of it lies within
two pixels of the plant) reads 0 of 1,452 bar one cyclamen cap, which at 8x lies fully on its leaf.
310 of 23,232 drawings moved, all winter at full growth, the same up to the snow, each with the same
number of caps. The stem-tip test became `snow sits on what a plant stands in winter`: 22 plants,
each cap within two units of a drawn line, curve or ellipse, measured to the segment, since a
blade's outline is a few long ones. Woody plants were not part of this; their habits pin their own.

**Sedge visuals:** retain `bunchgrass` as the shared form, with no species-key branches.
Use `look` values (`leaves`, `fan`, `leafLen`, `leafW`, `spread`, `dome`, `edgeDrop`) to
separate carpet, meadow, broad woodland, wet upright, and arching sedges; shared
`seedStyle` values (`mace`, `brush`, `pendant`) carry distinctive fruit.
A sedge draws through `drawSedgeTufts` or `drawPalmSedge` (draw.js, 0.9.81), not the fan
from one point that the fescues and slender sweet flag still use: at true scale that fan
covered about 3-13% of a low sedge's tile, so a matrix of them read as dots on mulch.
`look.tufts` small fans stand on a ground ellipse `look.tuftIn` real inches across, over a
soft wash (`tuftWash`) and `look.hairs` hairs in one thread batch, which are what hide the
soil. `tuftIn` is the crown and not the plant's width: ground and height are separate
scales here, so a 30 in sedge drawn its full 24 in wide comes out squat, and tall sedges
take a small `tuftIn`. **`tufts` is also a conifer look key**, so test `tuftIn` to ask
"is this a sedge clump". Heads stand with their own tuft (`seedFan`) at the real height in
flower (`heightIn/h` of the drawn height, `seedLo` the low end, `seedNod` to tip them):
they used to meet in one torch over the middle, at up to 2.5x the plant's real height.
Snow lands on `snowAnchors` the clump returns, so `snowCrownFrac` no longer decides for a
sedge. Palm sedge (`sedgeHabit:'palm'`) is arching stems with `palmRanks` nodes of
`palmWhorl` leaves in a spiral; it was five parallel poles and drew a trellis.
**A sedge's sprite box is exact** (`plantDrawBox`, renderer.js), since a matrix is hundreds
of unique sprites and the generic box left about 40% of a low clump empty; `sideScale`
then only fits the previews. Measured on a 676-clump garden, sprites held level (desktop
4.8-5.3ms a frame before, 4.7-5.0 after; phone 4.8 and 5.0) while the cache grew from 14.9 to
17MB on desktop and 30 to 34MB on a phone, of a 48MB budget. The procedural path costs more
(about 94 to 135ms on desktop), which is why sprites are the path that matters on a garden
that size. One draw's median went 300 to 383us, palm sedge the worst at 650us.
Every other plant is call-for-call identical. `dev/sedge-review.html` shows each choice as a
drift, at true scale and in four seasons, and sweeps the sprite edges (`?check`).

**European garden additions (0.8.58):** ten base records and four nested
cultivars brought the catalog to 545 base records / 381 nested choices; the
nine climbers of 0.8.74 (§12e) take it to 554. Exact
selections of feather reed grass, asters, Sesleria, and masterwort share
presentation groups; 'Overdam' and hybrid Astrantia 'Roma' retain their own
botanical records. Helenium 'Sahin's Early Flowerer' has explicit hybrid
provenance and an earlier cultivar bloom window. European garden popularity
does not assign European native status to Asian or North American taxa.
Snowy woodrush uses the Sedge browsing category and shared mound renderer.
Mound `bunchgrass` and `vertgrass` support `look.stripe` (color) and `stripeW`
(pixel band width) for tapered central variegation. `pincushionStyle:'thistle'`
adds a spiny involucre; `headAspect` controls the flower's height/width ratio.
Both controls are opt-in in classic and ART2 rendering. **A masterwort's leaves
are the stemmed forms' parasol leaf** (0.9.134, audit V04): the pincushion form
takes `leafStyle:'parasol'`, and both Astrantia records draw a mound of stalked
leaves, each cut nearly to the stalk into five narrow lobes (`lobes:5`,
`lobeDepth:0.8`, `lobeCut:0.8`; a cut under 1 narrows the lobes, over 1 rounds
them). They were five ovate blades in a star standing on end, which read as a
spiky rosette; that branch is gone. Great Masterwort declares `sideScale:0.6`,
since the clump measures 0.57H across. A bake costs 0.03-0.13ms more. Source and authoring
notes are in `docs/plant-data/european-implementation.md`; the dev-only
`dev/european-review.html` covers all 14 choices and all four seasons.
**European gaps, phase 2 (0.9.1):** 24 records — 578 base / 390 nested — closing
the hole the audit measured: Europe is a first-class `nativeRegion` whose native
palette was a third of North America's (58 family cards against 202 at zone 6),
and its herbaceous straight-species palette was **31 plants**.
**Three of those records are straight species of taxa the catalog already held
ONLY as named selections** — `Molinia caerulea`, `Betonica officinalis`,
`Cirsium rivulare` — because a selection is `provenance:'selection'` and drops
out of `straight`, and a hybrid drops out of `regional` too. Purple moor grass
and feather reed grass, the two signature Dutch-wave grasses, were invisible to
a European native garden. Each joins its selections under a shared `group` with
a Species chip. `Calamagrostis × acutiflora` stays out on purpose: it is a
hybrid, and the straight European *Calamagrostis* is a weed, not a border plant.
The other 21 are European wild natives, chosen for what a European gardener
reaches for first: Euphorbia (characias + polychroma), two Digitalis, lavender,
`Verbascum chaixii`, `Acanthus mollis`, `Aconitum napellus`, `Thalictrum
aquilegiifolium`, `Dianthus carthusianorum`, `Centranthus ruber`, `Cynara
cardunculus`, `Succisa pratensis`, `Centaurea montana`, `Silene coronaria`,
`Leucanthemum vulgare`, `Pulsatilla vulgaris`, `Trollius europaeus`,
`Polemonium caeruleum`, plus `Helictotrichon sempervirens` and `Briza media`.
Measured after: European native forbs 27 → 42 and grasses 5 → 7 at zone 6,
straight-mode families 54 → 74 at zone 5 and 58 → 81 at zone 7.
No new renderer branches — every record reuses an existing `form`.
**Three authoring traps, all of which drew a confidently wrong plant.**
`spikeStyle:'starTube'` **clamps `tubeCount` to 8** and reads `tubeR`; both
foxgloves were authored at 13 and 22 with `tubeW`, a `penstemon` knob, so they
silently rendered as eight default-sized tubes. `bell` is what a foxglove is —
nodding inflated tubes with a pale throat, and it takes a real count.
`spikeStyle:'poker'` paints its lower 48% with `S.eye`, which is the Kniphofia
two-tone: an authored dark nectary colour turned *Euphorbia characias* into a
brown cattail, and the fix is to drop the `eye` so the head is one chartreuse
mass. And a `spike` whose stems should be clothed needs `stemLeaves` — without
it the spurge drew as a bare stalk over a basal skirt, which reads as an arrow
rather than a plant. Its cost is the reason to be sparing: 7 stems x 9
stem-leaves measured **503us**, rank 16 of 324 herbaceous species, and 5 x 6
measured 335us for no visible loss. All 24 sit between 87 and 335us against a
163us catalog median.
Browse resistance is DERIVED (`staticPlantRoles` — grass/sedge/fern/aromatic/
silver cues plus `BROWSE_RESIST_KEYS`), so the toxic ones with no texture cue
are named in that list rather than hand-writing `deerOk` onto the record.
`dev/europe2-review.html` covers all 33 exact choices in both renderer modes and
all four seasons; 396 sprite-edge checks, no painted edges, in each mode.
**European gaps, phase 3 (0.9.2):** 18 records and 14 cultivars — 596 base /
404 nested — finishing the audit's list. The first two waves added SPECIES;
this one adds the three things that were missing as whole LAYERS, which is why
they are worth naming separately: a garden is not only its border.
**The rockery and edging layer** did not exist at all — `Ajuga reptans`,
`Vinca minor`, `Lamium maculatum`, `Saxifraga × urbium`, `Iberis sempervirens`,
`Aubrieta deltoidea`, `Armeria maritima`, `Campanula poscharskyana` and
`Helianthemum nummularium`, i.e. the plants that edge a path, top a wall and
fill a gravel joint. **The woodland spring layer** was equally absent:
`Anemone nemorosa`, `Omphalodes verna`, `Hepatica nobilis`, `Symphytum
officinale`, `Myosotis sylvatica` and `Corydalis lutea`. And **Europe had
ZERO native water plants** against North America's six, so a European pond had
nothing to put in it: `Caltha palustris`, `Menyanthes trifoliata` and
`Iris pseudacorus`. Measured after: European native forbs 42 → 55, water
0 → 3, straight-mode families 74 → 90 at zone 5 and 81 → 98 at zone 7. Across
all three waves the European native forb palette went **27 → 55** and the
straight-mode family count **54 → 90**.
**The wood anemone is `type:'bulb'`**, which looks wrong and is not: it is a
true spring ephemeral that is up in March and gone by midsummer, and
`bulbEnvelope()` is exactly that shape. `Anemone blanda` was already filed the
same way and is the precedent the record copies.
**`Saxifraga × urbium` claims no wild range.** It is a garden hybrid of two
Pyrenean species, so it joins `BASE_HYBRID_KEYS` and drops out of both native
modes — the rule the phase-2 note states, applied to a plant that would
otherwise have padded the count it was measured by.
**The px-art trap, and it is the units table paying for itself again.** Two mats
were authored at `h:6` because the plants really are six inches, and both
clipped their own sprite box — measured **12 of 12 sprites touching the border**
across four seasons and three seeds, against **0 of 12** for every mat already
in the catalog, all of which sit at `h:8` or more. `h` is px-art and `heightIn`
is the truth, so the fix is `h:8` with `heightIn:6` kept: the card still reports
six inches and the drawing stops being cut off. Periwinkle needed its `matW` and
`shadowW` brought from 26 to 24 as well, which is the same lesson one knob over
— the mossphlox habit's mat is drawn in units the box does not scale with.
After: 384 sprite-edge checks, no painted edges, in BOTH renderer modes.
`Iris pseudacorus` and `Vinca minor` are European natives that behave badly in
North America, and both blurbs say so (they carried invasive cautions until the
filter was removed in 0.9.117).
**Cultivar depth (d)**: 24 of the 38 European herbaceous records carried no
selection at all, so the ones a European buyer actually meets went in —
Astrantia 'Hadspen Blood', Echinops 'Veitch's Blue', Geranium sanguineum
'Album' and 'Max Frei', Calamintha 'Blue Cloud', Iris sibirica 'Caesar's
Brother', Eryngium bourgatii 'Picos Blue', Knautia 'Mars Midget', Betonica
'Rosea', Sanguisorba 'Red Thunder', Deschampsia 'Bronzeschleier', Achillea
'Walther Funcke' and 'Summerwine', and Brunnera 'Looking Glass'.
All 18 new records cost 27-379us against a 157us catalog median, and
`node dev/wikipedia-links.js --verify` re-checked all 596 shipped articles:
every new one resolves, five through a redirect to a reclassified name
(*Anemonoides nemorosa*, *Anemone hepatica*, *Valeriana rubra*, *Menyanthes*,
*Cardoon*). `dev/europe3-review.html` covers all 32 exact choices.
What the audit has left is no longer a layer but a long tail: more cultivar
depth, and regional/ecotype metadata, which waits on region matching.
**Hedging trees and highbush blueberry (0.9.45).** Europe's woody palette had
no beech, hornbeam or yew -- the three plants its gardens are hedged and framed
with, and the clipped blocks a naturalistic planting is set against. Beech
(`europeanbeech` + Copper, 'Dawyck', 'Dawyck Purple', 'Purpurea Pendula') and
hornbeam (`europeanhornbeam` + 'Frans Fontaine', 'Fastigiata', with the native
`americanhornbeam`) each get a TREE record and a clipped-HEDGE record
(`beechhedge`, `hornbeamhedge`) in one family, the river-birch pattern: one
taxon, two renderers, so the duplicate-Latin allowlist names them. English yew
is its own family (`englishyewhedge`, `englishyewcone`, `irishyew`) rather than
chips on 'Yew', because a *Taxus baccata* hedge must not join a *Taxus × media*
one (`hedge:true` joins within a group). Its square hedge uses `fleck`, not
`needles`: the needles branch draws free sprays and cannot join into a block.
**A clipped beech or hornbeam keeps its dead leaves until spring**, so the
hedges' Winter `fol` is russet or tan, not absent -- the winter wall is why they
are planted. European straight-native woody plants: 17 -> 23.
**A joined hedge now stands at its real height on the fence scale.** The
connected-square branch draws the block at 0.76 x bodyH of the plant's drawn
height, so a hedge sized like any other shrub came out near 1 px an inch: a 6 ft
beech hedge barely topped a 3 ft coneflower and boxwood's 3 ft hedge stood at
half one. Every `hedge:true` record's `h` is set so the block lands on
`PX_PER_FT` (`boxwoodsquare` 42 -> 71, so existing boxwood hedges draw taller),
and a test pins it.
**Clipped shapes and hedges have leaves (0.9.175; `look.clipTex`, `CLIP_TEX`,
`drawClippedSurface`, draw.js).** A boxwood ball was a smooth shiny ellipse, a cone
flat stacked triangles, a column a glass capsule, and a hedge tile a smooth slab whose
thickness ran along the screen rather than the tiles, so an L-corner notched; beech and
hornbeam read as orange and mustard plastic, and a joined hedge got no snow. Now
`clipTex` names a recipe (box, beech, hornbeam, yew: leaf size, density, mottle,
new-growth colour, shoots, hedge thickness, stems at the foot, winter overrides).
Balls, cones and columns are solids of revolution (`clipRevolve`, `clipProfile`), seen
from above, leaves lit by the surface normal and mottled by a smooth noise
(`clipNoise`), the foot in shadow, snow a cap on what faces up. A hedge tile is boxes
on the TILE axes (`clipHedgeBoxes`, `clipBlock`): a centre and an arm toward each
neighbour the renderer's `hedgeDirs` names, so corners and tees join at any rotation;
lit top, lighter left face, darker right, a rounded shoulder, a darker foot, leaves
proud of the outline, shoots above the top in spring and summer, stems at the foot of
a tall one, and snow that joins across tiles. The light mottle repeats once per tile so
tiles meet without a seam. Leaves are batched by tone (`clipMarkPush`/`clipMarksFill`;
small shadowed ones are rects, which are much cheaper), and snow and new growth are
chosen by a HASH rather than the random stream, so leaves keep their places across the
seasons and snow moves nothing. Hedges are thicker (boxwood 22 in, beech and hornbeam
24, yew 26), and `plantDrawBelow` takes `clipBlockBelow` for the block's front corner.
Inkberry keeps `clip:true` (the bloom-calendar test wants it) and draws as a leafy
habit shrub (`look.leafyHabit`, `upright`, a slightly open base, small glossy leaves;
its cultivars round or mound). Several `h` were re-solved to stand at `heightIn`
(inkberry 62->53, boxwoodcolumn 58->75). Not done: the Taxus x media shapes and Irish
yew keep the `needles` branch. Bakes 0.3-1.0 ms against about 0.1 before; every other
plant's draw calls are unchanged (14,136 drawings compared).
`highbushblueberry` (*Vaccinium corymbosum*) is the first fruiting shrub of the
orchard set; its bells and berries sit ALONG the stems (`bloomStyle:'stemAxil'`,
no `fruitStyle`), since tip clusters read as a blue-flowered shrub. Cultivars:
'Bluecrop', 'Patriot', and the hybrids 'Northland', 'Top Hat', 'Pink
Lemonade' and the southern highbush 'Sunshine Blue'.
0.9.46 added the two North American counterparts: `americanbeech` (*Fagus
grandifolia*, North America only -- POWO now treats the Mexican beech as its
own species) in the beech family, whose European tree chip became 'European',
and `lowbushblueberry` (*Vaccinium angustifolium*), a 1 ft rhizomatous
groundcover for dry acid sand, in the blueberry family.
**0.9.47: dwarf conifers, corkscrew hazel, staghorn sumac.** Three opt-in
renderer features, each touching only plants that set it (8,560 other draws
compared byte-identical against 0.9.46): `coniferHabit:'bun'|'mat'`
(`drawConiferLow`; bird's nest spruce with `nest`, globe blue spruce, mugo pine
+ 'Mops', 'Golden Mop', creeping juniper + 'Wiltonii'/'Mother Lode') -- SHRUB
records so they reserve ground and cast no tree shade; foliage points out along
the GROUND (outward from the dome made hedgehogs), and `coniferGroundBelow`
reserves the reach in front of the tile. The dome outline is Bezier quarters
(`coniferDomePath`), because the test bounds probes read an arc as its whole
ellipse. `contorted` (twists per twig; Corylus 'Contorta') lays a sine across
the plain twig curve so leaves and catkins still sit on it. `fruitStyle:'cone'`
(staghorn sumac + 'Bailtiger'/Tiger Eyes, new Sumac family with fragrant
sumac) draws upright fruit heads sized to the plant.
**0.9.48: broadleaf crown habits (`look.crown`, `TREE_HABITS`,
`drawTreeHabit`, draw.js).** Every broadleaf tree drew one shape: an ellipse
of foliage blobs over five straight limbs fanned from the top of a bare trunk
(78 of 83 had the same crown proportions), and in winter every tree was the
same broom of five sticks with snow ovals floating over it. A habit names a
crown OUTLINE (a superellipse profile: widest point `p`, exponents `eLo`/`eHi`,
base width `lo`), where the scaffolds leave the trunk (`oLo`/`oHi`, or a
`leader` carrying laterals, or `tiers` of shelves) and how limbs bend (`bend`
+1 runs level then turns up, -1 climbs then turns out) and kink (`crook`).
**The limbs are built from the outside in**: twig tips are spread through the
outline (best of six candidates, rim-weighted), grouped by direction, and
joined back to the trunk through forks placed toward each group's centre, so
every limb ends inside the crown by construction (a test holds every tip inside
the outline). Widths follow a pipe model (`pipe`, 0.45-0.6). Foliage gathers in
clumps at the tips, each lit on its own upper-left and drawn shadow side first;
the blob BUDGET is the classic one. Winter adds a twig fringe, snow ridged along
the top of near-level limbs, and acorns/gumballs/pods on twigs instead of in the
crown box. Shipped on white oak (`spread`), sugar maple (`round`), American elm
(`vase`), sweetgum (`pyramid`), flowering dogwood (`layered`, two stems forked
low), honeylocust (`open`), and `column` on 'Crimschmidt', 'Barrett Cole' and
'Slender Silhouette'. **Cost, measured on the sprite-bake path (OffscreenCanvas
-> ImageBitmap), not a software canvas**: a stroke there costs by stroked
LENGTH, by curves over lines and per call (sixty short segments in one path
0.42ms, sixty long ones 1.03ms, the same sixty over ten calls 0.83ms). So in
leaf only scaffolds and first forks draw (`leafDepth`), limbs under `wOf(2.5)`
are straight lines in three strokes, wider ones one stroke per 1.6x step.
Summer bakes: maple and dogwood unchanged, the other four +0.15-0.35ms on
~1ms; winter 0.6 -> 1.1-1.6ms, about an old summer tree. The underwash is
soft-bounded (never boxier than an ellipse, rounded at its base) because a
boxy wash showed its straight edges between clumps. Every tree without a crown
draws byte-identical to 0.9.47 (7,456 draws), `?habit=0` (`TREE_HABIT.on`)
restores the classic drawing call for call (a test), and `dev/tree-habit-review.html`
shows each habit tree before/after in four seasons plus a garden-scale lineup.
**0.9.49: every broadleaf tree has a crown** (83 species; weeping cultivars keep
their own armature, since `treeHabitOf` refuses `weep`). Three more habits:
`oval` (upright, taller than wide: tuliptree, red maple, pear, hickory),
`dome` (dense to near the ground on low sweeping limbs: the beeches) and
`orchard` (open centre on a short trunk: the stone and pome fruit).
`look.habit` is a partial override merged over the named habit (once per look
object, WeakMap) so a silver maple is a vase without the elm's weeping rim;
a cultivar's look replaces its species' `habit` wholesale, which is why
'Princeton Sentry' carries `habit:{}` to shed ginkgo's tweaks. **Multi-stem
trees** (`look.stems`, or the classic `trunks>1`; leaders and tiers keep one
trunk) send each stem up from a shared root flare, ordered across the base so
the left stem carries the left of the crown, rising `stemRise` of the way to
its tips but only `stemSplay` of the way out -- drawn straight to their tips,
two stems made a slingshot. A pale trunk (luminance > 0.55) gets darker twigs,
mixed toward its own bark marks, because a paper birch drawn white to the tips
read as a ghost; `barkStripe` draws six marks across the trunk. An evergreen in
snow carries it on the tops of its upper, inner clumps rather than as the
classic floating ovals. Palo verde's `twigCanopy` draws its green fringe in
every season with every limb visible; smoketree's haze rides `alongLimb`.
Measured on the bake path over all 83 (min of three runs, eight bakes each):
summer median 1.11 -> 1.19ms, 21 trees cheaper than before, max 2.11 -> 2.22;
winter median 0.70 -> 1.02ms, the giants (cottonwood, elm, white oak, silver
maple) reaching ~1.8-2.2ms because their limbs are long, which is the feature.
Shortening their twig fringe was measured and moved nothing, so it is not
there. 5,448 real-pixel renders of all 227 non-weeping tree choices (four
seasons, three ages, two seeds) stay inside their sprite boxes, min margin 6px.
**0.9.50: fall colour as a mosaic (`look.fallMix`).** A crown used to turn one
flat colour; now each foliage clump takes the species' own `sea.Fall.fol` or
one of its companions. It lives in `look`, not `sea`, because `sea` values are
hex strings by contract (plants.test.js). The choice is a slow wave across the
crown (0.68) plus chance (0.32) on its own seeded stream, so colours come in
PATCHES, a maple turning one side before the other, rather than as confetti;
the species' own colour holds 40% of the crown and the companions share the
rest in palette order, which is why each palette is written as a gradient
outward from the fall colour (sugar maple orange -> gold, red-orange, red;
sweetgum burgundy -> purple, red, orange, gold; ginkgo nearly uniform; a late-
green yellow-green in the tuliptree's). 71 deciduous species carry one, the
evergreens and the leafless palo verde none (a test derives "turns colour"
from the summer->fall warmth and holds the two sets equal), and 14 cultivars
whose colour is another family carry their own ('Sango-kaku' gold, 'Forest
Pansy' purple-red, the copper beeches). A cultivar that only changes its fall
`fol` inherits its species' companions, which suits the red maples. A colour
is free and a shape is not: the same canvas calls, bake times within noise.
Habit trees only; the weeping cultivars' classic armature is untouched, and
every draw outside fall is byte-identical to 0.9.49.
**0.9.51: shrubs too.** The picker is now one function, `fallColourPicker`
(draw.js), shared by the tree crown, the `bush` form's shaped leaves (the
`a2||pinnate||exposed` path, so pinnate elders and sumacs as well) and the
`hydrangea` form's big leaves; it takes the plant's centre and half-extent so
a patch is the same share of a shrub as of an oak. The tree output is
byte-identical through the refactor (8,648 draws). 47 shrubs carry a palette
(fothergilla's gold, red and burgundy on one plant; oakleaf hydrangea's
crimson, orange and purple among the burgundy) and 9 cultivars their own (the
purple ninebarks, 'Eva', 'Alexandra', 'Royal Purple'). Clipped forms take
none: a hedge is a few large fills, and the classic ellipse path is left
alone. The palette test covers every form that can show one and refuses one
anywhere else. Shrub leaves are small, so the mosaic reads more quietly than
on a crown; bake times within noise.
**0.9.52: leaf texture (`look.texture`, `TREE_TEXTURES`).** The legacy blob
sizes (`leafW`/`leafN`) followed no rule: river birch, one of the finest-
textured trees, drew some of the BIGGEST masses in the catalog (0.176 of the
crown's half-width) and black walnut some of the smallest (0.093). Every tree
now names a class -- fine (birches, honeylocust, Japanese maple, olive),
medfine (hornbeams, serviceberry, crabapple, pecan, walnut), medium (oaks,
maples, elm, most), coarse (magnolias, pawpaw, fig, basswood, buckeye,
chestnuts, tuliptree) -- and a habit tree sizes its masses from it: `rel`, the
radius as a share of the crown half-width, and `cover`, the share of the
outline the blobs cover together, give the COUNT (cover x the habit's outline
area, cached on the habit as `_area`, / blob area), so fine means many small
masses with sky between and coarse fewer, bigger, bolder ones. Tuned so the
catalog total held (5,859 blobs against 6,129); measured on the bake path the
summer total over all 83 went 104.3 -> 101.7ms, fine trees ~+0.2ms each and
coarse ~-0.2ms. `contrast` scales the light/shade swing, `wash` thins a fine
crown's underwash, `droop` lays coarse masses near level, `aspect` rounds fine
tufts and flattens coarse leaves. `leafW`/`leafN` still drive the classic path
and `?habit=0`. A test holds the direction (finer = more AND smaller, on one
crown with only the class changed); 5,448 pixel renders stay in their boxes;
every non-tree plant and every bare-season tree is byte-identical to 0.9.51.
There is no catalpa in the catalog.
**0.9.53: bark (`look.barkStyle`, `BARK_STYLES`, `drawBark`) and root flare
(`look.flare`).** Bark marks are laid out on the trunk as a CYLINDER: `s` up
the trunk, `th` round it, landing at sin(th) of the half-width, so furrows
crowd toward the edges -- the cue that makes a trunk read round. Styles:
furrowed and interlaced (weaving into diamonds: elm, walnut, pecan, olive),
plated and longplated (alligator blocks: persimmon, black gum, dogwood, white
oak; long plates: sugar maple), shaggy (strips curling off the flanks:
shagbark, silver maple), lenticel (pale bands: cherries, plums, tree lilac),
birch (black dashes and branch-scar chevrons on white), peeling (river birch
curls), fluted (musclewood), warty (hackberry), smooth (beech, magnolias,
citrus: no marks). Multi-stem trees mark each stem, sampled off its depth-0
segment. `barkStripe` is still read, as the crack colour when it is darker
than the bark and the ridge colour when lighter -- which is why a cherry's
lenticels come out pale and a paper birch's dark. Marks are three to four
strokes a tree on their own seeded stream, drawn after the limbs and before
the highlight; the old three dashes are gone. The flare is four trunk points
swelling into the ground below the lowest limb (default 1.32x, up to 1.65x on
beech, white and bur oak, elm, cottonwood). Winter bake total over all 83:
96.1 -> 98.6ms. Tests hold every tree to a known style and bark to strokes
only (no fill or ellipse, where foliage, fruit and snow live); every non-tree
plant is byte-identical to 0.9.52. Bark only shows zoomed in: a white oak's
trunk is ~26 draw units wide at maturity.
**0.9.54: the weeping cultivars join the habit system** (`crown:'weeping'`).
They had stayed on the 0.9.44 classic weeping armature, so they missed the
crowns, fall mosaic, texture and bark. `treeHabitOf` now admits a `weep` look
only when it names the weeping habit, which a test requires of every weeper.
Three rules make it weep. **Forks sit on a dome** (`domeDrop`): highest over
the trunk, falling away to the rim, so limbs climb from the trunk (or the
graft: each weeper sets its own `oLo`/`oHi`) into a mound and pour off it --
reaching straight out made level coat-hanger arms, and climbing outward made
an M with a notch over the trunk. **A falling strand arcs over before it
drops** (`arch`: its control point lifted above the fork). **Foliage hangs**:
`curtain` of each tip's blobs are laid down its strand with the long axis
vertical, the rest clumped at the end; `coverMul` 1.5 makes the veil denser
than a crown's clumps, and `vPow` 1.8 pulls the tips down toward the skirt so
the strands run nearly to the ground (the older flowers-hang-low test holds
it). A weeper's tips carry the arch, so `alongLimb` puts blossom and fruit ON
the curve (other trees keep the straight interpolation, byte-identical).
Laceleaf maples are low cascading mounds, 'Snow Fountains' a narrow fountain,
Weeping Higan an umbrella on a tall trunk, 'Purpurea Pendula' and 'Covey'
domes on their graft. Bakes 0.74-1.74ms; 360 pixel renders in their boxes;
everything but the six weepers is byte-identical to 0.9.53 (8,600 draws).
**0.9.55: broad columnar (`crown:'broadcolumn'`).** The upright-but-not-narrow
selections had borrowed their species' habit: 'Fastigiata' hornbeam,
'Green Mountain' and 'Legacy' sugar maples, 'Jeffersred', 'Frank Jr.',
'Tupelo Tower', 'Shishigashira', 'Jim Wilson' sweetbay, 'Robin Hill',
'Jane'. The habit is a central leader (`leader` 0.94) carrying limbs that
climb steeply all the way up (`ascend` 1.1, against the column's 1.6) into a
flame-shaped crown (`eHi` 1.45). Its width is the point and was measured, not
guessed: the first cut at `w` 0.48 drew 'Fastigiata' broader than its own
species' oval (0.42), so it is 0.40 and a test holds it inside the oval and
round widths and outside the column's. Leader habits keep one trunk, so the
multi-stem 'Jane' and 'Jim Wilson' (sold single-trunked) draw on one. Each
cultivar carries `habit:{}` to shed its species' tweaks -- 'Shishigashira'
also lost a stale crown:'oval' further along its own look, where a duplicate
key would have silently won. Chosen from the catalog by spread/height against
the species plus the notes; 'Princeton' elm stays a vase and 'Skyline' and
'Espresso' stay open, those habits being what makes each that tree. 600
pixel renders in their boxes; everything else byte-identical to 0.9.54.
**0.9.56: trees leaf out through spring (`treeLeafOut`, `treeLeafStage`,
`leafStageNow`, world.js; `LEAF_OUT`, `LEAF_STAGES`, `LEAF_FULL`).** Leaves were
authored once per season, so 34 trees stood in full summer leaf on March 1
(oaks, walnuts, hickories) and 14 authored as blossom on bare wood (redbud, the
cherries, plums, peach, crabapple, the magnolias, serviceberry, dogwood) stood
bare from the end of their bloom until June 1, then everything darkened in one
step on the turn to Summer. Leaf-out is now a ramp in days of the year: bud
break at `s`, full leaf at `f`, then the new leaves darken to the summer colour
by the end of May, so the Summer turn changes nothing. The timing is read off
`phen`, which already orders trees the way they leaf out (cool: maples,
birches, fruit trees, ~Apr 4 to Apr 27; mid: oaks, beeches, gums, ~Apr 16 to
May 10; warm: walnuts, hickories, honeylocust, persimmons, ~Apr 26 to May 19);
a tree whose Spring is `bloom` without `fol` leafs out as its bloom passes its
peak. No new data: a tree with no Spring `fol` takes its Summer one, fresher;
the first leaves are paler still (a purple or gold one is lightened instead).
Evergreens (GREEN Winter `fol`) and a tree with no Summer `fol` have none; a bur
oak's held tan leaves are not green, so it still leafs out.
**Stages, not a level** (0 bare, 1-3 emerging, 4 full, 5-6 darkening): the
sprite key carries `|L<stage>` for a deciduous tree in Spring
(`rec.leafOut`, baked in `bakePlantKeyParts`; `leafStageForFrame` memoises one
answer per species per frame, as bloom does), and the procedural path is
quantised too, so the two agree and `shade`'s unbounded cache only ever sees a
short list of colours. drawPlant's new last argument `leafStage` is passed only
by the garden (`drawPlantMaybeCached`, `makePlantSprite`, `aheadBakePlant`);
undefined draws the season as authored, so the library, tray, guide and
review pages are untouched (8,648 draws byte-identical). In `drawTreeHabit`,
`leafAmt` below 1 draws the crown see-through -- every limb and the twig
fringe, as in winter -- with clumps shrunk at the twig tips, the inner fill
blobs drawn by a golden-ratio share and the underwash last. **Sizes and which
shapes draw depend on the stage; the random streams never do** (the fill loop
computes rot and tone before deciding to draw), so a tree keeps its shape from
stage to stage, and stage 4 with an authored spring colour is the authored
tree call for call (a test). Only the habit path leafs out; `?habit=0` draws
as before. Cost: an emerging stage bakes like a winter tree (median 2.3-2.5ms
on the bake path against 2.0 summer and 2.3 winter, same harness), about six
bakes a tree a year; `dev/ff-bench.cjs` on a 36-tree garden held through two
years: spring fast-forward 0.9-1.1 -> 1.4-1.6 bakes and 4.25-4.31 ->
4.48-4.57ms a frame, other seasons and cache size unchanged, no drift. 3,232
pixel renders of the 202 leaf-out trees stay in their boxes (min margin 8px).
`leafSheet([...])` in `dev/tree-habit-review.html` draws a tree March to June.
Skip to Spring lands on March 1, so it now shows the deciduous trees bare.
**0.9.57: tree blossom (`drawTreeBlossom`, `TB_SHAPES`, `TB_FLORETS`, draw.js;
`look.bloomStyle` on trees).** A habit tree in bloom drew 10-40 single florets,
so a redbud in full bloom was a few pink specks and an apple's blossom vanished
in its leaves. Blossom now comes in SITES, as many as the crown has room for:
`flowerN` is a DENSITY against 30 (crown area from the habit, `crown.area`,
the leaf-texture idea), so a cherry is smothered and a walnut is not.
`look.bloomStyle` shapes a site in the shrubs' vocabulary: `cluster` (default,
a loose truss), `panicle` (upright cone: tree lilac, buckeye, chestnuts,
loquat), `pendantRaceme` (hanging chain: yellowwood, basswood, sourwood,
fringetree, macadamia), and `catkin` (walnuts, hickory, pecan, mulberry),
drawn as ONE stroke per tassel because 360 tiny ellipses cost 1.7ms. A tree
naming a `flowerShape` draws one flower a site: dogwood `star` (four bracts),
the magnolias `magnolia`, tuliptree `cup`, pomegranate and desert willow
`trumpet`. The three shapes trees use are re-laid in `TB_SHAPES` from
drawShrubFlower's own geometry and batched by tone, because drawShrubFlower
fills every petal separately (24 magnolias were 3ms); shrubs still use it.
On BARE wood (`bare`, 0..1: no leaves yet, or leaves still coming out, or a
twig canopy) a site is strung along a twig over a soft WASH of the bloom
colour, one ellipse per twig (not per site: the overlaps are what a union
costs, and 170 sites cost 1ms), two layers for a soft edge, fainter on a
sparse bloomer whose twigs are far apart; in leaf a site sits on top of a
clump. A weeper's sites are pulled down the hanging part of each strand. Sites
are clamped inside `crown.hw` (and racemes above the ground), which is what
keeps 3,540 pixel renders of the 182 blooming trees in their boxes (min margin
7px). Florets batch into three light tones, one fill each, highlights only on
the lit side. Own seeded stream, and **each site draws its florets right
after itself**, so a rising bloom adds sites without moving a floret (a test;
drawing them after all the sites moved every floret whenever the count did).
Capped at 360 florets / 24 shaped flowers a tree: the big nut and shade trees
asked for up to 1,400, 7ms a bake for nothing visible at garden scale. Cost:
bloom adds a median 0.5ms to a bake (90th percentile 1.6, worst 3.5 basswood),
paid only on bloom-stage bakes; `dev/ff-bench.cjs` on the 36-tree garden shows
no change in fast-forward. Everything but a habit tree in bloom draws call for
call as in 0.9.56 (16,890 draws); smoketree's smoke and `?habit=0` keep the old
pass. `bloomSheet([...])` in `dev/tree-habit-review.html` shows trees at peak.
**0.9.58: trees drop their leaves through late fall (`lo.drop`, `LEAF_DROP`,
`treeDropStage`, world.js; `dropping` in `drawTreeHabit`; `drawFallenLeaves`,
draw.js).** Fall colour stood whole until December 1, then every crown went bare
at once. Leaf drop is leaf-out's mirror on the same machinery: the garden passes
a drop stage in Fall (LEAF_FULL in full colour down to 0 bare, so stage 4 is the
authored fall tree call for call and the turn to Winter changes nothing), the
sprite key carries `|L<stage>` (`rec.leafOut` now also for a Fall tree with a
drop; `leafStageForFrame` memoises per frame AND season), and `aheadBakePlant`
asks for the Fall stage at the turn. Timing is `phen` again, and it fits: the
late leafers (walnuts, honeylocust, coffeetree, persimmons) are bare first, Oct
15 to Nov 13; maples, birches and fruit trees Oct 23 to Nov 21; oaks, beeches
and sweetgum last, Nov 2 to Nov 28. A tree that HOLDS its leaves (non-green
Winter `fol`: bur oak, 'Crimschmidt') has `drop:null` and keeps them. A thinning
crown does not shrink back into tufts the way an emerging one grows: whole leaf
masses go, by a golden-ratio walk weighted by a phase per clump so clumps go
bare patchily, the inner fill first, each mass keeping its place and COLOUR.
**The fall colour picker has its own random stream**, so a mass that is skipped
must still ask it for its colour, or every mass after it is recoloured from
stage to stage (a test; the first cut did exactly that). What has fallen lies
under the tree in its fall colours (`drawFallenLeaves`, up to `FALLEN_MAX` 60
small leaves inside 0.62 of the ground shadow, one fill a colour, fixed draws
per leaf so the litter only grows). A drop-stage bake costs what a full fall
bake does (median 2.3-2.5ms against 2.3); 4,800 pixel renders of the 200 trees
that drop stay in their boxes (min margin 8px); every default draw is
byte-identical to 0.9.57 (17,296). `dev/ff-bench.cjs` on the 36-tree garden:
late-fall fast-forward 0 -> 1.2 bakes and ~4.3 -> 5.8ms a frame, other seasons
unchanged. `dropSheet([...])` in `dev/tree-habit-review.html` draws a tree
September to December. Shrubs do not leaf out or drop yet (see the backlog).
**0.9.210: crowns built of each tree's own leaves (`TREE_LEAF`, `TREE_LEAF_FORMS`,
`treeLeafOf`, `tlPush`, `drawTreeLeaves`, draw.js; `TREE_LEAF_GENUS`,
`TREE_LEAF_SPECIES`, plants.js).** A habit tree's leaf masses were smooth ovals,
one fill each, so an oak, a maple and a willow were the same balloons in
different greens (Kevin, from a mock: "Build for all trees"). Each mass is now a
clump of the tree's leaves: the old oval, smaller and darker (`TL_BASE` by
texture, `BODY` tones down), and over it leaves scattered through the clump,
hanging from their twigs every which way, lit by where they sit in it (`LIT`),
the ones near its edge reaching past it so the outline is leafy. A willow's masses
hang strands of narrow leaves instead (`willow`: strands, stroked, some leaves
silver). 24 forms: plain outlines as two curves (`q2`: oval, ovate, obovate,
round, lance), lobed ones as mirrored quadratic sides (`quad`: oak, heart) or
closed polygons (`poly`: red oak's points, chinkapin's and the chestnuts' teeth,
seven palmate variants from `tlStar` for the maples, sweetgum, fig, hawthorn and
the buckeye's leaflets, tuliptree's saddle, ginkgo's fan, walnut and hickory's
pinnate leaf, the honeylocust's frond, the hollies' spines). Which one is read
from the GENUS (all 100 trees), with a species table for the exceptions and
`look.treeLeaf` for a record; a value is a form and words (`gloss`, `flutter`,
`droop`, `size=`, `under:#hex` for a pale or rusty underside at a clump's lower
edge, `silver:#hex`). Hybrid marks are dropped before the lookup, so Acer ×
freemanii is 'Acer freemanii'. A test holds every tree to a listed leaf.
Three rules keep it a drawing of the same tree, each with a test that a
deliberate break fails: **the masses are where they were** (drawTreeHabit's
streams, positions, colours, fall palette and drop order are untouched;
`blob()` hands each mass to `tlPush` with a layer, 0 for the inner fill, 1 and 2
for the tip clumps by light rank, and `drawTreeLeaves` draws them after);
**a mass keeps its leaves through spring and fall** (its stream, `tlRnd`, is
seeded by its place, and how many leaves it gets comes from the crown's whole
budget of masses, `nLeaf`, not the number drawn: a leaf still up at a drop stage
is where it was in full colour); and **each tip stays within `REACH` (1.2) of its
mass's oval**, the oval every sprite box was built round (the box test passes
for every tree and cultivar). Cost is held three ways: a form's leaf `budget`
for the whole tree (leaves grow by 1/sqrt of the share when a big crown spreads
it thin), fills a path per colour and tone in three layers, and the detail
follows the leaf's size on the device (`ctx.getTransform()`): under `LOD_PX`
(10) a lobed leaf is its plain `lo` outline, and under `MIN_PX` (2), a library
thumbnail or a far zoom, the masses are the old ovals, call for call (a test).
`?treeleaf=0` (`TREE_LEAF.on`) draws the old crowns. Bake cost per tree on the
sprite path (headless Chrome, software raster, 100 trees x summer and fall,
interleaved min of rounds, before -> after): at 40% median 1.0 -> 1.7ms (total
x1.53), at 100% 1.1 -> 2.2ms (x1.93, worst chinkapin oak 4.0ms), at 200% 1.2 ->
2.3ms (x1.96, worst white oak 5.6ms). On the 131-tree estate test garden: opening
2.2-2.5s either way, sprite memory unchanged (13.6MB), sharp after a zoom to 100%
0.33-0.37 -> 0.41-0.42s, other zooms unchanged; Firefox stayed accelerated for
all 1,946 frames at the same rates as the build before (pan 42.3 vs 41.8fps,
fast-forward 35.5 vs 35.2); `webkit-check` clean. `dev/tree-leaf-review.html`
draws every tree before and after at a sprite's device scale
(`?group=Oaks|Maples|...|All&season=&scale=0.4|1|2&cmp=0&only=&per=`, `?bench=1`).
Known: a sprite re-baked across `LOD_PX` swaps lobed outlines for plain ones,
a change of detail a zoom can show. Nothing was checked on a device.
**0.9.211: a fuller honeylocust, and trees lean less in the wind.** The
honeylocust's crown read as thin under 0.9.210's leaves (the `open` habit lays small
separate sprays with no inner fill), so it takes `habit:{coverMul:1.6, clusterR:0.07,
fill:0.25, tips:40}` and its genus leaf is `frond size=1.3`: more and bigger fronds and
some inner masses, still with limbs and sky through it. A bigger `clusterR` (0.085)
piled clumps against the crown outline, which `blob()` clamps to, and drew a straight
side. A bake costs about what it did: 3.6-3.9 -> 3.5-4.3ms (headless Chrome, 40-200%). **The wind**
(`WIND`, `windShare`, draw.js; `rec.sw`): the sprite blit shears every plant by
`sway*0.05` of its height, so a tree's top swung further than anything else; a tree
(`type:'tree'`, conifers and palms included) now takes `WIND.tree` (0.7) of it.
drawPlant scales the sway it is handed (a tree drawn live), and `bakePlantKeyParts`
puts the share on the scene record for the blit (`bs` in drawPlantMaybeCached, and the
erase ghost). **How far plants lean costs nothing**: a sheared blit is a resampling blit
at any angle, so only no wind at all is cheaper (rejected in 0.9.x, see the
plant-blit-bench note), and the 30fps idle cadence is for the wind whatever its size.
Note the two paths never matched: a habit tree drawn live leans a fixed 4.2 units at
the top (`-sway*4.2/H`), a cached one 5% (now 3.5%) of its height.
**0.9.59: conifer trees built in the round (`drawConiferTree`, `CONIFER_FORMS`,
`CONIFER_HABIT`, draw.js), and an evergreen catalog audit.** The first conifer
renderer drew every tree flat -- lozenge plates left and right of a pole, the
trunk stroked over the whole height -- so spruce, hemlock and fir were one
ladder in different colours and a scale-leaved tree was a pale triangle with
leaves stuck on. Every conifer TREE (all habits but `bun`/`mat`) now builds
whorls of limbs at real azimuths, projected with a slight look-down
(`CONIFER_TILT` 0.30): a limb toward the viewer drops down the screen, one
away sits behind the trunk, and everything is depth-sorted (dark interior,
back limbs and foliage, trunk, front). Foliage comes in four kinds, named per
habit in `CONIFER_FORMS`: `slab` (spruce, `fir`, `hemlock`: a plate per limb,
lit top face over a dark thickness with a needle fringe on its downward edges,
split into overlapping sprays on long limbs), `puff` (pine; true cedar with
`cover`/`flat` makes flat tufted shelves: spiky needle brushes, open interior,
limbs and trunk visible), `fan` (scale foliage: upright sprays SCATTERED over
the crown surface, not laid in whorls -- rows read as a pine cone; `fanRows`
opts back in), and `drape` (weeping: limbs arch out and fall, ragged strands
hang most of the way to the ground under them, pine tufts as chains of
brushes). New habits `fir` and `hemlock` fall back to spruce in the old path.
Spring draws the summer needles with the SPRING colour on the plate tips (new
growth), with the same shapes as summer (a test); winter lays snow on the top
faces. Optional look fields: `profile` (a broadleaf-style crown outline, for
mature flat-topped pines and cedar of Lebanon), `barkTop` (a trunk that
changes colour upward: Scots pine), `hang` (Norway/Douglas fir branchlets),
`barkStyle` on pines. A dense crown draws its trunk only up into the skirt.
`coniferTreeDims` is shared by the drawing and `coniferTreeBelow` (the sprite
reserve below the tile, front skirts and weeping strands), and `lim` keeps
every item inside the box plantDrawBox guarantees. `?conifer=0` restores the
old drawing call for call (8,976 draws compared against 0.9.58, every
non-conifer identical); `treeLeafOut` now returns null for any EVERGREEN
conifer, since blue and gold ones read as "not green in winter" and churned
leaf-stage sprite keys for nothing (a deciduous one opts back in: Nov 2026,
below). Cost: 1.4-3.0ms a bake against 1.0-2.2 old and
1.2-2.6 for the broadleaf habit trees; a test caps a conifer at 460 fills. On
a 21-conifer garden `dev/ff-bench.cjs` reads 6.9 vs 7.4ms a frame on sprites
and 74.9 vs 76.6 procedural (new vs `--query conifer=0`, a flag added for this).
`dev/conifer-review.html` shows every conifer before/after in four seasons,
takes `?sheet=<refs|group|all>&seasons=&cell=&per=&arm=&growth=` for a
headless screenshot, `?ov=key:field=value|...` to try a look without editing
plants.js, and `?bench=all` for bake cost. The audit
(`docs/plant-data/evergreen-audit.md`) added 20 species -- Douglas, Fraser
fir; Austrian, Scots, Japanese black, ponderosa pine; Italian cypress, incense
cedar, western red cedar, cryptomeria, Rocky Mountain juniper, cedar of
Lebanon; and the broadleaf evergreens Southern magnolia, live oak, holm oak,
American, English and 'Nellie R. Stevens' holly, bay laurel, strawberry tree
-- and 21 cultivars (635 base / 487 nested).
**Nov 2026, the evergreen audit's Tier 2, and deciduous conifers (`look.deciduous`).**
Tier 2 and its "More cultivars" row shipped whole: Korean, balsam and Nordmann
fir; loblolly, red, pinyon, lacebark and Japanese white pine; oriental and
white spruce; the green Atlas cedar; Atlantic white cedar, Lawson and Monterey
cypress, the Alaska cedar species; giant sequoia and coast redwood; coast live
oak, cork oak, Carolina cherry laurel, topal holly and California bay; and 23
cultivars. Every figure's source is in `docs/plant-data/evergreen-sources.json`
and the audit has a dated section. New family cards: **Redwood** (giant
sequoia, coast redwood, dawn redwood) and **Larch**. Nordmann fir and oriental
spruce are recorded as Asian: the Caucasus is Asia-Temperate in the botanical
regions, so neither is a European native. Monterey cypress is in with its
Cal-IPC Limited rating in its blurb; topal holly is a natural hybrid, so it
carries its wild range and `provenance:'hybrid'`. **A deciduous conifer
(tamarack, European larch, dawn redwood, and bald cypress, which now opts in)
says `look.deciduous`**, and that is the whole switch: `treeLeafOut` gives it
the broadleaf cycle (needles out through spring, down through late fall, by
`phen`), the garden hands drawPlant its stage, and drawPlant hands
`drawConiferTree` a `leafAmt` and `dropping`. Coming out, every spray is drawn
in its place but small (`ctx.scale` about the spray, 0.3 to 1) in the stage's
colour, over the bare-twig haze; coming down, whole sprays go by a golden-ratio
walk with a little spatial wave and the rest keep place and colour, onto
`drawFallenLeaves` under the tree. **A spray is laid out the same at every
stage** -- the scale is on the canvas, and a fallen spray is painted into
`CF_NULL`, a context that draws nothing, so the shared random stream is spent
the same and nothing jumps between stages (a test holds a later stage's sprays
to be a subset of an earlier one's, path for path). A deciduous conifer's spring
is all new needles (no summer-coloured body under spring tips), and a bare one's
winter snow lies along its front limbs instead of where the plates would be:
the old code floated bald cypress's snow in the air. With no conifer opting in
the renderer change drew all 31,054 hashed drawings (every species and cultivar,
four seasons, two seeds, two growths, and every woody plant at every leaf stage)
call for call as before; with the data, only bald cypress and its two cultivars
changed, in spring, winter and at their stages. The larches use the `pine` kind
with short soft needles (brushes along level limbs, bare limbs in winter); dawn
redwood the `cedar` kind, dense. Lacebark pine brought one opt-in bark style,
`patchwork` (broad pale strokes across the grain; strokes only, as the bark test
requires). Costs, headless Chrome on the bake path: new conifers 1.3-3.4ms a
bake against the existing tree conifers' 1.2-3.4 (dawn redwood the 3.4); the
broadleaf additions 0.9-2.1 against 0.9-2.5; a staged deciduous conifer never
more than its full drawing. `dev/conifer-review.html` gained Tier 2 groups and
`?check=<group|refs|tier2>`, the real-pixel sprite-edge check (four seasons,
three seeds, two growths, and every leaf stage of a deciduous conifer): 1,296
sprites, none touching an edge. `leafSheet`/`dropSheet` in
`dev/tree-habit-review.html` draw a deciduous conifer through spring and fall,
since they ask `treeLeafOut`. Approximations left (the audit lists them): the
scale habit's dark interior cone shows on the broader cypresses, as it already
did on Arizona cypress; a lacebark pine is drawn on one trunk; a columnar pine
('Fastigiata') is still wider than a true column, because pine brushes are sized
by needle length; and bald cypress drops with the other `warm` trees, a week or
two early for it. **`look.sprayUp`** (0..1, the `scale` habit, opt-in) holds the
sprays upright and tight: narrower, taller (less so near the top, which the
sprite box holds) and turned toward vertical. With a crown `profile` that comes
to a point it made the Italian cypress a flame-tipped pencil (0.8), and it
stands the incense cedar's sprays on edge (0.6); every other drawing hashed the
same.
**0.9.137: conifers whose shape follows their age, the rest of the evergreen
audit's stretch list, and trunked palms (`look.aged`, `drawPalm`).** Six
existing conifers were redrawn as the sources describe them, and the audit's
Tier 3 went in: Italian stone pine, Japanese umbrella pine, monkey puzzle and
four palms (884 base records to 891). Figures and shape citations are in
`docs/plant-data/evergreen-sources.json`, the account in the audit's dated
section. Every option below is opt-in: the whole catalog hashed call for call
before and after (32,638 drawings, leaf stages included), and only the trees
named changed.
**`look.aged`** (`coniferAgedLook`, draw.js): a pine or a cedar of Lebanon is a
cone young and a different tree old, so the record's own look is the young
tree and `aged` the old one. As growth runs from `aged.start` (0.3) to full,
each numeric field blends from the young value (the record's, else
`CONIFER_AGE_DEF`, else the habit table's) to the aged one, an aged `profile`
fades in over the young taper (`profileMix`, read by `coniferTreeDims.hwAt`),
`leaders` is a count taken whole with `leaderSplay` blending from nothing, a
string (a ponderosa's bark) switches at half age, and the dark interior's
`massA` steps in at half age, since blended it is a grey haze over the crown.
`drawConiferTree` and `coniferTreeBelow` both resolve the look first, so the
drawing and its sprite box agree at every age; it is cached per look object
and age, so a test that mutates an aged look must use a fresh object. An
Established tree and every preview is the old tree; Today shows a young
planting young. `aged.start` is not `from`, which the puff kind already uses
for a limb's bare fraction. A cultivar of another shape opts out with
`aged:null` (Scots pine 'Fastigiata').
**`leaders`/`leaderSplay`/`forkAt`**: the trunk divides at `forkAt` of the crown
(negative is below the crown base: the stone pine's fork) into leaders spread
`leaderSplay` of the width; a limb above the fork leaves the leader on its own
side, shortened by how far that leader already stands out, and each leader
gets its own top (a cedar's nod shrunk to the crown, not the tier gap). Also
`whorlJitter` (the tier-height jitter, 0.5 being the old one), `limbRise` (a
limb climbing a share of its length, less toward the top) and `limbCurve` (the
limb stroked through the curve its tufts are laid along, so an open pine's
brushes sit on it). Slab `branchlets` hang short strands under each plate
(Douglas fir) and `coneStyle:'bract'` is its cone. `sprayStyle:'rope'`
(`cfRope`) draws scale foliage as cords drooping at the tip (cryptomeria), at
1.5 times the spray count so the ropes cover the dark core. The `sweep` habit
(drape kind, `hideTrunk`) is western red cedar: limbs that dip and turn up
(`limbJ`), short curtains of hanging sprays (`strandLen`, in tier gaps, each a
`cfStrandSet` of three strands in one fill: one wide strand read as a paper
panel, and more strands broke the 460-fill budget) over a `buttress`ed foot.
`tuftStyle:'whorl'` (`cfWhorl`) ends a puff's shoots in umbrella-rib needle
whorls (umbrella pine). The `araucaria` habit is a new kind, `rope`: no foliage
hung on the limbs, each limb is the foliage, a serrated rope of scale leaves
with rope branchlets, two fills a limb (monkey puzzle). `branchlets` and
`tuftStyle` are also forb look keys of their own; only the conifer renderer
reads these meanings.
**Palms (`form:'palm'`, `drawPalm`, `palmTrunk`, `palmSkirt`, `palmBelow`,
`palmGeom`).** Saw palmetto's `fanpalm` draws low fans flat on the screen; a
crown in the air is built in the round. Each frond is placed in three
dimensions in a golden-angle spiral, young fronds upright and old ones
drooping (`phiTop`/`phiLow`), and projected with `CONIFER_TILT`: a petiole
bowing out to a fan spread in the plane of the petiole and the level line
across it, so a frond facing the viewer shows a broad fan and one facing
sideways is nearly edge on. The fan is joined to `split` of its radius and
divided into `segments` beyond, tips sagging (`segSag`); `bladeDroop` bends it
off the petiole (a costapalmate cabbage palmetto arches hard). Two fills a
frond, back to front round each trunk. `trunks`/`clumpW`/`lean` cluster and
lean several trunks (Mediterranean fan palm), `trunkStyle` is fiber, boots,
ringed or smooth, `skirt` hangs a petticoat of dead fronds (California fan
palm), `deadFrac` hangs brown fronds under the crown, `threads` draws a
Washingtonia's filaments, and flowers or fruit hang out on arching stalks
(`inflor`, `inflorLen`, `inflorHang`). Everything stays inside the box
plantDrawBox guarantees (`lim`, and the crown kept under the box's top);
`palmBelow` joins `plantDrawBelow`. A palm keeps its fronds (`treeLeafOut`
returns null for it whatever its colour), is `architectural`, is in
`FRONDS_AND_SPINES` (no cottage or meadow style), and drawPlant's closing
highlight strokes skip it. The palms are type `tree`, the Mediterranean fan
palm too: as a shrub it is drawn near true scale and came out taller than a
40 ft palm. The Mexican fan palm (W. robusta) is left out as invasive (Cal-IPC
Moderate, FISC II); the windmill palm's blurb says Switzerland banned its sale.
Costs on the bake path: reshaped trees 1.3-2.8 ms, stone pine 3.0-3.8 (its dense
parasol), umbrella pine 2.5-3.0, monkey puzzle 1.3, palms 0.9-2.0.
`dev/conifer-review.html` shows the palms with the conifers, takes
`?growths=0.2,0.5,1` for an age series, checks an aged tree part way too, and
`?check=tier3` bakes 552 sprites of every new and reshaped choice, none
touching an edge.
**0.9.138: every tree and shrub fits its pictures.** A woody plant is fitted
to a picture's width by its sprite box less 18 of padding, or by its
`sideScale`, and the box had about that much room and no more. Once Scots and
Austrian pine flattened with age their crowns ran to the last pixel of the
Library card and the catalog row and tile. The same was true of four of the
pines added in 0.9.135 (Japanese black, pinyon, lacebark, Japanese white), the
umbrella and green panda bamboos, 'Bailtiger' sumac and stone pine. Each now
declares the `sideScale` its ink measures, over four seasons, four seeds and
both renderers, plus about 0.03; that also widens its sprite box by a few
percent. 'Fastigiata' sets `sideScale:0`, or the narrow cultivar would inherit
its species' width. Tree lilac's panicles reached the top of the Library's 40x48
list thumbnail, so the species declares `topScale:1.12`. **The scan that found
them is `dev/shade-review.html?nocards&previews`**: every choice in the pictures
the app really draws (the catalog's row and tile, the Library list thumbnail, the
daily card), real pixels, four seasons, both renderers, about 50,000 pictures.
`?check`'s 70x105 is a stand-in no screen uses. A recording-canvas test was tried
and dropped: it sees stroke centres and ignores alpha, so it read white pine, 5 px
clear in pixels, as 0.5 px over, while Scots pine, which really clipped, read
0.08 px clear. **0.9.139 fitted the rest.** A herbaceous plant is fitted to
its pictures by HEIGHT alone unless it declares `sideScale`, so "wider than
0.62H must declare one" was the wrong threshold: in the Library's 40x48 list
thumbnail anything past about 0.54H clips. 88 grasses, forbs and water plants
did, mats and water lilies worst. Each value was SEARCHED, not derived: the
smallest `sideScale`, then `topScale`, at which every real picture of that
choice clears its top and sides, in both renderers and four seasons, plus 0.03
(0.02 for headroom). Widths read off a full drawing count the ground shadow,
which the pictures' bottom rows are allowed to hold, and would have shrunk the
mats for nothing. Species were solved before their cultivars, so most cultivars
fit on what they inherit; seven carry a value of their own. Both values only
bound and fit the drawing, never change it. The white water lily also takes
0.89, which a young plant's garden sprite needed. `?previews` now includes a
Library plant page's season tiles (`librarySeasonTile`, 80:104, 56, 80 and 176
wide): 88,872 pictures, none touching an edge at 0.9.139. Run it after adding
or reshaping a plant.
**0.9.202: yews, spruces and the mugo pine redrawn** (`drawNeedleSolid`,
`nmPush`/`nmFlush`/`nmCell`, `YEW_HABITS`/`drawYewShrub`, `drawNestSpruce`,
`drawMugoPine`, `drawBristleSolid`, `cfSpruceBranch`, `needleRedrawOn`,
`yewShrubBelow`, draw.js). Kevin: "completely missing the mark on what they
represent". Each was drawn as something else: an unclipped yew (Taxus x media,
Irish yew) as flat ellipses like lily pads on the clipped-bush `needles` branch,
the Low one a body 0.52 of its height (28px for a 30 in shrub) and the Tall one
a pickle; the bird's nest and globe blue spruces as hedgehogs of leaf shapes; a
mugo as a smooth dome with dotted rows; a spruce tree's branches as smooth lit
pancakes; a dwarf Alberta as a ragged Christmas tree. All opt in by data, so
nothing else draws differently, and Classic (`?art2=0`) keeps the old drawings.
*The engine* is `drawNeedleSolid`: a solid of revolution (`prof(v)`, `R`, `Hc`)
whose shaded core is filled first (`nmSolidOutline`), then MARKS laid over the
part the viewer sees, sampled by ARC LENGTH up the profile (sampled by height, a
flat top got almost none), lit by the surface normal and pointing as the habit
grows (`mode` 'out' level and outward, 'up', or 'normal'). `tiers` cut it into
overhanging shelves, `ribs` into upright masses, and `clump` gathers marks into
tufts (Worley cells over the surface's own coordinates, `nmCell`, 2x2 cells):
lit on their upper left, dark in the crevice round them, bulging the outline.
Without clumps every version read as fur on a ball. Marks are a spray (a yew's
flat two-ranked spray), a spike (a spruce shoot), a brush (a pine tip's splaying
needles), a lozenge or a blob (snow), batched a tone at a time in depth bands
(`nmFlush`; buckets 0-4 light, 5 new growth or pale tips, 6 shadow, 7 snow, 8 a
candle). A shape has a combed outline only when it is 10 units long or more.
*The yews* (`look.yewHabit`: spread, mound, upright, fastigiate) take their
height and width from `YEW_HABITS`, the upright one 0.7 of its spread so a
Hicksii is a column; spring new growth, red arils on a female in fall and
winter, snow lumps on what faces up. `h` was re-solved so each draws at its
`heightIn` on `PX_PER_FT` (a test holds 10%). The clipped English yew cone and
hedge keep `clipTex:'yew'`. *The bird's nest* (`lowStyle:'nest'`) is four
stacked layers drawn bottom up, each a shaded underside, a fringed rim and a
top face of branches fanned from the middle, only where the layer above leaves
it showing; the top layer has the hollow. Built on the engine with shelves it
read as a furry ball, so it has its own drawing. *The globe blue spruce*
(`lowStyle:'globe'`) and *the dwarf Alberta* (`look.denseCone`, routed before
`drawConiferTree`) are `drawBristleSolid`: spikes straight out of a lumpy ball
or a dense cone, a share of them with a paler tip that is the SAME marks in
every season (`tipBucket`), coloured by the new growth in spring, because an
evergreen changes colour and not shape (the existing tree test and a new one
hold it). *The mugo* (`lowStyle:'mugo'`, `ball` for Mops) is upward brushes in
strong clumps over stems at the foot, pale candles on the upward ones in spring.
*Spruce trees* keep the whorled plate architecture: `CONIFER_FORMS.spruce.bristle`
paints each plate as `cfSpruceBranch`, a narrow face along the limb with its
branchlets in a herringbone reaching past it, the outer half lighter (the new
growth in spring, the same shapes all year). Douglas fir, on the spruce habit,
sets `bristle:0`; Norway spruce gains `branchlets:0.75`. `needleRedrawOn` keeps
drawPlant's closing highlight strokes off all of them, and `yewShrubBelow` joins
`plantDrawBelow`: a yew's front reaches below its foot by half its radius. A
trap found on the way: `nmSolidOutline` set a column no circle reached to a
fixed -0.4Hc, which put a straight edge on the core at its widest point; it now
takes the widest circle's height. *Cost*, bakes on an OffscreenCanvas in
headless Chrome, before -> after: yews 0.5-0.7 -> 2.0-3.0ms, globe 1.0 ->
2.0ms, mugo 1.2 -> 1.9ms, Mops 1.3 -> 1.2ms, bird's nest 1.0 -> 1.4ms, dwarf
Alberta 1.6 -> 2.1-2.5ms, spruce trees 1.0-1.2 -> 1.5-2.3ms: cost follows the
number of marks (about 2-3us each, half of it laying them out), which is why
the counts are capped (`max`) and a capped plant draws bigger marks rather than
more. Not measured on a device or in Firefox. Reviewed as before/after lineups
at garden scale, drawn by both builds through the dev review pages.
**0.9.60: shrubs built as shrubs (`SHRUB_HABITS`, `shrubHabitOf`,
`drawShrubHabit`, draw.js), with leaf-out and leaf drop (`woodyLeafOut`,
world.js).** Every informal shrub -- 88 `bush` species and the 7 hydrangeas,
161 choices with cultivars -- was one drawing: seven to thirteen straight twigs
fanned from ONE point at the ground over a translucent ellipse, with 20-40
leaves stuck along the twigs, about a tenth of the crown covered. A viburnum,
a lilac, a rhododendron and a forsythia were one broom in different greens.
The shrub is now the tree habit system applied to a plant with many stems: a
habit names a crown outline (the superellipse `treeCrownHW` reads), how many
stems leave the ground and across how wide a crown (`stems`, `baseW`), and how
they reach their tips (`rise`, `fork`, `bend`, `crook`, `arch` -- a twig's
control point lifted so a cane rises and falls -- and `tiers`). Tips are spread
through the outline and joined back to the stems from the outside in. Ten
habits (an eleventh, `coppice`, came in 0.9.164; see the smoke-plume note): `round` (viburnums), `mound` (rhododendron, laurustinus, the
hydrangeas), `lowMound`, `upright` (camellia, photinia), `vase` (lilac, elder,
witch hazel, panicle hydrangea), `fountain` (forsythia, bridal wreath, hazel),
`arching` (weigela, ninebark, sweetspire), `open` (swamp azalea, buttonbush,
staghorn), `layered` (doublefile viburnum, pieris) and `thicket` (red-twig
dogwood). `look.habit` names one -- 31 species were given or changed theirs --
and `look.shrubHabit` is a partial override (pieris fills between its tiers).
**The foliage is LEAVES, not blobs**: at shrub scale a leaf is legible, so a
dark underwash fills the outline (lobed, inset, `wash`) and a few hundred
leaf shapes cover it -- clumped at the tips, thinner through the interior,
strung along the canes of an arching habit (`alongCane`) -- each turned out of
its clump and lit by its place on the clump AND on the crown. They are batched
into five light tones, one fill a tone (a few more for a fall palette), two
quadratic curves a leaf, a toothed ribbon only where teeth can be seen. `cover`
makes the count follow the crown's area; past `SH_LEAF_CAP` (300; x1.6 for
compound leaves counted by the leaflet, up to x2 for small leaves) the leaves
grow instead, to at most 1.55x, because a big shrub's cost is the AREA its
leaves fill: a 22 ft cherry laurel at 2.2x cost three times its classic
drawing. Compound leaves (`pinnatePairs`, `compound:'pinnate'|'trifoliate'|
'palmate'`) are a rachis with leaflets; `leafShape:'palmate'` is the oakleaf
hydrangea's lobed leaf. In full leaf a dense crown skips the stems it hides
(`leafDepth`, the trees' rule); thin twigs are straight lines with butt caps.
**Flowers and fruit ride the twigs the habit built** (`shrubTwigAt`, absolute
quadratic tips `[tx,ty,qx,qy,x0,y0,1]`; the classic fan's ratio tips keep their
old arithmetic exactly, which is how `?shrub=0` stays call-for-call). Most tips
carry a head (`SHRUB_HEAD_SHARE` by bloom style: a viburnum in bloom is dozens
of cymes), so the passes take batched painters, `floretB`/`shrubFlowerB` into a
fill batch (`FB`, `fbFlush`) that paints each colour once in stacking passes
(body, highlight, inner ring, centre); a petal skips its highlight. That batch is
what pays for the extra heads: the classic Turk's cap was 5.8ms a bake on
eleven fills a flower. `_fbScale` shrinks flowers on a small shrub (a lowbush
blueberry's bells were leaf-sized), trusses, panicles, racemes and the smoke
scale with the shrub, stem-strung flowers are capped near 120 a shrub, and the
hazels gained a `catkin` style. Hydrangea heads are drawn
whole, back to front, each on its own seeded stream (`hydrangeaHead`, 0.9.163).
**Seasons follow the trees.** `woodyLeafOut` is the one entry point the
garden asks (`leafStageNow`, `bakePlantKeyParts`): a tree's `treeLeafOut`, or a
shrub's cycle -- evergreen read off winter foliage being THERE, not its colour
(an Oregon grape bronzes, a brittlebush is silver), coming into leaf 0.8 days
ahead of trees with the same `phen`, a `bareStem` spring bloomer (forsythia)
only as its flowers pass their peak. Emerging leaves are tufts at the twig tips
over a bare twiggy frame (`shrubLeafState`); dropping leaves go a clump at a
time onto the ground under the shrub (`drawFallenLeaves`); in winter a shrub is
its twigs plus a fine fringe. Stages change sizes and which leaves draw, never
the streams (the fall picker included), so full leaf is the authored shrub call
for call (a test). The clipped topiary has no habit and no stages. The seven
hydrangeas lost their brown Winter `fol`: they are deciduous, and stand as bare
canes with dried heads.
**Verified.** With HEAD's data, 17,952 drawings compared call for call against
0.9.59: every non-shrub identical, and every shrub under `?shrub=0` the classic
drawing. Bake cost in headless Edge, all 88 species, classic vs habit: spring
86.6 -> 96.9ms total (median 0.92 -> 1.00), summer 78.7 -> 90.4, fall 74.4 ->
87.6, winter 55.4 -> 66.0 (median 0.44 -> 0.72); worst single shrub 3.1ms
(cherry laurel) against the classic worst 4.2 (Turk's cap). A shrub fills its
crown now, so it costs some 12-19% more to bake than the broom did. Two traps
found on the way: `shrubAt` already existed (world.js, the tile lookup) and a
later module's function silently replaced the twig helper, drawing every
flower on one spot -- now `shrubTwigAt`, and a test asserts the flowers spread;
and the Node `vm` sandbox's global lookups inflate JS timings several-fold, so
cost the drawing in a browser. `dev/shrub-review.html` shows every shrub
before/after in four seasons, `?sheet=<refs|group|all>&seasons=&arm=` for a
contact sheet, `seasonSheet([...])` for March-June and September-December, and
`?bench=all` for bake cost.
**The sprite governor's plant floor went 40 -> 12** (renderer.js,
`PSPRITE.FLOOR`), a separate one-line change: 25 big shrubs and nothing else
measured ~12ms a frame procedurally (classic ~9) and never qualified, where
sprites draw them in ~1ms (`dev/ff-bench.cjs`, desktop and phone, with 0.7-0.8
bakes a frame through spring and fall stages). The frame still has to measure
heavy for three frames to engage.

## Conventions

- Vanilla JS, no framework, no bundler. Keep it that way unless explicitly asked.
- All rendering is canvas 2D. Colors flow from `AMBIENCE`, `PLANTS`, and the
  material tables' `tones` (§11a), not hardcoded in draw functions — change the
  palette in data, not in code.
- Stable visuals use `mulberry(seed)`, never `Math.random()`. Tile seed is
  `tileSeed(x,y)`.
- **Motion is a device preference, and `reducedMotion()` (core.js) is the one
  predicate.** `hortus:motion` is `auto`|`reduce`|`full` — auto follows
  `prefers-reduced-motion` exactly as before, and the other two pin it. The OS
  switch is the wrong granularity on its own: it is usually turned on for a
  phone full of bouncing chat apps, and the one animation here that carries
  information rather than decoration is the **season crossfade**, which is the
  whole pitch of the app. Settings offers all three.
  - The resolved value is stamped on `<html>` as `data-motion`, and
    **`styles.css` keys its reduce block on that attribute ALONE** — the
    `@media (prefers-reduced-motion: reduce)` block is gone, because with both
    an OS switch turned on elsewhere would still strip the crossfade after
    somebody chose Full. So the attribute has to always be present: the
    bootstrap in `index.html`'s `<head>` stamps it before first paint
    **including in its catch**, falling back to the OS query, which is the same
    answer the old media query gave. A missing attribute means FULL motion for
    somebody who asked for less, which is the failure this is defended against.
  - No module may ask `matchMedia('(prefers-reduced-motion: reduce)')` itself.
    Three did — the season crossfade, the catalog strip's scroll, the sheet
    flight — and each would silently stop following the preference. A test greps
    for it.
- **Responsive tiers.** Two complementary media conditions decide the planner's
  shape, defined once at the top of the "Responsive tiers" comment in
  `styles.css`:
  - SHEET — `(max-width:767px), (max-width:1024px) and (orientation:portrait)`
  - DOCK — `(min-width:1025px), (min-width:768px) and (orientation:landscape)`

  They are exact complements. `SHEET_UI_MQ` / `mobileSheetUi()` in `tray.js`
  must match the SHEET string **verbatim** — if CSS and JS disagree, the
  tri-state sheet logic and the layout argue about which UI is on screen.
  Orientation is in there because a width-only 767/768 split handed portrait
  tablets the landscape layout: at 820x1180 the side dock took 44% of the width
  and left the garden — the actual product — a 459px slot.

  A third, orthogonal tier handles **short** viewports (`max-height:700px`, with
  a tighter `520px` step). Height was almost entirely unmodelled before, which
  is why phone-landscape and short desktop windows clipped navigation out of
  reach. When you add planner chrome, ask what it does at 430px tall, not just
  at 390px wide.
- **Light mode themes the CHROME, never the world.** `hortus:theme` is a
  device-local preference (`auto`|`light`|`dark`, like haptics and the rail
  side), cycled from **Appearance** in the Garden Menu. `auto` is resolved in
  JS, not CSS: a tiny inline bootstrap in `index.html`'s `<head>` stamps
  `data-theme="light|dark"` on `<html>` before first paint (no dark-flash, and
  `styles.css` needs one `[data-theme="light"]` block instead of a duplicate
  inside `@media (prefers-color-scheme)`). `applyTheme()` in core.js owns it
  afterwards and keeps following the OS while the pref is `auto`.
  - The garden is deliberately **not** themed — `AMBIENCE` drives sky/grass/soil
    and `PLANTS` drives foliage, and a meadow at midday is not "dark mode". The
    colour literals in `plants.js`, `draw.js`, and `world.js` are world art and
    must stay out of the theme.
  - Most surfaces are expressed as `rgba(var(--ink-rgb),X)` — "a little ink over
    the current surface" — so one channel flip inverts ~39 of them correctly
    instead of maintaining two parallel colour lists. Prefer that form over a
    new hardcoded rgba.
  - **Canvas cannot resolve CSS variables**, so the ~40 chrome icon literals go
    through `uiInk('--icon-ink' | '--icon-ink-soft' | '--icon-ink-dim' |
    '--icon-warm' | '--icon-halo')` in core.js, which caches the computed values
    and is invalidated by `applyTheme()` (which then rebuilds the icons). A new
    canvas icon that hardcodes a light neutral will be invisible in light mode.
  - **Accents move between themes, and `--bronze` itself is one of them.**
    `#c97f3f` reads 5.3:1 on loam and only 2.9:1 on paper, so light mode
    deepens it to `#a2581f` (4.96:1). That token failed in BOTH directions at
    once and the second one is easy to miss: it is text in ~40 rules, and it is
    also the FILL under the near-white `--ink` of every primary button and armed
    chip, so on paper the label on a bronze button was as bad as bronze label
    text on paper. Light mode had already deepened the accent for
    `--action-primary` and `--border-active`; the raw token was the copy nobody
    updated. `--color-accent-700` remains "the higher-contrast step against the
    surface" in *both* directions (lighter on loam, darker on paper) — reach for
    it on small caps and on anything sitting on a TRANSLUCENT panel over the
    garden, where even the deepened bronze only reaches 3.3-3.8:1.
  - **Text on the meadow canvas must not follow the theme.** The menu's title
    block and footer are the only chrome sitting directly on `#menuCanvas`;
    everything between them is inside `.menu-card`, which carries a themed
    translucent paper plate. The meadow is world art and never flips, so light
    mode painted dark ink onto a dark meadow at 1.03:1. `[data-theme="light"]
    .menu-title-block, .menu-foot` re-declare the inks locally rather than
    rewriting five rules. Same reasoning pins `.ld-img figcaption`: the Plant
    Library's illustration panel is a fixed dark plate, because the plants'
    greens and blooms are authored to sit on one.
  - The HUD's `color-mix(--color-text N%, transparent)` text ramp is **not**
    symmetric (52% seedhead over loam is bright; 52% loam over paper is washed
    to 3.25:1), so `[data-theme="light"] #hud` overrides it with solid inks.
  - **Verified at 0 WCAG AA failures in both themes**, measured across every
    reachable surface — menu, design questionnaire, plot setup, worlds list,
    daily challenge, Plant Library, garden HUD/rail/top bar, catalog, garden
    menu, plant filters, planting list, bloom calendar, time menu: ~3,900
    elements on paper and 3,739 on loam. Two things make that measurement
    trustworthy and both cost a wrong answer first: composite the effective
    background by **painting each colour onto a 1x1 canvas over known black and
    known white** (a regex parser reads `color(srgb .94 .90 .83 / .52)` — what
    `color-mix` returns — as an almost-black triple, and reads a `gradient` as
    no background at all, which reported the entire title screen as failing);
    and **load the page in the theme rather than toggling `data-theme` at
    runtime**, because `getComputedStyle` hands back stale backgrounds for
    subtrees that have not been re-styled, which invents symmetric failures in
    whichever theme you did not start in. A test pins the source conditions —
    it cannot pin a ratio, since the sandbox has no layout engine.
- **Units are DISPLAY ONLY, and that is the whole design (§18).**
  `hortus:units` is `imperial`|`metric`. Nothing in the model moves: `space`
  and `spread` stay inches, `TILE_IN` stays 18, and every tile, footprint,
  spacing and order-quantity derivation is byte-identical in both. That is the
  inches-truth / px-art split (see the units table) paying for itself — it is
  why this was a formatter pass and not a save migration. **A test asserts the
  invariance directly** (`ftToTiles`, `tileAreaSqFt`, `plantsForTiles`,
  `mulchYards`, `woodyRadiusTiles`, `inchesToTiles`, `ELEV_RISER_IN` compared
  across both settings) and it is mutation-tested; if it ever fails, a metric
  gardener is being sold a different number of plants.
  - **The rule for new code: compute in inches, feet, square feet or cubic
    yards as the app always has, then format through `fmtLengthIn` /
    `fmtFeet` / `fmtAreaSqFt` / `fmtVolumeCuYd` / `plantMeasure` (core.js).
    Never build a unit string inline.** The conversion factors live in exactly
    one place.
  - `fmtLengthIn` **replaced four near-identical functions** — the plant card's
    measurement, the marquee's, the ruler's and the paint-drag readout's —
    which differed only in where they switched from inches to feet and whether
    they used the ″ glyph. Four copies of one rule is how the plant card and
    the ruler end up disagreeing about what 30 inches is called; a test pins
    all three canvas labels to the same function. The imperial switch is
    per-caller (`ftAt`: 24 in general, 96 on a plant, because a gardener reads
    "30 in apart" not "2.5 ft"); metric always switches at 1 m, which is the
    metric idiom for height and spacing alike.
  - **Three fields take a real dimension FROM the gardener** — the plot's
    width/length, the site photo's true width, the calibration distance — and
    each needs its word, its min/max and its step kept in step with the
    preference. `syncUnitLabels` (screens.js) owns every unit word typed into
    `index.html`; the model side of all three is FEET, so `ftToDisplay` /
    `displayToFt` are the only conversions either direction needs.
    **`displayToFt('')` is NaN, not 0**: `+''` is 0 and finite, so a naive
    conversion made `plotFt` clamp a half-typed field to `FT_MIN` and snap the
    plot diagram to its smallest size mid-keystroke, where the old
    `+value||46` fell back to the default. A test pins it.
  - **`setUnitsPref` refreshes every open surface**, because nothing re-reads
    the preference on its own: the tray (a forced `buildToolTray`, since plant
    cards carry mature sizes), the site-photo editor, the marquee pill, the
    materials estimate, the plot note and its diagram. The plot SCREEN is safe
    by construction — settings opens only from the menu and from inside a
    garden, so it can never be up over the plot setup.
  - The default is **seeded from the locale, but only on a device that has
    never run the app**. Three countries do not use metric, so everywhere else
    a planner opening in feet is wrong on sight; but an existing gardener has
    been reading feet since they started and flipping their planting list on an
    update is worse than making them choose. Any `hortus:` key at all means
    "this device has run before" and imperial stands. The derived value is
    WRITTEN, or the same device answers differently on its second visit (it now
    has keys) and silently changes units.
  - **The CSV spells out `sq m`, not m².** It carries no BOM, so Excel reads it
    in the system codepage and a superscript comes back as mojibake in
    somebody's nursery order. The header names the unit and the values follow
    it; `areaFt` stays square feet on the row so the total is summed from the
    truth rather than from formatted strings.
  - **The plan sheet's scale bar is 10 ft or 3 m** — a round number in the
    reader's own units, because a bar labelled "3.05 m" is a bar nobody trusts.
    Its pixels-per-foot now reads `TILE_IN`; **feet-per-tile had been written
    as a literal `1.5` in three places** (the worlds-list row and twice on the
    plan), which would have started lying the day the tile size became a
    setting while everything else followed the constant. A test greps for it.
- **Forced colors.** `@media (forced-colors: active)` is load-bearing here, not
  a nicety: ~54 buttons draw their icons to `<canvas>`, and forced-colors does
  not recolour canvas bitmaps, so without it the whole tool system renders as
  blank boxes in Windows High Contrast. Selection also signals with background
  colour alone, which forced-colors discards — armed/selected states re-signal
  with `Highlight`/`HighlightText` and an explicit border. Any new canvas icon
  or background-only selected state needs a line in that block.
- Interface icons use the hidden local SVG symbol set in `index.html` plus
  `uiIcon` / `setUiIcon`; do not reintroduce emoji or mixed Unicode glyphs for
  navigation, state, close, delete, or menu actions. Botanical previews and
  editing-tool illustrations remain canvas-drawn.
- UI motion uses `--motion-control` (110ms), `--motion-menu` (160ms), and
  `--motion-panel` (200ms) with the shared easing tokens. Controls may move
  down 1px on press; panels rise/fade by 8px; menus use a short directional
  reveal. Keep motion out of the garden renderer and preserve the global
  reduced-motion override.
  **Icons react to state, and only by transform and opacity** (0.9.114): the
  chrome sits over the animating garden canvas, so anything that repaints it
  (a box-shadow, a filter, a width) costs a frame; a transform composites.
  Every one is finite and plain CSS, which is what lets the one
  `[data-motion="reduce"] *` rule switch them all off: a Web Animations API
  call would escape it. An armed rail tool settles (`toolSettle`, 240ms; the
  rail is built once and its class written only on change, so it plays once
  per arming, and the keyframe carries the icon's own `translateX(-50%)` or
  the icon jumps), the day/night icon turns in (`dialTurn`; `setUiIcon`
  inserts a new svg only on a change) and the Menu's bars cross (above).
  **An animation keyed on a class that a rebuild re-applies replays on every
  rebuild**, so anything inside the catalog needs a one-shot marker set by the
  press and consumed by the rebuild the press causes.
  **Things that appeared and vanished now enter and leave** (0.9.177): the
  plant card grows out of the edge facing its plant (`data-enter`, so
  `placePlantCard`'s className write is untouched; `plantCardOpen()` is false
  while it fades out, `data-leave`), the toast rises in and comes in again
  for a new message (`on`, `toast-in`, `toast-swap`; a warning ends in a
  nudge), the Plants/Landscape switch slides a thumb, a Start here check pops
  once and the list folds away at the first plant, Your gardens deals its
  cards in (a duplicate pops, a deleted one fades), the season name rolls on
  the frame the season turns, and a finished daily brief's image develops in
  under a check. **An exit keeps a hidden element painted**: `closeOverlay`
  still sets `hidden` at once, and `motionOut(el,ms)` (ui.js) adds
  `.motion-out`, which keeps it painted, inert and click-through until its
  own `animationend` or the timeout, so the global rule is
  `.hidden:not(.motion-out)`. The other helpers are `afterMotion`,
  `motionOnce` and `motionOutStop`; exits ease on `--ease-exit`, since on the
  entrance curves an exit was mostly gone in its first third.
  **The places you move between now move too** (0.9.183,
  the navigation pass). `--motion-view` (260ms) is the token for going somewhere: longer
  than a panel, because the eye has to follow something across the screen.
  *The Plant Library and the guidebook on SHEET* change view as a DIRECTION
  (`viewSlide`/`viewSlideStop`, ui.js): deeper comes in from the right while
  the view it replaces goes off to the left, Back the reverse. Both move 48px
  and are barely ever seen together (the old one is gone in the first 28%,
  the new one fades in from 18%), so two lists never read through each other.
  The view being left is hidden as far as the app knows; `.view-leaving` keeps
  it painted, `position:absolute` over the body so the new view takes its
  place in flow at once, inert and click-through. So every `[data-libview]`/
  `[data-guideview]` hide rule carries `:not(.view-leaving)`, and both bodies
  clip (`overflow:clip`), or a view 48px off its place would scroll the screen
  sideways. Only a NAVIGATION slides: `setLibView(v,true)`,
  `showLibraryDetail(k,true)` and `syncGuideView(true)` say so; opening, a
  tier crossing and a search refreshing the list it is already on swap the
  views as before. A list being left for the categories keeps its rows while
  it goes and is emptied once it has gone (`libraryLeaveList`), unless a
  category or a search built it again meanwhile. Nothing waits on the slide:
  the guidebook still shows the tool before `renderGuideDetail` draws into it,
  and focus still follows the reader. *The tour's callout and halo* GLIDE to
  the next step's control (`tourGlide`, a FLIP on transform): where it was
  (its own left/top at rest, so a `tourRender` on every rail refresh reads no
  layout; the screen while a glide is in flight), laid out at its new place,
  transformed back, let go. The halo is kept from step to step and takes the
  old control's size back too (a scale held to a quarter and four times). A
  re-pin that lands where it is already heading changes nothing, so
  `tourRepin`'s two frames and 240ms do not restart it; one that lands
  somewhere new carries on from where it has got to. A step that drives the
  library to another state HOLDS both where they are for `TOUR_HOLD_MS`
  (220) and then glides once: placed against a sheet still on its way, the
  callout went down and came back up. `anchorPopover(pop,anchor,true)` keeps the callout
  in place in the document (appending it again drops a transition in flight),
  and z-index 41 keeps it over the other popovers, which re-appending used to
  do. *Plan sheets crossfade* (`planSheetCrossfade`, io.js): every sheet of a
  set is one paper, so the sheet being left lies exactly over the new one
  (`.sheet-leaving`) and fades off it: the ground stays and only the planting
  changes, the bulb plan shown as an overlay of the same site. Print puts a
  sheet still fading back in its own place, so each sheet is still a page.
  *The bloom calendar's bars draw in* when it opens, a month and a row after
  the last (`bloomDrawDelay`, `--bd`, rows capped at ten), once per opening;
  reduced motion has them `animation:none`, because the reduce rule keeps a
  delay. *A confirm or prompt leaves* like the other dialogs
  (`closeConfirmPop`, tray.js, which Escape uses too): it gives up its id, and
  its title's and field's, the moment it closes, so "is a confirm open?"
  (`getElementById('confirmPop')`) answers no at once and a second confirm
  opened from the first one's OK takes the ids and stands over it while the
  first fades; it is removed once its fade ends. *A garden opened from its
  card grows out of it* (`openWorldFromCard`, `growFromCard`, screens.js): a
  copy of the card's picture, fitted to the window and transformed back onto
  the card, let go of over 300ms, at z-index 61 over the opening cover and
  never in the pointer's way. Once it has landed and the garden is open under
  it, it fades (200ms), handing over to the cover, or to the garden itself
  where that was quicker; a garden that opens before the picture lands sends
  it on to the clear canvas it was fitted to (`growRetarget`,
  `usableCanvasRect`), so the two plots roughly coincide as it fades. A failed
  open drops it. All of it is transform and opacity, finite and plain CSS
  (the glides and the grow are inline transitions), and none of it runs under
  reduced motion or without layout (the sandbox). Checked in Chrome at
  390x844 and 1366x820 by pausing every animation (`document.getAnimations()`)
  and stepping `currentTime`; an exit's cleanup timeout runs on real time, so
  a frame sheet has to stretch `afterMotion` while it captures.
- **Settings is ONE surface with two doors** (`#settingsScreen`,
  `settingsSections`/`renderSettings`/`openSettings` in screens.js): the gear
  at the top-right of the main menu, and a single **Settings** row in the garden
  menu. The gear carries its LABEL on DOCK — an unlabelled icon is the classic
  discoverability tax, and this is the control people open an app specifically
  to find — and collapses to a bare 44px gear on SHEET, where the pill was 106px
  of chrome over the meadow at 375px. Two things about that collapse:
  the label is **clipped, never `display:none`** (a button whose only text is
  `display:none` has no accessible name at all, which trades a visible label
  for an unnamed control), and the icon grows 18 → 21px because it stops sitting
  beside a word and starts carrying the whole meaning.
  **`.menu-settings` therefore lives with `.menu-shell`/`.menu-foot`, not in
  the settings block at the end of styles.css.** Media queries add no
  specificity, so a base rule of equal specificity further down the file
  silently beats its own responsive override — the settings CSS was appended to
  the end while the SHEET tier block sits ~900 lines above it, and the gear kept
  its pill padding on every phone. A test pins the source order. Appearance, Haptic feedback and Left-handed layout used to
  be three rows *inside* the garden menu, which was wrong twice over — they are
  DEVICE preferences sitting among the planting list, the plan and Share in a
  236px dropdown, and somebody who had not opened a garden yet could not find
  dark mode at all. It is a **modal, not a `show()` screen**, so changing the
  theme never closes a garden.
  - **`settingsSections()` is a PURE description** — the rows, their live
    values and what each does — and `renderSettings()` is a thin loop over it.
    That split is deliberate: the sandbox has no selector engine, so a test that
    counted rendered rows would pass without testing anything, whereas the table
    and its `get`/`set` closures are where the behaviour lives. Adding a
    setting is one entry. Five row kinds: `choice` (a radiogroup with real
    arrow-key roving), `switch` (`role="switch"`, and the knob TRAVELS so the
    state is not background alone — background is what forced-colors discards),
    `action`, `note` (with an optional async `fill`, so the storage estimate
    does not block the open), and `links`.
  - **Escape has to be handled ABOVE input.js's hidden-HUD guard**, the same
    trap the library block sits above: settings opens from the MAIN MENU, where
    the HUD is hidden, so a branch below that line never runs.
  - **Neither opener carries `aria-controls`.** `overlayController(id)` takes
    the FIRST match, so with two doors it would leave the wrong one claiming to
    be expanded; `openSettings`/`closeSettings` own `aria-expanded` instead.
  - Contents today: Theme and Motion; Language; Left-handed layout, Haptic
    feedback (**capability-gated** — a desktop has no vibration motor and a
    switch that cannot do anything is worse than an absent one) and **Show tips
    again**; a storage readout; version + **Check for updates** and the
    Credits/Privacy/Terms links, which were previously reachable only from the
    main menu footer and so absent from inside a garden — a store-compliance
    problem as much as a UX one.
  - **`resetCoachTips()` (ui.js) ENUMERATES rather than naming keys**, so a tip
    added later is covered without anyone remembering the function exists — the
    `hortus:coach:` prefix is the contract. It then **re-arms**, because the
    beats are gated on having seen the first-run offer and a long-time gardener
    never did: without that the button clears six keys and still shows nothing.
  - **Language is a seam, not a dead dropdown.** `LANGUAGES` (core.js) has one
    entry, `hortus:lang` is stored and `<html lang>` follows it — which a
    screen reader and the browser's hyphenation both read, so the one entry
    already does real work. The row renders as a picker only when
    `LANGUAGES.length > 1`; a dropdown with a single option is a control that
    cannot be operated.
  - **Units** (§18) shipped in the same section, because both answer "what does
    this app speak" where Theme answers "what does it look like".
- **The paid tier's PLACEMENT is decided and built, behind `PREMIUM_ENABLED`
  (core.js, false).** Off, no premium section renders and the app is unchanged —
  an Upgrade button that cannot take money is worse than no button. `isPremium()`
  is the gate every future paid surface should read so entitlement has ONE
  definition from the start; it returns **true** while the tier is off, so
  turning it on cannot take a feature away from somebody who already had it.
  `startPremiumPurchase`/`restorePremiumPurchase` are the only two functions a
  store integration has to fill in.
  - **Settings is the RESTORE surface, not the conversion surface.** Apple
    requires a restore path for any app with a purchase and this is where people
    look for it. Conversion belongs at the **moment of value** — the planting
    list, the plan sheet, Share, which `FUNNEL_EVENTS` already names as the
    paid-tier moment — and on the main menu; three rows into a preferences
    screen is where nobody in a buying mood is looking.
  - Four funnel events were added alongside: `settings:opened`,
    `premium:viewed`, `premium:started`, `premium:restored`. They still send
    nothing anywhere, for the reasons in the funnel note above.
- Keep application chrome on the semantic design tokens in `styles.css`.
  `--surface-overlay`, `--surface-workspace`, and `--surface-dialog` express
  information over the canvas, persistent editing controls, and deliberate
  stops respectively. Neutral controls use the shared control/border/text
  tokens; bronze is reserved for the primary action or armed state, the cool
  selection tokens identify selection geometry, and danger tokens identify
  destructive state. Controls use `--radius-control`, containers use
  `--radius-panel`, and true capsules alone use `--radius-pill`. Reuse the
  spacing, shadow, focus, and disabled-state tokens instead of adding close
  one-off values. `#hud` softens the radius scale slightly (10px/20px vs the
  root's 5px/9px) but must **not** redefine it into pill territory: it used to
  set `--radius-control:999px`, which gave the planner and the modals launched
  from it two different visual languages one tap apart, forced a growing list
  of per-component re-overrides, and lozenged everything that was not a capsule
  (`.active-tool-status` is a three-line text block). Controls that genuinely
  are capsules declare `--radius-pill` for themselves.
- Treat canvas guidance as contextual workspace help, not permanent chrome:
  `#activeToolStatus` briefly names the armed tool and its next canvas action;
  multi-step building-footprint progress remains visible until the outline is
  completed or cancelled. Dialogs
  use the shared `openOverlay` / `closeOverlay` focus path, trap keyboard focus,
  restore the opener on close, and use the dialog surface/scrim tokens. Compact
  view and layer flyouts expose menu state through ARIA. The mobile palette has
  collapsed, half, and full states reachable by swipe and explicit down/up
  controls; its full height stays below **the top bar**, not merely the top
  safe area, and scrolls the catalog internally. That distinction is the whole
  bug `--sheet-safe-top` was written to avoid and then didn't: it resolved to
  `max(12px, env(safe-area-inset-top)+8px)`, i.e. 12px on any device without a
  notch, while `.hud-top` is ~61px tall — and since both are `z-index:10` with
  `.hud-bottom` later in the DOM, the full sheet painted over 49 of those 61px
  and, because `#sheetHandle` is opaque with `pointer-events:auto`, took their
  taps too. Pressing where **Menu** appeared fired the sheet's own *Expand
  plant palette*; presses over the tool rail landed on catalog children, so
  Erase focused the Find field and threw up the keyboard. The reservation is
  now `max(var(--hud-top-h,61px), calc(env(safe-area-inset-top) + 8px))`, where
  `--hud-top-h` is written by **`syncHudTopHeight`** (view.js, called from
  `sizeCanvas` and `settleViewportChange`). It must be MEASURED rather than
  hardcoded: the bar is 56px in the docked shell and 61px on the sheet tier,
  where it takes `max(8px, env(safe-area-inset-top))` of top padding — so the
  one number covers the chrome and the notch together. Collapsed (48px) and
  half (`min(55dvh,480px)`) never had the problem.
  Gesture-only affordances get a one-time contextual coach rather than a
  permanent help wall. Haptics are capability-gated, default off, stored as
  `hortus:haptics`, and fire once per completed placement/success or throttled
  invalid action — never for every tile in a continuous paint gesture. The
  left-handed rail preference is likewise device-local (`hortus:leftHanded`).
- **The plant-preview lens (Today / Established) lives in the Time menu and
  nowhere else** — the `#previewToggle` seg inside `#pauseScreen`, driven by
  `updatePreviewToggle`/`setPreviewMode` (ui.js). It briefly also had a top-bar
  chip beside the season box (`#previewChip`, with a coneflower drawn at two
  ages so it demonstrated the lens rather than symbolising it); that was removed
  in Sep 2026 as clutter face-up in a bar that is already tight at 360px. The
  seg keeps the explanatory copy, which is the part the chip could never carry.
  Don't re-add a duplicate control without a reason to: two homes for one lens
  is two things to keep in sync.
- **`--rail-top` derives from `--hud-top-h`, never a flat number.** It was
  112px, chosen to clear a notched phone's taller bar — which is exactly that
  bar's height, so the rail sat FLUSH against it on the device the number was
  picked for, while leaving 51px of dead space on a phone without a notch.
  `calc(var(--hud-top-h,61px) + 12px)` gives the same 12px gap on both.
- **The version has FOUR copies, not three.** `APP_VERSION` (core.js),
  `package.json`, the `VERSION` literal in `sw.js` — and the menu footer, which
  is the only one a user ever reads. That fourth one was typed into the markup
  and nothing pinned it, so it reached **"v0.6.1" against an APP_VERSION of
  0.8.20**: bug reports cited a build months old, and anyone checking whether
  the app had updated was told it had not. `syncMenuVersion` (screens.js) writes
  it from `APP_VERSION` at boot, and the version test now also asserts
  `#menuVersion` carries no hardcoded version to drift.
- **No native `confirm()`/`alert()`/`prompt()` anywhere.** Every destructive
  stop goes through `showConfirm` (or `showPrompt`), which builds the themed
  panel on the shared `openOverlay` focus path — inside an installed PWA a
  browser dialog reads as stray chrome. Palette deletion was the last call site
  still using the native one; there are now zero in `js/`.
- **Touch target size follows the POINTER, not the width.** Most of the app's
  44px rules lived in the SHEET query, which is gated on width — so a tablet in
  LANDSCAPE, which is DOCK and still a finger, got mouse-sized targets for the
  whole tool popover, the layer rows, the seg options, the scheme manager and
  the bloom cells. Those are mirrored into `@media (pointer:coarse)` now. When
  you add a control, put its touch sizing in that block; put only LAYOUT in the
  SHEET query.
  A full sweep (Aug 2026) walked every reachable surface at a coarse pointer
  and measured each interactive element rather than fixing them as they were
  noticed. Found: `.card-x` **23px** — a CLOSE button, the worst in the app —
  `.card-action` 27, `.selection-actions button` 31, `.lib-cat` 36,
  `#librarySearch` 38, `.back-link` 40 (and 36.5 WIDE in the library, where it
  is content-sized rather than full-width). All at 44
  now, verified across menu, worlds list and row menu, plot screen, design
  questionnaire, garden (all three sheet states), every plants and landscape
  tray category plus the fence/firepit/boulder drill-ins, garden menu, time
  menu, view-tools and layers popovers, selection pill and its More menu, plant
  card, plant filters, planting list, bloom calendar, design plan and the Plant
  Library. The menu's credits/Privacy/Terms links are the one deliberate
  exception: they are inline links in a sentence, so WCAG 2.2 grants them the
  inline exception and 44px would break the line — they went 14px to **24px**,
  which is the AA floor that actually applies.
- **A new top-bar control must be added to the `pointer:coarse` block**
  (styles.css) or it comes out 34px in a bar where every neighbour is 44 —
  visibly the odd one out and under the touch minimum. `.season-box` (and the
  retired `.preview-chip`) both shipped that way before being added to it.
- **Only announce a cancellation that actually cancelled something.** A second
  finger landing cancels the running canvas gesture, and it used to say so
  unconditionally — so an ordinary pinch-zoom, by far the commonest two-finger
  gesture and normally made with nothing in progress, reported the cancellation
  of something that never started. `canvasGestureWouldLoseWork()` (input.js) is
  the gate. What it deliberately does NOT count is the interesting part:
  `panDrag`, because the Hand tool sets it on the FIRST finger, so counting it
  would make every pinch announce — which is the bug itself; `toolDrag` unless
  `active`, since it exists from pointerdown but paints nothing until the
  pointer crosses a tile line; `fillTap`, because a flood fill commits on
  pointerup; and `rulerDrag` unless `moved`. `sweep` DOES count, because
  `sweepLift` runs on contact and has already erased something.
- **A control must look like a control at REST, not only on hover.** The
  planner's chrome used to be styled `border:0;background:transparent` inside
  the `#hud` block, so the top bar read as one connected surface and every
  control in it read as flat art: measured, `#btnDayNight` computed to border
  0, background `rgba(0,0,0,0)`, box-shadow none — the button WAS its icon. The
  only resting signal was `:hover` at **1.33:1** against the loam bar, against
  the 3:1 WCAG 1.4.11 wants for a perceivable state, and `:hover` does not
  exist on touch, so on a phone all eleven chrome controls were permanently
  flat. Users reported it as "the light doesn't look like a button and the
  season doesn't look pressable". Resting fill + border now land the boundary
  at **2.13:1** (season box 2.27) and hover at **3.10:1**; the armed state
  keeps solid accent at 5.34:1 and stays the loudest thing in the bar. Resting
  deliberately stops short of 3:1 — five outlined squares in a row is a ladder
  of boxes and the bar is meant to read as one surface. **Measure against the
  surface the control actually sits on**: `--surface-input` is a DARK overlay
  (`rgba(8,5,4,.3)`), correct on a pale surface and only 1.08:1 on the loam
  bar, which is why the season box uses a light overlay instead.
- **`#toolTray`'s brush bar is gated on `placement`, not `paints`.** `paints`
  is false for fence, light, firepit, boulder, pot, seat, pet, house and
  building — nine of seventeen placement tools — so the row carrying the
  swatch and the "Now placing" name was hidden for exactly the tools whose
  armed state is hardest to guess. The **Fill chip inside it** stays gated on
  `paints` (the same predicate `fillActive()` uses), or a bench gets a Fill
  control that does nothing. `drawBrushSwatchCanvas` has a generic
  tinted-tile-plus-initial fallback so a tool with no bespoke swatch still
  shows something rather than hiding its canvas.
- **Chrome text drawn over the canvas needs an opaque plate.** Its colour
  follows the THEME while the garden under it follows the SEASON — two
  independent axes, so neither theme is safe. The compass cardinal marks were
  the only such text with no plate: measured against the app's own `AMBIENCE`
  palette, cream on spring sky is **1.19:1** and ink on autumn soil **1.50:1**,
  and they pin to the plot edge where sky meets ground, so those are the common
  cases. A blurred `text-shadow` is not a contrast mechanism. They now take the
  same `--surface-overlay` plate `#toast` uses.
- **The catalog's Plants/Landscape switch survives `sheet-half`.** It is built
  inside `.discovery-controls`, and the sheet opens at half on phones, so
  hiding that whole stack meant the Landscape library — paths, beds, fences,
  edging, pots, seating, the Site tab — had no door at all in the state every
  phone garden starts in. Title and source picker still belong to full (they
  narrow; the switch navigates). Hiding the stack's CONTENTS rather than the
  stack is safe here only because the switch then fills the 44px min-height
  band that the note above warns about leaving empty.
- **The worlds row's actions live in a `…` overflow menu** (`showWorldMenu`,
  screens.js), not as three inline buttons — which cost more width than the
  garden's own name had, and each needed `stopPropagation` to avoid opening the
  garden they sat on. **Delete is the part that needed care**: it used to be a
  two-step arm on the button itself (first press swapped the label to "Sure?",
  second press deleted), and that cannot survive a menu, because the menu closes
  on the first press and takes the armed state with it — a naive port leaves a
  Delete that silently does nothing. The confirmation moved to `showConfirm`,
  which is the app's idiom for a destructive action anyway and can name the
  garden. Verified end to end: nothing is removed before confirming, and after
  confirming the index row, the blob (so the quota is reclaimed) and the
  on-screen row all go. The row also stopped wrapping at 520px — the wrap and
  its `--thumb-w`-derived indent existed only to fit three buttons, so a phone
  row drops ~127px to 81px.
- **A garden can be renamed** (`renameWorld`, screens.js). The name is the title
  block on the printed plan, the planting list header, the garden-menu heading
  and the share filename, and it used to be written once at `btnPlotStart` and
  never again — while planting schemes and building footprints both already had
  rename idioms, applied to the two nouns that matter least. It lives in BOTH
  the blob and the index row, so both are written inside ONE
  `updateWorldsIndex` callback against a fresh read, the same critical-section
  discipline `duplicateWorld` uses; and `game.worldName` is updated too when the
  renamed garden is the open one.
- **A daily challenge must say it is narrowing the catalog.** `challengeAllows`
  sits inside `plantFits`, so a challenge silently removes species from every
  catalog surface — and the only notice was a toast that cleared after 2.6s.
  Open Plant filters and nothing looks unusual; clear every filter and the
  plant is still gone; the app reads as broken. The catalog now renders a
  `.discovery-challenge` line under `.discovery-summary` naming the challenge,
  with a **Brief & finish** button and a reversible **Design freely** action
  that sets `challenge.paletteFree` while preserving the saved brief. The
  catalog cache keys include the effective restriction and the tray key includes
  the palette toggle. It is deliberately
  placed BEFORE the empty-state early return, so it is visible in exactly the
  state that used to be most confusing — no results and no explanation.
  Quitting to the menu was previously the only exit.
- **The result card compacts on short viewports** (`max-height:700px`). At
  1366x620 the results region is 343px against a 4401px list, so a 104px card
  showed TWO plants out of 259. Tightening the art and padding takes it to 96px
  and the visible count to three, with a partial fourth as the scroll
  affordance. The card's height is set by its TEXT block, not its art, so
  reaching four would mean shaving 1-2px off five separate rows or dropping the
  Latin name — information the card exists to carry. Stop at three.
- **`buildToolTray()` is guarded by a signature, and the catalog reads no garden
  layer.** It rebuilds ~948 DOM nodes and 36 card canvases — measured **38ms** on
  the plant tab of a real 105ft garden (6ms on Landscape, 24ms collapsed) — and
  about ninety call sites reach it, most of which cannot change a pixel of it.
  Undo was the worst: `applySnapshot` rebuilt the tray, so an undo cost ~120ms
  before the frame it triggered had even started. `trayStateSig()` lists what the
  tray actually reads and `buildToolTray()` returns early when it has not moved
  (0.014ms against 38ms); `buildToolTray(true)` forces one, which `applyTheme`
  must use because the icons are canvas bitmaps the signature cannot see inside.
  What makes this tractable is that the tray renders from UI and tool state ONLY
  — the single `game.plants` read in tray.js is `pickAt`'s, the eyedropper — so
  planting, painting, undo and a scheme switch legitimately change nothing there.
  A scheme switch went 50ms to 1.4ms on that measurement, and `activateScheme`,
  the actual scheme work, was **0ms** all along: schemes never cost anything, the
  catalog rebuild did. **The failure mode is a stale catalog**, so
  `verifyTrayCache()` permutes each input, diffs the rendered DOM and names any
  input that moved the DOM without moving the signature. Add an input
  to the tray, add it to the signature and to that list.
  **And ONLY what the catalog reads** (0.9.34): an input it does not read costs
  a full rebuild every time it moves. The signature used to carry nine: the
  brush bar's own state (fill, drift, matrix, free planting, brush size, erase
  mode, woody age), the selection, and the rail's open menu. The brush bar is
  its own element (`#brushBar`, outside `#trayTabs`/`#toolTray`), repainted by
  whichever control changed it, and every writer of those fields does so. And
  `game.tool` goes in through **`catalogToolKey()`**, which folds the rail's
  own tools (`RAIL_ONLY_TOOLS`: hand, select, ruler, pick, shovel) to one key:
  the catalog reads the tool only by comparing it with what it lists, and it
  lists none of those, so the first press of Select, Pick or Erase after
  another rail tool rebuilt it for nothing (cycling them: 12.6 -> 1.4ms). The
  set is NAMED rather than derived from `TRAY_CATS` because that table is not
  the whole list: Edit footprint ('building-edit') is compared on the Site tab
  and is not in it. A test holds the catalog's renderers to never comparing
  against a rail tool; the one comparison there is the category handler's
  click-time eyedropper check. `verifyTrayCache()` cases may carry a `prep`
  run BEFORE the baseline, which is how the rail-tool cases are measured from
  Hand; run from 17 catalog states (each plant and landscape tab with its own
  tool armed, Edit footprint included) it found 0 misses in 42 inputs.
- **A button press should cost what it changes** (the Sep 2026 UI audit,
  0.9.33-0.9.36). The expensive pattern was never one slow function. It was a
  broad refresh — `refreshCanvasTools`, `renderCvRow`, `buildToolTray` — reached
  from dozens of places, each doing the whole job for a change that touched a
  corner of it, and often forcing a synchronous layout of DOM it had just
  rebuilt. Five fixes, each documented where it lives: the sheet lays out only
  on a geometry change (§15, beside the FLIP note); the catalog signature
  carries only what the catalog reads (the bullet above); the Plant rail and
  brush-bar toggles stopped re-arming (§15, beside `visiblePlantChoice`); the
  tool rail is built once (§12); and the Replace dialog, below.
  **The Replace dialog's search filters a list built once** (`replaceCandidates`,
  `replaceThumb`, 0.9.36). Each keystroke rebuilt everything the dialog shows,
  none of which depends on what was typed: the candidate list from
  `trayKeys()` (a catalog SORT, only to sort again by name) with every
  cultivar's search text, all three scope counts (Garden walks every plant),
  and up to eighty `drawPlant` thumbnails, undebounced. The candidates are now
  kept while the source, the garden's filters and the challenge palette hold
  (`plantFits()` for membership; equal names break ties by key, so the order is
  stable); thumbnails sit in a bounded LRU (`REPLACE_ART`) and are re-appended;
  scope counts are taken once per dialog on `ctx.scopeCounts`, since the garden
  cannot change while it is open. The input is debounced at 120ms like Find,
  holds while an IME composes, and clears the chosen replacement with the render
  it feeds, so until the list redraws, the highlighted plant is the one Apply
  would use. One keystroke's render 9.6 -> 0.2ms; a seven-letter word 7 renders
  and 90ms blocked -> 1 render and 0.1ms.
  **How these were measured, so the next one is measured the same way:** real
  Chrome at a desktop and a phone-sized (iframe) viewport, a throwaway profile,
  the demo garden, a driver clicking the REAL buttons, with the app's global
  functions, `getBoundingClientRect`, `getComputedStyle` and
  `createElement('canvas')` wrapped to count what each press does; blocking JS
  per press plus the style and layout it left pending. Counting the work is what
  found these (31 rect reads and 8 probe divs behind a Hand-to-Ruler click);
  frame timings alone showed nothing, since a 6-25ms handler fits between frames
  on a fast desktop. The counts do not survive into the sandbox as timings, so
  `tests/ui-cost.test.js` pins the WORK instead.
- **The catalog has ONE category control: the counted strip.** A `.cat-current`
  dropdown opening a two-group popover (`.cat-pop`) sat beside it until 0.8.70,
  and it had been unreachable the whole time — `display:none` in BOTH responsive
  tiers, which are exact complements, so no viewport could open it, and its
  trigger was the only thing in the app that set `game.catMenuOpen`. It was not
  inert while it sat there: the popover renders both groups, so its plants
  section built on a LANDSCAPE tab too, where the discovery lens is deliberately
  null — and it read `discovery.category` unguarded. Every programmatic route in
  threw, which took **`verifyTrayCache()` down in all three of its
  configurations** (its own `catMenuOpen` case opens the menu, its `trayCat` case
  swings the tab to `landscape`), i.e. the guard against a stale catalog could
  not run at all. Guarded in 0.8.69, deleted in 0.8.70 — the fix is what proved
  nothing but its own tests reached the code. Gone with it: `game.catMenuOpen`
  and its Escape branch, `discoveryAllCategoryLabel`,
  `discoveryCollectionCategoryData`, `.cat-pop` in the compass-chrome selector
  list, and the `selectCat` branch that crossed groups for a popover row the
  strip has no equivalent of (its All row is built in the plants branch only).
  `selectCat` itself stays — the strip selects through it. A test greps for all
  of it, because the way this comes back is somebody re-adding a trigger without
  noticing the popover was deleted under it.
- **An undo names the tiles it moved.** `applySnapshot` used to say nothing, and
  saying nothing means `groundDamageFull` — a full viewport bake AND a full
  region retrace, 87ms + 9.7ms on that garden, on every undo including the
  commonest one, which is undoing a planting and touches no ground at all.
  `locatedGroundDiff` compares terrain and elevation by record IDENTITY, which is
  exact and O(1) per tile because `snapshotState` SHALLOW-copies each layer and
  every writer (`placeTerrainAt`, `paintEdgingAt`, `paintWallAt`, `setElevationAt`)
  builds a fresh record and goes through `setTile`. **Mutate a terrain or
  elevation record in place and the diff silently stops seeing it** — that is the
  invariant, and a test pins it. Houses and building footprints stay unlocated: a
  footprint joins the organic edge classification, so adding one re-classifies
  arcs over an area no tile list describes.
  Naming the tiles was worth nothing on its own, because the bake ALSO rebakes
  when the layer OBJECT is swapped (`groundRefsChanged`, there to catch a load),
  and `applySnapshot` swapped all four ground layers every time. So terrain and
  elevation are now restored IN PLACE (`restoreLayerInPlace`) and the structure
  arrays keep their identity when their content did not move. Only those:
  plants/bulbs/fences and the rest are still swapped wholesale on purpose,
  because `sceneStale` and `ensureShadeMap` detect a restore BY that identity
  change and would go blind to an undo without it.
  **A layer the undo never wrote keeps its map** (0.9.185; `sameLayerRecords`):
  a snapshot is a shallow copy, so such a layer holds the very records the garden
  does, and swapping it for its copy told the scene, the shade map and the tree
  and shrub indexes that something had moved. `applySnapshot` also bumped
  `sceneRev` whatever it undid, so undoing one bed tile rebuilt the scene list:
  53ms on a garden of 16,000 plants. It is bumped now only when a layer the scene
  holds moved, the grade included, since a terrace lifts what stands on it.
  Result on that garden: undoing a planting went **120ms + a 226ms frame** to
  **2ms + 27ms, with no bake at all**. Undoing a terrain edit still bakes at once
  — an isolated edit is a `newBurst`, exactly like painting one tile.
  `applySnapshot` RETURNS its decision (tile count, or 'full') because the count
  cannot be read off `groundDamage` afterwards: the next bake consumes the set,
  and in the test sandbox the rAF stub runs that bake inside `buildToolTray`.
- Copy style: plain, gardener-facing, a little dry. Errors/empty states give
  direction, not mood. (e.g. "Nothing here to lift." not "Oops!")

## Direction & backlog

Reconciled November 18, 2026 (first September 7). `docs/readiness.md` preserves
the original numbered readiness list and distinguishes implementation from
acceptance work; `docs/improvement-audit-2026-10-07.md` marks each of its items
done, dropped or open with the release that closed it.
The waves below record built capabilities; they are not instructions to build
them again. Regional-data gaps remain in `docs/us-regional-plant-roadmap.md`.

**Scope pivot (settled).** The project is **Design-only**: the planner plus the
**Daily design challenge**. The avatar **Story Mode** — the cozy
Animal-Crossing-ish original — had a heavy build-out (seed propagation, NPCs, a
town/shop, an economy, a multi-location world) that was explored and **cut** as
too big for a no-framework canvas app (the propagation feature was built, then
reverted in "Remove Story-mode seed propagation"). The mode was then retired
from the menu, and in **Aug 2026 the avatar itself was deleted** along with
**Visit Gardens**, the read-only stroll that had been keeping it alive. The
reason was carrying cost, not the feature: one read-only view was branching the
renderer, camera, input, tap handling, placement rules and save format, so every
design feature had to be written twice or guarded against a mode nobody starts
in. What survives from that lineage is the **backend-free share-a-file** garden
export/import (`btnShare` / `btnImport`) — a friend imports your JSON and opens
it in their own planner. The shared-garden lobby that had sat unreachable
behind it was deleted in the same pass. (Fuller record: `docs/direction.md`.)

Still open: finer tree-canopy depth slices, regional and seasonal accuracy, practical-export acceptance, and physical-device validation.
**Site placement is built** through Draw/Edit footprint. Legacy roofed houses
still load and render, but their old House picker is unexposed; reintroducing
that picker is an optional feature decision, separate from site authoring.
Live collaboration is not on the roadmap; if it ever returns it starts from
`sGet`/`sSet` and a real server, not the removed tab-local scaffolding.

- **Shrub leaf-out and leaf drop** *(built, 0.9.60, with the shrub habits)*:
  `woodyLeafOut` reuses the trees' timing, stages and sprite key; see the
  0.9.60 note in the catalog section. The clipped topiary still has no stages
  (a beech or hornbeam hedge holds its dead leaves and greens in spring as one
  colour change, which a block cannot show leaf by leaf).
- **Matrix/scatter mode** *(built)* — interplant at authored spacing through
  `matrixSpacingBlocks`/`placePlantAt` and the Matrix brush controls.
- **Plant health / water** *(unscheduled idea)* — establishment failure and
  watering during dry spells are not implemented or required for this release.
- **More species** — two native-gap passes and a focused European/Oudolf pass are
  landed (purple and white prairie clovers, blue grama, northern sea oats,
  ironweed, woodland-edge goldenrod/aster, turtlehead, golden ragwort, trout
  lily, Michigan lily, large beardtongue, rough-stemmed goldenrod, moss phlox,
  false sunflower, Molinia 'Transparent', Macedonian scabious, great masterwort,
  Pyrenean sea holly, stonecrop 'Matrona', and mountain fleece 'Firetail').
  A **landscape-shrub pass** is landed — the ordinary flowering backbone the
  catalog was missing between prairie forbs and clipped boxwood: ninebark,
  red-twig dogwood, a five-species Viburnum group (arrowwood, cranberrybush,
  Koreanspice, doublefile, blackhaw), a Lilac group (common, Miss Kim,
  Bloomerang), a Spirea group (Japanese, bridal wreath), winterberry holly,
  black chokeberry, and inkberry holly. It added five shared `bush` `look`
  knobs rather than per-species branches — `bloomStyle` (`cluster` corymbs,
  `panicle` lilac trusses, `spray` arching canes), `twigN`, `berryN`, the
  per-season `twig` colour, and `broadleaf` (an informal evergreen leafy mound
  in the `clip` family, used by inkberry — NOT a smooth clipped topiary ball;
  distinct from boxwood's smooth dome and yew's needle sprays). A second
  **transatlantic high-priority shrub pass** is also landed: rhododendron and
  deciduous azalea, shrub rose, forsythia, weigela, mock orange, shrubby
  cinquefoil, American and European elder, common and hybrid witch hazel,
  summersweet, Virginia sweetspire, buttonbush, fothergilla, American
  beautyberry, Choisya, two camellias, skimmia, pieris, blue holly, mountain
  laurel, Photinia 'Red Robin', laurustinus, cherry and Portuguese laurels,
  hebe, and sweet box. They remain on the shared `bush` renderer and extend its
  data grammar rather than adding species branches: `habit` controls low mound,
  arching/fountain, vase, upright, open, and layered armatures; bloom placement
  adds `bareStem`, `stemAxil`, `truss`, `rose`, `scattered`, `looseCluster`,
  `flatCorymb`, raceme variants, `bottlebrush`, `globe`, and `shortSpike`;
  `flowerShape` distinguishes stars, cups, trumpets, bells, ribbons, rosettes,
  camellias, and calico cups; `seedAlong` makes beautyberry's stem collars;
  `compound` and `newGrowth` carry elder/Choisya leaf structure and red-tipped
  Photinia/Pieris growth. Evergreen foliage is independent of clipped topiary.
  A **flowering-tree pass** is landed (Aug 2026): flowering dogwood, white
  fringetree, Washington hawthorn, American plum, sourwood, Kentucky
  yellowwood, tuliptree, Ohio buckeye and American basswood as natives, plus a
  Crabapple group, a Magnolia group (star + saucer as sibling species, since a
  cultivar may not exceed its species' `heightIn`) and Japanese tree lilac.
  The catalog previously had shade trees and conifers in depth but almost no
  tree grown FOR its flowers — ten of fifty-three bloomed — which in a small
  garden is the largest single planting decision. Bloom now runs unbroken
  March (star magnolia, the maples) through July (basswood, sourwood).
  **Bloom months belong in `BLOOM_MONTHS`, not on the entry**: line ~3016
  copies that table over `PLANTS`, so an inline `bloomMonths` survives only
  while the key is absent from the table and is silently overwritten the day
  someone adds it. Note also that the 4-season `sea` model and the 12-month
  calendar deliberately do NOT line up — an aster's flower is authored as a
  Fall event because that is when it reads in the garden, though its calendar
  bloom starts in August, and forcing a Summer `bloom` colour to match would
  make it flower in the game's summer. `planColor` already resolves a bloom
  colour from any season, so the calendar is correct without that.
  The upright tree-conifer pass is landed (spruce/fir/hemlock, pine, true
  cedar, arborvitae/juniper/cypress, and weeping habits), and so is the
  low/dwarf-conifer pass (0.9.47: the `bun` and `mat` habits for bird's nest
  spruce, globe blue spruce, mugo pine and creeping juniper). A focused bulb audit is landed (Aug 2026):
  shared goblet/trumpet/bell/lily/raceme/allium/Dahlia grammars now separate the
  former six generic silhouettes; drumstick allium, golden crocus, straight
  martagon lily, American Turk's-cap lily, English bluebell, and ivy-leaved
  cyclamen fill the strongest naturalistic and regional gaps. The balance pass
  that followed (Oct 2026) added the three named candidates: **hyacinth**
  (*Hyacinthus orientalis*, a base species with 'Delft Blue', 'Pink Pearl' and
  'Carnegie'), the April bulb with scent and the first real pink of mid-spring;
  **Allium 'Mount Everest'** (a stipitatum hybrid, `provenance:'hybrid'`), the
  only WHITE among the eleven ornamental alliums; and snowdrop **'S. Arnott'**
  (nivalis x plicatus, hybrid), which is depth rather than a gap. Both new
  bases state `nativeTo`/`provenance` inline; hyacinth is in the browse and
  squirrel resistance lists. Further bulb work should wait for a real gap.
  A **fern pass** is landed (Aug 2026), and like the shrub passes it extended
  the data grammar rather than adding species branches. The `fern` form had no
  `look` knobs at all — nine fronds, one fan angle, one leaflet size baked in
  as literals — so the four ferns in the catalog differed only in colour. Frond
  carriage is now data (`fronds`, `spread`, `arch`, `reach`, `frondLen`,
  `bow`/`bowY`), so is the cut (`pinnaN`/`pinnaLen`/`pinnaTip`/`pinnaW`,
  `taper:'both'` for New York fern's twice-tapered blade), and so is the stipe
  (`stipe`/`stipeW` — maidenhair's near-black wire, 'Lady in Red'). Two
  architecture switches carry what numbers cannot: `frondStyle:'strap'` for
  undivided fronds (hart's tongue, drawn through `drawLeaf`), and
  `fertileStyle` `'stick'`/`'spike'`/`'bead'` for the fertile frond, which is
  the entire winter identity of the ferns that hold one — cinnamon fern's
  woolly clubs, the sensitive fern's black bead-sticks. Added: cinnamon, royal,
  interrupted, northern maidenhair, sensitive, hay-scented, New York and
  Goldie's wood fern as natives, plus the garden staples the catalog had none
  of — Japanese painted fern (with 'Ghost'), autumn fern, male fern, soft
  shield fern, hart's tongue and Japanese holly fern.
  Two things the pass measured and that are worth not re-litigating. The old
  pinna loop `for(f=0.25; f<=0.95; f+=0.14)` accumulated float error onto
  0.9500000000000001 and so drew FIVE leaflets stopping at 0.81 — **every frond
  in the game was bare-tipped**. Stepping from a count fixes it; the default
  stays at five so the fix is free, because cost here is shape instances (§11a)
  and going to six measured +15.1% while the parameterisation itself measured
  +0.6% (FNV-1a pixel hashing of 18 species x 4 seasons x 2 seeds confirms every
  other default reproduces the old renderer byte for byte, 0/144 differing).
  And the retuned ferns ARE more expensive — the four originals go 180 to 307
  pinna instances — but that is a return to normal, not a regression: measured
  across all 294 herbaceous species the fern median is 138us against a catalog
  median of 119us, and the priciest fern (hay-scented, 247us) ranks 42/294,
  far below shipped species like switchgrass at 654us. They were cheap because
  they were all the same plant.
- **Editing tools** (built except the explicitly open ideas):
  - **Pencil** *(unscheduled idea)* — a dedicated stroke tool; ordinary
    freehand planting/material strokes already use drag-to-paint.
  - *(Built)* **Bucket fill** — the **Fill** tool floods the connected
    region of one ground material with the armed brush (plant or landscape);
    see `doFloodFill` in the canvas-toolbar notes above.
  - *(Built)* **Eyedropper** — the **Pick** tool samples a tile's plant or
    material onto the brush (`pickAt`); see the canvas-toolbar notes above.
  - *(Built)* **Selection tool** — marquee a region to move, duplicate,
    rotate, or erase the plants/terrain inside it (see the Select tool in the
    canvas-toolbar notes above). Resize-in-place is built too (below the
    Select notes).

### UX + design-feature implementation record (waves)

The historical build order from a UX/UI audit + a curves/brushes/features
consultation (mid-2026). Waves 0–6 below are implemented;
the current UI supersedes some original control-placement proposals.
The sequence established the shared preview, brush, and footprint primitives
before their consumers, then settled the mobile layout after its controls were
known. Those foundations are in place. Anything touching the render loop
(preview toggle, ghost, curves, overlays) lands behind the debug-HUD phase
timers and, if it feeds a cache, becomes part of that cache key — A/B on a
stress garden before merge (see the perf notes in §11).

- **Wave 0 — Initial usability fixes** *(built)*: `chooseFillMode` connects the
  brush-bar Fill control to `game.fillMode`; catalog scrolling, viewport resize
  handling, popover placement, and drawn search icons are implemented. Further
  device regressions belong to acceptance testing, not an unbuilt Wave 0.
- **Wave 1 — Preview and editing confidence** *(built)*: gardens open with the
  clock paused and Established preview; Today/Established controls, visible
  armed-brush status, and explicit tool selection are in place. `duplicateWorld`
  copies the saved garden through IndexedDB and the serialized index writer.
- **Wave 2 — Shared interaction primitives** *(done — `brushOffsets` disc
  predicate + `game.brushSize` + `stampBrushAt`; `sizable` flag on
  path/bed/water/raise/lower/level; erase unified onto the shared size;
  size dots in the brush bar + Erase tray via `setBrushSize`; cursor footprint
  ghost `drawBrushGhost`, cream for paint / red for erase, hover-only)*:
  cursor footprint ghost (generalize `drawShrubFootprint` — previews disc area,
  erase area, and plant spacing before commit); disc-brush engine (shared
  `game.brushSize`, a disc predicate generalizing `eraseBrush`'s box loop; unify
  erase sizing onto it; `sizable` flag in `TOOLS`; size dots in the brush bar,
  reused in the erase control).
- **Wave 3 — "Curves & Brushes"** *(done — smoothed terrain via
  `buildTerrainRegions`/`paintTerrainBlobs` with the `terrainLoopCache` keyed by
  `groundDataSig()`; `game.edgeStyle` organic/formal, seeded by
  `edgeStyleFromType`, Edge chips in the Landscape tray; `game.matrix` scatter
  gated by `matrixSpacingBlocks` in `placePlantAt`, Matrix beside Draw/Drift)*:
  smoothed terrain rendering — reuse the plan sheet's `traceOutlines`/`smoothLoop`/
  `planJitter` pipeline in `paintGround`, **caching traced loops in world space
  keyed by `groundDataSig()`** so tracing runs only on edit, not per pan frame
  (data model unchanged — tile-truth for rules; the spline is inward-bounded);
  Organic/Formal edge style on Path/Bed chips, defaulted from the questionnaire
  style (`prairie`/`cottage` → organic, `formal`/`modern`/`japanese` → crisp);
  Matrix/scatter brush ("Matrix" beside Draw/Drift — places a species at its real
  `space` within the painted region, skipping occupied tiles, enabling two-layer
  interplanting).
- **Wave 4 — Mobile layout** *(built, with later refinements)*: a tri-state
  bottom sheet, searchable category navigation, compact view menu, tool rail,
  brush-bar erase controls, zoom/fit controls, two-finger undo/three-finger redo,
  and selection actions. Select and Ruler now live on the rail; Rotate and
  Layers remain view controls. The anchored action pill and gesture cancellation
  provide selection feedback. Validate these on physical devices; do not
  restore the obsolete tray or control arrangement from the original proposal.
- **Wave 5 — Measure & analyze** *(built)* (the ruler + the overlay family, shared render
  pattern): tape-measure mode (tap-tap or drag, reusing `drawSelDimLine`/
  `selMetricLabel`; entry via top bar / view-tools popover) + a free
  cumulative running-length label during path/fence drags (fast pointer gaps
  are filled and visited edges are counted once), plus unique painted-area
  feedback for bed/water. Selection actions show dimensions/area and More →
  Estimate materials computes actual selected bed area, exposed edging, 2/3/4in
  mulch volume, placed counts, and armed-species spacing estimates. Overlay
  family clustered (touching the Layers overlay section once):
  edge-rulers overlay (desktop/tablet only), hydrozone/moisture overlay (`moist`
  data), `heightIn` data pass + height overlay, real eye icons in the Layers
  menu; global plant search scope with jump-to-category.
- **Wave 6 — Site-accuracy & polish** *(built)*: true north at plot setup and
  Build → Site (an arbitrary clockwise bearing rotates the derived sun path,
  compass markers, plan arrow, shade maps, and tree-placement shade preview);
  exact species+cultivar replacement from plant details
  or selection More, scoped to one/selection/garden with preflighted blocked
  positions and one undo step; *(built)* one calibrated site-photo reference
  under Build → Site (drag/pinch transform, two-point known-distance
  calibration plus a full-photo-width fallback, opacity, fit/rotate/nudge,
  Cancel/locked Done, visibility in Layers). The photo is
  resized to a bounded JPEG data-URL and stored as `game.underlay` outside
  `GAME_LAYERS`, so ordinary undo snapshots never clone its base64 payload. It
  composites above the opaque ground cache but below plants, structures, and
  analysis overlays. A device-local left-handed preference mirrors the mobile
  tool rail and its dependent transient chrome while preserving the user's
  camera and the rest of the HUD.
- **Former floaters — both built:** the bloom calendar uses Jan–Dec columns
  from `bloomMonths` (`bloomRows`/`openBloomCalendar`, io.js). Exact species and
  cultivar replacement supports one plant, a selection, or a garden
  (`startReplacePlant`/`applyPlantReplacement`, tray.js). Local seasonal accuracy
  remains separate from the existence of the calendar.

### Trees & Shrubs roadmap (T1–T12, from the mid-2026 woody audit)

An architecture/UX audit of the woody-plant system produced twelve tickets in
three phases. Core findings it addresses: the Established preview was
visual-only (mature-looking trees cast no shade, drew dot-sized plan circles);
trees have no footprint or spacing while shrubs hard-reserve mature spread;
tree visuals are ~24× compressed vs near-1:1 perennials (white oak `cw:160`px
≈ 2 tiles drawn vs `spread:900`″ = 50 tiles real); spread→radius conversion is
written four ways before T2 centralized it in `woodyRadiusTiles`/
`woodyVisualCw`; everything woody hard-blocks (no soft warnings); placement
previews are shrub-only and desktop-hover-only; selection moves bypass
footprint invariants. Guiding principle (T1, now load-bearing): **what you SEE
follows the preview; what's LEGAL never does** — rules plan for maturity the
way shrub reservations always have (`shrubFootprintTiles(..., mature=true)`).

- **Phase 1 — model coherence (before any new woody features):**
  - *(built)* **T1 `effectiveEstab`** — one establishment lens for visuals
    (shade washes/stunting, plan circles, footprint styling, card) vs true
    establishment for placement rules; dual shade-map slots
    (`ensureShadeMap(real)`); preview flag in `sceneKey`/`shadeMapKey`;
    hover shade diamond red only where placement actually refuses, amber for
    preview/future canopy. See the §9 note.
  - *(built)* **T2 unify spread→radius** — one `woodyRadiusTiles`/
    `woodyVisualCw` + `isTreeDef`/`isWoodyDef`; swept the stringly
    `type==='shrub'||type==='tree'` runtime sites. Zero behavior change.
  - *(built)* **T3 tree placement rules** — the trunk stays a hard one-tile
    footprint (occupancy already stops two trees, or a tree and a
    perennial/bulb, from sharing a tile); the canopy area is deliberately
    left open for underplanting, and bulbs-under-canopy is allowed (only the
    same trunk tile refuses, via the existing woody check). The new behavior
    is a **soft same-/mixed-species spacing warning**: `nearestTreeCrowder`
    (world.js) finds the closest tree the just-placed one lands inside the
    spacing of — judged by the AVERAGE of the two species' `space`, so a big
    oak beside a small redbud is rated by their real needs — and
    `treePlacedMessage` (commands.js) toasts it in real feet on placement. It
    never blocks (previews T9's soft-warning direction). Trunk multi-tile
    footprints for giants were scoped out (a real trunk is ~1 tile; visual
    mass is T10's job, not a rules footprint). Test: "trees soft-warn on
    crowded spacing but never block, and the trunk refuses underplanting".
  - *(built)* **T4 selection ops respect woody footprints** — `selValidDest`/
    `commitSelectionOffset`/`rotateSelection` validate moved shrubs (and T3
    trunks) like house placement already does. Since 0.9.61 that is the stem
    tile alone (`selectionWoodyStemDestValid`), and `shrubFootprintOverlapsRect`
    is gone. Test: "selection move validates the tile a shrub or tree stands on".
  - *(built/current)* **T11 QA** — woody tests now cover the landed rules:
    T1's display/rules shade-map split plus scene stunting, T3's trunk refusal
    and soft spacing warning message, T4's selection-move refusal, T5's
    placement ghosts, T6's plan radius/legend path, and T8's mature canopy
    overlay. T9's active-canopy soft-warning policy is also covered by placement tests.
- **Phase 2 — make the model visible:**
  - *(built)* **T5 placement ghost for trees/shrubs** — trunk diamond + dashed mature
    canopy + shade sweep before drop; on touch, anchored to the armed state
    (no hover exists). Ghost must reuse the same radius function as placement.
  - *(built)* **T6 honest plan sheet** - canopy circles use the display lens
    (Today = current reach, Established = mature reach); the legend explains
    dashed mature crowns, and shrub blobs use the T2 radius function.
  - *(built)* **T7 woody plant card + Library sizing** — lead with mature H×W in feet
    (`plantMeasure()`/`matureSizeText()`), years-to-size, "crown covers ~N tiles"; Library's
    Mature size line gains height.
  - *(built)* **T8 "Mature canopies" overlay toggle** — Layers→Overlays, dashed rings
    for all woody at mature size; off by default, flag-gated like Shade.
  - *(built)* **T12 docs** — plants.js/CLAUDE.md document per-field units
    (inches-truth: `space`/`spread`; px-art: `h`/`cw`) and footprint policy.
- **Phase 3 — behavior changes and the big lifts:**
  - *(built)* **T9 soft-warning policy** — `PLANT_PLACEMENT_POLICY`
    (commands.js) states each placement rule's mode in one table: occupancy,
    woody trunk (a tree's trunk and, since 0.9.61, a shrub's own tile) and
    water stay HARD; active-canopy-sun, tree spacing and shrub spacing are
    SOFT. Full-sun plants place under an active canopy with an
    amber warning toast (`toast(msg,'warn')`, `#toast.warn`) — the stunted
    render and Struggling card already show the consequence.
  - *(built)* **T10 woody visual rescale + age-at-placement** — TREES only
    (shrubs already drew at ~half true width): `woodyVisualCw` blends art
    `cw` toward true screen width in log space (`exp(0.58·ln cw +
    0.42·ln realPx)`, capped below real) — white oak 160→605px (~3.8×, ~16%
    of true 3800px), redbud ~3×, small trees nearer real; narrow cultivars
    stay narrow because `cw` remains the shape signal. `woodyVisualH` scales
    `h` by the same factor; inside the tree/conifer/bamboo branches a `vs`
    factor scales trunk/branch strokes, flower/seed sizes, and leaf blobs
    trade size for count (`leafMul`, coverage constant) so giants read as
    foliage, not balloons. Icon/preview fits (tray ×3, sheet swatch,
    library) measure `woodyVisualH` so big trees aren't clipped. **Age seg**
    (New/Young/Mature) replaces the no-op Grid/Free for woody brushes:
    `game.woodyAge` + `chooseWoodyAge` + `woodyPlantedDay(def,age)` backdate
    `d` by whole `YEAR_DAYS` (growing-day exact: Mature = full `grow` years
    → estab 1, Young ≈ half); entering a garden defaults it to Mature.
    (0.9.221 replaced the Age seg with height chips and a fixed size on the
    record, `sz`: see the note in §9.) A
    mature-placed tree drives TRUE-establishment shade at once, and (per T9)
    full-sun underplanting still places with the amber warn. **Sprite
    safety**: `makePlantSprite` clamps giant bakes to ≤1024px instead of
    bailing (blit upscales slightly soft at high zoom); entries carry
    `want`/`capped` so resolution-capped giants never rebake while zooming
    in. **The below-grade allowance is `plantDrawBelow(P,growth,H)`** (draw.js)
    — the cast ground shadow (`plantShadowR`, which `drawPlant` also paints
    from, so the two cannot drift) or a weeping conifer's cascade
    (`coniferWeepBelow`), whichever hangs lower. It used to be a flat 18px
    floor that never asked what was drawn down there, and **76 of 335 species
    guillotined their own shadow along the bottom edge of the bake** — a hard
    dark line under every tree, fully opaque on sotol, while the ellipse wanted
    29 (arborvitae) to 102 (cottonwood) units. Like a clipped curtain it
    appeared only once the sprite governor engaged, i.e. on dense gardens and
    never in the procedural path you would debug in, which is the whole reason
    the bound and the drawing have to read one function. Cost: +7.9% sprite
    memory across all species (74.6MB→80.5MB baked at full growth), zero change
    in how many bakes hit the 1024px resolution clamp (none do), tallest sprite
    870→962px. A test walks the real transform of every species at two growth
    buckets and asserts the box contains the drawing. Stress A/B (562 plants, 35 mature trees + 59 mature shrubs):
    75ms procedural / 11.7ms sprites — statistically identical to the same
    garden un-aged (77/12.6), i.e. no stress regression; realistic mature
    design garden (200 perennials + 6 mature trees) runs 1.8ms/frame.
    Follow-ups landed with it: **`heightIn`** (real mature inches, required
    on all woody plants + resized woody cultivars — see the units table) so the plant
    card/Library report a white oak as 90 ft, not the px-art 11 ft; and a
    lower **tree sapling floor** (0.12 vs the classic 0.25/0.3 in draw.js —
    the sprite box keeps the bigger floors as safe margin) so a day-one
    tree draws as a whip (~12% of mature height, pixel-verified 61px vs
    521px) instead of a 20-ft "sapling".
  - Then: tree canopies rendering across tile boundaries with their own depth
    slices (the long-standing woody follow-up above), seasonal canopy,
    growth-timeline scrub.
