# Shrub flower audit (December 2026, 0.9.215)

Every shrub in the catalog drawn in flower and set against what its real flower
looks like. The question for each was: would a gardener who knows the plant
recognise its bloom from the drawing?

## Fixed since

- **0.9.216, the flat-topped heads** (cause 1 below). Arrowwood, blackhaw,
  red-twig dogwood, Japanese spirea, both photinias, Koreanspice, laurustinus,
  doublefile, New Jersey tea and California buckwheat now draw as the plant
  does, and cranberrybush's flowers are now lacecaps. Cranberrybush still has
  oval leaves where the real ones are 3-lobed, so it stays on the list.
  Now-and-proposed sheets: `docs/shrub-flower-audit/flat-heads-1.png` and
  `flat-heads-2.png`.
- **0.9.217, no flowering shrub falls back to one blob** (cause 2 below).
  Winterberry and Blue Princess holly have small star flowers in the leaf
  axils, fragrant sumac yellow catkins on bare twigs in March and April before
  its leaves, flame acanthus orange tubes, damianita yellow daisies and Apache
  plume white five-petalled flowers with yellow centres
  (`docs/shrub-flower-audit/six-blobs.png`). Still open: the sumac's catkins
  hang where the real ones stand up, and Apache plume shows its plumes only
  after flowering (cause 6).
- **0.9.218, the elders, and berries that wait for the flowers** (cause 6 and
  the elders' plate size). American and European elder and 'Eva' flower in flat
  lacy plates of five rays about 10 in across (`headForm:'compound'`), and their
  fruit hangs in heavy clusters on red-purple stalks where the plates were. A
  shrub that opts in with `look.fruitAfter` has no fruit before its flowers,
  green fruit on the heads that have finished while the bloom fades, and ripe
  fruit once it is over: the elders, salal, low Oregon grape and California
  coffeeberry (`docs/shrub-flower-audit/elders.png`, `berries-wait.png`). Still
  open: low Oregon grape's berries are blue from early July, about a month
  ahead of the real plant, since a sprite knows only before and after the bloom.
  Fruit held over from last year (sweet box, heavenly bamboo, skimmia,
  laurustinus, the witch hazels) is left as it was.
- **0.9.220, forsythia lined with gold** (cause 3 below, for forsythia). Border
  forsythia and Gold Tide carry their flowers along every cane, a pair of
  clusters at each node, from near the foot of each stem to its tip
  (`look.flowerCanes`), where about 120 sat at the twig tips: about 3,400 on a
  full-size border forsythia. The flowers fade out one by one as the first
  leaves come, and keep their places while they do
  (`docs/shrub-flower-audit/forsythia.png`). Spicebush and winter jasmine
  passed under the old cap and keep it.
- **0.9.222, rhododendron trusses and azalea clusters** (cause 5 below).
  Catawba rhododendron and 'Roseum Elegans' flower in rounded trusses of 15
  funnels at their branch tips (`headForm:'truss'`), throats a deeper pink, a
  few faint freckles on the upper lobe; swamp azalea in clusters of seven
  slender pinkish tubes with flared white mouths and long stamens
  (`headForm:'azalea'`). Skimmia and mountain laurel keep the shared truss
  (`docs/shrub-flower-audit/rhododendron.png`, `swamp-azalea.png`). Not
  changed: the catalog gives swamp azalea as 10 ft tall where MBG gives 3-5 ft.
- **0.9.225, candles and grape clusters** (cause 4 below). Summersweet,
  'Hummingbird' and 'Ruby Spice' carry one slender candle at each flowering
  tip, cherry laurel three fat upright candles along each shoot ('Otto Luyken'
  smaller ones), Portuguese laurel long candles held up and out with the side
  of the shrub, and Texas mountain laurel hanging bunches of violet pea flowers
  with darker buds at their ends and a white mark on some flowers
  (`headForm:'candle'` and `'grape'`). Each opens from its base, so the end is
  still in bud. Pieris, salal, low Oregon grape and Vine Hill manzanita keep
  their racemes (`docs/shrub-flower-audit/summersweet.png`,
  `cherry-laurel.png`, `portuguese-laurel.png`, `texas-mountain-laurel.png`,
  `racemes-closeup.png`). At garden scale the laurels' flowers are small round
  marks, not the open cups of the real plant.
- **0.9.227, flowering before the leaves, and in leaf** (cause 7 below).
  Dwarf fothergilla and 'Blue Mist' carry their bottlebrushes on bare stems
  through April and leaf out from late April into May (`look.bloomFirst`). Lilac and its
  cultivars, Koreanspice, blackhaw, bridal wreath, weigela and tree peony are
  in full leaf on the day their bloom is full (`look.leafFirst`), where they
  came into full bloom on bare branches in mid-April (worse than the
  three-quarters out written below: that was at the middle of the bloom).
  Highbush blueberry and the currants flower as their leaves come and keep
  the usual timing. Fragrant sumac was already fixed in 0.9.217
  (`docs/shrub-flower-audit/fothergilla-leafout.png`, `lilac-leafout.png`,
  `viburnum-leafout.png`, `spirea-weigela-peony-leafout.png`). Still open:
  fothergilla's bottlebrush reads as a hollow feather, which shows more on
  bare stems (fixed in 0.9.230, below).
- **0.9.230, fothergilla's bottlebrush.** Dwarf fothergilla and 'Blue Mist'
  flower in fuzzy white brushes about twice the real 1-2 in, two to a shoot,
  built in the round: white filaments tipped with yellow anthers over a small
  cream core (`headForm:'brush'`). Far out each is a soft white tuft with a few
  yellow flecks (`docs/shrub-flower-audit/fothergilla-bottlebrush.png`,
  `fothergilla-bottlebrush-closeup.png`, `fothergilla-bottlebrush-12x.png`).

The grades below are the audit as it was taken on 0.9.215.

## What was checked

118 shrub records and 104 cultivars. 95 species draw flowers and were graded.
The rest have nothing to grade: the 13 clipped hedges and topiary (boxwood, yew,
beech and hornbeam flowers are inconspicuous, and yew does not flower), inkberry,
5 dwarf conifers, coontie, and three shrubs the catalog draws without flowers
(staghorn sumac, coralberry, coppiced smokebush; see the notes at the end). Of
the cultivars, the 32 whose flowers differ from their species' were drawn as well.

Each shrub was drawn by the app's own `drawPlant` in its bloom season, on the
day its bloom peaks (the middle of the full-bloom plateau of its `bloomMonths`),
at the leaf stage the garden gives it that day, in full bloom. Each sheet shows
the whole shrub at about garden scale (100% zoom at device scale 1.5) beside a
3x close-up of the part of the shrub with the most flower colour in it. The
sheets are in `docs/shrub-flower-audit/` (not committed): `fails.png`,
`needs-work-1.png` and `needs-work-2.png` hold only the shrubs that did not pass,
and `all-sp01..12.png` and `all-cv01..04.png` hold everything.

The real flowers come from Missouri Botanical Garden's Plant Finder, which had a
page for 78 of the 118 (flower form, size, colour and timing, quoted in the
notes below), and general horticultural references for the western and
southwestern natives it lacks.

## The standard

- **Pass**: right colour, right kind of flower head (flat plate, cone, spike,
  bell, single flower) in the right place (tips, along the stems, hanging,
  held above the leaves), and roughly the right amount of it. Small things a
  close-up shows (an anther colour, a stem colour) are noted but do not fail it.
- **Needs work**: the colour and place are right, but the head's shape, size or
  abundance does not read as the real thing, or something else seen with the
  flowers is wrong (fruit already ripe, the wrong stem colour).
- **Fail**: the drawing shows a different kind of flower from the one the plant
  has, shows flowers where the real plant has none worth seeing, or leaves out
  the bloom the plant is grown for.

## Results: 55 pass, 28 need work, 12 fail

### Fail (12)

| Shrub | Real flower | Drawn | Why |
| --- | --- | --- | --- |
| Border forsythia | Bare stems lined end to end with 4-lobed yellow bells: the whole shrub a solid gold cloud | Bare stems with a sparse sprinkle of small yellow X's | Stem flowers are capped at about 120 for the whole shrub (`count` in the bareStem pass); a forsythia carries thousands |
| American elder | Flat-topped cymes of tiny cream flowers to 10 in across, June; black fruit in late summer (MBG) | Small white crescents of a dozen florets, beside ripe black berry bunches | The dinner-plate heads are the plant, and the berries are drawn ripe while it flowers (see "Fruit drawn in flower" below) |
| European elder | As American elder, cymes to 10 in (MBG) | As above | As above; 'Eva' (Black Lace) has the same two faults in pink |
| American cranberrybush | Lacecap: 3 in flat cymes of tiny fertile florets ringed by large white sterile ones; 3-lobed maple-like leaves (MBG) | Small knots of 8 white pellets; oval leaves | No sterile ring, so no lacecap; the leaves are the wrong shape too |
| Catawba rhododendron | Dome-shaped trusses of 15-20 lavender-pink funnels at every branch tip (MBG) | One small lilac pinwheel per tip | The 9 funnels of a `truss` overlap into what reads as one flower; the shrub never looks covered |
| Dwarf fothergilla | Dense 1-2 in white bottlebrushes of stamens with yellow anthers, before the leaves (MBG) | Hollow fishbone outlines like white feathers, over a shrub in full leaf | The bottlebrush is a stalk with a ladder of strokes and dots, which reads as an outline, not a brush; and it is not marked as blooming before leaf-out |
| Winterberry | Tiny greenish-white flowers hidden in the leaf axils | One large white egg at each twig tip | No `bloomStyle`, so it falls to the default one blob per tip |
| Blue Princess holly | Tiny white axil flowers, inconspicuous | One large white egg per tip | As winterberry |
| Fragrant sumac | Small clusters of yellow catkins at the twig tips, before the leaves (MBG) | A yellow bead on a stalk at every tip, in leaf | Default blob; and drawn in leaf |
| Flame acanthus | Slender red-orange tubes 1-1.5 in long, abundant (MBG) | One round orange ball per tip | Default blob: reads as berries |
| Damianita | Bright yellow daisies covering a needle-leaved mound | Yellow eggs | Default blob; the catalog already draws daisies (brittlebush) |
| Apache plume | White 5-petalled rose-like flowers about 1 in across | White eggs | Default blob |

### Needs work (28)

| Shrub | Real flower | Drawn |
| --- | --- | --- |
| Arrowwood viburnum | Flat-topped corymbs to 4 in (MBG) | Knots of 8 white pellets |
| Red-twig dogwood | Flat-topped cymes to 2.5 in (MBG) | Pellet knots |
| Blackhaw viburnum | Flat-topped cymes to 4.5 in (MBG) | Pellet knots |
| Koreanspice viburnum | Red buds opening pink to white in 3 in snowballs (MBG) | Small pale pellet knots, no red buds |
| Doublefile viburnum | 2-4 in flat lacecaps in rows along the tiers (MBG) | The rows along the tiers are right; the heads are pellet knots |
| Laurustinus | Pink buds opening white, round 4 in clusters (MBG) | Small white pellet knots; the pink appears only in winter |
| Japanese spirea | Flat-topped pink corymbs that cover the foliage (MBG) | Sparse pink pellet knots |
| 'Red Robin' and 'Little Red Robin' photinia | Flat 4-6 in panicles of white | Pellet knots |
| New Jersey tea | Cylindrical 1-2 in clusters on long stalks above the leaves (MBG) | Pellet domes sitting on the leaves |
| California buckwheat | Pompom heads held on long bare stalks above fine foliage | Pellet knots on the foliage |
| Heavenly bamboo | Loose upright panicles of white with yellow anthers (MBG) | Pellet knots |
| Sweet mock orange | 1.5 in 4-petalled cups in clusters of 5-7, covering the shrub (MBG) | Few, small clusters; the double 'Snowbelle' draws better than its species |
| Swamp azalea | Clusters of 4-9 tubular flowers with long stamens (MBG) | One white pinwheel per tip |
| Bridal wreath spirea | Arching canes weighed down with flat white umbels along their tops | Strings of white beads up mostly upright canes |
| Highbush blueberry | Loose clusters of hanging urns (MBG) | Urns stacked up the twigs like a chain |
| Summersweet | Dense fuzzy upright candles 2-6 in (MBG) | A ladder of spaced bells on a bare stalk |
| Cherry laurel | Dense upright 5 in racemes of tiny cup flowers (MBG) | Thin ladders of bells, barely visible on so large a shrub |
| Portuguese laurel | Long dense racemes of cream flowers above the leaves | Thin ladders of bells |
| Texas mountain laurel | Dense wisteria-like grape clusters of violet peas | Thin, sparse strings |
| Blueblossom | The shrub smothered in small blue clusters | Sparse blue clusters |
| Firebush | Terminal clusters of red-orange tubes (MBG) | Tubes strung in lines down the stems |
| Turk's cap | Single nodding red flowers in the leaf axils | Crowded upright columns of them |
| Cenizo | Single purple bells from the leaf axils, all over the silver shrub (MBG) | Stacked in columns |
| Brittlebush | Yellow daisies held well above the foliage on long branched stalks, yellow centres | Daisies sitting on the foliage, brown centres (brown is var. *phenicodonta*) |
| Bunchberry | One flower per stem: four oval white bracts round a tiny greenish centre, over a whorl of leaves (MBG) | Square white tiles with a large green middle, several on an umbel, no whorl |
| Salal | Hanging racemes of pink-white urns; berries in late summer | Flowers right; ripe purple berries drawn with them |
| Winter jasmine | Yellow flowers on bare green, square stems (MBG) | Flowers right; stems brown |
| Lilac 'Sensation' (cultivar) | Purple florets edged in white, the cultivar's whole point | Plain purple |

### Pass (55)

Ninebark and its 15 cultivars (approved from photographs in 0.9.170), common,
'Miss Kim' and Bloomerang lilac and the cultivars, black chokeberry (MBG: small
5-6 flowered clusters, which the knots fit), lowbush blueberry, Bonica rose,
weigela and 'Alexandra', shrubby cinquefoil and 'Abbotswood', all four witch
hazels, Virginia sweetspire, buttonbush, American beautyberry, Mexican orange
blossom, both camellias and 'Nuccio's Gem', skimmia, pieris, mountain laurel and
'Minuet', Anderson's hebe, dwarf sweet box, smokebush (0.9.164), all seven
hydrangeas and their cultivars (0.9.163), both hazels, Cleveland sage,
California coffeeberry, red-flowering currant, low Oregon grape, saw palmetto,
Simpson's stopper, rubber rabbitbrush, mountain mahogany, golden currant, Texas
rock rose, trailing indigo bush, jojoba, pink fairy duster, yaupon holly,
spicebush, prickly rose, tree peony, wintersweet, sweet olive, Vine Hill
manzanita, and leadplant.

Small things the close-ups show on passing shrubs, none of which changes what
the plant reads as:

- Leadplant: no gold anthers on the purple spikes (MBG names them).
- 'Jelena' witch hazel: last year's capsules drawn as strings of brown beads.
- Dwarf sweet box: the black berries are drawn far too big.
- Sweet olive: the flowers are more visible than the real ones.
- Vine Hill manzanita: long thin racemes where the real ones are short, dense clusters.
- Mexican orange blossom: each flower has a ring drawn inside it.
- Low Oregon grape: the florets are hard plus signs at 3x.
- Mountain laurel: the clusters could be bigger (MBG: to 6 in, covering the shrub).

## What causes most of it

The 40 shrubs that did not pass come down to a handful of shared drawings, so
they can be fixed a few at a time rather than one by one.

1. **Fixed in 0.9.216 (`bloomStyle:'cyme'`).** **The `cluster` head is a knot of 8 fat pellets** (`draw.js:17801`). Fourteen
   shrubs use it, and most of them have a flat plate of many tiny flowers:
   five viburnums, red-twig dogwood, Japanese spirea and its cultivars, two
   photinias, New Jersey tea, California buckwheat. A flat lace head (many fine
   florets on a wide, flat top, lit above and dark beneath, sized by
   `clusterR`), with a lacecap version (a ring of large sterile florets) for
   cranberrybush and doublefile and a snowball version with pink buds for
   Koreanspice and laurustinus, would fix 13 shrubs. Chokeberry and rabbitbrush
   pass on the knot and could keep it.
2. **Fixed in 0.9.217.** **A shrub with no `bloomStyle` gets one egg per twig tip** (`draw.js:17811`).
   That is six of the twelve fails: winterberry, Blue Princess holly, fragrant
   sumac, flame acanthus, damianita, Apache plume. Each can be fixed in
   `plants.js` with styles the renderer already has (`stemAxil` with `tiny`
   greenish florets or no flowers for the hollies, `stemAxil` with `trumpet` for
   flame acanthus, `scattered` with `daisy` and `single` for damianita and
   Apache plume, `catkin` for fragrant sumac).
3. **Fixed in 0.9.220 for forsythia.** **Flowers along the stems are capped at about 120 a shrub** (the `bareStem`
   and `stemAxil` pass, `draw.js:17671`). Forsythia needs ten times that, bigger.
   Spicebush and winter jasmine pass under the cap.
4. **Fixed in 0.9.225.** **A raceme is a ladder of spaced bells** (`draw.js:17704`: 10 flowers along
   18 units, bell-shaped by default). Summersweet, cherry laurel, Portuguese
   laurel and Texas mountain laurel have dense candles or grape clusters, and
   the two laurels have open cup flowers, not bells. Sweetspire, pieris and the
   currants pass on it.
5. **Fixed in 0.9.222 for both.** **A truss is 9 funnels in one overlapping ring** (`draw.js:17682`), which
   reads as a single flower. Catawba rhododendron fails on it, swamp azalea
   needs work; skimmia and mountain laurel pass.
6. **Fixed in 0.9.218.** **Fruit drawn in flower.** The berry pass draws whenever the season has a
   `seed` colour (`draw.js:17821`), so a shrub whose flowers and ripe fruit
   share a season shows both on the day it flowers. The smokebush plumes, the
   plumed achenes and the dry heads already wait for the bloom to end; berries
   do not. Wrong for both elders and salal (fruit ripens in late summer), and
   low Oregon grape and California coffeeberry in June. Right as it is for
   fruit held over from last year: dwarf sweet box, heavenly bamboo, skimmia,
   the witch hazels' capsules.
7. **Fixed in 0.9.227** (fragrant sumac in 0.9.217). **Blooming before the leaves.** `woodyLeafOut` (`world.js:1704`) holds back
   the leaves only for a `bareStem` bloomer, so fothergilla and fragrant sumac,
   which flower before they leaf out, are drawn in leaf. In the other
   direction, common lilac, Koreanspice, blackhaw and bridal wreath reach full
   bloom with their leaves only three-quarters out, where the real shrubs
   flower in nearly full leaf (minor).

The rest are single plants: fothergilla's bottlebrush (fixed in 0.9.230), the elders' plate size,
cranberrybush's leaf shape, bunchberry, the placement of the firebush, Turk's
cap and cenizo flowers, brittlebush's stalks, winter jasmine's stems, and the
'Sensation' lilac's white edge.

## Not drawn

- **Staghorn sumac** draws no flowers. Its greenish-yellow cones in June and
  July are fairly visible (MBG), and its fruit cones are already red in
  mid-July, where MBG has them ripening red in autumn.
- **Coralberry** draws no flowers; MBG calls them small, pinkish-white bells in
  the axils, and their absence does not mislead.
- **Coppiced smokebush** does not flower, correctly: coppicing removes the wood
  that would.

## Reproducing the sheets

`docs/shrub-flower-audit/tools/` holds the two scripts (not committed).
`drive.cjs` starts headless Chrome on `dev/shrub-review.html`, injects
`page.js`, and writes one PNG per job; a job is a name, a list of `key` or
`key.cultivar` refs, and optional `{zoom, season}`. Run
`node drive.cjs jobs.json <outdir>`, with the repo path at the top of
`drive.cjs`. Rerun it after a fix to get before and after.
