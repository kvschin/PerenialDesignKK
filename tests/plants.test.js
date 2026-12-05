/* Tier 1 — the PLANTS data contract.  Runs concatenated after plants.js, so
   PLANTS is in scope.  Uses injected test()/assert(). */

const TYPES  = ['grass', 'sedge', 'forb', 'bulb', 'water', 'shrub', 'tree', 'vine'];
const SUNS   = ['full', 'part'];
const MOISTS = ['dry', 'medium', 'moist'];
const PHENS  = ['cool', 'mid', 'warm'];
const SEASON_KEYS = ['Spring', 'Summer', 'Fall', 'Winter'];
const COLOR_KEYS  = ['fol', 'folTip', 'bloom', 'seed', 'panicle', 'eye', 'bract', 'edge', 'twig'];
const keys = Object.keys(PLANTS);

test('PLANTS is a non-empty object', () => {
  assert(PLANTS && typeof PLANTS === 'object', 'PLANTS missing');
  assert(keys.length > 50, `expected a full palette, got ${keys.length}`);
});

test('every species has the required string fields', () => {
  for (const k of keys){
    const P = PLANTS[k];
    assert(P && typeof P === 'object', `${k}: not an object`);
    assert(typeof P.name === 'string' && P.name.length, `${k}: bad name`);
    assert(typeof P.latin === 'string' && P.latin.length, `${k}: bad latin`);
    assert(typeof P.form === 'string' && P.form.length, `${k}: bad form`);
  }
});

test('type / sun / moist are from the allowed sets', () => {
  for (const k of keys){
    const P = PLANTS[k];
    assert(TYPES.includes(P.type), `${k}: type "${P.type}"`);
    assert(SUNS.includes(P.sun), `${k}: sun "${P.sun}"`);
    assert(MOISTS.includes(P.moist), `${k}: moist "${P.moist}"`);
    if (P.phen !== undefined) assert(PHENS.includes(P.phen), `${k}: phen "${P.phen}"`);
  }
});

test('height / spacing / spread are positive numbers', () => {
  for (const k of keys){
    const P = PLANTS[k];
    for (const f of ['h', 'space', 'spread']){
      assert(typeof P[f] === 'number' && P[f] > 0, `${k}: ${f} = ${P[f]}`);
    }
  }
});

test('zones are a sane USDA range', () => {
  for (const k of keys){
    const z = PLANTS[k].zones;
    assert(Array.isArray(z) && z.length === 2, `${k}: zones not a pair`);
    assert(z[0] >= 1 && z[1] <= 13 && z[0] <= z[1], `${k}: zones [${z}]`);
  }
});

test('native range and provenance replace the legacy boolean on every exact plant', () => {
  const ranges=new Set(['north-america','europe','asia','africa','central-america','south-america','australasia']);
  for (const k of keys){
    const P = PLANTS[k];
    assertEqual(P.native, undefined, `${k}: legacy native boolean must be removed`);
    assert(Array.isArray(P.nativeTo), `${k}: nativeTo must be an array`);
    P.nativeTo.forEach(r=>assert(ranges.has(r), `${k}: unknown native range ${r}`));
    assert(['species','selection','hybrid'].includes(P.provenance), `${k}: invalid provenance ${P.provenance}`);
    for (const v in (P.cv||{})){
      const C=P.cv[v];
      assert(Array.isArray(C.nativeTo), `${k}.${v}: nativeTo must resolve explicitly`);
      assert(['species','selection','hybrid'].includes(C.provenance), `${k}.${v}: invalid provenance`);
      assertEqual(C.native, undefined, `${k}.${v}: legacy native boolean must be removed`);
    }
  }
});

test('native migration pins corrected ranges and cultivar provenance sentinels', () => {
  assert(PLANTS.oakleafhydrangea.nativeTo.includes('north-america'), 'oakleaf hydrangea is southeastern North American');
  assert(PLANTS.babyjoe.nativeTo.includes('north-america'), 'Eutrochium dubium is eastern North American');
  assertEqual(PLANTS.babyjoe.provenance,'selection','Baby Joe is the named selection, not the straight species');
  assert(PLANTS.molinia.nativeTo.includes('europe')&&!PLANTS.molinia.nativeTo.includes('north-america'), 'Molinia is European here');
  assert(PLANTS.miscanthus.nativeTo.includes('asia'), 'Miscanthus records its Asian origin');
  assert(PLANTS.freemanmaple.nativeTo.includes('north-america'), 'the naturally occurring Freeman maple hybrid keeps its range');
  assertEqual(PLANTS.freemanmaple.provenance,'hybrid','Freeman maple still records hybrid provenance');
  assertEqual(PLANTS.bluestem.cv.standingovation.provenance,'selection','ordinary named cultivars resolve as selections');
  assertEqual(PLANTS.agastache.cv.bluefortune.provenance,'hybrid','Blue Fortune is not treated as a native selection');
  assertEqual(PLANTS.agastache.cv.bluefortune.nativeTo.length,0,'a garden hybrid has no wild native range');
  assertEqual(PLANTS.serviceberry.cv.autumnbrilliance.provenance,'hybrid','Autumn Brilliance records its hybrid parentage');
  assert(PLANTS.serviceberry.cv.autumnbrilliance.nativeTo.includes('north-america'),'the naturally occurring serviceberry hybrid keeps its North American range');
  assertEqual(PLANTS.crabapple.cv.sargent.provenance,'species','Sargent crabapple is an exact species entry');
  assert(PLANTS.crabapple.cv.sargent.nativeTo.includes('asia'),'Sargent crabapple records its East Asian origin');
  ['mountainsedge','greatburnet','smokebush'].forEach(k=>
    assert(PLANTS[k].nativeTo.includes('asia'),`${k} records its Asian range`));
  assertEqual(PLANTS.claudeshride.provenance,'hybrid','Claude Shride is a Martagon hybrid, not the straight species');
  assertEqual(PLANTS.claudeshride.nativeTo.length,0,'Claude Shride has no wild range');
  assert(PLANTS.eryngiumbourgatii.nativeTo.includes('africa'),'Eryngium bourgatii records its North African range');
  assert(!PLANTS.serbianspruce.nativeTo.includes('asia'),'Serbian spruce is European, not Asian');
  assertEqual(PLANTS.smokebush.cv.grace.nativeTo.length,0,'Grace smokebush is a garden hybrid');
  assertEqual(PLANTS.smoketree.cv,undefined,'American smoketree does not repeat Cotinus coggygria cultivars');
});

test('a record that states its own native range keeps it through the migration', () => {
  /* The climbers were the first records written with nativeTo and provenance
     inline, and the migration loop overwrote both from tables they were not in,
     leaving every one with no range. These are their real ranges. */
  ['virginiacreeper','trumpethoneysuckle','crossvine','americanwisteria'].forEach(k=>{
    assertEqual(PLANTS[k].nativeTo.join(','),'north-america',`${k}: eastern North American native`);
    assertEqual(PLANTS[k].provenance,'species',`${k}: straight species`);
  });
  assertEqual(PLANTS.clematisviticella.nativeTo.join(','),'europe,asia','Clematis viticella runs from SE Europe to N Iran');
  assertEqual(PLANTS.climbinghydrangea.nativeTo.join(','),'asia','climbing hydrangea is East Asian');
  assertEqual(PLANTS.starjasmine.nativeTo.join(','),'asia','star jasmine is East Asian');
  assertEqual(PLANTS.climbingrose.provenance,'hybrid','a modern climbing rose is a garden hybrid');
  assertEqual(PLANTS.climbingrose.nativeTo.length,0,'a garden hybrid has no wild native range');
  assertEqual(PLANTS.goldenhops.provenance,'selection','golden hops is the named selection, not wild hops');
  ['europe','asia','north-america'].forEach(r=>
    assert(PLANTS.goldenhops.nativeTo.includes(r),`Humulus lupulus is native in ${r}`));
});

test('the evergreen audit\'s Tier 3: the trees that waited for the renderer', () => {
  /* 0.9.137, docs/plant-data/evergreen-audit.md, every figure sourced in
     docs/plant-data/evergreen-sources.json. */
  const T3={
    stonepine:{latin:'Pinus pinea', form:'conifer', type:'tree', habit:'pine', group:'pine', zones:[8,10], native:['europe','asia'], size:[600,420]},
    umbrellapine:{latin:'Sciadopitys verticillata', form:'conifer', type:'tree', habit:'pine', group:undefined, zones:[5,8], native:['asia'], size:[300,180]},
    monkeypuzzle:{latin:'Araucaria araucana', form:'conifer', type:'tree', habit:'araucaria', group:undefined, zones:[7,10], native:['south-america'], size:[480,240]},
    windmillpalm:{latin:'Trachycarpus fortunei', form:'palm', type:'tree', group:'palm', zones:[7,10], native:['asia'], size:[240,96]},
    cabbagepalmetto:{latin:'Sabal palmetto', form:'palm', type:'tree', group:'palm', zones:[8,11], native:['north-america'], size:[360,144]},
    mediterraneanfanpalm:{latin:'Chamaerops humilis', form:'palm', type:'tree', group:'palm', zones:[8,11], native:['europe','africa'], size:[120,120]},
    californiafanpalm:{latin:'Washingtonia filifera', form:'palm', type:'tree', group:'palm', zones:[9,11], native:['north-america','central-america'], size:[480,144]},
  };
  for (const [k,e] of Object.entries(T3)){
    const P=PLANTS[k];
    assert(P,`${k}: Tier 3 record is missing`);
    assertEqual(P.latin,e.latin,`${k}: botanical name`);
    assertEqual(P.form,e.form,`${k}: renderer form`);
    assertEqual(P.type,e.type,`${k}: catalog type`);
    if (e.habit) assertEqual(P.look.coniferHabit,e.habit,`${k}: conifer habit`);
    assertEqual(P.group,e.group,`${k}: family card`);
    assertEqual(P.zones.join('-'),e.zones.join('-'),`${k}: hardiness`);
    assertEqual(P.nativeTo.join(','),e.native.join(','),`${k}: native range`);
    assertEqual(P.provenance,'species',`${k}: a straight species`);
    assertEqual(P.heightIn+'x'+P.spread,e.size.join('x'),`${k}: planning size`);
    assert(P.heightIn>P.h && P.spread>=P.space,`${k}: real size stays separate from px-art`);
    assert(WIKIPEDIA_ARTICLES[k],`${k}: a Wikipedia article`);
    for (const s of SEASON_KEYS) assert(P.sea[s] && P.sea[s].fol,`${k}: evergreen foliage in ${s}`);
  }
  // the Mexican fan palm is left out: Cal-IPC rates it invasive (Moderate) and Florida lists it (FISC II)
  assert(!PLANT_KEYS.some(k=>/Washingtonia robusta/.test(PLANTS[k].latin)),'no Mexican fan palm');
  assert(/robusta/.test(PLANTS.californiafanpalm.blurb),'the California fan palm says which one not to buy');
  assert(/Switzerland/.test(PLANTS.windmillpalm.blurb),'the windmill palm says where it has escaped');
  assert(/[Ee]ndangered/.test(PLANTS.monkeypuzzle.blurb),'the monkey puzzle says it is endangered in the wild');
  assertEqual(PLANTS.sawpalmetto.form,'fanpalm','saw palmetto keeps its low clonal fans');
});

test('catalog cleanup leaves only intentional base-taxon aliases', () => {
  assertEqual(PLANT_KEYS.length,961,'canonical base-record count');
  assertEqual(PLANT_KEYS.filter(k=>PLANTS[k].hidden).length,0,'no hidden duplicate records remain');
  assertEqual(PLANT_KEYS.reduce((n,k)=>n+Object.keys(PLANTS[k].cv||{}).length,0),897,
    'canonical nested-choice count');
  for (const retired of ['creamindigo','salvia','salviaspecies'])
    assertEqual(PLANTS[retired],undefined,`${retired}: retired duplicate key`);

  const expectedAliases={
    'creamindigo|':'baptisia|creamwild',
    'salvia|':'meadowsage|caradonna',
    'salviaspecies|':'meadowsage|',
    'smoketree|grace':'smokebush|grace',
    'yucca|colorguard':'adamsneedle|colorguard',
    'yucca|brightedge':'adamsneedle|brightedge',
    'yucca|goldensword':'adamsneedle|goldensword',
    'bamboo|clumping':'umbrellabamboo|',
    'bamboo|black':'blackbamboo|',
  };
  for (const [from,to] of Object.entries(expectedAliases)){
    assertEqual(PLANT_REF_ALIASES[from],to,`${from}: durable migration`);
    assertEqual(PLANT_REF_ALIASES[to],undefined,`${to}: canonical refs never alias again`);
  }

  const allowed=new Map([
    ['Iris versicolor','northernblueflag,waterblueflag'],
    ['Hydrangea macrophylla','bigleaflace,hydrangea'],
    ['Hydrangea arborescens','smoothhydrangea,smoothlace'],
    ['Betula nigra','riverbirch,riverbirchmulti'],
    ['Buxus sempervirens / hybrids','boxwoodcolumn,boxwoodcone,boxwoodlow,boxwoodround,boxwoodsquare'],
    ['Taxus x media','yewlow,yewmedium,yewtall'],
    // a tree and the same tree clipped into a hedge (or a cone): one taxon, two renderers
    ['Fagus sylvatica','beechhedge,europeanbeech'],
    ['Carpinus betulus','europeanhornbeam,hornbeamhedge'],
    ['Taxus baccata','englishyewcone,englishyewhedge'],
    // a smokebush and the same smokebush cut to a stool each year for its leaves
    ['Cotinus coggygria','coppicedsmokebush,smokebush'],
  ]);
  const byLatin=new Map();
  for (const key of PLANT_KEYS){
    const list=byLatin.get(PLANTS[key].latin)||[]; list.push(key); byLatin.set(PLANTS[key].latin,list);
  }
  const duplicates=[...byLatin].filter(([,list])=>list.length>1);
  assertEqual(duplicates.length,allowed.size,'only renderer/layer aliases duplicate a base Latin');
  for (const [latin,list] of duplicates)
    assertEqual(list.sort().join(','),allowed.get(latin),`${latin}: intentional architectural alias`);
});

test('water batch preserves reviewed data and says which values are estimates', () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/water-sources.json')), rows=doc.plants;
  assertEqual(rows.length,25,'the water pass added 25 base records');
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], R=row.proposed;
    assert(P,row.suggestedKey+': missing species');
    assertEqual(P.type,'water',row.suggestedKey+': filed as a water plant');
    for(const f of ['name','latin','form','heightIn','spread','space','sun','moist','phen','provenance'])
      assertEqual(P[f],R[f],row.suggestedKey+': reviewed '+f);
    assertEqual(P.zones.join(','),R.zones.join(','),row.suggestedKey+': reviewed zones');
    assertEqual(P.nativeTo.join(','),R.nativeTo.join(','),row.suggestedKey+': reviewed range');
    assertEqual(!!P.marginal,R.marginal,row.suggestedKey+': reviewed water habit');
    assert(row.sources.length>0,row.suggestedKey+': cites a source');
    row.sources.forEach(u=>assert(/^https?:\/\//.test(u),row.suggestedKey+': source is a URL'));
    assert(row.estimates&&typeof row.estimates==='object',row.suggestedKey+': states its planning values');
    // a range the picker does not offer would widen the zone chips for everybody
    assert(P.zones[0]>=1&&P.zones[1]<=11,row.suggestedKey+': stays inside the catalog zone range');
  }
  assertEqual(doc.cultivars.length,14,'the water pass added 14 cultivars');
  for(const c of doc.cultivars){
    const [k,v]=c.ref.split('|');
    assert(PLANTS[k].cv&&PLANTS[k].cv[v],c.ref+': cultivar exists');
    assertEqual(PLANTS[k].cv[v].latin,c.latin,c.ref+': reviewed name');
    assert(c.sources.length>0,c.ref+': cites a source');
  }
});

test('only the plants that float are confined to open water', () => {
  const floating=PLANT_KEYS.filter(k=>PLANTS[k].type==='water'&&!PLANTS[k].marginal).sort();
  assertEqual(floating.join(','),'fragrantwaterlily,hardywaterlily,sacredlotus,spatterdock,waterhawthorn,waterlotus,whitewaterlily',
    'the lilies, lotuses, spatterdock and water hawthorn float; everything else is a marginal');
  for(const k of PLANT_KEYS) if(PLANTS[k].marginal) assertEqual(PLANTS[k].type,'water',k+': marginal only means something on a water plant');
});

test('water plants that are not native do not claim a range', () => {
  assertEqual(PLANTS.hardywaterlily.provenance,'hybrid','the hardy lilies are garden hybrids');
  assertEqual(PLANTS.hardywaterlily.nativeTo.length,0,'so they have no wild range');
  assertEqual(PLANTS.hardywaterlily.cv.jamesbrydon.nativeTo.length,0,'and neither does a named one');
  assertEqual(PLANTS.hardywaterlily.cv.jamesbrydon.provenance,'hybrid','a hybrid base makes hybrid cultivars');
  assertEqual(PLANTS.louisianairis.nativeTo.length,0,'Louisiana irises are garden hybrids despite the name');
  assertEqual(PLANTS.watercanna.cv.endeavor.provenance,'hybrid','the Longwood cannas are hybrids of a wild species');
  assertEqual(PLANTS.watercanna.cv.endeavor.nativeTo.length,0,'so they drop out of native palettes');
  assert(PLANTS.americansweetflag.nativeTo.includes('north-america'),'the native sweet flag is American');
  assert(!PLANTS.sweetflag.nativeTo.includes('north-america'),'and Acorus calamus is the introduced one');
  assert(PLANTS.commoncattail.nativeTo.includes('north-america')&&PLANTS.commoncattail.nativeTo.includes('europe'),'common cattail is native on both');
  assertEqual(PLANTS.taro.bloomMonths,undefined,'taro is grown for foliage and claims no flowering calendar');
  assert(!Object.values(PLANTS.scouringrush.sea).some(s=>s.bloom||s.seed),'a horsetail has spores, not flowers or seed');
  assertEqual(PLANTS.callalily.cv.crowborough.zones.join(','),'7,10','Crowborough is the hardier calla');
});

// plants.test.js loads only plants.js: resolve a cultivar over its species by hand
const wetDef=(k,v)=>v?Object.assign({},PLANTS[k],PLANTS[k].cv[v]):PLANTS[k];
test('wet-ground batch preserves reviewed data and says which values are estimates', () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/wetground-sources.json')), rows=doc.plants;
  assertEqual(rows.length,24,'the wet-ground pass added 24 base records');
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], R=row.proposed;
    assert(P,row.suggestedKey+': missing species');
    for(const f of ['name','latin','type','form','heightIn','spread','space','sun','moist','phen','provenance'])
      assertEqual(P[f],R[f],row.suggestedKey+': reviewed '+f);
    assertEqual(P.zones.join(','),R.zones.join(','),row.suggestedKey+': reviewed zones');
    assertEqual(P.nativeTo.join(','),R.nativeTo.join(','),row.suggestedKey+': reviewed range');
    assertEqual((P.bloomMonths||[]).join(','),(R.bloomMonths||[]).join(','),row.suggestedKey+': reviewed bloom months');
    assert(row.sources.length>0,row.suggestedKey+': cites a source');
    row.sources.forEach(u=>assert(/^https?:\/\//.test(u),row.suggestedKey+': source is a URL'));
    assert(row.estimates&&typeof row.estimates==='object',row.suggestedKey+': states its planning values');
    assert(P.zones[0]>=1&&P.zones[1]<=11,row.suggestedKey+': stays inside the catalog zone range');
    assert(P.blurb&&P.blurb.length>40,row.suggestedKey+': says something');
  }
  assertEqual(doc.cultivars.length,17,'the wet-ground pass added 17 cultivars');
  for(const c of doc.cultivars){
    const [k,v]=c.ref.split('|');
    assert(PLANTS[k].cv&&PLANTS[k].cv[v],c.ref+': cultivar exists');
    assertEqual(wetDef(k,v).latin,c.latin,c.ref+': reviewed name');
    assert(c.sources.length>0,c.ref+': cites a source');
  }
  // the counts are what decided the batch, so a plant under the bar has to be gone
  const counts=doc.popularity.counts;
  assertEqual(doc.popularity.lists.length,20,'twenty lists were counted');
  assert(Math.max(...Object.values(counts))<=doc.popularity.lists.length,'no count is above the lists read');
  assertEqual(Object.keys(counts).filter(k=>counts[k]<2).join(','),'cottonGrass','one candidate missed the bar');
  for(const d of doc.dropped) assert(!PLANT_KEYS.some(k=>PLANTS[k].latin===d.latin),d.plant+': was dropped, and stays out');
});

test("the grass audit's missing species are in, as reviewed, with their sources", () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/grass-sources.json')), rows=doc.plants;
  const batch=b=>rows.filter(r=>r.batch===b);
  assertEqual(batch('add-first').length,12,"the audit's 'Add first' table is twelve grasses");
  assertEqual(batch('europe').length,10,"and its 'Europe and design grasses' table ten");
  assertEqual(batch('worth-adding').length,12,"its 'Worth adding next' table twelve");
  assertEqual(batch('decided').length,1,"and one of 'Decide before adding', giant miscanthus");
  assertEqual(rows.length,35,'every row belongs to one batch');
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], R=row.proposed;
    assert(P,row.suggestedKey+': missing species');
    for(const f of ['name','latin','type','form','heightIn','spread','space','sun','moist','phen','provenance'])
      assertEqual(P[f],R[f],row.suggestedKey+': reviewed '+f);
    assertEqual(P.zones.join(','),R.zones.join(','),row.suggestedKey+': reviewed zones');
    assertEqual(P.nativeTo.join(','),R.nativeTo.join(','),row.suggestedKey+': reviewed range');
    assertEqual(P.bloomMonths.join(','),R.bloomMonths.join(','),row.suggestedKey+': reviewed bloom months');
    assert(row.sources.length>=3,row.suggestedKey+': read against three sources at least');
    row.sources.forEach(u=>assert(/^https:\/\//.test(u),row.suggestedKey+': source is a URL'));
    assert(row.estimates&&row.estimates.heightIn&&row.estimates.spread,row.suggestedKey+': says how its size was chosen');
    if (row.batch==='add-first') assert(P.nativeTo.includes('north-america')&&P.provenance==='species',row.suggestedKey+': a straight North American native');
  }
  // the European batch: seven European natives, a garden hybrid with no wild range, and two from the far side of the world
  const eu=batch('europe').map(r=>PLANTS[r.suggestedKey]);
  assertEqual(eu.filter(P=>P.nativeTo.includes('europe')).length,7,'seven of the ten are European natives');
  assertEqual(PLANTS.greenleemoorgrass.provenance,'hybrid',"'Greenlee Hybrid' is a garden hybrid");
  assertEqual(PLANTS.greenleemoorgrass.nativeTo.length,0,'and claims no wild range');
  assertEqual(PLANTS.bowlesgoldengrass.provenance,'selection',"'Aureum' is a selection of wood millet");
  for(const k of ['pheasantstailgrass','tussockgrass']) assertEqual(PLANTS[k].nativeTo.join(','),'australasia',k+': from New Zealand or Australia');
  for(const c of doc.cultivars){ const [k,v]=c.ref.split('|'); assert(PLANTS[k].cv&&PLANTS[k].cv[v],c.ref+': cultivar exists'); }
  // the new species join their relatives' cards, and the old ones keep their names
  const members=g=>keys.filter(k=>PLANTS[k].group===g).sort().join(',');
  assertEqual(members('gamagrass'),'dwarffakahatcheegrass,easterngamagrass','gamagrass: eastern and its dwarf Florida relative');
  assertEqual(members('hairgrass'),'tuftedhair,wavyhairgrass','hairgrass: tufted and wavy');
  assertEqual(members('cordgrass'),'prairiecordgrass,sandcordgrass','cordgrass: prairie and sand');
  assertEqual(members('moorgrass'),'bluemoorgrass,greenleemoorgrass,nestmoorgrass,sesleria,silvermoorgrass','the Seslerias share one card');
  // the gaps the audit named: wet ground, shade, Europe, and a grass for zone 10 and 11
  assert(PLANTS.wavyhairgrass.nativeTo.includes('europe'),'wavy hairgrass is European too');
  assert(['bottlebrushgrass','beakgrass','wavyhairgrass','californiafescue'].every(k=>PLANTS[k].sun==='part'),'four take shade');
  assert(['bushybluestem','sandcordgrass','prairiecordgrass','easterngamagrass'].every(k=>PLANTS[k].moist==='moist'),'four take wet ground');
  assertEqual(PLANTS.sandcordgrass.zones[1],11,'sand cordgrass reaches south Florida');
});

// The grass audit's "Worth adding next" (0.9.130), with giant miscanthus from "Decide before
// adding". The reviewed figures are held by the test above; this holds what a reader is told.
test("the grass passes of 0.9.130 added 13 base records and 2 cultivars, and say what they do", () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/grass-sources.json'));
  const added=doc.plants.filter(r=>r.batch==='worth-adding'||r.batch==='decided').map(r=>r.suggestedKey);
  assertEqual(added.length,13,'twelve worth adding and giant miscanthus');
  for(const k of added){
    const P=PLANTS[k];
    assertEqual(P.type,'grass',k+': a grass');
    assert(P.blurb&&P.blurb.length>120,k+': says something');
    assert(P.look&&P.look.crownIn>0,k+': stands on a crown');
  }
  for(const ref of ['splitbeardbluestem|blackmountain','giantwildrye|canyonprince']){
    const [k,v]=ref.split('|'), C=PLANTS[k].cv[v];
    assert(C&&C.heightIn>0&&C.spread>0,ref+': a sourced cultivar with its own size');
    assert(doc.cultivars.some(c=>c.ref===ref&&c.sources.length>=2),ref+': and its sources');
  }
  // Nothing hides a plant any more (0.9.117), so a plant that escapes says so where it is read.
  assert(/Union concern/.test(PLANTS.broomsedge.blurb),'broomsedge names the EU list it is on');
  assert(/runs hard/.test(PLANTS.bluelymegrass.blurb)&&/Lake Michigan/.test(PLANTS.bluelymegrass.blurb),'blue lyme grass says it runs and where it has escaped');
  assert(/Pacific coast/.test(PLANTS.americanbeachgrass.blurb),'American beachgrass says it is invasive in the west');
  assert(/Florida law/.test(PLANTS.seaoats.blurb)&&/nurseries may sell/.test(PLANTS.seaoats.blurb),'sea oats says wild plants are protected and nursery plants are not');
  assert(/no viable seed/.test(PLANTS.giantmiscanthus.blurb)&&/rhizome/.test(PLANTS.giantmiscanthus.blurb)&&/10 to 12 ft/.test(PLANTS.giantmiscanthus.blurb),
    'giant miscanthus says it does not seed, and how tall and how it spreads');
  assertEqual(PLANTS.giantmiscanthus.provenance,'hybrid','giant miscanthus is a hybrid');
  assertEqual(PLANTS.giantmiscanthus.nativeTo.length,0,'and claims no wild range');
  assertEqual(PLANTS.bluelymegrass.nativeTo.join(','),'europe','blue lyme grass is the European native here');
  // the audit left these out on purpose, and they stay out
  for(const latin of ['Ammophila arenaria','Cortaderia selloana','Bouteloua dactyloides','Arundo donax'])
    assert(!keys.some(k=>PLANTS[k].latin===latin),latin+': left out');
  // Roemer's fescue was once Idaho fescue's subspecies: two records, two names
  assert(PLANTS.roemersfescue.latin!==PLANTS.idahofescue.latin,"Idaho and Roemer's fescue are separate records");
  // new cards and the relatives they join
  const members=g=>keys.filter(k=>PLANTS[k].group===g).sort().join(',');
  assertEqual(members('woodoats'),'northernseaoats,slenderwoodoats','wood oats: northern sea oats and slender wood oats');
  assertEqual(members('wildrye'),'bluelymegrass,canadawildrye,giantwildrye','wild rye: Canada, giant and blue lyme');
  assertEqual(members('miscanthus'),'giantmiscanthus,miscanthus','miscanthus: Chinese silvergrass and the giant hybrid');
  assertEqual(PLANTS.northernseaoats.name,'Northern Sea Oats','the old records keep their names');
  assertEqual(PLANTS.miscanthus.name,'Miscanthus','and Chinese silvergrass keeps its card name');
});

// The six popular switchgrasses the catalog lacked (0.9.182), each with its sources and reasoning in
// grass-sources.json, list 'switchgrass', batch 'switchgrass-added'.
test('the six missing switchgrasses are in, as reviewed, with their sources', () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/grass-sources.json'));
  const rows=doc.switchgrass.filter(r=>r.batch==='switchgrass-added');
  assertEqual(rows.map(r=>r.ref).sort().join(),
    ['cheyennesky','hotrod','rehbraun','rubyribbons','totempole','warrior'].map(v=>'switchgrass|'+v).join(),'the six');
  const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  for(const row of rows){
    const v=row.ref.split('|')[1], C=PLANTS.switchgrass.cv[v], D=Object.assign({},PLANTS.switchgrass,C);
    assert(C,row.ref+': cultivar exists');
    assertEqual(D.heightIn,row.proposed.heightIn,row.ref+': reviewed height');
    assertEqual(D.spread,row.proposed.spread,row.ref+': reviewed spread');
    assertEqual(D.zones.join(),row.proposed.zones.join(),row.ref+': reviewed zones');
    assertEqual(D.bloomMonths.join(),row.proposed.bloomMonths.join(),row.ref+': reviewed bloom');
    assert(Object.hasOwn(C,'heightIn')&&C.h===C.heightIn,row.ref+': states its own height, and is drawn to it');
    assert(C.note&&C.note.length>40,row.ref+': says what makes it different');
    assert(row.sources.length>=3&&row.sources.every(u=>/^https:\/\//.test(u)),row.ref+': read against three sources or more');
    for(const s of ['Spring','Summer','Fall','Winter']) assert(C.sea[s]&&C.sea[s].fol,row.ref+': its own '+s+' leaves');
  }
  // a trade name is the name, the registered cultivar its synonym
  assertEqual(PLANTS.switchgrass.cv.rubyribbons.name,'Ruby Ribbons','Ruby Ribbons is a trade name');
  assert(PLANTS.switchgrass.cv.rubyribbons.synonyms.includes("Panicum virgatum 'RR1'"),"and 'RR1' is the cultivar");
  // the red ones are red when the sources say so: Hot Rod all summer, the others by fall
  const red=c=>{ const [r,g,b]=rgb(c); return r>g+30 && r>b; };
  assert(red(PLANTS.switchgrass.cv.hotrod.sea.Summer.fol),'Hot Rod is maroon all summer');
  for(const v of ['cheyennesky','rubyribbons']) assert(red(PLANTS.switchgrass.cv[v].sea.Fall.fol),v+' is wine-red by fall');
  // Totem Pole is the steel-blue column, and keeps its colour into fall
  const tp=PLANTS.switchgrass.cv.totempole, [r,g,b]=rgb(tp.sea.Summer.fol);
  assert(b>=g && b>r,'Totem Pole is steel blue');
  assert(tp.spread/tp.heightIn<0.45,'and the narrowest for its height');
  const tf=rgb(tp.sea.Fall.fol); assert(tf[1]>=tf[0],'and still blue-green in fall, not gold');
});

// The grass audit's "Missing cultivars" (0.9.131): seventeen choices, each on the record of the
// species it belongs to, with its sources and its reasoning in grass-sources.json, batch 'cultivars'.
test("the grass audit's missing cultivars are in, as reviewed, with their sources", () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/grass-sources.json'));
  const rows=doc.cultivars.filter(c=>c.batch==='cultivars');
  assertEqual(rows.length,17,"the audit's table names seventeen");
  const want=['bluegrama|blondeambition','purplemoorgrass|heidebraut','purplemoorgrass|poulpetersen','molinia|skyracer','molinia|windspiel',
    'molinia|cordoba','indiangrass|siouxblue','karl|avalanche','karl|eldorado','switchgrass|rotstrahlbusch','switchgrass|thundercloud',
    'switchgrass|capebreeze','bluestem|blaze','bluestem|twilightzone','bluestem|minnbluea','fountaingrass|desertplains','fountaingrass|piglet'];
  assertEqual(rows.map(r=>r.ref).sort().join(),want.slice().sort().join(),'the seventeen of the table, where they were placed');
  for(const row of rows){
    const [k,v]=row.ref.split('|'), C=PLANTS[k].cv&&PLANTS[k].cv[v];
    assert(C,row.ref+': cultivar exists');
    const D=Object.assign({},PLANTS[k],C);
    for(const f of ['heightIn','spread','latin']) if(row.proposed[f]!==undefined) assertEqual(D[f],row.proposed[f],row.ref+': reviewed '+f);
    for(const f of ['zones','bloomMonths']) if(row.proposed[f]) assertEqual(D[f].join(),row.proposed[f].join(),row.ref+': reviewed '+f);
    assert(Object.hasOwn(C,'heightIn')&&Object.hasOwn(C,'h'),row.ref+': states its own height, and is drawn to it');
    assert(C.note&&C.note.length>40,row.ref+': says what makes it different');
    assert(row.sources.length>=3&&row.sources.every(u=>/^https:\/\//.test(u)),row.ref+': read against three sources or more');
    assert(row.estimates.heightIn&&row.estimates.spread,row.ref+': says how its size was chosen');
  }
  // Purple moor grass: the compact subspecies' selections on the species record, the tall ones on
  // 'Transparent', whose see-through drawing they share. No new record of the species.
  const molinias=keys.filter(k=>/^Molinia/.test(PLANTS[k].latin));
  assertEqual(molinias.sort().join(),'molinia,moorhexe,purplemoorgrass','still three Molinia records');
  for(const v of ['heidebraut','poulpetersen']){
    assert(/subsp\. caerulea/.test(PLANTS.purplemoorgrass.cv[v].latin),v+': subsp. caerulea, and says so');
    assertEqual(PLANTS.purplemoorgrass.form,'moorgrass',v+': drawn as the compact moor grass');
  }
  for(const v of ['skyracer','windspiel','cordoba']){
    const C=PLANTS.molinia.cv[v];
    assert(/subsp\. arundinacea/.test(C.latin),v+': subsp. arundinacea, and says so');
    assertEqual(C.fullName,"Purple Moor Grass "+C.name,v+': named in full, not as a selection of Transparent');
    assert(!C.form,v+": drawn as 'Transparent' is, a veil over a tussock");
  }
  // the two feather reed grasses are sports of 'Karl Foerster', and fountain grasses of the Chinese species
  for(const v of ['avalanche','eldorado']){
    assertEqual(PLANTS.karl.cv[v].fullName,'Feather Reed Grass '+PLANTS.karl.cv[v].name,v+': named in full');
    assert(/^Calamagrostis × acutiflora/.test(PLANTS.karl.cv[v].latin),v+': a feather reed grass');
    assert(PLANTS.karl.cv[v].look.stripe,v+': striped down the leaf');
  }
  assertEqual(PLANTS.fountaingrass.latin,'Cenchrus alopecuroides','Desert Plains and Piglet are alopecuroides selections');
  assert(PLANTS.bluestem.cv.minnbluea.synonyms.includes('Blue Heaven'),"'MinnblueA' is found by the name it is sold under");
  assert(PLANTS.bluegrama.cv.blondeambition.look.headTilt===0,"'Blonde Ambition' holds its flags flat out");
  assert(PLANTS.switchgrass.cv.thundercloud.heightIn>PLANTS.switchgrass.cv.cloudnine.heightIn,"'Thundercloud' is the tallest switchgrass");
});

test("the shade audit's first batch is in, as reviewed, with its sources", () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/shade-sources.json')), rows=doc.plants.filter(p=>p.batch==='add-first');
  assertEqual(rows.length,21,"the audit's 'Add first' table is twenty-one species");
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], R=row.proposed;
    assert(P,row.suggestedKey+': missing species');
    for(const f of ['name','latin','type','form','heightIn','spread','space','sun','moist','phen','provenance'])
      assertEqual(P[f],R[f],row.suggestedKey+': reviewed '+f);
    assertEqual(P.zones.join(','),R.zones.join(','),row.suggestedKey+': reviewed zones');
    assertEqual(P.nativeTo.join(','),R.nativeTo.join(','),row.suggestedKey+': reviewed range');
    assertEqual(P.bloomMonths.join(','),R.bloomMonths.join(','),row.suggestedKey+': reviewed bloom months');
    assert(row.sources.length>=2,row.suggestedKey+': read against two sources at least');
    row.sources.forEach(u=>assert(/^https?:\/\//.test(u),row.suggestedKey+': source is a URL'));
    assert(row.estimates&&row.estimates.heightIn&&row.estimates.spread,row.suggestedKey+': says how its size was chosen');
    assertEqual(P.sun,'part',row.suggestedKey+': a shade plant');
    assertEqual(P.type,'forb',row.suggestedKey+': on the Shade Perennials tab');
    assert(P.blurb&&P.blurb.length>60,row.suggestedKey+': says something');
  }
  const firstCvs=doc.cultivars.filter(c=>!c.batch);
  assertEqual(firstCvs.length,4,'four cultivars came with them');
  for(const c of firstCvs){ const [k,v]=c.ref.split('|'); assert(PLANTS[k].cv&&PLANTS[k].cv[v],c.ref+': cultivar exists');
    assertEqual(PLANTS[k].cv[v].latin,c.latin,c.ref+': reviewed name'); }
  // the new species join their relatives' cards, and the old ones keep their names
  const members=g=>keys.filter(k=>PLANTS[k].group===g).sort().join(',');
  for (const k of ['wildginger','europeanginger']) assertEqual(PLANTS[k].group,'wildginger',k+': on the Wild Ginger card');
  assertEqual(members('solomonsseal'),'solomonsseal,variegatedsolomonsseal',"Solomon's seal: great and variegated");
  for (const k of ['bleedingheart','fringedbleedingheart']) assertEqual(PLANTS[k].group,'bleedingheart',k+': on the Bleeding Heart card');
  assertEqual(members('jacobsladder'),'creepingjacobsladder,jacobsladder',"Jacob's ladder: European and creeping");
  for (const k of ['bluewoodaster','bigleafaster']) assertEqual(PLANTS[k].group,'aster',k+': with the asters');
  assertEqual(PLANTS.zigzaggoldenrod.group,'goldenrod','zigzag goldenrod with the goldenrods');
  // the gaps the audit named: dry shade, native woodland flowers, and something after August
  const dry=keys.filter(k=>PLANTS[k].type==='forb'&&PLANTS[k].sun==='part'&&PLANTS[k].moist==='dry').length;
  assert(dry>=12,`dry shade has ${dry} plants, from nine`);
  const nat=rows.filter(r=>PLANTS[r.suggestedKey].nativeTo.includes('north-america')).length;
  assertEqual(nat,13,'thirteen are North American natives');
  for (const k of ['toadlily','bugbane','yellowwaxbells','bluewoodaster','bigleafaster','zigzaggoldenrod'])
    assert(Math.max(...PLANTS[k].bloomMonths)>=9,k+': flowers into September or later');
  // a selection keeps its species' wild range; the variegated Solomon's seal is a selection of an Asian plant
  assertEqual(PLANTS.variegatedsolomonsseal.provenance,'selection',"'Variegatum' is a selection");
  assert(PLANTS.bergenia.synonyms.includes('Bergenia crassifolia'),'bergenia is findable under the name Wikipedia uses');
});

// The audit's 'Worth adding next' list (0.9.107), in the same sources file as batch add-next.
test("the shade audit's second batch is in, as reviewed, with its sources", () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/shade-sources.json'));
  const rows=doc.plants.filter(p=>p.batch==='add-next'), keys=PLANT_KEYS;
  assertEqual(rows.length,29,"the audit's 'Worth adding next' list is twenty-nine species");
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], R=row.proposed;
    assert(P,row.suggestedKey+': missing species');
    for(const f of ['name','latin','type','form','heightIn','spread','space','sun','moist','phen','provenance'])
      assertEqual(P[f],R[f],row.suggestedKey+': reviewed '+f);
    assertEqual(P.zones.join(','),R.zones.join(','),row.suggestedKey+': reviewed zones');
    assertEqual(P.nativeTo.join(','),R.nativeTo.join(','),row.suggestedKey+': reviewed range');
    assertEqual(P.bloomMonths.join(','),R.bloomMonths.join(','),row.suggestedKey+': reviewed bloom months');
    assert(row.sources.length>=2,row.suggestedKey+': read against two sources at least');
    row.sources.forEach(u=>assert(/^https?:\/\//.test(u),row.suggestedKey+': source is a URL'));
    assert(row.estimates&&row.estimates.heightIn&&row.estimates.spread&&row.estimates.zones,row.suggestedKey+': says how its size and zones were chosen');
    assertEqual(P.sun,'part',row.suggestedKey+': a shade plant');
    assertEqual(P.type,'forb',row.suggestedKey+': on the Shade Perennials tab');
    assert(P.blurb&&P.blurb.length>60,row.suggestedKey+': says something');
    assert(!P.bloomMonths.some(m=>m<1||m>12),row.suggestedKey+': real months');
  }
  const cvs=doc.cultivars.filter(c=>c.batch==='add-next');
  assertEqual(cvs.length,7,'seven cultivars came with them');
  for(const c of cvs){ const [k,v]=c.ref.split('|'); assert(PLANTS[k].cv&&PLANTS[k].cv[v],c.ref+': cultivar exists');
    assertEqual(PLANTS[k].cv[v].latin,c.latin,c.ref+': reviewed name'); assert(c.sources.length>=1,c.ref+': sourced'); }
  // they join their relatives' cards; the cards' older members keep their names
  const members=g=>keys.filter(k=>PLANTS[k].group===g).sort().join(',');
  assertEqual(members('wildginger'),'europeanginger,westernginger,wildginger','wild ginger: Canadian, European and western');
  assertEqual(members('bleedingheart'),'bleedingheart,dutchmansbreeches,fringedbleedingheart,westernbleedingheart','bleeding heart: four');
  assertEqual(members('hellebore'),'christmasrose,lentenrose,stinkinghellebore','a Hellebore card');
  assertEqual(PLANTS.lentenrose.chip,'Lenten Rose','the Lenten rose keeps its name on the card');
  for (const k of ['englishprimrose','cowslip']) assertEqual(PLANTS[k].group,'bogprimrose',k+': on the Primrose card');
  assertEqual(members('violet'),'canadaviolet,commonblueviolet','a Violet card');
  assertEqual(members('aralia'),'americanspikenard,japanesespikenard','a Spikenard card');
  // what the ranges say
  assertEqual(rows.filter(r=>PLANTS[r.suggestedKey].nativeTo.includes('north-america')).length,17,'seventeen are North American natives');
  assertEqual(PLANTS.heucherella.provenance,'hybrid','foamy bells is a garden cross');
  assertEqual(PLANTS.heucherella.nativeTo.length,0,'a garden cross has no wild range');
  assertEqual(PLANTS.lilyofthevalley.nativeTo.join(','),'europe,asia','the garden lily of the valley is Eurasian');
  for (const k of ['christmasrose','stinkinghellebore','liriope','westernginger','strawberrybegonia'])
    assert((PLANTS[k].roles||[]).includes('evergreen') && PLANTS[k].sea.Winter.fol, k+': keeps its leaves through winter');
  // the two the audit said to leave out, or add only with cautions
  for (const latin of ['Lamium galeobdolon','Lysimachia nummularia'])
    assert(!keys.some(k=>PLANTS[k].latin===latin),latin+': left out, invasive in parts of North America');
});

// The shade audit's missing cultivars (0.9.106): docs/plant-data/shade-cultivars.json.
test("the shade audit's cultivars are in, as reviewed, with their sources", () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/shade-cultivars.json'));
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  for(const row of doc.cultivars){
    const [k,v]=row.ref.split('|'), C=PLANTS[k].cv&&PLANTS[k].cv[v];
    assert(C,row.ref+': in the catalog');
    for(const [f,want] of Object.entries(row.proposed)) assert(same(C[f],want),row.ref+': reviewed '+f+' '+JSON.stringify(C[f])+' vs '+JSON.stringify(want));
    assert(row.sources.length>=1&&row.sources.every(u=>/^https?:\/\//.test(u)),row.ref+': cites its source');
    assert(row.estimates&&Object.keys(row.estimates).length,row.ref+': says how its values were chosen');
    if(row.resized) continue;
    assert(C.heightIn>0&&C.spread>0,row.ref+': states its own size, not its species\'');
    assert(C.latin&&C.latin!==PLANTS[k].latin,row.ref+': carries its own botanical name');
    assert(C.note&&C.note.length>15,row.ref+': says what sets it apart');
  }
  assertEqual(doc.cultivars.filter(r=>!r.resized).length,75,'seventy-five new choices');
  for(const row of doc.plants){
    const P=PLANTS[row.suggestedKey]; assert(P,row.suggestedKey+': in the catalog');
    for(const [f,want] of Object.entries(row.proposed)) assert(same(P[f],want),row.suggestedKey+': reviewed '+f);
    assert(WIKIPEDIA_ARTICLES[row.suggestedKey],row.suggestedKey+': a Learn more article');
  }
  // a selection of another taxon carries that taxon's range, not its card's
  const range=(k,v)=>PLANTS[k].cv[v].nativeTo.join(',');
  assertEqual(range('hosta','franceswilliams'),'asia','Frances Williams is a Japanese species selection');
  assertEqual(range('whiteturtlehead','hotlips'),'north-america','Hot Lips is the native pink turtlehead');
  assertEqual(range('bigrootgeranium','biokovo'),'','Biokovo is a hybrid and claims no wild range');
  assertEqual(PLANTS.foamflower.cv.collina.provenance,'species',"Wherry's foamflower is a wild variety");
  assert(PLANTS.foamflower.cv.collina.synonyms.includes('Tiarella wherryi'),'and findable as Tiarella wherryi');
  for (const v of ['citronelle','cajunfire','colordream','frostedviolet','southerncomfort','spellbound','obsidian'])
    assertEqual(PLANTS.heuchera.cv[v].provenance,'hybrid',v+': a hybrid heuchera, not American alumroot');
  // Mt. Cuba's ten top-rated heucheras are all in the catalog
  for (const v of ['citronelle','bronzewave','cajunfire','colordream','steelcity','caramel','applecrisp','frostedviolet','southerncomfort','spellbound'])
    assert(PLANTS.heuchera.cv[v],v+": one of Mt. Cuba's top ten");
  // the sizes cover the range a buyer meets
  assert(PLANTS.hosta.cv.empresswu.spread>=6*PLANTS.hosta.cv.bluemouseears.spread,'from a giant to a miniature');
  // round-leaf ragwort shares golden ragwort's card but files under its own site
  assertEqual(keys.filter(k=>PLANTS[k].group==='ragwort').sort().join(','),'goldenragwort,roundleafragwort','the ragwort card');
  assertEqual(keys.filter(k=>PLANTS[k].group==='lungwort').length,7,'seven lungworts on the card');
});

test('wet-ground plants are planted in soil, and only claim the range their source gives', () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/wetground-sources.json'));
  for(const {suggestedKey:k} of doc.plants){
    assert(PLANTS[k].type!=='water',k+': belongs beside the water, not in it');
    assert(!PLANTS[k].marginal,k+': not filed as standing in water');
    assertEqual(PLANTS[k].moist,'moist',k+': wants wet soil');
  }
  // hybrids and garden forms claim no wild range, and drop out of native palettes
  for(const [k,v] of [['swamprosemallow','lordbaltimore'],['swamprosemallow','summerstorm'],['globeflower','superbus'],['rocketligularia',null]]){
    const P=wetDef(k,v);
    assertEqual(P.provenance,'hybrid',k+':'+v+': a garden hybrid');
    assertEqual(P.nativeTo.length,0,k+':'+v+': has no wild range');
  }
  assertEqual(wetDef('swamprosemallow','lunawhite').provenance,'selection','Luna White is a selection of the wild species');
  assert(wetDef('swamprosemallow','lunawhite').nativeTo.includes('north-america'),'so it keeps the range');
  assertEqual(wetDef('globeflower','goldenqueen').nativeTo.join(','),'asia','Golden Queen is a Chinese globeflower, unlike its European parent record');
  assertEqual(wetDef('globeflower').nativeTo.join(','),'europe','and the record keeps the European species');
  assert(!PLANTS.cuckooflower.nativeTo.includes('north-america'),'cuckoo flower: the garden form is European; its American status is disputed');
  assertEqual(PLANTS.giantrhubarb.nativeTo.join(','),'south-america','giant rhubarb is Brazilian');
  assert(PLANTS.giantrhubarb.synonyms.includes('Gunnera x cryptica'),'and its usual impostor can be searched for');
  assert(PLANTS.swamprosemallow.synonyms.includes('Muenchhusia moscheutos'),'the 2025 name can be searched for');
  assert(PLANTS.raggedrobin.synonyms.includes('Lychnis flos-cuculi'),'the name on most labels can be searched for');
  // foliage plants claim no flowering calendar
  for(const k of ['marshfern','slendersweetflag','bowlesgoldensedge']) assertEqual(PLANTS[k].bloomMonths,undefined,k+': no flowering slot');
});

test('West Coast batches preserve reviewed taxa, woody identities, and regional caveats', () => {
  const rows=['phase1a-sources.json','phase1b-sources.json'].flatMap(file=>
    JSON.parse(readRepoFile('docs/plant-data/'+file)).plants);
  assertEqual(rows.length,22,'the two approved batches contain 22 base taxa');
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], reviewed=row.proposed;
    assert(P,`${row.id}: missing species`);
    assertEqual(P.latin,row.latin||reviewed.latin,`${row.id}: exact reviewed taxon`);
    assertEqual(P.type,reviewed.type,`${row.id}: biological placement category`);
    assertEqual(P.nativeTo.join(','),'north-america',`${row.id}: retains existing continental range contract`);
    assertEqual(P.provenance,'species',`${row.id}: straight species`);
    assert(P.heightIn>0,`${row.id}: real height is explicit, not inferred from art`);
  }
  const base=PLANTS.vinehillmanzanita, cv=base.cv.howardmcminn;
  assert(cv.heightIn>base.heightIn&&cv.spread>base.spread,'Howard McMinn must not donate its larger dimensions to the low species');
  assertEqual(cv.provenance,'selection','Howard McMinn is a named selection');
  assert(!PLANTS.westernswordfern.bloomMonths,'a fern has no flowering calendar');
  assert(!Object.values(PLANTS.westernswordfern.sea).some(s=>s.bloom||s.seed),'fern spores are not flowers or decorative seed spikes');
  assert(!PLANTS.oregoniris.sea.Winter.fol,'winter-deciduous Oregon iris is not evergreen bearded iris');
  assert(/North Carolina/.test(PLANTS.redfloweringcurrant.blurb),'Ribes restriction remains visible without a regional legal filter');
});

test('Florida batch preserves reviewed dimensions, taxa, and safety caveats', () => {
  const rows=JSON.parse(readRepoFile('docs/plant-data/phase2-sources.json')).plants;
  assertEqual(rows.length,10,'Phase 2 contains exactly the ten approved Florida taxa');
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], reviewed=row.proposed;
    assert(P,`${row.id}: missing species`);
    assertEqual(P.latin,reviewed.latin,`${row.id}: exact reviewed taxon`);
    assertEqual(P.type,reviewed.type,`${row.id}: biological placement category`);
    for(const field of ['heightIn','spread','space','sun','moist','phen'])
      assertEqual(P[field],reviewed[field],`${row.id}: reviewed ${field}`);
    assertEqual(P.zones.join(','),reviewed.zones.join(','),`${row.id}: reviewed zone range`);
    if(reviewed.grow) assertEqual(P.grow,reviewed.grow,`${row.id}: planning years to represented woody size`);
    assertEqual(P.nativeTo.join(','),'north-america',`${row.id}: retains existing continental range contract`);
    assertEqual(P.provenance,'species',`${row.id}: straight species`);
  }
  assertEqual(PLANTS.coontie.form,'cycad','coontie has a cycad crown, not the fern grammar');
  assertEqual(PLANTS.sawpalmetto.form,'fanpalm','saw palmetto has a segmented fan-palm grammar');
  assert(!PLANTS.coontie.bloomMonths,'coontie has cones, not a flowering calendar');
  assert(/toxic/i.test(PLANTS.coontie.blurb)&&/nursery/i.test(PLANTS.coontie.blurb),'coontie safety and sourcing remain visible');
  assert(/jamaicensis/.test(PLANTS.nativeblueporterweed.blurb)&&/cayennensis/.test(PLANTS.nativeblueporterweed.blurb),'porterweed exact-species warning remains visible');
  assert(/subsp\. debilis/.test(PLANTS.beachsunflower.blurb)&&/do not mix ecotypes/i.test(PLANTS.beachsunflower.blurb),'beach-sunflower provenance remains visible');
  assert(/state-listed/i.test(PLANTS.dwarffakahatcheegrass.blurb),'threatened Fakahatchee sourcing remains visible');
  assert(/saw-toothed/i.test(PLANTS.sawpalmetto.blurb),'saw-palmetto petiole hazard remains visible');
  for(const key of ['sunshinemimosa','dwarffakahatcheegrass','firebush'])
    assert(!PLANTS[key].roles.includes('coastal'),`${key}: salt-intolerant species is not recommended for exposed coastal use`);
});

test('Colorado/Rockies batch preserves reviewed data and regional qualifications', () => {
  const rows=JSON.parse(readRepoFile('docs/plant-data/phase3-sources.json')).plants;
  assertEqual(rows.length,10,'Phase 3 contains exactly the ten approved Colorado/Rockies taxa');
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], reviewed=row.proposed;
    assert(P,`${row.id}: missing species`);
    assertEqual(P.name,reviewed.name,`${row.id}: reviewed common name`);
    assertEqual(P.latin,reviewed.latin,`${row.id}: exact reviewed taxon`);
    assertEqual(P.type,reviewed.type,`${row.id}: biological placement category`);
    for(const field of ['heightIn','spread','space','sun','moist','phen'])
      assertEqual(P[field],reviewed[field],`${row.id}: reviewed ${field}`);
    assertEqual(P.zones.join(','),reviewed.zones.join(','),`${row.id}: reviewed zone range`);
    if(reviewed.grow) assertEqual(P.grow,reviewed.grow,`${row.id}: planning years to represented woody size`);
    assertEqual((P.synonyms||[]).join('|'),(reviewed.synonyms||[]).join('|'),`${row.id}: reviewed searchable synonyms`);
    assertEqual(P.nativeTo.join(','),'north-america',`${row.id}: retains existing continental range contract`);
    assertEqual(P.provenance,'species',`${row.id}: straight species`);
  }
  assertEqual(PLANTS.coloradobluecolumbine.sun,'part','blue columbine stays in its cool part-shade palette');
  assertEqual(PLANTS.coloradobluecolumbine.moist,'medium','blue columbine is not recast as a dryland forb');
  for(const role of ['dry','matrix','gravel'])
    assert(!PLANTS.coloradobluecolumbine.roles.includes(role),`blue columbine excludes the ${role} role`);
  assert(/Linum perenne/.test(PLANTS.blueflax.blurb)&&/'Appar'/.test(PLANTS.blueflax.blurb),'blue flax warns about nursery-name confusion');
  assert(/not evergreen curlleaf/i.test(PLANTS.mountainmahogany.blurb),'mountain mahogany stays distinct from curlleaf mountain mahogany');
  assert(/white pine blister rust/i.test(PLANTS.goldencurrant.blurb)&&/state and local Ribes rules/i.test(PLANTS.goldencurrant.blurb),'golden currant keeps host-risk and legal caveats');
  assert(/provenance/i.test(PLANTS.prairiejunegrass.blurb)&&/elevation/i.test(PLANTS.indianricegrass.blurb),'elevation-sensitive grass sourcing remains visible');
});

test('Texas and Arizona Phase 4 batches preserve reviewed data and regional limits', () => {
  const rows=['phase4a-sources.json','phase4b-sources.json'].flatMap(file=>
    JSON.parse(readRepoFile('docs/plant-data/'+file)).plants);
  assertEqual(rows.length,12,'Phase 4 contains exactly the twelve approved Texas and Arizona taxa');
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], reviewed=row.proposed;
    assert(P,`${row.id}: missing species`);
    assertEqual(P.name,reviewed.name,`${row.id}: reviewed common name`);
    assertEqual(P.latin,reviewed.latin,`${row.id}: exact reviewed taxon`);
    assertEqual(P.type,reviewed.type,`${row.id}: biological placement category`);
    for(const field of ['heightIn','spread','space','sun','moist','phen'])
      assertEqual(P[field],reviewed[field],`${row.id}: reviewed ${field}`);
    assertEqual(P.zones.join(','),reviewed.zones.join(','),`${row.id}: reviewed zone range`);
    if(reviewed.grow) assertEqual(P.grow,reviewed.grow,`${row.id}: planning years to represented woody size`);
    assertEqual((P.synonyms||[]).join('|'),(reviewed.synonyms||[]).join('|'),`${row.id}: reviewed searchable synonyms`);
    assertEqual(P.nativeTo.join(','),'north-america',`${row.id}: retains existing continental range contract`);
    assertEqual(P.provenance,'species',`${row.id}: straight species`);
  }
  assertEqual(PLANTS.lindheimersmuhly.moist,'medium','Lindheimer muhly is not reduced to a generic dry grass');
  assertEqual(PLANTS.heartleafskullcap.sun,'part','heartleaf skullcap remains a woodland filler');
  assert(/not Turk's-cap lily/i.test(PLANTS.turkscap.blurb)&&/kills the top/i.test(PLANTS.turkscap.blurb),'Turk cap identity and cold dieback remain visible');
  assert(/three to six years/i.test(PLANTS.texasrockrose.blurb)&&/powdery mildew/i.test(PLANTS.texasrockrose.blurb),'Texas rock rose keeps its short life and mildew caveats');
  assert(/Leucophyllum, not a Salvia/i.test(PLANTS.cenizo.blurb)&&/persistent humidity/i.test(PLANTS.cenizo.blurb),'cenizo keeps its identity and humid-site warning');
  assert(/All parts are poisonous/i.test(PLANTS.texasmountainlaurel.blurb)&&/children and pets/i.test(PLANTS.texasmountainlaurel.blurb),'Texas mountain laurel seed danger remains explicit');
  assert(PLANTS.texasmountainlaurel.latin!==PLANTS.mountainlaurel.latin,'Texas and eastern mountain laurels remain separate taxa');
  assert(/not an Arizona native/i.test(PLANTS.trailingindigobush.blurb),'Dalea is an Arizona garden option, not an Arizona-native claim');
  assert(/not a generic dry-slope grass/i.test(PLANTS.alkalisacaton.blurb),'alkali sacaton retains its drainage-flat role');
  assert(/separate plants/i.test(PLANTS.jojoba.blurb)&&/does not promise/i.test(PLANTS.jojoba.blurb),'jojoba dioecy remains visible');
  assert(/Calliandra californica/.test(PLANTS.pinkfairyduster.blurb),'pink fairy duster stays distinct from the Baja species');
  assert(/25-foot crown/i.test(PLANTS.bluepaloverde.blurb)&&/borers/i.test(PLANTS.bluepaloverde.blurb),'blue palo verde keeps mature-space and maintenance limits');
});

test('Carolinas and humid Southeast Phase 5 batches preserve reviewed data and limits', () => {
  const rows=['phase5a-sources.json','phase5b-sources.json'].flatMap(file=>
    JSON.parse(readRepoFile('docs/plant-data/'+file)).plants);
  assertEqual(rows.length,8,'Phase 5 contains exactly the eight approved southeastern taxa');
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], reviewed=row.proposed;
    assert(P,`${row.id}: missing species`);
    assertEqual(P.name,reviewed.name,`${row.id}: reviewed common name`);
    assertEqual(P.latin,reviewed.latin,`${row.id}: exact reviewed taxon`);
    assertEqual(P.type,reviewed.type,`${row.id}: biological placement category`);
    assertEqual(P.form,reviewed.form,`${row.id}: reviewed renderer form`);
    for(const field of ['heightIn','spread','space','sun','moist','phen'])
      assertEqual(P[field],reviewed[field],`${row.id}: reviewed ${field}`);
    assertEqual(P.zones.join(','),reviewed.zones.join(','),`${row.id}: reviewed zone range`);
    if(reviewed.grow) assertEqual(P.grow,reviewed.grow,`${row.id}: planning years to represented woody size`);
    assertEqual((P.synonyms||[]).join('|'),(reviewed.synonyms||[]).join('|'),`${row.id}: reviewed searchable synonyms`);
    assertEqual(P.bloomMonths.join(','),reviewed.bloomMonths.join(','),`${row.id}: reviewed bloom window`);
    assertEqual(P.nativeTo.join(','),'north-america',`${row.id}: retains existing continental range contract`);
    assertEqual(P.provenance,'species',`${row.id}: straight species`);
  }
  assert(/native range is narrower/i.test(PLANTS.greenandgold.blurb)&&/semievergreen/i.test(PLANTS.greenandgold.blurb),'green-and-gold keeps range and winter limits');
  assert(/All parts contain poisonous alkaloids/i.test(PLANTS.indianpink.blurb)&&/nursery-propagated/i.test(PLANTS.indianpink.blurb)&&/threatened/i.test(PLANTS.indianpink.blurb),'Indian pink keeps toxicity, stock, and state-status caveats');
  assert(/Ruellia simplex/.test(PLANTS.carolinawildpetunia.blurb)&&/short-lived/i.test(PLANTS.carolinawildpetunia.blurb),'Carolina wild petunia keeps its invasive-lookalike and lifespan distinctions');
  assert(/not a containment promise/i.test(PLANTS.bluemistflower.blurb)&&/overwhelm/i.test(PLANTS.bluemistflower.blurb),'blue mistflower keeps its colony warning');
  assert(/rhizomatous/i.test(PLANTS.swampsunflower.blurb)&&/staking/i.test(PLANTS.swampsunflower.blurb)&&/compact cultivars/i.test(PLANTS.swampsunflower.blurb),'swamp sunflower keeps its spread, support, and cultivar limits');
  assert(/lacks spreading rhizomes/i.test(PLANTS.slenderindiangrass.blurb)&&/Sorghastrum nutans/.test(PLANTS.slenderindiangrass.blurb),'slender Indiangrass stays distinct from common Indiangrass');
  assert(/highly flammable/i.test(PLANTS.yauponholly.blurb)&&/male or female/i.test(PLANTS.yauponholly.blurb)&&/gastrointestinal/i.test(PLANTS.yauponholly.blurb),'yaupon keeps fire, sex, and fruit-safety caveats');
  assert(/northern plants are usually shorter and deciduous/i.test(PLANTS.sweetbaymagnolia.blurb)&&/var\. australis/i.test(PLANTS.sweetbaymagnolia.blurb)&&/not continuous full bloom/i.test(PLANTS.sweetbaymagnolia.blurb),'sweetbay keeps size, persistence, and bloom qualifications');
  assertEqual(PLANTS.greggmistflower.group,PLANTS.bluemistflower.group,'eastern and southwestern mistflowers share a mobile catalog group');
  assertEqual(PLANTS.swampsunflower.group,'sunflower','swamp sunflower joins the existing sunflower group');
  assertEqual(PLANTS.sweetbaymagnolia.group,'magnolia','sweetbay joins the existing magnolia group');
});

test('cleaned exact selections keep accepted names and provenance', () => {
  const latin={
    karl:"Calamagrostis × acutiflora 'Karl Foerster'",
    molinia:"Molinia caerulea subsp. arundinacea 'Transparent'",
    phlox:"Phlox paniculata 'Jeana'",
    joepye:"Eutrochium maculatum 'Gateway'",
    persicaria:"Bistorta amplexicaulis 'Firetail'",
    stachys:"Betonica officinalis 'Hummelo'",
    lilacsquirrel:"Sanguisorba hakusanensis 'Lilac Squirrel'",
    claudeshride:"Lilium 'Claude Shride'",
  };
  for (const [key,name] of Object.entries(latin)) assertEqual(PLANTS[key].latin,name,`${key}: exact Latin`);
  assert(['europe','asia','africa'].every(r=>PLANTS.stachys.nativeTo.includes(r)),'Hummelo keeps the Betonica species range');
  assert(!PLANTS.greatburnet.nativeTo.includes('north-america'),'introduced great burnet is not a North American native');
  assertEqual(PLANTS.rudbeckia.cv.americangoldrush.provenance,'hybrid','American Gold Rush does not inherit the wrong species');
  assertEqual(PLANTS.rudbeckia.cv.americangoldrush.nativeTo.length,0,'American Gold Rush has no asserted wild range');
  assertEqual(PLANTS.meadowsage.cv.maynight.nativeTo.join(','),'europe','May Night keeps the Salvia x sylvestris range');
  assertEqual(PLANTS.meadowsage.cv.bluehill.nativeTo.join(','),'europe','Blue Hill keeps the Salvia x sylvestris range');
  assertEqual(PLANTS.autumnfire.provenance,'hybrid','Autumn Fire follows its hybrid lineage');
  assertEqual(PLANTS.purpleemperor.provenance,'selection','Purple Emperor remains a species selection');
});

test('European garden additions preserve botanical identity and exact choices', () => {
  for(const key of ['cirsiumatropurpureum','cenolophium','bluemoorgrass','snowywoodrush'])
    assert(PLANTS[key].nativeTo.includes('europe'),`${key}: European wild range`);
  for(const key of ['evergoldsedge','koreanfeatherreed','kalimerisbluestar']){
    assert(PLANTS[key].nativeTo.includes('asia'),`${key}: Asian origin`);
    assert(!PLANTS[key].nativeTo.includes('europe'),`${key}: European garden use is not wild origin`);
  }
  for(const key of ['frikartaster','astrantiaroma']){
    assertEqual(PLANTS[key].provenance,'hybrid',`${key}: hybrid identity`);
    assertEqual(PLANTS[key].nativeTo.length,0,`${key}: no asserted wild range`);
  }
  const sahin=PLANTS.helenium.cv.sahinsearlyflowerer;
  assertEqual(sahin.latin,"Helenium 'Sahin's Early Flowerer'",'hybrid does not inherit autumnale');
  assertEqual(sahin.provenance,'hybrid','Sahin hybrid provenance');
  assertEqual(sahin.nativeTo.length,0,'Sahin hybrid has no wild range');
  assert(sahin.bloomMonths[0]<PLANTS.helenium.bloomMonths[0],'early cultivar starts before straight sneezeweed');
  assertEqual(PLANTS.culvers.cv.fascination.nativeTo.join(','),'north-america','Fascination retains species origin');
  for(const [s,v] of [['greatburnet','tanna'],['culvers','fascination'],['tuftedhair','goldtau']])
    assertEqual(PLANTS[s].cv[v].provenance,'selection',`${s}.${v}: species selection`);
  assert(PLANTS.cenolophium.synonyms.includes('Cenolophium denudatum'),'Baltic parsley remains searchable under nursery synonym');
  assert(PLANTS.frikartaster.synonyms.some(s=>s.includes('Monch')),'ASCII cultivar spelling remains searchable');
  for(const [a,b] of [['karl','overdam'],['karl','koreanfeatherreed'],['sesleria','bluemoorgrass'],['astrantia','astrantiaroma'],['aster','frikartaster'],['aster','kalimerisbluestar']]){
    assertEqual(PLANTS[a].group,PLANTS[b].group,`${a}/${b}: shared presentation group`);
    assertEqual(PLANTS[a].groupLabel,PLANTS[b].groupLabel,`${a}/${b}: consistent label`);
    assert(PLANTS[a].latin!==PLANTS[b].latin,`${a}/${b}: retain exact botanical choices`);
  }
  for(const key of ['evergoldsedge','snowywoodrush']){
    assertEqual(PLANTS[key].type,'sedge',`${key}: sedge browsing category`);
    assertEqual(PLANTS[key].form,'bunchgrass',`${key}: shared mound renderer`);
    assert(PLANTS[key].roles.includes('evergreen'),`${key}: winter foliage role`);
  }
});

test('seasonal appearance (sea) is well-formed', () => {
  for (const k of keys){
    const sea = PLANTS[k].sea;
    assert(sea && typeof sea === 'object', `${k}: no sea`);
    const present = SEASON_KEYS.filter(s => sea[s]);
    assert(present.length >= 1, `${k}: sea has no seasons`);
    for (const s of Object.keys(sea)){
      assert(SEASON_KEYS.includes(s), `${k}: unknown season "${s}"`);
      const v = sea[s];
      assert(v && typeof v === 'object', `${k}: sea.${s} not an object`);
      for (const ck of Object.keys(v)){
        assert(COLOR_KEYS.includes(ck), `${k}: sea.${s} unknown key "${ck}"`);
        assert(typeof v[ck] === 'string' && v[ck][0] === '#', `${k}: sea.${s}.${ck} not a hex color`);
      }
    }
  }
});

test('woody species declare years-to-size (grow)', () => {
  for (const k of keys){
    const P = PLANTS[k];
    if (P.type === 'shrub' || P.type === 'tree')
      assert(typeof P.grow === 'number' && P.grow > 0, `${k}: woody needs grow years`);
  }
});

// Herbaceous heightIn backfill (2026-10-27): a sourced flowering height on
// the grasses that lacked one. A cultivar that redraws its own `h` under a
// species with heightIn must say its own height, or the card quotes the
// species' number for it.
test('backfilled grasses carry a real height, and resized cultivars do not inherit it', () => {
  const want = { sideoats:30, bluegrama:16, karl:60, overdam:48, sesleria:20, bluemoorgrass:12,
    lovegrass:20, mexicanfeather:22, northernseaoats:42, giantstipa:72, molinia:72, moorhexe:36,
    purplemoorgrass:36, blueoatgrass:42, quakinggrass:30, sandlovegrass:36, arizonacottontop:30, dropseed:30 };
  for (const [k, v] of Object.entries(want)) assertEqual(PLANTS[k].heightIn, v, `${k} heightIn`);
  assertEqual(PLANTS.dropseed.cv.tara.heightIn, 24, "'Tara' states its own height");
  for (const k of Object.keys(want))
    for (const [c, C] of Object.entries(PLANTS[k].cv || {}))
      if (Object.hasOwn(C, 'h')) assert(typeof C.heightIn === 'number', `${k}.${c}: resized cultivar needs heightIn`);
});

// Every grass now states how tall it stands in flower and when it flowers (0.9.88). The figures
// and where they conflict are in docs/plant-work-log.md and docs/plant-data/grass-audit.md.
test('every grass and every resized cultivar states its height, and every grass its bloom months', () => {
  for (const k of keys.filter(k => PLANTS[k].type === 'grass')) {
    const P = PLANTS[k];
    assert(P.heightIn > 0, `${k}: real height in flower`);
    assert(P.h / P.heightIn > 0.5 && P.h / P.heightIn < 1.6, `${k}: drawn height ${P.h} has drifted from real height ${P.heightIn}`);
    assert(Array.isArray(P.bloomMonths) && P.bloomMonths.length, `${k}: bloom months`);
    for (const [c, C] of Object.entries(P.cv || {}))
      if (Object.hasOwn(C, 'h')) assert(C.heightIn > 0, `${k}.${c}: a cultivar that redraws itself says how tall it is`);
  }
});
// The last forbs without a sourced height, nearly all shade perennials (0.9.125):
// docs/plant-data/shade-heights.json. The card and the Library quote heightIn,
// and fell back to the drawn px h, which is no measurement.
test('every forb and every resized forb cultivar states its height, with its source', () => {
  for (const k of keys.filter(k => PLANTS[k].type === 'forb')) {
    assert(PLANTS[k].heightIn > 0, `${k}: real height`);
    for (const [c, C] of Object.entries(PLANTS[k].cv || {}))
      if (Object.hasOwn(C, 'h')) assert(C.heightIn > 0, `${k}.${c}: a cultivar that redraws itself says how tall it is`);
  }
  const doc = JSON.parse(readRepoFile('docs/plant-data/shade-heights.json'));
  for (const row of [...doc.heights, ...doc.redrawn]) {
    const [k, v] = row.ref.split('|'), D = PLANTS[k] && (v ? PLANTS[k].cv[v] && Object.assign({}, PLANTS[k], PLANTS[k].cv[v]) : PLANTS[k]);
    assert(D, row.ref + ': in the catalog');
    assertEqual(D.heightIn, row.heightIn, row.ref + ': reviewed height');
    assertEqual(D.h, row.h, row.ref + ': drawn height as solved');
  }
  for (const row of doc.heights) {
    assert(row.sources.length >= 1 && row.sources.every(u => /^https:\/\//.test(u)), row.ref + ': cites its source');
    assert(row.estimates && row.estimates.heightIn && row.estimates.heightIn.length > 15, row.ref + ': says how its height was chosen');
    if (row.measure) assert(/^(hosta|heuchera)\b/.test(row.ref) && row.measure === 'leaf mound', row.ref + ': only a hosta or heuchera is measured by its leaves');
  }
  assert(doc.heights.length >= 75, 'the shade backfill');
  // the generic records quote a typical plant, not a giant
  assert(PLANTS.hosta.heightIn < PLANTS.hosta.h && PLANTS.heuchera.heightIn < PLANTS.heuchera.h, 'leaf mounds sit under their flowers');
});
test('the grass corrections hold', () => {
  // Alkali Sacaton runs zones 4-10; April-May is the Southwest alone.
  assert(!PLANTS.alkalisacaton.bloomMonths.includes(4) && PLANTS.alkalisacaton.bloomMonths.includes(7), 'Alkali Sacaton flowers in summer');
  assert(!PLANTS.alkalisacaton.sea.Spring.bloom, 'and draws no spring flower');
  // One species, three records, one spring.
  const moor = keys.filter(k => PLANTS[k].group === 'molinia');
  assert(moor.length === 3 && new Set(moor.map(k => PLANTS[k].phen)).size === 1, 'purple moor grass wakes on one schedule');
  // A winter slot left empty draws in shade()'s fallback mud.
  assert(PLANTS.hakone.sea.Winter.fol, 'Japanese Forest Grass has a Winter colour');
  for (const v of [PLANTS.hakone, ...Object.values(PLANTS.hakone.cv)])
    assert(!(v.sea.Summer || {}).seed, 'Japanese Forest Grass flowers in its window, not from the first day of Summer');
  assert(PLANTS.hakone.phen === 'warm' && PLANTS.giantstipa.phen === 'cool' && PLANTS.mexicanfeather.phen === 'cool', 'growth cycles follow the sources');
  // Foliage stops well short of the flowers on these.
  for (const k of ['karl', 'overdam', 'indiangrass'])
    assert(PLANTS[k].look.foliageHeight <= 0.5, k + ': the leaves stay low under tall culms');
});

test('trees declare a real mature height (heightIn)', () => {
  for (const k of keys){
    const P = PLANTS[k];
    if (P.type !== 'tree') continue;
    assert(typeof P.heightIn === 'number', `${k}: trees need heightIn (real inches)`);
    assert(P.heightIn >= 96 && P.heightIn <= 1440, `${k}: heightIn ${P.heightIn} outside 8-120 ft`);
    assert(P.heightIn > P.h, `${k}: heightIn should exceed the px-art h (that is the whole point)`);
    for (const cvk in (P.cv || {})){
      const c = P.cv[cvk];
      if (c.heightIn !== undefined)
        assert(typeof c.heightIn === 'number' && c.heightIn >= 48 && c.heightIn <= P.heightIn,
          `${k}.${cvk}: cultivar heightIn should be a plausible height at or under the species`);
    }
  }
});

test('resized tree cultivars declare exact real dimensions', () => {
  /* This used to cover orchard trees only, and 35 ornamental cultivars drew
     narrower than their species while inheriting its full spread -- so
     'Slender Silhouette', eight feet wide, cast the shade and drew the plan
     circle of a fifty-five-foot sweet gum. Spread is the only source for both. */
  for (const k of keys){
    const P=PLANTS[k]; if (P.type!=='tree') continue;
    for (const [v,C] of Object.entries(P.cv||{})){
      const resized=['h','cw','space','spread','heightIn'].some(f=>Object.hasOwn(C,f));
      if (!resized) continue;
      assert(typeof C.heightIn==='number'&&typeof C.spread==='number',
        `${k}.${v}: a resized tree cultivar needs exact heightIn and spread`);
    }
  }
});

test('European hedging trees and highbush blueberry carry their real ranges', () => {
  /* Europe's native palette had no beech, hornbeam or yew at all -- the three
     plants its gardens are hedged and framed with. */
  for (const k of ['europeanbeech','beechhedge']) assertEqual(PLANTS[k].nativeTo.join(','),'europe',`${k}: Fagus sylvatica is European`);
  for (const k of ['europeanhornbeam','hornbeamhedge']) assertEqual(PLANTS[k].nativeTo.join(','),'europe,asia',`${k}: Carpinus betulus runs to Iran`);
  for (const k of ['englishyewhedge','englishyewcone','irishyew'])
    assert(PLANTS[k].nativeTo.includes('europe'),`${k}: Taxus baccata is a European native`);
  for (const k of ['europeanbeech','beechhedge','europeanhornbeam','hornbeamhedge','englishyewhedge','englishyewcone','highbushblueberry','americanhornbeam'])
    assertEqual(PLANTS[k].provenance,'species',`${k}: straight species (clipping is horticulture, not genetics)`);
  assertEqual(PLANTS.irishyew.provenance,'selection','Irish yew is a named selection');
  assert(PLANTS.americanhornbeam.nativeTo.includes('north-america'),'musclewood is North American');
  assert(PLANTS.highbushblueberry.nativeTo.includes('north-america'),'highbush blueberry is North American');
  // POWO: E Canada to C and E USA; the Mexican beech is now its own species
  assertEqual(PLANTS.americanbeech.nativeTo.join(','),'north-america','American beech is North American only');
  assertEqual(PLANTS.lowbushblueberry.nativeTo.join(','),'north-america','lowbush blueberry is North American');
  for (const k of ['americanbeech','lowbushblueberry']) assertEqual(PLANTS[k].provenance,'species',`${k}: straight species`);
  assertEqual(PLANTS.americanbeech.group,'beech','American beech browses with the beeches');
  assertEqual(PLANTS.lowbushblueberry.group,'blueberry','lowbush browses with the blueberries');
  for (const v of ['northland','tophat','pinklemonade','sunshineblue'])
    assertEqual(PLANTS.highbushblueberry.cv[v].provenance,'hybrid',`${v}: a bred hybrid`);
  assertEqual(PLANTS.highbushblueberry.cv.bluecrop.provenance,'selection','Bluecrop is a straight highbush selection');
  // a clipped beech or hornbeam holds its dead leaves: the winter hedge is brown, not bare
  for (const k of ['beechhedge','hornbeamhedge']){
    assert(PLANTS[k].sea.Winter.fol,`${k}: a clipped hedge keeps its leaves through winter`);
    assert(PLANTS[k].sea.Winter.fol!==PLANTS[k].sea.Summer.fol,`${k}: and they are dead, not green`);
  }
});

test('dwarf conifers are shrubs built on the ground, not short trees', () => {
  /* A 4 ft mound or a 6 in carpet must reserve the ground it covers and cast
     no tree shade, which a tree record would do -- so these are SHRUB records
     on the conifer renderer, with the low habits drawConiferLow builds. */
  const low={birdsnestspruce:'bun',globebluespruce:'bun',mugopine:'bun',goldenmop:'bun',creepingjuniper:'mat'};
  for (const [k,habit] of Object.entries(low)){
    const P=PLANTS[k];
    assertEqual(P.form,'conifer',`${k}: conifer renderer`);
    assertEqual(P.type,'shrub',`${k}: a shrub, so it reserves its spread and casts no shade`);
    assertEqual(P.look.coniferHabit,habit,`${k}: low habit`);
    for (const s of SEASON_KEYS) assert(P.sea[s].fol,`${k}: evergreen in ${s}`);
  }
  assert(PLANTS.birdsnestspruce.look.nest,'bird\'s nest spruce has its nest');
  assertEqual(PLANTS.mugopine.nativeTo.join(','),'europe','mugo pine is European');
  assertEqual(PLANTS.creepingjuniper.nativeTo.join(','),'north-america','creeping juniper is North American');
  assertEqual(PLANTS.creepingjuniper.provenance,'species','straight species');
  assertEqual(PLANTS.birdsnestspruce.provenance,'selection','Nidiformis is a named selection');
  assert(PLANTS.creepingjuniper.cv.wiltonii.heightIn<=6,'Blue Rug is a few inches tall');
});

test('staghorn sumac and Tiger Eyes join the sumacs', () => {
  assertEqual(PLANTS.staghornsumac.group,'sumac','staghorn browses with fragrant sumac');
  assertEqual(PLANTS.sumac.group,'sumac','fragrant sumac joins the family');
  assertEqual(PLANTS.staghornsumac.nativeTo.join(','),'north-america','staghorn is North American');
  assertEqual(PLANTS.staghornsumac.look.fruitStyle,'cone','upright fruit cones at the tips');
  assertEqual(PLANTS.staghornsumac.cv.bailtiger.heightIn,72,'Tiger Eyes is a six-foot cultivar');
  assert(PLANTS.europeanhazel.cv.contorta.look.contorted>0,'Contorta twists');
});

test('a hybrid cultivar says so, and a male pollinizer bears no fruit', () => {
  for (const [k,v] of [['swampwhiteoak','long'],['whiteoak','crimschmidt'],['catawbarhododendron','roseumelegans'],
    ['clematisviticella','etoileviolette'],['freemanmaple','jeffersred'],['freemanmaple','armstrong']]){
    assertEqual(PLANTS[k].cv[v].provenance,'hybrid',`${k}.${v}: a garden hybrid`);
  }
  for (const [k,v] of [['swampwhiteoak','long'],['whiteoak','crimschmidt'],['catawbarhododendron','roseumelegans'],['clematisviticella','etoileviolette']])
    assertEqual(PLANTS[k].cv[v].nativeTo.length,0,`${k}.${v}: a garden-made hybrid has no wild range`);
  for (const k of ['jelenawitchhazel','dianewitchhazel']){
    assertEqual(PLANTS[k].provenance,'hybrid',`${k}: Hamamelis x intermedia is a hybrid`);
    assertEqual(PLANTS[k].nativeTo.length,0,`${k}: a garden hybrid has no wild range`);
    assertEqual(PLANTS[k].group,'witchhazel',`${k}: browses with the other witch hazels`);
  }
  assertEqual(PLANTS.redbud.cv.forestpansy.provenance,'selection','a redbud cultivar is a selection of a native');
  assert(PLANTS.redbud.cv.forestpansy.nativeTo.includes('north-america'),'and keeps the species range');
  for (const v of ['jimdandy','southerngentleman'])
    assertEqual(PLANTS.winterberry.cv[v].look.berryN,0,`${v}: a male winterberry bears no berries`);
  assertEqual((PLANTS.winterberry.cv.winterred.look||{}).berryN,undefined,'a female keeps the species fruit set');
});

test('home-orchard expansion covers common temperate and zone-9 fruit and nut groups', () => {
  const fruit=['apple','europeanpear','asianpear','sweetcherry','sourcherry','americanplum','europeanplum','japaneseplum',
    'hybridplum','peach','apricot','americanpersimmon','asianpersimmon','pawpaw','quince','fig',
    'redmulberry','jujube','pomegranate','olive','loquat','sweetorange','mandarin','lemon','persianlime',
    'keylime','grapefruit','avocado'];
  const nuts=['almond','pecan','blackwalnut','englishwalnut','butternut','americanchestnut',
    'chinesechestnut','americanhazel','europeanhazel','shagbarkhickory','pistachio','macadamia'];
  for (const k of fruit){
    assert(PLANTS[k],`${k}: missing common fruit tree`);
    assert((PLANTS[k].roles||[]).includes('orchard')&&(PLANTS[k].roles||[]).includes('fruit'),
      `${k}: missing orchard/fruit discovery roles`);
  }
  for (const k of nuts){
    assert(PLANTS[k],`${k}: missing common nut tree`);
    assert((PLANTS[k].roles||[]).includes('orchard')&&(PLANTS[k].roles||[]).includes('nut'),
      `${k}: missing orchard/nut discovery roles`);
  }
  assertEqual(PLANTS.apple.provenance,'hybrid','domesticated apple does not claim a wild species range');
  assertEqual(PLANTS.hybridplum.provenance,'hybrid','cold-climate hybrid plum records its lineage');
  assert(PLANTS.pawpaw.nativeTo.includes('north-america'),'pawpaw records its North American range');
  assert(PLANTS.europeanpear.nativeTo.includes('europe'),'European pear records its European range');
  assert(PLANTS.asianpear.nativeTo.includes('asia'),'Asian pear records its Asian range');
  assertEqual(PLANTS.sweetorange.provenance,'hybrid','sweet orange records its cultivated hybrid origin');
  assert(PLANTS.avocado.nativeTo.includes('central-america'),'avocado records its Mesoamerican range');
  assert(PLANTS.macadamia.nativeTo.includes('australasia'),'macadamia records its Australian range');
  assertEqual(PLANTS.redmulberry.cv.illinoiseverbearing.provenance,'hybrid',
    'Illinois Everbearing does not inherit red mulberry species provenance');
  assertEqual(PLANTS.redmulberry.cv.illinoiseverbearing.nativeTo.length,0,
    'the interspecific mulberry hybrid claims no wild range');
});

test('tree-fruit rendering metadata stays bounded and seasonal', () => {
  const shapes=new Set(['round','pear','fig','oval','pod','nut','husk','bur','pomegranate',
    'flatpod','keys','wafer','acorn','gumball','spiny','cone','catkin','hops','bract','capsules','cotton','mulberry','bud','warty']);
  const orchardTrees=keys.filter(k=>PLANTS[k].type==='tree'&&(PLANTS[k].roles||[]).includes('orchard'));
  assert(orchardTrees.length>=25,'expected a substantial home-orchard tree palette');
  for (const k of orchardTrees){
    const P=PLANTS[k];
    assert(shapes.has(P.look.fruitShape),`${k}: invalid or missing tree fruit shape`);
    assert(Number.isInteger(P.look.seedN)&&P.look.seedN>=0&&P.look.seedN<=16,
      `${k}: seedN must remain a bounded total fruit budget`);
    if (P.look.fruitCluster!==undefined)
      assert(P.look.fruitCluster>=1&&P.look.fruitCluster<=4,`${k}: fruitCluster outside 1-4`);
  }
  assertEqual(PLANTS.pistachio.cv.peters.look.seedN,0,'male pistachio deliberately suppresses nuts');
  assertEqual(PLANTS.olive.cv.littleollie.look.seedN,0,'fruitless olive deliberately suppresses fruit');
  for (const k of ['apple','europeanpear','asianpear','sweetcherry','sourcherry','europeanplum',
    'japaneseplum','hybridplum','peach','pawpaw','quince','fig','redmulberry','jujube','pomegranate'])
    assertEqual(PLANTS[k].sea.Winter.seed,undefined,`${k}: harvested fruit must not turn into winter bark dots`);
});

test('shrubs declare explicit real dimensions and exact resized cultivars do too', () => {
  for (const k of keys){
    const P=PLANTS[k];
    if (P.type!=='shrub') continue;
    // Dwarf woody groundcovers (including bunchberry) can be under one foot.
    assert(typeof P.heightIn==='number'&&P.heightIn>=6&&P.heightIn<=360,
      `${k}: shrub heightIn ${P.heightIn} outside 6 in-30 ft`);
    assert(typeof P.spread==='number'&&P.spread>=12&&P.spread<=360,
      `${k}: shrub spread ${P.spread} outside 1-30 ft`);
    for (const [v,C] of Object.entries(P.cv||{})){
      const resized=['h','cw','space','spread'].some(f=>Object.hasOwn(C,f));
      if (!resized) continue;
      assert(typeof C.heightIn==='number'&&typeof C.spread==='number',
        `${k}.${v}: a resized shrub cultivar needs exact heightIn and spread`);
    }
  }
});

test('bulb-only fields are valid when present', () => {
  for (const k of keys){
    const P = PLANTS[k];
    if (P.bulbSeason !== undefined)
      assert(['summer', 'fall'].includes(P.bulbSeason), `${k}: bulbSeason "${P.bulbSeason}"`);
    if (P.bloomDay !== undefined)
      assert(typeof P.bloomDay === 'number' && P.bloomDay >= 0, `${k}: bloomDay ${P.bloomDay}`);
    // a bulbSeason only makes sense on an actual bulb
    if (P.bulbSeason !== undefined) assert(P.type === 'bulb', `${k}: bulbSeason on a non-bulb`);
  }
});

test('the bulb audit keeps a complete morphology and catalog contract', () => {
  const additions={
    alliumsphaerocephalon:['Allium sphaerocephalon','globe',[6,7]],
    crocuschrysanthus:['Crocus chrysanthus','bulbcup',[2,3]],
    liliummartagon:['Lilium martagon','martagon',[6,7]],
    liliumsuperbum:['Lilium superbum','martagon',[7,8]],
    englishbluebell:['Hyacinthoides non-scripta','spike',[4,5]],
    cyclamenhederifolium:['Cyclamen hederifolium','cone',[9,10]],
  };
  for(const [k,[latin,form,months]] of Object.entries(additions)){
    const P=PLANTS[k];
    assert(P,`${k}: audited bulb addition is missing`);
    assertEqual(P.latin,latin,`${k}: botanical name`);
    assertEqual(P.form,form,`${k}: renderer form`);
    assertEqual(P.type,'bulb',`${k}: stays in the bulb layer`);
    assertEqual(JSON.stringify(P.bloomMonths),JSON.stringify(months),`${k}: bloom calendar`);
  }
  assertEqual(PLANT_KEYS.filter(k=>PLANTS[k].type==='bulb').length,72,'audited base bulb count');
  assertEqual(PLANT_KEYS.filter(k=>PLANTS[k].type==='bulb')
    .reduce((n,k)=>n+1+Object.keys(PLANTS[k].cv||{}).length,0),138,'audited exact bulb count');

  assertEqual(PLANTS.alliumChristophii.latin,'Allium cristophii','Star of Persia uses the accepted spelling');
  assertEqual(PLANTS.alliumcarinatum.latin,'Allium cirrhosum','Pretty garlic uses the accepted taxon');
  assertEqual(PLANTS.puschkinia.latin,'Puschkinia scilloides','striped squill uses the accepted species');
  assertEqual(PLANTS.lycoris.provenance,'species','surprise lily no longer masquerades as a hybrid');
  assert(PLANTS.scillaperuviana.nativeTo.includes('africa'),'Portuguese squill records its North African range');
  assertEqual(PLANTS.scillaperuviana.bulbSeason,'summer','Portuguese squill survives into its early-summer bloom');
  assert(PLANTS.colchicum.springFoliage,'colchicum exposes its separate spring leaf season');
  assert(PLANTS.cyclamenhederifolium.springFoliage,'ivy-leaved cyclamen exposes its winter-spring leaf season');
  assert(PLANTS.cyclamenhederifolium.winterFoliage,'ivy-leaved cyclamen keeps its winter leaf carpet');
  assert(!PLANTS.colchicum.winterFoliage,'colchicum remains underground in winter');

  const styles={
    crocus:['bulbcup','bulbStyle','crocus'], daffodil:['bulbcup','bulbStyle','daffodil'],
    tulip:['bulbcup','bulbStyle','tulip'], snowdrop:['bulbcup','bulbStyle','snowdrop'],
    winteraconite:['bulbcup','bulbStyle','aconite'], leucojum:['bulbcup','bulbStyle','snowflake'],
    muscari:['spike','spikeStyle','bulbRaceme'], camassia:['spike','spikeStyle','bulbRaceme'],
    yellowtroutlily:['martagon','lilyStyle','trout'], fritillaria:['martagon','lilyStyle','fritillary'],
    lycoris:['martagon','lilyStyle','lycoris'], alliumAtropurpureum:['globe','globeStyle','allium'],
  };
  for(const [k,[form,field,value]] of Object.entries(styles)){
    assertEqual(PLANTS[k].form,form,`${k}: base form`);
    assertEqual(PLANTS[k].look[field],value,`${k}: audited morphology style`);
  }
  assertEqual(PLANTS.gardentulip.cv.angelique.look.flowerStyle,'double','Angelique is visibly double');
  assertEqual(PLANTS.dahlia.cv.bishopOfLlandaff.look.flowerStyle,'peonySemiDouble','Bishop retains a visible disc');
  assertEqual(PLANTS.dahlia.cv.cornelBronze.look.flowerStyle,'ball','Cornel Brons retains its ball class');
  assertEqual(PLANTS.daffodil.cv.icefollies.look.corona,'largeCup','Ice Follies keeps its broad large cup');
  assertEqual(PLANTS.muscari.cv.blueSpike.look.doubleFlorets,true,'Blue Spike carries doubled florets');
  assertEqual(PLANTS.alliumsphaerocephalon.look.headAccent,'lower','Drumstick Allium keeps its green lower florets');
  assertEqual(PLANTS.cyclamenhederifolium.look.bloomStemsOnly,true,'Cyclamen scapes are confined to bloom');
  const rgb=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
  for(const k of PLANT_KEYS.filter(k=>PLANTS[k].group==='alliumbulb')){
    for(const season of ['Fall','Winter']){
      const seed=PLANTS[k].sea[season]&&PLANTS[k].sea[season].seed;
      if(!seed) continue;
      const [r,g,b]=rgb(seed);
      assert(r>=g&&g>=b&&(r-g)<=g-b+4,
        `${k} ${season} seedhead must dry to straw/tan instead of retaining bloom color (${seed})`);
    }
  }
  assertEqual(PLANTS.camassiaquamash.cv.blueMelody.look.leafStripe,'#e6dfc9','Blue Melody carries real leaf variegation');
  for(const v of ['dutchmaster','icefollies','tetatete','thalia','mountHood','jetfire','salome','tahiti']){
    assertEqual(PLANTS.daffodil.cv[v].provenance,'hybrid',`${v}: garden daffodil provenance`);
    assertEqual(PLANTS.daffodil.cv[v].nativeTo.length,0,`${v}: garden daffodil claims no wild range`);
  }
  assertEqual(PLANTS.daffodil.cv.actaea.provenance,'selection','Actaea remains a selection');
  assert(PLANTS.daffodil.cv.actaea.nativeTo.includes('europe'),'Actaea retains its European species range');
});

test('the bulb balance additions carry their real identities', () => {
  const hy=PLANTS.hyacinth;
  assertEqual(hy.latin,'Hyacinthus orientalis','hyacinth: botanical name');
  assertEqual(hy.provenance,'species','hyacinth: the base record is the wild species');
  assertEqual(hy.nativeTo.join(','),'asia','hyacinth: native to south-west Asia');
  assertEqual(JSON.stringify(hy.bloomMonths),'[4]','hyacinth: April bloom');
  assertEqual(hy.look.spikeStyle,'bulbRaceme','hyacinth: drawn through the bulb raceme grammar');
  for(const v of ['delftBlue','pinkPearl','carnegie']){
    assertEqual(hy.cv[v].provenance,'selection',`${v}: a selection of the species`);
    assert(hy.cv[v].sea.Spring.bloom,`${v}: has a spring bloom`);
  }
  const me=PLANTS.alliumMountEverest;
  assertEqual(me.group,'alliumbulb','Mount Everest joins the ornamental allium family');
  assertEqual(me.provenance,'hybrid','Mount Everest is a stipitatum hybrid');
  assertEqual(me.nativeTo.length,0,'a hybrid claims no wild range');
  assert(me.synonyms.includes("Allium stipitatum 'Mount Everest'"),'the stipitatum name is searchable');
  assertEqual(me.bulbSeason,'summer','Mount Everest flowers on the summer bulb envelope');
  const sa=PLANTS.snowdrop.cv.sArnott;
  assertEqual(sa.latin,"Galanthus 'S. Arnott'",'S. Arnott: cultivar name');
  assertEqual(sa.provenance,'hybrid','S. Arnott: nivalis x plicatus hybrid');
  assertEqual(sa.nativeTo.length,0,'S. Arnott: no wild range');
});

test('real-world bloom month metadata is valid when present', () => {
  assert(typeof BLOOM_MONTHS === 'object' && BLOOM_MONTHS, 'BLOOM_MONTHS missing');
  for (const k of Object.keys(BLOOM_MONTHS)){
    assert(PLANTS[k], `${k}: bloom month override points at no plant`);
  }
  for (const k of keys){
    const P = PLANTS[k];
    if (!P.bloomMonths) continue;
    assert(Array.isArray(P.bloomMonths) && P.bloomMonths.length, `${k}: bloomMonths not an array`);
    for (const m of P.bloomMonths)
      assert(Number.isInteger(m) && m >= 1 && m <= 12, `${k}: bad bloom month ${m}`);
  }
});

test('anything that blooms has an authored flower colour somewhere', () => {
  // Deliberately NOT "declare bloom in every season your months touch". The
  // 4-season render model and the 12-month calendar do not line up, and they
  // should not be forced to: New England aster's flower is authored as a Fall
  // event because that is when it reads in the garden, while its real bloom
  // starts in August. Requiring a Summer bloom colour to match the calendar
  // would make it flower in the game's summer — a render bug traded for a
  // calendar tidiness nobody asked for. 39 species are in that position and
  // all of them are right.
  //
  // What IS worth pinning: planColor's last resort is a grey '#8a8a70', and a
  // plant reaching it has simply never been given a flower colour at all. The
  // calendar and the plan sheet would both draw it as mud.
  for (const k of keys){
    const P = PLANTS[k];
    if (!Array.isArray(P.bloomMonths) || !P.bloomMonths.length) continue;
    const s = P.sea.Summer || {}, f = P.sea.Fall || {}, sp = P.sea.Spring || {};
    const resolved = s.bloom || sp.bloom || f.bloom || f.seed || s.fol || sp.fol;
    assert(resolved, `${k}: has bloom months but no colour for planColor to find`);
  }
});

test('cultivars (cv) are well-formed', () => {
  for (const k of keys){
    const cv = PLANTS[k].cv;
    if (!cv) continue;
    assert(typeof cv === 'object', `${k}: cv not an object`);
    for (const v of Object.keys(cv)){
      const C = cv[v];
      assert(C && typeof C === 'object', `${k}.${v}: cultivar not an object`);
      assert(typeof C.name === 'string' && C.name.length, `${k}.${v}: cultivar needs a name`);
      if (C.sea){
        for (const s of Object.keys(C.sea)){
          assert(SEASON_KEYS.includes(s), `${k}.${v}: cultivar season "${s}"`);
          for (const ck of Object.keys(C.sea[s])){
            assert(COLOR_KEYS.includes(ck), `${k}.${v}: cultivar sea.${s} key "${ck}"`);
            assert(typeof C.sea[s][ck] === 'string' && C.sea[s][ck][0] === '#', `${k}.${v}: cultivar sea.${s}.${ck} not hex`);
          }
        }
      }
    }
  }
});

test('grass cultivars use comparable mature height and spread data', () => {
  for (const k of keys){
    const P = PLANTS[k];
    if (P.type !== 'grass') continue;
    // Giant miscanthus (0.9.130) stands 10-12 ft and is drawn at its height; the
    // next tallest grass is Miscanthus 'Strictus' at 102. Nothing else may pass 108.
    const top = k === 'giantmiscanthus' ? 132 : 108;
    assert(P.h >= 9 && P.h <= top, `${k}: grass height ${P.h} outside audited range`);
    assert(P.spread >= 9 && P.spread <= 72, `${k}: grass spread ${P.spread} outside audited range`);
    for (const v of Object.keys(P.cv || {})){
      const C = P.cv[v];
      assert(C.cw === undefined, `${k}.${v}: grass width must use spread, not woody-only cw`);
      const D = Object.assign({}, P, C);
      assert(D.h >= 9 && D.h <= 108, `${k}.${v}: grass height ${D.h} outside audited range`);
      assert(D.spread >= 9 && D.spread <= 72, `${k}.${v}: grass spread ${D.spread} outside audited range`);
    }
  }
});

test('native sedge collection is complete, distinct, and within herbaceous size bounds', () => {
  const phaseOne = {
    oaksedge:'Carex albicans', meadssedge:'Carex meadii', texassedge:'Carex texensis',
    cherokeesedge:'Carex cherokeensis', cedarsedge:'Carex planostachys',
    tussocksedge:'Carex stricta', lakesedge:'Carex lacustris',
    awlfruitedsedge:'Carex stipata', bristlysedge:'Carex comosa',
    bluewoodsedge:'Carex flaccosperma', whitebearsedge:'Carex albursina',
    longbeakedsedge:'Carex sprengelii', sunsedge:'Carex inops subsp. heliophila',
    clusteredfieldsedge:'Carex praegracilis',
  };
  const latin=new Set();
  for (const k in phaseOne){
    const P=PLANTS[k];
    assert(P, `${k}: phase-one sedge missing`);
    assertEqual(P.latin, phaseOne[k], `${k}: botanical name`);
    assertEqual(P.type, 'sedge', `${k}: must remain a sedge`);
    assert(P.nativeTo.includes('north-america'), `${k}: should be a North American native`);
    assert(P.h >= 10 && P.h <= 52, `${k}: height ${P.h} outside sedge range`);
    assert(P.space >= 10 && P.space <= 36, `${k}: spacing ${P.space} outside sedge range`);
    assert(P.spread >= 12 && P.spread <= 48, `${k}: spread ${P.spread} outside sedge range`);
    assert(!latin.has(P.latin), `${k}: duplicate botanical name ${P.latin}`);
    latin.add(P.latin);
  }
  assertEqual(PLANTS.palmsedge.latin, 'Carex muskingumensis',
    'Palm Sedge remains the catalog entry for Muskingum Sedge');
  assertEqual(PLANTS.oaksedge.name, 'Oak Sedge', 'Carex albicans uses the Oak Sedge label');
  assertEqual(PLANTS.whitebearsedge.name, 'White Bear Sedge', 'Carex albursina uses the White Bear Sedge label');
  assertEqual(PLANTS.sunsedge.name, 'Sun Sedge', 'the prairie Carex inops taxon is Sun Sedge');
  assert(keys.filter(k=>PLANTS[k].type==='sedge').length >= 26, 'expected the expanded sedge collection');
});

test('sedges carry visual archetypes and preserve signature seedheads', () => {
  const sedges=keys.filter(k=>PLANTS[k].type==='sedge');
  for (const k of sedges){
    const L=PLANTS[k].look||{};
    assert(L.mound || L.sedgeHabit==='palm', `${k}: sedge needs a deliberate preview habit`);
  }
  assertEqual(PLANTS.palmsedge.look.sedgeHabit, 'palm', 'Palm Sedge needs ranked leaves');
  assertEqual(PLANTS.grayssedge.look.seedStyle, 'mace', "Gray's Sedge needs its mace fruit");
  for (const k of ['foxsedge','awlfruitedsedge','bristlysedge'])
    assertEqual(PLANTS[k].look.seedStyle, 'brush', `${k}: needs a brush-like seedhead`);
  assertEqual(PLANTS.longbeakedsedge.look.seedStyle, 'pendant', 'Long-beaked Sedge needs pendent seedheads');
  assert(PLANTS.plantainsedge.look.leafW > 2 && PLANTS.whitebearsedge.look.leafW > 2,
    'broad woodland sedges need broader foliage than the fine carpets');
  assert(PLANTS.ivorysedge.look.leafW < 1 && PLANTS.pennsedge.look.leaves >= 20,
    'fine lawn sedges need their dense, narrow leaf texture');
  assert(PLANTS.lakesedge.look.dome > 0.85 && PLANTS.tussocksedge.look.dome > 0.85,
    'wet upright sedges need a hummock profile');
});

/* Read, not inferred; the sources are in docs/plant-data/sedge-audit.md. Prairie
   Sedge is the trap: Go Botany and Maine have it in high-pH fens, Minnesota in wet
   limy meadows and fens, and none of them on a prairie. */
test('a sedge is filed as a prairie or coastal plant only where a source says so', () => {
  const authored=role=>Object.keys(PLANTS).filter(k=>PLANTS[k].type==='sedge'&&(PLANTS[k].roles||[]).includes(role)).sort().join();
  assertEqual(authored('prairie'),'bicknellsedge,bluesedge,broomsedgecarex,clusteredfieldsedge,foxsedge,haydensedge,meadssedge,mountainsedge,sedge,sunsedge,tussocksedge,whitetopsedge','reviewed prairie and meadow sedges');
  assertEqual(authored('coastal'),'bluesedge,californiameadowsedge,clusteredfieldsedge,orangesedge,sawgrass,seabeachsedge,sloughsedge,whitetopsedge','reviewed coastal sedges');
  assert(!/prairie swale/i.test(PLANTS.prairiesedge.blurb),'Prairie Sedge is a fen plant, whatever its name says');
  assertEqual(PLANTS.sloughsedge.sun,'part','two nurseries give Slough Sedge sun to shade, so a canopy does not stunt it');
  assert(!/woodland sedge/i.test(PLANTS.mountainsedge.blurb),'Mountain Sedge grows in dry meadows as well as open woods');
});

test('a sedge says whether it clumps or spreads only where a source does', () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/sedge-sources.json')).spreadHabit;
  const want={};
  doc.fromTrial.clump.forEach(k=>want[k]='clump'); doc.fromTrial.colony.forEach(k=>want[k]='colony');
  for (const [k,row] of Object.entries(doc.fromOthers)){
    assert(!want[k],k+': the trial settles it, so no second source is listed');
    want[k]=row.value; assert(/^https?:/.test(row.source),k+': cites a source');
  }
  for (const k of PLANT_KEYS){
    assertEqual(PLANTS[k].spreadHabit,want[k],k+': habit as its source has it');
    if (PLANTS[k].spreadHabit) assertEqual(PLANTS[k].type,'sedge',k+': only the sedges are reviewed for this');
  }
  assertEqual(PLANTS.pennsedge.spreadHabit,'colony','Mt. Cuba: Pennsylvania spreads');
  assertEqual(PLANTS.woodlandsedge.spreadHabit,'clump','and Eastern Woodland clumps, whatever New Moon says');
  assertEqual(PLANTS.rosysedge.spreadHabit,'clump','and Rosy clumps');
});

test('only the sedges a source puts in water may stand in it', () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/sedge-sources.json')).wades;
  const wading=PLANT_KEYS.filter(k=>PLANTS[k].wades).sort().join();
  assertEqual(wading,Object.keys(doc.plants).sort().join(),'the wading sedges are the ones with a source');
  for (const k of PLANT_KEYS.filter(k=>PLANTS[k].wades)){
    assertEqual(PLANTS[k].type,'sedge',k+': a water plant already has its own rule');
    assertEqual(PLANTS[k].moist,'moist',k+': and it wants wet ground anyway');
  }
  assert(!PLANTS.prairiesedge.wades&&!PLANTS.haydensedge.wades,'a wet meadow is not a pond');
});

test('sedge batch preserves reviewed data and says which values are estimates', () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/sedge-sources.json')), rows=doc.plants;
  assertEqual(rows.length,36,'the sedge passes added 36 base records, sawgrass the last');
  for(const row of rows){
    const P=PLANTS[row.suggestedKey], R=row.proposed;
    assert(P,row.suggestedKey+': missing species');
    for(const f of ['name','latin','type','form','heightIn','spread','space','sun','moist','phen','provenance'])
      assertEqual(P[f],R[f],row.suggestedKey+': reviewed '+f);
    assertEqual(P.zones.join(','),R.zones.join(','),row.suggestedKey+': reviewed zones');
    assertEqual(P.nativeTo.join(','),R.nativeTo.join(','),row.suggestedKey+': reviewed range');
    assertEqual((P.roles||[]).filter(r=>r!=='evergreen').join(','),R.roles.join(','),row.suggestedKey+': reviewed roles');
    assert(row.sources.length>0,row.suggestedKey+': cites a source');
    row.sources.forEach(u=>assert(/^https?:\/\//.test(u),row.suggestedKey+': source is a URL'));
    assert(row.estimates&&Object.keys(row.estimates).length,row.suggestedKey+': states its planning values');
    assert(P.zones[0]>=1&&P.zones[1]<=11,row.suggestedKey+': stays inside the catalog zone range');
  }
  assertEqual(doc.cultivars.length,6,'the sedge pass added 6 cultivars');
  for(const c of doc.cultivars){
    const [k,v]=c.ref.split('|');
    assert(PLANTS[k].cv&&PLANTS[k].cv[v],c.ref+': cultivar exists');
    assertEqual(PLANTS[k].cv[v].latin,c.latin,c.ref+': reviewed name');
    assert(c.sources.length>0,c.ref+': cites a source');
  }
});

test('the new sedges keep their identity, and warn where a source does', () => {
  const sedges=PLANT_KEYS.filter(k=>PLANTS[k].type==='sedge');
  // the gaps the audit found
  const at=z=>sedges.filter(k=>PLANTS[k].zones[0]<=z&&PLANTS[k].zones[1]>=z).length;
  assert(at(10)>=4,'zone 10 has sedges, where it had none');
  // 0.9.131: sawgrass, the one South Florida sedge a source rates for zone 11 and native nurseries grow
  assertEqual(sedges.filter(k=>PLANTS[k].zones[1]>=11).join(),'sawgrass','and zone 11 has one sedge, from the one source that says so');
  assert(/cut skin/.test(PLANTS.sawgrass.blurb)&&/nobody walks/.test(PLANTS.sawgrass.blurb),'sawgrass warns about its leaves');
  assert(PLANTS.sawgrass.wades&&PLANTS.sawgrass.spreadHabit==='colony','it stands in water and spreads, as its sources say');
  assert(sedges.filter(k=>PLANTS[k].nativeTo.includes('europe')&&PLANTS[k].provenance==='species').length>=6,'a European garden has real native sedges');
  // cultivars are not their species
  assert(!PLANTS.plantainsedge.cv,"'Seersucker' is a common name for plantain sedge, not a cultivar");
  assert(PLANTS.plantainsedge.synonyms.includes('Seersucker Sedge'),'and it finds the plant');
  for(const k of ['everestsedge','everillosedge','icedancesedge','evergoldsedge']){
    assertEqual(PLANTS[k].group,'japanesesedge',k+': sits with the Japanese sedges');
    assertEqual(PLANTS[k].provenance||'selection','selection',k+': a selection');
    assert(!PLANTS[k].nativeTo.includes('north-america')&&!PLANTS[k].nativeTo.includes('europe'),k+': garden use is not wild origin');
  }
  assert(PLANTS.icedancesedge.latin.startsWith('Carex morrowii'),"'Ice Dance' is a different species, and says so");
  assertEqual(PLANTS.pennsedge.cv.strawhat.provenance,'selection',"'Straw Hat' is a selection of the species");
  for(const [k,v] of [['pennsedge','strawhat'],['palmsedge','littlemidge'],['mountainsedge','raureif'],['spreadingsedge','hobb'],['hairsedge','frostedcurls'],['broadleafsedge','variegata']])
    assert(PLANTS[k].cv[v].note,k+'|'+v+': says what makes it different');
  // what a gardener has to be told
  assert(/aggressive/i.test(PLANTS.emorysedge.blurb),"Emory's Sedge warns that it runs");
  assert(/not to plant/i.test(PLANTS.weepingsedge.blurb),'Pendulous Sedge repeats the regional advice');
  assert(/divulsa/.test(PLANTS.berkeleysedge.blurb),'Berkeley Sedge warns about what is sold under its name');
  assert(/weedy/.test(PLANTS.woodlandsedge.blurb),'Eastern Woodland Sedge says it can be weedy');
  assert(!/heightIn/.test(JSON.stringify(PLANTS.hairsedge.cv.frostedcurls)),"'Frosted Curls' changes colour, not size");
  assertEqual(PLANTS.whitetopsedge.bloomMonths.join(','),'5,6,7,8','White-topped Sedge is the one new sedge with a flower calendar');
  assertEqual(PLANTS.whitetopsedge.look.seedStyle,'star','and its display is its bracts');
  assert(PLANTS.whitetopsedge.externalLinks.wikipedia.endsWith('Rhynchospora_colorata'),'every new record has its own article');
  assert(PLANTS.everillosedge.externalLinks.wikipedia.endsWith('Carex_oshimensis'),'and a selection links to its species');
});

test('sedges that draw alike carry the colours their sources describe', () => {
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const lum=hex=>{const [r,g,b]=rgb(hex);return 0.3*r+0.59*g+0.11*b;};
  const sum=k=>PLANTS[k].sea.Summer.fol;
  const [mr,,mb]=rgb(sum('meadssedge'));
  assert(mb>mr,"Mead's Sedge is blue-grey, not yellow-green");
  assert(lum(sum('whitebearsedge'))>lum(sum('plantainsedge'))+15,'White Bear is pale, Plantain-leaf bright');
  assert(lum(sum('rosysedge'))<lum(sum('pennsedge'))-15,'Rosy is deep green');
  const [fr,fg]=rgb(PLANTS.mountainsedge.sea.Fall.fol);
  assert(fr>fg+30,'Mountain Sedge turns orange-bronze');
  assert(lum(PLANTS.sunsedge.sea.Spring.seed)<lum(PLANTS.sunsedge.sea.Spring.fol)-40,'Sun Sedge has dark spring spikes');
});

test('sedge records agree with the Mt. Cuba trial where a second source backs it', () => {
  // green minus red: above zero still reads green, below it reads straw
  const green=hex=>parseInt(hex.slice(3,5),16)-parseInt(hex.slice(1,3),16);
  const semi=['oaksedge','whitebearsedge','bromoides','cherokeesedge','bristlysedge','ivorysedge','grayssedge',
    'graysedge','pennsedge','plantainsedge','rosysedge','longbeakedsedge','foxsedge'];
  for (const k of semi){
    const s=PLANTS[k].sea;
    assert(green(s.Winter.fol)>0,`${k}: semi-evergreen, so winter keeps some green`);
    assert(green(s.Summer.fol)>green(s.Fall.fol),`${k}: fall is past summer`);
    assert(green(s.Fall.fol)>=green(s.Winter.fol),`${k}: winter is no greener than fall`);
  }
  // deciduous, or the sources disagree: left as straw
  for (const k of ['tussocksedge','sedge','palmsedge','awlfruitedsedge'])
    assert(green(PLANTS[k].sea.Winter.fol)<0,`${k}: stays straw in winter`);
  for (const k of ['grayssedge','foxsedge','broomsedgecarex'])
    assertEqual(PLANTS[k].sun,'part',`${k}: takes part shade, so a canopy must not stunt it`);
  // blade width in the order the plants really come: 19mm, up to 14mm, up to 9mm, 6mm, 3mm
  const w=k=>PLANTS[k].look.leafW;
  assert(w('plantainsedge')>w('bluewoodsedge')&&w('bluewoodsedge')>w('graysedge')
    &&w('graysedge')>w('cherokeesedge')&&w('cherokeesedge')>w('pennsedge'),'leafW follows real blade width');
  assert(!/fine-textured/i.test(PLANTS.bluewoodsedge.blurb),'Blue Wood Sedge has strappy leaves');
  assert(!/broad-leaved/i.test(PLANTS.cherokeesedge.blurb),'Cherokee Sedge has medium leaves');
});

test('signature grass cultivars keep their real-world size hierarchy', () => {
  const effective = (k, v) => Object.assign({}, PLANTS[k], PLANTS[k].cv[v]);
  const rgb = c => ({r:parseInt(c.slice(1,3),16),g:parseInt(c.slice(3,5),16),b:parseInt(c.slice(5,7),16)});
  const northwind = effective('switchgrass', 'northwind');
  const heavyMetal = effective('switchgrass', 'heavymetal');
  const shenandoah = effective('switchgrass', 'shenandoah');
  assert(northwind.h > heavyMetal.h && heavyMetal.h > shenandoah.h,
    'Northwind should be taller than Heavy Metal, which should be taller than Shenandoah');
  assert(shenandoah.spread > northwind.spread && northwind.spread > heavyMetal.spread,
    'Shenandoah should be broader than Northwind, which should be broader than Heavy Metal');
  // The blue ones are blue (MBG: Heavy Metal "metallic-blue", Prairie Sky "powdery blue"; NVK: Prairie Sky
  // "a more intense blue than Heavy Metal", Dallas Blues "steel-blue to green"), within the range the
  // catalog's other blue grasses already sit in: blue fescue, blue oat grass, 'The Blues' (0.9.181).
  const blueOf=v=>{ const c=rgb(PLANTS.switchgrass.cv[v].sea.Summer.fol); return c.b-c.g; };
  assert(blueOf('heavymetal')>=5 && blueOf('heavymetal')<=28, `Heavy Metal reads metallic blue (${blueOf('heavymetal')})`);
  assert(blueOf('prairiesky')>blueOf('heavymetal'), 'Prairie Sky is bluer than Heavy Metal');
  assert(blueOf('prairiesky')<=28, 'and no bluer than blue fescue, or it reads cyan');
  assert(blueOf('dallasblues')>=-6 && blueOf('dallasblues')<blueOf('heavymetal'), 'Dallas Blues is a grey blue-green, between');
  const hmFall=rgb(PLANTS.switchgrass.cv.heavymetal.sea.Fall.seed);
  const hmFallFol=rgb(PLANTS.switchgrass.cv.heavymetal.sea.Fall.fol);
  assert(hmFall.r+hmFall.g+hmFall.b < hmFallFol.r+hmFallFol.g+hmFallFol.b,
    'Heavy Metal pink-tan seed reads darker than its golden fall leaves');
  assert(effective('switchgrass','cloudnine').h > northwind.h,
    'Cloud Nine should be the tallest curated switchgrass');
  for (const v of ['northwind','cloudnine','purpletears','thundercloud']){
    const c=rgb(PLANTS.switchgrass.cv[v].sea.Summer.fol);
    assert(c.g > c.b && c.g > c.r && c.b-c.r <= 24,
      `${v} foliage should read green first with no more than a slight blue cast (${PLANTS.switchgrass.cv[v].sea.Summer.fol})`);
  }
  const shenandoahBloom=rgb(PLANTS.switchgrass.cv.shenandoah.sea.Summer.bloom);
  assert(shenandoahBloom.r > shenandoahBloom.g*1.7 && shenandoahBloom.r > shenandoahBloom.b*1.35,
    'Shenandoah panicles should read as wine red rather than pink');
  const shenandoahFall=rgb(PLANTS.switchgrass.cv.shenandoah.sea.Fall.fol);
  assert(shenandoahFall.r > shenandoahFall.b && shenandoahFall.b > shenandoahFall.g &&
    shenandoahFall.r-shenandoahFall.g >= 65,
    'Shenandoah fall foliage must stay cool burgundy, unlike golden switchgrass cultivars');
  const shenandoahWinter=rgb(PLANTS.switchgrass.cv.shenandoah.sea.Winter.fol);
  assert(shenandoahWinter.r > shenandoahWinter.g && shenandoahWinter.g-shenandoahWinter.b < 20,
    'Shenandoah should dry to muted red-brown rather than the other switchgrasses\' ochre');
  const purpleTearsFall=PLANTS.switchgrass.cv.purpletears.sea.Fall;
  assert(purpleTearsFall.panicle && purpleTearsFall.panicle !== purpleTearsFall.seed,
    'Purple Tears needs a pale panicle scaffold distinct from its dark purple seed beads');
  assert(PLANTS.switchgrass.cv.dallasblues.look.panW > PLANTS.switchgrass.look.panW &&
    PLANTS.switchgrass.cv.dallasblues.look.panBranches > PLANTS.switchgrass.look.panBranches,
    'Dallas Blues needs its unusually large panicles');
  for (const v of ['carousel','jazz','prairiemunchkin'])
    assert(PLANTS.bluestem.cv[v], `little bluestem needs ${v}`);
  assert(PLANTS.bigbluestem.cv.dancingwind, 'big bluestem needs Dancing Wind');
  assert(PLANTS.indiangrass.cv.indiansteel && PLANTS.indiangrass.cv.stlouis,
    'Indiangrass needs Indian Steel and St. Louis');
  assert(PLANTS.dropseed.cv.tara && PLANTS.dropseed.cv.tara.name==="'Tara'",
    "prairie dropseed needs the correctly spelled 'Tara' cultivar");
  assertEqual(PLANTS.dropseed.form,'cloudgrass',
    'prairie dropseed needs separate low foliage and airy panicle layers');
  assert(PLANTS.dropseed.look.cloudStyle==='smoke' && PLANTS.dropseed.sea.Winter.seed && PLANTS.dropseed.sea.Winter.panicle,
    'prairie dropseed keeps airy panicles as winter structure');
  assert(PLANTS.dropseed.sea.Fall.panicle && PLANTS.dropseed.sea.Fall.panicle !== PLANTS.dropseed.sea.Fall.seed,
    'prairie dropseed needs golden-brown panicle branches distinct from its darker seeds');
  assert(PLANTS.bluestem.cv.hahatonka.sea.Summer.folTip && PLANTS.bluestem.cv.hahatonka.sea.Fall.folTip,
    'Ha Ha Tonka needs red-gray summer segments and burgundy fall accents');
  assertEqual(PLANTS.bluestem.look.seedStyle,'bluestem',
    'little bluestem species and cultivars share their characteristic fluffy racemes');
  assert(PLANTS.bluestem.look.racemes>=4 && PLANTS.bluestem.look.racemeFrom<=0.5,
    'little bluestem racemes need several tufts spread down the upper stem');
  for (const v of Object.keys(PLANTS.bluestem.cv)) assert(!(PLANTS.bluestem.cv[v].look||{}).seedStyle,
    'and no cultivar draws its seed another way');
  assert(PLANTS.bigbluestem.cv.redoctober.sea.Spring.folTip,
    'Red October needs red spring accents before its full fall display');
  for (const ref of [
    PLANTS.bluestem.cv.standingovation,
    PLANTS.bigbluestem.cv.blackhawks,
    PLANTS.bigbluestem.cv.redoctober,
    PLANTS.switchgrass.cv.shenandoah,
  ]) assert(ref.sea.Summer.folTip, `${ref.name}: needs an authentic contrasting blade tip`);
  for (const k of ['bluestem','bigbluestem','dropseed','indiangrass'])
    assert(Array.isArray(PLANTS[k].bloomMonths) && PLANTS[k].bloomMonths.length,
      `${k}: needs its real flowering window`);
  assert(effective('bigbluestem', 'blackhawks').h < PLANTS.bigbluestem.h,
    'Blackhawks should stay shorter than straight big bluestem');
  assert(effective('pinkmuhly', 'whitecloud').h > PLANTS.pinkmuhly.h,
    'White Cloud should stand taller than pink muhly');
  assert(PLANTS.giantstipa.h > PLANTS.karl.h, 'giant feather grass should overtop Karl Foerster');
});

test('sunflower species keep distinct visual signatures', () => {
  assertEqual(PLANTS.willowsunflower.look.leafStyle, 'willow', 'willowleaf should read as fine spring foliage');
  // its thread leaves hang from the stems, top to bottom; a long basal fan
  // of blades drew it as a yucca, and stem starbursts as a cycad
  const willow = PLANTS.willowsunflower.look;
  assert(willow.stemLeaves >= 10 && willow.stemLeafDroop > 0.5, 'willowleaf stems are clothed in drooping leaves');
  assert(willow.leafLen <= 0.3 && willow.crowns === 0, 'willowleaf has no tall basal fan and no starbursts');
  assert(PLANTS.maximiliansunflower.look.heads >= 4, 'maximilian should render as a flower burst');
  assert(PLANTS.maximiliansunflower.look.stems >= 12, 'maximilian should carry many flowering stems');
});

// The daisy-family audit (Nov 2026). Every one of these drew as the same gold
// daisy with a dark button on a bare stalk; the button colour is the cheapest
// thing that tells them apart, and the sources agree on it.
test('daisy family: buttons are the colour the plants are, and look-alikes stay apart', () => {
  const rgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
  const lum = h => { const [r,g,b] = rgb(h); return 0.2126*r + 0.7152*g + 0.0722*b; };
  const dist = (a,b) => Math.hypot(...rgb(a).map((x,i) => x - rgb(b)[i]));
  const cv = (k,v) => Object.assign({}, PLANTS[k], PLANTS[k].cv[v], { look:Object.assign({}, PLANTS[k].look, PLANTS[k].cv[v].look) });
  // yellow disks (Minnesota Wildflowers, missouriplants.com, NC State, Illinois Wildflowers)
  for (const [k,s] of [['maximiliansunflower','Fall'],['sawtoothsunflower','Fall'],['ashysunflower','Summer'],
                       ['woodlandsunflower','Summer'],['helenium','Summer'],['helenium','Fall']])
    assert(lum(PLANTS[k].sea[s].eye) > 130, `${k}: the wild plant's disk is yellow, not a black-eyed Susan's`);
  // and the dark ones that really are dark
  for (const [k,s] of [['stiffsunflower','Summer'],['willowsunflower','Fall'],['swampsunflower','Summer'],
                       ['beachsunflower','Summer'],['rudbeckia','Summer']])
    assert(lum(PLANTS[k].sea[s].eye) < 90, `${k}: keeps its dark disk`);
  assert(lum(PLANTS.helenium.cv.moerheim.sea.Summer.eye) < 90, 'the copper cultivars keep their brown buttons');
  // a Susan's cone is about a quarter of the head, not half of it
  for (const L of [PLANTS.rudbeckia.look, cv('rudbeckia','americangoldrush').look, PLANTS.rudbeckiatriloba.look])
    assert(L.discW / L.rayLen <= 0.46, 'the gold rays carry the head');
  // tall sunflowers are leafy to the flowers; willowleaf is checked above
  for (const k of ['sawtoothsunflower','ashysunflower','woodlandsunflower'])
    assert(PLANTS[k].look.stemLeaves >= 4, `${k}: leaves run up the stem`);
  // pairs that drew as one plant
  assert(dist(PLANTS.echinacea.cv.tikitorch.sea.Summer.bloom, PLANTS.echinacea.cv.cheyennespirit.sea.Summer.bloom) > 60,
    'Tiki Torch and Cheyenne Spirit are different colours');
  assert(PLANTS.echinacea.cv.tikitorch.look.droop < 1.5, 'Tiki Torch holds its rays flat, as its note says');
  assert(dist(PLANTS.helenium.cv.moerheim.sea.Summer.bloom, PLANTS.helenium.cv.rubinzwerg.sea.Summer.bloom) > 60,
    'Rubinzwerg is ruby, not a second copper');
  assert(PLANTS.shastadaisy.look.rayLen - PLANTS.oxeyedaisy.look.rayLen >= 1, 'a Shasta head is clearly bigger than an oxeye');
  // cultivars added by the audit, each sized from its own sources
  for (const [k,v] of [['echinacea','greenjewel'],['echinacea','pinkdoubledelight'],['helenium','rubinzwerg'],
      ['rudbeckiatriloba','prairieglow'],['shastadaisy','bananacream'],['falsesunflower','burninghearts'],
      ['falsesunflower','lorainesunshine'],['willowsunflower','lowdown'],['stiffsunflower','lemonqueen']]){
    const C = PLANTS[k].cv && PLANTS[k].cv[v];
    assert(C, `${k}.${v}: added`);
    assert(/'[^']+'/.test(C.latin), `${k}.${v}: states its cultivar name`);
    if (PLANTS[k].heightIn) assert(C.heightIn > 0, `${k}.${v}: a resized cultivar under a sized species states its height`);
  }
  assertEqual(PLANTS.stiffsunflower.cv.lemonqueen.provenance, 'hybrid', 'Lemon Queen is a hybrid selection');
  assertEqual(PLANTS.stiffsunflower.cv.lemonqueen.nativeTo.length, 0, 'so it claims no wild range');
});

test('ornamental grass forms keep distinct silhouettes and picker entries', () => {
  assertEqual(PLANTS.sesleria.form, 'moorgrass', 'autumn moor grass should not reuse the airy cloudgrass silhouette');
  assert(PLANTS.sesleria.look.headStyle === 'feather' && PLANTS.sesleria.look.stems >= 4,
    'autumn moor grass needs short upright seed wands, soft and feathery');
  assertEqual(PLANTS.tuftedhair.form, 'cloudgrass', 'tufted hairgrass keeps the airy seed-cloud form');
  assertEqual(PLANTS.hakone.form, 'forestgrass', 'japanese forest grass keeps its cascading forestgrass form');
  assert(PLANTS.hakone.look.leaves >= 20, 'japanese forest grass needs a fuller flowing mound');
  assert(PLANTS.hakone.look.sweep > 0.85, 'japanese forest grass leaves should sweep outward');
  assertEqual(PLANTS.mexicanfeather.latin, 'Nassella tenuissima', 'mexican feather grass uses the current Nassella name');
  assert(PLANTS.mexicanfeather.zones[0] <= 6, 'mexican feather grass should remain visible in a zone 6 garden');
  assert(!PLANTS.mexicanfeather.group, 'mexican feather grass should appear as its own tray button');
});

test('rudbeckia group keeps species distinct and trims redundant cultivars', () => {
  assertEqual(PLANTS.rudbeckia.group, 'rudbeckia', 'black-eyed susan should anchor the rudbeckia group');
  assertEqual(PLANTS.rudbeckiatriloba.group, 'rudbeckia', 'brown-eyed susan should share the rudbeckia picker');
  assertEqual(PLANTS.rudbeckiamaxima.group, 'rudbeckia', 'great coneflower should share the rudbeckia picker');
  assert(PLANTS.rudbeckiatriloba.look.heads >= 3, 'brown-eyed susan needs many small flower heads');
  // 0.9.207: a tall column of a cone over hanging rays, which stands into winter as a dark column
  assertEqual(PLANTS.rudbeckiamaxima.look.flowerStyle, 'ratibida', 'great coneflower is a column of a cone over hanging rays');
  assert(PLANTS.rudbeckiamaxima.look.coneH >= 8, 'great coneflower needs a long cone, its winter seedhead');
  assert(PLANTS.rudbeckia.cv.americangoldrush.look.heads >= 2, 'american gold rush stays as a dense flowered cultivar');
  assert(!PLANTS.rudbeckia.cv.goldsturm, 'goldsturm is intentionally omitted as redundant');
  assert(!PLANTS.rudbeckia.cv.littlegoldstar, 'little goldstar is intentionally omitted as redundant');
});

test('shrub-form forbs use distinct foliage habits', () => {
  assertEqual(PLANTS.amsonia.look.habit, 'threadleaf', 'hubrichtii amsonia should have fine foliage');
  assertEqual(PLANTS.amsonia.cv.butterscotch.sea.Fall.fol, '#d99a3a', 'butterscotch keeps its warm fall color on the threadleaf form');
  assertEqual(PLANTS.ozarkamsonia.look.habit, 'leafystems', 'ozark amsonia should read as broader-leaved');
  assertEqual(PLANTS.baptisia.look.habit, 'leafystems', 'baptisia is a clump of leafy stems');
  assertEqual(PLANTS.baptisia.look.leaflets, 3, 'baptisia carries trifoliate leaves');
  assertEqual(PLANTS.baptisia.look.headStyle, 'raceme', 'baptisia flowers in racemes above the foliage');
  // the asters are leafy stems all season, their daisies on the branched tips in fall (0.9.113)
  for (const k of ['aster','newengland','smoothaster','whitewoodaster','bluewoodaster','frikartaster','kalimerisbluestar']){
    assertEqual(PLANTS[k].look.habit, 'leafystems', k+': a clump of leafy stems, not a scatter of leaves in a blob');
    assertEqual(PLANTS[k].look.headStyle, 'aster', k+': daisies on the branched stem tips');
  }
  assertEqual(PLANTS.aster.look.mass, 'dome', 'aromatic aster should be a low dome');
  assert(PLANTS.newengland.look.spread < PLANTS.smoothaster.look.spread, 'new england aster should be taller and upright');
  assertEqual(PLANTS.smoothaster.sea.Summer.fol, '#6e8a90', 'smooth blue aster keeps its clean blue-gray leaves');
});

test('liatris species have distinct spike habits', () => {
  assertEqual(PLANTS.liatris.group, 'liatris', 'dotted blazing star should anchor the liatris group');
  assertEqual(PLANTS.liatrispycnostachya.group, 'liatris', 'prairie blazing star should share the liatris picker');
  assert(PLANTS.liatrispycnostachya.h > PLANTS.liatrisspicata.h, 'prairie blazing star should be the tallest');
  assert(PLANTS.liatrispycnostachya.look.wildLean > PLANTS.liatrisspicata.look.wildLean, 'prairie blazing star should be wilder');
  assert(PLANTS.liatriscylindracea.heightIn <= PLANTS.liatris.heightIn && PLANTS.liatriscylindracea.heightIn < PLANTS.liatrisspicata.heightIn, 'cylindrical blazing star should stay compact');
  assert(PLANTS.liatrisspicata.look.heads > PLANTS.liatris.look.heads, 'dense blazing star should have the packed spike');
  for (const k of ['liatris','liatrispycnostachya','liatriscylindracea','liatrisspicata']){
    assertEqual(PLANTS[k].look.spikeStyle, 'blazingstar', `${k}: a feathery spike of thread-tufted heads, not a column of beads`);
    assertEqual(PLANTS[k].look.stemLeafStyle, 'spiral', `${k}: stems leafy right up to the spike`);
  }
  assertEqual(PLANTS.liatriscylindracea.look.headForm, 'cylinder', 'cylindric blazing star keeps its few long, spaced heads');
  assertEqual(PLANTS.liatris.look.leaves, 0, 'dotted blazing star is a clump of leafy stems with no basal tuft');
  assertEqual(PLANTS.persicaria.look.spikeStyle, 'liatris', 'mountain fleece keeps its own beaded wands');
  assertEqual(PLANTS.liatrisspicata.cv.alba.sea.Summer.bloom, '#f0ede8', 'dense blazing star keeps an alba cultivar');
  const kobold=PLANTS.liatrisspicata.cv.kobold;
  assertEqual(kobold.heightIn, 20, "'Kobold' quotes its own height (Walters: 18-23 in), not the species'");
  assert(kobold.h < PLANTS.liatrisspicata.h, "'Kobold' is drawn as the compact selection it is");
  assert(!kobold.look.spikeStyle, "'Kobold' inherits the species' feathery spike rather than restating it");
  for (const k of PLANT_KEYS.filter(k=>PLANTS[k].group==='hylotelephium')){
    const P=PLANTS[k];
    assert(P.heightIn>=12 && P.heightIn<=24, `${k}: a sourced stonecrop height (${P.heightIn} in)`);
    assertEqual(P.h, P.heightIn, `${k}: drawn at its real height, px being about an inch for a forb`);
  }
});

test('grouped species share one groupLabel per group', () => {
  const label = {};
  for (const k of keys){
    const P = PLANTS[k];
    if (!P.group) continue;
    assert(typeof P.group === 'string', `${k}: group not a string`);
    const gl = P.groupLabel || P.group;
    if (label[P.group] === undefined) label[P.group] = gl;
    else assert(label[P.group] === gl, `group "${P.group}" has clashing labels: "${label[P.group]}" vs "${gl}"`);
  }
});

test('evergreen tree expansion keeps resolved taxa, scale data, and distinct architecture', () => {
  const expected = {
    bluespruce:['Picea pungens','spruce'],
    blueatlascedar:['Cedrus atlantica (Glauca Group)','cedar'],
    himalayancedar:['Cedrus deodara','cedar'],
    blueweepingalaskacedar:["Callitropsis nootkatensis 'Glauca Pendula'",'weeping'],
    greengiantarborvitae:["Thuja standishii x plicata 'Green Giant'",'scale'],
    arborvitae:['Thuja occidentalis','scale'],
    spartanjuniper:["Juniperus chinensis 'Spartan'",'scale'],
    taylorjuniper:["Juniperus virginiana 'Taylor'",'scale'],
    arizonacypress:['Hesperocyparis arizonica','scale'],
    sawaracypress:['Chamaecyparis pisifera','scale'],
    hinokicypress:['Chamaecyparis obtusa','scale'],
    leylandcypress:['x Hesperotropsis leylandii','scale'],
    vanderwolfpine:["Pinus flexilis 'Vanderwolf's Pyramid'",'pine'],
    whitepine:['Pinus strobus','pine'],
    swissstonepine:['Pinus cembra','pine'],
    weepingwhitepine:["Pinus strobus 'Pendula'",'weeping'],
    dwarfalbertaspruce:["Picea glauca 'Conica'",'spruce'],
    norwayspruce:['Picea abies','spruce'],
    wellspirespruce:["Picea mariana 'Wellspire'",'spruce'],
    bigbertaspruce:["Picea glauca 'Big Berta'",'spruce'],
    serbianspruce:['Picea omorika','spruce'],
    blackhillsspruce:['Picea glauca var. densata','spruce'],
    whitefir:['Abies concolor','fir'],
    easternhemlock:['Tsuga canadensis','hemlock'],
    // the evergreen audit (docs/plant-data/evergreen-audit.md)
    douglasfir:['Pseudotsuga menziesii','spruce'],
    fraserfir:['Abies fraseri','fir'],
    austrianpine:['Pinus nigra','pine'],
    scotspine:['Pinus sylvestris','pine'],
    japaneseblackpine:['Pinus thunbergii','pine'],
    ponderosapine:['Pinus ponderosa','pine'],
    italiancypress:['Cupressus sempervirens (Stricta Group)','scale'],
    incensecedar:['Calocedrus decurrens','scale'],
    westernredcedar:['Thuja plicata','sweep'],
    cryptomeria:['Cryptomeria japonica','scale'],
    rockymountainjuniper:['Juniperus scopulorum','scale'],
    cedaroflebanon:['Cedrus libani','cedar'],
  };
  for (const k in expected){
    const P=PLANTS[k];
    assert(P, `${k}: evergreen tree is missing`);
    assertEqual(P.latin, expected[k][0], `${k}: botanical name`);
    assertEqual(P.look.coniferHabit, expected[k][1], `${k}: conifer architecture`);
    assertEqual(P.form, 'conifer', `${k}: renderer form`);
    assertEqual(P.type, 'tree', `${k}: catalog type`);
    assert(P.heightIn>P.h && P.spread>=P.space, `${k}: real size stays separate from px-art hints`);
    for (const s of SEASON_KEYS) assert(P.sea[s] && P.sea[s].fol, `${k}: evergreen foliage missing in ${s}`);
  }
  assert(PLANTS.taylorjuniper.spread < PLANTS.spartanjuniper.spread, 'Taylor stays narrower than Spartan');
  assert(PLANTS.dwarfalbertaspruce.heightIn < PLANTS.norwayspruce.heightIn, 'Dwarf Alberta stays much shorter than Norway spruce');
  assert(PLANTS.blueatlascedar.spread > PLANTS.serbianspruce.spread, 'Atlas cedar keeps a broad shelf crown');
  assertEqual(PLANTS.swissstonepine.group, 'pine', 'Swiss stone is correctly resolved as a pine, not a spruce');
  assertEqual(PLANTS.baldcypress.sea.Winter.fol, undefined, 'deciduous bald cypress drops its winter foliage');
  for (const k of ['bluespruce','arizonacypress','whitefir'])
    assert(PLANTS[k].nativeTo.includes('north-america'),`${k}: western species belongs in the continental North American range`);
});

test('the evergreen audit adds the conifers gardeners reach for, with their real ranges and families', () => {
  /* docs/plant-data/evergreen-audit.md. The catalog had no Douglas fir, no
     Austrian, Scots or ponderosa pine, no Italian cypress, cryptomeria, incense
     or western red cedar, no Rocky Mountain juniper and no cedar of Lebanon. */
  const range={douglasfir:'north-america', fraserfir:'north-america', ponderosapine:'north-america',
    incensecedar:'north-america', westernredcedar:'north-america', rockymountainjuniper:'north-america',
    austrianpine:'europe', scotspine:'europe', italiancypress:'europe',
    japaneseblackpine:'asia', cryptomeria:'asia', cedaroflebanon:'asia'};
  for (const [k,r] of Object.entries(range)){
    assert(PLANTS[k].nativeTo.includes(r),`${k}: native to ${r}`);
    assertEqual(PLANTS[k].type,'tree',`${k}: a tree, so it casts shade and leaves its canopy open`);
  }
  assert(!PLANTS.fraserfir.nativeTo.includes('europe') && !PLANTS.scotspine.nativeTo.includes('north-america'),
    'Fraser fir is Appalachian and Scots pine is Eurasian');
  assertEqual(PLANTS.italiancypress.provenance,'selection','the pencil cypress is the Stricta form, not the broad wild tree');
  const family={fraserfir:'fir', whitefir:'fir', austrianpine:'pine', scotspine:'pine', japaneseblackpine:'pine',
    ponderosapine:'pine', italiancypress:'cypress', westernredcedar:'arborvitae', rockymountainjuniper:'juniper', cedaroflebanon:'truecedar'};
  for (const [k,g] of Object.entries(family)) assertEqual(PLANTS[k].group,g,`${k}: browses with the ${g} family`);
  assertEqual(PLANTS.douglasfir.group,undefined,'Douglas fir is not a true fir, so it keeps its own card');

  const cultivars=['bluespruce|babyblue','bluespruce|iselifastigiate','norwayspruce|cupressina','whitefir|candicans',
    'whitepine|fastigiata','serbianspruce|bruns','blueatlascedar|glaucapendula','himalayancedar|shalimar',
    'redcedar|canaertii','arizonacypress|blueice','leylandcypress|castlewellan','westernredcedar|atrovirens',
    'cryptomeria|yoshino','rockymountainjuniper|skyrocket','rockymountainjuniper|wichitablue'];
  for (const ref of cultivars){
    const [k,v]=ref.split('|'), C=PLANTS[k].cv&&PLANTS[k].cv[v];
    assert(C,`${ref}: cultivar is missing`);
    if (C.heightIn!==undefined) assert(C.heightIn<=PLANTS[k].heightIn && C.spread<=PLANTS[k].spread,`${ref}: no bigger than its species`);
  }
  assert(PLANTS.rockymountainjuniper.cv.skyrocket.spread<=PLANTS.taylorjuniper.spread,'Skyrocket is as narrow as Taylor');
  for (const [k,v] of [['bluespruce','iselifastigiate'],['norwayspruce','cupressina'],['whitepine','fastigiata']])
    assert(PLANTS[k].cv[v].spread*2<PLANTS[k].spread && PLANTS[k].cv[v].look.columnar>(PLANTS[k].look.columnar||0),
      `${k}.${v}: a columnar selection is drawn and planned narrow`);
  assertEqual(PLANTS.blueatlascedar.cv.glaucapendula.look.coniferHabit,'weeping','the weeping Atlas cedar weeps');
  assertEqual(PLANTS.himalayancedar.cv.shalimar.zones[0],6,'Shalimar is the cold-hardy deodar');
  assertEqual(PLANTS.leylandcypress.cv.castlewellan.provenance,'hybrid','a Leyland selection is still a hybrid');
  assert(/var\. glabra/.test(PLANTS.arizonacypress.cv.blueice.latin),'Blue Ice is a smooth Arizona cypress');
  assert(/Diplodia/.test(PLANTS.austrianpine.blurb) && /pine wilt/.test(PLANTS.japaneseblackpine.blurb),
    'pine disease cautions stay visible');
  assert(/cedar-apple rust/.test(PLANTS.rockymountainjuniper.blurb),'the juniper keeps its rust-host warning');
});

test('broadleaf evergreen trees hold green leaves all winter, draw a crown and turn no fall colour', () => {
  /* Before the evergreen audit the only evergreen broadleaf trees were orchard
     crops. Evergreen is read off the Winter foliage being GREEN (treeLeafOut:
     g>r and g>=b) -- otherwise the tree would leaf out and drop like an oak --
     and a fall colour no warmer than summer's, or it would need a fall palette. */
  const expected={
    southernmagnolia:['Magnolia grandiflora','pyramid'], liveoak:['Quercus virginiana','spread'],
    holmoak:['Quercus ilex','dome'], americanholly:['Ilex opaca','pyramid'], englishholly:['Ilex aquifolium','pyramid'],
    nelliestevensholly:["Ilex 'Nellie R. Stevens'",'pyramid'], baylaurel:['Laurus nobilis','oval'], strawberrytree:['Arbutus unedo','round'],
  };
  const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  const green=c=>{ const [r,g,b]=rgb(c); return g>r && g>=b; };
  const warmth=c=>{ const [r,g]=rgb(c); return r-g; };
  for (const [k,[latin,crown]] of Object.entries(expected)){
    const P=PLANTS[k];
    assert(P,`${k}: evergreen tree is missing`);
    assertEqual(P.latin,latin,`${k}: botanical name`);
    assertEqual(P.form,'tree',`${k}: broadleaf renderer`);
    assertEqual(P.type,'tree',`${k}: catalog type`);
    assertEqual(P.look.crown,crown,`${k}: crown habit`);
    for (const v of [null,...Object.keys(P.cv||{})]){
      const sea=v ? Object.fromEntries(SEASON_KEYS.map(s=>[s,Object.assign({},P.sea[s],(P.cv[v].sea||{})[s])])) : P.sea;
      for (const s of SEASON_KEYS) assert(sea[s].fol,`${k}${v?'.'+v:''}: foliage in ${s}`);
      assert(green(sea.Winter.fol),`${k}${v?'.'+v:''}: green winter foliage (${sea.Winter.fol})`);
      assert(warmth(sea.Fall.fol)<=warmth(sea.Summer.fol)+30,`${k}${v?'.'+v:''}: no fall turn`);
    }
    assertEqual(P.look.fallMix,undefined,`${k}: an evergreen has no fall palette`);
  }
  for (const k of ['southernmagnolia','liveoak','americanholly']) assert(PLANTS[k].nativeTo.includes('north-america'),`${k}: North American native`);
  for (const k of ['holmoak','englishholly','baylaurel','strawberrytree']) assert(PLANTS[k].nativeTo.includes('europe'),`${k}: European native`);
  assertEqual(PLANTS.nelliestevensholly.provenance,'hybrid','Nellie R. Stevens is an English x Chinese holly hybrid');
  assertEqual(PLANTS.nelliestevensholly.nativeTo.length,0,'a garden hybrid has no wild range');
  assertEqual(PLANTS.southernmagnolia.group,'magnolia','Southern magnolia joins the magnolias');
  for (const k of ['liveoak','holmoak']) assertEqual(PLANTS[k].group,'oak',`${k}: browses with the oaks`);
  for (const k of ['americanholly','englishholly','nelliestevensholly']) assertEqual(PLANTS[k].group,'holly',`${k}: browses with the hollies`);
  assertEqual(PLANTS.americanholly.cv.jerseyknight.look.seedN,0,'a male holly bears no berries');
  assert(/invasive/.test(PLANTS.englishholly.blurb) && /Pacific/.test(PLANTS.englishholly.blurb),
    'English holly keeps its Pacific Northwest invasive warning');
  assertEqual(PLANTS.southernmagnolia.cv.brackensbrownbeauty.zones[0],6,"Bracken's Brown Beauty is the hardy one");
  assert(PLANTS.southernmagnolia.cv.littlegem.heightIn<PLANTS.southernmagnolia.heightIn/2,'Little Gem is a small magnolia');
  for (const k of ['americanholly','englishholly','nelliestevensholly','liveoak','holmoak'])
    assertEqual(PLANTS[k].bloomMonths,undefined,`${k}: inconspicuous flowers claim no calendar slot`);
});

test('Tier 2 of the evergreen audit adds its conifers and broadleaf evergreens, with real ranges and families', () => {
  /* docs/plant-data/evergreen-audit.md and evergreen-sources.json (Nov 2026). */
  const conifers={
    koreanfir:['Abies koreana','fir','fir','asia'], balsamfir:['Abies balsamea','fir','fir','north-america'],
    nordmannfir:['Abies nordmanniana','fir','fir','asia'],
    loblollypine:['Pinus taeda','pine','pine','north-america'], redpine:['Pinus resinosa','pine','pine','north-america'],
    pinyonpine:['Pinus edulis','pine','pine','north-america'], lacebarkpine:['Pinus bungeana','pine','pine','asia'],
    japanesewhitepine:['Pinus parviflora','pine','pine','asia'],
    orientalspruce:['Picea orientalis','spruce','spruce','asia'], whitespruce:['Picea glauca','spruce','spruce','north-america'],
    atlascedar:['Cedrus atlantica','cedar','truecedar','africa'],
    atlanticwhitecedar:['Chamaecyparis thyoides','scale','cypress','north-america'],
    lawsoncypress:['Chamaecyparis lawsoniana','scale','cypress','north-america'],
    montereycypress:['Hesperocyparis macrocarpa','scale','cypress','north-america'],
    alaskacedar:['Callitropsis nootkatensis','scale','cypress','north-america'],
    giantsequoia:['Sequoiadendron giganteum','scale','redwood','north-america'],
    coastredwood:['Sequoia sempervirens','hemlock','redwood','north-america'],
  };
  for (const [k,[latin,habit,group,range]] of Object.entries(conifers)){
    const P=PLANTS[k];
    assert(P,`${k}: Tier 2 conifer is missing`);
    assertEqual(P.latin,latin,`${k}: botanical name`);
    assertEqual(P.form,'conifer',`${k}: renderer form`);
    assertEqual(P.type,'tree',`${k}: a tree`);
    assertEqual(P.look.coniferHabit,habit,`${k}: conifer architecture`);
    assertEqual(P.group,group,`${k}: browses with the ${group} family`);
    assert(P.nativeTo.includes(range) && P.provenance==='species',`${k}: a straight species native to ${range}`);
    assert(P.heightIn>P.h && P.spread>=P.space,`${k}: real size stays separate from px-art`);
    assertEqual(P.look.deciduous,undefined,`${k}: an evergreen`);
    for (const s of SEASON_KEYS) assert(P.sea[s] && P.sea[s].fol,`${k}: foliage in ${s}`);
  }
  assert(!PLANTS.nordmannfir.nativeTo.includes('europe') && !PLANTS.orientalspruce.nativeTo.includes('europe'),
    'the Caucasus is Asia-Temperate in the botanical regions, so neither counts as a European native');
  assert(/Cal-IPC/.test(PLANTS.montereycypress.blurb),'Monterey cypress says where it seeds about');
  assert(/Phytophthora/.test(PLANTS.lawsoncypress.blurb),'Lawson cypress keeps its root-rot warning');
  assert(/sudden oak death/.test(PLANTS.californiabay.blurb),'California bay says it carries sudden oak death');
  assert(/weedy/.test(PLANTS.carolinacherrylaurel.blurb) && /poison/.test(PLANTS.carolinacherrylaurel.blurb),
    'Carolina cherry laurel says it self-sows and is poisonous');

  // the deciduous conifers: bald needles in winter, and they say so to the renderer
  const decid={tamarack:['Larix laricina','larch','north-america'], europeanlarch:['Larix decidua','larch','europe'],
    dawnredwood:['Metasequoia glyptostroboides','redwood','asia'], baldcypress:['Taxodium distichum',undefined,'north-america']};
  for (const [k,[latin,group,range]] of Object.entries(decid)){
    const P=PLANTS[k];
    assertEqual(P.latin,latin,`${k}: botanical name`);
    assertEqual(P.group,group,`${k}: family`);
    assert(P.nativeTo.includes(range),`${k}: native to ${range}`);
    assert(P.look.deciduous===true && P.form==='conifer',`${k}: a deciduous conifer`);
    assert(!P.sea.Winter.fol && P.sea.Fall.fol && P.sea.Spring.fol,`${k}: bare in winter, in needle spring to fall`);
  }

  const broadleaf={coastliveoak:['Quercus agrifolia','oak','north-america'], corkoak:['Quercus suber','oak','europe'],
    carolinacherrylaurel:['Prunus caroliniana',undefined,'north-america'], topalholly:['Ilex × attenuata','holly','north-america'],
    californiabay:['Umbellularia californica',undefined,'north-america']};
  const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), green=c=>{ const [r,g,b]=rgb(c); return g>r && g>=b; };
  for (const [k,[latin,group,range]] of Object.entries(broadleaf)){
    const P=PLANTS[k];
    assertEqual(P.latin,latin,`${k}: botanical name`);
    assertEqual(P.form,'tree',`${k}: broadleaf renderer`);
    assertEqual(P.group,group,`${k}: family`);
    assert(P.nativeTo.includes(range),`${k}: native to ${range}`);
    for (const v of [null,...Object.keys(P.cv||{})]){
      const wi=Object.assign({},P.sea.Winter,v&&P.cv[v].sea?P.cv[v].sea.Winter:{});
      assert(green(wi.fol),`${k}${v?'.'+v:''}: green winter leaves, so it never leafs out like an oak`);
    }
  }
  assertEqual(PLANTS.topalholly.provenance,'hybrid','topal holly is a natural hybrid, kept out of the native modes');

  // the cultivars: each smaller than or equal to its species, the columns narrow
  const cultivars=['koreanfir|silberlocke','orientalspruce|skylands','montereycypress|goldcrest','topalholly|fosteri','topalholly|savannah',
    'southernmagnolia|ddblanchard','southernmagnolia|teddybear','southernmagnolia|kayparris','liveoak|cathedral','liveoak|highrise',
    'rockymountainjuniper|moonglow','rockymountainjuniper|bluearrow','redcedar|burkii','redcedar|brodie','redcedar|emeraldsentinel',
    'arborvitae|holmstrup','arborvitae|degrootsspire','scotspine|fastigiata','cryptomeria|radicans','arizonacypress|carolinasapphire',
    'westernredcedar|cancan','westernredcedar|zebrina','englishholly|jcvantol'];
  for (const ref of cultivars){
    const [k,v]=ref.split('|'), C=PLANTS[k].cv&&PLANTS[k].cv[v];
    assert(C,`${ref}: cultivar is missing`);
    if (C.heightIn!==undefined) assert(C.heightIn<=PLANTS[k].heightIn && C.spread<=PLANTS[k].spread,`${ref}: no bigger than its species`);
  }
  assert(PLANTS.rockymountainjuniper.cv.bluearrow.spread<=PLANTS.rockymountainjuniper.cv.skyrocket.spread,'Blue Arrow is as narrow as Skyrocket');
  assertEqual(PLANTS.liveoak.cv.highrise.look.crown,'broadcolumn','Highrise is the upright live oak');
  assertEqual(PLANTS.scotspine.cv.fastigiata.look.profile,null,'the columnar Scots pine drops the species\' flat-topped crown');
  assertEqual(PLANTS.redcedar.cv.burkii.look.seedN,0,'Burkii is a male and bears no berries');
  assert(/var\. glabra/.test(PLANTS.arizonacypress.cv.carolinasapphire.latin),'Carolina Sapphire is a smooth Arizona cypress');
});

test('native landscape-gap additions retain their botanical identity and intended roles', () => {
  const expected = {
    purpleprairieclover:['Dalea purpurea','forb'], whiteprairieclover:['Dalea candida','forb'],
    bluegrama:['Bouteloua gracilis','grass'], northernseaoats:['Chasmanthium latifolium','grass'],
    prairieironweed:['Vernonia fasciculata','forb'], bluestemmedgoldenrod:['Solidago caesia','forb'],
    whitewoodaster:['Eurybia divaricata','forb'], whiteturtlehead:['Chelone glabra','forb'],
    goldenragwort:['Packera aurea','forb'], yellowtroutlily:['Erythronium americanum','bulb'],
    michiganlily:['Lilium michiganense','bulb'],
  };
  for (const k in expected){
    const P=PLANTS[k];
    assert(P, `${k}: recommended native landscape addition is missing`);
    assertEqual(P.latin, expected[k][0], `${k}: botanical name`);
    assertEqual(P.type, expected[k][1], `${k}: type`);
    assert(P.nativeTo.includes('north-america'), `${k}: should remain a North American native`);
    assert(Array.isArray(P.bloomMonths) && P.bloomMonths.length, `${k}: needs real bloom months`);
  }
  assertEqual(PLANTS.purpleprairieclover.group, 'prairieclover', 'both prairie clovers share a picker');
  assertEqual(PLANTS.whiteprairieclover.group, 'prairieclover', 'both prairie clovers share a picker');
  assertEqual(PLANTS.bluegrama.look.headStyle, 'flag', 'blue grama needs its signature seed combs');
  const seaOats=PLANTS.northernseaoats.look;
  assert(seaOats.headStyle==='panicle' && seaOats.spkShape==='flat' && seaOats.spkW>=2,
    'northern sea oats needs broad flat spikelets hanging from a panicle');
  assertEqual(PLANTS.michiganlily.bulbSeason, 'summer', 'Michigan lily must not use the spring-ephemeral bulb envelope');
});

test('second-wave native additions keep their distinct form and cultivar policy', () => {
  const expected = {
    largebeardtongue:['Penstemon grandiflorus','spike'],
    roughgoldenrod:['Solidago rugosa','spike'],
    mossphlox:['Phlox subulata','shrub'],
    falsesunflower:['Heliopsis helianthoides','cone'],
  };
  for (const k in expected){
    const P=PLANTS[k];
    assert(P, `${k}: second-wave plant is missing`);
    assertEqual(P.latin, expected[k][0], `${k}: botanical name`);
    assertEqual(P.form, expected[k][1], `${k}: renderer form`);
    assert(P.nativeTo.includes('north-america'), `${k}: straight species should be native`);
    assert(Array.isArray(P.bloomMonths) && P.bloomMonths.length, `${k}: needs real bloom months`);
  }
  assertEqual(PLANTS.largebeardtongue.look.spikeStyle, 'beardtongue', 'large beardtongue needs its thyrse of inflated tubes');
  assertEqual(PLANTS.roughgoldenrod.look.spikeStyle, 'goldenrodPanicle', 'rough goldenrod needs arching panicles');
  assertEqual(PLANTS.roughgoldenrod.cv.fireworks.provenance, 'selection', 'Fireworks remains a named selection');
  assert(PLANTS.roughgoldenrod.cv.fireworks.nativeTo.includes('north-america'), 'a selection keeps its species range');
  assertEqual(PLANTS.mossphlox.look.habit, 'mossphlox', 'moss phlox needs a low evergreen mat');
});

test('European Oudolf additions retain their design roles and distinct renderer styles', () => {
  const expected = {
    molinia:["Molinia caerulea subsp. arundinacea 'Transparent'",'cloudgrass'],
    knautia:['Knautia macedonica','pincushion'],
    astrantia:['Astrantia major','pincushion'],
    eryngiumbourgatii:['Eryngium bourgatii','globe'],
    matrona:["Hylotelephium 'Matrona'",'umbel'],
    persicaria:["Bistorta amplexicaulis 'Firetail'",'spike'],
  };
  for (const k in expected){
    const P=PLANTS[k];
    assert(P, `${k}: European/Oudolf addition is missing`);
    assertEqual(P.latin, expected[k][0], `${k}: botanical name`);
    assertEqual(P.form, expected[k][1], `${k}: renderer form`);
    assert(!P.nativeTo.includes('north-america'), `${k}: should not be marked North American native`);
    assert(Array.isArray(P.bloomMonths) && P.bloomMonths.length, `${k}: needs real bloom months`);
  }
  assertEqual(PLANTS.rattlesnake.group, 'eryngium', 'rattlesnake master anchors the Eryngium picker');
  assertEqual(PLANTS.eryngiumbourgatii.look.globeStyle, 'collar', 'Pyrenean sea holly needs its cone in a ruff of spiny bracts');
  assertEqual(PLANTS.astrantia.look.pincushionStyle, 'astrantia', 'masterwort needs its star-bracted head');
  assertEqual(PLANTS.sedum.group, 'hylotelephium', 'Autumn Joy shares the stonecrop picker');
  assertEqual(PLANTS.matrona.group, 'hylotelephium', 'Matrona is a sibling, not an Autumn Joy cultivar');
  assertEqual(PLANTS.persicaria.look.spikeStyle, 'liatris', 'Firetail needs fine, upright red wands');
});

test('requested sun and shade catalog expansion retains distinct taxa and cultivars', () => {
  const expected = {
    alliumcarinatum:['Allium cirrhosum','bulb'],
    alliumcaeruleum:['Allium caeruleum','bulb'],
    graysedge:['Carex grisea','sedge'],
    mountainsedge:['Carex montana','sedge'],
    marginalwoodfern:['Dryopteris marginalis','forb'],
    willowamsonia:['Amsonia tabernaemontana var. salicifolia','forb'],
    babyjoe:["Eutrochium dubium 'Baby Joe'",'forb'],
    sanguineumgeranium:['Geranium sanguineum','forb'],
    bigrootgeranium:['Geranium macrorrhizum','forb'],
    autumnGoldenrod:['Solidago sphacelata','forb'],
    silvermound:["Artemisia schmidtiana 'Silver Mound'",'forb'],
    broadleafwormwood:['Artemisia ludoviciana var. latiloba','forb'],
    menziesburnet:['Sanguisorba menziesii','forb'],
    baldwinsironweed:['Vernonia baldwinii','forb'],
    moorhexe:["Molinia caerulea subsp. caerulea 'Moorhexe'",'grass'],
    sandlovegrass:['Eragrostis trichodes','grass'],
  };
  const foliageOnly = new Set(['marginalwoodfern','silvermound','broadleafwormwood']);
  for (const k in expected){
    const P=PLANTS[k];
    assert(P, `${k}: requested catalog entry is missing`);
    assertEqual(P.latin, expected[k][0], `${k}: botanical name`);
    assertEqual(P.type, expected[k][1], `${k}: type`);
    if (!foliageOnly.has(k)) assert(Array.isArray(P.bloomMonths) && P.bloomMonths.length, `${k}: needs real bloom months`);
  }
  assert(PLANTS.bigbluestem.cv.redoctober, 'Big bluestem needs the Red October cultivar');
  assertEqual(PLANTS.bigbluestem.cv.redoctober.name, "'Red October'", 'Red October cultivar name');
  assertEqual(PLANTS.sedum.name, "Stonecrop 'Autumn Joy'", 'Autumn Joy remains the stonecrop anchor');
  for (const k of ['autumnfire','purpleemperor','autumncharm']){
    assertEqual(PLANTS[k].group, 'hylotelephium', `${k}: stonecrop group`);
  }
  assertEqual(PLANTS.willowamsonia.look.habit, 'leafystems', 'willow amsonia needs its broad habit');
  assert(PLANTS.willowamsonia.look.leafL >= 5 && PLANTS.willowamsonia.look.leafH < 1.5, 'willow amsonia needs long, narrow leaves');
  assertEqual(PLANTS.autumnGoldenrod.look.spikeStyle, 'goldenrodPanicle', 'autumn goldenrod needs an arching panicle');
  assertEqual(PLANTS.moorhexe.form, 'moorgrass', 'Moorhexe uses the compact moorgrass silhouette');
  assertEqual(PLANTS.sandlovegrass.form, 'cloudgrass', 'sand lovegrass uses the airy cloud silhouette');
});

test('high-priority perennial gaps keep exact taxa, origins, and starter cultivars', () => {
  const expected = {
    lentenrose:['Helleborus × hybridus','forb'],
    rozanne:["Geranium 'Gerwat' ROZANNE",'forb'],
    peony:['Paeonia lactiflora','forb'],
    daylily:['Hemerocallis hybrids','forb'],
    japaneseanemone:['Anemone × hybrida','forb'],
    brunnera:['Brunnera macrophylla','forb'],
    russiansage:['Salvia yangii','forb'],
    shastadaisy:['Leucanthemum × superbum','forb'],
    creepingphlox:['Phlox stolonifera','forb'],
    obedientplant:['Physostegia virginiana','forb'],
    foamflower:['Tiarella cordifolia','forb'],
    grayheadedconeflower:['Ratibida pinnata','forb'],
    blackcohosh:['Actaea racemosa','forb'],
    ladysmantle:['Alchemilla mollis','forb'],
    barrenwort:['Epimedium × versicolor','forb'],
    jerusalemsage:['Phlomis russeliana','forb'],
  };
  for (const k in expected){
    const P=PLANTS[k];
    assert(P, `${k}: high-priority perennial is missing`);
    assertEqual(P.latin, expected[k][0], `${k}: botanical name`);
    assertEqual(P.type, expected[k][1], `${k}: catalog type`);
    assert(Array.isArray(P.bloomMonths)&&P.bloomMonths.length, `${k}: needs real bloom months`);
  }

  for (const k of ['creepingphlox','obedientplant','foamflower','grayheadedconeflower','blackcohosh'])
    assert(PLANTS[k].nativeTo.includes('north-america'), `${k}: North American range`);
  for (const k of ['lentenrose','rozanne','daylily','japaneseanemone','shastadaisy','barrenwort']){
    assertEqual(PLANTS[k].provenance,'hybrid',`${k}: garden hybrid provenance`);
    assertEqual(PLANTS[k].nativeTo.length,0,`${k}: garden hybrid has no wild native range`);
  }
  for (const k of ['peony','brunnera','russiansage','jerusalemsage'])
    assert(PLANTS[k].nativeTo.includes('asia'), `${k}: Asian range`);
  assert(PLANTS.ladysmantle.nativeTo.includes('europe')&&PLANTS.ladysmantle.nativeTo.includes('asia'),
    "lady's mantle records its southeastern European and western Asian range");

  for (const v of ['sarahbernhardt','karlrosenfield','duchessedenemours'])
    assert(PLANTS.peony.cv[v], `peony.${v}: starter cultivar`);
  for (const v of ['stelladeoro','happyreturns','catherinewoodbery'])
    assert(PLANTS.daylily.cv[v], `daylily.${v}: starter cultivar`);
  for (const ref of [
    ['japaneseanemone','honorinejobert'], ['brunnera','jackfrost'],
    ['russiansage','bluespire'], ['russiansage','littlespire'],
    ['shastadaisy','becky'], ['creepingphlox','sherwoodpurple'],
    ['obedientplant','missmanners'], ['obedientplant','pinkmanners'], ['barrenwort','sulphureum'],
  ]) assert(PLANTS[ref[0]].cv[ref[1]], `${ref[0]}.${ref[1]}: starter cultivar`);
  assertEqual(PLANTS.russiansage.cv.bluespire.provenance,'hybrid','Blue Spire keeps its hybrid ancestry');
  assertEqual(PLANTS.russiansage.cv.bluespire.nativeTo.length,0,'Blue Spire has no wild native range');
  assertEqual(PLANTS.russiansage.cv.littlespire.provenance,'selection','Little Spire remains a Salvia yangii selection');
  assertEqual(PLANTS.grayheadedconeflower.group,'ratibida','gray-headed coneflower shares the Ratibida picker');
  assertEqual(PLANTS.mexicanhat.group,'ratibida','Mexican hat shares the Ratibida picker');
  assertEqual(PLANTS.peony.look.flowerStyle,'peony','peony keeps its large double flowers, a ball of petals in a cup of guard petals (0.9.204)');
  assertEqual(PLANTS.daylily.look.flowerStyle,'daylily','daylily keeps open six-tepal flowers instead of yucca bells');
  assert(PLANTS.lentenrose.look.floretR>2.5,'hellebore flowers stay visible above the evergreen leaf mound');
  assert(PLANTS.creepingphlox.roles.includes('groundcover')&&PLANTS.creepingphlox.roles.includes('matrix'),
    'creeping phlox stays discoverable as a woodland groundcover matrix');
  assert(PLANTS.foamflower.roles.includes('groundcover')&&PLANTS.foamflower.roles.includes('matrix'),
    'foamflower stays discoverable as a woodland groundcover matrix');
  assertEqual(PLANTS.creepingphlox.zones[0],5,'straight creeping phlox keeps its conservative species hardiness');
  assertEqual(PLANTS.creepingphlox.cv.sherwoodpurple.zones[0],2,'Sherwood Purple keeps its exact colder cultivar range');
  assertEqual(PLANTS.foamflower.zones[0],4,'foamflower keeps its verified species hardiness');
  assert(PLANTS.brunnera.nativeTo.includes('europe')&&PLANTS.brunnera.nativeTo.includes('asia'),
    'brunnera records its trans-Caucasian European and Asian range');
});

test('second-wave perennial staples keep exact lineages, origins, and morphology', () => {
  const expected = {
    bleedingheart:['Lamprocapnos spectabilis','forb'],
    lambsear:['Stachys byzantina','forb'],
    redhotpoker:['Kniphofia hybrids','forb'],
    orientalpoppy:['Papaver orientale','forb'],
    delphinium:['Delphinium hybrids','forb'],
    spikespeedwell:['Veronica spicata','forb'],
    peachbellflower:['Campanula persicifolia','forb'],
    blanketflower:['Gaillardia aristata','forb'],
    arizonasun:["Gaillardia 'Arizona Sun'",'forb'],
    goatsbeard:['Aruncus dioicus','forb'],
    dianaclarelungwort:["Pulmonaria 'Diana Clare'",'forb'],
    blueensignlungwort:["Pulmonaria 'Blue Ensign'",'forb'],
    sissinghurstlungwort:["Pulmonaria 'Sissinghurst White'",'forb'],
  };
  for (const k in expected){
    const P=PLANTS[k];
    assert(P, `${k}: second-wave perennial is missing`);
    assertEqual(P.latin,expected[k][0],`${k}: botanical name`);
    assertEqual(P.type,expected[k][1],`${k}: catalog type`);
    assert(Array.isArray(P.bloomMonths)&&P.bloomMonths.length,`${k}: needs real bloom months`);
  }

  for (const k of ['bleedingheart','lambsear','orientalpoppy','spikespeedwell','peachbellflower','goatsbeard'])
    assert(PLANTS[k].nativeTo.includes('asia'),`${k}: Asian range`);
  for (const k of ['spikespeedwell','peachbellflower','goatsbeard'])
    assert(PLANTS[k].nativeTo.includes('europe'),`${k}: European range`);
  for (const k of ['blanketflower','goatsbeard'])
    assert(PLANTS[k].nativeTo.includes('north-america'),`${k}: North American range`);
  for (const k of ['redhotpoker','delphinium','arizonasun','blueensignlungwort','sissinghurstlungwort']){
    assertEqual(PLANTS[k].provenance,'hybrid',`${k}: hybrid provenance`);
    assertEqual(PLANTS[k].nativeTo.length,0,`${k}: garden hybrid has no wild range`);
  }
  assertEqual(PLANTS.dianaclarelungwort.provenance,'hybrid','Diana Clare keeps its unresolved garden lineage');
  assertEqual(PLANTS.dianaclarelungwort.nativeTo.length,0,'Diana Clare does not inherit a disputed species range');

  const cultivars = {
    bleedingheart:['alba','goldheart'],
    lambsear:['bigears','silvercarpet'],
    redhotpoker:['royalstandard','beessunset','alcazar','timothy','percyspride','icequeen','tawnyking','toffeenosed','littlemaid','papayapopsicle'],
    orientalpoppy:['beautyoflivermere','pattysplum'],
    delphinium:['blackknight','bluebird'],
    spikespeedwell:['glory','icicle','rotfuchs'],
    peachbellflower:['telhambeauty','alba'],
    goatsbeard:['kneiffii'],
  };
  for (const k in cultivars) for (const v of cultivars[k])
    assert(PLANTS[k].cv[v],`${k}.${v}: starter cultivar`);

  assertEqual(PLANTS.bleedingheart.look.archStyle,'bleedingHeart','bleeding heart keeps heart-shaped flowers');
  assertEqual(PLANTS.redhotpoker.look.spikeStyle,'torch','Kniphofia keeps a bicolor torch of hanging tubes');
  assertEqual(PLANTS.delphinium.look.spikeStyle,'delphinium','delphinium keeps an open-floret raceme');
  assertEqual(PLANTS.delphinium.cv.blackknight.latin,'Delphinium Black Knight Group',
    'Black Knight keeps its accepted Pacific-hybrid group identity');
  assertEqual(PLANTS.delphinium.cv.bluebird.latin,"Delphinium 'Blue Bird'",
    'Blue Bird does not inherit the wrong Elatum Group identity');
  assertEqual(PLANTS.peachbellflower.look.spikeStyle,'bell','Campanula keeps pendant open bells');
  assertEqual(PLANTS.orientalpoppy.look.flowerStyle,'poppyBowl','Oriental poppy is a bowl of crinkled petals with basal blotches, not daisy rays');
  assertEqual(PLANTS.lambsear.cv.silvercarpet.look.scapes,0,'Silver Carpet stays effectively non-flowering');
  assert(PLANTS.dianaclarelungwort.look.spots>0&&PLANTS.sissinghurstlungwort.look.spots>0,
    'spotted lungwort foliage stays visually distinct');
  assertEqual(PLANTS.blanketflower.group,'gaillardia','straight and hybrid blanket flowers share a picker');
  assertEqual(PLANTS.arizonasun.group,'gaillardia','Arizona Sun stays a separate exact hybrid in the picker');
  for (const k of ['dianaclarelungwort','blueensignlungwort','sissinghurstlungwort'])
    assertEqual(PLANTS[k].group,'lungwort',`${k}: exact lungwort records share a picker`);
});

test('landscape shrub expansion keeps botanical identity and grouping', () => {
  const expected = {
    ninebark:      ['Physocarpus opulifolius', true],
    redtwig:       ['Cornus sericea', true],
    arrowwood:     ['Viburnum dentatum', true],
    cranberrybush: ['Viburnum opulus var. americanum', true],
    koreanspice:   ['Viburnum carlesii', false],
    doublefile:    ['Viburnum plicatum f. tomentosum', false],
    blackhaw:      ['Viburnum prunifolium', true],
    lilac:         ['Syringa vulgaris', false],
    misskimlilac:  ["Syringa pubescens subsp. patula 'Miss Kim'", false],
    bloomeranglilac:['Syringa \'Penda\'', false],
    japanesespirea:['Spiraea japonica', false],
    bridalwreath:  ['Spiraea x vanhouttei', false],
    winterberry:   ['Ilex verticillata', true],
    chokeberry:    ['Aronia melanocarpa', true],
    inkberry:      ['Ilex glabra', true],
  };
  for (const k in expected){
    const P = PLANTS[k];
    assert(P, `${k}: landscape shrub is missing`);
    assertEqual(P.latin, expected[k][0], `${k}: botanical name`);
    assertEqual(P.type, 'shrub', `${k}: must remain a shrub`);
    assertEqual(P.nativeTo.includes('north-america'), expected[k][1],
      `${k}: native status — the garden exotics must not be sold as North American natives`);
  }
  for (const k of ['arrowwood','cranberrybush','koreanspice','doublefile','blackhaw'])
    assertEqual(PLANTS[k].group, 'viburnum', `${k}: the viburnums share one tray button`);
  for (const k of ['lilac','misskimlilac','bloomeranglilac'])
    assertEqual(PLANTS[k].group, 'lilac', `${k}: the lilacs share one tray button`);
  for (const k of ['japanesespirea','bridalwreath'])
    assertEqual(PLANTS[k].group, 'spirea', `${k}: the spireas share one tray button`);
});

test('high-priority transatlantic shrub gaps are complete and morphology-led', () => {
  const expected=[
    'catawbarhododendron','swampazalea','bonicarose','forsythia','weigela','mockorange','cinquefoil',
    'americanelder','europeanelder','commonwitchhazel','arnoldwitchhazel','summersweet',
    'virginiasweetspire','buttonbush','fothergilla','beautyberry','choisya','japanesecamellia',
    'williamscamellia','skimmia','pieris','blueholly','mountainlaurel','photinia','laurustinus',
    'cherrylaurel','portugueselaurel','hebe','sweetbox',
  ];
  for (const k of expected){
    const P=PLANTS[k];
    assert(P,`${k}: high-priority shrub is missing`);
    assertEqual(P.type,'shrub',`${k}: catalog type`);
    assertEqual(P.form,'bush',`${k}: shared woody shrub renderer`);
    assert(P.look&&P.look.art2,`${k}: authored morphology is required`);
    assert(P.heightIn>0&&P.spread>0&&P.grow>0,`${k}: real woody size data`);
  }
  const styles=new Set(expected.map(k=>PLANTS[k].look.bloomStyle).filter(Boolean));
  for (const style of ['bareStem','truss','rose','stemAxil','looseCluster','scattered','cyme',
    'raceme','droopingRaceme','bottlebrush','globe','pendantRaceme','shortSpike'])
    assert(styles.has(style),`shared shrub morphology includes ${style}`);
  assertEqual(PLANTS.beautyberry.look.seedAlong,true,'beautyberry fruits in collars along its stems');
  assertEqual(PLANTS.photinia.look.newGrowth,'#c33d36','Red Robin carries a red shoot-tip cue');
  assertEqual(PLANTS.pieris.look.habit,'layered','pieris retains layered evergreen architecture');
  assertEqual(PLANTS.americanelder.look.compound,'pinnate','elderberry does not render as simple-leaved viburnum');
});

test('new shrubs have a restrained set of size- or appearance-distinct cultivars', () => {
  const expected={
    forsythia:'courtasol', weigela:'alexandra', mockorange:'snowbelle', cinquefoil:'abbotswood',
    europeanelder:'eva', commonwitchhazel:'littlesuzie', summersweet:'hummingbird',
    virginiasweetspire:'sprich', buttonbush:'smcoss', fothergilla:'bluemist', choisya:'londaz',
    japanesecamellia:'nucciosgem', skimmia:'temptation', pieris:'cavatine',
    mountainlaurel:'minuet', laurustinus:'eveprice', cherrylaurel:'ottoluyken',
    hebe:'andersoniivariegata',
  };
  for (const [k,v] of Object.entries(expected)){
    const C=PLANTS[k]&&PLANTS[k].cv&&PLANTS[k].cv[v];
    assert(C,`${k}.${v}: curated cultivar is missing`);
    assert(C.heightIn>0&&C.spread>0,`${k}.${v}: exact mature size`);
  }
  assert(PLANTS.littleredrobinphotinia,'Little Red Robin stays a standalone exact cultivar record');
  assertEqual(PLANTS.littleredrobinphotinia.group,'photinia','both exact photinia cultivars share one tray family');
  assertEqual(PLANTS.mockorange.cv.snowbelle.provenance,'hybrid','Snowbelle does not inherit a species range');
  assertEqual(PLANTS.mockorange.cv.snowbelle.nativeTo.length,0,'Snowbelle has no wild native range');
  assertEqual(PLANTS.choisya.cv.londaz.provenance,'hybrid','White Dazzler records its hybrid parentage');
  assertEqual(PLANTS.choisya.cv.londaz.nativeTo.length,0,'White Dazzler has no wild native range');
});

test('audited shrub sizes pin the former inheritance errors', () => {
  const size=(k,v)=>{ const P=v?PLANTS[k].cv[v]:PLANTS[k]; return [P.heightIn,P.spread]; };
  assertEqual(size('ninebark','summerwine').join(','),'60,60','Summer Wine mature size');
  assertEqual(size('smokebush').join(','),'144,144','straight smokebush mature size');
  assertEqual(size('smokebush','younglady').join(','),'60,60','Young Lady mature size');
  assertEqual(size('panniclehydrangea').join(','),'120,96','panicle hydrangea species size');
  assertEqual(size('panniclehydrangea','bobo').join(','),'34,42','Bobo mature size');
  assertEqual(size('oakleafhydrangea').join(','),'84,84','oakleaf hydrangea species size');
  assertEqual(size('oakleafhydrangea','peewee').join(','),'42,36','Pee Wee mature size');
});

test('the ninebarks are sourced, sized, and found by their trade and registered names', () => {
  /* 0.9.170, docs/plant-data/ninebark-sources.json: MBG Plant Finder and Proven
     Winners. Height x spread in inches and USDA zones, as each source gives them. */
  const want={
    diabolo:[96,96,'3-7'], summerwine:[60,60,'3-8'], summerwineblack:[66,66,'3-7'], summerwinerose:[78,78,'3-7'],
    tinywine:[48,42,'3-8'], littledevil:[48,48,'3-7'], panther:[54,30,'3-8'], ladyinred:[48,54,'2-8'],
    gingerwine:[66,66,'3-7'], centerglow:[84,84,'3-7'], coppertina:[84,84,'3-7'], amberjubilee:[66,48,'2-8'],
    dartsgold:[60,60,'3-7'], lemoncandy:[30,36,'2-8'], nanus:[24,30,'2-8'],
  };
  // the cultivar over its species, as plantDef merges it (this file loads the data alone)
  const plantDef=(k,v)=>{ const B=PLANTS[k], C=B.cv[v]||{}, sea={};
    for (const t of SEASON_KEYS) sea[t]=Object.assign({},B.sea[t]||{},(C.sea||{})[t]||{});
    return Object.assign({},B,C,{look:Object.assign({},B.look,C.look||{}),sea}); };
  assertEqual(Object.keys(PLANTS.ninebark.cv).sort().join(','),Object.keys(want).sort().join(','),'the ninebark choices');
  assertEqual(PLANTS.ninebark.zones.join('-'),'2-8','the species is hardy to zone 2 (MBG)');
  for (const [v,[h,w,z]] of Object.entries(want)){
    const P=plantDef('ninebark',v);
    assertEqual(P.heightIn+'x'+P.spread,h+'x'+w,`${v}: size`);
    assertEqual(P.zones.join('-'),z,`${v}: zones`);
    assert(P.space<=P.spread, `${v}: spacing within its spread`);
    assertEqual(P.look.bloomStyle,'corymb',`${v}: corymbs along the canes`);
    assertEqual(P.look.seedStyle,'follicles',`${v}: then pods`);
    for (const s of ['Summer','Fall']) assert(P.sea[s].seed,`${v}: pods in ${s}`);
  }
  // a trade name is the name, the registered cultivar a synonym, so either is found
  const syn=v=>(PLANTS.ninebark.cv[v].synonyms||[]).join('|');
  assert(/'Seward'/.test(syn('summerwine')) && /'Jefam'/.test(syn('amberjubilee')) && /'Donna May'/.test(syn('littledevil')), 'Summer Wine, Amber Jubilee and Little Devil carry their cultivar names');
  assert(/'Mindia'/.test(syn('coppertina')) && /Diable D'Or/.test(syn('coppertina')), "Coppertina is 'Mindia', Diable D'Or in Europe");
  assert(/Ruby Spice/.test(syn('ladyinred')), "'Lady in Red' is sold as Ruby Spice");
  for (const v of ['summerwine','amberjubilee','coppertina','tinywine','gingerwine'])
    assert(!/^'/.test(PLANTS.ninebark.cv[v].name), `${v}: a trade name is not quoted`);
  // what the photographs show: Amber Jubilee is gold-green with orange tips and purple in fall
  const rgb=c=>{ const n=parseInt(c.slice(1),16); return [n>>16&255,n>>8&255,n&255]; };
  const aj=plantDef('ninebark','amberjubilee'), [r,g,b]=rgb(aj.sea.Summer.fol), [fr,fg,fb]=rgb(aj.sea.Fall.fol);
  assert(r>120 && g>120 && b<90, 'Amber Jubilee is gold-green in summer, not olive drab');
  assert(fb>fg && fr>fg, 'and purple in fall');
  assert(aj.look.newGrowth && aj.look.habit==='upright', 'upright, with orange new growth');
  // Summer Wine is near-black wine red, its flowers pinkish
  const sw=plantDef('ninebark','summerwine'), [sr,sg,sb]=rgb(sw.sea.Summer.fol), [br,bg]=rgb(sw.sea.Summer.bloom);
  assert(sr+sg+sb<240 && sr>sb, 'Summer Wine is a dark wine red');
  assert(br>bg+8, 'with pinkish-white flowers');
});

test('new shrub ranges and horticultural provenance remain relational', () => {
  for (const k of ['catawbarhododendron','swampazalea','americanelder','commonwitchhazel',
    'summersweet','virginiasweetspire','buttonbush','fothergilla','beautyberry','mountainlaurel'])
    assert(PLANTS[k].nativeTo.includes('north-america'),`${k}: North American range`);
  for (const k of ['bonicarose','forsythia','arnoldwitchhazel','williamscamellia','blueholly','photinia','hebe']){
    assertEqual(PLANTS[k].provenance,'hybrid',`${k}: garden hybrid provenance`);
    assertEqual(PLANTS[k].nativeTo.length,0,`${k}: garden hybrid has no wild native range`);
  }
  assert(['north-america','europe','asia'].every(r=>PLANTS.cinquefoil.nativeTo.includes(r)),'cinquefoil records its circumboreal range');
  assert(['europe','asia'].every(r=>PLANTS.cherrylaurel.nativeTo.includes(r)),'cherry laurel records Europe and Asia');
  assert(['europe','africa'].every(r=>PLANTS.laurustinus.nativeTo.includes(r)),'laurustinus records Europe and North Africa');
  assert(PLANTS.choisya.nativeTo.includes('north-america')&&PLANTS.choisya.nativeTo.includes('central-america'),'Choisya records Mexico within both broad origin views');
});

/* Months -> the season slot the renderer would have to paint for that bloom to
   show up in the garden.  Bloom Calendar columns are real calendar months. */
const BLOOM_MONTH_SEASON = {
  3:'Spring',  4:'Spring',  5:'Spring',
  6:'Summer',  7:'Summer',  8:'Summer',
  9:'Fall',   10:'Fall',   11:'Fall',
  12:'Winter', 1:'Winter',  2:'Winter',
};
/* Every species with bloom months must paint a bloom colour in a matching
   season, or the Bloom Calendar promises a flower the garden never renders.
   (The four grasses/sedges that once painted only a `seed` seedhead —
   bluegrama, northernseaoats, graysedge, mountainsedge — have since been
   fixed, so this contract now covers the whole catalog with no exceptions.) */

test('requested perennial gaps keep exact taxa, lineage and grouping', () => {
  const expected = {
    easternbluestar:['Amsonia tabernaemontana','amsonia'],
    fringedbluestar:['Amsonia ciliata','amsonia'],
    scarletbeebalm:['Monarda didyma','monarda'],
    easternbeebalm:['Monarda bradburiana','monarda'],
    lemonbeebalm:['Monarda citriodora','monarda'],
    giantironweed:['Vernonia gigantea subsp. gigantea','ironweed'],
    narrowleafironweed:['Vernonia lettermannii','ironweed'],
    swansongironweed:["Vernonia 'Summer's Swan Song'",'ironweed'],
    bigflowertickseed:['Coreopsis grandiflora','coreopsis'],
  };
  for (const [key,[latin,group]] of Object.entries(expected)){
    const P = PLANTS[key];
    assert(P, `${key}: requested species missing`);
    assertEqual(P.latin,latin,`${key}: exact Latin`);
    assertEqual(P.group,group,`${key}: joins the existing family card`);
    assert(Array.isArray(P.bloomMonths) && P.bloomMonths.length,`${key}: needs calendar months`);
  }
  // Amsonia illustris IS A. tabernaemontana var. illustris. It was already in
  // the catalog under its accepted name, so the request for the variety is a
  // synonym to index, never a second base record for one taxon.
  assert((PLANTS.ozarkamsonia.synonyms||[]).includes('Amsonia tabernaemontana var. illustris'),
    'Ozark bluestar indexes the tabernaemontana varietal synonym');
  assertEqual(PLANTS.ozarkamsonia.latin,'Amsonia illustris','accepted name stays canonical');

  // Bradbury's is the early bee balm and the whole reason to grow it; if it
  // ever shares fistulosa's window the group has lost its sequence.
  assert(Math.min(...PLANTS.easternbeebalm.bloomMonths) < Math.min(...PLANTS.monarda.bloomMonths),
    'eastern bee balm opens before wild bergamot');
  // Lettermann's ironweed is the fine-textured one: it must not inherit the
  // prairie species' coarse leaf or there is no reason for it to exist.
  assert(PLANTS.narrowleafironweed.look.leaves > PLANTS.prairieironweed.look.leaves * 2 &&
         PLANTS.narrowleafironweed.look.leafW < PLANTS.prairieironweed.look.leafW * 0.5,
    'narrowleaf ironweed keeps its threadleaf foliage');
  assert(PLANTS.giantironweed.h > PLANTS.narrowleafironweed.h * 2,
    'giant ironweed towers over the narrowleaf one');
});

test('named hybrids among the new perennials never claim a wild range', () => {
  const hybrids = [['swansongironweed',null],['echinacea','tikitorch'],
                   ['echinacea','cheyennespirit'],['scarletbeebalm','marshallsdelight'],
                   ['japanesepaintedfern','ghost']];
  for (const [s,v] of hybrids){
    const D = v ? PLANTS[s].cv[v] : PLANTS[s];
    assert(D, `${s}|${v}: missing`);
    assertEqual(D.provenance,'hybrid',`${s}|${v}: hybrid lineage`);
    assertEqual(D.nativeTo.length,0,`${s}|${v}: no asserted wild range`);
  }
  // The straight species around them must NOT get swept up in that.
  assertEqual(PLANTS.narrowleafironweed.provenance,'species','Lettermann is a straight species');
  assert(PLANTS.narrowleafironweed.nativeTo.includes('north-america'),'and a North American native');
  // Orange coneflowers are garden hybrids, so they must carry their own Latin
  // rather than inheriting E. purpurea from the base record.
  for (const v of ['tikitorch','cheyennespirit'])
    assert(PLANTS.echinacea.cv[v].latin && PLANTS.echinacea.cv[v].latin !== PLANTS.echinacea.latin,
      `${v}: hybrid coneflower states its own name`);
});

test('the fern cabinet is data-driven, not one plant in many colours', () => {
  const ferns = keys.filter(k => PLANTS[k].form === 'fern');
  assert(ferns.length >= 18, `only ${ferns.length} ferns`);
  for (const k of ferns){
    const P = PLANTS[k];
    assertEqual(P.type,'forb',`${k}: ferns are forbs`);
    assertEqual(P.sun,'part',`${k}: ferns belong to the shade category`);
    assert(P.look && P.look.art2,`${k}: fern needs the ART2 look`);
    assert(!P.bloomMonths,`${k}: ferns do not flower`);
  }
  // The renderer knobs only earn their place if the species actually differ.
  // Two fronds-and-cut signatures colliding means a species was authored by
  // copying another and changing the colour, which is the thing this replaced.
  const sig = new Map();
  for (const k of ferns){
    const L = P => [P.frondStyle||'pinnate',P.fronds||9,P.spread||1.9,P.arch||0.55,P.reach||0.8,
                    P.pairs||16,P.bladeShape||'lance',P.bladeW||0.2,P.cut||0,P.gap||0.2,P.pinnaW||1.1].join('/');
    const s = L(PLANTS[k].look);
    assert(!sig.has(s),`${k}: identical frond geometry to ${sig.get(s)}`);
    sig.set(s,k);
  }
  // Architecture the knobs exist to express, pinned by the species that need it.
  assertEqual(PLANTS.hartstonguefern.look.frondStyle,'strap',"hart's tongue is undivided");
  assertEqual(PLANTS.newyorkfern.look.bladeShape,'both','New York fern tapers at both ends');
  assertEqual(PLANTS.ostrichfern.look.bladeShape,'oblance','an ostrich fern frond is widest near its top');
  assertEqual(PLANTS.sensitivefern.look.bladeShape,'deltoid','a sensitive fern frond is a triangle');
  assert(PLANTS.maidenhairfern.look.frondStyle==='pedate' && PLANTS.maidenhairfern.look.stipe,
    'maidenhair is a flat fan on a dark wiry stipe');
  // Every fern but the undivided hart's tongue draws a leafy blade (0.9.103): the
  // ellipse pairs on a stick it replaced read as a fishbone in every species.
  for (const k of ferns)
    assert(['blade','pedate','strap'].includes(PLANTS[k].look.frondStyle),
      `${k}: draws its fronds as blades, a horseshoe or straps, not the old fishbone`);
  assertEqual(PLANTS.cinnamonfern.look.fertileStyle,'spike','cinnamon fern has its cinnamon clubs');
  assertEqual(PLANTS.sensitivefern.look.fertileStyle,'bead','sensitive fern keeps its bead sticks');
  // A fertile treatment draws from sea.seed, so authoring one without a seed
  // colour is a knob that silently does nothing.
  for (const k of ferns){
    const L = PLANTS[k].look;
    if (!L.fertileStyle) continue;
    const S = PLANTS[k].sea;
    assert(SEASON_KEYS.some(s => S[s] && S[s].seed),
      `${k}: declares fertileStyle but no season gives it a seed colour`);
  }
});

test('evergreen ferns hold winter foliage and deciduous ones hold structure', () => {
  // Winter must show what the plant really holds. For a fern that means either
  // evergreen fronds or the persistent fertile fronds of the two species that
  // keep them through winter.
  const evergreen = ['christmasfern','marginalwoodfern','autumnfern','malefern',
                     'softshieldfern','hartstonguefern','hollyfern'];
  for (const k of evergreen)
    assert(PLANTS[k].sea.Winter && PLANTS[k].sea.Winter.fol,`${k}: evergreen fern needs winter foliage`);
  const structural = ['ostrichfern','sensitivefern'];
  for (const k of structural){
    assert(PLANTS[k].sea.Winter && PLANTS[k].sea.Winter.seed,`${k}: needs its winter fertile structure`);
    assert(PLANTS[k].look.fertileStyle,`${k}: and a treatment to draw it with`);
  }
  // The Osmundas carry their fertile parts in spring and early summer and they
  // wither: cinnamon fern's clubs, royal fern's tassels, interrupted fern's
  // middle leaflets. Drawn standing in winter they were a plant that is not there
  // (0.9.103), so each dies down and draws nothing.
  for (const k of ['cinnamonfern','royalfern','interruptedfern']){
    const S = PLANTS[k].sea;
    assert(S.Spring.seed, `${k}: fertile in spring`);
    assert(!S.Fall.seed && !(S.Winter && (S.Winter.seed || S.Winter.fol)), `${k}: nothing fertile stands in fall or winter`);
    assert(PLANTS[k].look.dormantWhenBare, `${k}: and an empty winter draws nothing`);
  }
});
test('every species blooming in the calendar also blooms in a season slot', () => {
  for (const k of keys){
    const P = PLANTS[k];
    if (!Array.isArray(P.bloomMonths) || !P.bloomMonths.length) continue;
    const want = [...new Set(P.bloomMonths.map(m => BLOOM_MONTH_SEASON[m]))];
    const painted = want.filter(s => P.sea && P.sea[s] && P.sea[s].bloom);
    assert(painted.length,
      `${k}: blooms in months [${P.bloomMonths}] but no bloom colour in sea.${want.join('/')} — ` +
      `the calendar promises a flower the garden never shows`);
  }
});

test('winter-stem shrubs declare a twig colour', () => {
  const hex = c => ({ r:parseInt(c.slice(1,3),16), g:parseInt(c.slice(3,5),16), b:parseInt(c.slice(5,7),16) });
  const speciesTwig = PLANTS.redtwig.sea.Winter.twig;
  assert(typeof speciesTwig === 'string' && speciesTwig[0] === '#',
    'red-twig dogwood needs a winter twig colour — bare red stems are the whole reason to plant it');
  const yellowTwig = PLANTS.redtwig.cv.flaviramea.sea.Winter.twig;
  assert(typeof yellowTwig === 'string' && yellowTwig[0] === '#',
    "'Flaviramea' needs its own winter twig colour");
  assert(yellowTwig !== speciesTwig, "'Flaviramea' must not inherit the species red");
  const sp = hex(speciesTwig), fl = hex(yellowTwig);
  assert(fl.g - fl.b > 60, `'Flaviramea' should read yellow, not red (${yellowTwig})`);
  assert(sp.g - sp.b < 40, `the straight species should read red, not yellow (${speciesTwig})`);
  assert(fl.g > sp.g + 60, 'the yellow-twig should be visibly lighter-stemmed than the red-twig');
  const ninebarkTwig = Object.values(PLANTS.ninebark.sea).map(s => s.twig).filter(Boolean);
  assert(ninebarkTwig.length, 'ninebark needs a twig colour for its peeling winter bark');
});

test('clipped evergreen shrubs do not claim a bloom in the calendar', () => {
  const clipped = keys.filter(k => PLANTS[k].look && PLANTS[k].look.clip);
  assert(clipped.length >= 9, `expected the clipped evergreens, got ${clipped.length}`);
  for (const k of ['inkberry','boxwoodround','yewlow'])
    assert(clipped.includes(k), `${k}: should be a clipped evergreen`);
  for (const k of clipped)
    assert(!PLANTS[k].bloomMonths,
      `${k}: clipped evergreens have no bloom pass in the renderer, so they must not list bloom months`);
});

/* ---------- Wikipedia references ---------- */

test('every species carries a Wikipedia article, and every one is well formed', () => {
  /* Resolved and verified against the API by dev/wikipedia-links.js, never
     built from `latin` — roughly one species in ten has no article under its
     own binomial. Cultivars and Groups have none at all, reclassified taxa are
     filed under a newer genus (Calylophus berlandieri -> Oenothera
     berlandieri), and a genus that doubles as a given name resolves to a
     disambiguation page (Rosa -> Rose, Veronica -> Veronica (plant)). This
     pins the SHAPE; only the tool can re-check that the articles still exist. */
  const missing = [], malformed = [];
  for (const k of keys){
    const links = PLANTS[k].externalLinks;
    const url = links && links.wikipedia;
    if (!url){ missing.push(k); continue; }
    const m = /^https:\/\/en\.wikipedia\.org\/wiki\/(\S+)$/.exec(url);
    if (!m){ malformed.push(`${k}: ${url}`); continue; }
    const title = m[1];
    if (title.length < 3) malformed.push(`${k}: article title too short (${title})`);
    // A raw space would break the link; the table stores titles and the loop
    // that copies it over PLANTS is the only place that encodes them.
    if (/\s/.test(title)) malformed.push(`${k}: unencoded space in ${title}`);
  }
  assert(!malformed.length, 'malformed Wikipedia links:\n  ' + malformed.join('\n  '));
  assert(!missing.length,
    `${missing.length} species have no Wikipedia article: ${missing.slice(0, 8).join(', ')}` +
    ' - run `node dev/wikipedia-links.js --write`');
});

test('the article table has no entry for a species that no longer exists', () => {
  /* Same failure BLOOM_MONTHS can have: a key that was renamed or removed
     leaves a row behind that silently does nothing, and the next reader
     assumes the plant is covered. */
  const table = typeof WIKIPEDIA_ARTICLES !== 'undefined' ? WIKIPEDIA_ARTICLES : null;
  assert(table, 'plants.js defines WIKIPEDIA_ARTICLES');
  const orphans = Object.keys(table).filter(k => !PLANTS[k]);
  assert(!orphans.length, `WIKIPEDIA_ARTICLES has rows for unknown species: ${orphans.join(', ')}`);
  for (const [k, title] of Object.entries(table)){
    assert(typeof title === 'string' && title.trim().length >= 3,
      `${k}: article title is not a usable string`);
    assert(!/^https?:/.test(title),
      `${k}: store the article TITLE, not a URL - the loop builds the URL`);
  }
});


test('audit additions preserve exact identities, native ranges and seasonal distinctions', () => {
  const expected={wildstrawberry:['Fragaria virginiana','north-america','4,5'],spicebush:['Lindera benzoin','north-america','3,4'],bunchberry:['Cornus canadensis','north-america,asia','5,6,7'],pricklyrose:['Rosa acicularis','north-america,europe,asia','5,6,7'],woollygeranium:['Geranium erianthum','north-america,asia','5,6,7']};
  for(const [key,[latin,range,months]] of Object.entries(expected)){
    const P=PLANTS[key];assertEqual(P.latin,latin,key+' identity');
    assertEqual(P.nativeTo.join(','),range,key+' native range');
    assertEqual(P.provenance,'species',key+' straight species');
    assertEqual(P.bloomMonths.join(','),months,key+' authored calendar');
    assert(P.heightIn>0,key+' real height');
  }
  for(const key of ['wildstrawberry','spicebush','bunchberry']){
    assert(!PLANTS[key].sea.Winter.seed,key+' no guaranteed winter berries');
    assert(!PLANTS[key].sea.Spring.seed,key+' no spring ripe fruit');
  }
  assert(PLANTS.pricklyrose.sea.Winter.seed,'rose may retain hips');
  assert(!PLANTS.pricklyrose.sea.Fall.bloom,'rose is not a repeat-flowering cultivar');
  assert(PLANTS.woollygeranium.blurb.includes('provisional'),'uncertain zones visible to gardeners');
  assert(PLANTS.spicebush.blurb.includes('male pollinizer'),'fruit pollination requirement visible');
});

// Herbaceous heightIn backfill, sedges (2026-10-29): every sedge now states a
// sourced typical height in flower; `h` is unchanged. A cultivar that is
// shorter than its species states its own, or the card quotes the species'.
test('sedges carry a real height, and shorter cultivars state their own', () => {
  for (const k of keys) if (PLANTS[k].type === 'sedge')
    assert(typeof PLANTS[k].heightIn === 'number' && PLANTS[k].heightIn > 0, `${k}: sedge needs heightIn`);
  assertEqual(PLANTS.lakesedge.heightIn, 42, 'lake sedge heightIn');
  assertEqual(PLANTS.pennsedge.heightIn, 8, 'Pennsylvania sedge heightIn');
  assertEqual(PLANTS.palmsedge.cv.oehme.heightIn, 24, "'Oehme' states its own height");
});

// Herbaceous heightIn backfill, water plants and single bulbs (2026-10-30):
// every water plant and every bulb with no cultivars states a sourced typical
// height in flower; `h` is unchanged. Bulb families with cultivars are left
// until each cultivar can state its own.
test('water plants and cultivar-free bulbs carry a real height', () => {
  for (const k of keys) {
    const P = PLANTS[k];
    if (P.type === 'water' || (P.type === 'bulb' && !P.cv))
      assert(typeof P.heightIn === 'number' && P.heightIn > 0, `${k}: needs heightIn`);
  }
  assertEqual(PLANTS.fragrantwaterlily.heightIn, 4, 'water lily floats');
  assertEqual(PLANTS.liliumsuperbum.heightIn, 72, "Turk's-cap lily heightIn");
  // since 0.9.124 a bulb's h is set to draw it at its heightIn (the bulb audit's own test)
  assertEqual(PLANTS.alliumGlobemaster.heightIn, 30, 'Globemaster heightIn (MBG 1.5-2.5 ft, DutchGrown 36 in)');
});

// Herbaceous heightIn backfill, prairie forbs (2026-11-02): the milkweeds,
// blazing stars, sunflowers, ironweeds, prairie coneflowers and clovers state a
// sourced typical height in flower; `h` is unchanged.
test('prairie forbs carry a real height in flower', () => {
  const ks = ['butterfly','swampmilkweed','prairiemilkweed','commonmilkweed','showymilkweed','whorledmilkweed','greenmilkweed','antelopehorns',
    'liatris','liatrispycnostachya','liatriscylindracea','willowsunflower','maximiliansunflower','sawtoothsunflower','stiffsunflower','ashysunflower','woodlandsunflower',
    'prairieironweed','baldwinsironweed','giantironweed','swansongironweed','pallida','topeka','angustifolia','paradoxa','purpleprairieclover','whiteprairieclover',
    'prairiedock','grayheadedconeflower','mexicanhat','goldenalexander','heartleafalexander','lanceleaf','talltickseed','rudbeckiatriloba','rudbeckiamaxima','falsesunflower','rattlesnake'];
  for (const k of ks) assert(typeof PLANTS[k].heightIn === 'number' && PLANTS[k].heightIn > 0, `${k}: needs heightIn`);
  assertEqual(PLANTS.prairiedock.heightIn, 96, 'prairie dock flower stalk');
  assertEqual(PLANTS.liatris.heightIn, 18, 'dotted blazing star');
  assertEqual(PLANTS.swansongironweed.heightIn, 36, "'Summer's Swan Song' is the compact ironweed");
});

// Herbaceous heightIn backfill, Southwest/desert forbs (2026-11-03): typical
// height in flower, except agaves and sotol, which state the rosette (their
// stalk is rare or monocarpic). `h` is unchanged.
test('Southwest and desert forbs carry a real height', () => {
  const ks = ['redyucca','sotol','ocotillo','parryagave','havardagave','blackfootdaisy','fournervedaisy','desertmarigold','chocolateflower',
    'parrypenstemon','palmerpenstemon','greggmistflower','mealycupsage','autumnsage','pitchersage','desertglobemallow','scarletglobemallow',
    'prairieverbena','prairiezinnia','desertzinnia','tuftedprimrose','berlandiersundrops','engelmanndaisy','eatonpenstemon','desertpenstemon',
    'pineleafpenstemon','wrightbuckwheat'];
  for (const k of ks) assert(typeof PLANTS[k].heightIn === 'number' && PLANTS[k].heightIn > 0, `${k}: needs heightIn`);
  assertEqual(PLANTS.parryagave.heightIn, 24, 'agave is the rosette, not the once-in-a-lifetime stalk');
  assertEqual(PLANTS.ocotillo.heightIn, 180, 'ocotillo canes, about 15 ft');
  assertEqual(PLANTS.palmerpenstemon.heightIn, 54, "Palmer's penstemon flower stalks");
});
test('the pussytoes are in, as reviewed, with their sources', () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/pussytoes-sources.json'));
  assertEqual(doc.plants.length,5,'five pussytoes');
  for (const row of doc.plants){
    const P=PLANTS[row.suggestedKey], R=row.proposed;
    assert(P,row.suggestedKey+': missing species');
    for (const f of ['name','latin','type','form','heightIn','spread','space','sun','moist','phen','provenance'])
      assertEqual(P[f],R[f],row.suggestedKey+': reviewed '+f);
    assertEqual(P.zones.join(','),R.zones.join(','),row.suggestedKey+': reviewed zones');
    assertEqual(P.nativeTo.join(','),R.nativeTo.join(','),row.suggestedKey+': reviewed range');
    assertEqual(P.bloomMonths.join(','),R.bloomMonths.join(','),row.suggestedKey+': reviewed bloom months');
    assert(row.sources.length>=2,row.suggestedKey+': read against two sources at least');
    row.sources.forEach(u=>assert(/^https?:\/\//.test(u),row.suggestedKey+': source is a URL'));
    assert(row.estimates&&row.estimates.heightIn&&row.estimates.spread&&row.estimates.zones,row.suggestedKey+': says how its size and zones were chosen');
    assertEqual(P.group,'pussytoes',row.suggestedKey+': on the Pussytoes card');
    assert(P.blurb&&P.blurb.length>60,row.suggestedKey+': says something');
  }
  for (const c of doc.cultivars){
    const [k,v]=c.ref.split('|');
    assert(PLANTS[k].cv&&PLANTS[k].cv[v],c.ref+': cultivar exists');
    assertEqual(PLANTS[k].cv[v].latin,c.latin,c.ref+': reviewed name');
  }
  // mountain everlasting is Europe's: in North America only on the Aleutians
  assert(!PLANTS.mountaineverlasting.nativeTo.includes('north-america'),'mountain everlasting is Eurasian');
  assertEqual(PLANTS.mountaineverlasting.cv.rubra.provenance,'selection',"'Rubra' is a selection");
});

// The 0.9.124 bulb audit: heights from Missouri Botanical Garden's Plant Finder and
// bulb growers, sixteen bulbs the catalog lacked, and look-alike cultivars folded.
test('the 0.9.124 bulb additions carry their sourced identities', () => {
  const add={
    scillasiberica:['Scilla siberica','spike',[3,4],'europe,asia',5],
    glorysnow:['Scilla forbesii','spike',[3,4],'asia',6],
    irisreticulata:['Iris reticulata','iris',[3],'asia',5],
    crocusvernus:['Crocus vernus','bulbcup',[3,4],'europe',5],
    crocusspeciosus:['Crocus speciosus','bulbcup',[9,10],'europe,asia',5],
    muscarilatifolium:['Muscari latifolium','spike',[4],'asia',8],
    tulipsylvestris:['Tulipa sylvestris','bulbcup',[4,5],'europe,africa,asia',14],
    crownimperial:['Fritillaria imperialis','martagon',[4,5],'asia',42],
    springbeauty:['Claytonia virginica','cone',[4],'north-america',7],
    liliumregale:['Lilium regale','martagon',[7],'asia',48],
    orientallily:['Lilium Oriental Group','martagon',[7,8],'',42],
    asiaticlily:['Lilium Asiatic Group','martagon',[6,7],'',30],
    lycorisradiata:['Lycoris radiata','martagon',[9,10],'asia',20],
    alliummoly:['Allium moly','globe',[5,6],'europe',12],
    alliumschubertii:['Allium schubertii','globe',[5,6],'asia',18],
    crocosmia:["Crocosmia 'Lucifer'",'spike',[7,8],'',36],
  };
  for (const [k,[latin,form,months,range,height]] of Object.entries(add)){
    const P=PLANTS[k];
    assert(P,k+': missing');
    assertEqual(P.latin,latin,k+': botanical name');
    assertEqual(P.form,form,k+': drawing form');
    assertEqual(P.type,'bulb',k+': in the bulb layer');
    assertEqual(JSON.stringify(P.bloomMonths),JSON.stringify(months),k+': bloom months');
    assertEqual(P.nativeTo.join(','),range,k+': native range');
    assertEqual(P.heightIn,height,k+': sourced height');
    assert(WIKIPEDIA_ARTICLES[k],k+': a Learn more article');
  }
  for (const k of ['orientallily','asiaticlily','crocosmia']) assertEqual(PLANTS[k].provenance,'hybrid',k+': a garden hybrid');
  for (const [k,v] of [['daffodil','jetfire'],['daffodil','salome'],['daffodil','tahiti'],['irisreticulata','katharineHodgkin']]){
    assertEqual(PLANTS[k].cv[v].provenance,'hybrid',k+':'+v+': hybrid');
    assertEqual(PLANTS[k].cv[v].nativeTo.length,0,k+':'+v+': no wild range');
  }
  assertEqual(PLANTS.springbeauty.provenance,'species','spring beauty is the wild species');
  // a crown imperial and a lily are now in families of their kind
  for (const k of ['claudeshride','michiganlily','liliummartagon','liliumsuperbum','liliumregale','orientallily','asiaticlily'])
    assertEqual(PLANTS[k].group,'lily',k+': in the lily family');
  for (const k of ['crocus','crocuschrysanthus','crocusvernus','crocusspeciosus']) assertEqual(PLANTS[k].group,'crocus',k+': a crocus');
});

test('the folded bulb look-alikes open as the choice they looked like', () => {
  const folded={
    'daffodil|kingalfred':['daffodil','dutchmaster'], 'daffodil|carlton':['daffodil','dutchmaster'],
    'crocus|barrspurple':['crocus','rubygiant'], 'crocus|whitewellpurple':['crocus','rubygiant'],
    'snowdrop|atkinsii':['snowdrop','sArnott'], 'camassialeichtlinii|caerulea':['camassialeichtlinii',null],
    'anemoneblanda|blueShades':['anemoneblanda',null], 'ipheion|wisleyBlue':['ipheion','rolfFiedler'],
    // not a look-alike: 'Blue Melody' is a selection of common camas
    'camassialeichtlinii|blueMelody':['camassiaquamash','blueMelody'],
  };
  for (const [from,[s,v]] of Object.entries(folded)){
    const [fs,fv]=from.split('|');
    assertEqual((PLANTS[fs].cv||{})[fv],undefined,from+': no longer a choice');
    const ref=canonicalPlantRef(fs,fv);
    assertEqual(ref.s,s,from+': species');
    assertEqual(ref.v,v,from+': choice');
    assert(PLANTS[s]&&(v===null||PLANTS[s].cv[v]),from+': opens as a choice that exists');
  }
  assertEqual(PLANTS.camassiaquamash.heightIn,15,'common camas: John Scheepers 15 in');
});

// The 0.9.124 audit's "Not done" (0.9.136): the bulbs it listed as missing, and
// the heights it had estimated, now read from a source.
test('the 0.9.136 bulb additions carry their sourced identities', () => {
  const add={
    poppyanemone:['Anemone coronaria','cone',[4,5],'europe,africa,asia',10,[7,10]],
    persianlily:['Fritillaria persica','spike',[4,5],'asia',30,[5,8]],
    foxtaillily:['Eremurus stenophyllus','spike',[6],'asia',48,[5,8]],
    byzantineglad:['Gladiolus communis subsp. byzantinus','spike',[5,6],'europe,africa',20,[6,10]],
    cyclamencoum:['Cyclamen coum','cone',[2,3],'europe,asia',4,[5,8]],
    canadalily:['Lilium canadense','martagon',[6,7],'north-america',48,[3,8]],
    woodlily:['Lilium philadelphicum','martagon',[7,8],'north-america',24,[3,7]],
  };
  for (const [k,[latin,form,months,range,height,zones]] of Object.entries(add)){
    const P=PLANTS[k];
    assert(P,k+': missing');
    assertEqual(P.latin,latin,k+': botanical name');
    assertEqual(P.form,form,k+': drawing form');
    assertEqual(P.type,'bulb',k+': in the bulb layer');
    assertEqual(JSON.stringify(P.bloomMonths),JSON.stringify(months),k+': bloom months');
    assertEqual(P.nativeTo.join(','),range,k+': native range');
    assertEqual(P.provenance,'species',k+': the wild species');
    assertEqual(P.heightIn,height,k+': sourced height');
    assertEqual(JSON.stringify(P.zones),JSON.stringify(zones),k+': zones');
    assert(WIKIPEDIA_ARTICLES[k],k+': a Learn more article');
  }
  // the two native lilies: a nodding candelabra over whorls, and an upturned cup
  assertEqual(PLANTS.canadalily.look.lilyStyle,'nodding','Canada lily nods');
  assert(PLANTS.canadalily.look.leafWhorls>=4,'Canada lily: leaves in whorls up the stem');
  assertEqual(PLANTS.woodlily.look.lilyStyle,'bowl','wood lily faces up');
  assertEqual(PLANTS.woodlily.look.tepalShape,'obovate','wood lily: tepals narrowed to a claw at the base');
  for (const k of ['canadalily','woodlily']){
    assertEqual(PLANTS[k].group,'lily',k+': in the lily family');
    assertEqual(PLANTS[k].bulbSeason,'summer',k+': a summer lily');
  }
  assertEqual(PLANTS.persianlily.group,'fritillary','Persian lily joins the fritillaries');
  // Cyclamen coum: leaves from autumn through winter, flowers at winter's end, gone by summer
  const C=PLANTS.cyclamencoum;
  assertEqual(C.bulbSeason,'fall','coum: the autumn-leaf envelope');
  assert(C.springFoliage&&C.winterFoliage,'coum keeps its leaves from autumn into spring');
  assert(C.sea.Winter.bloom&&C.sea.Spring.bloom&&!C.sea.Summer.fol,'coum flowers late winter into spring and is dormant in summer');
  assertEqual(C.bloomDay,undefined,'coum blooms on its month window, not one day in every season');
  for (const k of ['cyclamenhederifolium','cyclamencoum']) assertEqual(PLANTS[k].group,'cyclamen',k+': one Cyclamen card');
  // cultivars only where the look is new: a colour the record lacks
  assertEqual(Object.keys(PLANTS.poppyanemone.cv).join(','),'mrFokker,theBride','poppy anemone: blue and white');
  assertEqual(Object.keys(PLANTS.persianlily.cv).join(','),'ivoryBells','Persian lily: the cream one');
  assertEqual(PLANTS.foxtaillily.cv.cleopatra.provenance,'hybrid',"'Cleopatra' is an E. x isabellinus hybrid");
  assertEqual(PLANTS.foxtaillily.cv.cleopatra.nativeTo.length,0,"'Cleopatra' claims no wild range");
  // the yellow trout lily nods now
  assert(PLANTS.yellowtroutlily.look.nod,'trout lily: the flower hangs, tepals swept back');
  // Spanish bluebell is out by decision: invasive in parts of North America, and it
  // hybridises with the English bluebell
  assert(!keys.some(k=>/Hyacinthoides hispanica/.test(PLANTS[k].latin)),'no Spanish bluebell');
  // the estimated heights the audit listed now come from a source
  const doc=JSON.parse(readRepoFile('docs/plant-data/bulb-sources.json')), rows=new Map(doc.choices.map(r=>[r.ref,r]));
  for (const ref of ['daffodil','daffodil|actaea','gardentulip','gardentulip|springGreen','gardentulip|ballerina',
    'dahlia','dahlia|bishopOfLlandaff','dahlia|thomasEdison','dahlia|kelvinFloodlight','orientallily','asiaticlily'])
    assert(rows.get(ref).sources.length>0,ref+': a source read');
  assert(doc.leftOut.some(r=>r.taxon==='Hyacinthoides hispanica'),'the sources file says why Spanish bluebell is out');
});

test('every bulb choice\'s height is in docs/plant-data/bulb-sources.json, with where it came from', () => {
  const doc=JSON.parse(readRepoFile('docs/plant-data/bulb-sources.json')), rows=new Map(doc.choices.map(r=>[r.ref,r]));
  let n=0;
  for (const k of keys.filter(k=>PLANTS[k].type==='bulb')) for (const v of [null,...Object.keys(PLANTS[k].cv||{})]){
    const ref=k+(v?'|'+v:''), row=rows.get(ref), C=v?PLANTS[k].cv[v]:PLANTS[k];
    assert(row,ref+': has a row');
    assertEqual(C.heightIn??PLANTS[k].heightIn,row.heightIn,ref+': the catalog carries the reviewed height');
    assert(row.sources.every(u=>/^https?:\/\//.test(u)),ref+': sources are links');
    assert(row.estimate&&row.estimate.length>5,ref+': says how the height was chosen');
    n++;
  }
  assertEqual(n,rows.size,'no row for a choice the catalog no longer has');
});
