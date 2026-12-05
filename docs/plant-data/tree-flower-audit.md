# Tree flower and fruit audit (December 2026, 0.9.227)

Every tree in the catalog drawn in flower and in fruit, and set against what its
real flowers and fruit look like and when they appear. The question for each was
the shrub audit's: would a gardener who knows the tree recognise its bloom, and
its fruit, from the drawing, and are they drawn in the right months?

## Fixed since

- **0.9.229, flower and fruit size** (cause 2). A habit tree's florets and
  fruit are drawn at their art size times `TREE_BITS.K` (2.5), whatever the
  tree's drawing scale, and there are more of them by (vs/K)^2, so each tree
  shows the same amount of flower and fruit colour as before: a cherry
  blossom about 4.5 in across (was 12), an apple 7 in (18), a holly berry 3 in
  (10). Kevin chose K from sample sheets
  (`docs/tree-flower-audit/size/1-4`); shrinking without adding more was
  tried first and left trees looking out of bloom and fruit invisible
  (`5-flowers-shrunk-only.png`). The nine trees whose flower is a named shape
  (dogwood, the five magnolias, tuliptree, pomegranate, desert willow) keep
  their flowers as they were, also his choice
  (`6-named-flowers-whole-tree.png`, `7-named-flowers-100pct.png`): smaller
  and more of them gave a southern magnolia many small flowers where it has
  few big ones. Those wait for cause 4. The fruit count rise also helps cause
  8: a holly now carries about 150 berries. Palms, conifer cones and the
  classic tree (`?habit=0`) are unchanged.
- **0.9.231, the blossom itself** (cause 1, its look; the arrangement half is
  still open). A cluster tree's florets are flat flowers with no highlight, and
  the record says what tells one blossom from another: a soft centre (the
  season's `eye`: yellow stamens on the cherries, plums, apricot, mume, apple,
  crabapple and citrus, red anthers on European pear, purple-red on peach, pink
  on Washington hawthorn), buds among the open flowers (`look.budCol` and
  `budShare`: apple, apricot, crabapple, Yoshino, 'Kanzan', 'Shirofugen',
  'Mt. Fuji', Sargent crabapple, serviceberry, lemon), and a ruff for a double
  (`look.doubleFlower`: 'Kanzan', 'Shirofugen', 'Royal Burgundy', 'Peggy
  Clarke'; semi-double 'Akebono' and 'Mt. Fuji'). Kevin chose this look (C)
  from sample sheets (`docs/tree-flower-audit/petals/`) over bold centres,
  which speckled a pear maroon seen whole, and five drawn petals, which could
  not be told from a disc at garden scale and baked at 2.5 times the cost.
  Every value's source, and which are estimates, is in
  `tree-blossom-sources.json`. Quince, redbud, Asian pear and the trees failed
  for other reasons draw plain flat florets. Panicles and racemes (cause 3)
  keep their lit florets.
- **0.9.233, the data corrections and fruit timing** (cause 7 and the
  "Data corrections" list, except what waits on a fruit shape). A tree may now
  hold its fruit for its flowers (`look.fruitAfter`, the shrubs' 0.9.218 rule,
  taught to the tree fruit pass): none before the bloom, a green share while it
  fades, ripe after. Red maple's samaras and fringetree's fruit take it. Winter
  knobs are gone from the trees with nothing in winter (Japanese, sugar,
  silver, Freeman and red maple, American elm, ginkgo, flowering cherry, weeping
  willow, Ohio buckeye, serviceberry, fringetree, black gum, and 'Sango-kaku',
  whose coral is its bark); the four deciduous oaks' acorns moved from winter to
  fall and bur oak has some; serviceberry's fruit is June only; fruit that ripens
  in fall is green in summer (black gum, hackberry, the beeches, sweetgum,
  fringetree); cottonwood no longer carries white beads all summer; grapefruit
  hangs in fall. The podless honeylocusts and the male 'Espresso' bear nothing;
  paper birch's winter catkins are brown, not the white of its bark. The
  non-showy bloomers draw a few small flowers (persimmons, jujube in a greenish
  cream, Japanese and vine maple); silver maple flowers greenish-yellow, the
  chestnuts creamy, and tuliptree shows its orange band. Bloom months follow MBG:
  American plum March, European pear March-April, the walnuts and butternut
  May-June. **Left for the fruit shapes (cause 6)**: pods (redbud, yellowwood,
  coffeetree, honeylocust, desert willow), samaras (the maples, elm), tuliptree's
  cones, cottonwood's cotton; and acorns are still round knobs. Not done: apple
  and pear flowering as their leaves expand.
- **0.9.234, where the blossom sits** (cause 1, its second half).
  `look.bloomArrange`: peach, apricot, almond, flowering apricot, European plum
  and redbud carry their flowers in pairs strung down the whole twig, close
  against it ('along'), where every cluster tree knotted its blossom near the
  twig tips; the cherries and the American, Japanese and hybrid plums hang
  theirs in umbels of four on thin stalks ('umbel'). Kevin approved it from a
  sample (`docs/tree-flower-audit/arrangement/`). Apple, pear, crabapple and
  hawthorn keep the round truss, which is their corymb. Sources in
  `tree-blossom-sources.json`, under `arrangement`. Not done: redbud's clusters
  on the trunk and old limbs (it is drawn along its twigs only), and Carolina
  cherry laurel's racemes (cause 3).
- **0.9.236, fruit with a shape** (cause 6, its fails). Four shapes for
  `look.fruitShape`, each drawn for a whole tree at once
  (`drawTreeFruitBatch`, a fill or a stroke a colour): `flatpod`, a flat strap
  hanging from its twig, tapered at both ends, with a seam down one edge where
  it is big enough on the screen to show (`podLen`, `podW`, `podCurve`;
  `podTwist` turns it over, a honeylocust's corkscrew showing its darker back);
  `keys`, a maple's pair of winged keys on a short stalk (`keyLen`,
  `keyAngle`); `wafer`, an elm's round papery fruit with its seed in the middle;
  `acorn`, the nut point down under its cup (`cupDepth`, and `cupFringe` for bur
  oak's). Kevin picked them from samples (`docs/tree-flower-audit/fruit-shapes/`).
  Pods on redbud, yellowwood, coffeetree, honeylocust and desert willow; keys on
  red, silver, Freeman, sugar, Japanese and vine maple; wafers on American elm;
  acorns on white, red, bur, swamp white and chinkapin oak. Timing follows the
  table under cause 7 (MBG):
  redbud's pods green in summer and brown into winter, yellowwood's and desert
  willow's waiting for the flowers; red, silver and Freeman maple key in spring
  as their flowers go, sugar maple green in summer and brown in fall, Japanese
  maple red in summer; the elm's wafers in spring; acorns in fall. Not done: the
  rest of cause 6 (spiky husks, gum balls, cones, catkins, capsules, cotton),
  and red mulberry is still a pickle. Cost: a fruiting tree's bake is 0.3-1.4 ms dearer (median
  1.0, headless Chrome, software raster); a held fast-forward over the
  arboretum test garden is unchanged.
- **0.9.238, fruit on a young tree** (found after the audit; Kevin, whose own
  serviceberries are 10 ft and under and fruit). The audit drew every tree full
  grown, and fruit waited for growth 0.55, so once trees were planted at a height
  a serviceberry at 6 or 10 ft, a crabapple or holly at its first two sizes and a
  20 ft white oak had none. A tree or shrub now bears from `WOODY_BEARS`, judged
  on its real size (`treeRealGrowth`), and a habit tree's fruit is counted by its
  crown, so a young one carries it as thickly as a grown one.
- **0.9.239, the rest** (causes 3, 4, 5, the rest of 6, and 8). Fruit: sweetgum's
  gum balls on long stalks; chestnut burs, beech and buckeye husks, split in fall
  round their nuts (a buckeye's dark nut with its pale eye); tuliptree's upright
  cones; birch cones (river birch's upright in late spring, paper birch's hanging in
  late summer) and their male catkins through winter; hornbeam's hanging bract
  clusters; basswood's nutlets under their strap bract; dry capsules on the old
  panicles of tree lilac, crape myrtle and sourwood; cottonwood's cotton after its
  catkins; red mulberry's blackberry-like fruit, some still red; the deciduous
  magnolias' fuzzy winter buds at the twig tips. Racemes and panicles: yellowwood's
  hanging wisteria-like panicles, fringetree's fringe of strap petals, sourwood's
  splayed one-sided sprays of urns, basswood's cymes under a pale bract, slender
  hanging catkins on the nut trees, birches, cottonwood and mulberry, chestnut's
  spreading catkins, strawberry tree's hanging urns, upright candles on buckeye,
  loquat (its rust-woolly stalks) and Carolina cherry laurel, tree lilac's fluffy
  plumes, crape myrtle's crinkled cones. Named flowers: star magnolia's strap tepals,
  saucer, yulan and 'Jane' as upright goblets (paler inside, saucer's and 'Jane''s
  darker base), southern magnolia's bowl, sweetbay's cup, tuliptree's tulip cup with
  its orange band, pomegranate's crumpled petals from a red calyx, desert willow's
  lipped trumpet, dogwood's four notched bracts, pawpaw's nodding cup. Named flowers
  keep their size and count (Kevin's choice in 0.9.229). Maples: red, Freeman and
  silver maple a haze of tiny tufts along the bare twigs, sugar maple's flowers
  dangling on long stalks. Amount: hawthorn, crabapple and dogwood fruit in clusters;
  pear and quince fruit no longer the colour of their fall leaves. Sources in
  `tree-fruit-sources.json`. Not done: redbud's flowers on old wood, apple and pear
  flowering as their leaves expand, strawberry tree's warty fruit.
- **0.9.240, the three left over.** A redbud flowers on its trunk and old limbs as
  well as its twigs (`look.oldWood`: a fifth of its florets in clusters of five on
  the trunk and the scaffold limbs, in fascicles as Wikipedia describes them). Apple
  and the pears flower as their leaves come out (`look.leafWith`: half in leaf on
  the day the bloom is full; the pears stood bare then) and quince in full leaf
  (`look.leafFirst`: MBG has it flower on the season's new growth). The strawberry
  tree's fruit is a round berry on a long stalk with a rough skin, the bumps drawn
  where a berry is 6 device px or more in radius, and a fifth of the fruit is the
  green of this year's beside last year's ripe red (MBG). Sources in
  `tree-fruit-sources.json`, under `leftOver`.

The grades below are the audit as it was taken on 0.9.227.

## What was checked

170 tree records: 104 broadleaf trees and palms, 61 conifers and 5 bamboos. The
bamboos draw neither (they flower about once a generation). Of the 104, 74 draw
flowers and 102 draw fruit or seed in at least one season; bur oak draws neither.
The conifers were sampled (18 of 61, every habit) for cones and juniper berries,
and 12 cultivars whose flowers or fruit differ from their species were drawn too.

Each tree was drawn by the app's own `drawPlant`:

- **In flower** on the day its bloom peaks (the middle of the full-bloom plateau
  of its `bloomMonths`), at the leaf stage the garden gives it that day.
- **In fruit** in the middle of the season its record gives fruit (`sea.*.seed`),
  preferring fall, at that day's leaf stage.

Each cell shows the whole tree fitted to the cell, the part of it with the most
flower or fruit colour at 1.5x (what 100% zoom shows at device scale 1.5), and
the same at 4x. A second pass listed the months in which the garden draws each
tree's flowers and fruit, from the same functions the garden uses.

The sheets are in `docs/tree-flower-audit/now/` (not committed): `bloom01..13`,
`fruit01..17`, `cone01..03`, `cv-bloom01`, `cv-fruit01`, the months table
`year-broad.json`, and `old223-bloom`/`old223-fruit`, four trees drawn by the
build before 0.9.224 for the size comparison under cause 2.

The real flowers and fruit come from Missouri Botanical Garden's Plant Finder,
which had a page for 84 of the 104 (quoted below), and general horticultural
references for the citrus, palms and western trees it lacks. MBG's months are St.
Louis months.

## The standard

The shrub audit's, with fruit added:

- **Pass**: right colour, right kind of head (cluster, raceme, catkin, cup,
  single flower; berry, pod, nut, samara, cone) in the right place and roughly
  the right amount, in the right months. Small things the 4x view shows are
  noted but do not fail it.
- **Needs work**: colour and place are right, but the shape, size, amount or
  timing does not read as the real thing.
- **Fail**: a different kind of flower or fruit from the one the tree has;
  flowers or fruit where the real tree shows none; or the bloom or fruit the
  tree is grown for left out.

## Results

**Flowers (74 trees): 12 pass, 54 need work, 8 fail.**
**Fruit (102 trees): 49 pass, 39 need work, 14 fail.** Bur oak draws no acorns.

Most of the 54 flowers that need work need it for one reason (cause 1): the
default blossom is a smooth, lit disc with no petals, so every cherry, plum,
apple, pear, hawthorn, serviceberry, citrus and olive draws the same white or
pink cotton balls. Since 0.9.224 those balls are about a foot across (cause 2).

### Flowers that fail (8)

| Tree | Real flower | Drawn | Why |
| --- | --- | --- | --- |
| American persimmon | Small white to greenish-yellow urns, males in clusters, females single (MBG); not showy | Cream clusters covering the crown | A non-showy bloom drawn as a showy one |
| Asian persimmon | "Fragrant, non-showy flowers" (MBG) | As above | As above |
| Jujube | "Non-showy, white to yellowish green flowers (3/16" diameter)" (MBG) | Bright yellow clusters all over the tree | As above |
| Pawpaw | Cup-shaped purple flowers, 3 sepals and 6 petals in two tiers, nodding, before the leaves (MBG) | Big round maroon balls on bare twigs | Reads as cherries, not flowers |
| Japanese maple | "Small reddish-purple flowers in umbels... not particularly showy from a distance" (MBG) | Clusters of large maroon balls | Reads as fruit; far too conspicuous |
| Vine maple | Small flowers, purple-red sepals and white petals, in small clusters | As Japanese maple | As above |
| Saucer magnolia | Large upright goblets, pink-purple outside, paler inside, on bare wood | Flat pink stars with a big gold centre | A flat star is a different flower from a goblet |
| Yulan magnolia | "Goblet-shaped white flowers (to 4-6" across), typically with 9 thick white petals" (MBG) | Flat white stars with a big gold centre | As above; 'Jane' (cultivar) has the same fault |

### Flowers that need work (54)

**The orchard and blossom trees: cotton balls** (causes 1 and 2). Real flowers
are 5-petalled, about an inch across, in small clusters; drawn as smooth round
discs about a foot across, in knots.

| Tree | Real flower | Drawn, besides the balls |
| --- | --- | --- |
| Serviceberry | 5 strap-like petals, white, drooping clusters, before the leaves (MBG) | Timing and placement right |
| Washington hawthorn | Flat clusters (corymbs) of white 5-petalled flowers (MBG) | |
| American plum | Umbels of 2-5 white flowers, 1", before the leaves; MBG: March | Drawn April |
| Flowering crabapple | 1.5" flowers "in abundance" (MBG), often darker in bud | |
| Apple | Pink buds opening white, as the leaves expand | In full leaf at peak bloom |
| European pear | White, with dark red anthers; MBG: March to April | In full leaf, drawn to late April; no red anthers |
| Asian pear | Clusters of white 1" flowers (MBG) | |
| Sweet cherry, sour cherry | White, in clusters on long stalks | |
| European, Japanese, hybrid plum | Small white flowers, umbels | |
| Peach | Single pink 5-petalled flowers along the twigs, before the leaves | Knots at twig tips; real are spaced singly along the twig |
| Apricot | "Pink in bud but white once they open... before the foliage" (MBG) | As peach |
| Almond | Light pink to white, "singly or in pairs" (MBG) | As peach |
| Flowering apricot (*P. mume*) | Pink, "solitary or in pairs", red calyx, yellow stamens (MBG) | As peach |
| Flowering cherry and its 10 cultivars | Single or double, in clusters on long stalks | 'Kanzan' is a double; drawn the same as the singles |
| Quince | Single 2" pale pink cups at the shoot tips, after the leaves | Clusters, not single |
| Eastern redbud | Small pea-like flowers in clusters of 4-10, "profusely on bare branches" (MBG), along older wood too | Knots at the twig tips; the wood between is bare |
| Sweet orange, mandarin, lemon, Persian lime, key lime, grapefruit | Waxy white star flowers, singly or a few in the leaf axils | Large clusters on top of the foliage |
| Olive | "Very small white flowers... in panicles (to 2" long)" (MBG) | Too showy |
| Avocado | "Small greenish-yellow flowers... in panicles" (MBG), a yellow-green haze | Colour right |
| Bay laurel | "Small yellowish green flowers" (MBG) | Bright yellow, covering the tree |
| California bay | Small pale yellow umbels | Bright yellow balls |
| Carolina cherry laurel | "Dense racemes (2-3" long)" of tiny white flowers (MBG) | Clusters, not racemes |
| Pistachio | Petal-less reddish-brown panicles before the leaves | Rust-coloured balls read as berries |

**Racemes and panicles: chains and columns of balls** (cause 3).

| Tree | Real flower | Drawn |
| --- | --- | --- |
| White fringetree | "Airy... drooping clusters (4-6" long) of fringe-like, creamy white petals" (MBG) | Strings of pearls |
| Sourwood | "Lily-of-the-valley-like" flowers on "slender, drooping, one-sided" panicles 4-8" (MBG), splayed like fingers | Strings of pearls |
| Kentucky yellowwood | "Wisteria-like... drooping panicles (10-15" long) will cover a mature tree" (MBG) | Short pearl strings, sparse |
| American basswood | Pale yellow cymes of 5-10 flowers hanging from a pale strap-shaped bract (MBG) | Pearl strings; no bract |
| Macadamia | Long slender racemes of white to pinkish flowers | Pearl strings |
| Strawberry tree | Urn-shaped pinkish-white flowers in drooping panicles to 2" (MBG) | Pearl strings |
| Ohio buckeye | Upright clusters of greenish-yellow tubular flowers (MBG) | Upright columns of yellow balls |
| Japanese tree lilac | Fluffy upright panicles to 12" (MBG) | Columns of balls |
| Loquat | Stiff, rust-woolly panicles to 6" of white flowers (MBG) | Columns of cream balls |
| Crape myrtle and both cultivars | "Crepe-papery inflorescences (to 6-18" long)... crimped petals" (MBG) | Columns of smooth balls |
| American and Chinese chestnut | Slender creamy catkins 4-8", the tree covered in June (MBG) | Columns of gold balls; colour too yellow |

**Shapes that read as something else** (cause 4).

| Tree | Real flower | Drawn |
| --- | --- | --- |
| Star magnolia | "12-18 narrow strap-like tepals" (MBG) | 6-8 broad petals round a large gold disc: a daisy |
| Southern magnolia | 8-12" white bowls, six thick petals (MBG) | Flat six-pointed stars |
| Sweetbay magnolia | "Cup-shaped... creamy white, waxy flowers (2-3")" (MBG) | Flat stars |
| Tuliptree | Upright tulip cups, yellow-green "with an orange band at the base of each petal" (MBG) | Flat four-petal crosses; no orange band |
| Pomegranate | Orange-red trumpets from a fleshy red calyx with pointed lobes (MBG) | Upturned red flowerpots |
| Desert willow | Ruffled two-lipped trumpets, pink-lavender with a striped throat, in clusters | Upturned pink flowerpots |
| Flowering dogwood (and pink, red) | Four broad bracts, notched at the tip, opening flat; the tiers a cloud of white (MBG) | Narrow plus signs; sparse |

**Maples** (cause 5). Red and Freeman maple: tiny red flowers in dense clusters
that make the bare tree a red haze in March (MBG); drawn as large red balls.
Silver maple: MBG gives greenish-yellow, drawn red balls. Sugar maple: greenish
flowers on long drooping stalks as the leaves emerge; drawn as yellow balls.

### Flowers that pass (12)

American smoketree (0.9.164); red mulberry, pecan, black walnut, English walnut,
butternut and shagbark hickory (catkins: green, hanging, the right amount; see
the notes); blue palo verde (the whole tree yellow, as the real one is); and the
four palms (windmill, cabbage palmetto, Mediterranean fan, California fan).

Notes on passing trees:

- The nut-tree catkins are fat sausages, about 3 in thick and 1 ft long at the
  tree's scale, where the real ones are slender tassels 3-6 in long (MBG);
  hickory and pecan carry them in threes, drawn singly.
- Walnuts and butternut flower May to June (MBG); the records say April to May.

### Fruit that fails (14)

| Tree | Real fruit | Drawn | Why |
| --- | --- | --- | --- |
| Honeylocust and all 3 cultivars | "Long, twisted and flattened, dark purplish-brown seedpods (to 18" long)" that persist into winter (MBG) | Round brown balls | A pod drawn as a ball. And 'Shademaster', 'Skyline' and 'Sunburst' are podless or nearly so (the record's own note; MBG for 'Skyline'), yet draw the species' pods |
| Kentucky coffeetree | "Flattened reddish brown pods (to 10" long) which ripen in October and persist well into winter" (MBG) | Round brown balls | As above |
| Kentucky yellowwood | Flat pods 2.5-4", autumn (MBG) | One round knob, in winter only | As above, and the season |
| Eastern redbud | "Flattened... bean-like... seedpods (to 2-4" long) that mature to brown in summer" (MBG), held through winter | One or two round knobs, in winter only | As above; the pods are missing June to November |
| Desert willow | Long thin pods, 4-12", held through winter | One round knob | As above |
| Japanese maple | Paired samaras, often red in summer; ripe September-October (MBG) | Round brown knobs on bare twigs in winter; no samaras when it has them | Fruit where there is none, and none where there is. 'Sango-kaku' draws coral knobs: its coral is the bark (MBG) |
| Sugar maple | Two-winged samaras, ripe in fall | Brown knobs in winter only | As above |
| Silver maple | Paired samaras to 2" that "mature in late spring" (MBG) | As above | As above |
| Freeman maple | As red and silver maple | As above | As above |
| American elm | Round papery wafer samaras in spring, before the leaves (MBG) | Brown knobs in winter only | As above |
| Ginkgo | Garden ginkgos are male and bear nothing (MBG); the record's blurb says so | Brown knobs in winter | Fruit where there is none |
| Flowering cherry | Mostly sterile cultivars; the species makes "pea-sized blackish fruits in late summer" (MBG) | Brown knobs on stalks in winter | As above |
| Weeping willow | Catkins in early spring; nothing in winter | Olive knobs on the bare strands in winter | As above |
| Paper birch | Brownish male catkins through winter; drooping cone-like fruit in late summer (MBG) | Near-white beads in winter, reading as snowballs | Wrong kind and colour (`#e8e1d0`) |

Bur oak draws no acorns at all. MBG: "oval acorns (to 1 1/2" long), with
fringed, burry cups"; its own blurb promises "fringed acorns". It needs a fall
`seed` colour and the acorn shape below.

### Fruit that needs work (39)

**Timing** (cause 7): the fruit is drawn in the wrong months.

| Tree | Real (MBG) | Drawn |
| --- | --- | --- |
| Serviceberry | Ripe dark purple in June, taken by birds | June through February, including purple berries in October and knobs in winter |
| White fringetree | Ripens "dark, bluish black in late summer" | From June 1, alongside the flowers; knobs in winter |
| Black gum | Dark blue, ripe in fall | Ripe blue from June; knobs in winter |
| Hackberry | Ripens to deep purple in fall | Ripe from June |
| White, red, swamp white and chinkapin oak | Acorns "mature in early fall" | December to February only, as round knobs with no cup |
| Tuliptree | "Dry, scaly, oblong, cone-shaped brown fruits" after the flowers, held through winter | Winter only, as round knobs |
| Ohio buckeye | Husks ripen and drop in fall | Also knobs all winter |
| European and American beech | Spiny husks, green in summer, brown in fall | Ripe dark brown from June 1 |
| Sweetgum | Gum balls green in summer, brown in fall and winter | Brown from June 1 |
| Eastern cottonwood | Capsules split and release cotton in May (MBG) | White beads June to August |
| Red maple | Red samaras in late spring | Orange balls in spring (shape, cause 6); knobs in winter |
| Grapefruit | Hangs from fall through spring | None September to November |

**Shape** (cause 6): the right fruit, drawn as a ball.

| Tree | Real | Drawn |
| --- | --- | --- |
| European and American beech | Triangular nuts in small spiny husks (MBG) | Dark brown balls |
| European and American hornbeam | Nutlets in 3-lobed bracts, in drooping clusters to 5" (MBG), like hops | Single tan beads |
| American basswood | Small nutlets hanging from a strap-shaped bract | Tiny beads, invisible |
| Ohio buckeye | "Leathery light brown... husk covered with warty spines" (MBG) | Small dark beads |
| Sweetgum | Spiky balls to 1.5" on long stalks | Dark beads, lost in the red leaves |
| American and Chinese chestnut | Spiny burs 2-3" (MBG), green turning brown | Small brown burs, invisible against the leaves |
| River birch (both) | Upright cone-like catkins in spring | Round tan beads |
| Sourwood | Silver-grey capsules on the panicles, which stay in place (MBG) | A few cream beads |
| Japanese tree lilac | Upright clusters of brown capsules, held into winter | Single beads |
| Crape myrtle | "Round seed capsules", in the old panicles, "often persist well into winter" (MBG) | Single beads |
| Vine maple | Red winged samaras | Round red beads |
| Red mulberry | Blackberry-like fruit, red then dark purple, about 1" | Long smooth purple pickles (`fruitShape:'pod'`) |
| Star, saucer and yulan magnolia | (winter) Large silky grey flower buds at the twig tips | Brown knobs along the twigs |

**Amount** (cause 8): the fruit is the plant's second show and is drawn sparse.
Washington hawthorn (14 single berries, where it carries heavy clusters of 1/4"
red fruit "that persist throughout the winter", MBG), flowering crabapple (16),
flowering dogwood (10, mostly hidden in its red leaves; real fruit sits in
clusters at the twig ends), and American, English, 'Nellie R. Stevens' and topal
holly (14-16 berries on a 30 ft tree).

**Contrast**: European pear and quince fruit is the yellow of their fall leaves
and vanishes; the pear is also drawn in October, after harvest.

### Fruit that passes (49)

American smoketree, American plum, apple, Asian pear, sweet and sour cherry,
the three plums, peach, apricot, almond, both persimmons, pawpaw, fig, jujube,
pomegranate, pecan, both walnuts, butternut, shagbark hickory, pistachio, olive,
loquat, the six citrus but grapefruit's gap, avocado, macadamia, southern and
sweetbay magnolia, the four evergreen oaks (their acorns are hidden in the leaves,
as the real ones are), bay laurel, strawberry tree (flowers and last year's fruit
together, which is right), Carolina cherry laurel, California bay, the four palms
and blue palo verde. Flowering dogwood's winter flower buds at the twig tips also
read right.

Notes on passing trees: the fruit is drawn large (an apple about 18" across) and
sparse (8-10 on a bearing tree); see causes 2 and 8. Almond shows no green fruit
in summer. Strawberry tree's fruit is smooth where the real one is warty.

### Conifers (sampled)

Juniper berries (eastern red cedar, 'Spartan', Rocky Mountain juniper) are blue
clusters among the foliage and pass. Spruce cones hang and fir cones stand up,
Korean fir's purple, as they should. Eastern white pine draws no visible cones
(its 4-8" hanging cones are a feature of the tree), and cedar of Lebanon's
upright barrel cones on top of the branches do not show. Hemlock, sequoia and
arborvitae cones are tiny, as the real ones are.

## What causes most of it

1. **The default tree blossom is a petal-less ball** (`drawTreeBlossom`, the
   `cluster` style, draw.js). Each floret is a lit ellipse, and 42 trees use
   it: every *Prunus*, *Malus* and *Pyrus*, hawthorn, serviceberry, the citrus,
   olive, avocado, the bays, redbud, the maples, the persimmons, jujube and
   pawpaw. A five-petal floret (cup or flat), batched by tone the way
   `TB_SHAPES` already does magnolias, with per-tree data for
   what tells them apart: petal count and doubles ('Kanzan'), a centre colour
   (pear's red anthers, cherry's yellow stamens), a bud colour (apple's and
   apricot's pink buds, laurustinus-style), and the arrangement: umbels on long
   stalks for cherries, corymbs for apple, pear and hawthorn, singles or pairs
   strung along the twig for peach, almond, apricot and *mume*, short racemes
   for Carolina cherry laurel, flowers along old wood for redbud.
2. **Flower and fruit size follow the tree's drawing scale, which 0.9.224 more
   than doubled.** A floret's radius is `flowerSize*vs` and a fruit's
   `seedR*vs`, where `vs` is drawn width over art width; drawing trees at real
   height took `vs` from about 3 to about 7. Measured in real inches (diameter,
   0.9.223 -> 0.9.227):

   | Tree | Flower | Fruit | Real |
   | --- | --- | --- | --- |
   | Sweet cherry | 5.5 -> 11.7 in | 5.6 -> 12.0 in | flower 1", cherry 1" |
   | Flowering cherry | 7.1 -> 17.1 | | 1-2" |
   | Apple | 5.0 -> 11.7 | 7.6 -> 17.9 | flower 1.5", apple 3" |
   | Washington hawthorn | 6.2 -> 15.7 | 5.1 -> 13.0 | fruit 1/4" |
   | American holly | | 3.9 -> 10.1 | berry 1/4" |
   | Southern magnolia | 10.1 -> 26.7 | | 8-12" |

   On screen at 100% they doubled too (`old223-bloom.png` beside `bloom03.png`),
   so tree blossom is now several times the size of a coneflower's head beside
   it. 0.9.224 held trunks to 5% of the height for the same reason; flowers and
   fruit need the same: a size in real inches with a floor in device pixels so
   they still read zoomed out.
3. **Racemes and panicles are chains of the same balls** (`pendantRaceme` and
   `panicle` in `drawTreeBlossom`). The shrub racemes got candles and grape
   clusters in 0.9.225 (`cymeRacemeB`); trees need the same family: a hanging
   wisteria panicle (yellowwood), a fringe of strap petals (fringetree),
   one-sided splayed sprays (sourwood), cymes under a bract (basswood), slender
   creamy catkins (chestnuts), stiff upright candles (buckeye, tree lilac,
   loquat), crinkled cones (crape myrtle).
4. **Named flower shapes are flat.** `TB_SHAPES.magnolia` is one flat star with
   a large gold eye, used for star, saucer, yulan, southern and sweetbay
   magnolia; `cup` (tuliptree) is a flat cross; `trumpet` (pomegranate, desert
   willow, through `drawShrubFlower`) is a truncated cone. Needed: star (12-18
   narrow straps, small centre), goblet (upright, darker outside), bowl (wide,
   thick petals), tulip cup (with an `eye` band), flared trumpet.
5. **Maples have no flower of their own.** They fall to the cotton cluster. A
   tuft style (dense clusters of tiny flowers that make the bare crown a haze)
   for red, Freeman and silver maple, and long-stalked tassels for sugar maple.
6. **Fruit without a `fruitShape` is a lit ball** (`drawPlant`'s tree seed pass,
   `drawFloret`). Pods, samaras, acorns, husks, gum balls, birch cones, hornbeam
   bracts, capsules and cotton are all the same round knob. `drawTreeFruit`
   needs: a flat strap pod with a length (redbud 3", yellowwood 4", coffeetree
   8", honeylocust 15" and twisted, desert willow 8" and thin), paired samaras
   (maples) and a round wafer (elm), an acorn with a cup (saucer, warty, and
   bur oak's fringe), a spiny husk (beech, buckeye), a spiky ball on a long
   stalk (sweetgum), hanging bract chains (hornbeam), a nutlet under a strap
   bract (basswood), an upright cone (tuliptree, birch), capsule clusters
   (sourwood, crape myrtle, tree lilac) and a cotton tuft (cottonwood). The
   existing `pod` shape is a fat ellipse and is what makes red mulberry a
   pickle.
7. **Winter "seed" colours and summer seed colours draw fruit in the wrong
   months.** The tree seed pass draws whenever a season has a `seed` colour, so
   a Winter `seed` on a tree with nothing in winter draws eight knobs on its
   bare twigs (13 trees), and a Summer `seed` on a tree whose fruit ripens in
   fall draws ripe fruit from June 1, beside the flowers. Two kinds of fix:
   data (move each colour to the season MBG gives; delete the winter ones that
   stand for nothing; add green summer colours where the fruit is visible
   before it ripens), and `look.fruitAfter` (0.9.218) taught to the tree pass,
   so fruit waits for the flowers and is green while the bloom fades, as it is
   on the shrubs. Where the winter colour was meant as buds (the magnolias'
   silky buds, dogwood's buttons), a bud drawn at the twig tip rather than a
   knob along it.
8. **Fruit is budgeted at 8-16 a tree.** `seedN` is a total, not a density, so a
   30 ft holly carries 16 berries. The blossom pass already sizes its count from
   the crown's area (`flowerN` against 30); fruit should too, in clusters
   (`fruitCluster`) for hawthorn, crabapple, dogwood and the hollies, which is
   affordable only once cause 2 makes each berry small.

## Data corrections (no drawing change)

- Honeylocust 'Shademaster', 'Skyline', 'Sunburst': `seedN:0`. The species
  blurb recommends "podless selections", 'Shademaster''s note says "mostly
  podless", and MBG calls 'Skyline' "nearly seedless". ('Sunburst' is not on MBG;
  it is sold as podless.)
- Kentucky coffeetree 'Espresso': `seedN:0` (now 1). Its note says it is a male
  selection, and a male bears no pods.
- Japanese maple 'Sango-kaku': its Winter `seed` (`#c36a48`) draws coral knobs;
  the coral is its bark (MBG), so it belongs on the twigs or bark.
- Paper birch: Winter `seed` `#e8e1d0` is the colour of its bark, not its brown
  catkins.
- Bur oak: give it acorns in fall (it has none).
- The showy-but-insignificant fails: American and Asian persimmon and jujube
  want few small flowers in a greenish cream, among the leaves (a small
  `flowerN` and `flowerSize`), not a covering of clusters; Japanese and vine
  maple the same in their red-purple; pawpaw a nodding six-petalled cup (a
  `flowerShape`), not a ball.
- Silver maple: bloom `#b85e50` is red; MBG gives greenish-yellow.
- American and Chinese chestnut: bloom `#d4c778` is gold; MBG gives creamy
  yellow-white.
- Tuliptree: add the orange band as its bloom `eye`.
- Timing, from the table under cause 7: serviceberry, fringetree, black gum,
  hackberry, the four deciduous oaks, tuliptree, yellowwood, redbud, Ohio
  buckeye, beeches, sweetgum, cottonwood, the maples, American elm, grapefruit.
- Bloom months a month off MBG's (St. Louis; check against the zone before
  changing): European pear (record April-May, MBG March-April), American plum
  (April, MBG March), walnuts and butternut (April-May, MBG May-June).
- Apple and European pear are in full leaf at peak bloom; the real trees flower
  as the leaves expand. The shrubs' `look.bloomFirst` (0.9.227) is the model.

## Order of work

1. Done in 0.9.229. Cause 2 (flower and fruit size in real inches): one change,
   every tree, and it makes causes 1 and 8 affordable.
2. Cause 1 (a petalled blossom) with its per-tree data: 42 trees, the most-seen
   flowers in the garden. The look and its data were done in 0.9.231, the
   arrangement in 0.9.234. Carolina cherry laurel's racemes belong with cause 3.
3. The data corrections and cause 7's timing: no drawing code, many trees.
   Done in 0.9.233, but for the fruit that waits on its shape (item 4).
4. Cause 6 (fruit shapes): pods, samaras and acorns first, since those are the
   fails. Done in 0.9.236; the husks, balls, cones, catkins, capsules and cotton
   in 0.9.239.
5. Causes 3, 4 and 5 (racemes, magnolias and trumpets, maples). Done in 0.9.239.
6. Cause 8 (fruit amount). Done in 0.9.239: the count was already right after
   0.9.229; the clusters and pear and quince colours were left.
7. The three left over: redbud's old wood, apple and pear in leaf with their
   flowers, strawberry tree's warty fruit. Done in 0.9.240.

## Reproducing the sheets

`docs/tree-flower-audit/tools/` holds the scripts (not committed). `drive.cjs`
starts headless Chrome on `dev/shrub-review.html`, injects `page.js`, and runs
each job: `{name, refs, opts:{mode:'bloom'|'fruit', season}}` writes a sheet
(`treeSheet`), `{name, year:true, refs}` the months table (`treeYear`), and
`{name, expr}` the value of an expression. A ref is `key`, `key.cultivar`, or
either with `@Season`. Run `node drive.cjs jobs.json <outdir>` with the repo
path at the top of `drive.cjs`; point it at an exported older build for a
before and after.
