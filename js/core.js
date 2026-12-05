/* =====================================================
   HORTUS PERENNIS — an Oudolf-style 2.5D gardening game
   ===================================================== */
'use strict';

/* ---------- core constants ---------- */
/* One version string, three consumers: the crash report (so a stack from a
   stranger names the build it came from), the service worker's cache name (a
   bump is what retires the old precache), and SAVE_VERSION's provenance stamp.
   Keep it in step with package.json. */
const APP_VERSION = '0.9.239';
/* Save blob schema. Migrations used to be feature detection — "if the blob has
   a `house` key it is old" — which worked only while every save in existence
   was one of ours. An explicit number is what lets a save written today be
   read confidently by a build shipped in two years. */
const SAVE_VERSION = 2;

/* ---------- identifiers ----------
   Ids used to be `Date.now().toString(36)` plus, on a good day, two base-36
   characters of Math.random — and on four of the six world paths, plus nothing
   at all. Two ids minted in the same millisecond were then simply equal.

   For a scheme that means switching to the wrong planting. For a WORLD it means
   `sSet('hortus:world:'+id)` writing over somebody's saved garden, which makes
   this a data-loss bug rather than an untidiness. A double-tap on "Start a new
   garden" is enough to reach it by hand, and any loop reaches it instantly.

   Eight random base-36 characters is 36^8 ≈ 2.8e12 within a single millisecond,
   which puts collision below the level worth reasoning about. crypto is used
   where it exists and Math.random is the fallback, because an id must never
   depend on an API being present.

   EXISTING ids are untouched — they are the key a saved garden is stored under,
   so rewriting them would lose exactly the data this protects. */
const ID_ALPHABET='0123456789abcdefghijklmnopqrstuvwxyz';
function randomIdPart(n){
  let out='';
  try{
    const buf=new Uint8Array(n);
    (globalThis.crypto||globalThis.msCrypto).getRandomValues(buf);
    /* A getRandomValues that hands the buffer back untouched is indistinguish-
       able from one that filled it with zeros, and would mint the SAME id every
       time — the exact failure this function exists to prevent, hidden behind an
       API that looked like it worked. All-zero is a legitimate random draw at
       odds of 256^-n, so rejecting it costs nothing and catches a no-op stub.
       The test sandbox shipped precisely that stub, and these ids collided. */
    let filled=false;
    for (let i=0;i<n;i++) if (buf[i]!==0){ filled=true; break; }
    if (filled){
      for (let i=0;i<n;i++) out+=ID_ALPHABET[buf[i]%36];
      return out;
    }
    out='';
  }catch(_){ out=''; }
  for (let i=0;i<n;i++) out+=ID_ALPHABET[Math.floor(Math.random()*36)];
  return out;
}
function newId(prefix){ return prefix+Date.now().toString(36)+randomIdPart(8); }
/* `taken` is optional and only passed where the index is already in hand. The
   entropy alone is sufficient; this is the guard for a browser whose random
   source turns out to be neither random nor available. */
function newWorldId(taken){
  for (let i=0;i<8;i++){ const id=newId('w'); if (!taken || !taken.has(id)) return id; }
  return newId('w')+randomIdPart(6);
}

/* ---------- funnel instrumentation ----------
   You cannot fix a conversion rate you cannot see. The four moments that matter
   commercially are: someone opened the app, they placed a plant, they watched a
   season turn (the thing no competitor does), and they reached the planting list
   (the thing worth paying for). Anything that goes wrong between those is
   invisible without counting them.

   THIS SENDS NOTHING. No network, no third party, no identifier. Counts live on
   the device and go nowhere, which is what keeps the privacy policy literally
   true and the app's zero-external-request property intact — both of which are
   selling points, and neither of which survives a tracking pixel.

   Understand what that means: this shows YOUR funnel on YOUR device (and rides
   along in a crash report, where it says what the gardener was doing). It cannot
   show a stranger's. Answering "why is conversion bad" across a user base needs
   a transport, a policy change and a store-label disclosure — a deliberate
   decision, not something to smuggle in behind an instrumentation commit.
   `funnelExport()` is the seam if that decision is ever made.

   The key is a device preference, so it stays out of IDB_KEYS and reads
   synchronously. */
const FUNNEL_KEY='hortus:funnel';
const FUNNEL_EVENTS={
  appOpen:'app:open',                 // a session started
  demoOffered:'demo:offered',         // the first-run prompt was shown
  demoAccepted:'demo:accepted',
  demoDeclined:'demo:declined',
  gardenCreated:'garden:created',     // finished the plot screen
  gardenOpened:'garden:opened',
  plantPlaced:'plant:placed',         // counted, so the first is the milestone
  seasonTurned:'season:turned',       // saw the differentiator
  listOpened:'list:opened',           // reached the planting list
  listExported:'list:exported',       // took the CSV away
  planOpened:'plan:opened',
  planDownloaded:'plan:downloaded',
  gardenShared:'garden:shared',
  /* Settings and the paid tier, when it exists. Kept in the same record as the
     rest of the funnel so 'reached the planting list, then looked at premium,
     then did not buy' reads as one sequence rather than two systems to
     reconcile. */
  settingsOpened:'settings:opened',
  /* The guidebook. Somebody who reads how drift works before they have planted
     anything is a different story from somebody who reads it after five
     gardens, and both are worth telling apart from somebody who never found
     it — which is the question a book icon on the title screen asks. */
  guideOpened:'guide:opened',
  premiumViewed:'premium:viewed',
  premiumStarted:'premium:started',
  premiumRestored:'premium:restored',
};
let funnelState=null, funnelDirty=false;
function funnelLoad(){
  if (funnelState) return funnelState;
  let raw=null;
  try{ raw=JSON.parse(localStorage.getItem(FUNNEL_KEY)); }catch(_){ }
  funnelState = (raw && typeof raw==='object' && raw.events && typeof raw.events==='object')
    ? raw : {v:1, installed:Date.now(), sessions:0, events:{}};
  if (typeof funnelState.sessions!=='number') funnelState.sessions=0;
  return funnelState;
}
/* Deliberately cheap: one property bump and a flag. plantPlaced fires from
   plantFx, which runs once per placed TILE — a fat drag is dozens in a frame —
   so this must never serialise. funnelFlush does that, debounced. */
function funnel(name,n){
  if (!name) return;
  const s=funnelLoad(), e=s.events[name] || (s.events[name]={n:0, first:0, last:0});
  e.n+=(n||1);
  const now=Date.now();
  if (!e.first) e.first=now;
  e.last=now;
  funnelDirty=true;
}
function funnelFlush(){
  if (!funnelDirty || !funnelState) return false;
  funnelDirty=false;
  try{ localStorage.setItem(FUNNEL_KEY,JSON.stringify(funnelState)); return true; }
  catch(_){ return false; }
}
/* Whether a milestone has ever happened, and when — the shape a funnel question
   actually takes ("did they ever reach the list?"). */
function funnelSaw(name){ return !!(funnelLoad().events[name]||{}).n; }
/* One line per event, for the crash report and the console. Ordered by the
   funnel rather than alphabetically, so a drop-off reads as a drop-off. */
function funnelSummary(){
  const s=funnelLoad(), order=Object.values(FUNNEL_EVENTS);
  const days=Math.max(1,Math.round((Date.now()-(s.installed||Date.now()))/86400000));
  const lines=[`sessions ${s.sessions} over ${days}d`];
  for (const k of order){
    const e=s.events[k];
    lines.push(`  ${e?'x':'-'} ${k}${e?' n='+e.n:''}`);
  }
  return lines.join('\n');
}
function funnelReport(){ console.log(funnelSummary()); return funnelLoad(); }
/* The seam. Returns the whole record so it can be inspected, attached to a bug
   report by hand, or one day posted somewhere — which would be a policy
   decision, and would need privacy.html changed in the same commit. */
function funnelExport(){ return JSON.parse(JSON.stringify(funnelLoad())); }
function funnelReset(){
  funnelState={v:1, installed:Date.now(), sessions:0, events:{}};
  funnelDirty=true; funnelFlush();
}

const SEASONS = ['Spring','Summer','Fall','Winter'];
const DAYS_PER_SEASON = 16;
const DAY_MS = 20000;                 // 20 real seconds per garden day
/* The plot is sized per garden (plot screen / save): GW x GH tiles.
   31x31 (~46ft square at 18-inch tiles) is the classic default. */
let GW = 31, GH = 31;
let SPAWNX = 15, SPAWNY = 15;         // players start at the plot's center
function setWorldSize(gw,gh){ GW=gw; GH=gh;
  SPAWNX=Math.floor(gw/2); SPAWNY=Math.floor(gh/2);
  game.plotShape=null; game.plotRev++; rebuildPlotMask();   // a shape from another plot size is meaningless
}
const TILE_W = 76, TILE_H = 38;
const TILE_IN = 18;                   // real-world inches per tile side (export + plot math)
/* A bulb tile in the ground is drawn as the clump it is billed as (0.9.195).
   The planting list counts a planted tile at the bulb's spacing: 9 daffodils,
   13 tulips, 36 crocus. The drawing was one sprig of about three stems at the
   middle of the tile whatever the bulb, so a garden billed for 45,000 bulbs
   showed 9,000 flowers and a spring of specks. A tile now draws that sprig once
   for every PER bulbs it holds, scattered through the tile (bulbClumpSpots,
   draw.js), up to MAX: three for a daffodil (nine stems of nine), four for a
   tulip (twelve of thirteen), seven for a crocus (about twenty of thirty-six).
   A bulb planted wider than about a foot (the big alliums, lilies) holds four
   or fewer to a tile and stays one sprig. 0 means "as it always drew": that is
   every other plant, a bulb in a pot (the renderer asks, sceneBulbRec), and
   every picture that is not a garden tile (the catalog, the Library, a chip).
   INSET is how much of the tile the clumps may stand in, the bound a
   free-planted clump keeps. STAMP is the size in device pixels at or under
   which a sprite bake draws ONE sprig and sets it down at every spot
   (stampBulbTile, renderer.js): at that size no eye tells seven sprigs from
   one sprig seven times, and seven drawings were three times the bake. */
const BULB_CLUMP = {PER:3, MAX:7, INSET:0.8, STAMP:32};
function bulbClumps(P){
  if (!P || P.type!=='bulb' || !(P.space>0)) return 0;
  const n=Math.min(BULB_CLUMP.MAX, Math.round(TILE_IN*TILE_IN/(P.space*P.space)/BULB_CLUMP.PER));
  return n>1 ? n : 0;
}
/* Screen px per real FOOT of drawn HEIGHT. Ground distance and height are
   separate scales in this projection, so this is the one place a built
   structure's real height leaves real units.

   It is HERB_SCALE * 12 by construction, and a test pins the two together.
   Herbaceous `h` is px≈inches and is drawn at h*HERB_SCALE, so 21px/ft is
   exactly the scale the planting is drawn at — which is the whole point: a
   6 ft fence and a 6 ft viburnum have to arrive at the same height or the
   garden is lying about the one thing a planner is for. Measured before this
   existed, a 6 ft fence drew 38px, the same as a 22-inch sedge, because the
   fence carried a hand-picked 26/36px and never followed the H1 rescale.
   Houses are deliberately NOT on this scale — like a mature oak they are big
   enough to need the log compression trees get (see woodyVisualCw); a fence at
   3-8 ft is inside the range that draws true. */
const PX_PER_FT = 21;
const ELEV_STEP = 9;                   // pixels per elevation step in the isometric view
/* Two courses down (a sunken patio or a swale) to seven up: 36 in, a terrace wall
   or a sitting-height raised bed. It was 4 (21 in) until 0.9.145, short of the
   24-36 in a raised bed and a garden terrace are commonly built to. */
const ELEV_MIN = -2, ELEV_MAX = 7;
/* A level change is ELEV_STEP px, and PX_PER_FT turns that into a real
   height: 9/21*12 = 5.14 inches. That is a genuine step riser (real ones run
   4-7in) and about one course of walling, so steps and the wall beside them
   are derived from the same number and cannot disagree. */
const ELEV_RISER_IN = ELEV_STEP/PX_PER_FT*12;
/* Retaining walls hold a level change up. They are painted rather than
   automatic: a grass bank and a dry-stone wall are both legitimate answers to
   the same terrace, and the app should not decide which one you meant. The
   material rides the elevation record (`{h, w}`), so a repaint invalidates the
   ground bake through machinery that already exists.
   `face` names the coursing recipe the way a fence names its `infill`, and
   `courseIn` is the real height of one course — a brick course is 3 inches
   whatever the wall is holding back.
   The TOP of a wall (0.9.146), in real inches: `topIn` how thick it is across,
   `capIn` how far it stands above the ground it holds, `overIn` how far it
   overhangs its face, and `cap` how it is laid (drawWallCap, renderer.js). A
   wall used to be a face with nothing on top, which is most of why a raised bed
   read as a box of soil with a skirt rather than as something built. `copeIn`
   is the length of one coping unit along the run, and a row that names `cope`
   has a separate coping course, which the planting list bills by the foot
   (dry stone's capstones, a stone coping, a brick-on-edge cap); the others are
   the wall's own top. Tops are thin, at most 10 in: a plant on a bed's edge
   tile stands 9 in in from the wall, and a thicker top would put it on the wall. */
const WALL_STYLES = [
  {id:'none',     label:'Bare earth',      short:'None',     face:null},
  {id:'drystone', label:'Dry-stone wall',  short:'Dry stone',face:'rubble',  courseIn:6,  tone:'#918d83', line:'rgba(48,44,38,0.34)',
    cap:'slabs',   topIn:8,  capIn:3,   overIn:1,   copeIn:15, capTone:'#a09b8f', cope:'capstones'},
  {id:'stone',    label:'Mortared stone',  short:'Stone',    face:'coursed', courseIn:7,  tone:'#9d998e', line:'rgba(52,48,42,0.30)',
    cap:'coping',  topIn:7,  capIn:2,   overIn:1,   copeIn:24, capTone:'#aeaa9f', cope:'stone coping'},
  {id:'brick',    label:'Brick',           short:'Brick',    face:'brick',   courseIn:3,  tone:'#a35c43', line:'rgba(60,32,24,0.34)',
    cap:'rowlock', topIn:8,  capIn:3.6, overIn:0.5, copeIn:2.6, capTone:'#9a5640', cope:'brick-on-edge cap'},
  {id:'sleeper',  label:'Timber sleeper',  short:'Sleeper',  face:'sleeper', courseIn:9,  tone:'#7f6343', line:'rgba(40,28,16,0.40)',
    cap:'timber',  topIn:7,  capIn:1,   overIn:0,   copeIn:96, capTone:'#8d7150'},
  {id:'gabion',   label:'Gabion basket',   short:'Gabion',   face:'gabion',  courseIn:12, tone:'#8d8e86', line:'rgba(38,40,36,0.46)',
    cap:'cage',    topIn:10, capIn:0.5, overIn:0,   copeIn:6,  capTone:'#96968e'},
  {id:'concrete', label:'Poured concrete', short:'Concrete', face:'smooth',  courseIn:24, tone:'#aaa79e', line:'rgba(60,58,52,0.20)',
    cap:'flat',    topIn:6,  capIn:2,   overIn:0,   copeIn:120,capTone:'#b8b5ac'},
  {id:'corten',   label:'Corten steel',    short:'Corten',   face:'plate',   courseIn:36, tone:'#8d5134', line:'rgba(56,28,16,0.34)',
    cap:'lip',     topIn:1.5,capIn:2,   overIn:0.4, copeIn:48, capTone:'#7c4429'},
];
function wallStyle(id){ return WALL_STYLES.find(w=>w.id===id)||WALL_STYLES[0]; }
function wallStyleId(id){ return wallStyle(id).id; }
function wallLabelFor(id){ return wallStyle(id).label; }
/* The Terrace tool builds the WALL and lets the grade follow, which is the
   order a gardener thinks in ("a brick raised bed, 15 inches, here"). Raise
   and Wall asked for it backwards: the earthwork first, a step per stroke in
   5-inch steps nobody counts in, then a second tool to face it. A terrace sets
   every tile it covers to one ABSOLUTE height, so going over it again changes
   nothing and a half-missed stroke cannot leave a pothole. It writes the same
   {h, w} elevation record the two old tools did, so the traced wall runs, the
   planting list and the plan sheet read it unchanged.
   The heights are the elevation steps (ELEV_RISER_IN each), offered in real
   inches; a negative one is a sunken patio. */
const TERRACE_LEVELS = [7,6,5,4,3,2,1,-1,-2];
/* What a terrace is laid with on top (0.9.145): a raised bed is a terrace with a
   bed on it, and that took two tools, a terrace and then a bed painted over it
   (and Fill, until 0.9.144, spilled off the top over the whole lawn). The
   material is the one last chosen under Ground (game.bedStyle, pathColor,
   lawnStyle), so the Grade tab does not grow a second material picker. 'keep'
   leaves whatever is there. */
const TERRACE_TOPS = [
  {id:'bed',  label:'Bed',   tool:'bed'},
  {id:'path', label:'Paving',tool:'path'},
  {id:'lawn', label:'Lawn',  tool:'lawn'},
  {id:'keep', label:'Keep',  tool:null},
];
function terraceTopId(id){ return (TERRACE_TOPS.find(t=>t.id===id)||TERRACE_TOPS[0]).id; }
function normalizeTerraceDraft(d){
  d=d||{};
  const h=TERRACE_LEVELS.includes(+d.h) ? +d.h : 3;
  return {h, w:wallStyleId(d.w===undefined ? 'drystone' : d.w), top:terraceTopId(d.top)};
}
/* A terrace's height in inches all the way up to 36 (or cm): at the general
   24 in switch the row of height chips read "3 ft", "2.6 ft", "2.1 ft", "21 in". */
function terraceInches(h){ return fmtLengthIn(Math.abs(h)*ELEV_RISER_IN,{ftAt:48}); }
// "15 in" up, "Sunk 10 in" down, in the reader's units
function terraceHeightText(h){
  return (h<0?'Sunk ':'')+terraceInches(h);
}
/* STEPS (0.9.151): a flight down from a terrace, or into a sunken patio. One
   elevation level is ELEV_RISER_IN (5.14 in) and one tile is TILE_IN (18 in),
   so a tile a level lower than the one behind it IS a step: a 5 in riser and an
   18 in tread, which is a gentle, ordinary garden step. A flight is therefore a
   run of tiles stepping down a level each, and nothing new has to be modelled
   about height: each step is an elevation record ({h, w}) marked `s`, the
   direction the flight goes down (1-4, ELEV_DIRS[s-1]), and the tread is paving
   on top of it. The riser is a wall material, the tread a paving one. A step
   used to be buildable by hand as terraces a level apart, and drew as a stack of
   planter boxes, each with a coping round it.
   Widths in tiles: 3, 4.5 and 6 ft. 3 ft is the least a garden flight is built
   to, and 4-5 ft is the usual. */
const STEP_WIDTHS = [2,3,4];
const STEP_RISERS = WALL_STYLES.filter(w=>w.face).map(w=>w.id);
// the paving a tread is commonly made of, out of PATH_COLORS (slabs, units, timber, and two loose ones)
const STEP_TREADS = ['bluestone','sandstone','slate','brick','setts','concrete','deck','warm','bark'];
function normalizeStepDraft(d){
  d=d||{};
  return {w:STEP_RISERS.includes(d.w) ? d.w : 'stone',
          tread:STEP_TREADS.includes(d.tread) ? d.tread : 'bluestone',
          width:STEP_WIDTHS.includes(+d.width) ? +d.width : 3};
}
// "Stone steps with bluestone treads", for the planting list and a toast
function stepsName(w,tread){
  const st=wallStyle(w), t=PATH_COLORS.find(c=>c.id===tread);
  return `${(st.short||st.label)} steps${t?` with ${lowerFirst(t.label)} treads`:''}`;
}
/* BERMS AND SWALES (0.9.156). Raise and Lower built earth in 5 in steps, each a
   vertical bank, so a berm drew as a stack of terraces. Ground shaped as earth
   is now SOFT: its elevation record carries `m` (mounded), and a soft tile is
   drawn as a surface, four slanted triangles meeting at its centre, with no
   face anywhere (softTileTris, world.js). Heights stay whole levels, because a
   berm sloping a level a tile is a 3.5:1 bank, which is what one is built to.
   A berm is laid whole by the Berm tool: an oval in the box dragged out, its
   crown broad and its sides falling away (bermProfile), or a swale dug the same
   way. Its sides may fall at most BERM_SLOPE_MAX levels in a tile, to any of the
   eight neighbours, which keeps the drawn surface from ever folding over itself
   and is about a 1.75:1 bank on the square. */
const BERM_LEVELS = [7,5,4,3,2,-1,-2];
const BERM_SLOPE_MAX = 2;
function normalizeBermDraft(d){
  d=d||{};
  return {h:BERM_LEVELS.includes(+d.h) ? +d.h : 3};
}
// "15 in high", "10 in deep"
function bermHeightText(h){ return `${terraceInches(h)} ${h<0?'deep':'high'}`; }
function ftToTiles(ft){ return Math.max(2, Math.round(ft*12/TILE_IN)); }

/* Which hardiness zones the app can offer, DERIVED FROM THE CATALOG rather
   than typed in. The questionnaire hardcoded 3-9 while ZIP_ZONE_BANDS already
   returned 10 (south Florida) and 11 (Hawaii), so those gardeners were told
   they were zone 9 -- and 79 species top out at 10 or 11, one of which
   (Simpson's Stopper, z10-11) shipped in a state where NO selectable zone
   could ever place it. Deriving the range is what stops the chips drifting
   from the data again: add a zone 12 species and the chip appears.
   It is the zones that actually HAVE a plant, not min(floor)..max(top) -- an
   empty palette is a worse answer than a rounded one. Interior gaps cannot
   really happen, because species carry zone RANGES and a span covers what it
   crosses, but asking the honest question costs one pass. Memoised; PLANTS is
   static and loads before this module. */
const USDA_ZONES=[1,13];          // the scale; the offered span is derived from it
let zoneRangeCache=null;
function zoneRange(){
  if (zoneRangeCache) return zoneRangeCache;
  let lo=null, hi=null;
  for (let z=USDA_ZONES[0]; z<=USDA_ZONES[1]; z++){
    let any=false;
    for (const k in PLANTS){
      const P=PLANTS[k];
      if (!P.hidden && P.zones && P.zones[0]<=z && P.zones[1]>=z){ any=true; break; }
    }
    if (any){ if (lo===null) lo=z; hi=z; }
  }
  if (lo===null){ lo=3; hi=9; }   // no catalog (a bare harness): keep the old span
  return (zoneRangeCache={lo,hi});
}
function clampZone(z){ const r=zoneRange(); const n=+z; return Math.max(r.lo,Math.min(r.hi,isFinite(n)?n:r.lo)); }

/* OSU/PRISM's 2023 five-digit ZIP listing, bundled for offline use. No prefix
   guessing and no ZIP sent to a server. Source half-zones are kept verbatim;
   the planner explicitly uses whole zones. See docs/zone-lookup.md. */
const ZIP_ZONE_DATA_URL='./data/zip-zones-2023.json';
let zipZoneData=null, zipZonePromise=null;
function validateZipZoneData(data){
  if (!data || data.format!==1 || data.edition!==2023 || !data.zones ||
      !Number.isInteger(data.count) || data.count<1) throw new Error('Invalid ZIP zone data');
  const seen=new Set();
  for (const [half,packed] of Object.entries(data.zones)){
    if (!/^(?:[1-9]|1[0-3])[ab]$/.test(half) || typeof packed!=='string' ||
        !/^\d+$/.test(packed) || packed.length%5) throw new Error('Invalid ZIP zone group');
    let previous='';
    for(let i=0;i<packed.length;i+=5){
      const zip=packed.slice(i,i+5);
      if (zip<=previous || seen.has(zip)) throw new Error('Duplicate or unordered ZIP');
      seen.add(zip); previous=zip;
    }
  }
  if (seen.size!==data.count) throw new Error('Incomplete ZIP zone data');
  return data;
}
function loadZipZones(){
  if (zipZoneData) return Promise.resolve(zipZoneData);
  if (!zipZonePromise) zipZonePromise=fetch(ZIP_ZONE_DATA_URL).then(r=>{
    if (!r.ok) throw new Error('ZIP lookup unavailable');
    return r.json();
  }).then(data=>{ zipZoneData=validateZipZoneData(data); return zipZoneData; })
    .catch(e=>{ zipZonePromise=null; throw e; }); // another attempt can recover
  return zipZonePromise;
}
function halfZoneFromZip(zip,data=zipZoneData){
  const digits=String(zip==null?'':zip).trim();
  if (!/^\d{5}$/.test(digits) || !data) return null;
  for (const [half,packed] of Object.entries(data.zones)){
    let lo=0,hi=packed.length/5-1;
    while(lo<=hi){
      const mid=(lo+hi)>>1, candidate=packed.slice(mid*5,mid*5+5);
      if (candidate===digits) return half;
      if (candidate<digits) lo=mid+1; else hi=mid-1;
    }
  }
  return null;
}
function zoneFromZip(zip,data=zipZoneData){
  const half=halfZoneFromZip(zip,data); return half?parseInt(half,10):null;
}
function hardinessTemperatureRange(zone){
  const match=String(zone).match(/^([1-9]|1[0-3])([ab])?$/);
  if (!match) return null;
  const low=+match[1]*10-70+(match[2]==='b'?5:0);
  return {low,high:low+(match[2]?5:10)};
}
function zoneTemperatureText(zone){
  const range=hardinessTemperatureRange(zone); if (!range) return '';
  /* Whole degrees in metric: a zone is a ten-degree Fahrenheit band, and
     "−23.3 to −17.8°C" claimed a precision nobody's winter has. */
  const metric=metricUnits(), fmt=f=>String(metric?Math.round((f-32)*5/9):f).replace('-','−');
  return `${fmt(range.low)} to ${fmt(range.high)}°${metric?'C':'F'}`;
}
function mixHex(a,b2,t){
  const pa=parseInt(a.slice(1),16), pb=parseInt(b2.slice(1),16);
  const ch=(sh)=>Math.round(((pa>>sh)&255)*(1-t)+((pb>>sh)&255)*t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
/* ---------- OKLab ----------
   `mixHex` is the right tool for blending two colours and the wrong one for
   deciding whether two colours can be TOLD APART, or for setting one to a
   target lightness while keeping its hue: sRGB distance is not perceptual and
   mixing toward paper preserves whatever lightness the source happened to
   have. OKLab is built for both jobs — L is perceived lightness, (a,b) the
   colour plane, and plain Euclidean distance is meaningful, where roughly
   0.02 is a just-noticeable difference across a large flat area and 0.035 is
   comfortably two colours.

   Used by the plan sheet's tints (§14b). Takes either colour form, via
   colorParts; returns to `rgb()`, which is what every other helper here
   emits and what canvas wants. */
function oklabOf(col){
  const p=colorParts(col);
  const lin=c=>{ c=Math.max(0,Math.min(1,c/255));
    return c<=0.04045 ? c/12.92 : Math.pow((c+0.055)/1.055,2.4); };
  const r=lin(p[0]), g=lin(p[1]), b=lin(p[2]);
  const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b);
  const m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b);
  const s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  return [0.2104542553*l+0.7936177850*m-0.0040720468*s,
          1.9779984951*l-2.4285922050*m+0.4505937099*s,
          0.0259040371*l+0.7827717662*m-0.8086757660*s];
}
function oklabToRgb(L,a,b){
  const l=Math.pow(L+0.3963377774*a+0.2158037573*b,3);
  const m=Math.pow(L-0.1055613458*a-0.0638541728*b,3);
  const s=Math.pow(L-0.0894841775*a-1.2914855480*b,3);
  const R= 4.0767416621*l-3.3077115913*m+0.2309699292*s;
  const G=-1.2684380046*l+2.6097574011*m-0.3413193965*s;
  const B=-0.0041960863*l-0.7034186147*m+1.7076147010*s;
  const out=c=>{ c=c<=0.0031308 ? c*12.92 : 1.055*Math.pow(Math.max(c,0),1/2.4)-0.055;
    return Math.round(Math.max(0,Math.min(1,c))*255); };
  return `rgb(${out(R)},${out(G)},${out(B)})`;
}
function oklabDist(a,b){ return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]); }
function oklabChroma(lab){ return Math.hypot(lab[1],lab[2]); }

/* UX feature flags for retired / optional interactions.
   The mobile action button is hidden because drag-to-place made a large
   "Plant here" CTA redundant. The movement hint is hidden because the toolbar
   already carries the current task well enough on small screens. */
const ENABLE_MOBILE_ACT_BUTTON = false;
const ENABLE_ACTION_HINT = false;

/* Haptics are an explicit, device-local preference and default off. Feedback
   stays short and gesture-level: one pulse after a completed placement or
   success, never a buzz for every tile in a paint drag. */
const HAPTIC_KEY='hortus:haptics';
let hapticsOn=false, lastHapticAt=0;
try{ hapticsOn=localStorage.getItem(HAPTIC_KEY)==='1'; }catch(_){ }
function supportsHaptics(){
  if (typeof navigator==='undefined' || typeof navigator.vibrate!=='function') return false;
  return (navigator.maxTouchPoints||0)>0 || (typeof matchMedia==='function' && matchMedia('(pointer: coarse)').matches);
}
function setHapticsEnabled(on){
  hapticsOn=!!on && supportsHaptics();
  try{ localStorage.setItem(HAPTIC_KEY,hapticsOn?'1':'0'); }catch(_){ }
  return hapticsOn;
}
function hapticFeedback(kind){
  if (!hapticsOn || !supportsHaptics()) return;
  const now=Date.now(), gap=kind==='invalid'?240:70;
  if (now-lastHapticAt<gap) return;
  lastHapticAt=now;
  const pattern=kind==='invalid' ? [8,28,8] : kind==='success' ? 16 : 8;
  try{ navigator.vibrate(pattern); }catch(_){ }
}

/* The mobile rail side is a device preference, not garden data. Apply the
   class while scripts load so opening the HUD never flashes on the wrong side. */
const LEFT_HANDED_KEY='hortus:leftHanded';
let leftHandedLayout=false;
try{ leftHandedLayout=localStorage.getItem(LEFT_HANDED_KEY)==='1'; }catch(_){ }
function applyLeftHandedLayout(animate){
  if (typeof document==='undefined'||!document.body) return;
  document.body.classList.toggle('left-handed-layout',leftHandedLayout);
  if (animate){
    document.body.classList.add('handedness-changing');
    setTimeout(()=>document.body&&document.body.classList.remove('handedness-changing'),220);
  }
  if (typeof globalThis!=='undefined' && globalThis.__compassReady && typeof invalidateCompass==='function') invalidateCompass();
}
function setLeftHandedLayout(on,animate=true){
  leftHandedLayout=!!on;
  try{ localStorage.setItem(LEFT_HANDED_KEY,leftHandedLayout?'1':'0'); }catch(_){ }
  applyLeftHandedLayout(animate);
  /* The rail changes SIDE without changing size, which a ResizeObserver cannot
     see — so drop the cached usable rect here. It belongs on the setter rather
     than on applyLeftHandedLayout because that also runs at core.js LOAD time,
     where view.js's `let` is still in its temporal dead zone: the function
     declaration hoists across the shared scope and the variable does not, so
     the typeof guard passes and the read throws. */
  if (typeof invalidateUsableRect==='function') invalidateUsableRect();
  return leftHandedLayout;
}
applyLeftHandedLayout(false);

/* ---------- Theme (device preference, like haptics and the rail side) ----------
   'auto' follows the OS; 'light'/'dark' pin it. Only the CHROME themes — the
   garden keeps its seasonal AMBIENCE palette in both, because a meadow at
   midday is not "dark mode". An inline bootstrap in index.html stamps the
   resolved value on <html> before first paint so there is no flash; this code
   owns it from then on, including following the OS while set to 'auto'. */
const THEME_KEY='hortus:theme';
const THEME_CHOICES=['auto','light','dark'];
let themePref='auto';
try{ const v=localStorage.getItem(THEME_KEY); if (THEME_CHOICES.includes(v)) themePref=v; }catch(_){ }
function systemPrefersLight(){
  return typeof matchMedia==='function' && matchMedia('(prefers-color-scheme: light)').matches;
}
function resolvedTheme(pref=themePref){
  return pref==='auto' ? (systemPrefersLight()?'light':'dark') : pref;
}
/* Canvas icons cannot resolve CSS variables, so they read the resolved colours
   through here. Cached because icon builders call it many times per rebuild;
   the cache is dropped whenever the theme changes. */
let uiInkCache=null;
function uiInk(name){
  if (!uiInkCache){
    uiInkCache={};
    if (typeof getComputedStyle==='function' && typeof document!=='undefined' && document.documentElement){
      const cs=getComputedStyle(document.documentElement);
      ['--icon-ink','--icon-ink-soft','--icon-ink-dim','--icon-warm','--icon-halo'].forEach(k=>{
        const v=(cs.getPropertyValue(k)||'').trim(); if (v) uiInkCache[k]=v;
      });
    }
  }
  // Fall back to the dark values so a headless/stubbed DOM still draws.
  const fallback={'--icon-ink':'#efe6d3','--icon-ink-soft':'#d8c7ac','--icon-ink-dim':'#7d7164',
    '--icon-warm':'#c9a07f','--icon-halo':'rgba(20,14,11,0.75)'};
  return uiInkCache[name]||fallback[name]||'#efe6d3';
}
function applyTheme(){
  if (typeof document==='undefined'||!document.documentElement) return resolvedTheme();
  const t=resolvedTheme();
  document.documentElement.setAttribute('data-theme',t);
  uiInkCache=null;
  // Sprite/ground caches key off season and zoom, not theme, so only the DOM
  // chrome and the canvas-drawn ICONS need rebuilding.
  if (typeof refreshCanvasTools==='function') refreshCanvasTools();
  // force: the icons are canvas bitmaps repainted from the theme's uiInk cache,
  // and the tray guard cannot see a colour that is baked into a canvas
  if (typeof buildToolTray==='function' && typeof game!=='undefined' && game.inGarden) buildToolTray(true);
  if (typeof syncTopTools==='function') syncTopTools();
  if (typeof drawSheetSwatch==='function') drawSheetSwatch();
  if (typeof syncStatusBand==='function') syncStatusBand();   // the bar under the iOS band is themed
  return t;
}
function setThemePref(pref){
  themePref=THEME_CHOICES.includes(pref)?pref:'auto';
  try{ localStorage.setItem(THEME_KEY,themePref); }catch(_){ }
  return applyTheme();
}
/* cycleThemePref used to live here, for the garden menu's one-button
   "Appearance · Auto" row. Settings shows all three choices at once, so there
   is nothing left to cycle and a wrap-around order nobody can see is a rule
   waiting to disagree with the UI. setThemePref is the whole API. */
function themeLabel(){ return themePref==='auto'?`Auto (${resolvedTheme()})`:themePref==='light'?'Light':'Dark'; }
if (typeof matchMedia==='function'){
  const mq=matchMedia('(prefers-color-scheme: light)');
  const onChange=()=>{ if (themePref==='auto') applyTheme(); };
  if (mq.addEventListener) mq.addEventListener('change',onChange);
  else if (mq.addListener) mq.addListener(onChange);
}

/* ---------- Motion (device preference, like the theme) ----------
   'auto' follows prefers-reduced-motion; 'reduce'/'full' pin it. An OS-level
   setting is the wrong granularity for this app on its own: someone who turns
   the system switch on for a phone full of bouncing chat apps still wants the
   season crossfade, which is the one animation here carrying information rather
   than decoration — and the reverse case (a shared or managed device where the
   OS switch cannot be reached) had no route at all.

   The resolved value is stamped on <html> as data-motion by the bootstrap in
   index.html's <head>, and styles.css keys its reduce block on that attribute
   ALONE. So the attribute must always be present: it is the only thing that
   turns motion down, and losing it silently un-reduces motion for someone who
   asked for less. This code owns it from load onward, including following the
   OS while set to 'auto'. */
const MOTION_KEY='hortus:motion';
const MOTION_CHOICES=['auto','reduce','full'];
let motionPref='auto';
try{ const v=localStorage.getItem(MOTION_KEY); if (MOTION_CHOICES.includes(v)) motionPref=v; }catch(_){ }
function systemReducedMotion(){
  return typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
/* The one predicate every motion decision reads — CSS through data-motion, and
   the three JS sites (season crossfade, catalog strip scroll, sheet flight)
   that used to call matchMedia directly and so could not see the pref. */
function reducedMotion(){
  return motionPref==='auto' ? systemReducedMotion() : motionPref==='reduce';
}
function applyMotionPref(){
  if (typeof document==='undefined'||!document.documentElement) return reducedMotion();
  document.documentElement.setAttribute('data-motion',reducedMotion()?'reduce':'full');
  return reducedMotion();
}
function setMotionPref(pref){
  motionPref=MOTION_CHOICES.includes(pref)?pref:'auto';
  try{ localStorage.setItem(MOTION_KEY,motionPref); }catch(_){ }
  applyMotionPref();
  return motionPref;
}
function motionLabel(){
  return motionPref==='auto' ? `Auto (${reducedMotion()?'reduced':'full'})` : motionPref==='reduce'?'Reduced':'Full';
}
applyMotionPref();
if (typeof matchMedia==='function'){
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const onChange=()=>{ if (motionPref==='auto') applyMotionPref(); };
  if (mq.addEventListener) mq.addEventListener('change',onChange);
  else if (mq.addListener) mq.addListener(onChange);
}

/* ---------- Language ----------
   Nothing is translated yet, and this is deliberately the whole seam rather
   than a dead dropdown: LANGUAGES is the list, the preference is stored, and
   <html lang> follows it — which is what a screen reader and the browser's own
   hyphenation read, so the one entry already does real work. The settings
   screen renders a picker only when there is more than one row here, so adding
   a translation is a data change plus a string table, not a UI change. */
const LANG_KEY='hortus:lang';
const LANGUAGES=[{id:'en', label:'English', native:'English'}];
let langPref='en';
try{ const v=localStorage.getItem(LANG_KEY); if (LANGUAGES.some(l=>l.id===v)) langPref=v; }catch(_){ }
function languageDef(id=langPref){ return LANGUAGES.find(l=>l.id===id)||LANGUAGES[0]; }
function languageLabel(){ return languageDef().native; }
function applyLangPref(){
  if (typeof document!=='undefined'&&document.documentElement)
    document.documentElement.setAttribute('lang',langPref);
  return langPref;
}
function setLangPref(id){
  if (LANGUAGES.some(l=>l.id===id)) langPref=id;
  try{ localStorage.setItem(LANG_KEY,langPref); }catch(_){ }
  return applyLangPref();
}
applyLangPref();
/* ---------- Units (device preference) ----------
   Imperial or metric, and it is a DISPLAY preference only. Nothing in the
   model moves: `space` and `spread` stay inches, `TILE_IN` stays 18, every
   tile/footprint/spacing derivation is untouched. That separation is the
   inches-truth / px-art split doing its job — see the units table in
   CLAUDE.md — and it is why this is a formatter pass rather than a migration.
   The rule for a new measurement: compute in inches, feet, square feet or
   cubic yards as the app always has, and format it through one of the fmt*
   helpers below. Never build a unit string inline.

   The default is seeded from the LOCALE, but only on a device that has never
   run the app. Three countries do not use metric; everywhere else a garden
   planner opening in feet is wrong on first sight, and hunting for a setting
   to fix it is a poor first minute. But an existing gardener has been reading
   feet since they started, and flipping their planting list under them on an
   update is worse than making them choose — so any `hortus:` key at all means
   "this device has run before" and the historical default stands. The derived
   value is written, or the same device would answer differently on its second
   visit (it now has keys) and silently change units. */
const UNITS_KEY='hortus:units';
const UNIT_CHOICES=['imperial','metric'];
/* One place for the factors. Exact by definition: 1 in = 2.54 cm. */
const CM_PER_IN=2.54, M_PER_FT=0.3048, SQM_PER_SQFT=0.09290304, CUM_PER_CUYD=0.764554857984;
function localeUsesImperial(){
  try{
    const langs=(typeof navigator!=='undefined' && navigator.languages && navigator.languages.length)
      ? navigator.languages : [(typeof navigator!=='undefined' && navigator.language)||''];
    for (const l of langs){
      const m=/[-_]([A-Za-z]{2})\b/.exec(l||'');
      if (m) return ['US','LR','MM'].includes(m[1].toUpperCase());
    }
  }catch(_){ }
  return true;    // no region to read: keep the app's historical behaviour
}
function deviceHasRunBefore(){
  try{
    for (let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if (k && k.indexOf('hortus:')===0) return true;
    }
  }catch(_){ }
  return false;
}
let unitsPref=null;
try{ const v=localStorage.getItem(UNITS_KEY); if (UNIT_CHOICES.includes(v)) unitsPref=v; }catch(_){ }
if (!unitsPref){
  unitsPref=(!deviceHasRunBefore() && !localeUsesImperial()) ? 'metric' : 'imperial';
  try{ localStorage.setItem(UNITS_KEY,unitsPref); }catch(_){ }
}
function metricUnits(){ return unitsPref==='metric'; }
function setUnitsPref(id){
  unitsPref=UNIT_CHOICES.includes(id)?id:'imperial';
  try{ localStorage.setItem(UNITS_KEY,unitsPref); }catch(_){ }
  /* Units reach the plan sheet, the planting list, the tray's plant cards, the
     marquee pill and three input fields, so a change has to reach whatever is
     open NOW — nothing here re-reads the preference on its own. Each call
     no-ops when its surface is closed.

     The three input fields are the ones that could go stale, because their
     value is a NUMBER in the old unit rather than a re-derived string. The plot
     screen is safe by construction (settings is reachable only from the menu
     and from inside a garden, so it can never be open over the plot setup, and
     openPlotScreen writes both fields fresh anyway); the site photo's width and
     its calibration field are re-derived from the model here. */
  if (typeof syncUnitLabels==='function') syncUnitLabels();
  if (typeof buildToolTray==='function' && typeof game!=='undefined' && game.inGarden) buildToolTray(true);
  if (typeof syncSitePhotoEditor==='function') syncSitePhotoEditor();
  if (typeof renderSelectionActions==='function') renderSelectionActions();
  if (typeof renderSelectionEstimate==='function') renderSelectionEstimate();
  if (typeof updatePlotNote==='function') updatePlotNote();
  if (typeof drawPlotShapeEditor==='function') drawPlotShapeEditor();
  return unitsPref;
}
function unitsLabel(){ return metricUnits()?'Metric':'Imperial'; }
/* Unit words, so a label never hardcodes one. `word` forms go in field labels
   ("Width, metres"); `short` forms go beside a number. */
function lengthUnit(){ return metricUnits()?'m':'ft'; }
function lengthUnitWord(){ return metricUnits()?'metres':'feet'; }
function smallLengthUnit(){ return metricUnits()?'cm':'in'; }
function areaUnit(){ return metricUnits()?'sq m':'sq ft'; }
function volumeUnit(){ return metricUnits()?'cu m':'cu yd'; }

/* "1.5" not "1.5000"; "2" not "2.0". dp is the maximum, not a fixed width —
   a planting list reading "24.0 ft" looks like a measurement error. */
function trimNum(n,dp){
  const s=(+n||0).toFixed(Math.max(0,dp|0));
  return dp>0 ? s.replace(/\.?0+$/,'') : s;
}
/* Labels in the landscape tables are SENTENCE case ("Cedar privacy", "Stone
   water basin"), so a label goes into the middle of a sentence by lowering its
   first letter alone, and starts one by raising it: "6 ft cedar privacy fence
   placed." A row whose noun is proper says so in its own `noun` ("Adirondack
   chair"). These two used to be `.toLowerCase()` on Title Case labels, which is
   how a planting list and a toast came to spell the same bench two ways. */
function cap(s){ s=String(s==null?'':s); return s ? s[0].toUpperCase()+s.slice(1) : s; }
function lowerFirst(s){ s=String(s==null?'':s); return s ? s[0].toLowerCase()+s.slice(1) : s; }

/* THE length formatter. Everything that has a distance in inches goes through
   here — it replaced four near-identical functions (the plant card's
   measurement, the selection's, the ruler's and the drag readout's) that
   differed only in where they switched from inches to feet and whether they
   used the ″ glyph. Four copies of one rule is how the plant card and the
   ruler end up disagreeing about what 30 inches is called.
     ftAt  imperial only: switch to feet at this many inches (metric always
           switches at 1 m, which is the metric idiom for both height and
           spacing — nobody says "150 cm apart")
     ftDp  decimals on the imperial feet value
     glyph render inches as ″ rather than " in" (the plant card's idiom)
     html  with glyph, use the HTML entity */
function fmtLengthIn(inches,opts){
  opts=opts||{};
  const v=Math.max(0,+inches||0), min=opts.min||0;
  if (metricUnits()){
    const cm=v*CM_PER_IN;
    return cm<100 ? `${Math.max(min,Math.round(cm))} cm` : `${trimNum(cm/100,1)} m`;
  }
  const ftAt=opts.ftAt===undefined?24:opts.ftAt;
  if (v>=ftAt) return `${trimNum(v/12,opts.ftDp===undefined?1:opts.ftDp)} ft`;
  const n=Math.max(min,Math.round(v));
  return opts.glyph ? `${n}${opts.html?'&Prime;':'"'}` : `${n} in`;
}
/* A length the app already holds in FEET — edging runs, wall runs, spacing
   advice. dp is the imperial precision; metric drops to whole metres past 10,
   where a decimetre is noise on a garden dimension. */
function fmtFeet(ft,dp){
  const v=Math.max(0,+ft||0);
  if (metricUnits()){ const m=v*M_PER_FT; return `${trimNum(m,m<10?1:0)} m`; }
  return `${trimNum(v,dp===undefined?0:dp)} ft`;
}
function fmtAreaSqFt(sqFt,dp){
  const v=Math.max(0,+sqFt||0);
  const n=metricUnits()?v*SQM_PER_SQFT:v;
  return `${trimNum(n,dp===undefined?(n<10?1:0):dp)} ${areaUnit()}`;
}
function fmtVolumeCuYd(cuYd){
  const v=Math.max(0,+cuYd||0);
  return `${trimNum(metricUnits()?v*CUM_PER_CUYD:v,1)} ${volumeUnit()}`;
}
/* The same volume at BAG scale, cubic feet or litres: soil for a small raised
   bed is bought by the bag, and a tenth of a yard reads "0.1 cu yd" for
   anything from 2 to 4 cu ft. */
function fmtVolumeBagCuYd(cuYd){
  const v=Math.max(0,+cuYd||0);
  if (metricUnits()){ const l=v*CUM_PER_CUYD*1000; return `${trimNum(l>=100?Math.round(l/10)*10:l,0)} L`; }
  const f=v*27; return `${trimNum(f,f<10?1:0)} cu ft`;
}
// in yards, or by the bag where yards would round to nothing ("0 cu yd")
function fmtVolumeFit(cuYd){
  return +cuYd>0 && fmtVolumeCuYd(cuYd)===fmtVolumeCuYd(0) ? fmtVolumeBagCuYd(cuYd) : fmtVolumeCuYd(cuYd);
}
/* A bare NUMBER in the display unit, for a table cell whose column header
   already carries the unit — repeating "sq ft" down forty rows is noise. */
function areaNumberText(sqFt){
  const v=Math.max(0,+sqFt||0), n=metricUnits()?v*SQM_PER_SQFT:v;
  return trimNum(n, n<10?1:0);
}
/* One tile, stated in the reader's units. It appears on the planting list and
   the plan sheet, which are the two documents somebody scales off, so it reads
   from TILE_IN rather than restating 18 — the plan carried a hardcoded 1.5
   (feet per tile) in two places and would have started lying the day the tile
   size became a setting. */
function tileSizeText(){
  return metricUnits()
    ? `${Math.round(TILE_IN*CM_PER_IN)} × ${Math.round(TILE_IN*CM_PER_IN)} cm`
    : `${TILE_IN}" × ${TILE_IN}"`;
}
/* The bidirectional pair, for the three fields that take a real dimension from
   the gardener: the plot's width/length, the site photo's true width, and the
   calibration distance. The MODEL side of all three is feet, so these are the
   only conversion either direction needs. */
function ftToDisplay(ft,dp){ return +trimNum(metricUnits()?(+ft||0)*M_PER_FT:(+ft||0), dp===undefined?1:dp); }
/* An EMPTY field is not zero feet. `+''` is 0, which is finite, so a naive
   conversion made plotFt clamp a half-typed field to FT_MIN and snap the plot
   diagram to its smallest size mid-keystroke — the old `+value||46` fell back
   to the default instead. Blank is NaN here so every caller takes its own
   not-a-number branch: plotFt returns 46, the site-photo width bails, and the
   calibration says "enter a distance greater than zero". */
function displayToFt(v){
  if (v===null||v===undefined) return NaN;
  if (typeof v==='string' && !v.trim()) return NaN;
  const n=+v;
  return Number.isFinite(n) ? (metricUnits()?n/M_PER_FT:n) : NaN;
}

/* ---------- Premium ----------
   The placement is decided and built; the storefront is not, because there is
   no store to talk to yet and a button that cannot take money is worse than no
   button. PREMIUM_ENABLED is the single switch — off, the settings screen
   renders no premium section at all and the app is exactly as it was.

   isPremium() is the gate every future paid surface should read, so entitlement
   has ONE definition from the start. It is device-local, like every other
   preference here: a real purchase eventually replaces the body of this
   function with a receipt check, and nothing else has to move. Deliberately not
   wired to anything that hides existing behaviour — everything the app does
   today stays free, or the first release after this one takes features away
   from people who already have them. */
const PREMIUM_ENABLED=false;
const PREMIUM_KEY='hortus:premium';
function isPremium(){
  if (!PREMIUM_ENABLED) return true;   // nothing is gated while the tier is off
  try{ return localStorage.getItem(PREMIUM_KEY)==='1'; }catch(_){ return false; }
}

/* Season ambience: sky gradient, grass tone, soil tone, light tint */
const AMBIENCE = {
  Spring:{sky:['#8aa4b8','#cfd8c2'], grass:['#7fa05e','#6f8f5a'], soil:'#5b4332', tint:'rgba(190,220,170,0.06)', snow:0, bloom:1},
  Summer:{sky:['#7d93a8','#b8c9a8'], grass:['#6f8f5a','#5d7a4c'], soil:'#54402f', tint:'rgba(255,240,180,0.05)', snow:0, bloom:1},
  Fall:  {sky:['#9a7d6e','#d9b98a'], grass:['#a78a4f','#8f7544'], soil:'#4e3a2b', tint:'rgba(255,170,90,0.08)', snow:0, bloom:0},
  Winter:{sky:['#6e7787','#cdd3d8'], grass:['#9b9484','#857f70'], soil:'#5a5048', tint:'rgba(200,215,235,0.10)', snow:1, bloom:0},
};
const SEASON_LIGHT = {
  Spring:{sun:'rgba(255,235,180,0.20)', haze:'rgba(229,238,210,0.20)', beam:'rgba(255,246,190,0.08)', vignette:'rgba(42,55,42,0.13)'},
  Summer:{sun:'rgba(255,225,135,0.18)', haze:'rgba(210,226,188,0.13)', beam:'rgba(255,240,165,0.10)', vignette:'rgba(32,46,36,0.14)'},
  Fall:  {sun:'rgba(255,184,105,0.23)', haze:'rgba(224,174,112,0.18)', beam:'rgba(255,176,92,0.12)', vignette:'rgba(58,35,28,0.16)'},
  Winter:{sun:'rgba(228,236,246,0.18)', haze:'rgba(231,238,245,0.18)', beam:'rgba(210,228,245,0.08)', vignette:'rgba(35,42,54,0.18)'},
};

/* Ground materials carry their own GRAIN PALETTE, next to their base colour,
   because a material's colour is data — `drawGroundTexture` reads these and
   hardcodes none of them. `texture` names the grain recipe (the shape of the
   stuff: angular chip, rounded cobble, shred, leaf…) and `tones` are the grain
   colours painted over the base, listed dark-to-light.
   The tones are what stopped every material reading as the same speckle: a
   real aggregate varies in HUE, not just in value, and `shade()` — which adds
   a constant to r/g/b — cannot produce that. Warm gravel really is buff stone
   with grey and rust in it; limestone screenings really are one pale tone.
   `null` tones mean "derive from the tile's own base" and are for materials
   whose base is seasonal (soil follows AMBIENCE). */
/* `depth` is inches of material, and its PRESENCE is what says a surface is
   bought by the YARD rather than by the square foot: crushed gravel, limestone
   fines, shredded bark and dark chip are loose, and flagstone, brick, pavers and
   a compacted clay surface are not. The estimator asks the table rather than
   carrying a `id==='brick'||id==='paver'||...` chain, which is the mistake
   brushTrayCatForTool documents -- a chain duplicating a table gets missed by
   every material added after it was written. Omitting `depth` is the safe
   default: a new material with none billed by area, never by an invented volume. */
/* `group` is the heading a material sits under in the tray (PATH_GROUPS) and
   `short` the word on its chip; the full `label` is the tooltip, the status
   line and the planting list. Ids are storage keys and never change, which is
   why 'slate' is a flagstone and 'warm' a gravel. */
const PATH_GROUPS = [['loose','Gravel & mulch'],['stone','Stone & paving'],['deck','Decking']];
const PATH_COLORS = [
  {id:'warm', label:'Warm gravel', short:'Warm', group:'loose', fill:'#a39276', plan:'#dccdaa', depth:3,
   texture:'gravel', tones:['#7c6d52','#b3a283','#cbbc9c','#9a8765']},
  // Crushed grey stone, the commonest path in North America, which nothing here
  // was: warm gravel is buff and charcoal is nearly black.
  {id:'grey', label:'Grey gravel', short:'Grey', group:'loose', fill:'#7f7e78', plan:'#cfcec8', depth:3,
   texture:'gravel', tones:['#5c5b56','#9c9b95','#b8b7b0','#86827a']},
  {id:'charcoal', label:'Charcoal gravel', short:'Charcoal', group:'loose', fill:'#2e2c29', plan:'#8f8a7e', depth:3,
   texture:'gravel', tones:['#22201d','#5f5c55','#7d796f','#4c4943']},
  // Rounded 3/8in stone, the path the pea-gravel bed already was.
  {id:'pea', label:'Pea gravel', short:'Pea', group:'loose', fill:'#8e8573', plan:'#d8d1c0', depth:3,
   texture:'pebble', tones:['#7a7062','#ada38e','#c8bfaa','#a08868']},
  {id:'lime', label:'Limestone fines', short:'Limestone', group:'loose', fill:'#d0c6ad', plan:'#e5dcc6', depth:3,
   texture:'fines', tones:['#aba189','#c3b99f','#ded5bd','#b9ad92']},
  // Decomposed granite: the gold-tan compacted path of the whole arid West.
  {id:'dg', label:'Decomposed granite', short:'DG', group:'loose', fill:'#bf9f6e', plan:'#e6d2ad', depth:3,
   texture:'fines', tones:['#9c7d50','#c9a978','#dcc196','#a8865a']},
  {id:'clay', label:'Red clay', short:'Clay', group:'loose', fill:'#a76543', plan:'#d3a184',
   texture:'clay', tones:['#8a4f33','#b2704c','#c48a63','#96593a']},
  // A path of bark is trodden and weathered, paler than the bed it crosses; at
  // the bed's own colour it sat 0.009 OKLab from leaf litter and vanished in it.
  {id:'bark', label:'Bark mulch', short:'Bark', group:'loose', fill:'#7d5f45', plan:'#b08a68', depth:3,
   texture:'mulch', tones:['#5c4330','#9a7656','#b8977a','#87674b']},
  // Arborist wood chips: paler and chunkier than shredded bark, and what a
  // woodland path is usually made of. Fresh they are gold; they weather grey.
  {id:'chips', label:'Wood chips', short:'Chips', group:'loose', fill:'#7d6650', plan:'#cdb48e', depth:3,
   texture:'chips', tones:['#5a4734','#a08360','#b89b74','#8a8070']},
  /* Flagstone is laid stone with JOINTS, so both are a tessellation in view
     space (the 'flag' recipe) and `fill` is the joint: grout, sand or soil. */
  {id:'slate', label:'Slate flagstone', short:'Slate', group:'stone', fill:'#4a4f51', plan:'#b8c0c2',
   texture:'flag', tones:['#5c6567','#77818a','#8a9396','#6a6f78']},
  // Slate covers the cool greys; a warm flagstone is a different design choice,
  // not a tint of the same one.
  {id:'sandstone', label:'Sandstone flagstone', short:'Sandstone', group:'stone', fill:'#7a6850', plan:'#dcc7a4',
   texture:'flag', tones:['#9a7f5c','#b89c74','#cdb38c','#a88a68']},
  // Cut bluestone in the random rectangular pattern: the patio of the American
  // Northeast. Courses and stones of mixed sizes on a 6in module ('ashlar').
  {id:'bluestone', label:'Bluestone', short:'Bluestone', group:'stone', fill:'#4d5357', plan:'#b3bcc2',
   texture:'ashlar', tones:['#5d6870','#6f7a80','#808a8f','#66706a']},
  /* Laid units. `unit` is the size in INCHES; `bond` is running (default),
     'stack' or 'herringbone'; `joint` overrides JOINT_IN. `fill` is the
     MORTAR, because the joint is the base showing between units, so it stays a
     shade that still reads as paving from the world thumbnail. */
  {id:'brick', label:'Brick', short:'Brick', group:'stone', fill:'#6e5248', plan:'#c98d72',
   texture:'brick', unit:[8,4], tones:['#87473a','#9e5a45','#ae6a52','#8f5242']},
  {id:'herring', label:'Herringbone brick', short:'Herringbone', group:'stone', fill:'#6e5248', plan:'#c98d72',
   texture:'brick', unit:[8,4], bond:'herringbone', tones:['#87473a','#9e5a45','#ae6a52','#8f5242']},
  // Granite setts: small squared blocks in courses, the street paving of Europe.
  {id:'setts', label:'Granite setts', short:'Setts', group:'stone', fill:'#4a4945', plan:'#c1c0ba',
   texture:'brick', unit:[5,4], tones:['#7b7a74','#8d8c85','#9b9992','#7f7b72']},
  {id:'paver', label:'Concrete paver', short:'Paver', group:'stone', fill:'#7e7b74', plan:'#c7c4bc',
   texture:'brick', unit:[16,16], tones:['#918e86','#a5a29a','#b5b2aa','#8a877f']},
  // Large-format porcelain, stack bonded with a fine joint: the modern terrace.
  {id:'porcelain', label:'Porcelain paving', short:'Porcelain', group:'stone', fill:'#8f8a82', plan:'#dedad3',
   texture:'brick', unit:[24,24], bond:'stack', joint:0.4, tones:['#c4bfb6','#c9c4bb','#cec9c0','#c0bab0']},
  // Poured slab with saw-cut control joints every `bay` tiles (4.5ft).
  {id:'concrete', label:'Poured concrete', short:'Concrete', group:'stone', fill:'#b3b0a8', plan:'#dcdad4',
   texture:'concrete', bay:3, tones:['#8a877f','#aaa79f','#c2bfb7','#a39f95']},
  /* TIMBER DECKING, and a composite beside it. A deck board is a LAID UNIT
     exactly as a paver is -- 5.5in wide, laid in a stagger -- so it needs no new
     recipe, only its real size; `fill` is the shadow gap between boards, which
     is what a laid material's fill means (the joint, not the unit).
     It is the one paving here you would really build ABOVE grade: raise the
     ground under it with the Grade tools and face the drop, and the composition
     is a deck rather than a painted rectangle. There is no `depth` on either,
     because decking is bought by the board and not by the yard.
     The tones are close on purpose: boards of one delivery vary a little, and
     a wide spread read as stripes, composite worst of all. */
  {id:'deck', label:'Timber decking', short:'Deck', group:'deck', fill:'#4a3625', plan:'#c8a87c',
   texture:'brick', unit:[60,5.5], tones:['#916d48','#a07b52','#ab865b','#8a6844']},
  {id:'composite', label:'Grey composite', short:'Composite', group:'deck', fill:'#3f4248', plan:'#b9bcc0',
   texture:'brick', unit:[60,5.5], tones:['#7a7f85','#82878d','#8b9096','#767b81']},
];
function pathColor(id){ return PATH_COLORS.find(c=>c.id===id)||PATH_COLORS[0]; }
function pathColorId(id){ return pathColor(id).id; }
function pathFill(t,snow){ const p=pathColor(t&&t.c);
  return snow ? mixHex(p.fill,'#eef2f8',0.42) : p.fill; }
function pathPlanFill(t){ return pathColor(t&&t.c).plan; }
/* Every bed material in this table is loose and spread to a depth, so a bed
   needs no per-row `depth` the way a path does -- BED_DEPTH_IN is the nominal
   the planting list quotes, and it is the depth selectionEstimate has always
   defaulted to for mulch. */
const BED_DEPTH_IN = 3;
/* A bog garden is dug and lined (a liner pricked for slow drainage) and filled
   with soil about this deep, which is what its line on the planting list quotes
   instead of a mulch (RHS: 30-45 cm). */
const BOG_DEPTH_IN = 18;
/* `snow` is how far snow buries the bed's colour: soil vanishes, an organic
   mulch mostly does, stone keeps showing (default 0.52). */
const BED_GROUPS = [['mulch','Soil & mulch'],['stone','Gravel & stone'],['wet','Wet ground']];
const BED_STYLES = [
  // soil follows the season (fill:null -> AMBIENCE.soil), so its grains are
  // derived from whatever that is rather than pinned to one brown
  {id:'soil', label:'Soil', short:'Soil', group:'mulch', fill:null, plan:'#ebe2c9', texture:'soil', tones:null, snow:0.76},
  {id:'mulch', label:'Bark mulch', short:'Bark', group:'mulch', fill:'#4a2b1e', plan:'#9d7558', texture:'mulch',
   tones:['#341d13','#6d4028','#946a4a','#583322'], snow:0.64},
  // Dyed black hardwood mulch: horticulturally nothing special, and on half the
  // front gardens in North America, so it is a real design choice to show.
  {id:'black', label:'Black mulch', short:'Black', group:'mulch', fill:'#24201d', plan:'#8c8680', texture:'mulch',
   tones:['#171412','#3b3530','#544b44','#2c2622'], snow:0.64},
  {id:'chips', label:'Wood chips', short:'Chips', group:'mulch', fill:'#6b5641', plan:'#cdb48e', texture:'chips',
   tones:['#4d3c2b','#977a57','#ad9069','#80776a'], snow:0.64},
  {id:'leaf', label:'Leaf litter', short:'Leaf', group:'mulch', fill:'#5a3f29', plan:'#b88c60', texture:'leaf',
   tones:['#47321f','#7d5836','#a07f52','#8a4f2c'], snow:0.64},
  // The default bed mulch across the whole Southeast, and nothing else in the
  // list looks remotely like it — long rusty needles rather than chips.
  {id:'pine', label:'Pine straw', short:'Pine', group:'mulch', fill:'#6b4527', plan:'#c9a173', texture:'needle',
   tones:['#8a5a30','#a8703c','#c39257','#7a4a26']},
  {id:'gravel', label:'Gravel', short:'Gravel', group:'stone', fill:'#958b73', plan:'#d6ceb8', texture:'gravel',
   tones:['#73695a','#ada28a','#c4b99c','#93856c']},
  // The size between crushed gravel and river cobble, and the one most people
  // actually mean by "gravel" in a bed or a patio.
  {id:'pea', label:'Pea gravel', short:'Pea', group:'stone', fill:'#8a8270', plan:'#d4cfc0', texture:'pebble',
   tones:['#776e60','#aaa18c','#c6beaa','#a08868']},
  // A river bar is grey AND tan AND rust, never one grey — the fourth tone is
  // doing real work here, and the light one stays close to the body tone
  // because where two pale cobbles overlap they merge into one pale blob.
  {id:'rock', label:'River rock', short:'Rock', group:'stone', fill:'#56564f', plan:'#c5c5bb', texture:'rock',
   tones:['#4e4e4a','#86867d','#a09f93','#8f7f68']},
  // Lava rock: porous, red-brown to near black, the bed stone of the Southwest.
  {id:'lava', label:'Lava rock', short:'Lava', group:'stone', fill:'#4a2a22', plan:'#c79a8a', texture:'lava',
   tones:['#24171a','#7a3c2c','#93523b','#5c2f28']},
  // Slate chippings: flat blue-grey flakes, the bed stone of British gardens.
  {id:'slatechip', label:'Slate chippings', short:'Slate', group:'stone', fill:'#4a5056', plan:'#b4b9c0', texture:'slatechip',
   tones:['#30353a','#6c737c','#80878f','#665e6a']},
  {id:'dg', label:'Decomposed granite', short:'DG', group:'stone', fill:'#b8986a', plan:'#e6d2ad', texture:'fines',
   tones:['#9c7d50','#c9a978','#dcc196','#a8865a']},
  // Raked gravel: pale granite gravel combed into lines, the Japanese dry garden.
  {id:'raked', label:'Raked gravel', short:'Raked', group:'stone', fill:'#c9c5bb', plan:'#ebe8e1', texture:'raked',
   tones:['#a19c91','#d4d0c6','#e3e0d8','#b7b2a7']},
  /* A BOG (0.9.154): ground kept wet, for the marginals that want their roots
     in water without standing in it and the bog perennials beside them. A bed
     like any other and planted like one, but wet: marginalOutOfReach counts it
     as water's edge, and the planting list quotes the soil for a lined bog
     (BOG_DEPTH_IN) instead of a mulch. Dark peat, moss and standing water. */
  {id:'bog', label:'Bog', short:'Bog', group:'wet', fill:'#34311f', plan:'#b2b58c', texture:'bog',
   tones:['#1f1b12','#4a4430','#6b7a37','#93a24f'], snow:0.7, wet:true},
];
function bedStyle(id){ return BED_STYLES.find(c=>c.id===id)||BED_STYLES[0]; }
function bedStyleId(id){ return bedStyle(id).id; }
function bedFill(t,amb){
  const b=bedStyle(t&&t.c), fill=b.fill||amb.soil;
  if (!amb.snow) return fill;
  return mixHex(fill,'#eef2f8',b.snow||0.52);
}
function bedPlanFill(t){ return bedStyle(t&&t.c).plan; }
/* Water. `fill` is the SHALLOW colour at the bank and `deep` the colour at full
   depth; `reach` is how many tiles it takes to shelve from one to the other, and
   is most of what tells the three apart at a glance — a pond drops away almost
   at once, a lake barely shelves inside a garden. `texture` picks the surface:
   still (pond), flowing (river), wind chop (lake). See the water block in
   world.js — depth and flow are read from a cached shore-distance field, not
   from the tile. */
const WATER_STYLES = [
  {id:'pond', label:'Pond', fill:'#5f9099', deep:'#33636f', edge:'#7da7a3', plan:'#9fc8d0',
   texture:'pond', reach:6},
  {id:'river', label:'River', fill:'#6f9fb0', deep:'#417d97', edge:'#8ab4b9', plan:'#a9d2df',
   texture:'river', reach:4},
  {id:'lake', label:'Lake', fill:'#4c7c96', deep:'#22506f', edge:'#789cae', plan:'#8fb7cf',
   texture:'lake', reach:12},
  /* A FORMAL POOL (0.9.154): built sides, so it is deep to its edge rather than
     shelving from a bank (reach 1); square-cornered whatever the garden's edge
     style (`crisp`: every edge of it is HARD in terrainUnitEdges, and a
     neighbour's edge facing it too); finished with a stone coping round its
     outline (POOL_COPING, drawn by drawWallCap, paintPoolCopings); and still to
     its margin, with none of a pond's reeds. */
  {id:'formal', label:'Formal pool', fill:'#3d6876', deep:'#2b4f5c', edge:'#9db7b6', plan:'#9ec3cc',
   texture:'formal', reach:1, crisp:true},
];
function waterStyle(id){ return WATER_STYLES.find(c=>c.id===id)||WATER_STYLES[0]; }
function waterStyleId(id){ return waterStyle(id).id; }
// the coping of a formal pool, in WALL_STYLES' terms so drawWallCap can lay it
const POOL_COPING={id:'coping', label:'Stone coping', cap:'coping', topIn:12, capIn:1.5, overIn:0, copeIn:24,
  capTone:'#c3bdb0', tone:'#a7a194', cope:'stone coping'};
/* CROSSINGS (0.9.154): a way over water. It is laid ON a water tile, as `x` on
   that tile's terrain record, so the water stays water underneath and undo, a
   save, a selection and Erase carry it with the tile; the 'none' row lifts it.
   A plank or slab bridge is a DECK: tiles of one kind side by side are one
   deck, its boards or slabs run across the way it spans (crossingRegions), and
   it lands a little way onto the bank at each end. A stepping stone is one
   stone a tile, the spacing a stepping stone is set at, as in a lawn. No
   handrails: the ground is baked under the planting, so a rail would have the
   plants behind it drawn over it. `riseIn` is how far the top stands above the
   water, `deckIn` the thickness that shows at its edge, `unitIn` a board's or
   a slab's width along the span. */
const CROSSING_TYPES=[
  {id:'none',    label:'No crossing',         short:'None'},
  {id:'stepping',label:'Stepping stones',     short:'Stepping',tone:'#aaa498', lo:'#7a756a', hi:'#c9c3b6', plan:'#cfc9bb', riseIn:2},
  {id:'slab',    label:'Stone slab bridge',   short:'Slab',    tone:'#9e998e', lo:'#6c685f', hi:'#bdb8ac', plan:'#c9c4b8', riseIn:5, deckIn:6, unitIn:36},
  {id:'plank',   label:'Timber plank bridge', short:'Plank',   tone:'#8c6a46', lo:'#5c4430', hi:'#ad885d', plan:'#d1b38f', riseIn:9, deckIn:6, unitIn:5.5},
];
function crossingType(id){ return CROSSING_TYPES.find(c=>c.id===id)||CROSSING_TYPES[0]; }
function crossingTypeId(id){ return crossingType(id).id; }
function crossingLabelFor(id){ return crossingType(id).label; }
/* Which material is laid ON which, when two of them meet. A path is laid over a
   bed — you cut a path THROUGH planting, the bed does not stop and restart — so
   a path outranks a bed, and a bed outranks the water it runs down to.
   The organic renderer needs this because smoothing a boundary means pulling
   the edge in off the tile line, and if BOTH sides do that a sliver of lawn
   opens between them. Only one side has to stay exact, though: rank decides
   which, the higher rank is painted last, and its curve lands on the other's
   fill rather than on grass. Materials of equal rank (two bed styles, two path
   colours) both stay exact and butt, which is what they should do. */
/* Lawn is the MATRIX the other three are cut into — you cut a bed out of it,
   you lay a path across it, you dig a pond in it — so it sits below all of
   them and never bleeds over anything. It needs no rank of its own WITHIN the
   kind, because the mown lawn a meadow meets along a mown path is the absence
   of a record rather than a second region (see LAWN_STYLES). */
const TERRAIN_RANK = { lawn:0, water:1, bed:2, path:3 };
function terrainRank(kind){ const r=TERRAIN_RANK[kind]; return r===undefined?2:r; }
/* Every terrain kind has a rank, so this table is also the one list of what a
   terrain record's `k` may be. The garden-file validator asks it rather than
   restating the kinds: it used to say ['path','bed','water'], written before
   lawn existed, and refused every shared garden with a meadow in it.
   Own-property and string-typed, because the question arrives from an imported
   file — `in` would admit 'toString', and hasOwnProperty alone coerces
   ['lawn'] to 'lawn'. */
function isTerrainKind(kind){
  return typeof kind==='string' && Object.prototype.hasOwnProperty.call(TERRAIN_RANK,kind);
}
/* How far a material's edge may be rounded at a corner, in TILES. This is one
   number per material because the two kinds of edge want opposite things and a
   single global value cannot serve both.
   A BED or a POND edge is a sweeping curve, and the amount it sweeps IS the
   look: left unbounded, a corner is cut by |(A-B)+(C-B)|/4, which grows with
   the runs either side, so a long lazy bed edge rounds three times as hard as a
   one-tile wobble (measured on a real garden: 1.38 ft against 0.54 ft). That
   gradient is what reads as naturalistic, and clamping it to a constant ~0.4 ft
   everywhere made beds look cut out with scissors.
   PAVING is the opposite. A patio is set out with straight runs and real
   corners, and letting the rounding grow with the shape is exactly what took
   3.76 ft off the corners of an 11x12 tile gravel patio and bowed 2.34 ft out of
   a straight 10-tile run. One tile — 18 inches — is a real edge radius and, more
   to the point, a bound. */
const TERRAIN_FILLET = { lawn:Infinity, bed:Infinity, water:Infinity, path:1.0 };
function terrainFillet(kind){ const r=TERRAIN_FILLET[kind]; return r===undefined?1.0:r; }
// terrain edge look: crisp tiles for the structured styles, smoothed curves
// for the naturalistic ones. Seeds game.edgeStyle from the questionnaire.
const FORMAL_EDGE_STYLES=['formal','modern','japanese'];
function edgeStyleFromType(type){ return FORMAL_EDGE_STYLES.includes(type)?'formal':'organic'; }
function edgeStyleId(s){ return s==='formal'?'formal':'organic'; }
function waterFill(t,snow){ const w=waterStyle(t&&t.c);
  return snow ? mixHex(w.fill,'#e8f0f5',0.58) : w.fill; }
function waterPlanFill(t){ return waterStyle(t&&t.c).plan; }
/* ---------- lawn ----------
   Grass was the ABSENCE of terrain: nine paving materials, seven bed
   materials, and no way to say what the green was. So the one surface most
   gardens are mostly made of could not be drawn, only left behind — no long
   meadow, no clover, no moss, and above all no MOWN PATH THROUGH ROUGH GRASS,
   which is the signature move of the planting style this whole app argues for.
   It could not be billed either: the estimator has always reported bed area
   and edging feet and had no idea how much turf it was looking at.

   `mown` is the "none" row, exactly as EDGING_STYLES and WALL_STYLES carry
   one: painting it REMOVES the record, because a tile with no terrain already
   draws as mown lawn and always has. That is what makes mowing a path a paint
   gesture with a brush size rather than an erase, and it is why lawn needs no
   per-material rank — the two things that meet along a mown path are a region
   and the bare ground, not two regions.

   `tint`/`mix` are mixed over the SEASON's grass (AMBIENCE.grass), so a meadow
   browns off in fall with the rest of the garden instead of being pinned to
   one green; `fill` overrides that outright and is for the one surface that
   does not care what month it is.
   `follow` is how far the season drags it, and it is not decoration: grass
   goes over in autumn and clover, thyme and moss do not — moss is at its best
   in November. Mixed at a flat 1 the whole list collapsed to one tan in fall
   (measured: five of six surfaces inside rgb(148-167,140-149,81-91)), which
   is both wrong about the plants and throws away the distinction the
   materials exist to draw. `tones` are the grain colours, dark to
   light, read by drawMaterialGrain exactly like a bed's. `cut` is the standing
   height in inches — display only, and the reason a lawn and a meadow are one
   tool rather than two. */
const LAWN_STYLES = [
  {id:'mown',   label:'Mown lawn',        short:'Mown',   texture:null, none:true, cut:2.5,
   plan:'#d7e2c0'},
  {id:'fescue', label:'No-mow fescue',    short:'No-mow', texture:'tussock', cut:8,
   tint:'#8fa563', mix:0.30, plan:'#cbdcae',
   tones:['#5c7040','#7d9455','#9aae6f','#6d8449']},
  {id:'meadow', label:'Long meadow',      short:'Meadow', texture:'meadow', cut:24,
   tint:'#a8a468', mix:0.42, plan:'#ccc99a',
   tones:['#6b7442','#93975a','#b6b47c','#7f8b4c']},
  {id:'flower', label:'Wildflower meadow',short:'Flower', texture:'flowermeadow', cut:20,
   tint:'#a3a76a', mix:0.38, plan:'#d2cf9f',
   tones:['#6b7442','#8f9557','#b2b178','#7a8749']},
  {id:'clover', label:'Clover lawn',      short:'Clover', texture:'clover', cut:4,
   tint:'#6f9a55', mix:0.34, follow:0.35, plan:'#c3dcae',
   tones:['#41603a','#5d7f47','#7c9c5c','#94ad6a']},
  {id:'thyme',  label:'Thyme lawn',       short:'Thyme',  texture:'tapestry', cut:3,
   tint:'#7d8f6a', mix:0.44, follow:0.30, plan:'#c8cfb2',
   tones:['#4a5a44','#6a7a58','#8a9670','#9b7f9a']},
  {id:'moss',   label:'Moss lawn',        short:'Moss',   texture:'moss', cut:1,
   tint:'#4f7346', mix:0.58, follow:0.15, plan:'#b6cdaa',
   tones:['#33512f','#456b3c','#5a824c','#6f9459']},
  /* STEPPING STONES, and they are a LAWN rather than a path on purpose: what
     you are looking at is grass with slabs set into it, so the grass has to be
     the surface and the stones the grain. Filed as a path it would have needed
     a material that draws no base -- every other paving covers its tile, which
     is what TERRAIN_RANK is about -- and the whole region machinery assumes a
     continuous surface. As a lawn it costs nothing: the base is the season's
     own grass, `mown` already proves the table can carry a row that is really
     an absence, and lawn is rank 0 so it never bleeds over anything.
     `noEdge` is the one thing it does need. A region strokes its outline, and
     a line drawn round a field of stepping stones marks a boundary where
     nothing changes -- the grass is the same grass on both sides of it. */
  {id:'stepstone', label:'Stepping stones', short:'Stones', texture:'stepstone', cut:2.5,
   tint:'#8fa36a', mix:0.10, noEdge:true, plan:'#cfd6c2',
   tones:['#5f5f58','#8b8a80','#a5a49a','#76756c']},
  // The one surface that does not follow the season: a fixed fill, and a grain
  // that is deliberately too even. That evenness IS the tell.
  {id:'turf',   label:'Artificial turf',  short:'Turf',   texture:'synthetic', cut:1.5,
   fill:'#5a8a4e', plan:'#a8c9a0',
   tones:['#456f3d','#578646','#699a54','#4e7a44']},
];
function lawnStyle(id){ return LAWN_STYLES.find(l=>l.id===id)||LAWN_STYLES[0]; }
function lawnStyleId(id){ return lawnStyle(id).id; }
function lawnLabelFor(id){ return lawnStyle(id).label; }
// the row that means "no record" — painting it lifts the lawn back to default
function lawnIsNone(id){ return !!lawnStyle(id).none; }
/* A lawn's base. Unlike a bed it is mixed over the SEASON's grass rather than
   laid on top of it, so a meadow is the same garden's autumn as the lawn
   beside it.
   mixCol, NOT mixHex, and the difference is not cosmetic: this is a CHAINED
   mix — the tint goes on the grass, then the season drags the result — so the
   second call is handed the first one's output. mixHex parses hex only and
   silently reads its own `rgb(...)` string as NaN, which clamps to black; the
   first cut of this did exactly that and rendered clover, thyme and moss as
   black tiles. mixCol goes through colorParts and takes either form. */
function lawnFill(t,amb){
  const L=lawnStyle(t&&t.c);
  const over=g=>L.tint ? mixCol(g,L.tint,L.mix==null?0.35:L.mix) : g;
  const follow=L.follow==null?1:L.follow;
  const seasonal=over((amb&&amb.grass&&amb.grass[0])||'#6f8f5a');
  // Summer is the anchor a reluctant surface is held back toward: it is the
  // month every one of these is doing what it was chosen for.
  const base = L.fill || (follow>=1 ? seasonal
    : mixCol(over(AMBIENCE.Summer.grass[0]), seasonal, follow));
  // Long grass stands up through a light fall, so it takes less of the snow
  // than a surface lying flat under it does.
  return (amb&&amb.snow) ? mixCol(base,'#eef2f8', L.cut>=12?0.5:0.68) : base;
}
function lawnPlanFill(t){ return lawnStyle(t&&t.c).plan; }
/* The GRAIN a lawn tile draws with — null for the 'mown' row. That row should
   never reach a record, because painting it removes one, but a hand-edited or
   shared file could carry it and it has to fall back to bare ground rather
   than to a flat green tile with no texture and no bevel. */
function lawnMaterial(c){ const L=lawnStyle(c); return L.texture ? L : null; }
/* Edging is the strip that separates a bed or a path from the LAWN. It is
   the last thing the Wave 5 estimator could measure and the app could not
   draw — `materialPerimeterFt` has been reporting exposed bed edge in feet
   for a material that did not exist.
   It rides the terrain record (`{k, c, e}`) exactly as a retaining wall rides
   the elevation record, so it inherits the ground-bake and region-trace
   invalidation that terrain edits already trigger.
   It is a property of the whole BED (0.9.142): the Edging tool writes it to
   every tile of the region a tap lands in (edgingRegionAt), and a tile painted
   onto an edged bed takes the bed's edging (edgingInheritedAt). It is still
   stored per tile, so a save is unchanged and an older build reads it.
   Units: `w` is the width ACROSS the run in draw units (a tile side, 18 in, is
   TILE_EDGE_PX, about 2.36 units an inch); `rise` is how far it stands proud in
   inches, drawn on the built-height scale (PX_PER_FT); `unitIn` is how far
   apart its joints or units are along the run. `kind` names the painter in
   drawEdgingRun, the way a fence names its `infill`: strip, cut, units,
   stones, teeth, logs, weave. `tones` vary laid units; `face` is the side of
   a standing strip, `top` its lit upper edge. A strip and a flush band are
   widened to at least a couple of device pixels (drawEdgingRun), because at
   the opening zoom a true steel strip is under one. */
const EDGING_GROUPS = [['strip','Strips & cut edges'],['laid','Brick, stone & concrete'],['wood','Timber & willow']];
const EDGING_STYLES = [
  {id:'none',   label:'No edging',      short:'None',   group:'strip', w:0},
  {id:'spade',  label:'Cut spade edge', short:'Spade',  group:'strip', w:4.2, kind:'cut', col:'#3f3222'},
  {id:'steel',  label:'Steel edging',   short:'Steel',  group:'strip', w:2.2, kind:'strip', rise:1.2,
   col:'#3a3b36', top:'#7c7e76', face:'#26271f'},
  {id:'alu',    label:'Aluminium edging', short:'Alu',    group:'strip', w:2.0, kind:'strip', rise:1.2,
   col:'#a7adae', top:'#e2e6e5', face:'#6f7577'},
  {id:'corten', label:'Corten strip',   short:'Corten', group:'strip', w:2.4, kind:'strip', rise:3,
   col:'#8d4c2c', top:'#c77a4c', face:'#5a2e18'},
  {id:'concrete', label:'Concrete mow strip', short:'Concrete', group:'laid', w:14, kind:'units', unitIn:48,
   col:'#bdb7aa', tones:['#c3bdb0','#b9b3a6','#bfb9ac'], joint:'#8a8478'},
  {id:'brick',  label:'Brick soldier course',  short:'Brick',  group:'laid', w:8.5, kind:'units', rise:1, unitIn:2.6,
   col:'#a35c43', tones:['#a65a40','#b76b4c','#924f39','#ad6248'], joint:'#cdbfa8', face:'#6c3a29'},
  {id:'sawtooth', label:'Brick sawtooth', short:'Sawtooth', group:'laid', w:5, kind:'teeth', rise:3.4, unitIn:4.4,
   col:'#a65a40', tones:['#a65a40','#b76b4c','#924f39'], face:'#6c3a29'},
  {id:'ropetop', label:'Rope-top tile', short:'Rope-top', group:'laid', w:3.6, kind:'strip', rise:5, rope:true, unitIn:12,
   col:'#b86948', top:'#d68a64', face:'#8a4a30'},
  {id:'setts',  label:'Stone setts',    short:'Setts',  group:'laid', w:9.4, kind:'units', rise:0.6, unitIn:4.2,
   col:'#96928a', tones:['#9e998f','#8a867d','#aaa599','#918c82'], joint:'#5c5952', face:'#605d56'},
  {id:'stone',  label:'Fieldstone edge', short:'Fieldstone', group:'laid', w:14, kind:'stones', rise:3.5, unitIn:5.6,
   col:'#9b9588', tones:['#a59f92','#8f897c','#b3ac9d','#81796c'], face:'#5b564d'},
  {id:'timber', label:'Timber board',   short:'Timber', group:'wood', w:3.6, kind:'strip', rise:2, unitIn:96,
   col:'#7f6243', top:'#b0906a', face:'#54402b'},
  {id:'logroll', label:'Log roll',      short:'Log roll', group:'wood', w:7, kind:'logs', rise:4, unitIn:3,
   col:'#7d5d3c', top:'#c8a97c', face:'#55402a'},
  {id:'willow', label:'Woven willow',   short:'Willow', group:'wood', w:4, kind:'weave', rise:6, unitIn:12,
   col:'#8c7556', top:'#b39b74', face:'#5e4c36'},
];
function edgingStyle(id){ return EDGING_STYLES.find(e=>e.id===id)||EDGING_STYLES[0]; }
function edgingStyleId(id){ return edgingStyle(id).id; }
function edgingLabelFor(id){ return edgingStyle(id).label; }
const ELEV_TOOLS = ['raise','lower','level'];
function isElevationTool(t){ return ELEV_TOOLS.includes(t); }
/* Fence materials. `infill` names the panel recipe drawFence paints between
   posts, exactly as a plant's `form` names its drawing branch — one
   data-driven painter, no per-style `f.style==='brick'` chains, so a new
   material is a data row. `post`/`rail`/`fill` are structure / horizontal
   member / panel; `cap` is the post top; `gateLeaf` overrides the infill for a
   gate's swinging leaf (a brick wall's gate is an iron gate, not a brick slab);
   `header` is what spans a gate opening; `heights` limits the material to the
   spans it is really built at — a split rail fence is not 8 ft tall and a
   privacy fence is not 3 ft. Omit `heights` to allow all of FENCE_HEIGHTS. */
const FENCE_STYLES = [
  {id:'black', label:'Black aluminium', short:'Black', infill:'bar', cap:'spear',
   header:'lintel', post:'#1e1d1b', rail:'#2f312f', fill:'#151514', heights:[3,4,5,6]},
  {id:'wood', label:'Wood picket', short:'Picket', infill:'picket', cap:'point',
   post:'#7b5636', rail:'#9a7148', fill:'#6a4529', heights:[3,4,5]},
  {id:'privacy', label:'Cedar privacy', short:'Privacy', infill:'privacy', cap:'flat',
   post:'#6b4a2f', rail:'#8a6440', fill:'#9d7247', heights:[5,6,8]},
  {id:'slat', label:'Horizontal slat', short:'Slat', infill:'slat', cap:'flat',
   post:'#4a423a', rail:'#7d6b55', fill:'#6a5b49', heights:[4,5,6,8]},
  {id:'rail', label:'Split rail', short:'Split rail', infill:'rail', cap:'flat',
   post:'#8a7355', rail:'#9c8465', fill:'#7d674c', heights:[3,4]},
  {id:'vinyl', label:'Vinyl', short:'Vinyl', infill:'picket', cap:'ball',
   post:'#eee8dc', rail:'#f8f3e8', fill:'#d8d0c2', heights:[3,4,5,6]},
  {id:'chainlink', label:'Chainlink', short:'Chainlink', infill:'chain', cap:'flat',
   header:'lintel', gateLeaf:'chain', post:'#68757a', rail:'#aab5b5', fill:'#d5dddd'},
  {id:'mesh', label:'Garden wire', short:'Wire', infill:'mesh', cap:'flat',
   header:'lintel', post:'#6b5a44', rail:'#8a7a62', fill:'#b9bfb8'},
  {id:'brick', label:'Brick wall', short:'Brick', infill:'masonry', cap:'coping', coursed:true,
   gateLeaf:'bar', post:'#8f4e3a', rail:'#a85f45', fill:'#6f382d', heights:[3,4,5,6]},
  {id:'stone', label:'Stone wall', short:'Stone', infill:'masonry', cap:'coping', coursed:false,
   gateLeaf:'bar', post:'#8d8a80', rail:'#9d9a90', fill:'#7c7a72', heights:[3,4,5,6]},
  {id:'woven', label:'Woven hurdle', short:'Hurdle', infill:'woven', cap:'flat',
   post:'#8a7550', rail:'#a08a5f', fill:'#b39a6b', heights:[3,4,5]},
  {id:'screen', label:'Bamboo screen', short:'Bamboo', infill:'screen', cap:'flat',
   post:'#7a6a4a', rail:'#8f7c56', fill:'#c2a86a', heights:[4,5,6,8]},
];
/* 3 ft low boundary, 4 ft the common yard/pool minimum, 5 ft semi-privacy (and
   the pool-barrier height a lot of municipalities actually require), 6 ft
   privacy, 8 ft deer. The 5 ft step is only worth having because the fence
   now draws at PX_PER_FT: at the old 26/36px hand-picked heights the whole
   4->6 ft range was 10px, so a 5 ft option would have differed from its
   neighbours by five pixels. It is a ~21px step now. */
const FENCE_HEIGHTS = [3,4,5,6,8];
function fenceStyle(id){ return FENCE_STYLES.find(f=>f.id===id)||FENCE_STYLES[0]; }
function fenceStyleId(id){ return fenceStyle(id).id; }
// the heights this material is really built at, in FENCE_HEIGHTS order
function fenceStyleHeights(id){
  const st=fenceStyle(id);
  return st.heights ? FENCE_HEIGHTS.filter(h=>st.heights.includes(h)) : FENCE_HEIGHTS.slice();
}
/* Snap a height onto what the material offers, nearest wins — so switching
   from a 3 ft split rail to Cedar Privacy lands on its shortest real height
   rather than silently resetting to the default. */
function fenceHeightFor(styleId,h){
  const opts=fenceStyleHeights(styleId);
  if (opts.includes(h)) return h;
  const want=FENCE_HEIGHTS.includes(h)?h:4;
  return opts.reduce((a,b)=>Math.abs(b-want)<Math.abs(a-want)?b:a, opts[0]);
}
function normalizeFenceDraft(d){
  d=d||{};
  const style=fenceStyleId(d.style);
  return {
    style,
    height:fenceHeightFor(style,d.height),
    gate:!!d.gate
  };
}
// drawn height of a placed fence, in screen px above its tile
function fenceDrawH(f){ return Math.round(fenceHeightFor(fenceStyleId(f&&f.style), f&&f.height)*PX_PER_FT); }
/* Built height, like a fence (PX_PER_FT, see the built-height note). `ft` is the
   top of the POST, where the fixture is mounted, and the head sits above it, so
   the overall height is ft + headIn/12.
   These used to be hand-picked PIXELS -- 18/42/30 -- which is the same bug the
   fences had before they moved onto this scale: against PX_PER_FT the lantern
   post drew 2 ft, half the drawn height of a little bluestem beside it and a
   third of the 6 ft fence it stands next to. Lighting was simply the system that
   never got the fix.
   Every member is sized in real INCHES for the seating reason: sized as a
   fraction of the post, a tall fixture grows a fat head.
   `poolFt` is the radius of light thrown at night, and it is the one number here
   that is an EFFECT rather than a measurement -- a real 6 ft lantern throws far
   more than 5 ft, and a pool that big washes the screen. It still scales with the
   fixture, so a post reads brighter than a path light.
   `glow:'up'` is the UPLIGHT, and it is why that fixture exists: every other one
   here lays a pool on the ground, and the thing that actually makes a garden at
   night is a can aimed up the trunk of a specimen tree -- which this catalog has
   two hundred of. It washes upward instead of pooling, so it reads as lighting
   the planting rather than the path.
   `finishes` is ordered BY THE FIXTURE, never by filtering LIGHT_FINISHES: a
   global order defaults a copper-and-brass path light to black, the same trap
   the water features documented. `graphite` is first wherever it appears because
   it is the metal every light in the app was drawn in before finishes existed,
   so a saved garden reopens looking exactly as it did. */
/* ---------- pergolas ----------
   The thing over a patio. A pergola is a ROOF FOOTPRINT, not a run: the tiles
   you lay are the area it covers, and the frame is derived from that shape
   (pergolaFrameAt, world.js) the way a real one is built -- posts at the
   corners and every PERGOLA_POST_TILES along, a beam along each long side on
   top of them, rafters across the short span at 18 in on centre with their
   tails overhanging the beams, and a middle beam when the span passes
   PERGOLA_SPAN_TILES. It was first modelled on the FENCE, one tile wide: every
   bay drew its own pair of posts 11 inches apart, so a pergola over a patio
   was a forest of posts under a roof two feet wide.
   It is built height like everything else (PX_PER_FT), measured to the top of
   the rafters: 7 ft is a walk-under arbour, 8 the standard, 9 what you build
   when you mean to grow a wisteria through it and still walk under the racemes.
   Members are real INCHES for the seating reason -- sized as a fraction of the
   height, a 9 ft pergola would grow 9-inch rafters -- and a material may carry
   its own `spec`, because an aluminium frame is slimmer than a timber one. */
const PERGOLA_HEIGHTS = [7,8,9];
const PERGOLA_POST_TILES = 8;              // 8 x 18in = 12 ft between posts along a beam
const PERGOLA_SPAN_TILES = 8;              // rafters span up to 12 ft before a middle beam
const PERGOLA_SPEC = {postIn:6, beamIn:9, beamWIn:3.5, rafterIn:7, rafterWIn:2, overhangIn:8, braceIn:20};
const PERGOLA_MATERIALS = [
  {id:'timber', label:'Timber',      short:'Timber', post:'#8a6a44', beam:'#9c7b52', hi:'#c2a074', brace:true},
  {id:'oak',    label:'Oak',         short:'Oak',    post:'#6f5432', beam:'#82653f', hi:'#a3845a', brace:true},
  {id:'white',  label:'Painted white',short:'White', post:'#ded9cf', beam:'#efebe2', hi:'#ffffff', brace:true},
  {id:'black',  label:'Black metal', short:'Black',  post:'#2b2b2f', beam:'#3a3a40', hi:'#6a6a74', brace:false,
   spec:{postIn:4, beamIn:7, beamWIn:2.5, rafterIn:5, rafterWIn:1.5}},
];
function pergolaSpec(mat){ return Object.assign({},PERGOLA_SPEC,pergolaMaterial(mat).spec||{}); }
function pergolaMaterial(id){ return PERGOLA_MATERIALS.find(m=>m.id===id)||PERGOLA_MATERIALS[0]; }
function pergolaMatId(id){ return pergolaMaterial(id).id; }
function pergolaHeightFor(h){
  const want=+h; return PERGOLA_HEIGHTS.includes(want)?want:8;
}
/* Festoon string lights, as a property of the ROOF: they are hung from its
   rafters, so a pergola is lit or it is not. 'none' is what every pergola saved
   before lights existed comes back as. */
const PERGOLA_LIGHTS=[
  {id:'none',    label:'No lights',              short:'None'},
  {id:'festoon', label:'Festoon string lights',  short:'Festoon'},
];
function pergolaLightsId(id){ return PERGOLA_LIGHTS.some(l=>l.id===id) ? id : 'none'; }
function normalizePergolaDraft(d){
  d=d||{};
  return {mat:pergolaMatId(d.mat), height:pergolaHeightFor(d.height), lights:pergolaLightsId(d.lights)};
}
// drawn height of the TOP of the rafters above the tile, in screen px -- fenceDrawH's sibling
function pergolaDrawH(p){ return pergolaHeightFor(p&&p.height)*PX_PER_FT; }
// "Timber pergola, 8 ft high" -- through fmtFeet, so it follows the units preference
function pergolaLabelFor(p){
  const d=normalizePergolaDraft(p);
  return `${pergolaMaterial(d.mat).label} pergola, ${fmtFeet(d.height)} high`+
    (d.lights==='festoon'?', with string lights':'');
}
const LIGHT_TYPES = [
  {id:'path', label:'Path light', short:'Path', kind:'path',
   ft:1.2, postIn:1.6, headIn:4,  headWIn:7,  poolFt:2.6,
   finishes:['graphite','black','bronze','copper','steel']},
  {id:'lantern', label:'Lantern post', short:'Lantern', kind:'post',
   ft:6,   postIn:3,   headIn:11, headWIn:9,  poolFt:5.4,
   finishes:['black','bronze','graphite','copper']},
  {id:'lamp', label:'Outdoor lamp', short:'Lamp', kind:'lamp',
   ft:3,   postIn:2.4, headIn:5,  headWIn:11, poolFt:3.6,
   finishes:['graphite','black','bronze','white','steel']},
  // aimed UP a trunk, so it throws further than its own six inches suggest
  {id:'uplight', label:'Uplight', short:'Uplight', kind:'spot', glow:'up',
   ft:0.55, postIn:1.2, headIn:6, headWIn:4,  poolFt:4.6,
   finishes:['graphite','black','bronze','copper','steel']},
  // a louvred bar that washes the tread below it and shows no lamp
  {id:'step', label:'Step light', short:'Step', kind:'step',
   ft:0.35, postIn:1,   headIn:3,  headWIn:8,  poolFt:1.9,
   finishes:['steel','black','bronze','graphite','white']},
  /* A BOLLARD: a solid column with a lit band under its cap. The modern path
     fixture, and unlike a path light it throws light all round, so its pool is
     wider than a path light's for a fixture about twice the height. Its post IS
     its body, which is why postIn is the column's diameter. */
  {id:'bollard', label:'Bollard', short:'Bollard', kind:'bollard',
   ft:2.3, postIn:6,   headIn:8,  headWIn:7,  poolFt:3.4,
   finishes:['black','graphite','steel','bronze','white']},
  /* A lantern hung from a SHEPHERD'S HOOK: the cottage garden's lamp post. The
     post rises to `ft`, the crook arcs up headIn over it and out hangIn to one
     side, and the lantern hangs below the crook's end, so the light is NOT over
     the post: lightHeadAt says where it is, and the pool is laid under it. */
  {id:'hook', label:"Shepherd's hook lantern", short:'Hook', kind:'hook',
   ft:5.2, postIn:1.4, headIn:4.5, headWIn:5, poolFt:4.2, hangIn:9, lanIn:8,
   finishes:['black','bronze','copper','graphite']},
  /* A GARDEN TORCH burns, so it has no lamp colour: `flame` gives it the fire's
     own light in place of a tone, and the tray offers no tone for it. By day it
     is unlit, a canister and a wick; headIn holds the canister AND the night
     flame above it, because the box has to. */
  {id:'torch', label:'Garden torch', short:'Torch', kind:'torch', flame:true,
   ft:4.6, postIn:1.6, headIn:11, headWIn:4.5, poolFt:4,
   finishes:['bamboo','black','bronze','copper']},
];
/* The metal, as a third axis -- exactly as POT_FINISHES, SEAT_FINISHES and
   WATER_FINISHES are: the material a fixture is made of is not a different
   fixture. `body` is the metal and `hi` its lit edge; drawLightArt reads these
   and never a literal, which is the convention the rest of the file keeps
   ("change the palette in data, not in code"). */
const LIGHT_FINISHES = [
  {id:'graphite', label:'Graphite',    short:'Graphite', body:'#3f4038', hi:'#6c6958'},
  {id:'black',    label:'Black metal', short:'Black',    body:'#26262a', hi:'#4f4f58'},
  {id:'bronze',   label:'Bronze',      short:'Bronze',   body:'#3f3128', hi:'#7a6049'},
  {id:'steel',    label:'Brushed steel', short:'Steel',  body:'#79808a', hi:'#b6bdc4'},
  {id:'copper',   label:'Aged copper', short:'Copper',   body:'#6b5237', hi:'#ab7a4d'},
  {id:'white',    label:'Matt white',  short:'White',    body:'#cfcbc1', hi:'#f0ede6'},
  // a torch's pole; the one finish that is not a metal, and only the torch is made in it
  {id:'bamboo',   label:'Bamboo',      short:'Bamboo',   body:'#9c7c48', hi:'#d2b77e'},
];
const LIGHT_TONES = [
  {id:'eco', label:'Amber', short:'Amber', col:'#ffbd66', glow:'rgba(255,170,72,',
   tip:'Amber: the wildlife-friendly colour, which draws far fewer insects'},
  {id:'warm', label:'Warm white', short:'Warm', col:'#ffd28a', glow:'rgba(255,194,112,'},
  {id:'bright', label:'Cool white', short:'Cool', col:'#f1f7ff', glow:'rgba(218,234,255,'},
];
function lightType(id){ return LIGHT_TYPES.find(l=>l.id===id)||LIGHT_TYPES[0]; }
function lightTone(id){ return LIGHT_TONES.find(l=>l.id===id)||LIGHT_TONES[1]; }
function lightTypeId(id){ return lightType(id).id; }
function lightToneId(id){ return lightTone(id).id; }
// the finishes this fixture is really made in, in its own order
function lightTypeFinishes(typeId){
  const t=lightType(typeId);
  const ids=(t.finishes&&t.finishes.length)?t.finishes:LIGHT_FINISHES.map(f=>f.id);
  return ids.map(id=>LIGHT_FINISHES.find(f=>f.id===id)).filter(Boolean);
}
// SNAP rather than reset, the way fenceHeightFor does: changing fixture should
// keep the metal you chose wherever that fixture is made in it
function lightFinishFor(typeId,finishId){
  const opts=lightTypeFinishes(typeId);
  return (opts.find(f=>f.id===finishId)||opts[0]).id;
}
function lightFinish(typeId,finishId){
  const id=lightFinishFor(typeId,finishId);
  return LIGHT_FINISHES.find(f=>f.id===id)||LIGHT_FINISHES[0];
}
// what drawLightArt paints with; never a literal in the painter
function lightColors(l){ return lightFinish(l&&l.type, l&&l.finish); }
function normalizeLightDraft(d){
  d=d||{};
  const type=lightTypeId(d.type);
  return {type, tone:lightToneId(d.tone), finish:lightFinishFor(type,d.finish)};
}
function lightDrawH(l){ return lightType(l&&l.type).ft*PX_PER_FT; }
// overall height in real feet, post plus head: what a tray chip fits itself to
function lightHeightFt(l){ const t=lightType(l&&l.type); return t.ft+t.headIn/12; }
// a torch: no lamp colour to choose, and none to name on the planting list
function lightIsFlame(l){ return !!lightType(l&&l.type).flame; }
/* The light a flame throws, in LIGHT_TONES' shape so the glow and the night
   map read it like any tone. Orange rather than the warm lamp's amber. */
const LIGHT_FLAME_TONE={id:'flame', label:'Flame', short:'Flame', col:'#ffb35c', glow:'rgba(255,146,62,'};
function lightToneOf(l){ return lightIsFlame(l) ? LIGHT_FLAME_TONE : lightTone(l&&l.tone); }
/* ---------- fire pits ----------
   A fire pit used to be three ellipses stacked two pixels apart — a flat grey
   ring with a hole in it, the last hardscape object still drawn as a DIAGRAM in
   a garden whose pots, seats and water features are solids at real size. It is
   built now the way those are: real inches through PX_PER_FT, so a 14 in wall
   stands the height of a 14 in wall, and out of a real MATERIAL, which is the
   other thing it lacked — a fire pit is a masonry job, a steel ring or a bowl
   on legs, and which one is most of the design decision.

   Three axes, the water feature's shape (§12d). The STYLE is how it is built
   and names the drawing branch (`form`: masonry, a thin steel ring, a raised
   bowl), the FINISH is what it is built in, and the SIZE is the shape and
   outside dimension it is sold at. A style names the finishes it is really
   made in, in its own order, and the first is its default; switching style
   SNAPS rather than resetting, so a charcoal brick pit switched to block stays
   charcoal. Only the bowl narrows the sizes, because a fire bowl is round.

   `wallIn` is the real height to the top of the cap and `thickIn` how far the
   cap reaches in from the outside edge, so the opening is the size less twice
   that. `capIn`/`capOverIn` are the cap course and how far it oversails the
   wall below, and `courseIn`/`unitIn`/`jointIn` the unit the wall is laid in —
   a brick is 8 in long in a 2 5/8 in course whatever pit it is in, and those
   are the numbers the drawing lays and the planting list counts
   (firepitMasonry). `bedIn` is the fire bed's height above the ground. */
const FIREPIT_SIZES = [
  {id:'round24', shape:'round', label:'24 in', plan:'24x24', wIn:24, dIn:24},
  {id:'round36', shape:'round', label:'36 in', plan:'36x36', wIn:36, dIn:36},
  {id:'round48', shape:'round', label:'48 in', plan:'48x48', wIn:48, dIn:48},
  {id:'square36', shape:'square', label:'36 sq', plan:'36x36', wIn:36, dIn:36},
  {id:'rect24x48', shape:'square', label:'24x48', plan:'24x48', wIn:48, dIn:24},
];
/* `name` is how the material reads in a sentence, with the finish in `{f}`:
   "tumbled brick", "corten steel", "copper". */
const FIREPIT_STYLES = [
  {id:'stone', label:'Stacked stone',  short:'Stone', form:'masonry', course:'stone', name:'{f}',
   wallIn:15, thickIn:7,    capIn:2.5,   capOverIn:1.25, courseIn:3.8,   unitIn:10, jointIn:0.5,   bedIn:3,
   finishes:['fieldstone','limestone','bluestone','sandstone']},
  {id:'brick', label:'Brick',          short:'Brick', form:'masonry', course:'brick', name:'{f} brick',
   wallIn:14, thickIn:7.5,  capIn:3.625, capOverIn:1,    courseIn:2.625, unitIn:8,  jointIn:0.375, bedIn:3,
   capUnitIn:2.25,       // a rowlock cap: bricks on edge, radiating, ends out
   finishes:['red','tumbled','buff','charcoal','whitewash']},
  {id:'block', label:'Concrete block', short:'Block', form:'masonry', course:'block', name:'{f} block',
   wallIn:15, thickIn:7,    capIn:3,     capOverIn:1,    courseIn:4,     unitIn:12, jointIn:0.25,  bedIn:3,
   finishes:['grey','tan','charcoal']},
  {id:'steel', label:'Steel',          short:'Steel', form:'ring',    name:'{f} steel',
   wallIn:12, thickIn:1.25, bedIn:1,
   finishes:['black','corten','stainless']},
  /* A bowl on a stand is sold up to about 40 in; wider than that it is a
     concrete bowl standing on the ground, and a 48 in wok on 4 in legs is what
     drawing one on legs produced. */
  {id:'bowl',  label:'Fire bowl',      short:'Bowl',  form:'bowl',    name:'{f}', shapes:['round'],
   sizes:['round24','round36'],
   wallIn:16, thickIn:1.5,  bowlIn:0.28, // the bowl is this fraction of its width deep
   finishes:['castiron','copper','corten']},
];
/* What a pit is built in. A masonry finish is the SPREAD its wall is laid from
   (`tones`) and the joint between (`mortar`); a metal is one `tone` with its
   highlight and its shadow. `fieldstone` is first because it is closest to the
   grey stone every fire pit was drawn in before materials existed, so a garden
   saved without one reopens looking like itself. */
const FIREPIT_FINISHES = [
  {id:'fieldstone', label:'Fieldstone',  tones:['#857d71','#978d7f','#726c63','#a39886','#8a7e6c','#7b7468'], mortar:'#5a544b'},
  {id:'limestone',  label:'Limestone',   tones:['#c3b89f','#b8ab90','#cfc5ae','#aea185','#c9bb9b'], mortar:'#8e8573'},
  {id:'bluestone',  label:'Bluestone',   tones:['#6d7880','#7c8890','#636d74','#86888a','#707b7c'], mortar:'#4b5156'},
  {id:'sandstone',  label:'Sandstone',   tones:['#b98c62','#c79c70','#a97e57','#cfa77d','#b3865d'], mortar:'#7f644a'},
  {id:'red',        label:'Red',         tones:['#a14c35','#984430','#aa5640','#92412e','#a64f38'], mortar:'#c3b8a6'},
  {id:'tumbled',    label:'Tumbled',     tones:['#8e4933','#a8664a','#743f31','#b57a5a','#80523f','#9b563f'], mortar:'#b9ae9c'},
  {id:'buff',       label:'Buff',        tones:['#c9a36b','#d3b07b','#bd965f','#dbbd8a','#c29c64'], mortar:'#8c8170'},
  {id:'charcoal',   label:'Charcoal',    tones:['#4e4745','#5a524e','#443e3c','#625955','#4a4442'], mortar:'#8c867d'},
  {id:'whitewash',  label:'Whitewashed', tones:['#ddd6ca','#e5dfd4','#d1c9bc','#cbb8ab','#d9d1c4'], mortar:'#b3aa9d'},
  {id:'grey',       label:'Grey',        tones:['#8f8d86','#9a978f','#85837d','#a3a098'], mortar:'#5d5b56'},
  {id:'tan',        label:'Tan',         tones:['#b09979','#bca685','#a48e70','#c5b091'], mortar:'#6f6250'},
  {id:'black',      label:'Black',       metal:true, tone:'#34322f', hi:'#6e6a64', dark:'#191816'},
  {id:'corten',     label:'Corten',      metal:true, tone:'#8b4b2c', hi:'#b9713f', dark:'#57301c', rust:true},
  {id:'stainless',  label:'Stainless',   metal:true, tone:'#a0a6ab', hi:'#eef1f3', dark:'#646a6f'},
  {id:'castiron',   label:'Cast iron',   metal:true, tone:'#2d2b29', hi:'#5f5b56', dark:'#151413'},
  {id:'copper',     label:'Copper',      metal:true, tone:'#a35f37', hi:'#e8a56d', dark:'#6a3a1f', hammered:true},
];
function firepitStyle(id){ return FIREPIT_STYLES.find(s=>s.id===id)||FIREPIT_STYLES[0]; }
function firepitStyleId(id){ return firepitStyle(id).id; }
function firepitFinishDef(id){ return FIREPIT_FINISHES.find(f=>f.id===id)||null; }
// the finishes a style is really made in, in its OWN order (waterFeatureFinishes)
function firepitStyleFinishes(styleId){
  return firepitStyle(styleId).finishes.map(firepitFinishDef).filter(Boolean);
}
// SNAP, not reset: keep the finish wherever the style is made in it
function firepitFinishFor(styleId,finishId){
  const opts=firepitStyleFinishes(styleId);
  return (opts.find(f=>f.id===finishId)||opts[0]).id;
}
// what the painter reads; never a literal in draw.js
function firepitFinish(styleId,finishId){ return firepitFinishDef(firepitFinishFor(styleId,finishId)); }
function firepitStyleShapes(styleId){ return firepitStyle(styleId).shapes||['round','square']; }
function firepitStyleSizes(styleId,shape){
  const st=firepitStyle(styleId), shapes=firepitStyleShapes(styleId);
  return FIREPIT_SIZES.filter(s=>shapes.includes(s.shape) && (!shape || s.shape===shape)
    && (!st.sizes || st.sizes.includes(s.id)));
}
function firepitSize(id,shape){
  const s=FIREPIT_SIZES.find(f=>f.id===id);
  if (s && (!shape || s.shape===shape)) return s;
  return FIREPIT_SIZES.find(f=>f.shape===(shape||'round'))||FIREPIT_SIZES[1];
}
/* A pit with no size named is the classic 36 in; one whose size its style is
   not made in (only reachable from a hand-edited or foreign file, since the
   tray offers nothing else) snaps to the nearest width that style does make. */
function firepitSizeFor(styleId,shape,sizeId){
  const opts=firepitStyleSizes(styleId,shape);
  const hit=opts.find(s=>s.id===sizeId); if (hit) return hit;
  const want=FIREPIT_SIZES.find(s=>s.id===sizeId);
  if (!want) return opts.find(s=>s.wIn===36&&s.dIn===36)||opts[0];
  let best=opts[0];
  for (const s of opts) if (Math.abs(s.wIn-want.wIn)+Math.abs(s.dIn-want.dIn) <
                            Math.abs(best.wIn-want.wIn)+Math.abs(best.dIn-want.dIn)) best=s;
  return best;
}
/* Before styles existed a record was {shape,size}; it resolves to stacked
   fieldstone at the same size and footprint. Only an oblong pit can be turned,
   and turning it twice is the same pit, so `face` is 0 or 1 there and 0
   everywhere else. */
function normalizeFirepitDraft(d){
  d=d&&typeof d==='object'?d:{};
  const style=firepitStyleId(d.style), shapes=firepitStyleShapes(style);
  let shape=d.shape==='square'?'square':'round';
  if (!shapes.includes(shape)) shape=shapes[0];
  const s=firepitSizeFor(style,shape,d.size);
  return {style, finish:firepitFinishFor(style,d.finish), shape:s.shape, size:s.id,
    face:s.wIn!==s.dIn ? normalizeFacing(d.face)%2 : 0};
}
function firepitTileSize(f){
  const d=normalizeFirepitDraft(f), s=firepitSize(d.size,d.shape);
  const w=Math.max(1,Math.ceil(s.wIn/TILE_IN)), h=Math.max(1,Math.ceil(s.dIn/TILE_IN));
  return d.face ? {w:h, h:w, spec:s} : {w, h, spec:s};
}
/* The pit's own dimensions in real inches, for the painter and the take-off
   alike. `hu`/`hv` are its outside half-extents along its own axes, `open` the
   half-extent of the opening, `bed` the fire bed's height. A small pit takes a
   thinner wall rather than closing up its own opening: a 24 in stone pit with
   the 7 in wall of a 48 in one would be a 10 in hole. */
function firepitDims(f){
  const d=normalizeFirepitDraft(f), st=firepitStyle(d.style), s=firepitSize(d.size,d.shape);
  const hu=s.wIn/2, hv=s.dIn/2, half=Math.min(hu,hv);
  const thick=Math.min(st.thickIn, half*0.4);
  const capOver=Math.min(st.capOverIn||0, thick*0.3);
  const H=st.wallIn, bowl=st.form==='bowl' ? Math.min(12, s.wIn*(st.bowlIn||0.28)) : 0;
  /* The bed is filled up toward the rim the way a built pit is — gravel or lava
     rock under the fire — and by how wide the opening is, because from a
     gardener's eye height the near rim hides anything deeper than about three
     quarters of the opening's half-width: a fire laid on the ground inside a
     15 in wall is a fire nobody can see. `bedIn` is the floor it never goes
     below. */
  const open=half-thick;
  const bed=st.form==='bowl' ? H-bowl*0.72 : H-Math.max(4,Math.min(H-(st.bedIn||1),open*0.72));
  // the floor the fire is laid on: a bowl's ash pools in the bottom of its curve
  const floor=st.form==='bowl' ? hu*0.52 : open;
  return {round:d.shape==='round', hu, hv, H, thick, capOver, capIn:st.capIn||0, bowl, open, bed, floor};
}
/* How a masonry pit is laid: the courses its wall takes, how many units close
   each course, and how many cap it. ONE function, because the drawing lays
   exactly these units and the planting list counts them — a take-off that
   disagreed with its own picture is the plan sheet's quantity bug again (§14b).
   A course closes on a whole number of units, so a round wall is laid with the
   joints opened a touch rather than a cut unit at the back. */
function firepitMasonry(f){
  const d=normalizeFirepitDraft(f), st=firepitStyle(d.style);
  if (st.form!=='masonry') return null;
  const g=firepitDims(d), wallH=g.H-g.capIn, pitch=st.unitIn+st.jointIn;
  const courses=Math.max(1,Math.round(wallH/st.courseIn));
  const faces=g.round ? [2*Math.PI*(g.hu-g.capOver)]
    : [g.hu,g.hv,g.hu,g.hv].map(h=>2*(h-g.capOver));
  const perFace=faces.map(len=>Math.max(g.round?6:1, Math.round(len/pitch)));
  /* The cap runs round the OPENING for a rowlock of bricks on edge — they touch
     at the inside and the joints open outward — and round the outside for a
     stone or block coping, which is sold by its own length. */
  const capPitch=(st.capUnitIn||st.unitIn*1.25)+st.jointIn;
  const capLen=st.capUnitIn ? (g.round ? 2*Math.PI*(g.open+g.thick*0.12) : 4*(g.hu+g.hv-2*g.thick))
    : (g.round ? 2*Math.PI*g.hu : 4*(g.hu+g.hv));
  const capUnits=Math.max(g.round?6:4, Math.round(capLen/capPitch));
  const perCourse=perFace.reduce((a,n)=>a+n,0);
  return {courses, courseH:wallH/courses, perFace, perCourse, capUnits,
    units:courses*perCourse+capUnits,
    // the wall's outside face, which is how natural stone is quoted
    faceSqFt:faces.reduce((a,len)=>a+len,0)*g.H/144};
}
/* What a pit's masonry comes to, for the planting list's sub-line: brick and
   block by the unit and natural stone by the face area it is quoted in, all
   from firepitMasonry's own layout. A steel ring or a bowl is one thing you
   buy, so it says nothing. */
function firepitTakeoffText(f,n){
  const d=normalizeFirepitDraft(f), st=firepitStyle(d.style), m=firepitMasonry(d);
  if (!m) return '';
  n=Math.max(1,n|0);
  const wall=m.courses*m.perCourse*n, cap=m.capUnits*n;
  if (st.course==='stone') return `about ${fmtAreaSqFt(m.faceSqFt*n)} of wall face and ${cap} cap stones`;
  if (st.course==='block') return `about ${wall} wall blocks and ${cap} caps`;
  return `about ${wall+cap} bricks, cap included`;
}
/* The size as it reads in a sentence and on a chip, in the reader's units.
   ASCII only: the label reaches the planting-list CSV, which Excel opens in the
   system codepage, so a multiplication sign would come back as mojibake. */
function firepitSizeText(s){
  const n=v=>metricUnits()?Math.round(v*CM_PER_IN):v, u=smallLengthUnit();
  const a=Math.min(s.wIn,s.dIn), b=Math.max(s.wIn,s.dIn);
  return a===b ? `${n(a)} ${u}` : `${n(a)} x ${n(b)} ${u}`;
}
function firepitSizeChip(s){
  const n=v=>metricUnits()?Math.round(v*CM_PER_IN):v;
  const a=Math.min(s.wIn,s.dIn), b=Math.max(s.wIn,s.dIn);
  return a===b ? `${n(a)} ${smallLengthUnit()}` : `${n(a)}x${n(b)}`;
}
function firepitNoun(d){
  d=normalizeFirepitDraft(d);
  const form=firepitStyle(d.style).form;
  return form==='bowl' ? 'fire bowl' : form==='ring'&&d.shape==='round' ? 'fire ring' : 'fire pit';
}
function firepitMaterialName(d){
  d=normalizeFirepitDraft(d);
  return firepitStyle(d.style).name.replace('{f}',firepitFinish(d.style,d.finish).label).toLowerCase();
}
function firepitLabelFor(d){
  d=normalizeFirepitDraft(d);
  const s=firepitSize(d.size,d.shape), noun=firepitNoun(d);
  const shape = d.shape==='round' ? (noun==='fire pit' ? ' round' : '')
    : s.wIn===s.dIn ? ' square' : ' rectangular';
  return `${firepitSizeText(s)}${shape} ${firepitMaterialName(d)} ${noun}`;
}
/* ---------- boulders and rocks ----------
   Three axes, the fire pit's and the water feature's (§12d, §12g). The TYPE is
   the rock's form and its size together, because the footprint it claims is a
   fact about both; the STONE is what it is; `face` turns it a quarter at a time.

   Every type states its REAL size — width and depth, and the height that stands
   above the ground, since a boulder is set a third deep — and the drawing reads
   those inches through PX_PER_FT, the scale a fence and a bench stand at. Before
   this the drawn size was a fraction of the footprint and nothing else, so two
   pairs of rows (small1/round1, small2/medium2) differed only in a grey and drew
   as the same rock under two names, and no rock had any height at all.

   The ids are the storage key, and every one that shipped keeps its footprint:
   a rock that grew on reopening would stand on whatever is planted beside it.
   A record saved before stones existed is FIELDSTONE, the grey every boulder was
   drawn in (and a dressed block granite, the nearest thing to the old flat grey
   slab). `wIn` runs along the footprint's `w` and must fit it, which is what
   keeps every rock inside its own tile diamonds; a test pins it. */
const BOULDER_FORMS = [
  {id:'round',    label:'Rounded',  name:'{s} boulder',
   stones:['fieldstone','granite','river','mossrock','limestone','sandstone','basalt']},
  {id:'angular',  label:'Angular',  name:'Angular {s} boulder',
   stones:['granite','basalt','fieldstone','limestone','sandstone','slate']},
  {id:'ledge',    label:'Ledge',    name:'{s} ledge stone',
   stones:['limestone','sandstone','slate','granite','fieldstone']},
  {id:'standing', label:'Standing', name:'{s} standing stone',
   stones:['granite','slate','basalt','sandstone','limestone','fieldstone']},
  {id:'group',    label:'Grouping', name:'{s} grouping',
   stones:['fieldstone','river','granite','mossrock','basalt','sandstone','limestone']},
  {id:'columns',  label:'Columns',  name:'{s} columns', one:'{s} column', stones:['basalt']},
  {id:'dressed',  label:'Dressed',  name:'Dressed {s} block', stones:['granite','limestone','sandstone','basalt']},
];
const BOULDER_TYPES = [
  {id:'small1',    form:'round',    w:1, h:1, wIn:12, dIn:11, hIn:8},
  {id:'round1',    form:'round',    w:1, h:1, wIn:18, dIn:16, hIn:12},
  {id:'small2',    form:'round',    w:2, h:2, wIn:26, dIn:23, hIn:16},
  {id:'medium2',   form:'round',    w:2, h:2, wIn:34, dIn:30, hIn:21},
  {id:'large32',   form:'round',    w:3, h:2, wIn:48, dIn:31, hIn:24},
  {id:'large3',    form:'round',    w:3, h:3, wIn:48, dIn:45, hIn:30},
  {id:'round4',    form:'round',    w:4, h:4, wIn:66, dIn:60, hIn:40},
  {id:'oblong21',  form:'round',    w:2, h:1, wIn:32, dIn:16, hIn:12, long:true},
  {id:'oblong31',  form:'round',    w:3, h:1, wIn:50, dIn:17, hIn:14, long:true},
  {id:'angular1',  form:'angular',  w:1, h:1, wIn:18, dIn:15, hIn:14},
  {id:'angular2',  form:'angular',  w:2, h:2, wIn:32, dIn:27, hIn:24},
  {id:'angular3',  form:'angular',  w:3, h:3, wIn:48, dIn:43, hIn:34},
  {id:'ledge2',    form:'ledge',    w:2, h:2, wIn:34, dIn:30, hIn:14},
  {id:'ledge32',   form:'ledge',    w:3, h:2, wIn:50, dIn:32, hIn:16},
  {id:'standing1', form:'standing', w:1, h:1, wIn:16, dIn:12, hIn:36},
  {id:'standing2', form:'standing', w:2, h:1, wIn:26, dIn:16, hIn:60},
  {id:'group2',    form:'group',    w:2, h:2, wIn:34, dIn:32, hIn:12, rocks:3},
  {id:'group3',    form:'group',    w:3, h:3, wIn:52, dIn:50, hIn:16, rocks:5},
  {id:'column1',   form:'columns',  w:1, h:1, wIn:15, dIn:13, hIn:36, rocks:1},
  {id:'columns2',  form:'columns',  w:2, h:2, wIn:32, dIn:30, hIn:48, rocks:3},
  {id:'rect32',    form:'dressed',  w:3, h:2, wIn:48, dIn:30, hIn:12},
  {id:'block21',   form:'dressed',  w:2, h:1, wIn:30, dIn:15, hIn:16},
];
/* What each stone looks like and weighs. `lo`/`tone`/`hi` are the shadow, body
   and lit colours a face is shaded between; the rest are how much of each mark
   the stone carries — `fleck` grain (granite's salt and pepper, basalt's pale
   vesicles), `bands` of bedding (slate's cleavage, sandstone's layers), `pits`
   (limestone's solution holes), `cracks`, `lichen` and `moss`. `smooth` is a
   water-worn stone: rounder, fainter facets, no cracks. `lbFt3` is the density a
   take-off weighs it by, because a boulder is ordered by the ton. */
const BOULDER_STONES = [
  {id:'fieldstone', label:'Fieldstone', tone:'#838174', lo:'#45433c', hi:'#c2bfad',
   fleck:['#5e5a51','#aaa694'], fleckN:0.55, cracks:0.7, lichen:0.6, mottle:0.09, lbFt3:165},
  {id:'granite',    label:'Granite',    tone:'#928d87', lo:'#4a4745', hi:'#d2cdc5',
   fleck:['#3c3a39','#c4a99d','#ebe7df'], fleckN:1.7, cracks:0.45, lichen:0.3, mottle:0.05, lbFt3:168},
  {id:'limestone',  label:'Limestone',  tone:'#b7ad97', lo:'#6a6150', hi:'#e3dcc8',
   fleck:['#9c8f74'], fleckN:0.3, pits:0.9, bands:0.3, bandSp:7, cracks:0.55, lichen:0.4, mottle:0.07, lbFt3:160},
  {id:'sandstone',  label:'Sandstone',  tone:'#b39274', lo:'#674c37', hi:'#dcc4a5',
   fleck:['#9a6e47'], fleckN:0.5, bands:0.75, bandSp:4.5, cracks:0.35, lichen:0.15, mottle:0.07, lbFt3:145},
  {id:'basalt',     label:'Basalt',     tone:'#5a5c5e', lo:'#26272a', hi:'#9a9da0',
   fleck:['#83868a','#36373a'], fleckN:0.9, cracks:0.5, lichen:0.3, mottle:0.05, lbFt3:180},
  {id:'slate',      label:'Slate',      tone:'#68727c', lo:'#30363e', hi:'#a7b0b8',
   fleck:['#525a63'], fleckN:0.25, bands:1, bandSp:2.6, cracks:0.25, lichen:0.2, mottle:0.06, lbFt3:172},
  {id:'mossrock',   label:'Moss rock',  tone:'#807f71', lo:'#46463e', hi:'#bebcaa',
   fleck:['#5c5c50','#a3a08c'], fleckN:0.4, cracks:0.45, lichen:1, moss:1, mottle:0.1, lbFt3:165},
  {id:'river',      label:'River rock', tone:'#8c8375', lo:'#4c463c', hi:'#d2c9b8',
   fleck:['#6e6557','#aca191'], fleckN:0.35, bands:0.18, bandSp:6, smooth:1, mottle:0.06, lbFt3:165},
];
function boulderType(id){ return BOULDER_TYPES.find(b=>b.id===id)||BOULDER_TYPES[1]; }
function boulderTypeId(id){ return boulderType(id).id; }
function boulderForm(id){ return BOULDER_FORMS.find(f=>f.id===id)||BOULDER_FORMS[0]; }
function boulderFormTypes(form){ return BOULDER_TYPES.filter(t=>t.form===form); }
function boulderStone(id){ return BOULDER_STONES.find(s=>s.id===id)||BOULDER_STONES[0]; }
// the stones a type is really sold in, in its form's order — the first is its default
function boulderTypeStones(type){ return boulderForm(boulderType(type).form).stones.map(boulderStone); }
/* A stone a type does not come in SNAPS to the type's first one rather than
   resetting the draft — the fire pit's rule — so switching a granite boulder to
   a grouping keeps granite and switching it to columns makes it basalt. */
function boulderStoneFor(type,stone){
  const list=boulderForm(boulderType(type).form).stones;
  return list.includes(stone) ? stone : list[0];
}
function normalizeBoulderDraft(d){
  d=d||{};
  const type=boulderTypeId(d.type);
  return {type, stone:boulderStoneFor(type,d.stone), face:normalizeFacing(d.face)};
}
/* A boulder's SHAPE belongs to the stone, not to the tile it stands on: its
   record carries the `seed` its shell is built from, so a stone moved with
   Select, turned with the selection, copied or pasted is the same stone where
   it lands. It was the origin tile's seed, read at draw time, so moving a rock
   two tiles made it a different rock. A record saved before this has none and
   falls back to the tile, which is the shape it has always had there — and
   selectionPayload stamps that onto it the moment a selection picks it up, so
   an old stone keeps its shape on its first move too.
   The draft never carries one (normalizeBoulderDraft drops it), so the
   eyedropper copies a stone's kind and never its shape. A new stone gets a
   fresh seed rather than its tile's: tied to the tile, a rock moved away and
   another placed on the same spot came out an exact twin. */
function boulderSeedAt(b,x,y){
  const s=b&&b.seed;
  return Number.isFinite(s) ? s>>>0 : tileSeed(x,y);
}
let boulderSeedCount=0;
function newBoulderSeed(x,y){
  return ((tileSeed(x,y)^Math.imul(Date.now()|0,0x9e3779b1)^Math.imul(++boulderSeedCount,0x85ebca6b))>>>0)||1;
}
// a turned rock that is longer one way swaps its footprint, as a seat does
function boulderTileSize(b){
  const spec=boulderType(b&&b.type), w=Math.max(1,spec.w||1), h=Math.max(1,spec.h||1);
  return normalizeFacing(b&&b.face)%2 ? {w:h, h:w, spec} : {w, h, spec};
}
/* The size as it reads on a chip and in a label, in the reader's units — the
   longer of the two, or a grouping's count. ASCII only: the label reaches the
   planting-list CSV. */
function boulderSizeText(spec){
  if (spec.form==='group') return `${spec.rocks} rocks`;
  if (spec.form==='columns') return spec.rocks>1 ? `set of ${spec.rocks}` : fmtLengthIn(spec.hIn,{ftAt:30});
  if (spec.form==='standing') return fmtLengthIn(spec.hIn,{ftAt:30})+' tall';
  const a=Math.max(spec.wIn,spec.dIn), b=Math.min(spec.wIn,spec.dIn);
  if (spec.w!==spec.h){
    if (metricUnits()) return `${Math.round(a*CM_PER_IN)} x ${Math.round(b*CM_PER_IN)} cm`;
    return `${a} x ${b} in`;
  }
  return fmtLengthIn(a,{ftAt:40});
}
function boulderSizeChip(spec){
  if (spec.form==='group') return `${spec.rocks} rocks`;
  if (spec.form==='columns') return spec.rocks>1 ? `Set of ${spec.rocks}` : 'Single';
  return boulderSizeText(spec).replace(' tall','').replace(' x ','x');
}
function boulderLabelFor(d){
  d=normalizeBoulderDraft(d);
  const spec=boulderType(d.type), form=boulderForm(spec.form), st=boulderStone(d.stone);
  let name=((spec.rocks===1&&form.one)||form.name).replace('{s}',st.label.toLowerCase());
  if (spec.long) name='Long '+name;
  name=name.charAt(0).toUpperCase()+name.slice(1);
  return `${name} (${boulderSizeText(spec)})`;
}
/* What it weighs, which is how a boulder is ordered. The buried third counts —
   it is delivered too — so the volume is taken over the WHOLE stone: a lumpy
   ellipsoid for a boulder (0.52 of its box, the ellipsoid's pi/6, a little more
   for a fractured or flat-bedded one), a hexagonal prism for a column, a box for
   a dressed block. A grouping is its rocks' sum. Rough on purpose: a quarry
   quotes by the ton, and the line reads "about". */
const BOULDER_BURIED={round:0.3, angular:0.25, ledge:0.25, standing:0.25, group:0.3, columns:0.15, dressed:0.05};
const BOULDER_FILL_K={round:0.52, angular:0.58, ledge:0.66, standing:0.55, group:0.52, columns:0.65, dressed:0.97};
function boulderWeightLb(d){
  d=normalizeBoulderDraft(d);
  const spec=boulderType(d.type), st=boulderStone(d.stone);
  const hTot=spec.hIn/(1-(BOULDER_BURIED[spec.form]||0.3)), k=BOULDER_FILL_K[spec.form]||0.52;
  let cuIn=k*spec.wIn*spec.dIn*hTot;
  // a grouping's rocks are a fraction of the box each, and a set of columns is three
  if (spec.form==='group') cuIn*=spec.rocks>3 ? 0.42 : 0.5;
  if (spec.form==='columns' && spec.rocks>1) cuIn*=0.5;
  return cuIn/1728*st.lbFt3;
}
/* A weight in the reader's units: pounds rounding to a sensible step, then US
   tons from 2,000 lb; kilograms, then tonnes from 1,000 kg. "about" belongs to
   the caller. */
function fmtWeightLb(lb){
  const v=Math.max(0,+lb||0);
  if (metricUnits()){
    const kg=v*0.45359237;
    if (kg>=1000) return `${trimNum(kg/1000,1)} t`;
    const step=kg<50?5:kg<250?10:25;
    return `${Math.max(step,Math.round(kg/step)*step).toLocaleString('en-US')} kg`;
  }
  if (v>=2000){ const t=trimNum(v/2000,1); return `${t} ton${t==='1'?'':'s'}`; }   // "about 1 tons" was the ledge
  const step=v<100?5:v<500?25:50;
  return `${Math.max(step,Math.round(v/step)*step).toLocaleString('en-US')} lb`;
}
function boulderTakeoffText(d,n){
  const each=boulderWeightLb(d); n=Math.max(1,n|0);
  return n>1 ? `about ${fmtWeightLb(each)} each, ${fmtWeightLb(each*n)} in all` : `about ${fmtWeightLb(each)}`;
}

/* ---------- vertical supports ----------
   A garden is designed vertically and this app could only draw flat: below 8ft
   of fence there was nothing between the ground and a tree. These are the
   things a climber grows ON — and they exist BECAUSE of the climber, which is
   why the rule between them is symmetric and strict: a `vine` may only be
   planted on a support, and only a `vine` may be planted on one.

   That is the CONTAINER bargain (§12b) rather than a new one. A pot does not
   own its planting — the plant stays an ordinary plant in game.plants on the
   same tile and `potAt` is the predicate that changes the rules — so the
   planting list, the bloom calendar, the plan sheet and discovery all keep
   working untouched. `supportAt` is the same predicate for the same reason.

   `form` names the drawing branch; `ft` is the real height a climber may reach
   on it, drawn through PX_PER_FT like a fence, so a 6ft obelisk and a 6ft
   fence hold their plants at the same height. `face:true` marks the ones that
   read differently when turned.

   0.9.158 rebuilt them and filled the gaps (docs: §12e). The trellis panel is a
   framed lattice now, diamond or square (`pattern:true` offers the choice), in a
   3 ft and a 6 ft width (`family`, the bench's idiom). New frames: a FAN trellis
   (one plant at its foot, `footIn` its ground and `wIn` its spread at the top),
   a WIRE trellis (posts and `wires` tensioned wires, what a rose is trained along
   and what a wisteria blurb asks for), a WIGWAM of `poles` canes, and a ROSE
   PILLAR. An arch's middle tiles are the way through it (`supportTileOpen`), so
   a path runs under it. Every number a drawing lays out (wires, poles) is read
   off this row by the drawing, the plan and the planting list alike. */
const SUPPORT_STYLES = [
  {id:'obelisk', label:'Obelisk',       short:'Obelisk', form:'obelisk', wIn:22, dIn:22, ft:7,
   materials:['timber','black','willow','white','sage','corten']},
  {id:'trellis', label:'Trellis panel', short:'Trellis', form:'panel',   wIn:36, dIn:4,  ft:6, face:true,
   family:'trellis', pattern:true, materials:['timber','white','sage','black','willow']},
  {id:'trellis6',label:'Trellis panel', short:'Trellis', form:'panel',   wIn:72, dIn:4,  ft:6, face:true,
   family:'trellis', pattern:true, materials:['timber','white','sage','black','willow']},
  {id:'fan',     label:'Fan trellis',   short:'Fan',     form:'fan',     wIn:32, footIn:18, dIn:4, ft:6, face:true,
   slats:7, materials:['timber','white','bamboo','willow']},
  {id:'wire',    label:'Wire trellis',  short:'Wires',   form:'wire',    wIn:72, dIn:4,  ft:6, face:true,
   wires:5, materials:['timber','black','corten']},
  {id:'arch',    label:'Garden arch',   short:'Arch',    form:'arch',    wIn:46, dIn:20, ft:8, face:true,
   materials:['black','timber','white','willow','corten']},
  {id:'wigwam',  label:'Wigwam',        short:'Wigwam',  form:'wigwam',  wIn:26, dIn:26, ft:7,
   poles:6, materials:['bamboo','willow']},
  {id:'pillar',  label:'Rose pillar',   short:'Pillar',  form:'pillar',  wIn:8,  dIn:8,  ft:8,
   materials:['timber','white','black','corten']},
];
/* `wood` is the member, `dark` its edge and shadow side, `light` its lit face
   and a lattice lath, `sheen` the light along a metal bar. `rod` marks a
   material that is a run of natural rods (drawn with a little seeded wander);
   `nodes` the joints a bamboo cane has. */
const SUPPORT_MATERIALS = [
  {id:'timber', label:'Timber',      wood:'#8a6a44', dark:'#5f4526', light:'#a8865c'},
  {id:'black',  label:'Black metal', wood:'#2c2c30', dark:'#191919', light:'#4a4a50', metal:true, sheen:'#74747c'},
  {id:'willow', label:'Woven willow',wood:'#a58b5c', dark:'#7a6339', light:'#c0a878', rod:true},
  {id:'white',  label:'Painted white',wood:'#e4dfd1', dark:'#9f998a', light:'#f8f5ec'},
  {id:'sage',   label:'Painted sage', wood:'#8a9d84', dark:'#566553', light:'#aebca7'},
  {id:'corten', label:'Corten',      wood:'#8b4b2a', dark:'#57301b', light:'#b06a3e', metal:true, sheen:'#c27a4c'},
  {id:'bamboo', label:'Bamboo',      wood:'#c2a964', dark:'#86703a', light:'#ddca8c', rod:true, nodes:true},
];
// the lattice patterns a panel is sold in
const SUPPORT_PATTERNS = [
  {id:'diamond', label:'Diamond'},
  {id:'square',  label:'Square'},
];
function supportStyle(id){ return SUPPORT_STYLES.find(s=>s.id===id)||SUPPORT_STYLES[0]; }
function supportStyleId(id){ return supportStyle(id).id; }
function supportMaterial(id){ return SUPPORT_MATERIALS.find(m=>m.id===id)||SUPPORT_MATERIALS[0]; }
// the sizes a frame is sold in: the two trellis panels are one panel with a Size row
function supportFamily(id){
  const s=supportStyle(id);
  return s.family ? SUPPORT_STYLES.filter(x=>x.family===s.family) : [s];
}
function supportSizeText(s){ return fmtFeet(s.wIn/12); }
// the screen and ground the drawing and the climber agree on: the arch springs here
const SUPPORT_ARCH_SPRING = 0.70;
// the materials a support is really made in — the potStyleSizes idiom, ordered
// by the FORM so the first one listed is its default (see waterFeatureFinishes)
function supportMaterials(id){
  const s=supportStyle(id);
  if (!s.materials) return SUPPORT_MATERIALS;
  return s.materials.map(m=>SUPPORT_MATERIALS.find(x=>x.id===m)).filter(Boolean);
}
function supportMaterialFor(styleId,matId){
  const opts=supportMaterials(styleId);
  return opts.some(m=>m.id===matId) ? matId : opts[0].id;
}
/* `pat` rides only a panel's record, so an obelisk never carries one into its
   sprite key or its planting-list line. A record from before 0.9.158 has none
   and is the diamond lattice every panel was drawn in. */
function normalizeSupportDraft(d){
  d=d&&typeof d==='object'?d:{};
  const style=supportStyleId(d.style), out={style, mat:supportMaterialFor(style,d.mat), face:normalizeFacing(d.face)};
  if (supportStyle(style).pattern) out.pat=SUPPORT_PATTERNS.some(p=>p.id===d.pat) ? d.pat : SUPPORT_PATTERNS[0].id;
  return out;
}
// the ground a frame claims: a fan's foot is narrower than its top
function supportTileSize(d){
  const s=supportStyle(d&&d.style);
  const tw=Math.max(1,Math.round((s.footIn||s.wIn)/TILE_IN)), td=Math.max(1,Math.round(s.dIn/TILE_IN));
  return normalizeFacing(d&&d.face)%2 ? {w:td,h:tw,spec:s} : {w:tw,h:td,spec:s};
}
/* An arch is the one frame you walk THROUGH: its legs stand on the end tiles of
   its run and every tile between them is the way through -- open ground that
   takes a path, a lawn or a low planting, and no climber. `i` is the tile's
   place along the run (0..n-1), `n` the run's length in tiles. */
function supportTileOpen(d,i,n){
  return supportStyle(d&&d.style).form==='arch' && n>2 && i>0 && i<n-1;
}
// "Timber obelisk", "3 ft painted white square trellis panel": size first where there is a choice of one
function supportLabelFor(d){
  d=normalizeSupportDraft(d);
  const s=supportStyle(d.style), m=supportMaterial(d.mat).label;
  const noun=(d.pat?d.pat+' ':'')+lowerFirst(s.label);
  return supportFamily(s.id).length>1 ? `${supportSizeText(s)} ${lowerFirst(m)} ${noun}` : cap(`${m} ${noun}`);
}
/* What the planting list says under a frame's line: what it IS, in the numbers
   a supplier or a builder asks for, read off the same row the drawing reads. */
function supportTakeoffText(d,n){
  d=normalizeSupportDraft(d); n=Math.max(1,n|0);
  const s=supportStyle(d.style);
  if (s.form==='wire'){
    const run=s.wIn/12, wire=run*s.wires*n;
    return `${s.wires} wires on ${fmtFeet(run)} between posts, ${fmtFeet(Math.ceil(wire))} of wire${n>1?' in all':''}`;
  }
  if (s.form==='wigwam') return `${s.poles} canes, ${fmtFeet(Math.ceil(s.ft+1))} long${n>1?`, ${s.poles*n} in all`:''}`;
  if (s.form==='panel'||s.form==='fan') return `${fmtFeet(s.wIn/12)} wide, ${fmtFeet(s.ft)} tall`;
  if (s.form==='arch') return `${fmtFeet(s.wIn/12)} wide, ${fmtFeet(s.ft)} tall, ${fmtLengthIn(s.dIn)} deep`;
  return `${fmtFeet(s.ft)} tall`;
}

/* ---------- water features ----------
   Pond, river and lake are AREAS — you paint them, they shelve from a bank,
   and they are the only water this app could draw. But the water that makes a
   garden is usually an OBJECT: a birdbath, a bubbling urn, a basin at the end
   of a path. That is the same argument seating was added on — you plant toward
   the view from a bench, and a water feature is what a path leads TO — and it
   is also the one garden object people ask for by name.

   Sizes are real inches, like seating and containers, and the footprint follows
   the fire-pit pattern: origin tile plus a claimed rectangle. A fire pit is the
   closest sibling in every way (a built focal point with a real footprint and
   its own tray sub-page), which is why these sit beside each other on Features.

   `form` names the drawing branch the way a plant names its `form` and a fence
   names its `infill`; `water` names how the water reads — still, welling up
   over a sealed vessel, or falling. `bed:true` means the vessel stands on a
   gravel reservoir rather than on open ground, which is what a modern bubbler
   actually is: no open water, nothing to drown in, and the reason those two
   are the ones people put in a garden with small children. */
const WATER_FEATURES = [
  {id:'birdbath',  label:'Birdbath',            short:'Birdbath',  form:'pedestal',
   wIn:26, dIn:26, hIn:34, water:'still',   finishes:['stone','slate','bronze']},
  {id:'urn',       label:'Bubbling urn',        short:'Urn',       form:'urn',
   wIn:26, dIn:26, hIn:32, water:'welling', bed:true, finishes:['stone','corten','glazed']},
  {id:'millstone', label:'Bubbling millstone',  short:'Millstone', form:'millstone',
   wIn:34, dIn:34, hIn:9,  water:'welling', bed:true, finishes:['stone','slate']},
  {id:'tiered',    label:'Tiered fountain',     short:'Tiered',    form:'tiered',
   wIn:40, dIn:40, hIn:62, water:'falling', finishes:['stone','slate','bronze']},
  {id:'tsukubai',  label:'Stone water basin',   short:'Stone basin', form:'tsukubai',
   wIn:22, dIn:22, hIn:15, water:'still',   finishes:['stone','slate']},
  {id:'spout',     label:'Wall spout & trough', short:'Wall spout', form:'spout',
   wIn:38, dIn:16, hIn:54, water:'falling', finishes:['corten','stone','bronze']},
  {id:'tank',      label:'Stock tank pool',     short:'Stock tank', form:'tank',
   wIn:70, dIn:70, hIn:24, water:'still',   finishes:['galv','corten']},
  {id:'pool',      label:'Reflecting basin',    short:'Basin pool', form:'basin',
   wIn:72, dIn:36, hIn:15, water:'still',   finishes:['stone','corten','slate']},
];
/* Finish is an axis of its own, like a seat's, because the same basin really is
   sold in cast stone and in corten and they are different design decisions. Not
   every form takes every finish — a stock tank is galvanised by definition —
   so a form may name the ones it is made in, exactly as a pot style names the
   sizes it comes in. */
const WATER_FINISHES = [
  {id:'stone',  label:'Cast stone',  body:'#9a9489', rim:'#b3ada1', dark:'#6f6a61'},
  {id:'slate',  label:'Slate',       body:'#6b7276', rim:'#868d91', dark:'#474d51'},
  {id:'corten', label:'Corten',      body:'#8d5134', rim:'#a86840', dark:'#5f341f'},
  {id:'bronze', label:'Bronze',      body:'#6e5a36', rim:'#8d7748', dark:'#463823'},
  {id:'glazed', label:'Glazed blue', body:'#3f6f86', rim:'#5b8ba2', dark:'#28495a'},
  {id:'galv',   label:'Galvanised',  body:'#8e949a', rim:'#aab0b6', dark:'#666c72'},
];
function waterFeature(id){ return WATER_FEATURES.find(w=>w.id===id)||WATER_FEATURES[0]; }
function waterFeatureId(id){ return waterFeature(id).id; }
function waterFinish(id){ return WATER_FINISHES.find(f=>f.id===id)||WATER_FINISHES[0]; }
/* The finishes a form is really made in — the potStyleSizes idiom, with one
   difference that matters: the order is the FORM's, not the table's, so the
   first one listed is the default. Filtering WATER_FINISHES instead made a
   stock tank default to corten because corten sits earlier in that table than
   galvanised, which is the one finish a stock tank is actually made in. */
function waterFeatureFinishes(id){
  const w=waterFeature(id);
  if (!w.finishes) return WATER_FINISHES;
  return w.finishes.map(fid=>WATER_FINISHES.find(f=>f.id===fid)).filter(Boolean);
}
function waterFinishFor(formId,finishId){
  const opts=waterFeatureFinishes(formId);
  return opts.some(f=>f.id===finishId) ? finishId : opts[0].id;
}
function normalizeWaterFeatureDraft(d){
  d=d&&typeof d==='object'?d:{};
  const form=waterFeatureId(d.form);
  return {form, finish:waterFinishFor(form,d.finish), face:normalizeFacing(d.face)};
}
/* Footprint in tiles. Same rounding as seating, so anything up to about 27in
   claims a single tile and overhangs it the way a shrub canopy does; the tank
   and the basin are genuinely large and take real ground. A quarter turn swaps
   the claim so it follows the drawing. */
function waterFeatureTileSize(d){
  const w=waterFeature(d&&d.form);
  const tw=Math.max(1,Math.round(w.wIn/TILE_IN)), td=Math.max(1,Math.round(w.dIn/TILE_IN));
  return normalizeFacing(d&&d.face)%2 ? {w:td,h:tw,spec:w} : {w:tw,h:td,spec:w};
}
function waterFeatureLabelFor(d){
  d=normalizeWaterFeatureDraft(d);
  return `${waterFinish(d.finish).label} ${waterFeature(d.form).label.toLowerCase()}`;
}

/* ---------- garden ornaments ----------
   The things a planting is planned AROUND that are neither furniture nor water:
   a focal point at the end of a path, a nest box in a border, a rain barrel at a
   downspout. Each is the one ornament a garden style of this app is planned
   around -- the stone lantern for Japanese, the bee hotel, feeder and nest box
   for Pollinator and wildlife planting, the rain barrel for a rain garden, the
   gazing ball for Cottage, the armillary and sundial for Formal -- and the
   sphere is the commonest sculpture set among grasses. All of them are bought,
   so unlike a pet they reach the planting list and the plan.

   The water feature's shape exactly (§12d): an origin tile, a claimed
   rectangle from real inches, a `form` naming the drawing branch, and the
   finishes a piece is really made in, in its own order, the first being its
   default. `group` is the heading it is listed under; `turns` says a Turn chip
   changes how it reads (a sphere looks the same every way round); `name` is
   how the planting list says it, {f} being the finish, lower-cased. */
const ORNAMENT_GROUPS = [
  {id:'focal',    label:'Focal points',   desc:'Something to plant toward'},
  {id:'wildlife', label:'For wildlife',   desc:'Food and shelter for birds and bees'},
  {id:'working',  label:'Working garden', desc:'Water and compost, where they are used'},
];
const ORNAMENTS = [
  {id:'sphere',   group:'focal', family:'sphere', label:'Stone sphere',     short:'Sphere',     form:'sphere',
   wIn:18, dIn:18, hIn:18, name:'{f} sphere',            finishes:['granite','concrete','corten']},
  {id:'sphere30', group:'focal', family:'sphere', label:'Large sphere',     short:'Large sphere', form:'sphere',
   wIn:30, dIn:30, hIn:30, name:'Large {f} sphere',      finishes:['granite','concrete','corten']},
  {id:'armillary',group:'focal', label:'Armillary sphere', short:'Armillary',  form:'armillary',
   wIn:18, dIn:18, hIn:48, name:'{f} armillary sphere',  finishes:['verdigris','bronze','iron'], turns:true},
  {id:'sundial',  group:'focal', label:'Sundial',          short:'Sundial',    form:'sundial',
   wIn:16, dIn:16, hIn:35, name:'{f} sundial',           finishes:['concrete','granite'], turns:true},
  {id:'gazing',   group:'focal', label:'Gazing ball',      short:'Gazing ball',form:'gazing',
   wIn:12, dIn:12, hIn:32, name:'{f} gazing ball',       finishes:['silver','cobalt','emerald']},
  {id:'lantern',  group:'focal', label:'Stone lantern',    short:'Lantern',    form:'lantern',
   wIn:21, dIn:21, hIn:52, name:'Stone lantern, {f}',     finishes:['granite','concrete'], turns:true},
  {id:'feeder',   group:'wildlife', label:'Bird feeder pole', short:'Feeder',  form:'feeder',
   wIn:18, dIn:8,  hIn:88, name:'Bird feeder pole, {f}', finishes:['green','copper','steel'], turns:true, chipTop:0.42},
  {id:'nestbox',  group:'wildlife', label:'Nest box on a post', short:'Nest box', form:'nestbox',
   wIn:10, dIn:12, hIn:68, name:'{f} nest box on a post',finishes:['cedar','sage','weathered'], turns:true, chipTop:0.45},
  {id:'bughotel', group:'wildlife', label:'Insect hotel',  short:'Bee hotel',  form:'hotel',
   wIn:24, dIn:11, hIn:50, name:'{f} insect hotel',      finishes:['larch','cedar'], turns:true},
  {id:'rainbarrel',group:'working', label:'Rain barrel',   short:'Rain barrel',form:'barrel',
   wIn:24, dIn:24, hIn:48, name:'{f} rain barrel',       finishes:['oak','green','slate','terracotta'], turns:true, gal:55},
  {id:'compost',  group:'working', label:'Compost bay',    short:'Compost',    form:'compost',
   wIn:36, dIn:36, hIn:36, name:'{f} compost bay',       finishes:['pine','cedar'], cuYd:1},
];
/* `mat` is how a finish is DRAWN -- stone takes speckle, metal a sheen on what
   faces up, glass a reflection, wood grain -- the seat finishes' convention. */
const ORNAMENT_FINISHES = [
  {id:'granite',  label:'Granite',      mat:'stone', body:'#8e8a83'},
  {id:'concrete', label:'Cast stone',   mat:'stone', body:'#aaa498'},
  {id:'corten',   label:'Corten',       mat:'metal', body:'#8f5233'},
  {id:'verdigris',label:'Verdigris',    mat:'metal', body:'#5e8c7a'},
  {id:'bronze',   label:'Bronze',       mat:'metal', body:'#76603a'},
  {id:'iron',     label:'Black iron',   mat:'metal', body:'#34332f'},
  {id:'silver',   label:'Silver',       mat:'glass', body:'#a9b6bd'},
  {id:'cobalt',   label:'Cobalt',       mat:'glass', body:'#2c4d97'},
  {id:'emerald',  label:'Emerald',      mat:'glass', body:'#25744c'},
  {id:'green',    label:'Green',        mat:'paint', body:'#3f6a3a'},
  {id:'copper',   label:'Copper',       mat:'metal', body:'#a8673a'},
  {id:'steel',    label:'Brushed steel',mat:'metal', body:'#9aa0a4'},
  {id:'cedar',    label:'Cedar',        mat:'wood',  body:'#9b6444'},
  {id:'sage',     label:'Painted sage', mat:'paint', body:'#7f9378'},
  {id:'weathered',label:'Weathered',    mat:'wood',  body:'#8b867d'},
  {id:'larch',    label:'Larch',        mat:'wood',  body:'#b0834f'},
  {id:'pine',     label:'Pine',         mat:'wood',  body:'#bea173'},
  {id:'oak',      label:'Oak',          mat:'wood',  body:'#83583a'},
  {id:'slate',    label:'Slate grey',   mat:'paint', body:'#5b6166'},
  {id:'terracotta',label:'Terracotta',  mat:'paint', body:'#a65f3e'},
];
function ornamentGroup(id){ return ORNAMENT_GROUPS.find(g=>g.id===id)||ORNAMENT_GROUPS[0]; }
function ornamentKind(id){ return ORNAMENTS.find(o=>o.id===id)||ORNAMENTS[0]; }
function ornamentKindId(id){ return ornamentKind(id).id; }
// the pieces sold in more than one size (the stone spheres), offered as one with a Size row
function ornamentFamily(id){
  const o=ornamentKind(id);
  return o.family ? ORNAMENTS.filter(x=>x.family===o.family) : [o];
}
function ornamentFinish(id){ return ORNAMENT_FINISHES.find(f=>f.id===id)||ORNAMENT_FINISHES[0]; }
// the finishes a piece is really made in, in ITS order (waterFeatureFinishes)
function ornamentFinishes(id){
  return ornamentKind(id).finishes.map(fid=>ORNAMENT_FINISHES.find(f=>f.id===fid)).filter(Boolean);
}
// a finish the new piece is not made in snaps to its first, the fire pit's rule
function ornamentFinishFor(kindId,finishId){
  const opts=ornamentFinishes(kindId);
  return opts.some(f=>f.id===finishId) ? finishId : opts[0].id;
}
function normalizeOrnamentDraft(d){
  d=d&&typeof d==='object'?d:{};
  const kind=ornamentKindId(d.kind);
  return {kind, finish:ornamentFinishFor(kind,d.finish), face:normalizeFacing(d.face)};
}
/* Footprint in tiles, the water features' rounding: anything up to ~27 in
   claims one tile and overhangs it the way a shrub canopy does; the large
   sphere and the compost bay take real ground. A quarter turn swaps it. */
function ornamentTileSize(d){
  const o=ornamentKind(d&&d.kind);
  const tw=Math.max(1,Math.round(o.wIn/TILE_IN)), td=Math.max(1,Math.round(o.dIn/TILE_IN));
  return normalizeFacing(d&&d.face)%2 ? {w:td,h:tw,spec:o} : {w:tw,h:td,spec:o};
}
/* The planting list's sub-line: what you would ask a supplier for. A sphere is
   sold by its diameter, a rain barrel by what it holds, a compost bay by its
   volume, and everything else by how tall it stands. */
const L_PER_GAL=3.78541;
function ornamentTakeoffText(d,n){
  const o=ornamentKind(normalizeOrnamentDraft(d).kind);
  // a sphere is sold by its diameter in inches: "30 in", never "2.5 ft"
  if (o.form==='sphere') return `${fmtLengthIn(o.wIn,{ftAt:Infinity})} across`;
  if (o.gal) return `holds ${metricUnits()?Math.round(o.gal*L_PER_GAL/5)*5+' L':o.gal+' US gal'}, ${fmtLengthIn(o.hIn)} tall on its stand`;
  if (o.cuYd) return `${fmtLengthIn(o.wIn)} square, holds about ${fmtVolumeCuYd(o.cuYd)}`;
  return `${fmtLengthIn(o.hIn)} tall`;
}
function ornamentLabelFor(d){
  d=normalizeOrnamentDraft(d);
  const s=ornamentKind(d.kind).name.replace('{f}',ornamentFinish(d.finish).label.toLowerCase());
  return s[0].toUpperCase()+s.slice(1);
}

/* ---------- garden pets: a cat or dog as ornament ----------
   All that survives of the retired avatar. A pet is a one-tile decoration with
   no behaviour: it never moves, casts no shade, and is deliberately left OFF
   the design plan and the planting list, which are the documents a client
   sees. Coats are stored by ID (not hex) so the palette can be retuned without
   rewriting saves — same contract as fence styles and path colours. */
const PET_SPECIES = [
  {id:'cat', label:'Cat'},
  {id:'dog', label:'Dog'},
];
/* `d` is the shadow tone: it draws the tail, the legs, the dog's ears and the
   eye patch, so it is what gives a coat its structure. A pale coat needs a
   MUCH deeper `d` than its body colour suggests, or the animal reads as a
   featureless blob against light grass — that is what was wrong with Birch. */
const PET_COATS = [
  {id:'marmalade', label:'Marmalade', c:'#d98a4a', d:'#a35a2e'},
  {id:'russet',    label:'Russet',    c:'#b4562c', d:'#7d3418'},
  {id:'cocoa',     label:'Cocoa',     c:'#7a5236', d:'#54371f'},
  {id:'fawn',      label:'Fawn',      c:'#cfa871', d:'#9a7440'},
  {id:'cream',     label:'Cream',     c:'#e8d9b8', d:'#b99a63'},
  {id:'birch',     label:'Birch',     c:'#f2ede1', d:'#a1957f'},
  {id:'smoke',     label:'Smoke',     c:'#9a9aa2', d:'#66666f'},
  {id:'charcoal',  label:'Charcoal',  c:'#4a4a52', d:'#2e2e34'},
  {id:'ink',       label:'Ink',       c:'#2c2b30', d:'#141317'},
];
const PET_MARKS = [
  {id:'solid',  label:'Solid'},
  {id:'tuxedo', label:'Tuxedo'},
  {id:'patch',  label:'Eye patch'},
];
/* Socks. `c:null` means "same as the coat's shadow", i.e. no socks at all.
   Small, and entirely the point: somebody's black dog has brown feet. */
const PET_PAWS = [
  {id:'match', label:'No socks', c:null},
  {id:'brown', label:'Brown',    c:'#7d5533'},
  {id:'tan',   label:'Tan',      c:'#c9a271'},
  {id:'white', label:'White',    c:'#f4efe4'},
  {id:'black', label:'Black',    c:'#1d1c20'},
];
function petSpecies(id){ return PET_SPECIES.find(s=>s.id===id)||PET_SPECIES[0]; }
function petCoat(id){ return PET_COATS.find(c=>c.id===id)||PET_COATS[0]; }
function petMark(id){ return PET_MARKS.find(m=>m.id===id)||PET_MARKS[0]; }
function petPaw(id){ return PET_PAWS.find(p=>p.id===id)||PET_PAWS[0]; }
function normalizePetDraft(d){
  d=d&&typeof d==='object'?d:{};
  return {species:petSpecies(d.species).id, coat:petCoat(d.coat).id,
    mark:petMark(d.mark).id, paws:petPaw(d.paws).id};
}

/* ---------- containers ----------
   A pot is the only thing in the app that makes PAVING plantable. Every
   planting route refuses `path` terrain — correctly, you cannot dig a gravel
   drive — so before containers a courtyard, patio or roof terrace was a garden
   this app could draw and not plant. That is the reason they exist; the
   ornament is a bonus.

   Style and size are independent the way a fence's material and height are, so
   terracotta comes in every size rather than each combination being its own
   row. `hIn` is a real height and the pot draws through PX_PER_FT (§11d); its
   SOIL is what lifts the plant's draw anchor (potSoilLiftPx). `form` names the
   silhouette the way a plant names its `form` — one painter, no per-style
   branches. */
const POT_STYLES = [
  {id:'terracotta', label:'Terracotta',   short:'Terracotta', form:'taper',  body:'#b4633f', rim:'#c97a53', soil:'#4a3a2a',
    natural:'Terracotta', finishes:['aged','whitewash','charcoal','sage']},
  {id:'glazed',     label:'Glazed blue',  short:'Glazed',     form:'belly',  body:'#3f6f86', rim:'#54889e', soil:'#4a3a2a',
    natural:'Blue', finishes:['green','teal','cobalt','oxblood','honey','cream','charcoal']},
  {id:'concrete',   label:'Cast stone',   short:'Stone',      form:'square', body:'#9a9789', rim:'#aeab9d', soil:'#4a3a2a',
    natural:'Grey', finishes:['charcoal','buff','slate','sage']},
  {id:'timber',     label:'Timber box',   short:'Timber',     form:'crate',  body:'#7d6142', rim:'#96774f', soil:'#4a3a2a',
    natural:'Oak', finishes:['driftwood','forest','black','slate']},
  {id:'metal',      label:'Galvanised',   short:'Metal',      form:'tub',    body:'#8e949a', rim:'#a9afb5', soil:'#4a3a2a',
    natural:'Zinc', finishes:['black','copper','corten','forest']},
  {id:'urn',        label:'Classical urn',short:'Urn',        form:'urn',    body:'#8b8478', rim:'#a09889', soil:'#4a3a2a',
    natural:'Stone', finishes:['lead','verdigris','whitewash','charcoal']},
  {id:'trough',     label:'Long trough',  short:'Trough',     form:'trough', body:'#8a8175', rim:'#9d9488', soil:'#4a3a2a',
    natural:'Stone', sizes:['trough36','trough54'], finishes:['charcoal','corten','driftwood','sage']},
];
/* ---------- pot colour ----------
   What a vessel is finished in, as a third axis rather than more rows above: a
   style is the SHAPE (one `form`, one painter), so seven forms times a handful
   of colours is far more range than seven more near-duplicate styles, and it is
   the axis SEAT_FINISHES and WATER_FINISHES already set.

   Two rules carried over from those, both load-bearing. A style names the
   finishes that vessel is really MADE in, in its own order (the water feature's
   rule, §12d) — terracotta does not come in cobalt — so this table is the
   palette and the style is the menu. And a style's OWN body/rim stay on the
   style as its natural finish: it is the first chip, it is what `finish:''`
   means, and it is what a garden that saved no finish at all comes back as.
   That is also why there is no stone entry here duplicating cast stone's grey
   to three decimals — three indistinguishable swatches in the picker would cost
   more than the tidiness bought. `rim` is always the lighter tone, because
   drawPotArt strokes the mouth with it. */
const POT_FINISHES = [
  {id:'aged',      label:'Aged',      body:'#a8836a', rim:'#bc9a80'},
  {id:'whitewash', label:'Whitewash', body:'#d6cec0', rim:'#e6e0d5'},
  {id:'cream',     label:'Cream',     body:'#d9cfb5', rim:'#e7decb'},
  {id:'buff',      label:'Buff',      body:'#b8ab90', rim:'#c9bda4'},
  {id:'honey',     label:'Honey',     body:'#b4863c', rim:'#c79e58'},
  {id:'oxblood',   label:'Oxblood',   body:'#7d3230', rim:'#97463f'},
  {id:'copper',    label:'Copper',    body:'#9a5a34', rim:'#b57347'},
  {id:'corten',    label:'Corten',    body:'#8a4a2c', rim:'#a3603b'},
  {id:'sage',      label:'Sage',      body:'#7d8b73', rim:'#94a189'},
  {id:'green',     label:'Green',     body:'#4a7a52', rim:'#5f9166'},
  {id:'forest',    label:'Forest',    body:'#3c5440', rim:'#506a52'},
  {id:'verdigris', label:'Verdigris', body:'#5d8070', rim:'#779783'},
  {id:'teal',      label:'Teal',      body:'#2f6f6b', rim:'#438a84'},
  {id:'cobalt',    label:'Cobalt',    body:'#34538e', rim:'#4c6daa'},
  {id:'slate',     label:'Slate',     body:'#5f6a72', rim:'#77828a'},
  {id:'lead',      label:'Lead',      body:'#6a6e72', rim:'#83878b'},
  {id:'driftwood', label:'Driftwood', body:'#9a9183', rim:'#ada596'},
  {id:'charcoal',  label:'Charcoal',  body:'#4b4b4d', rim:'#5f5f62'},
  {id:'black',     label:'Black',     body:'#2c2b2e', rim:'#434246'},
];
/* Real diameters. Everything up to 24in claims a single tile — a tile is 18
   inches, so a big pot overhangs its own tile the way a shrub's canopy does,
   which is honest and keeps placement a one-tile question. The troughs are
   genuinely long, so they take a real multi-tile footprint like a fire pit. */
/* No `label`: a size is said through potSizeText, in the reader's units. The
   rows carried '18 in' as a string, so a metric planting list ordered an
   "18 in terracotta" beside a "91 cm" fire pit. */
const POT_SIZES = [
  {id:'p10', wIn:10, hIn:9,  round:true},
  {id:'p14', wIn:14, hIn:13, round:true},
  {id:'p18', wIn:18, hIn:16, round:true},
  {id:'p24', wIn:24, hIn:21, round:true},
  {id:'p30', wIn:30, hIn:26, round:true},
  {id:'trough36', wIn:36, hIn:16, round:false},
  {id:'trough54', wIn:54, hIn:16, round:false},
];
function potStyle(id){ return POT_STYLES.find(p=>p.id===id)||POT_STYLES[0]; }
function potSizeDef(id){ return POT_SIZES.find(p=>p.id===id)||POT_SIZES[2]; }
// a pot is sold by the inch, never by the foot: "30 in", not "2.5 ft"
function potSizeText(sz){ return fmtLengthIn((sz&&sz.wIn)||potSizeDef().wIn,{ftAt:Infinity}); }
// the sizes a vessel is really made in — a trough is not a 10in pot
function potStyleSizes(id){
  const st=potStyle(id);
  return st.sizes ? POT_SIZES.filter(s=>st.sizes.includes(s.id)) : POT_SIZES.filter(s=>s.round);
}
function potSizeFor(styleId,sizeId){
  const opts=potStyleSizes(styleId);
  return opts.some(s=>s.id===sizeId) ? sizeId : opts[Math.min(2,opts.length-1)].id;
}
// footprint in tiles; only the troughs are wider than one
function potTileSize(d){
  const s=potSizeDef(potSizeFor(potStyleId(d&&d.style), d&&d.size));
  const w=Math.max(1,Math.round(s.wIn/TILE_IN));
  return normalizeFacing(d&&d.face)%2 ? {w:1,h:w} : {w,h:1};
}
function potStyleId(id){ return potStyle(id).id; }
function potFinishDef(id){ return POT_FINISHES.find(f=>f.id===id)||null; }
// the finishes a vessel is really made in, natural first — '' IS the natural one
function potStyleFinishes(styleId){
  const st=potStyle(styleId);
  return [{id:'', label:st.natural||st.short||st.label, body:st.body, rim:st.rim}]
    .concat((st.finishes||[]).map(potFinishDef).filter(Boolean));
}
/* Snaps rather than resets when the style changes, the way fenceHeightFor and
   waterFinishFor do: a charcoal pot switched from terracotta to cast stone
   stays charcoal, and one switched to a vessel that is not made in its colour
   falls back to that vessel's own natural finish. */
function potFinishFor(styleId,finishId){
  return potStyleFinishes(styleId).some(f=>f.id===finishId) ? (finishId||'') : '';
}
// the two colours drawPotArt paints with, for any vessel
function potColors(d){
  const id=potFinishFor(d&&d.style, d&&d.finish);
  const f=potStyleFinishes(potStyleId(d&&d.style)).find(x=>x.id===id), st=potStyle(d&&d.style);
  return f ? {body:f.body, rim:f.rim} : {body:st.body, rim:st.rim};
}
function normalizePotDraft(d){
  d=d&&typeof d==='object'?d:{};
  const style=potStyleId(d.style);
  // only a trough is directional, but carrying the field for every vessel keeps
  // one placement path rather than two
  return {style, size:potSizeFor(style,d.size), finish:potFinishFor(style,d.finish),
    face:normalizeFacing(d.face)};
}
/* What this vessel is CALLED. The natural finish keeps the style's own name, so
   nothing a gardener already owns is renamed; a colour names itself in front of
   the shape, which is how anyone would say it out loud. */
function potVesselName(d){
  d=normalizePotDraft(d);
  const st=potStyle(d.style), f=d.finish&&potFinishDef(d.finish);
  return f ? `${f.label} ${(st.short||st.label).toLowerCase()}` : st.label;
}
function potLabelFor(d){
  d=normalizePotDraft(d);
  return `${potSizeText(potSizeDef(d.size))} ${potVesselName(d).toLowerCase()}`;
}

/* ---------- seating ----------
   A plan with nowhere to sit is a plant list, not a garden. Seating also drives
   layout — you plant TOWARD the view from a bench — so it belongs in the model
   even though it grows nothing. Sizes are real inches; the footprint follows
   the fire-pit pattern. `form` picks the drawing branch.

   A finish is a MATERIAL, not a tint, and `mat` says which: timber has grain
   and board-to-board colour, paint is one even coat, metal is built in thin
   section, and stone is not slats at all — a stone bench is a slab on two
   plinths and a stone stool is a drum. `tones` are the boards' own colours
   (one is picked per board, from where it sits, so the pattern holds as the
   view turns); `hw` is the metal a table's pedestal and foot are made of.
   'painted' keeps its id so saved gardens reopen unchanged; it is labelled by
   its colour now that there is a second paint. */
const SEAT_FINISHES = [
  {id:'teak',     label:'Teak',      mat:'wood',  tones:['#a97f4e','#b28851','#9e7445','#aa7c4a'], grain:'rgba(62,36,14,0.20)', hw:'#3c3a37'},
  {id:'weathered',label:'Weathered', mat:'wood',  tones:['#a8a396','#9c978a','#b0ab9e','#a19c8f'], grain:'rgba(58,55,48,0.22)', hw:'#3c3a37'},
  {id:'painted',  label:'White',     mat:'paint', tones:['#ebe6da','#e6e1d4'], hw:'#3c3a37'},
  {id:'forest',   label:'Forest',    mat:'paint', tones:['#415d49','#3d5845'], hw:'#2e302e'},
  {id:'black',    label:'Black metal', mat:'metal', tones:['#393a3e'], hw:'#2a2b2e'},
  {id:'stone',    label:'Stone',     mat:'stone', tones:['#a6a295','#9d998c','#aeaa9d'], hw:'#3c3a37'},
];
/* Tables come WITHOUT chairs and chairs are placed individually. Bundling
   them looked like a convenience and was three problems: the chairs drew over
   the table top because one object cannot depth-sort against itself, the
   footprint claimed ground the table does not actually occupy, and you could
   not seat three people or turn one chair to face the view. A picnic table
   keeps its benches because they are genuinely bolted to it.
   `finishes` are what each piece is really made in, in its own order — the fire
   pit's rule (§12g): nobody makes a stone Adirondack or a cast-stone lounger,
   and a stone bench is exactly as real as a teak one. */
const SEAT_TYPES = [
  {id:'bench4',  label:'Garden bench',     short:'Bench',     family:'bench', form:'bench',  wIn:48, dIn:22, hIn:34,
   finishes:['teak','weathered','painted','forest','black','stone']},
  {id:'bench6',  label:'Garden bench',     short:'Bench',     family:'bench', form:'bench',  wIn:72, dIn:22, hIn:34,
   finishes:['teak','weathered','painted','forest','black','stone']},
  {id:'chair',   label:'Adirondack chair',  noun:'Adirondack chair', short:'Adirondack',form:'adirondack', wIn:32, dIn:34, hIn:38,
   finishes:['teak','weathered','painted','forest','black']},
  {id:'dchair',  label:'Dining chair',      short:'Chair',     form:'chair',  wIn:20, dIn:20, hIn:35,
   finishes:['teak','weathered','painted','forest','black']},
  {id:'stool',   label:'Garden stool',      short:'Stool',     form:'stool',  wIn:16, dIn:16, hIn:18,
   finishes:['teak','weathered','painted','black','stone']},
  {id:'bistro',  label:'Bistro table',      short:'Bistro',    form:'bistro', wIn:26, dIn:26, hIn:30,
   finishes:['teak','painted','forest','black','stone']},
  {id:'dining',  label:'Dining table',      short:'Dining',    form:'dining', wIn:72, dIn:36, hIn:30,
   finishes:['teak','weathered','painted','black','stone']},
  {id:'picnic',  label:'Picnic table',      short:'Picnic',    form:'picnic', wIn:60, dIn:60, hIn:30,
   finishes:['teak','weathered','painted','forest','stone']},
  {id:'lounger', label:'Sun lounger',       short:'Lounger',   form:'lounger',wIn:26, dIn:76, hIn:36,
   finishes:['teak','weathered','painted','black']},
];
function seatType(id){ return SEAT_TYPES.find(s=>s.id===id)||SEAT_TYPES[0]; }
function seatFinish(id){ return SEAT_FINISHES.find(f=>f.id===id)||SEAT_FINISHES[0]; }
// the finishes this piece is made in, in its own order
function seatTypeFinishes(typeId){
  return (seatType(typeId).finishes||SEAT_FINISHES.map(f=>f.id)).map(seatFinish);
}
/* Snaps rather than resets, the way firepitFinishFor does: a painted bench
   switched to an Adirondack stays painted, and a stone bench switched to one
   falls back to the chair's own first finish. */
function seatFinishFor(typeId,finishId){
  const list=seatType(typeId).finishes||SEAT_FINISHES.map(f=>f.id);
  return list.includes(finishId) ? finishId : list[0];
}
function seatTileSize(d){
  const t=seatType(d&&d.type);
  const w=Math.max(1,Math.round(t.wIn/TILE_IN)), h=Math.max(1,Math.round(t.dIn/TILE_IN));
  // a quarter turn swaps the footprint, so the claim follows the drawing
  return normalizeFacing(d&&d.face)%2 ? {w:h,h:w} : {w,h};
}
// quarter turns of the object itself, independent of the camera's game.rot
function normalizeFacing(f){ f=Math.round(Number(f)||0)%4; return f<0?f+4:f; }
function normalizeSeatDraft(d){
  d=d&&typeof d==='object'?d:{};
  const type=seatType(d.type).id;
  return {type, finish:seatFinishFor(type,d.finish), face:normalizeFacing(d.face)};
}
/* Pieces that come in more than one size share a `family` (the two garden
   benches) and the tray offers them as one piece with a Size row. Their size is
   said in the reader's units here, never typed into the label: the rows used to
   read 'Garden Bench 4 ft' in a metric garden too. */
function seatFamily(typeId){
  const t=seatType(typeId);
  return t.family ? SEAT_TYPES.filter(s=>s.family===t.family) : [t];
}
function seatSizeText(t){ return fmtFeet(t.wIn/12); }
// "4 ft garden bench", "Adirondack chair": a size first where there is a choice of one
function seatTypeName(typeId){
  const t=seatType(typeId), noun=t.noun||lowerFirst(t.label);
  return seatFamily(t.id).length>1 ? `${seatSizeText(t)} ${noun}` : noun;
}
// "4 ft teak garden bench", "Black metal dining chair"
function seatLabelFor(d){
  d=normalizeSeatDraft(d);
  const t=seatType(d.type), fin=seatFinish(d.finish).label;
  return seatFamily(t.id).length>1 ? `${seatSizeText(t)} ${lowerFirst(fin)} ${t.noun||lowerFirst(t.label)}`
    : cap(`${fin} ${t.noun||lowerFirst(t.label)}`);
}

/* The Oudolf palette — PLANTS and PLANT_KEYS — lives in plants.js,
   which index.html loads before this file. */

/* Botanical names are set the way a flora or a nursery catalogue sets them
   (the ICN and the cultivated plant code): genus, species and an infraspecific
   epithet in italic; the hybrid sign, rank words (subsp., var., f.), group
   names, trade names and the quoted cultivar epithet upright. Until this every
   name was italic from end to end, cultivar and all, and the plan's schedule
   printed them all upright.
   DISPLAY ONLY: the stored `latin` is untouched, so search, saves and the CSV
   read what they always did. The one change of text is a lone "x" between
   words, which about thirty records use for the hybrid sign; it is shown as ×.
   Once a cultivar quote, a group or a trade name begins, the rest of the name is
   upright, because nothing after it is an epithet. A capital is italic only at
   the start or straight after a hybrid sign (a genus, as in "× Hesperotropsis"
   or "Prunus salicina × Prunus americana"); anywhere else it begins a group or
   a trade name ("Echinacea purpurea Sombrero Salsa Red", "Lilium Oriental
   Group"). Every name in the catalog is checked by a test. */
const BOT_UPRIGHT_WORDS=new Set(['subsp.','ssp.','var.','f.','cv.','nothosubsp.','nothovar.',
  'sp.','spp.','hybrids','hybrid','hardy','/','Group']);
function botanicalRuns(text){
  const words=[];
  let first=true, afterCross=false, depth=0, tail=false;
  for (const part of String(text||'').split(/(\s+)/)){
    if (!part) continue;
    if (/^\s+$/.test(part)){ words.push({t:part,i:null}); continue; }
    let t=part, ital;
    if (tail) ital=false;
    else if (/^['\u2018]/.test(t)){ tail=true; ital=false; }
    else if (t==='x'||t==='\u00d7'){ words.push({t:'\u00d7',i:false}); first=false; afterCross=true; continue; }
    else if (t.startsWith('(')||depth>0){
      ital=false; depth+=(t.match(/\(/g)||[]).length-(t.match(/\)/g)||[]).length;
    }
    else if (BOT_UPRIGHT_WORDS.has(t)) ital=false;
    else if (/^[A-Z\u00c0-\u00de]/.test(t)){ ital=first||afterCross; if (!ital) tail=true; }
    else ital=true;
    first=false; afterCross=false;
    words.push({t,i:ital});
  }
  // A space is italic only between two italic words, so the lean of an italic
  // word never carries into the upright part after it.
  const runs=[];
  words.forEach((w,k)=>{
    const i=w.i===null ? !!(words[k-1]&&words[k-1].i&&words[k+1]&&words[k+1].i) : w.i;
    const last=runs[runs.length-1];
    if (last&&last.i===i) last.t+=w.t; else runs.push({t:w.t,i});
  });
  return runs;
}
/* Every run carries its own style (bn-i italic, bn-r upright), so a name reads
   the same in an italic container and in an upright one. bn-k is the upright
   run straight after an italic one: an italic letter leans into the space after
   it, so the type gets a hair of room there ("Acer ×", not "Acer×"). */
function appendBotanical(el,text){
  let prevItalic=false;
  for (const r of botanicalRuns(text)){
    const s=document.createElement('span');
    s.className=r.i?'bn-i':(prevItalic?'bn-r bn-k':'bn-r');
    s.textContent=r.t; el.appendChild(s);
    prevItalic=r.i;
  }
  return el;
}
function setBotanical(el,text){ el.replaceChildren(); return appendBotanical(el,text); }
function botanicalHtml(text){
  const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  let prevItalic=false;
  return botanicalRuns(text).map(r=>{
    const c=r.i?'bn-i':(prevItalic?'bn-r bn-k':'bn-r'); prevItalic=r.i;
    return `<span class="${c}">${esc(r.t)}</span>`;
  }).join('');
}

/* Resolve a species key + optional cultivar into an effective plant def:
   the cultivar's overrides merge over the straight species, including nested
   look knobs and per-season colors. Cached — render asks every frame. */
const _defCache={};
function plantDef(key,v){
  const canonical=canonicalPlantRef(key,v); key=canonical.s; v=canonical.v;
  const base=PLANTS[key];
  if (!v || !base || !base.cv || !base.cv[v]) return base;
  const ck=key+'|'+v;
  if (_defCache[ck]) return _defCache[ck];
  const c=base.cv[v];
  const d=Object.assign({},base,c,{name:c.fullName||base.name+' '+c.name,
    look:Object.assign({},base.look||{},c.look||{}),sea:{}});
  for (const s of SEASONS) d.sea[s]=Object.assign({},base.sea[s],(c.sea||{})[s]);
  if (base.flowerColorFamilies || c.flowerColorFamilies){
    d.flowerColorFamilies={};
    for (const s of SEASONS) d.flowerColorFamilies[s]=Object.assign({},base.flowerColorFamilies||{},c.flowerColorFamilies||{})[s];
  }
  return _defCache[ck]=d;
}

/* Native-plant data is relational: a plant is native TO a region, and a
   named garden selection is not the same thing as the straight species.
   The first selectable ranges are deliberately continental: they are honest
   at this catalog's source resolution and useful on both sides of the
   Atlantic without inventing local boundaries. `nativeTo` lives on every resolved plant definition and
   `provenance` is species | selection | hybrid. */
const NATIVE_REGIONS=Object.freeze([
  {id:'north-america', label:'North America', short:'North America'},
  {id:'europe', label:'Europe', short:'Europe'},
  {id:'asia', label:'Asia', short:'Asia', selectable:false},
  {id:'africa', label:'Africa', short:'Africa', selectable:false},
  {id:'central-america', label:'Mexico and Central America', short:'Mexico/Central America', selectable:false},
  {id:'south-america', label:'South America', short:'South America', selectable:false},
  {id:'australasia', label:'Australasia', short:'Australasia', selectable:false},
]);
const NATIVE_REGION_IDS=new Set(NATIVE_REGIONS.filter(r=>r.selectable!==false).map(r=>r.id));
const DEFAULT_NATIVE_REGION='north-america';
const NATIVE_MODES=Object.freeze([
  {id:'any',label:'Any origin'},
  {id:'regional',label:'Continent natives + selections'},
  {id:'straight',label:'Straight species from continent'},
]);
const NATIVE_MODE_IDS=new Set(NATIVE_MODES.map(m=>m.id));
function normalizeNativeRegion(value){ return NATIVE_REGION_IDS.has(value)?value:DEFAULT_NATIVE_REGION; }
function normalizeNativeMode(value){ return NATIVE_MODE_IDS.has(value)?value:'any'; }
function nativeRegionLabel(id,short){
  const r=NATIVE_REGIONS.find(x=>x.id===id) || NATIVE_REGIONS.find(x=>x.id===DEFAULT_NATIVE_REGION);
  return short?r.short:r.label;
}
function nativeRelation(P,region=DEFAULT_NATIVE_REGION){
  const nativeTo=Array.isArray(P&&P.nativeTo)?P.nativeTo:[];
  const provenance=P&&['species','selection','hybrid'].includes(P.provenance)?P.provenance:'hybrid';
  const nativeHere=nativeTo.includes(normalizeNativeRegion(region));
  const kind=nativeHere
    ? (provenance==='species'?'native':provenance==='selection'?'selection':'hybrid')
    : (provenance==='hybrid'?'hybrid':nativeTo.length?'elsewhere':'garden');
  return {kind,nativeHere,nativeTo,provenance,
    regional:nativeHere&&provenance!=='hybrid',
    straight:nativeHere&&provenance==='species'};
}
function passesNativeFilter(P,criteria){
  const f=criteria||{}, mode=normalizeNativeMode(f.nativeMode), relation=nativeRelation(P,f.nativeRegion);
  return mode==='any' || (mode==='regional'?relation.regional:relation.straight);
}
function nativeCriteriaText(criteria){
  const f=criteria||{}, mode=normalizeNativeMode(f.nativeMode), place=nativeRegionLabel(f.nativeRegion);
  /* Continental origin does not establish LOCAL native status, which is a
     separate claim. In Any mode the region still says where the garden is: it
     decides which plants count as native for the style recommendations. */
  const scope=' Continental origin does not establish local native status.';
  if (mode==='regional') return `Species native somewhere in ${place}; named selections included, garden hybrids excluded.`+scope;
  if (mode==='straight') return `Species native somewhere in ${place}; named selections and garden hybrids excluded.`+scope;
  return `Any origin. ${place} still decides which plants count as native here.`+scope;
}
function nativeStatusText(P,region=DEFAULT_NATIVE_REGION){
  const r=nativeRelation(P,region), place=nativeRegionLabel(region);
  if (r.kind==='native') return `Native in parts of ${place}`;
  if (r.kind==='selection') return `Selection of a species native in parts of ${place}`;
  if (r.kind==='hybrid') return r.nativeHere
    ? `Hybrid taxon recorded from ${place} (excluded by native filters)`
    : (r.nativeTo.length?`Hybrid taxon; not native to ${place}`:'Garden hybrid');
  if (r.kind==='garden') return 'Garden-origin plant';
  return `Not native to ${place}`;
}
function nativeOriginText(P){
  const r=nativeRelation(P);
  if (r.provenance==='hybrid' && !r.nativeTo.length) return 'Garden hybrid';
  if (!r.nativeTo.length) return r.provenance==='selection'?'Garden selection':'Origin not assigned';
  const names=r.nativeTo.map(id=>nativeRegionLabel(id));
  const origin=names.length>3?`${names.slice(0,3).join(', ')} +${names.length-3}`:names.join(', ');
  if (r.provenance==='selection') return `Selection of a species native in parts of ${origin}`;
  if (r.provenance==='hybrid') return `Hybrid taxon; native range includes ${origin}`;
  return `Native in parts of ${origin}`;
}
function provenanceLabel(P){
  return P&&P.provenance==='species'?'Straight species':P&&P.provenance==='selection'?'Named selection':'Hybrid';
}
/* Reviewed guidance is separate from continental nativeTo and hard eligibility.
   A missing assessment is UNKNOWN, never a clean bill of health. Area labels
   describe the source's geography, not the gardener's location. Sources are
   bundled as text/links and are never fetched automatically.
   Match the resolved taxon too: a nested choice may be a DIFFERENT species. */
const PLANT_GUIDANCE_SOURCES=Object.freeze({
  marylandGrasses:{label:'University of Maryland Extension',url:'https://www.extension.umd.edu/resource/ornamental-and-native-grasses-landscape'},
  blueblossom:{label:'Oregon State University',url:'https://landscapeplants.oregonstate.edu/plants/ceanothus-thyrsiflorus'},
  firebush:{label:'UF/IFAS Extension',url:'https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/firebush/'},
  beachSunflower:{label:'UF/IFAS Extension',url:'https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/beach-sunflower/'},
  rhododendron:{label:'NC State Extension',url:'https://plants.ces.ncsu.edu/plants/rhododendron-catawbiense/'},
  cenizo:{label:'NC State Extension',url:'https://plants.ces.ncsu.edu/plants/leucophyllum-frutescens/common-name/texas-barometer-bush/'},
  ostrichFernRange:{label:'Lady Bird Johnson Wildflower Center',url:'https://www.wildflower.org/plants/result.php?id_plant=MAST'},
  ostrichFernForm:{label:'Native Plant Trust, Go Botany',url:'https://gobotany.nativeplanttrust.org/species/matteuccia/struthiopteris/'},
});
const PLANT_GUIDANCE=Object.freeze({
  ostrichfern:{taxon:'Matteuccia struthiopteris',reviewed:'2026-11-06',origin:[
    {area:'Northern North America',status:'native',source:'ostrichFernRange',text:'Native from Newfoundland to southern Alaska, south to northern Virginia, Missouri and South Dakota. That range is narrower than its North American origin label.'},
    {area:'New England',status:'native',source:'ostrichFernForm',text:'Plants here are subspecies pensylvanica, also listed as a variety or as Matteuccia pensylvanica. A species name on a nursery label does not show where the stock came from.'}]},
  bluestem:{taxon:'Schizachyrium scoparium',reviewed:'2026-09-06',origin:[
    {area:'Maryland',status:'native',source:'marylandGrasses',text:'The species is recorded as native statewide; verify local habitat and stock provenance.'}]},
  bigbluestem:{taxon:'Andropogon gerardii',reviewed:'2026-09-06',origin:[
    {area:'Maryland mountains and Piedmont',status:'native',source:'marylandGrasses',text:'The source identifies these regions as its Maryland native range.'}]},
  switchgrass:{taxon:'Panicum virgatum',reviewed:'2026-09-06',origin:[
    {area:'Maryland',status:'native',source:'marylandGrasses',text:'Recorded as native statewide. A cultivar name does not identify local seed provenance.'}]},
  bluefescue:{taxon:'Festuca glauca',reviewed:'2026-09-06',site:[
    {area:'Maryland',topic:'Drainage and summer heat',source:'marylandGrasses',text:'Needs excellent drainage and performs better in cooler places. Maryland is near its southern heat limit; winter hardiness alone does not predict summer performance.'}]},
  blueblossom:{taxon:'Ceanothus thyrsiflorus',reviewed:'2026-09-06',origin:[
    {area:'California and Oregon Coast Range foothills',status:'native',source:'blueblossom',text:'The reviewed range runs from Santa Barbara County north into Oregon; it is not a statewide habitat recommendation.'}],site:[
    {area:'Western Oregon',topic:'Drainage and winter exposure',source:'blueblossom',text:'Needs good drainage. OSU reports winter losses in some years in Corvallis, so assess shelter and local cold pockets.'}]},
  firebush:{taxon:'Hamelia patens',reviewed:'2026-09-06',origin:[
    {area:'Florida',status:'native',source:'firebush',text:'The native species is distinct from nonlocal dwarf forms sold under similar names. Verify nursery identity and provenance.'}],site:[
    {area:'North versus South Florida',topic:'Freeze response',source:'firebush',text:'Can remain a large shrub in South Florida; freezes cause dieback in North Florida. Water regularly during establishment in well-drained soil.'}]},
  beachsunflower:{taxon:'Helianthus debilis',reviewed:'2026-09-06',origin:[
    {area:'Florida coasts',status:'native',source:'beachSunflower',text:'Subspecies have distinct Gulf and Atlantic ranges. Use the local ecotype; moving coast-to-coast stock can hybridize with local populations.'}],site:[
    {area:'Florida',topic:'Drainage, irrigation and coast',source:'beachSunflower',text:'Favors sandy, well-drained sunny sites; excessive irrigation can cause decline. Tolerates salt spray and soil salts. Freezing sites may grow it as an annual.'}]},
  catawbarhododendron:{taxon:'Rhododendron catawbiense',reviewed:'2026-09-06',origin:[
    {area:'Eastern US Appalachian slopes and ridges',status:'native',source:'rhododendron',text:'Its native mountain range is narrower than its North American origin label.'}],site:[
    {area:'Eastern US gardens',topic:'Soil acidity and drainage',source:'rhododendron',text:'Needs acidic, organic, moist but well-drained soil. Avoid both waterlogging and completely dry roots; a moisture label alone does not capture these needs.'}]},
  cenizo:{taxon:'Leucophyllum frutescens',reviewed:'2026-09-06',site:[
    {area:'Southwestern US and humid growing sites',topic:'Heat, humidity and drainage',source:'cenizo',text:'Tolerates heat and drought, but high humidity and hot nights can be troublesome. Avoid overwatering and poor drainage; consider raised planting areas in high rainfall.'}]},
});
const LOCAL_NATIVE_UNKNOWN='Local native status has not been assessed for your location. Continental origin is not local provenance.';
const SITE_GUIDANCE_SCOPE='Matching the plant filters is a starting point. Check drainage, soil pH, summer heat and humidity, irrigation, and exposure before buying.';
function plantGuidance(ref){
  const c=canonicalPlantRef(ref&&ref.s,ref&&ref.v), P=plantDef(c.s,c.v);
  const entry=PLANT_GUIDANCE[c.s], latin=P&&P.latin;
  const validRef=P && (!c.v || (PLANTS[c.s].cv && Object.prototype.hasOwnProperty.call(PLANTS[c.s].cv,c.v)));
  const matches=validRef && P.provenance!=='hybrid' && entry &&
    (latin===entry.taxon || (typeof latin==='string' && latin.startsWith(entry.taxon+" '")));
  const result={localStatus:'unknown',origin:[],site:[],selection:!!P&&P.provenance!=='species'};
  if (!matches) return result;
  for (const kind of ['origin','site']) result[kind]=(entry[kind]||[]).map(n=>Object.assign({},n,{reviewed:entry.reviewed}));
  return result;
}
function isShrubDef(P){ return P && P.type==='shrub'; }
function isTreeDef(P){ return P && P.type==='tree'; }
function isWoodyDef(P){ return isShrubDef(P) || isTreeDef(P); }
/* Is ONE record of this plant one plant somebody buys?  A tree, a shrub and a
   climber each stand where they are put, so the quantity is the count.  A
   herbaceous drift or a bulb scatter is painted GROUND, and its quantity comes
   from the area at the species' spacing (`plantsForTiles`).
   Billing a placed plant by area underbills it catastrophically, because its
   spacing is enormous against an 18in tile: a redbud at 20 ft on three trunk
   tiles is ceil(3*18*18 / 240*240) = ONE plant for three trees, and 204 of the
   catalog's 209 woody and climbing species do exactly that. */
function isIndividualDef(P){ return isWoodyDef(P) || (P && P.type==='vine'); }
/* A marginal stands in shallow water OR on the wet ground beside it, so it is
   the one water plant that is not confined to a water tile. A lily, a lotus and
   a spatterdock float on open water and stay there. Where a marginal is planted
   away from water is advice rather than a refusal (marginalOutOfReach,
   commands.js), because a bog or a rain garden is wet ground with no water tile
   anywhere near it. */
function isMarginalDef(P){ return !!P && P.type==='water' && !!P.marginal; }
/* A wading plant is a land plant by every other rule, and is also at home in shallow
   water: Lake Sedge in a pond margin. Unlike a marginal it earns no warning away from
   water, since most wet sedges are grown in a rain garden with no pond in sight. */
function standsInWaterDef(P){ return isMarginalDef(P) || (!!P && !!P.wades); }
// whether this planting, on this terrain, goes by the rules for a water tile
function plantedOnWater(def,terr){
  return (def.type==='water' && (terr==='water' || !isMarginalDef(def))) || (!!def.wades && terr==='water');
}
/* Woody spread is truth data (inches); h/cw are drawing hints. Keep the
   spread->tile radius conversion here so shade, shrub footprints, plan marks,
   and cards cannot drift into slightly different ideas of plant size. */
function woodyRadiusTiles(P){
  if (!isWoodyDef(P)) return 0;
  const minRadius=isShrubDef(P) ? 0.45 : 0;
  return Math.max(minRadius, ((P.spread||P.space||TILE_IN)/TILE_IN)/2);
}
/* TREES ARE DRAWN AT THEIR REAL HEIGHT (0.9.224), on the scale the perennials,
   the shrubs and the fences already use (PX_PER_FT), up to TREE_TRUE_FT. Above
   that the extra height is squeezed (TREE_SQUEEZE), so one oak still fits on a
   screen: a 55 ft river birch is drawn as 38 ft and a 90 ft white oak as 47 ft.
   It replaced T10's log blend of the art width toward the real crown, which drew
   every tree at about a third of its height (a median 37%, 24-63%) while
   perennials and shrubs stood near 100%: a 10 ft serviceberry stood as tall as a
   Joe Pye weed and a 12 ft lilac twice its height. It showed once trees were
   planted at a chosen height (0.9.221). The art's own cw:h stays the shape, so a
   narrow cultivar stays narrow; the width never passes the real crown.
   A tree planted smaller than mature is drawn at the scale of ITS height
   (treeDrawGrowth), so a 30 ft oak is 30 ft tall and not 30/90 of a squeezed one. */
const TREE_TRUE_FT=30, TREE_SQUEEZE=0.4;
function treeDrawnFt(ft){ return ft<=TREE_TRUE_FT ? ft : TREE_TRUE_FT*Math.pow(ft/TREE_TRUE_FT,TREE_SQUEEZE); }
function treeVisualH(P){ return treeDrawnFt((P.heightIn||P.h*8)/12)*PX_PER_FT; }
/* The growth the DRAWING is handed for a tree at growth g, so that it stands at
   treeDrawnFt of its real height then (the drawing puts a tree at 0.12 + 0.88 g
   of its mature drawn height). The same g for a tree under TREE_TRUE_FT. */
function treeDrawGrowth(P,g){
  if (!isTreeDef(P) || !P.heightIn) return g;
  const M=P.heightIn/12;
  if (M<=TREE_TRUE_FT || !(g<1)) return g;
  const h=M*(0.12+0.88*Math.max(0,g));
  return Math.max(0,Math.min(1,(treeDrawnFt(h)/treeDrawnFt(M)-0.12)/0.88));
}
/* The other way: the growth a tree is really at, from the growth its drawing
   was handed. What a tree's size MEANS (whether it is old enough to fruit,
   WOODY_BEARS) is asked of this, since the squeeze makes a giant's sapling look
   further grown than it is: an 11 ft white oak is drawn at growth 0.13. */
function treeRealGrowth(P,g){
  if (!isTreeDef(P) || !P.heightIn) return g;
  const M=P.heightIn/12;
  if (M<=TREE_TRUE_FT || !(g<1)) return g;
  const d=(0.12+0.88*Math.max(0,g))*treeDrawnFt(M);
  const h=d<=TREE_TRUE_FT ? d : TREE_TRUE_FT*Math.pow(d/TREE_TRUE_FT,1/TREE_SQUEEZE);
  return Math.max(0,Math.min(1,(h/M-0.12)/0.88));
}
function woodyVisualCw(P){
  if (!P) return undefined;
  if (!isWoodyDef(P)) return P.cw;
  if (isTreeDef(P)){
    const cw=P.cw||100, realPx=woodyRadiusTiles(P)*2*TILE_W;
    return Math.round(Math.min(realPx, treeVisualH(P)*cw/(P.h||80)));
  }
  return Math.max(P.cw||0, woodyRadiusTiles(P)*TILE_W);
}
/* HERB_SCALE (H1): herbaceous plants were drawn at ~half the on-screen scale
   of shrubs — a mature drift at correct spacing showed ~65% bare ground and
   read as scattered sprigs, not a mass. Every herbaceous form derives its
   whole geometry from the drawn height H, so ONE height factor at this seam
   scales width and height together and preserves each species' hand-drawn
   proportions. Bulbs already read closed (~0.85 of spacing) so they opt out.
   Tuned by measuring drawn-width ÷ spacing across all species. */
const HERB_SCALE = 1.75;
/* plantVisualH — the universal drawn-height display transform (data P.h is
   untouched). Trees/shrubs: scale h by the same factor woodyVisualCw applied
   to cw, so the intended h:cw aspect survives (T2 widened shrub bodies toward
   true spread but left height at art px — a low yew drew six times wider than
   tall). Herbaceous (grass/sedge/forb/water): × HERB_SCALE. Bulbs: unchanged. */
function plantVisualH(P){
  if (!P) return undefined;
  if (isTreeDef(P)) return Math.round(treeVisualH(P));        // real height, squeezed above TREE_TRUE_FT
  if (isWoodyDef(P)) return Math.round((P.h||80) * (woodyVisualCw(P)/(P.cw||P.h||80)));
  if (P.type==='bulb') return P.h;
  return Math.round((P.h||36) * HERB_SCALE);
}
/* Some plants carry a flower scape well above the foliage mass.  Keep this
   display-only extent separate from `h`: the renderer still uses h for the
   plant's basic geometry while icons and sprite bounds reserve enough room
   for the full silhouette. */
function plantArtTop(P){
  const H=plantVisualH(P)||40, L=P&&P.look||{};
  return Math.round(H*Math.max(1,L.topScale||1));
}
/* Grass forms derive their width from H. Counter that coupling for cultivars
   so a taller selection can stay narrow and a shorter one can still be broad.
   Straight species retain their hand-tuned form silhouette. */
function plantVisualWidthScale(P,key){
  const base=key&&PLANTS[key];
  if (!P || P.type!=='grass' || !base || !P.h || !base.h || !P.spread || !base.spread) return 1;
  return (P.spread/base.spread) * (base.h/P.h);
}
// back-compat alias: this used to be woody-only; it now covers every plant.
function woodyVisualH(P){ return plantVisualH(P); }
function plantKeyOf(p){
  for (const k in game.plants) if (game.plants[k]===p) return k;
  return null;
}
