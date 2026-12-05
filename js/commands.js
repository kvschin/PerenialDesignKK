'use strict';

/* ---------- placement policy ---------- */
/* `woodyTrunk` is a tree's trunk tile AND a shrub's own tile: since 0.9.61 a
   shrub claims exactly what a tree does. Its mature spread is `shrubSpacing`,
   advice like the tree's — see canPlaceShrubAt and shrubCrowding (world.js). */
const PLANT_PLACEMENT_POLICY={
  occupancy:{mode:'hard'},
  woodyTrunk:{mode:'hard'},
  water:{mode:'hard'},
  activeCanopySun:{mode:'soft',toast:'warn'},
  treeSpacing:{mode:'soft',toast:'warn'},
  shrubSpacing:{mode:'soft',toast:'warn'},
  marginalDry:{mode:'soft',toast:'warn'},
};
function placementPolicy(rule){ return PLANT_PLACEMENT_POLICY[rule] || {mode:'hard'}; }
/* True while a DRAG or a FILL is laying plants: placePlantAt then spaces the
   shrubs it lays by shrubCrowding instead of putting one on every tile. Set
   only through withShrubAutoSpacing, so a throw cannot leave it on. */
let shrubAutoSpacing=false;
function withShrubAutoSpacing(fn){
  const was=shrubAutoSpacing; shrubAutoSpacing=true;
  try{ return fn(); } finally{ shrubAutoSpacing=was; }
}
function canopyShadePolicyCheck(def,x,y){
  if (!def || def.sun==='part') return null;
  const shadeTree=shadeInfoAt(x,y,false,true);   // rules read true establishment
  return shadeTree ? {rule:'activeCanopySun',policy:placementPolicy('activeCanopySun'),shade:shadeTree} : null;
}
function canopyShadeHardBlock(def,x,y){
  const check=canopyShadePolicyCheck(def,x,y);
  return check && check.policy.mode==='hard' ? check : null;
}
function canopyShadeSoftWarning(def,x,y){
  const check=canopyShadePolicyCheck(def,x,y);
  return check && check.policy.mode==='soft' ? check : null;
}
function canopyShadeTreeName(check){
  return PLANTS[check.shade.p.s].name.toLowerCase();
}
function canopyShadeHardMessage(def,check){
  return `Active canopy shade from the ${canopyShadeTreeName(check)} — ${def.type==='water'?'part-shade water plants':'shade-tolerant plants'} only.`;
}
function canopyShadeWarningText(check){
  return `active canopy shade from the ${canopyShadeTreeName(check)}; it will struggle here`;
}
function appendPlacementWarning(base,text){
  const clean=base.replace(/\.$/,'');
  return `${clean}${clean.includes(' — ')?';':' —'} ${text}.`;
}
// a plant's name mid-sentence: the common name lowercased, a cultivar epithet
// kept as it is written — "the ninebark 'Diabolo'", never "'diabolo'"
function plantNameInline(P){ return String(P.name).replace(/^[^']+/,s=>s.toLowerCase()); }
function crowdFeet(tiles){ return fmtFeet(Math.max(1,tiles*TILE_IN/12)); }
/* The crowding advice for one placed plant (shrubCrowding, world.js), worded
   for the placement toast. It names the plant doing the crowding and the
   distance the pair wants, in real units, because "crowded" alone is the same
   unexplained verdict the hard rule used to give. */
function shrubCrowdingText(def,crowd,ref){
  ref=ref||{s:game.tool,v:game.toolVar};
  const parts=[];
  if (crowd.shrub){
    const S=plantDef(crowd.shrub.p.s,crowd.shrub.p.v), ft=crowdFeet(crowd.shrub.wantTiles);
    const same=crowd.shrub.p.s===ref.s && (crowd.shrub.p.v||null)===(ref.v||null);
    parts.push(!isShrubDef(def)
      ? `the ${plantNameInline(S)} will crowd it as it fills in (they want about ${ft} apart)`
      : same ? `it crowds another ${plantNameInline(def)} (they want about ${ft} apart)`
      : `it crowds the nearby ${plantNameInline(S)} (they want about ${ft} apart)`);
  }
  const n=crowd.plants.length;
  if (n) parts.push(`it will crowd ${n} nearby plant${n>1?'s':''} as it fills in`);
  return parts.join('; ');
}
/* Point at the shrub the advice is about — the one crowding the placed plant,
   or the placed shrub itself when what it crowds is the planting around it —
   with the footprint pulse, so "crowded by what" is answered on the canvas. */
function pulseCrowding(crowd,placedKey){
  if (!crowd) return;
  if (crowd.shrub) pulseShrubFootprint(crowd.shrub.key);
  else if (placedKey) pulseShrubFootprint(placedKey);
}
/* Is this marginal being planted out of reach of water? A marginal in a pot is a
   tub water garden and carries its own water, so it never asks. Three feet is
   about as far as a pond edge keeps the ground wet without help; past that the
   plant still goes in, because a bog or a rain garden is wet ground no water
   tile can describe, and the toast says what the plant is going to need. */
const MARGINAL_REACH_TILES=2;
function marginalOutOfReach(def,x,y){
  if (!isMarginalDef(def) || potAt(x,y)) return false;
  if (wetBedAt(x,y)) return false;                  // a bog is the wet ground it wants (0.9.154)
  for (let dy=-MARGINAL_REACH_TILES;dy<=MARGINAL_REACH_TILES;dy++)
    for (let dx=-MARGINAL_REACH_TILES;dx<=MARGINAL_REACH_TILES;dx++)
      if (tileTerrain(x+dx,y+dy)==='water') return false;
  return true;
}
function marginalDryText(){
  return `it wants ground that stays wet, and there is no water within ${fmtFeet(MARGINAL_REACH_TILES*TILE_IN/12)}, so make this a bog (Ground, Bed, Bog) or a rain garden`;
}
/* Why a plant just put in looks small, or cannot be seen: the season. A new
   garden opens in late summer, when a spring bulb is under ground, and a garden
   standing in spring shows a perennial as the crown it has been cut back to
   (the Established view has had a real spring since 0.9.196). One short
   sentence, and '' whenever the plant is simply there at its size. `many` for a
   drift or a drag, which planted several. */
function plantSeasonNote(def,many){
  if (!def || isWoodyDef(def)) return '';
  const key=game.tool, g=PLANTS[key] ? seasonGrowth(key) : 1, it=many?'They are':'It is';
  if (def.type==='bulb')
    return g<=0.02 ? ` ${it} under ground now and ${many?'come':'comes'} up in ${def.bulbSeason==='fall'?'fall':def.bulbSeason==='summer'?'late spring':'spring'}.` : '';
  return g<0.5 ? ` ${it} cut back for spring and ${many?'grow':'grows'} through the season.` : '';
}
function plantPlacedMessage(def,x,y,k,shadeWarn,water,crowd){
  const season=plantSeasonNote(def);
  const base=water ? `Planted ${def.name} in the water.`
    : isTreeDef(def) ? treePlacedMessage(def,x,y,k)
    : `Planted ${def.name}.${season || (!shadeWarn && !crowd && (def.type==='forb'||def.type==='grass') && !coachSaysDrift()?' Drifts of 3+ read better — try the Drift toggle.':'')}`;
  const dry=!water && marginalOutOfReach(def,x,y) ? appendPlacementWarning(base,marginalDryText()) : base;
  const advised=crowd ? appendPlacementWarning(dry,shrubCrowdingText(def,crowd)) : dry;
  return shadeWarn ? appendPlacementWarning(advised,canopyShadeWarningText(shadeWarn)) : advised;
}
function plantPlacementToastKind(def,x,y,k,shadeWarn,crowd){
  if (shadeWarn) return shadeWarn.policy.toast;
  if (crowd) return placementPolicy('shrubSpacing').toast;
  if (marginalOutOfReach(def,x,y)) return placementPolicy('marginalDry').toast;
  if (isTreeDef(def) && nearestTreeCrowder(x,y,def,k)) return placementPolicy('treeSpacing').toast;
  return null;
}
/* The crowding summary for a GESTURE — a drag, a drift or a fill — given the
   tiles it planted. One sentence for the whole gesture (a toast per tile would
   be a storm), counting each crowded plant once however many shrubs reach it,
   and pulsing the shrubs involved (a few, not a garden's worth). Returns '' when
   nothing crowds. */
/* The sentence a gesture of marginals earns when some of them landed out of reach
   of water: one line for the whole stroke, the way the crowding note works. */
function gestureMarginalNote(tiles){
  const def=plantDef(game.tool,game.toolVar||null);
  if (!isMarginalDef(def) || !tiles || !tiles.length) return '';
  let dry=0;
  for (const [x,y] of tiles){ if (marginalOutOfReach(def,x,y)) dry++; }
  if (!dry) return '';
  return `${dry===1?'One sits':`${dry} sit`} more than ${fmtFeet(MARGINAL_REACH_TILES*TILE_IN/12)} from water, so plan on wet ground there.`;
}
function gestureCrowdingNote(tiles){
  const marginal=gestureMarginalNote(tiles);
  const crowd=gestureShrubNote(tiles);
  return marginal&&crowd ? `${crowd} ${marginal}` : (crowd||marginal);
}
function gestureShrubNote(tiles){
  const ref={s:game.tool,v:game.toolVar||null}, def=plantDef(ref.s,ref.v);
  if (!crowdingPlantDef(def) || !tiles || !tiles.length) return '';
  let near=0; const crowders=new Map(), pulse=new Set(), crowded=new Set();
  for (const [x,y] of tiles){
    const k=`${x},${y}`, p=game.plants[k];
    if (!p || p.removed || p.s!==ref.s || (p.v||null)!==ref.v) continue;
    const c=shrubCrowding(x,y,ref,k); if (!c) continue;
    if (c.shrub){ near++; crowders.set(c.shrub.key,c.shrub); pulse.add(c.shrub.key); }
    if (c.plants.length){ c.plants.forEach(pk=>crowded.add(pk)); pulse.add(k); }
  }
  [...pulse].slice(0,6).forEach(key=>pulseShrubFootprint(key));
  const parts=[];
  if (near){
    const only=crowders.size===1 ? [...crowders.values()][0] : null;
    const by=only ? `the ${plantNameInline(plantDef(only.p.s,only.p.v))}` : 'a shrub';
    parts.push(isShrubDef(def)
      ? `${near} ${near>1?'stand':'stands'} closer to another shrub than they want`
      : `${near} ${near>1?'sit':'sits'} close enough to ${by} to be crowded as it fills in`);
  }
  if (crowded.size) parts.push(`${tiles.length>1?'they':'it'} will crowd ${crowded.size} nearby plant${crowded.size>1?'s':''} as ${tiles.length>1?'they fill':'it fills'} in`);
  if (!parts.length) return '';
  const s=parts.join('; ');
  return s.charAt(0).toUpperCase()+s.slice(1)+'.';
}
/* A refusal also answers at the tile: a red diamond with one small shake
   (fxRefuse). It goes where it is told, or, inside actHere, on the tile the tap
   addressed; a refusal from anywhere else (a drag's rectangle with nothing to
   point at) is the toast alone. */
let refuseTile=null;
function rejectPlacement(msg,x,y){
  hapticFeedback('invalid'); toast(msg);
  if (x===undefined && refuseTile){ x=refuseTile[0]; y=refuseTile[1]; }
  if (x!==undefined) fxRefuse(x,y);
}

/* ---------- actions ----------
   The tile a tap or the E key addresses. There is no avatar: game.actX/actY is
   simply the last tile the canvas pointed at. */
/* Tap-to-inspect for the Hand tool.
   The plant card was reachable only through actHere, which returns early
   unless PLANTS[game.tool] resolves — i.e. only while a plant brush is armed.
   But enterGarden arms 'hand', so in the state every garden opens in, tapping a
   clump just panned the map and there was no way to ask what a plant is. That
   also hid the card's Replace… action, and the Struggling/establishment
   readouts, behind arming an unrelated species.
   Lookup order: what is ON the tile first — the plant, then a bulb — and only
   then a shrub whose mature spread overhangs it (so tapping the visible edge of
   a big shrub still finds it). Since 0.9.61 bulbs and perennials can stand
   inside a shrub's spread, so the shrub has to come after both, or a tap on
   a crocus under a witch hazel would describe the witch hazel. A plant on a
   hidden layer is deliberately skipped — you cannot see it, so a card for it
   would come from nowhere. */
function inspectPlantAt(x,y){
  if (x<0||y<0||x>=GW||y>=GH) return false;
  const k=`${x},${y}`;
  const p=game.plants[k];
  if (p && !p.removed && layerShown(plantLayerOf(p))){ showPlantCard(p,x,y); tourNote('identify'); return true; }
  const b=game.bulbs[k];
  if (b && !b.removed && layerShown('bulbs')){ showPlantCard(b,x,y); tourNote('identify'); return true; }
  const hit=shrubAt(x,y);
  if (hit && layerShown('woody')){ showPlantCard(hit.p,hit.x,hit.y); tourNote('identify'); return true; }
  return false;
}
/* A tap with a solid piece armed. Everything on this list now does two things
   the same way. A tap on ANY tile of a piece the tool places restyles THAT
   piece: its record lives on one corner tile and nothing on screen says which
   (at some rotations it is the far one), so a tap on the second tile of a bench
   with a new finish armed was refused as "needs a clear, dry patch" -- while a
   pergola, a terrace and an edged bed restyled from any tile. And a refusal
   says why (footprintBlocker), where each piece had its own vague sentence.
   `at` finds the piece of this kind under a tile, `blocker` explains a refusal
   at the tile the placer was handed, `noun` names the armed piece. */
const SOLID_TAP={
  fence:       {blocker:(x,y)=>fenceBlocker(x,y), noun:()=>fenceDraft().gate?'gate':'fence',
                done:()=>`${cap(fenceLabel())} placed.`},
  light:       {blocker:(x,y)=>lightBlocker(x,y), noun:()=>lowerFirst(lightType(lightDraft().type).label),
                done:()=>`${cap(lightLabel())} placed.`},
  support:     {at:(x,y)=>structureSupportAt(x,y), blocker:(x,y,k)=>supportBlocker(x,y,k),
                noun:()=>lowerFirst(supportStyle(supportDraft().style).label),
                done:()=>`${cap(supportLabel())} placed. Plant a climber on it.`},
  waterfeature:{at:(x,y)=>waterFeatureAt(x,y), blocker:(x,y,k)=>waterFeatureBlocker(x,y,k),
                noun:()=>lowerFirst(waterFeature(waterFeatureDraft().form).label),
                done:()=>`${cap(waterFeatureLabel())} placed.`},
  ornament:    {at:(x,y)=>ornamentAt(x,y), blocker:(x,y,k)=>ornamentBlocker(x,y,k),
                noun:()=>lowerFirst(ornamentKind(ornamentDraft().kind).label),
                done:()=>`${ornamentLabel()} placed.`},
  firepit:     {at:(x,y)=>firepitAt(x,y), blocker:(x,y,k)=>firepitBlocker(x,y,k),
                noun:()=>firepitNoun(firepitDraft()), done:()=>`${cap(firepitLabel())} placed.`},
  boulder:     {at:(x,y)=>boulderAt(x,y), blocker:(x,y,k)=>boulderBlocker(x,y,k),
                noun:()=>'stone', done:()=>`${cap(boulderLabel())} placed.`},
  pot:         {at:(x,y)=>potAt(x,y), blocker:(x,y,k)=>potBlocker(x,y,k),
                noun:()=>{ const s=potTileSize(potDraft()); return s.w*s.h>1?'trough':'pot'; },
                done:()=>`${cap(potLabel())} set down — now plant it.`},
  seat:        {at:(x,y)=>seatAt(x,y), blocker:(x,y,k)=>seatBlocker(x,y,k),
                noun:()=>{ const t=seatType(seatDraft().type); return t.noun||lowerFirst(t.label); },
                done:()=>`${cap(seatLabel())} placed.`},
};
function tapSolidTool(spec,x,y,opts){
  const here=spec.at ? spec.at(x,y) : null;
  const tx=here ? here.x : x, ty=here ? here.y : y;
  if (applyToolAt(tx,ty,opts)){ hapticFeedback('place'); toast(spec.done()); return; }
  rejectPlacement(blockerText(spec.blocker(tx,ty,`${tx},${ty}`),spec.noun()));
}
// everything a tap does, with the tile it addressed known to rejectPlacement
function actHere(opts){
  const was=refuseTile;
  refuseTile=[Math.round(game.actX),Math.round(game.actY)];
  try{ return actOnTile(opts); } finally { refuseTile=was; }
}
function actOnTile(opts){
  const x=Math.round(game.actX), y=Math.round(game.actY), k=`${x},${y}`;
  if (isPlacementTool(game.tool)){
    const layer=toolTargetLayer(game.tool);
    if (blockIfWrongEditLayer(layer)) return;
    if (layer && !layerShown(layer)){ promptRevealLayer(layer,x,y); return; }
  }
  if (isDoor(x,y)){ toast('The doorstep is just scenery for now.'); return; }
  if (game.tool==='house'){ toast('Tap the spot where the house should stand.'); return; }
  if (game.tool==='building'){ toast('Tap exterior corners, then close the outline.'); return; }
  if (game.tool==='building-edit'){
    const mode=buildingEditMode();
    if (mode==='rename'){ renameBuildingAt(x,y); return; }
    const r=applyToolAt(x,y,opts);
    if (r){ hapticFeedback('place'); toast(mode==='remove'?'Trimmed the footprint.':'Added to the footprint.'); }
    else if (mode==='remove') rejectPlacement(buildingAt(x,y)
      ? 'That would leave a hole or split the building in two.'
      : 'Tap a building footprint to trim it.');
    else rejectPlacement(buildingAt(x,y) ? 'That tile is already part of the footprint.'
      : buildingToExtendAt(x,y) ? 'Clear that tile first, or it would leave a hole.'
      : 'Tap ground touching a footprint to extend it.');
    return;
  }
  if (SOLID_TAP[game.tool]){ tapSolidTool(SOLID_TAP[game.tool],x,y,opts); return; }
  if (game.tool==='pergola'){ tapPergolaAt(x,y); return; }
  if (game.tool==='edging'){
    const r=applyToolAt(x,y,opts);
    if (r){ hapticFeedback('place'); toast(edgingTapText(true,x,y)); }
    else rejectPlacement(edgingTapText(false,x,y));
    return;
  }
  if (game.tool==='survey'){
    lastSurveyCount=0;
    const r=stampBrushAt(x,y,opts);
    if (r){ hapticFeedback('place'); toast(surveyTapText(lastSurveyCount)); }
    else rejectPlacement(surveyTapText(0));
    return;
  }
  if (game.tool==='crossing'){
    const r=applyToolAt(x,y,opts);
    if (r){ hapticFeedback('place'); toast(crossingTapText(true,x,y)); }
    else rejectPlacement(crossingTapText(false,x,y));
    return;
  }
  if (game.tool==='wall'){
    const r=applyToolAt(x,y,opts);
    if (r){ hapticFeedback('place'); toast(wallTapText(true)); }
    else rejectPlacement(wallTapText(false));
    return;
  }
  if (game.tool==='terrace'){ tapTerraceAt(x,y); return; }
  if (game.tool==='berm'){ tapBermAt(x,y); return; }
  if (game.tool==='steps'){ tapStepsAt(x,y,opts); return; }
  if (game.tool==='pet'){
    const r=applyToolAt(x,y,opts);
    if (r){ hapticFeedback('place'); toast(`A ${petLabel()} settles in.`); }
    else rejectPlacement('Not a spot a pet would settle — try clear ground.');
    return;
  }
  if (isElevationTool(game.tool)){
    const before=elevationAt(x,y);
    if (stampBrushAt(x,y)){
      hapticFeedback('place');
      const after=elevationAt(x,y);
      // in inches, as Terrace says a height: "Elevation raised to 3" was a count of 5 in steps
      toast(game.tool==='level' || after===0 ? 'Back to grade.'
        : `Ground ${after>before?'raised':'lowered'} to ${terraceInches(after)} ${after>0?'above':'below'} grade.`);
    } else {
      const steep=lastElevationSteep; lastElevationSteep=false;
      rejectPlacement(steep ? `Too steep there: earth stands at most ${terraceInches(BERM_SLOPE_MAX)} above the ground beside it. ${game.tool==='raise'?'Raise':'Lower'} the ground round it first, or lay a berm.`
        : game.tool==='raise' ? 'Already at the highest elevation.'
        : game.tool==='lower' ? 'Already at the lowest elevation.'
        : 'Already level.');
    }
    return;
  }
  const existing = game.plants[k], hasPlant = existing && !existing.removed;
  const terrObj = terrainAt(x,y), terr = terrObj&&terrObj.k;
  const bulbHere=game.bulbs[k], hasBulb=bulbHere && !bulbHere.removed;
  if (game.tool==='shovel'){
    const counts={plants:0,bulbs:0,terr:0,elev:0,house:0,building:0,fence:0,light:0,firepit:0,boulder:0,pet:0,pot:0,seat:0,ornament:0,waterFeature:0,support:0,pergola:0};
    eraseBrush(x,y,counts);
    if (eraseCountTotal(counts)===0) eraseShrubBySpread(x,y,counts);
    const parts=[];
    if (counts.plants) parts.push(`${counts.plants} plant${counts.plants>1?'s':''}`);
    if (counts.bulbs) parts.push(`${counts.bulbs} bulb${counts.bulbs>1?'s':''}`);
    if (counts.terr) parts.push(`${counts.terr} terrain tile${counts.terr>1?'s':''}`);
    if (counts.crossings) parts.push(`a crossing from ${counts.crossings} tile${counts.crossings>1?'s':''}`);
    if (counts.elev) parts.push(`${counts.elev} elevation tile${counts.elev>1?'s':''}`);
    if (counts.fence) parts.push(`${counts.fence} fence${counts.fence>1?'s':''}`);
    if (counts.light) parts.push(`${counts.light} light${counts.light>1?'s':''}`);
    if (counts.firepit) parts.push(`${counts.firepit} fire pit${counts.firepit>1?'s':''}`);
    if (counts.waterFeature) parts.push(`${counts.waterFeature} water feature${counts.waterFeature>1?'s':''}`);
    if (counts.support) parts.push(`${counts.support} support${counts.support>1?'s':''}`);
    // BAYS, not pergolas: a pergola is one however many tiles its roof covers
    if (counts.pergola) parts.push(`${counts.pergola} pergola bay${counts.pergola>1?'s':''}`);
    if (counts.boulder) parts.push(`${counts.boulder} boulder${counts.boulder>1?'s':''}`);
    if (counts.pet) parts.push(counts.pet>1?`${counts.pet} pets`:'a pet');
    if (counts.pot) parts.push(`${counts.pot} pot${counts.pot>1?'s':''}`);
    if (counts.seat) parts.push(`${counts.seat} seat${counts.seat>1?'s':''}`);
    if (counts.ornament) parts.push(`${counts.ornament} ornament${counts.ornament>1?'s':''}`);
    if (counts.house) parts.push(`${counts.house} house${counts.house>1?'s':''}`);
    if (counts.building) parts.push(`${counts.building} building footprint${counts.building>1?'s':''}`);
    if (parts.length){
      toast(`Erased ${parts.join(' and ')}.`);
    } else toast('Nothing to erase here.');
    return;
  }
  if (toolMeta(game.tool).material){
    // the rule placeTerrainAt applies: lawn may go over a planting, water round a marginal
    if (hasPlant && terrainBlockedByPlant(game.tool,existing)){
      rejectPlacement(game.tool==='lawn' ? 'A floating plant is there: lawn would strand it.' : 'Lift the plant first.'); return; }
    if (hasBulb && game.tool==='water'){ rejectPlacement('Dig the bulb first.'); return; }
    if (game.tool==='water' && fenceAt(x,y)){ rejectPlacement('Move the fence before making water.'); return; }
    if (game.tool==='water' && lightAt(x,y)){ rejectPlacement('Move the light before making water.'); return; }
    if (game.tool==='water' && petAt(x,y)){ rejectPlacement('Move your pet before making water.'); return; }
    if (game.tool==='water' && ornamentAt(x,y)){ rejectPlacement('Move the ornament before making water.'); return; }
    if (firepitAt(x,y)){ rejectPlacement('Move the fire pit before changing the ground.'); return; }
    if (waterFeatureAt(x,y)){ rejectPlacement('Move the water feature before changing the ground.'); return; }
  if (supportHoldsGround(x,y)){ rejectPlacement('Move the support before changing the ground.'); return; }
    if (game.tool==='water' && structureSupportAt(x,y)){ rejectPlacement('Move the arch before making water.'); return; }
    if (pergolaAt(x,y) && game.tool==='water'){ rejectPlacement('Move the pergola before making water.'); return; }
    if (boulderAt(x,y)){ rejectPlacement('Move the boulder before changing the ground.'); return; }
    const wasSame=terr===game.tool;
    const r=stampBrushAt(x,y,opts);
    /* Lawn has its own words. It fell through to the bed's, so laying a meadow
       said "Soil bed dug. Ready for planting." and an unchanged one "Already a
       bed." Mowing lifts a record, so its "already" is a tile with none. */
    const lawnName=lowerFirst(lawnLabelFor(game.lawnStyle));
    if (r){
      hapticFeedback('place');
      toast(game.tool==='lawn'
        ? (lawnMowArmed() ? 'Mown back to plain lawn.' : `${cap(lawnName)} ${wasSame?'applied':'laid'}.`)
        : game.tool==='path'
        ? (wasSame?`${pathColor(game.pathColor).label} path applied.`:`${pathColor(game.pathColor).label} path laid.`)
        : game.tool==='water'
        ? (wasSame?`${waterStyle(game.waterStyle).label} water applied.`:`${waterStyle(game.waterStyle).label} water laid.`)
        : (wasSame?`${bedStyle(game.bedStyle).label} bed applied.`:`${bedStyle(game.bedStyle).label} bed dug. Ready for planting.`));
      return;
    }
    if (game.tool==='lawn'){
      rejectPlacement(lawnMowArmed() && !terrObj ? 'Already mown lawn.'
        : terr==='lawn' ? `Already ${lawnName}.` : 'Needs clear ground.');
      return;
    }
    rejectPlacement(terr===game.tool
      ? (terr==='path'?'Already a path.':terr==='water'?'Already water.':'Already a bed.')
      : 'Needs clear ground.');
    return;
  }
  // a fence is in the way of everything but a climber, which grows ON it
  if (fenceAt(x,y) && !(PLANTS[game.tool] && PLANTS[game.tool].type==='vine')){ rejectPlacement('Fence is in the way.'); return; }
  if (lightAt(x,y)){ rejectPlacement('A light is in the way.'); return; }
  if (firepitAt(x,y)){ rejectPlacement('A fire pit is in the way.'); return; }
  if (waterFeatureAt(x,y)){ rejectPlacement('A water feature is in the way.'); return; }
  if (boulderAt(x,y)){ rejectPlacement('A boulder is in the way.'); return; }
  if (ornamentAt(x,y)){ rejectPlacement(`The ${ornamentKind(ornamentAt(x,y).kind).label.toLowerCase()} is in the way.`); return; }
  const def=PLANTS[game.tool] ? plantDef(game.tool,game.toolVar) : null;
  if (!def) return;
  // a marginal on dry ground falls through and plants like any perennial
  if (plantedOnWater(def,terr)){
    if (terr!=='water'){ rejectPlacement(`${def.name} floats on open water, so it needs a pond, river, or lake tile.`); return; }
    if (hasPlant){ showPlantCard(existing,x,y); return; }
    if (hasBulb){ rejectPlacement('Lift the bulb before planting in water.'); return; }
    const shadeBlock=canopyShadeHardBlock(def,x,y);
    if (shadeBlock){
      rejectPlacement(canopyShadeHardMessage(def,shadeBlock));
      return;
    }
    const shadeWarn=canopyShadeSoftWarning(def,x,y);
    const n=game.drift?driftCount(def):1;
    if (n>1){ stampDrift(x,y,n,opts); return; }
    if (applyToolAt(x,y,opts)){ hapticFeedback('place');
      const crowd=shrubCrowding(x,y,{s:game.tool,v:game.toolVar||null},k); pulseCrowding(crowd,k);
      toast(plantPlacedMessage(def,x,y,k,shadeWarn,true,crowd),plantPlacementToastKind(def,x,y,k,shadeWarn,crowd)); }
    else rejectPlacement('No open water here.');
    return;
  }
  /* Bulbs go under perennials, under a tree's canopy and, since 0.9.61, under a
     shrub's spread — spring bulbs beneath a deciduous shrub are a textbook
     pairing, up and flowering before it leafs out. Only the stem tile itself
     refuses, the same tile a tree's trunk stands on. */
  if (def.type==='bulb'){
    if (hasBulb){ showPlantCard(bulbHere,x,y); return; }
    if (!potAt(x,y) && (terr==='path'||terr==='water')){ rejectPlacement(terr==='water'?'Not in the water.':'Not in the gravel — lift the path first, or stand a pot on it.'); return; }
    if (hasPlant && plantLayerOf(existing)==='woody'){
      rejectPlacement(`That is where the ${plantNameInline(plantDef(existing.s,existing.v))} stands — tuck the bulbs in around it.`); return; }
    const n=game.drift?driftCount(def):1;
    if (n>1){ stampDrift(x,y,n,opts); return; }
    if (applyToolAt(x,y,opts)){ hapticFeedback('place');
      toast(`Tucked in ${def.name} — it shows at first thaw.`); }
    else rejectPlacement('No spot for a bulb here.');
    return;
  }
  const potHere=potAt(x,y);
  if (potHere && isTreeDef(def)){ rejectPlacement('A tree needs open ground, not a container.'); return; }
  if (!potHere && (terr==='path'||terr==='water')){ rejectPlacement(terr==='water'?'Dry land first — land plants and ponds disagree.':'Dig the path up first — plants and gravel disagree, unless you stand a pot on it.'); return; }
  if (hasPlant){ showPlantCard(existing,x,y); return; }
  /* Say WHY a climber or a frame refused, rather than the generic line: the
     rule is symmetric (placePlantAt) and neither half is guessable. */
  const supHere=supportAt(x,y);
  if (def.type==='vine' && !supHere){ rejectPlacement('A climber needs something to climb — a fence, a support or a pergola.'); return; }
  if (def.type==='vine' && supHere.way){ rejectPlacement('That is the way through the arch. Plant the climber at a leg.'); return; }
  if (supHere && supHere.way && isWoodyDef(def)){ rejectPlacement('That is the way through the arch: keep it to low planting.'); return; }
  if (supHere && def.type!=='vine' && !supHere.open){
    rejectPlacement(supHere.kind==='pergola' ? 'A pergola post stands there — only a climber goes at its foot.'
      : 'That frame is for a climber.'); return; }
  if (supHere && supHere.kind==='pergola' && isTreeDef(def)){ rejectPlacement(PERGOLA_BLOCKER_TEXT.tree); return; }
  const shadeBlock=canopyShadeHardBlock(def,x,y);
  if (shadeBlock){
    rejectPlacement(canopyShadeHardMessage(def,shadeBlock));
    return;
  }
  const shadeWarn=canopyShadeSoftWarning(def,x,y);
  const n=game.drift?driftCount(def):1;
  if (n>1){ stampDrift(x,y,n,opts); return; }
  if (applyToolAt(x,y,opts)){ hapticFeedback('place');
    const fit=potHere?potFitWarning(def,potHere):'';
    // a tap places inside a shrub's spread and SAYS so (shrubSpacing is advice)
    const crowd=fit?null:shrubCrowding(x,y,{s:game.tool,v:game.toolVar||null},k);
    pulseCrowding(crowd,k);
    if (fit) toast(`Planted ${def.name}. ${fit}`,'warn');
    else toast(plantPlacedMessage(def,x,y,k,shadeWarn,false,crowd),plantPlacementToastKind(def,x,y,k,shadeWarn,crowd)); }
  else rejectPlacement(potHere?'That pot is already planted.':'No room here.');
}
/* soft tree-spacing feedback (T3): the trunk placed fine (occupancy guaranteed
   its tile was clear); if it landed inside a nearby tree's spacing, say so in
   real feet — advice, not a block, so the design still stands. */
/* "14 plants", or "14 clumps" for a bulb, whose tile holds a clump of them.
   A message says the count after the plant's name ("Planted Big Bluestem:
   14 plants"), because a plant's name cannot be made plural: "Planted 14 -
   Big Bluestem" and "Replaced 3 Taylor Juniper" were the two ways round it. */
function plantCountText(n,def){
  const one=def && def.type==='bulb' ? 'clump' : 'plant';
  return `${n} ${one}${n===1?'':'s'}`;
}
function treePlacedMessage(def,x,y,k){
  const crowd=nearestTreeCrowder(x,y,def,k);
  if (!crowd) return `Planted ${def.name}.`;
  const wantFt=Math.max(1,crowd.wantTiles*TILE_IN/12);
  const other=plantDef(crowd.p.s,crowd.p.v);
  return crowd.p.s===game.tool
    ? `Planted ${def.name} — but it crowds another ${def.name}. They want about ${fmtFeet(wantFt)} apart at maturity.`
    : `Planted ${def.name} — it will crowd the nearby ${other.name.toLowerCase()}. Give large trees about ${fmtFeet(wantFt)} of room.`;
}
/* Fires once per successfully placed plant or bulb, and only there — undo,
   paste and loading a garden never call it. That makes it the one honest place
   to count what the gardener has actually planted, which the coach beats
   (ui.js) thread their timing off. */
/* A drift lays its cluster a beat apart (stampDrift sets this around each
   placement), so it scatters in rather than landing at once. */
let plantFxDelay=0;
/* A fill sets this around its placements: each plant then waits for the wave
   (fxSproutWave) rather than registering its sprout at once. */
let plantFxWave=false;
const PLANT_FX_CAP=400;   // pulses at once: a fill can place a few thousand in one call
function plantFx(x,y,p){ const o=plantOffset(p);
  if (game.fx.length<PLANT_FX_CAP) game.fx.push({x,y,ox:o.ox,oy:o.oy,t0:performance.now()+plantFxDelay});
  // the plant grows in from its foot (renderer.js, EDIT_FX)
  if (plantFxWave) fxSproutWave(p,plantFxDelay); else fxSprout(p,plantFxDelay);
  coachNotePlanting();
  /* Counted here rather than per gesture, so the number is plants and not taps.
     This runs once per placed TILE — a fat drag is dozens inside one frame — so
     funnel() only bumps a counter; funnelFlush does the serialising, later. */
  funnel(FUNNEL_EVENTS.plantPlaced); }
function freePlantable(def){ return !!(game.freePlanting && def && def.type!=='bulb' && !isWoodyDef(def)); }
function clampPlantOffset(v){ return Math.max(-0.44,Math.min(0.44,Number.isFinite(+v)?+v:0)); }
function roundedOffset(v){ return Math.round(clampPlantOffset(v)*100)/100; }
function naturalPlantOffset(x,y,opts){
  if (opts && Number.isFinite(+opts.ox) && Number.isFinite(+opts.oy))
    return {ox:roundedOffset(opts.ox), oy:roundedOffset(opts.oy)};
  const rs=mulberry((tileSeed(x,y) ^ Date.now())>>>0);
  return {ox:roundedOffset((rs()-0.5)*0.78), oy:roundedOffset((rs()-0.5)*0.78)};
}
/* drift planting: one action stamps a loose, natural cluster. Tighter
   spacers come in bigger drifts; woody plants always plant singly. */
function driftCount(def){
  if (isWoodyDef(def)) return 1;
  return def.space<=6?9 : def.space<=12?7 : def.space<=18?5 : def.space<=30?3 : 1;
}
/* the one silent placer behind drifts, drags, and single planting: puts the
   armed tool on a tile if it fits, no toasts. Dispatches through the tool's
   apply hook (see the TOOLS table in tray.js); returns what it placed
   ('plant'|'bulb'|'path'|'bed'|'water'|'fence'|'gate'|'light'|'elevation') or
   null. The universal guards (off-plot, house/door) live here so every hook
   inherits them; tools without a hook (hand/select/pick/erase/house) no-op. */
/* Raise and lower are the only tools whose apply INCREMENTS rather than writes,
   so stamping a tile twice moves it two levels. A drag stamps the whole disc at
   every tile the pointer crosses, so a 3-wide brush dragged once across six
   tiles asked for one level everywhere and produced 1,2,3,3,3,3,2,1 — a cliff
   with sloped ends, at ELEV_MAX after a second pass, and drawn lifted by
   elev*ELEV_STEP so the terrace and its wall face then cover the tiles in front
   and the pointer reads as off. Everything else writes a value (bed, path,
   plant, wall, edging, and level, which sets 0), so re-stamping is a no-op and
   needs no guard — hence a flag on the two tools rather than a rule for all.
   The bracket is the gesture's own: beginUndo on pointerdown, commitUndo or
   cancelPendingUndo at pointerup. Outside a gesture the set is null and every
   call is a first touch, which is what the E key and the flood fill want. */
let gestureTouched=null;
function beginGestureTouches(){ gestureTouched=new Set(); }
function endGestureTouches(){ gestureTouched=null; }
function firstTouchThisGesture(x,y){
  if (!gestureTouched) return true;
  const k=x+','+y;
  if (gestureTouched.has(k)) return false;
  gestureTouched.add(k); return true;
}
function applyToolAt(x,y,opts){
  if (!onPlot(x,y)) return null;
  const meta=toolMeta(game.tool);
  if (meta.once && !firstTouchThisGesture(x,y)) return null;
  /* "Nothing goes on top of a building" is right for every tool except the one
     whose job IS the building — the footprint editor has to reach the tiles a
     footprint already owns in order to trim them. `overSite` says so in the
     TOOLS table rather than naming the tool here; its hook re-checks houses,
     doors and occupancy itself, so the exemption is not a hole. */
  if (!meta.overSite && (siteStructureAt(x,y) || isDoor(x,y))) return null;
  return meta.apply ? meta.apply(x,y,opts) : null;
}
/* stamp the armed brush across its disc footprint (game.brushSize) for the
   sizable tools — path/bed/water and the raise/lower/level brushes. Plants
   aren't sizable (a solid disc would violate spacing; that's the Matrix
   brush's job), so they fall through to a single applyToolAt. Returns the
   last non-null 'what', matching applyToolAt's contract, so the tap/drag
   toast + sync paths are unchanged. Fill and drift keep calling applyToolAt
   directly — they already cover an area, so the brush disc doesn't apply. */
function toolBrushSize(){ return toolMeta(game.tool).sizable ? normalizeBrushSize(game.brushSize) : 1; }
function stampBrushAt(x,y,opts){
  const meta=toolMeta(game.tool), size=toolBrushSize();
  /* A `stamp` hook takes the WHOLE disc at once. Per-tile is right for the
     paint tools, where each tile is an independent write, and wrong for the
     footprint editor, where every tile rebuilds and re-traces the entire
     polygon: measured 6.11ms for one 7-wide stamp on a 280-tile footprint,
     which is a drag that stutters. Batched it is one rebuild. It is also more
     correct — a disc applied tile-by-tile can transiently look like a hole and
     be refused, when the disc as a whole is fine. */
  if (meta.stamp){
    const tiles = size===1 ? [[x,y]] : brushOffsets(size).map(([dx,dy])=>[x+dx,y+dy]);
    return meta.stamp(tiles,opts);
  }
  if (size===1) return applyToolAt(x,y,opts);
  let what=null;
  for (const [dx,dy] of brushOffsets(size)){
    const r=applyToolAt(x+dx,y+dy,(dx===0&&dy===0)?opts:null);
    if (r) what=r;
  }
  return what;
}
/* Is the armed brush MOWING — the lawn tool on its 'none' row? One predicate,
   because three things have to agree about it: placeTerrainAt lifts a record
   instead of writing one, the paint-drag counts the tiles it lifted rather
   than the ones it covered, and the readout says "mown". */
function lawnMowArmed(){ return game.tool==='lawn' && lawnIsNone(game.lawnStyle); }
/* Whether the planting on a tile stops this ground material going down there.
   ONE answer for placeTerrainAt and for a tap (actHere): the tap used to refuse
   every planted tile with "Lift the plant first" while a drag laid lawn over the
   same plants, which it is meant to.
   A marginal is the one planting a pond can be dug around, since it grows in the
   water as readily as beside it. And a lily is the one planting a lawn can NOT
   be laid over: it floats, so turfing its tile would strand it on grass. */
function terrainBlockedByPlant(tool,ex){
  if (!ex || ex.removed) return false;
  const def=PLANTS[ex.s] ? plantDef(ex.s,ex.v) : null;
  if (tool==='lawn') return !!(def && def.type==='water' && !isMarginalDef(def));
  if (tool==='water') return !standsInWaterDef(def);
  return true;
}
// path/bed/water/lawn: lay or repaint a ground material on a tile
function placeTerrainAt(x,y){
  const k=`${x},${y}`, terrObj=terrainAt(x,y), terr=terrObj&&terrObj.k;
  const ex=game.plants[k], eb=game.bulbs[k];
  /* Lawn is the one ground material that may be laid over a planting, and the
     exception is specific rather than lenient. Every other material is a
     surface you would have to lift the plant to lay — you cannot gravel a
     drive around a coneflower — but long grass with perennials standing in it
     is not a conflict, it is the planting style this whole app argues for.
     Refusing it would mean a meadow could only ever be painted before anything
     was planted in it, which is backwards: you decide the matrix last.
     A shrub's SPREAD is open ground like any other since 0.9.61 — a path along
     a shrub border runs under its skirt, which is what pruning is for — and a
     shrub's own tile takes lawn exactly as a tree's trunk tile does. */
  if (terrainBlockedByPlant(game.tool,ex)) return null;
  if (game.tool==='water' && fenceAt(x,y)) return null;
  if (game.tool==='water' && lightAt(x,y)) return null;
  if (game.tool==='water' && petAt(x,y)) return null;
  /* Pots and seats stand happily on paving, so they refuse only WATER -- and so
     does a pergola, whose posts cannot stand in a pond (pergolaBlockerAt).
     Skipping the tile leaves the object exactly as it was. */
  if (game.tool==='water' && (potAt(x,y) || seatAt(x,y) || ornamentAt(x,y) || pergolaAt(x,y))) return null;
  if (firepitAt(x,y)) return null;
  if (waterFeatureAt(x,y)) return null;
  if (supportHoldsGround(x,y) || (game.tool==='water' && structureSupportAt(x,y))) return null;
  if (boulderAt(x,y)) return null;
  if (game.tool==='water' && eb && !eb.removed) return null;
  /* Merge over whatever the tile already carried, never replace it: edging rides
     this same record (e), so writing a bare {k,c,t} silently lifted a restraint
     the gardener had painted and paid for — switching a bed from soil to gravel
     wiped its steel edge, with nothing said. Edging is lifted by painting
     'none', which is a deliberate act.
     And a tile with no edging of its own takes the edging of the bed it joins
     (edgingInheritedAt): edging is a property of the bed, so widening an edged
     bed widens its edging rather than leaving a stretch the planting list does
     not bill and the renderer draws anyway. */
  const keep=v=>{
    const rec=Object.assign({},terrObj,v,{t:Date.now()});
    if (rec.k!=='water') delete rec.x;              // a crossing is laid over water, and goes with it
    if (terrObj && (rec.k!==terrObj.k || rec.c!==terrObj.c)) delete rec.ex;   // a new surface is proposed work
    if (edgingStyleId(rec.e)==='none'){ const e=edgingInheritedAt(x,y,rec.k,rec.c); if (e) rec.e=e; else delete rec.e; }
    return rec;
  };
  /* 'mown' is the none row of LAWN_STYLES, so painting it LIFTS the record
     instead of writing one — a tile carrying no terrain has always drawn as
     mown lawn. That is what makes mowing a path through a meadow the same
     gesture as painting one, with the same disc brush, rather than an erase
     that would also take the plants and the edging with it. It turfs a bed or
     a path over too, which is right: the record IS the material, and there is
     no material left. */
  if (lawnMowArmed()){
    if (!terrObj) return null;
    clearTile('terrain',k);
    return 'lawn';
  }
  if (terr===game.tool){
    if (game.tool==='water' && waterStyleId(terrObj.c)!==game.waterStyle){
      setTile('terrain',k,keep({k:'water',c:game.waterStyle}));
      return 'water';
    }
    if (game.tool==='path' && pathColorId(terrObj.c)!==game.pathColor){
      setTile('terrain',k,keep({k:'path',c:game.pathColor}));
      return 'path';
    }
    if (game.tool==='bed' && bedStyleId(terrObj.c)!==game.bedStyle){
      setTile('terrain',k,keep({k:'bed',c:game.bedStyle}));
      return 'bed';
    }
    if (game.tool==='lawn' && lawnStyleId(terrObj.c)!==game.lawnStyle){
      setTile('terrain',k,keep({k:'lawn',c:game.lawnStyle}));
      return 'lawn';
    }
    return null;
  }
  setTile('terrain',k, game.tool==='path'
    ? keep({k:'path',c:game.pathColor})
    : game.tool==='water'
    ? keep({k:'water',c:game.waterStyle})
    : game.tool==='lawn'
    ? keep({k:'lawn',c:game.lawnStyle})
    : keep({k:'bed',c:game.bedStyle}));
  return game.tool;
}
// Matrix scatter: keep new plantings of the SAME species at least their real
// spacing apart, so a dragged/filled region self-thins to a natural stand and
// flows around whatever's already there — plant the feature forbs first, then
// fill the grass matrix into the gaps (two-layer interplanting). Woody/bulb/
// water types opt out (they place normally even with Matrix armed).
function matrixSpacingBlocks(x,y,def){
  if (isWoodyDef(def)||def.type==='bulb'||def.type==='water') return false;
  const spaceT=Math.max(1,Math.round((def.space||TILE_IN)/TILE_IN));
  for (let dy=-spaceT;dy<=spaceT;dy++) for (let dx=-spaceT;dx<=spaceT;dx++){
    if ((!dx&&!dy) || Math.hypot(dx,dy)>spaceT+1e-6) continue;
    const q=game.plants[`${x+dx},${y+dy}`];
    if (q && !q.removed && q.s===game.tool) return true;
  }
  return false;
}
// plant/bulb/water-plant: drop the armed species on a tile if it fits
function placePlantAt(x,y,opts){
  const k=`${x},${y}`, terrObj=terrainAt(x,y), terr=terrObj&&terrObj.k;
  const def=plantDef(game.tool,game.toolVar);
  /* A container is the ONE thing that makes paving plantable, and it also
     lifts the plant out of the ground rules it would otherwise obey: no bed
     spacing, no shrub reservation, no drift jitter. It is not a hardiness
     exemption — the library still only offers what suits the zone. */
  const pot=potAt(x,y);
  /* Climbers and supports are a SYMMETRIC pair, and both halves matter.
     A vine may only go on a support, because a clematis drawn as a free
     standing column of leaves with nothing holding it up is the floating-pot
     bug again — and because it is what makes the structures worth placing.
     And only a vine may go on one: the obelisk occupies that tile, so a
     coneflower inside it is nonsense. Same shape as the container rule one
     system over, where the vessel is what makes paving plantable.
     A FENCE is a support, so the blanket fence refusal below has to let a vine
     through — a climbing rose on a 6ft fence is the commonest case there is. */
  // null-safe like isTreeDef below: applyToolAt should never arrive here with
  // a non-plant tool, but this used to be the first line to dereference def
  const sup=supportAt(x,y), isVine=!!def && def.type==='vine';
  if (isVine && !sup) return null;
  if (isVine && sup.way) return null;              // an arch's way through: a climber goes at a leg
  if (sup && sup.way && isWoodyDef(def)) return null;
  // a pergola's roof is open ground except where a post stands (supportAt)
  if (sup && !isVine && !sup.open) return null;
  if (sup && sup.kind==='pergola' && isTreeDef(def)) return null;   // it would grow through the roof
  if (fenceAt(x,y) && !isVine) return null;
  if (lightAt(x,y)) return null;
  if (firepitAt(x,y)) return null;
  if (waterFeatureAt(x,y)) return null;
  if (boulderAt(x,y)) return null;
  if (seatAt(x,y)) return null;
  if (ornamentAt(x,y)) return null;
  if (crossingAt(x,y)) return null;                // a stepping stone or a deck is no place to plant
  if (pot && isTreeDef(def)) return null;          // a tree needs open ground
  // a tree or shrub goes in at the size the brush is set to, and stays it (woodyDraft)
  const wc=isWoodyDef(def)?woodyBrushChoice(def):null;
  const np=wc ? woodyDraft(game.tool,game.toolVar,wc.sz) : {s:game.tool,d:absDay()};
  np.t=Date.now();
  if (game.toolVar) np.v=game.toolVar;
  // a marginal on dry ground falls through to the perennial rules below
  if (plantedOnWater(def,terr)){
    const ex=game.plants[k], eb=game.bulbs[k];
    if (terr!=='water') return null;
    if ((ex && !ex.removed) || (eb && !eb.removed)) return null;
    if (canopyShadeHardBlock(def,x,y)) return null;
    if (freePlantable(def)) Object.assign(np,naturalPlantOffset(x,y,opts));
    setTile('plants',k,np); plantFx(x,y,np);
    return 'plant';
  }
  if (terr==='water' || (!pot && terr==='path')) return null;
  if (def.type==='bulb'){ // under perennials, a canopy or a shrub's spread — never on a woody stem
    const eb=game.bulbs[k];
    if (eb && !eb.removed) return null;
    const above=game.plants[k];
    if (above && !above.removed && plantLayerOf(above)==='woody') return null;
    setTile('bulbs',k,np); plantFx(x,y,np);
    return 'bulb';
  }
  const ex=game.plants[k];
  if (ex && !ex.removed) return null;
  if (!pot && game.matrix && matrixSpacingBlocks(x,y,def)) return null;   // scatter at real spacing
  /* A shrub claims its own tile and nothing more (canPlaceShrubAt); inside its
     spread, anything is placed and the TOAST advises. A drag or fill laying
     shrubs is the exception: it spaces them, skipping a tile that would crowd
     another shrub, or a line drawn with a viburnum armed would put one on every
     18in tile. A tap is a deliberate spot and is never second-guessed. */
  if (isShrubDef(def) && !pot){
    if (!canPlaceShrubAt(x,y,np).ok) return null;
    if (shrubAutoSpacing){ const c=shrubCrowding(x,y,np,k); if (c && c.shrub) return null; }
  }
  if (canopyShadeHardBlock(def,x,y)) return null;
  // a plant in a container stands in the middle of it, not wherever you tapped
  if (!pot && freePlantable(def)) Object.assign(np,naturalPlantOffset(x,y,opts));
  setTile('plants',k,np); plantFx(x,y,np);
  // a tree or shrub stands on its tile — a bulb tucked in on THAT tile is lost
  if (isWoodyDef(def)) clearBulbUnderStem(x,y);
  return 'plant';
}
/* The cluster a drift is laid into, nearest tile first. Module-level because
   the guidebook's drift demo walks this very list rather than a copy of it —
   a picture of a drift that disagreed with the drift would be worse than no
   picture (see js/guide.js), and a test pins the two together. */
const DRIFT_OFFSETS=[[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1],
                     [2,0],[0,2],[-2,0],[0,-2],[2,1],[1,2],[-1,2],[-2,1]];
function stampDrift(cx0,cy0,n,opts){
  const offs=DRIFT_OFFSETS;
  const rest=offs.slice(1); // keep the clicked tile first, shuffle the rest
  for (let i=rest.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0;
    [rest[i],rest[j]]=[rest[j],rest[i]]; }
  const def=plantDef(game.tool,game.toolVar);
  let placed=0; const tiles=[];
  const stagger=reducedMotion() ? 0 : EDIT_FX.DRIFT_STAGGER_MS;
  try{
    for (const [ox,oy] of [offs[0],...rest]){
      if (placed>=n) break;
      plantFxDelay=placed*stagger;   // each one a beat after the last
      if (applyToolAt(cx0+ox,cy0+oy,(!ox&&!oy)?opts:null)){ placed++; tiles.push([cx0+ox,cy0+oy]); }
    }
  } finally { plantFxDelay=0; }
  /* The tour's drift step: arming the chip is only the setup the copy names
     first — a cluster actually landing is what the step teaches, and >1 is
     what makes it a drift rather than an ordinary planting. */
  if (placed>1) tourNote('drift');
  if (placed){ hapticFeedback('place');
    const crowd=gestureCrowdingNote(tiles);
    toast((placed>1?`A drift of ${placed} — ${def.name}.`:`Planted ${def.name} — no room for more here.`)+plantSeasonNote(def,placed>1)+(crowd?' '+crowd:''),
      crowd?placementPolicy('shrubSpacing').toast:null); }
  else toast('No room for a drift here.');
}
/* ---------- fence / structure placement ---------- */
function fenceDraft(){ return game.fenceDraft=normalizeFenceDraft(game.fenceDraft); }
/* "6 ft cedar privacy fence", "1.2 m brick wall gate": the height through
   fmtFeet like every other built height. It wrote a foot mark (6') whatever the
   units preference said. A material already named as a wall or a screen is not
   also called a fence. */
function fenceLabel(f){
  const d=normalizeFenceDraft(f||fenceDraft()), st=fenceStyle(d.style);
  const noun=d.gate ? ' gate' : /\b(wall|screen)$/i.test(st.label) ? '' : ' fence';
  return `${fmtFeet(d.height)} ${lowerFirst(st.label)}${noun}`;
}
/* ---------- pergolas ----------
   A pergola is a ROOF over ground you go on using, so what stands under it is
   the point rather than an obstacle: the paving, the table and chairs, the
   pots, the bed under the rafters. It used to refuse every one of those,
   which left the commonest pergola there is -- over a dining table -- the one
   you could not draw. What it still refuses is what genuinely cannot share
   the footprint: a building or its doorway, water, a fence line, a climbing
   frame (its posts are the climbing frame), a tree (it would grow through the
   roof) and a fire pit (fire under a timber roof). */
function pergolaBlockerAt(x,y){
  if (!onPlot(x,y)) return 'off';
  if (siteStructureAt(x,y) || isDoor(x,y)) return 'building';
  if (tileTerrain(x,y)==='water') return 'water';
  if (fenceAt(x,y)) return 'fence';
  if (firepitAt(x,y)) return 'firepit';
  if (structureSupportAt(x,y)) return 'support';
  // a 7 ft feeder pole would stand through a 7 ft roof; the rest stand under it
  const orn=ornamentAt(x,y);
  if (orn && ornamentTooTallForRoof(orn)) return 'tall';
  const p=game.plants[`${x},${y}`];
  if (p && !p.removed && isTreeDef(PLANTS[p.s])) return 'tree';
  return null;
}
const PERGOLA_BLOCKER_TEXT={
  off:'Keep the pergola on the plot.',
  building:'A building is in the way of that pergola.',
  water:'A pergola cannot stand in the water.',
  fence:'A fence runs through that footprint.',
  firepit:'Keep the fire pit out from under the pergola.',
  support:'Move the climbing frame first — the pergola posts will carry the climber.',
  tree:'A tree is in the way — it would grow up through the roof.',
  tall:'The feeder pole is taller than the roof. Move it out from under the pergola.',
};
function canPlacePergola(x,y){ return !pergolaBlockerAt(x,y); }
function pergolaDraft(){ return game.pergolaDraft=normalizePergolaDraft(game.pergolaDraft); }
function pergolaLabel(p){ return pergolaLabelFor(p||pergolaDraft()); }
function placePergolaAt(x,y){
  if (!canPlacePergola(x,y)) return null;
  if (!game.pergolas) game.pergolas={};
  const d=normalizePergolaDraft(pergolaDraft()), k=`${x},${y}`;
  const cur=pergolaAt(x,y);
  if (cur && cur.mat===d.mat && cur.height===d.height && pergolaLightsId(cur.lights)===d.lights) return null;
  setTile('pergolas',k,Object.assign({},d,{t:Date.now()}));
  return 'pergola';
}
// the size a single tap lays: about 10 ft square, the commonest kit there is
const PERGOLA_TAP_TILES = 7;
function pergolaRect(x0,y0,x1,y1){
  return {x0:Math.min(x0,x1), y0:Math.min(y0,y1), x1:Math.max(x0,x1), y1:Math.max(y0,y1)};
}
// the footprint a tap at (x,y) lays, centred on it and kept on the plot
function pergolaTapRect(x,y){
  const n=PERGOLA_TAP_TILES, h=(n-1)>>1;
  const x0=Math.max(0,Math.min(GW-n,x-h)), y0=Math.max(0,Math.min(GH-n,y-h));
  return {x0, y0, x1:Math.min(GW-1,x0+n-1), y1:Math.min(GH-1,y0+n-1)};
}
/* A pergola is laid WHOLE or not at all: a footprint with a fence through it
   would come out with a hole and posts standing round it, which is nobody's
   pergola. Returns the first thing in the way, or null. */
function pergolaRectBlocker(r){
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++){
    const why=pergolaBlockerAt(x,y); if (why) return {why,x,y};
  }
  return null;
}
function placePergolaRect(r){
  r=pergolaRect(r.x0,r.y0,r.x1,r.y1);
  if (pergolaRectBlocker(r)) return 0;
  let n=0;
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++) if (placePergolaAt(x,y)) n++;
  return n;
}
// "10.5 x 12 ft", short side first, in the reader's units
function pergolaSizeText(w,h){
  const a=Math.min(w,h)*TILE_IN/12, b=Math.max(w,h)*TILE_IN/12;
  return a===b ? `${fmtFeet(a,1)} square` : `${fmtFeet(a,1)} x ${fmtFeet(b,1)}`;
}
/* Restyle the WHOLE pergola a tile belongs to. Changing the material of one
   bay would split it into two frames meeting in the middle. */
function restylePergolaAt(x,y){
  const reg=pergolaRegionAt(x,y); if (!reg) return 0;
  const d=normalizePergolaDraft(pergolaDraft()); let n=0;
  for (const [tx,ty] of reg.tiles){
    const cur=pergolaAt(tx,ty);
    if (!cur || (cur.mat===d.mat && cur.height===d.height && pergolaLightsId(cur.lights)===d.lights)) continue;
    setTile('pergolas',`${tx},${ty}`,Object.assign({},d,{t:Date.now()})); n++;
  }
  return n;
}
/* What a tap does with the pergola armed. On an existing pergola it restyles
   it to the armed material and height; on open ground it lays a whole pergola
   about 10 ft square, the way a tap with a bench lays a bench. Any other size
   is a drag, corner to corner (placePergolaRect). */
function tapPergolaAt(x,y){
  if (pergolaAt(x,y)){
    if (restylePergolaAt(x,y)){ const d=pergolaDraft(); hapticFeedback('place');
      toast(`Changed the pergola to ${pergolaMaterial(d.mat).label.toLowerCase()}, ${fmtFeet(d.height)} high`+
        (d.lights==='festoon' ? ', with string lights.' : '.')); }
    else toast('Drag corner to corner to add to it, or erase bays to trim it.');
    return;
  }
  const r=pergolaTapRect(x,y), bl=pergolaRectBlocker(r);
  if (bl){ rejectPlacement(PERGOLA_BLOCKER_TEXT[bl.why]+' Drag out a smaller one.',bl.x,bl.y); return; }
  if (placePergolaRect(r)){
    hapticFeedback('place');
    toast(`Laid a ${pergolaSizeText(r.x1-r.x0+1,r.y1-r.y0+1)} ${pergolaLabel().toLowerCase()}. Drag corner to corner for another size.`);
  }
}
/* A drag lays the rectangle between its two corners (input.js hands this the
   corners at pointerup). Reported once, for the whole roof. */
function finishPergolaDrag(x0,y0,x1,y1){
  const r=pergolaRect(x0,y0,x1,y1), bl=pergolaRectBlocker(r);
  if (bl){ rejectPlacement(PERGOLA_BLOCKER_TEXT[bl.why],bl.x,bl.y); return 0; }
  const n=placePergolaRect(r);
  if (n){
    hapticFeedback('place');
    toast(`Laid a ${pergolaSizeText(r.x1-r.x0+1,r.y1-r.y0+1)} ${pergolaLabel().toLowerCase()}.`);
  } else toast('That pergola is already there.');
  return n;
}
/* ---------- one occupancy rule for the solid objects ----------
   Fences, lights, fire pits, water features, climbing frames, boulders, pots,
   seats and ornaments each stand ON their ground, and no two share a tile. Each
   placer used to list the others it refused by hand, and the lists had drifted
   apart: a pot refused a fence while a fence never asked about pots, so
   pot-then-fence was legal and fence-then-pot was not, and which one you got
   depended on the order you drew them in. They all ask this one question now.
   `kind`/`ignoreKey` name the object being placed, so restyling it in place
   (or a fence/light repainting its own tile) is not a clash with itself.
   What MAY share a tile, deliberately: planting with nothing here (each placer
   refuses an existing plant on its own terms), a pet (it claims nothing --
   canPlacePet keeps it off the solids, but nothing is refused because of a
   cat), and the pergola, which is a roof: lights, pots, seats, boulders and
   water features stand under it, while a fence, a fire pit and a climbing
   frame do not (pergolaBlockerAt and those three placers say so). */
function solidBlockerAt(x,y,kind,ignoreKey){
  const t=`${x},${y}`;
  const other=(k,key)=>!(k===kind && key===ignoreKey);
  let o;
  if (fenceAt(x,y) && other('fence',t)) return 'fence';
  if (lightAt(x,y) && other('light',t)) return 'light';
  if ((o=firepitAt(x,y)) && other('firepit',o.key)) return 'firepit';
  if ((o=waterFeatureAt(x,y)) && other('waterFeature',o.key)) return 'waterFeature';
  if ((o=structureSupportAt(x,y)) && other('support',o.key)) return 'support';
  if ((o=boulderAt(x,y)) && other('boulder',o.key)) return 'boulder';
  if ((o=potAt(x,y)) && other('pot',o.key)) return 'pot';
  if ((o=seatAt(x,y)) && other('seat',o.key)) return 'seat';
  if ((o=ornamentAt(x,y)) && other('ornament',o.key)) return 'ornament';
  return null;
}
/* WHY a solid piece will not stand on these tiles, or null if it will. Every
   placer of a solid thing asks this, so the rules are checked in one order and
   a refusal can say which one it was: each placer had its own copy of the same
   five checks and a refusal of its own wording -- "Fence needs clear dry
   ground", "No room for that here", "Seating needs a clear, dry patch" -- for
   what was usually a pot or a plant in the way. Only ornaments said which.
   `opt.water` lets a piece stand in water (a water feature, wholly in or out:
   the caller checks the shore); `opt.roof` refuses a pergola overhead and names
   the piece for the message (a fence, a fire pit, a climbing frame, the tall
   feeder pole); `opt.plantOk(x,y)` excuses a tile's planting (the pot's own,
   while it is restyled). */
function footprintBlocker(tiles,kind,ignoreKey,opt){
  opt=opt||{};
  for (const [x,y] of tiles){
    if (x<0||y<0||x>=GW||y>=GH||!onPlot(x,y)) return {why:'off'};
    if (siteStructureAt(x,y) || isDoor(x,y)) return {why:'building'};
    if (!opt.water && tileTerrain(x,y)==='water') return {why:'water'};
    if (crossingAt(x,y)) return {why:'crossing', what:crossingAt(x,y)};
    const s=solidBlockerAt(x,y,kind,ignoreKey); if (s) return {why:'solid', what:s};
    if (opt.roof && pergolaAt(x,y)) return {why:'roof', roof:opt.roof};
    const k=`${x},${y}`, pl=game.plants[k], bl=game.bulbs[k];
    if (((pl&&!pl.removed)||(bl&&!bl.removed)) && !(opt.plantOk && opt.plantOk(x,y))) return {why:'plant'};
  }
  return null;
}
const SOLID_NOUN={fence:'fence', light:'light', firepit:'fire pit', waterFeature:'water feature',
  support:'climbing frame', boulder:'boulder', pot:'pot', seat:'seat', ornament:'ornament'};
const PERGOLA_ROOF_TEXT={
  fence:'A pergola is overhead. Run the fence round it, not under its roof.',
  firepit:PERGOLA_BLOCKER_TEXT.firepit,
  support:'The pergola is already something to climb — plant the climber on it.',
  tall:PERGOLA_BLOCKER_TEXT.tall,
};
const aOrAn=w=>(/^[aeiou]/i.test(w)?'An ':'A ')+w;
/* What a refusal says, from footprintBlocker's answer. `noun` is the piece being
   placed ("garden bench", "birdbath"). A null answer on a refused placement means
   the very same piece is already standing there. */
function blockerText(b,noun){
  if (!b) return `That ${noun} is already there.`;
  if (b.why==='off') return `Keep the ${noun} on the plot.`;
  if (b.why==='building') return 'A building is in the way.';
  if (b.why==='water') return `The ${noun} needs dry ground.`;
  if (b.why==='crossing') return b.what==='stepping' ? 'Stepping stones cross the water there.'
    : `${aOrAn(lowerFirst(crossingLabelFor(b.what)))} crosses the water there.`;
  if (b.why==='shore') return `Stand the ${noun} wholly in the water or wholly out of it.`;
  if (b.why==='solid') return `${aOrAn(SOLID_NOUN[b.what]||'something')} is already standing there.`;
  if (b.why==='roof') return PERGOLA_ROOF_TEXT[b.roof]||'A pergola is overhead.';
  if (b.why==='plant') return `Lift the planting first: the ${noun} needs its own ground.`;
  if (b.why==='strand') return `A smaller ${noun} would leave its planting outside it.`;
  return 'Something is in the way.';
}
function fenceBlocker(x,y){ return footprintBlocker([[x,y]],'fence',`${x},${y}`,{roof:'fence'}); }
function canPlaceFence(x,y){ return !fenceBlocker(x,y); }
function placeFenceAt(x,y){
  if (!canPlaceFence(x,y)) return null;
  const d=normalizeFenceDraft(fenceDraft()), k=`${x},${y}`, now=Date.now();
  const next={style:d.style,height:d.height,gate:!!d.gate,t:now};
  const cur=fenceAt(x,y);
  if (cur && cur.style===next.style && cur.height===next.height && !!cur.gate===next.gate) return null;
  setTile('fences',k,next);
  return next.gate?'gate':'fence';
}
// under a pergola is fine: it is overhead
function lightBlocker(x,y){ return footprintBlocker([[x,y]],'light',`${x},${y}`); }
function canPlaceLight(x,y){ return !lightBlocker(x,y); }
function placeLightAt(x,y){
  if (!canPlaceLight(x,y)) return null;
  const d=normalizeLightDraft(lightDraft()), k=`${x},${y}`, now=Date.now();
  // the finish rides the record (F12): drawLightArt reads it through
  // lightColors, and a record without one draws as its fixture's first finish
  const next={type:lightTypeId(d.type),tone:lightToneId(d.tone),finish:d.finish,t:now};
  const cur=lightAt(x,y);
  if (cur && cur.type===next.type && cur.tone===next.tone
      && lightFinishFor(cur.type,cur.finish)===next.finish) return null;
  setTile('lights',k,next);
  return 'light';
}
function lightAt(x,y){ const l=game.lights&&game.lights[`${x},${y}`]; return (l&&!l.removed)?l:null; }
function lightDraft(){ return game.lightDraft=normalizeLightDraft(game.lightDraft); }
function lightLabel(l){
  const d=l||lightDraft();
  // a torch has no lamp colour to name; "Warm white path light", "Amber bollard"
  return lightIsFlame(d) ? lightType(d.type).label : `${lightTone(d.tone).label} ${lowerFirst(lightType(d.type).label)}`;
}
/* Garden pets. A pet is pure ornament and the one placeable thing that claims
   NOTHING: no footprint, no shade, no spacing, no line on the plan or the
   planting list, and — deliberately — no hold on its own tile. Planting is
   unaffected by where the cat is sitting, which is the whole point: adding a
   pet can never change what the design will take. The rule is only "somewhere
   it could plausibly sit" — on the lot, out of the water, off the hardscape.
   It refuses a solid fence run but is happy in a gate opening, hence
   `fenceBlocks` rather than `fenceAt`, and it may curl up under a shrub or in
   the middle of a drift. */
/* Off every solid, asked through solidBlockerAt like every other placer: this
   kept its own list, which had no pots, seats or climbing frames on it, so a cat
   could be set down inside a pot or through a bench. A gate opening is the one
   solid tile a pet may sit in (fenceBlocks, not fenceAt). */
function canPlacePet(x,y){
  if (!onPlot(x,y)) return false;
  if (siteStructureAt(x,y) || isDoor(x,y) || tileTerrain(x,y)==='water') return false;
  const s=solidBlockerAt(x,y,'pet',null);
  return !s || (s==='fence' && !fenceBlocks(x,y));
}
function placePetAt(x,y){
  if (!canPlacePet(x,y)) return null;
  const d=normalizePetDraft(petDraft()), k=`${x},${y}`;
  const cur=petAt(x,y);
  if (cur && cur.species===d.species && cur.coat===d.coat && cur.mark===d.mark
      && petPaw(cur.paws).id===d.paws) return null;
  setTile('pets',k,Object.assign({},d,{t:Date.now()}));
  return 'pet';
}
function petAt(x,y){ const p=game.pets&&game.pets[`${x},${y}`]; return (p&&!p.removed)?p:null; }
function petDraft(){ return game.petDraft=normalizePetDraft(game.petDraft); }

/* ---------- containers ----------
   The pot is a keyed layer and its planting stays an ORDINARY plant in
   game.plants on the same tile. That is deliberate: everything that iterates
   the plant layers — the planting list, the bloom calendar, the plan sheet,
   discovery counts, the coach beats — keeps working untouched, where a pot
   that owned its own plant would need a second iteration path in every one of
   them and would become a second source of truth for "what is planted".
   `potAt(x,y)` is the predicate that changes the RULES, and because the
   vessel's presence IS the flag there is no field to fall out of sync. */
function potDraft(){ return game.potDraft=normalizePotDraft(game.potDraft); }
function potLabel(p){ return potLabelFor(p||potDraft()); }
/* Tile -> vessel, so potAt is a hash lookup rather than a scan of the layer.
   This is shrubIndex()'s shape, and it is here for the same reason: potAt sits
   under plantScreenOf, which every drawn plant and bulb calls once per FRAME to
   ask whether it is standing on a rim. Scanning the layer made that O(plants x
   pots) with a string split and two array allocations per pot per plant —
   measured 2.99us a call against screenOf's 0.097, i.e. 2.2ms a frame at 14
   pots and 14.4ms at 60, which is the courtyard this feature exists for.
   Keyed on potsRev + the map identity, so a wholesale swap (load, undo, scheme
   switch) is caught even though the counter did not move. */
let potIndexCache={rev:-1, ref:null, gw:-1, map:new Map()};
function potIndex(){
  if (potIndexCache.rev===game.potsRev && potIndexCache.ref===game.pots && potIndexCache.gw===GW)
    return potIndexCache.map;
  const map=new Map();
  for (const k in game.pots||{}){
    const p=game.pots[k]; if (!p || p.removed) continue;
    const ci=k.indexOf(','), px=+k.slice(0,ci), py=+k.slice(ci+1), sz=potTileSize(p);
    const rec={key:k, x:px, y:py, p};
    // NUMERIC key, so a lookup allocates nothing at all — which is the point,
    // since the misses outnumber the hits by the whole planting.
    for (let yy=py; yy<py+sz.h; yy++) for (let xx=px; xx<px+sz.w; xx++) map.set(yy*GW+xx,rec);
  }
  potIndexCache={rev:game.potsRev, ref:game.pots, gw:GW, map};
  return map;
}
function potAt(x,y){
  const idx=potIndex();
  if (!idx.size) return null;
  /* Floor rather than round: the old scan tested `x>=px && x<px+w`, so a
     fractional coordinate belonged to the tile it sat inside. The bounds test
     is what makes the flattened key safe — without it a negative x aliases
     onto the previous row. */
  const xi=Math.floor(x), yi=Math.floor(y);
  if (xi<0 || yi<0 || xi>=GW || yi>=GH) return null;
  const e=idx.get(yi*GW+xi);
  // the flattened record callers have always had — built per HIT, not per pot
  return e ? Object.assign({key:e.key,x:e.x,y:e.y},e.p) : null;
}
function potFootprint(x,y,p){
  const sz=potTileSize(p), tiles=[];
  for (let yy=y;yy<y+sz.h;yy++) for (let xx=x;xx<x+sz.w;xx++) tiles.push([xx,yy]);
  return tiles;
}
/* How far a vessel's centre can pull its planting off its own origin tile, in
   TILES: a trough is three tiles long, so the plant stands a whole tile away.
   The cull box has to allow for it (renderer.js) — plantScreenOf moves the
   drawing and setEntScreenBounds boxes the record's own tile. */
function potCentreMaxTiles(){
  return Math.max(...POT_SIZES.map(s=>(Math.max(1,Math.round(s.wIn/TILE_IN))-1)/2));
}
function potBlocker(x,y,ignoreKey){
  const d=potDraft();
  /* Paving is FINE — that is the whole point. Water and structures are not.
     An in-ground plant already here would be standing in the pot by accident;
     the planting of the very pot being restyled is not in-ground (F13). */
  const b=footprintBlocker(potFootprint(x,y,d),'pot',ignoreKey,
    {plantOk:(xx,yy)=>{ const p=potAt(xx,yy); return !!(p && p.key===ignoreKey); }});
  if (b) return b;
  /* A restyle that SHRINKS a trough must not strand its planting outside the
     new vessel, where it would silently become an in-ground plant breaking the
     spacing it was exempt from — refuse rather than lift it. */
  const old=ignoreKey&&game.pots&&game.pots[ignoreKey];
  if (old && !old.removed){
    const [ox,oy]=ignoreKey.split(',').map(Number);
    const keep=new Set(potFootprint(x,y,d).map(([a,b2])=>`${a},${b2}`));
    for (const [xx,yy] of potFootprint(ox,oy,old)){
      const k=`${xx},${yy}`; if (keep.has(k)) continue;
      const pl=game.plants[k], bl=game.bulbs[k];
      if ((pl&&!pl.removed)||(bl&&!bl.removed)) return {why:'strand'};
    }
  }
  return null;
}
function canPlacePot(x,y,ignoreKey){ return !potBlocker(x,y,ignoreKey); }
function placePotAt(x,y){
  if (!game.pots) game.pots={};
  const d=normalizePotDraft(potDraft()), k=`${x},${y}`;
  const cur=game.pots[k];
  if (cur && !cur.removed && cur.style===d.style && cur.size===d.size && normalizeFacing(cur.face)===d.face
      && potFinishFor(cur.style,cur.finish)===d.finish) return null;
  if (!canPlacePot(x,y,k)) return null;
  setTile('pots',k,Object.assign({},d,{t:Date.now()}));
  return 'pot';
}
/* Lifting a pot takes its planting with it — the plant was never in the
   ground, and leaving it behind would silently turn a container specimen into
   an in-ground one that breaks the spacing it was exempt from. */
function clearPotAndPlanting(pot){
  if (!pot) return 0;
  let n=0;
  for (const [xx,yy] of potFootprint(pot.x,pot.y,pot)){
    const k=`${xx},${yy}`;
    const pl=game.plants[k]; if (pl && !pl.removed){ clearTile('plants',k); n++; }
    const bl=game.bulbs[k];  if (bl && !bl.removed){ clearTile('bulbs',k); n++; }
  }
  clearTile('pots',pot.key);
  return n;
}
/* Horticulture, not physics, so it warns rather than refuses (the T9 policy).
   A 6 ft miscanthus in a 12in pot is a real mistake worth naming. */
function potFitWarning(def,pot){
  if (!def || !pot) return '';
  const sz=potSizeDef(pot.size), dia=sz.wIn, tall=def.heightIn||def.h||0;
  if (isTreeDef(def)) return '';
  if (tall>=dia*3.5) return `${def.name} wants a bigger pot than ${potSizeText(sz)}.`;
  if (isShrubDef(def) && (def.spread||0)>dia*2.2) return `${def.name} will outgrow a ${potSizeText(sz)} pot.`;
  return '';
}

/* ---------- edging ----------
   A material on the terrain record that only DRAWS where a tile meets lawn.
   A tap edges the whole BED the tile belongs to (edgingRegionAt), and a drag
   edges each bed it crosses once: it was painted a tile at a time with the
   disc brush, which made changing a bed's edging a matter of repainting every
   tile along its outline — and the renderer, which has only ever drawn one
   material round a whole region, kept showing the old one until the last tile
   was found. `lastEdging` is what the tap's toast reports. */
function edgingDraft(){ return game.edgingDraft=edgingStyleId(game.edgingDraft); }
/* ---------- existing and proposed (0.9.155) ----------
   A site survey marks what is already there: the trees, the patio, the fence
   you are keeping. A record carries `ex:true`; the planting list leaves it off
   the orders and lists it apart, and the plan hatches it. Buildings have had
   their own Existing/Proposed status all along (game.buildings' `status`);
   this is the same question for everything else. The Existing tool marks what
   is on a tile (a tap, a drag with the shared brush size, or Fill for a whole
   patio), and a selection's More menu marks everything in it. */
const SURVEY_LAYERS=[['all','Everything'],['plants','Plants'],['land','Landscape']];
function surveyDraft(){ return game.surveyDraft=game.surveyDraft==='proposed'?'proposed':'existing'; }
function surveyLayer(){ const l=game.surveyLayer; return game.surveyLayer=SURVEY_LAYERS.some(r=>r[0]===l)?l:'all'; }
function surveyLabel(){ return surveyDraft()==='existing' ? 'Mark existing' : 'Mark proposed'; }
/* Every record on a tile that can be marked, as [layer, key]: the plant on it
   (or the shrub whose spread it is in), its bulbs, its surface, a fence or a
   light, the placed piece whose footprint it is in, and a pergola's whole roof. */
function surveyRecordsAt(x,y,which){
  const out=[], seen=new Set(), k=`${x},${y}`;
  const live=(layer,key)=>{ const r=game[layer]&&game[layer][key], id=layer+'|'+key;
    if (r && !r.removed && !seen.has(id)){ seen.add(id); out.push([layer,key]); } };
  if (which!=='land'){
    const p=game.plants[k];
    if (p && !p.removed) live('plants',k);
    else { const sh=shrubAt(x,y); if (sh && sh.key) live('plants',sh.key); }
    live('bulbs',k);
  }
  if (which!=='plants'){
    live('terrain',k); live('fences',k); live('lights',k);
    for (const id of SEL_FOOTPRINT_KEYS){ const fp=SEL_FOOTPRINTS[id], o=fp.at(x,y); if (o && o.key) live(fp.layer,o.key); }
    if (pergolaAt(x,y)){ const reg=pergolaRegions().at.get(y*GW+x); if (reg) for (const [tx,ty] of reg.tiles) live('pergolas',tx+','+ty); }
  }
  return out;
}
// mark what is on a tile; how many records changed
function markExistingAt(x,y,mode,which){
  mode=mode||surveyDraft(); which=which||surveyLayer();
  const want=mode==='existing'; let n=0;
  for (const [layer,key] of surveyRecordsAt(x,y,which)){
    const r=game[layer][key];
    if (!!r.ex===want) continue;
    const next=Object.assign({},r);
    if (want) next.ex=true; else delete next.ex;
    setTile(layer,key,next); n++;
  }
  return n;
}
/* The tool's hooks return 'survey' when anything changed (a drag names its
   message by what the hook returns) and keep the count of records here, which
   a tap reports. */
let lastSurveyCount=0;
function surveyStamp(tiles){
  let n=0;
  for (const [x,y] of tiles) if (onPlot(x,y)) n+=markExistingAt(x,y);
  lastSurveyCount=n;
  return n ? 'survey' : null;
}
function surveyTapText(n){
  if (n) return `Marked ${n===1?'it':n+' things'} as ${surveyDraft()}.`;
  return surveyDraft()==='existing' ? 'Nothing here to mark, or it is marked existing already.'
    : 'Nothing here is marked existing.';
}
// everything in the selection, in one undo step
function markSelection(mode){
  const r=game.sel; if (!r) return 0;
  let n=0;
  withUndo(()=>{ for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++) n+=markExistingAt(x,y,mode,'all'); });
  if (game.sel) game.selItems=selectionPayload(game.sel);
  toast(n ? `Marked ${n} thing${n>1?'s':''} as ${mode}.` : (mode==='existing' ? 'Everything here is marked existing already.' : 'Nothing here is marked existing.'));
  return n;
}
/* ---------- crossings (0.9.154) ----------
   Laid on water, a tile at a time, by tap or by drag; the 'none' row lifts one.
   It stays on the water record (`x`), so the pond is untouched under it. */
function crossingDraft(){ return game.crossingDraft=crossingTypeId(game.crossingDraft); }
function crossingLabel(){ return crossingLabelFor(crossingDraft()); }
// why a crossing will not go here, or null
function crossingBlocker(x,y){
  if (!onPlot(x,y)) return 'off';
  if (tileTerrain(x,y)!=='water') return 'dry';
  const k=`${x},${y}`, p=game.plants[k], b=game.bulbs[k];
  if ((p&&!p.removed)||(b&&!b.removed)) return 'plant';
  if (solidBlockerAt(x,y)) return 'solid';
  return null;
}
function placeCrossingAt(x,y){
  const t=terrainAt(x,y), d=crossingDraft(), k=`${x},${y}`;
  if (!t || t.k!=='water') return null;
  const cur=crossingAt(x,y)||'none';
  if (d==='none'){
    if (cur==='none') return null;
    const rec=Object.assign({},t,{t:Date.now()}); delete rec.x;
    setTile('terrain',k,rec); return 'crossing';
  }
  if (cur===d || crossingBlocker(x,y)) return null;
  setTile('terrain',k,Object.assign({},t,{x:d,t:Date.now()}));
  return 'crossing';
}
function crossingTapText(ok,x,y){
  const d=crossingDraft();
  if (ok) return d==='none' ? 'Crossing lifted. The water is still there.' : `${crossingLabel()} laid.`;
  if (d==='none') return 'No crossing there to lift.';
  if (crossingAt(x,y)===d) return `Already ${lowerFirst(crossingLabel())}.`;
  const why=crossingBlocker(x,y);
  if (why==='dry') return 'A crossing goes over water. Paint the water first.';
  if (why==='plant') return 'Lift the planting first: a crossing needs open water.';
  if (why==='solid') return 'Something already stands in the water there.';
  return 'No crossing there.';
}
function edgingLabel(id){ return edgingLabelFor(id||edgingDraft()); }
let lastEdging=null;
function edgingRegionNoun(kind){ return kind==='path'?'path':kind==='water'?'water':kind==='lawn'?'lawn':'bed'; }
function paintEdgingAt(x,y){
  const reg=edgingRegionAt(x,y);
  lastEdging=reg ? {kind:reg.kind, sides:reg.sides, why:null} : null;
  if (!reg) return null;                            // edging edges something
  const want=edgingDraft();
  // a bed boxed in by paths and walls has no edge on lawn for a strip to hold
  if (want!=='none' && !reg.sides){ lastEdging.why='nolawn'; return null; }
  let changed=0;
  for (const [tx,ty] of reg.tiles){
    const k=tx+','+ty, t=game.terrain[k];
    if (edgingStyleId(t.e)===want) continue;
    const rec=Object.assign({},t,{t:Date.now()});
    if (want==='none') delete rec.e; else rec.e=want;
    setTile('terrain',k,rec); changed++;
  }
  if (!changed){ lastEdging.why='same'; return null; }
  return 'edging';
}
/* What a tap with the Edging armed says, either way. */
function edgingTapText(ok,x,y){
  const r=lastEdging, noun=r?edgingRegionNoun(r.kind):'bed';
  if (ok) return edgingDraft()==='none' ? `Edging lifted off the ${noun}.`
    : `${edgingLabel()} laid round the ${noun}: ${fmtFeet(r.sides*TILE_IN/12)}.`;
  if (!r) return 'Tap a bed or a path to edge it.';
  if (r.why==='nolawn') return `That ${noun} meets no lawn, so there is no edge to hold.`;
  return edgingDraft()==='none' ? `That ${noun} has no edging to lift.`
    : `That ${noun} is already edged in ${edgingLabel().toLowerCase()}.`;
}

/* ---------- retaining walls ----------
   The wall is a material painted onto a terrace FACE, so it rides the elevation
   record rather than becoming a layer of its own — which also means a repaint
   invalidates the ground bake through machinery that already exists. */
function wallDraft(){ return game.wallDraft=wallStyleId(game.wallDraft); }
function wallLabel(id){ return wallLabelFor(id||wallDraft()); }
function paintWallAt(x,y){
  const k=`${x},${y}`, rec=game.elevation && game.elevation[k];
  const e=(rec && !rec.removed) ? rec : null;
  /* A wall holds a level change up; with no exposed face there is nothing to
     hold. The FACE is the question, not whether this tile carries a record: the
     rim of a sunken patio sits at grade, so it has no record of its own and
     could never be faced -- the earthwork was invisible AND unbuildable. */
  if (!onPlot(x,y) || !elevationDropDirs(x,y).length) return null;
  const want=wallDraft();
  if (wallStyleId(e&&e.w)===want) return null;
  /* Stripping a facing off a GRADE tile removes the record rather than leaving
     a {h:0,w:'none'} behind: at grade the record exists only to carry the wall,
     so an emptied one is a tombstone that would ride every save from here on. */
  if (want==='none' && elevationAt(x,y)===0) clearTile('elevation',k);
  else setTile('elevation',k,Object.assign({},e,{h:elevationAt(x,y),w:want,t:Date.now()}));
  return 'wall';
}
/* What a tap or E press with the Wall armed says when nothing took. It used to
   say "raise or lower the ground first" on every refusal, including a tap
   beside a terrace standing right there -- and, on a sunken patio, a tap on the
   wall itself, which landed on the floor (see wallTileAt). */
function wallRefusalText(x,y){
  if (elevationDropDirs(x,y).length) return 'Already faced in that material.';
  const any=game.elevation && Object.keys(game.elevation).some(k=>{ const e=game.elevation[k]; return e && !e.removed && +e.h; });
  return any ? 'Nothing falls away there — tap the face of a terrace.'
    : 'A wall needs a level change to hold up — build one with Terrace first.';
}
/* What a Wall tap acts on: a whole TERRACE or a whole sunken patio, and the tiles
   that carry its walls. The tool used to face one tile's edge per stroke, so
   refacing a terrace meant dragging along every face of it, a target 10px tall
   at the zoom a garden opens at, and a tap on the terrace's top was refused.
   Now a tap on a terrace's top or any face faces all of it, the way a tap with
   the Terrace tool rebuilds all of it. A terrace's walls ride its own tiles; a
   hollow's ride the ground round it that it drops away from (never a raised
   terrace beside it, whose facing its gardener chose: setTerraceTile's rule).
   A tap on a hollow's rim, which is grade ground with a face, means the hollow. */
function wallTargetAt(x,y){
  if (!onPlot(x,y) || isSoftTile(x,y)) return null;      // shaped earth has no face to wall
  if (elevationAt(x,y)===0){
    const dirs=elevationDropDirs(x,y);
    if (!dirs.length) return null;
    const [dx,dy]=ELEV_DIRS[dirs[0]]; x+=dx; y+=dy;
    if (elevationAt(x,y)>=0) return null;
  }
  const reg=terraceRegionAt(x,y); if (!reg) return null;
  if (reg.h>0) return {h:reg.h, region:reg, owners:reg.tiles};
  const owners=[], seen=new Set();
  for (const [tx,ty] of reg.tiles) for (const [dx,dy] of ELEV_DIRS){
    const nx=tx+dx, ny=ty+dy, nk=nx+','+ny;
    if (seen.has(nk) || reg.has.has(nk) || !onPlot(nx,ny) || siteStructureAt(nx,ny) || isDoor(nx,ny)) continue;
    const nh=elevationAt(nx,ny); if (nh<=reg.h || nh>0) continue;
    seen.add(nk); owners.push([nx,ny]);
  }
  return {h:reg.h, region:reg, owners};
}
// the faces a target's walls cover, in tile sides: its length in 18 in units
function wallTargetSides(t){
  let n=0;
  for (const [x,y] of t.owners) for (const i of elevationDropDirs(x,y)){
    const [dx,dy]=ELEV_DIRS[i];
    if (t.h<0 ? t.region.has.has((x+dx)+','+(y+dy)) : true) n++;
  }
  return n;
}
let lastWallFace=null;
function faceTerraceAt(x,y){
  const t=wallTargetAt(x,y);
  lastWallFace={t, why:null, soft:!t && isSoftTile(x,y)};
  if (!t) return null;
  const want=wallDraft(); let n=0;
  for (const [ox,oy] of t.owners){
    if (wallStyleAt(ox,oy)===want) continue;
    const k=ox+','+oy, rec=game.elevation&&game.elevation[k], live=(rec&&!rec.removed)?rec:null, h=elevationAt(ox,oy);
    // at grade the record exists only to carry the wall (paintWallAt's tombstone rule)
    if (want==='none' && h===0){ if (live){ clearTile('elevation',k); n++; } continue; }
    if (!game.elevation) game.elevation={};
    setTile('elevation',k,Object.assign({},live,{h,w:want,t:Date.now()})); n++;
  }
  if (!n){ lastWallFace.why='same'; return null; }
  return 'wall';
}
function wallTapText(ok){
  const r=lastWallFace, t=r&&r.t, noun=t&&t.h<0?'sunken patio':'terrace';
  if (ok) return wallDraft()==='none' ? `Back to bare earth round the ${noun}.`
    : `${wallLabel()} round the ${noun}: ${fmtFeet(wallTargetSides(t)*TILE_IN/12)}.`;
  if (!t){
    if (r && r.soft) return 'A berm is earth, with no face to wall. Build a terrace for a walled bed.';
    const any=game.elevation && Object.keys(game.elevation).some(k=>{ const e=game.elevation[k]; return e && !e.removed && +e.h; });
    return any ? 'Tap a terrace or a sunken patio to face its walls.'
      : 'A wall needs a level change to hold up — build one with Terrace first.';
  }
  return wallDraft()==='none' ? `That ${noun} has no wall to strip.`
    : `That ${noun} is already faced in ${wallLabel().toLowerCase()}.`;
}

/* ---------- terraces ----------
   The wall-first way to build a level change (TERRACE_LEVELS, core.js): every
   tile it covers is SET to one height and faced in one material, on the same
   {h, w} elevation record Raise and Wall write. */
function terraceDraft(){ return game.terraceDraft=normalizeTerraceDraft(game.terraceDraft); }
// "with dry stone walls" / "with earth banks": the facing as the sentence needs it
function terraceFacingText(w){
  const st=wallStyle(w);
  return st.face ? `with ${(st.short||st.label).toLowerCase()} walls` : 'with earth banks';
}
// the top as a chip says it ("Soil", "Warm", "Lawn"), from the material last chosen under Ground
function terraceTopShort(top){
  if (top==='bed') return bedStyle(game.bedStyle).short||bedStyle(game.bedStyle).label;
  if (top==='path') return pathColor(game.pathColor).short||pathColor(game.pathColor).label;
  if (top==='lawn') return lawnIsNone(game.lawnStyle) ? 'Lawn' : (lawnStyle(game.lawnStyle).short||lawnStyle(game.lawnStyle).label);
  return 'Keep';
}
// and as a sentence needs it: "a soil bed", "paved in warm gravel", "laid to lawn"
function terraceTopText(top){
  if (top==='bed') return `a ${bedStyle(game.bedStyle).label.toLowerCase()} bed`;
  if (top==='path') return `paved in ${pathColor(game.pathColor).label.toLowerCase()}`;
  if (top==='lawn') return lawnIsNone(game.lawnStyle) ? 'laid to lawn' : `laid to ${lawnStyle(game.lawnStyle).label.toLowerCase()}`;
  return '';
}
function terraceLabel(d){
  d=normalizeTerraceDraft(d||terraceDraft());
  const st=wallStyle(d.w);
  return `${d.h<0?'Sunken':'Terrace'} ${terraceInches(d.h)} · ${st.face?(st.short||st.label):'Bank'}`
    +(d.top==='keep'?'':' · '+terraceTopShort(d.top));
}
/* The top a terrace is laid with (TERRACE_TOPS), through placeTerrainAt with the
   matching Ground tool, so it obeys every rule a painted surface does: no paving
   over a plant, lawn under one, a tile's edging kept or inherited. */
function setTerraceTop(x,y,top){
  const T=TERRACE_TOPS.find(t=>t.id===top); if (!T || !T.tool) return false;
  const was=game.tool;
  try { game.tool=T.tool; return !!placeTerrainAt(x,y); } finally { game.tool=was; }
}
// one tile of a terrace: its height and wall, then its top
function buildTerraceTile(x,y,d){
  d=normalizeTerraceDraft(d);
  const a=setTerraceTile(x,y,d), b=setTerraceTop(x,y,d.top);
  return (a||b) ? 'terrace' : null;
}
/* What a tap ON a terrace changes: only what the gardener has picked in the
   Terrace panel (renderGradeTools marks it). It rebuilt the whole terrace to the
   armed height and wall, so refacing a 15 in terrace with the panel set to 10 in
   lowered it as well, and the only way to avoid that was to set the panel to the
   terrace's height first, which nothing showed. Kept until a garden opens or the
   eyedropper picks a terrace up (which sets every choice from that terrace). */
let terraceTouched=new Set();
function touchTerrace(field){ terraceTouched.add(field); }
function resetTerraceTouched(){ terraceTouched=new Set(); }
/* One tile to the draft's height and facing. A sunken terrace's walls belong
   to the ground AROUND it -- a face is the higher tile's (paintWallAt) -- so
   lowering a tile also faces any neighbour it now drops away from. Only a
   neighbour at or below grade: a raised terrace beside a hollow keeps the
   facing its own gardener chose. Returns 'terrace' if anything changed. */
function setTerraceTile(x,y,d){
  d=normalizeTerraceDraft(d);
  const k=`${x},${y}`, cur=game.elevation && game.elevation[k], live=(cur && !cur.removed) ? cur : null;
  let changed=false;
  if (elevationAt(x,y)!==d.h || wallStyleAt(x,y)!==d.w || (live && live.m)){
    if (!game.elevation) game.elevation={};
    const rec=Object.assign({},live,{h:d.h,w:d.w,t:Date.now()});
    if (elevationAt(x,y)!==d.h) delete rec.s;   // a step built to another height is a terrace
    delete rec.m;                               // and a terrace is built, not shaped
    setTile('elevation',k,rec);
    changed=true;
  }
  for (const [dx,dy] of ELEV_DIRS){
    const nx=x+dx, ny=y+dy, nk=`${nx},${ny}`, ne=game.elevation && game.elevation[nk];
    if (!onPlot(nx,ny) || siteStructureAt(nx,ny) || isDoor(nx,ny)) continue;
    const nh=elevationAt(nx,ny);
    /* At grade the record exists only to carry a wall, so once the hollow it
       faced is gone (rebuilt as a raised terrace) it is a stale wall that would
       ride every save and surface the day anything beside it is dug. */
    if (nh===0 && ne && !ne.removed && !elevationDropDirs(nx,ny).length){ clearTile('elevation',nk); changed=true; continue; }
    if (d.h>=0 || nh<=d.h || nh>0 || wallStyleAt(nx,ny)===d.w) continue;
    if (d.w==='none' && nh===0) clearTile('elevation',nk);
    else setTile('elevation',nk,Object.assign({},(ne&&!ne.removed)?ne:null,{h:nh,w:d.w,t:Date.now()}));
    changed=true;
  }
  return changed ? 'terrace' : null;
}
/* A terrace is built WHOLE or not at all, like a pergola: one with a building
   through it would come out with a hole and walls standing round the hole. */
const TERRACE_BLOCKER_TEXT={
  off:'Keep the terrace on the plot.',
  building:'A building is in the way of that terrace.',
};
function terraceBlockerAt(x,y){
  if (!onPlot(x,y)) return 'off';
  if (siteStructureAt(x,y) || isDoor(x,y)) return 'building';
  return null;
}
function terraceRectBlocker(r){
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++){
    const why=terraceBlockerAt(x,y); if (why) return {why,x,y};
  }
  return null;
}
// what a tap lays: about 4 x 8 ft, the commonest raised bed there is
const TERRACE_TAP_W = 5, TERRACE_TAP_H = 3;
function terraceTapRect(x,y){
  const w=Math.min(TERRACE_TAP_W,GW), h=Math.min(TERRACE_TAP_H,GH);
  const x0=Math.max(0,Math.min(GW-w,x-((w-1)>>1))), y0=Math.max(0,Math.min(GH-h,y-((h-1)>>1)));
  return {x0, y0, x1:x0+w-1, y1:y0+h-1};
}
function buildTerraceRect(r,d){
  r=pergolaRect(r.x0,r.y0,r.x1,r.y1);
  if (terraceRectBlocker(r)) return 0;
  let n=0;
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++) if (buildTerraceTile(x,y,d)) n++;
  return n;
}
/* The terrace a tile belongs to: the 4-connected run of tiles standing at its
   height. Ground at grade belongs to none. */
function terraceRegionAt(x,y){
  if (!onPlot(x,y) || isSoftTile(x,y)) return null;      // a berm is not a terrace
  const h=elevationAt(x,y); if (!h) return null;
  const seen=new Set([x+','+y]), q=[[x,y]], tiles=[];
  while (q.length){
    const [tx,ty]=q.pop(); tiles.push([tx,ty]);
    for (const [dx,dy] of ELEV_DIRS){
      const nx=tx+dx, ny=ty+dy, nk=nx+','+ny;
      if (seen.has(nk) || !onPlot(nx,ny) || elevationAt(nx,ny)!==h || isSoftTile(nx,ny)) continue;
      seen.add(nk); q.push([nx,ny]);
    }
  }
  return {h, tiles, has:seen};
}
/* "Raised a 4.5 x 7.5 ft soil bed 36 in, with brick walls." A bed on top names
   the thing ("bed" rather than "terrace" or "patio"); paving or lawn is added. */
function terraceBuiltText(r,d){
  const size=pergolaSizeText(r.x1-r.x0+1,r.y1-r.y0+1);
  const noun=d.top==='bed' ? `${bedStyle(game.bedStyle).label.toLowerCase()} bed` : d.h<0 ? 'patio' : 'terrace';
  const more=d.top==='path'||d.top==='lawn' ? ', '+terraceTopText(d.top) : '';
  return `${d.h<0?'Sank':'Raised'} a ${size} ${noun} ${terraceInches(d.h)}, ${terraceFacingText(d.w)}${more}.`;
}
// what a tap changed, as a list: "36 in high", "dry stone walls", "a soil bed"
function terraceChangeText(d,H,Wl,T){
  const st=wallStyle(d.w), parts=[];
  if (H) parts.push(d.h<0 ? `sunk ${terraceInches(d.h)}` : `${terraceInches(d.h)} high`);
  if (Wl) parts.push(st.face ? `${(st.short||st.label).toLowerCase()} walls` : 'earth banks');
  if (T && terraceTopText(d.top)) parts.push(terraceTopText(d.top));
  return parts.join(', ');
}
/* A tap ON a terrace changes all of it, but only in what the gardener picked
   (terraceTouched): a new height keeps each tile's own wall, a new wall keeps the
   height, a new top keeps both. That is how a 10 in bed becomes a 15 in one, or
   a bank a brick wall, without redrawing it. On level ground a tap lays a
   4.5 x 7.5 ft raised bed, the way a tap with the pergola lays a pergola, with
   every choice. Any other size is a drag. */
function tapTerraceAt(x,y){
  const d=terraceDraft(), reg=terraceRegionAt(x,y);
  if (reg){
    const noun=reg.h<0?'patio':'terrace';
    if (!terraceTouched.size){ toast(`Pick a height, a wall or a top, then tap the ${noun} to change it to that.`); return; }
    const H=terraceTouched.has('h'), Wl=terraceTouched.has('w'), T=terraceTouched.has('top');
    // a hollow's walls are on the ground round it
    const t=reg.h<0 ? wallTargetAt(x,y) : null;
    const rimWall=t && t.owners.length ? wallStyleAt(t.owners[0][0],t.owners[0][1]) : 'none';
    let n=0;
    for (const [tx,ty] of reg.tiles){
      const dd={h:H?d.h:reg.h, w:Wl?d.w:(reg.h>0?wallStyleAt(tx,ty):rimWall), top:T?d.top:'keep'};
      if (buildTerraceTile(tx,ty,dd)) n++;
    }
    if (n){ hapticFeedback('place'); toast(`Changed the ${noun}: ${terraceChangeText(d,H,Wl,T)}.`); }
    else toast(`That ${noun} is already like that. Drag corner to corner for another.`);
    return;
  }
  const r=terraceTapRect(x,y), bl=terraceRectBlocker(r);
  if (bl){ rejectPlacement(TERRACE_BLOCKER_TEXT[bl.why]+' Drag out a smaller one.',bl.x,bl.y); return; }
  if (buildTerraceRect(r,d)){
    hapticFeedback('place');
    toast(terraceBuiltText(r,d)+' Drag corner to corner for another size.');
  }
}
// a drag builds the rectangle between its two corners (input.js, at pointerup)
function finishTerraceDrag(x0,y0,x1,y1){
  const r=pergolaRect(x0,y0,x1,y1), bl=terraceRectBlocker(r), d=terraceDraft();
  if (bl){ rejectPlacement(TERRACE_BLOCKER_TEXT[bl.why],bl.x,bl.y); return 0; }
  const n=buildTerraceRect(r,d);
  if (n){ hapticFeedback('place'); toast(terraceBuiltText(r,d)); }
  else toast('That terrace is already there.');
  return n;
}

/* ---------- berms and swales (0.9.156) ----------
   A berm is laid WHOLE, an oval in the box dragged out (or the box a tap lays),
   as soft earth (setElevationAt's `soft`): a broad crown, sides falling away
   on a cosine, quantised to whole levels, and held to BERM_SLOPE_MAX against
   every neighbour. A swale is the same, dug. It leaves built ground alone (a
   terrace, a wall, a step), and water, a building or a doorway; it lifts
   whatever is planted or laid on the ground it shapes. Laid over a berm, a
   berm adds where it is higher, so two make one. */
function bermDraft(){ return game.bermDraft=normalizeBermDraft(game.bermDraft); }
function bermLabel(d){
  d=normalizeBermDraft(d||bermDraft());
  return `${d.h<0?'Swale':'Berm'} · ${bermHeightText(d.h)}`;
}
const BERM_CROWN = 0.25;                         // the flat of the crown, as a share of the way out
function bermProfile(r){
  if (r>=1) return 0;
  if (r<=BERM_CROWN) return 1;
  return 0.5*(1+Math.cos(Math.PI*(r-BERM_CROWN)/(1-BERM_CROWN)));
}
/* The berm itself, with no game state: over the box r, the profile at height h
   (negative for a swale) wherever it is a seventh of a level or more and `skip`
   does not refuse the tile, each the higher (lower) of that and `cur`, the
   ground there now, then held to the slope limit against every neighbour that
   `live` counts. A Map "x,y" -> height in levels. bermPlan reads the garden
   through it, and the guidebook's stage its own ground. */
function bermLevels(r,h,cur,skip,live){
  const sign=h<0?-1:1, H=Math.abs(h);
  const cx=(r.x0+r.x1+1)/2, cy=(r.y0+r.y1+1)/2, a=(r.x1-r.x0+1)/2, b=(r.y1-r.y0+1)/2;
  const lay=new Map();
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++){
    const dx=(x+0.5-cx)/a, dy=(y+0.5-cy)/b, lv=H*bermProfile(Math.sqrt(dx*dx+dy*dy));
    if (lv<0.15 || skip(x,y)) continue;
    const c=cur(x,y);
    lay.set(x+','+y, sign>0 ? Math.max(c,lv) : Math.min(c,-lv));
  }
  const at=(x,y)=>{ const k=x+','+y; return lay.has(k) ? lay.get(k) : cur(x,y); };
  for (let pass=0, moved=true; moved && pass<64; pass++){
    moved=false;
    for (const [k,v] of lay){
      const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1), c=cur(x,y);
      let lim=v;
      for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++){
        if ((!dx && !dy) || !live(x+dx,y+dy)) continue;
        lim = sign>0 ? Math.min(lim,at(x+dx,y+dy)+BERM_SLOPE_MAX) : Math.max(lim,at(x+dx,y+dy)-BERM_SLOPE_MAX);
      }
      lim = sign>0 ? Math.max(lim,Math.min(c,v)) : Math.min(lim,Math.max(c,v));
      if (Math.abs(lim-v)>1e-6){ lay.set(k,lim); moved=true; }
    }
  }
  return lay;
}
/* What a tap lays: wide enough for its height to come down at under two levels a
   tile with a crown on top, half as long again, centred on the tap. */
function bermTapRect(x,y,h){
  const a=Math.abs(h), short=Math.max(5,Math.ceil(2.4*a)), long=Math.max(7,Math.round(short*1.4));
  const w=Math.min(long,GW), d=Math.min(short,GH);
  const x0=Math.max(0,Math.min(GW-w,x-((w-1)>>1))), y0=Math.max(0,Math.min(GH-d,y-((d-1)>>1)));
  return {x0, y0, x1:x0+w-1, y1:y0+d-1};
}
// a tile a berm leaves as it is
function bermSkipsTile(x,y){
  if (!onPlot(x,y) || siteStructureAt(x,y) || isDoor(x,y)) return true;
  const t=terrainAt(x,y); if (t && t.k==='water') return true;
  const e=game.elevation && game.elevation[x+','+y], live=e && !e.removed ? e : null;
  return !!(live && (live.s || wallStyleId(live.w)!=='none' || (live.h && !live.m)));
}
/* The levels a berm lays over a box: {tiles:[[x,y,level,z]], peak, want}, where
   z is the exact height of the profile there (the drawing follows it, the rules
   read the whole level), peak the highest (deepest) level reached and want what
   was asked. Out to where the profile is a seventh of a level, the toe. */
function bermPlan(r,h){
  r=pergolaRect(r.x0,r.y0,r.x1,r.y1);
  const sign=h<0?-1:1;
  const lay=bermLevels(r,h,drawnLevelAt,bermSkipsTile,(x,y)=>x>=0&&y>=0&&x<GW&&y<GH&&onPlot(x,y));
  const tiles=[]; let peak=0;
  for (const [k,v] of lay){
    const n=Math.round(v); if (Math.abs(v)<0.15) continue;
    const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1);
    if (Math.abs(v-drawnLevelAt(x,y))<0.005 && isSoftTile(x,y)) continue;
    tiles.push([x,y,n,Math.round(v*100)/100]);
    if (Math.abs(n)>peak) peak=Math.abs(n);
  }
  return {tiles, peak:sign*peak, want:h, rect:r};
}
function buildBerm(plan){
  let n=0;
  for (const [x,y,v,z] of plan.tiles) if (setElevationAt(x,y,v,true,z)) n++;
  return n;
}
// "Shaped a berm 15 in high over 10.5 x 15 ft."
function bermBuiltText(plan){
  const r=plan.rect, size=pergolaSizeText(r.x1-r.x0+1,r.y1-r.y0+1), dug=plan.want<0;
  const got=Math.abs(plan.peak), asked=Math.abs(plan.want);
  const what=dug ? `Dug a swale ${bermHeightText(plan.peak)}` : `Shaped a berm ${bermHeightText(plan.peak)}`;
  const short=got<asked ? ` That box holds no more at an even slope: drag out a wider one for ${terraceInches(plan.want)}.` : '';
  return `${what} over ${size}.${short}`;
}
function bermRefusedText(r){
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++){
    if (!onPlot(x,y)) continue;
    if (!bermSkipsTile(x,y)) return 'That ground is shaped like that already.';
  }
  return 'Nothing there to shape: a berm leaves terraces, walls, steps, water and buildings as they are.';
}
function tapBermAt(x,y){
  const d=bermDraft(), plan=bermPlan(bermTapRect(x,y,d.h),d.h);
  if (!plan.tiles.length){ rejectPlacement(bermRefusedText(plan.rect)); return; }
  if (buildBerm(plan)){ hapticFeedback('place'); toast(bermBuiltText(plan)+' Drag out a box for another size.'); }
}
// a drag shapes the oval in the box between its two corners (input.js, at pointerup)
function finishBermDrag(x0,y0,x1,y1){
  const d=bermDraft(), plan=bermPlan({x0,y0,x1,y1},d.h);
  if (!plan.tiles.length){ rejectPlacement(bermRefusedText(plan.rect)); return 0; }
  const n=buildBerm(plan);
  if (n){ hapticFeedback('place'); toast(bermBuiltText(plan)); }
  return n;
}

/* ---------- steps ----------
   A flight down from a terrace, or into a sunken patio (STEP_WIDTHS, core.js).
   A tap on the EDGE where it goes lays it, straight out from that edge onto the
   lower ground, each tile a level below the one behind it, until it reaches that
   ground: a 36 in terrace gets seven risers and six treads, nine feet of flight.
   It is laid whole or not at all, like a terrace, and a refusal says why. A tap
   on a flight restyles all of it to the riser, tread and width-free choices in
   the panel. */
function stepDraft(){ return game.stepDraft=normalizeStepDraft(game.stepDraft); }
// what the pointer aims at while Steps is armed (input.js), for the preview and hoverSig
let stepsHover=null;
function stepsLabel(d){
  d=normalizeStepDraft(d||stepDraft());
  const st=wallStyle(d.w), t=pathColor(d.tread);
  return `Steps · ${st.short||st.label} · ${t.short||t.label} · ${fmtFeet(d.width*TILE_IN/12,1)}`;
}
function isStepTile(x,y){ return !!stepDirAt(x,y); }
/* The flight a step belongs to: the 4-connected steps going down the same way.
   Two flights laid side by side in different directions stay two flights. */
function stepFlightAt(x,y){
  const d=stepDirAt(x,y); if (!d) return null;
  const same=(nx,ny)=>{ const e=stepDirAt(nx,ny); return e && e[0]===d[0] && e[1]===d[1]; };
  const seen=new Set([x+','+y]), q=[[x,y]], tiles=[];
  while (q.length){
    const [tx,ty]=q.pop(); tiles.push([tx,ty]);
    for (const [dx,dy] of ELEV_DIRS){
      const nx=tx+dx, ny=ty+dy, nk=nx+','+ny;
      if (seen.has(nk) || !same(nx,ny)) continue;
      seen.add(nk); q.push([nx,ny]);
    }
  }
  return {tiles, has:seen, dir:d};
}
/* What a press aims at: the level change on the edge of the tile nearest the
   pointer (o is evPlacement's sub-tile offset, which for a press on a wall FACE
   lies past the owner's edge, toward the face), or a flight to restyle. With no
   offset (a keyboard E) the edges are tried in order. `side` says which half of
   the edge the pointer is on, so an even-width flight centres under it. */
function stepsAim(x,y,o){
  if (!onPlot(x,y)) return null;
  if (isStepTile(x,y)) return {flight:true, x, y, key:'f'+x+','+y};
  const ox=o&&Number.isFinite(o.ox)?o.ox:0, oy=o&&Number.isFinite(o.oy)?o.oy:0, h=elevationAt(x,y);
  const order=ELEV_DIRS.map(d=>({d, dot:d[0]*ox+d[1]*oy})).sort((a,b)=>b.dot-a.dot);
  for (const {d} of order){
    const nx=x+d[0], ny=y+d[1];
    if (!onPlot(nx,ny) || siteStructureAt(nx,ny) || isDoor(nx,ny)) continue;
    const nh=elevationAt(nx,ny); if (nh===h) continue;
    const down=nh<h, hx=down?x:nx, hy=down?y:ny, lx=down?nx:x, ly=down?ny:y, n=down?d:[-d[0],-d[1]];
    // just below a flight is the flight
    if (isStepTile(hx,hy)) return {flight:true, x:hx, y:hy, key:'f'+hx+','+hy};
    const p=[-n[1],n[0]], side=(p[0]*ox+p[1]*oy)>=0?1:-1;
    return {hx,hy,lx,ly,n,H:Math.max(h,nh),L:Math.min(h,nh),side,
            key:hx+','+hy+'>'+lx+','+ly+(side>0?'+':'-')};
  }
  return null;
}
/* The flight an aim would lay: its tiles and the height each is built to, or why
   it cannot be laid. The flight centres on the aimed edge, sliding along it if
   the edge ends short of the width, so a flight off the end of a raised bed
   still fits when the bed is wide enough. */
function stepFlightPlan(aim,d){
  d=normalizeStepDraft(d);
  const {n,H,L}=aim, w=d.width, p=[-n[1],n[0]], N=H-L-1;
  if (N<1) return {single:true, aim};
  const base=w%2 ? -((w-1)>>1) : (aim.side>0 ? -(w/2-1) : -(w/2));
  const abuts=c=>{
    const tx=aim.lx+p[0]*c, ty=aim.ly+p[1]*c, ux=tx-n[0], uy=ty-n[1];
    return onPlot(tx,ty) && onPlot(ux,uy) && elevationAt(ux,uy)===H && elevationAt(tx,ty)===L
      && !isStepTile(ux,uy) && !siteStructureAt(ux,uy);
  };
  let c0=null;
  for (let s=0;s<w && c0===null;s++) for (const sh of s?[-s,s]:[0]){
    let ok=true; for (let c=base+sh;c<base+sh+w;c++) if (!abuts(c)){ ok=false; break; }
    if (ok){ c0=base+sh; break; }
  }
  if (c0===null){
    // how much edge there is under the aim, for the refusal
    let run=abuts(0)?1:0; if (run){ for (let c=1;abuts(c);c++) run++; for (let c=-1;abuts(c);c--) run++; }
    return {short:true, run, aim};
  }
  const tiles=[];
  for (let k=1;k<=N;k++) for (let c=c0;c<c0+w;c++)
    tiles.push([aim.lx+p[0]*c+n[0]*(k-1), aim.ly+p[1]*c+n[1]*(k-1), H-k]);
  let blocked=null;
  for (const [x,y] of tiles){
    if (!onPlot(x,y)) { blocked={why:'off',x,y}; break; }
    if (elevationAt(x,y)!==L){ blocked={why:'ground',x,y}; break; }
    if (isStepTile(x,y)){ blocked={why:'step',x,y}; break; }
    const b=footprintBlocker([[x,y]],'steps',null);
    if (b){ blocked=Object.assign(b,{x,y}); break; }
  }
  return {tiles, blocked, aim, n, rise:H-L, w, c0};
}
const STEP_BLOCKER_TEXT={
  ground:'The ground is not level where the steps would land. Clear a level run for them.',
  step:'Another flight is in the way.',
};
function stepsRefusalText(plan){
  if (!plan) return 'Tap the edge of a terrace or a sunken patio, where the steps go.';
  if (plan.single) return `That is a single ${fmtLengthIn(ELEV_RISER_IN)} step already.`;
  if (plan.short) return plan.run
    ? `That edge is only ${fmtFeet(plan.run*TILE_IN/12,1)} long. Pick a narrower flight.`
    : 'Nothing level to land the steps on there.';
  const b=plan.blocked; if (!b) return '';
  return STEP_BLOCKER_TEXT[b.why] || blockerText(b,'flight');
}
// lay a tread on one tile, with the Ground path tool, so it obeys a painted surface's rules
function layStepTread(x,y,tread){
  const was=game.tool, pc=game.pathColor;
  try { game.tool='path'; game.pathColor=tread; return !!placeTerrainAt(x,y); }
  finally { game.tool=was; game.pathColor=pc; }
}
function buildStepFlight(plan,d){
  d=normalizeStepDraft(d);
  if (!plan || !plan.tiles || plan.blocked) return 0;
  const s=ELEV_DIRS.findIndex(q=>q[0]===plan.n[0]&&q[1]===plan.n[1])+1;
  if (!game.elevation) game.elevation={};
  let n=0;
  for (const [x,y,h] of plan.tiles){
    const k=`${x},${y}`;
    setTile('elevation',k,{h, w:d.w, s, t:Date.now()});
    layStepTread(x,y,d.tread);
    n++;
  }
  return n;
}
// restyle a whole flight to the panel's riser and tread
function restyleStepFlight(f,d){
  d=normalizeStepDraft(d);
  let n=0;
  for (const [x,y] of f.tiles){
    const k=`${x},${y}`, e=game.elevation[k];
    if (wallStyleId(e.w)!==d.w){ setTile('elevation',k,Object.assign({},e,{w:d.w,t:Date.now()})); n++; }
    const t=terrainAt(x,y);
    if (!t || t.k!=='path' || pathColorId(t.c)!==d.tread){ if (layStepTread(x,y,d.tread)) n++; }
  }
  return n;
}
// how many risers a flight climbs: one per level it spans, and the one onto the ground
function stepFlightRisers(f){
  const hs=new Set(f.tiles.map(([x,y])=>elevationAt(x,y)));
  return hs.size+1;
}
/* "Laid 6 stone steps with bluestone treads, 4.5 ft wide." */
function stepsBuiltText(plan,d){
  return `Laid ${plan.rise} ${lowerFirst(stepsName(d.w,d.tread))}, ${fmtFeet(plan.w*TILE_IN/12,1)} wide.`;
}
function tapStepsAt(x,y,o){
  const d=stepDraft(), aim=stepsAim(x,y,o);
  if (aim && aim.flight){
    const f=stepFlightAt(aim.x,aim.y), n=restyleStepFlight(f,d);
    if (n){ hapticFeedback('place'); toast(`Changed the flight to ${lowerFirst(stepsName(d.w,d.tread))}.`); }
    else toast('That flight is already like that.');
    return n?'steps':null;
  }
  const plan=aim ? stepFlightPlan(aim,d) : null;
  if (!plan || !plan.tiles || plan.blocked){ rejectPlacement(stepsRefusalText(plan)); return null; }
  buildStepFlight(plan,d);
  hapticFeedback('place');
  toast(stepsBuiltText(plan,d));
  return 'steps';
}
/* The footprint index for a keyed multi-tile layer (seats, fire pits, water
   features, boulders): tile -> the record standing on it. seatAt and its
   siblings scanned the whole layer, tombstones included, with a string split
   and two array allocations per record per LOOKUP, and they sit under every
   placement guard (placePlantAt, canPlaceShrubAt, the canPlace* family, each
   tile of a footprint check, the selection overlay's verdicts) -- so a fat
   brush stroke over a furnished garden paid O(tiles x structures) on the guard
   alone. Same shape as potIndex: keyed on the layer's own LAYER_REV + map
   identity + plot size, numeric keys so a miss allocates nothing.
   It answers EXACTLY as the scan did, which is what a test pins tile by tile:
   the first record in key order wins an overlap (set only if absent), a
   fractional coordinate belongs to the tile it sits inside, and if any record
   has a non-integer origin or a footprint reaching off the plot (only an odd
   imported file could) the index declines and the old scan answers instead. */
const footprintIndexCache=Object.create(null);
function footprintIndex(layer,sizeOf){
  const m=game[layer], rev=LAYER_REV[layer]||0, c=footprintIndexCache[layer];
  if (c && c.rev===rev && c.ref===m && c.gw===GW && c.gh===GH) return c;
  const map=new Map();
  let exact=true;
  for (const k in m){
    const r=m[k]; if (!r || r.removed) continue;
    const ci=k.indexOf(','), px=+k.slice(0,ci), py=+k.slice(ci+1), sz=sizeOf(r);
    if (ci<0 || !Number.isInteger(px) || !Number.isInteger(py) || px<0 || py<0
        || px+sz.w>GW || py+sz.h>GH){ exact=false; break; }
    const rec={key:k, x:px, y:py, r};
    for (let yy=py; yy<py+sz.h; yy++) for (let xx=px; xx<px+sz.w; xx++){
      const i=yy*GW+xx; if (!map.has(i)) map.set(i,rec);
    }
  }
  return footprintIndexCache[layer]={rev, ref:m, gw:GW, gh:GH, map, exact};
}
function footprintScan(m,sizeOf,x,y){   // the original lookup, kept as the fallback
  for (const k in m){
    const r=m[k]; if (!r || r.removed) continue;
    const [rx,ry]=k.split(',').map(Number), sz=sizeOf(r);
    if (x>=rx && x<rx+sz.w && y>=ry && y<ry+sz.h) return Object.assign({key:k,x:rx,y:ry},r);
  }
  return null;
}
function footprintAt(layer,sizeOf,x,y){
  const m=game[layer];
  if (!m) return null;
  const idx=footprintIndex(layer,sizeOf);
  if (!idx.exact) return footprintScan(m,sizeOf,x,y);
  if (!idx.map.size) return null;
  const xi=Math.floor(x), yi=Math.floor(y);
  if (xi<0 || yi<0 || xi>=GW || yi>=GH) return null;
  const e=idx.map.get(yi*GW+xi);
  return e ? Object.assign({key:e.key,x:e.x,y:e.y},e.r) : null;
}
/* ---------- seating ---------- */
function seatDraft(){ return game.seatDraft=normalizeSeatDraft(game.seatDraft); }
function seatLabel(s){ return seatLabelFor(s||seatDraft()); }
function seatAt(x,y){ return footprintAt('seats',seatTileSize,x,y); }
function seatFootprint(x,y,s){
  const sz=seatTileSize(s), tiles=[];
  for (let yy=y;yy<y+sz.h;yy++) for (let xx=x;xx<x+sz.w;xx++) tiles.push([xx,yy]);
  return tiles;
}
function seatBlocker(x,y,ignoreKey){ return footprintBlocker(seatFootprint(x,y,seatDraft()),'seat',ignoreKey); }
function canPlaceSeat(x,y,ignoreKey){ return !seatBlocker(x,y,ignoreKey); }
function placeSeatAt(x,y){
  if (!game.seats) game.seats={};
  const d=normalizeSeatDraft(seatDraft()), k=`${x},${y}`;
  const cur=game.seats[k];
  if (cur && !cur.removed && cur.type===d.type && cur.finish===d.finish && normalizeFacing(cur.face)===d.face) return null;
  if (!canPlaceSeat(x,y,k)) return null;
  setTile('seats',k,Object.assign({},d,{t:Date.now()}));
  return 'seat';
}
/* ---------- garden ornaments ----------
   A seat's rules exactly (an origin tile, a claimed rectangle, the shared
   solidBlockerAt), because an ornament stands on its ground the way a bench
   does: on lawn, a bed or paving, never in water, and never on a planting --
   a sphere set among grasses has the grasses around it, not under it. The one
   rule of its own is the roof: the feeder pole is 7 ft, as tall as a pergola. */
const ORNAMENT_ROOF_IN=72;
function ornamentDraft(){ return game.ornamentDraft=normalizeOrnamentDraft(game.ornamentDraft); }
function ornamentLabel(o){ return ornamentLabelFor(o||ornamentDraft()); }
function ornamentAt(x,y){ return footprintAt('ornaments',ornamentTileSize,x,y); }
function ornamentTooTallForRoof(o){ return ornamentKind(o&&o.kind).hIn>ORNAMENT_ROOF_IN; }
function ornamentFootprint(x,y,o){
  const sz=ornamentTileSize(o), tiles=[];
  for (let yy=y;yy<y+sz.h;yy++) for (let xx=x;xx<x+sz.w;xx++) tiles.push([xx,yy]);
  return tiles;
}
// why the armed piece will not stand here, or null if it will
function ornamentBlocker(x,y,ignoreKey){
  const d=ornamentDraft();
  return footprintBlocker(ornamentFootprint(x,y,d),'ornament',ignoreKey,
    ornamentTooTallForRoof(d) ? {roof:'tall'} : null);
}
function canPlaceOrnament(x,y,ignoreKey){ return !ornamentBlocker(x,y,ignoreKey); }
function ornamentRefusalText(x,y){
  return blockerText(ornamentBlocker(x,y,`${x},${y}`), lowerFirst(ornamentKind(ornamentDraft().kind).label));
}
function placeOrnamentAt(x,y){
  if (!game.ornaments) game.ornaments={};
  const d=normalizeOrnamentDraft(ornamentDraft()), k=`${x},${y}`;
  const cur=game.ornaments[k];
  // the same piece already standing here is not an edit; a new finish or turn is
  if (cur && !cur.removed && cur.kind===d.kind && ornamentFinishFor(cur.kind,cur.finish)===d.finish
      && normalizeFacing(cur.face)===d.face) return null;
  if (!canPlaceOrnament(x,y,k)) return null;
  setTile('ornaments',k,Object.assign({},d,{t:Date.now()}));
  return 'ornament';
}
function petLabel(p){
  const d=normalizePetDraft(p||petDraft());
  const mark=d.mark==='solid' ? '' : `${petMark(d.mark).label.toLowerCase()} `;
  const paw=petPaw(d.paws);
  const socks=paw.c ? ` with ${paw.label.toLowerCase()} socks` : '';
  return `${petCoat(d.coat).label.toLowerCase()} ${mark}${petSpecies(d.species).label.toLowerCase()}${socks}`;
}
function firepitDraft(){ return game.firepitDraft=normalizeFirepitDraft(game.firepitDraft); }
// "36 in round tumbled brick fire pit", "24 in copper fire bowl" — see firepitLabelFor
function firepitLabel(f){ return firepitLabelFor(f||firepitDraft()); }
function firepitAt(x,y){ return footprintAt('firepits',firepitTileSize,x,y); }
function firepitFootprint(x,y,f){
  const sz=firepitTileSize(f), tiles=[];
  for (let yy=y;yy<y+sz.h;yy++) for (let xx=x;xx<x+sz.w;xx++) tiles.push([xx,yy]);
  return tiles;
}
// no fire under a pergola: the other half of pergolaBlockerAt
function firepitBlocker(x,y,ignoreKey){
  return footprintBlocker(firepitFootprint(x,y,firepitDraft()),'firepit',ignoreKey,{roof:'firepit'});
}
function canPlaceFirepit(x,y,ignoreKey){ return !firepitBlocker(x,y,ignoreKey); }
function placeFirepitAt(x,y){
  if (!game.firepits) game.firepits={};
  const d=normalizeFirepitDraft(firepitDraft()), k=`${x},${y}`;
  const cur=game.firepits[k];
  // the same pit already standing here is not an edit; a different material is
  if (cur && !cur.removed && JSON.stringify(normalizeFirepitDraft(cur))===JSON.stringify(d)) return null;
  if (!canPlaceFirepit(x,y,k)) return null;
  setTile('firepits',k,Object.assign({},d,{t:Date.now()}));
  return 'firepit';
}
/* ---------- water features ----------
   The fire pit's shape exactly: an origin tile, a claimed rectangle, and a
   placement that refuses everything already standing on it. Unlike the fire pit
   it may stand IN water, wholly in or wholly out (see waterFeatureBlocker). */
function waterFeatureDraft(){ return game.waterFeatureDraft=normalizeWaterFeatureDraft(game.waterFeatureDraft); }
function waterFeatureLabel(w){ return waterFeatureLabelFor(w||waterFeatureDraft()); }
function waterFeatureAt(x,y){ return footprintAt('waterFeatures',waterFeatureTileSize,x,y); }
function waterFeatureFootprint(x,y,w){
  const sz=waterFeatureTileSize(w), tiles=[];
  for (let dy=0;dy<sz.h;dy++) for (let dx=0;dx<sz.w;dx++) tiles.push([x+dx,y+dy]);
  return tiles;
}
function waterFeatureBlocker(x,y,ignoreKey){
  const d=waterFeatureDraft();
  /* A fountain standing IN a pond is a real and lovely thing, and this used to
     refuse it outright -- the reason given being that the drawing would have to
     know it was in water (no plinth, ripples against the rim rather than a
     shadow on grass) and half of that is worse than a clean refusal. The drawing
     knows now, so the refusal goes. What survives of it is that the piece must
     be WHOLLY in or wholly out: half a basin on the bank is the picture the old
     refusal was really protecting against, and no amount of drawing fixes it. */
  const tiles=waterFeatureFootprint(x,y,d);
  const wet=tiles.filter(([xx,yy])=>tileTerrain(xx,yy)==='water').length;
  if (wet && wet!==tiles.length) return {why:'shore'};
  return footprintBlocker(tiles,'waterFeature',ignoreKey,{water:true});
}
function canPlaceWaterFeature(x,y,ignoreKey){ return !waterFeatureBlocker(x,y,ignoreKey); }
function placeWaterFeatureAt(x,y){
  if (!game.waterFeatures) game.waterFeatures={};
  const d=normalizeWaterFeatureDraft(waterFeatureDraft()), k=`${x},${y}`;
  const cur=game.waterFeatures[k];
  if (cur && !cur.removed && cur.form===d.form && cur.finish===d.finish && cur.face===d.face) return null;
  if (!canPlaceWaterFeature(x,y,k)) return null;
  setTile('waterFeatures',k,Object.assign({},d,{t:Date.now()}));
  return 'waterfeature';
}
/* ---------- vertical supports ----------
   Placement is the fire pit's shape. What is NOT the fire pit's is the rule
   about plants, and it is deliberately inverted: a support refuses an existing
   planting on its tiles the way a pot does (you place the obelisk, then plant
   into it), but afterwards its tiles are the ONLY ground a climber may take.
   See supportAt, which is the predicate the planting rule and the renderer
   both ask. */
function supportDraft(){ return game.supportDraft=normalizeSupportDraft(game.supportDraft); }
function supportLabel(s){ return supportLabelFor(s||supportDraft()); }
// only the placed structures, for the "is something already standing here" guards
function structureSupportAt(x,y){
  if (!game.supports) return null;
  for (const k in game.supports){
    const s=game.supports[k]; if (!s || s.removed) continue;
    const [sx,sy]=k.split(',').map(Number), sz=supportTileSize(s);
    if (x>=sx && x<sx+sz.w && y>=sy && y<sy+sz.h) return Object.assign({key:k,x:sx,y:sy},s);
  }
  return null;
}
/* What a climber on this tile has to grow up, or null. THREE sources, and two
   of them cost nothing because the app already has them:
   - a placed support structure,
   - a FENCE tile, which already carries a real height in feet and a run axis,
     so a climbing rose on a 6ft cedar fence needed no new object at all.
   A gate is refused: it swings, and a rose grown across it is a gate that no
   longer opens. `ft` is what the climber may reach; `axis` is the run it
   spreads along, null for a support that climbs in the round. */
function supportAt(x,y){
  const st=structureSupportAt(x,y);
  if (st){
    const spec=supportStyle(st.style), sz=supportTileSize(st);
    /* An arch's middle tiles are the way through it: open ground, like a
       pergola's roof between its posts, and no place for a climber. */
    const way=supportTileOpen(st,(x-st.x)+(y-st.y),Math.max(sz.w,sz.h));
    return {kind:spec.form, ft:spec.ft, style:st.style, mat:st.mat, face:st.face,
      w:sz.w, h:sz.h, x:st.x, y:st.y, key:st.key, open:way, way};
  }
  const f=fenceAt(x,y);
  if (f && !f.gate) return {kind:'fence', ft:fenceHeightFor(f.style,f.height), fence:f, w:1, h:1, x, y};
  /* A PERGOLA is a support anywhere on its roof: a climber planted on any of
     its tiles pins a post at its foot (pergolaFrameIn), goes up it and over the
     rafters -- and a wisteria over a pergola is most of why anybody builds one.
     It is not a support that OCCUPIES its tile the way an obelisk does, though:
     only a tile where a post really stands is closed to other planting, and the
     rest of the roof is open ground under a frame -- a bed, a patio, a table.
     `open` says which. */
  const pg=pergolaAt(x,y);
  if (pg){
    const fr=pergolaFrameAt(x,y), post=fr&&fr.posts.length?fr.posts[0]:null;
    return {kind:'pergola', ft:pergolaHeightFor(pg.height), pergola:pg, w:1, h:1, x, y,
      a:fr?fr.a:0, post, open:!post};
  }
  return null;
}
// a frame whose ground is its own: every tile of it but an arch's way through
function supportHoldsGround(x,y){
  const st=structureSupportAt(x,y); if (!st) return false;
  const sz=supportTileSize(st);
  return !supportTileOpen(st,(x-st.x)+(y-st.y),Math.max(sz.w,sz.h));
}
function supportFootprint(x,y,s){
  const sz=supportTileSize(s), tiles=[];
  for (let dy=0;dy<sz.h;dy++) for (let dx=0;dx<sz.w;dx++) tiles.push([x+dx,y+dy]);
  return tiles;
}
/* Under a pergola its posts are the climbing frame already. As a pot does, it
   refuses a planting: the structure goes down first, then the climber goes on it. */
function supportBlocker(x,y,ignoreKey){
  const d=supportDraft(), sz=supportTileSize(d), n=Math.max(sz.w,sz.h);
  /* An arch goes up over a path or a low planting already there: its way
     through is open ground, so only its legs need clear ground. */
  const plantOk=(tx,ty)=>{
    if (!supportTileOpen(d,(tx-x)+(ty-y),n)) return false;
    const p=game.plants[tx+','+ty];
    return !(p && !p.removed && PLANTS[p.s] && (isWoodyDef(plantDef(p.s,p.v))||PLANTS[p.s].type==='vine'));
  };
  return footprintBlocker(supportFootprint(x,y,d),'support',ignoreKey,{roof:'support',plantOk});
}
function canPlaceSupport(x,y,ignoreKey){ return !supportBlocker(x,y,ignoreKey); }
function placeSupportAt(x,y){
  if (!game.supports) game.supports={};
  const d=normalizeSupportDraft(supportDraft()), k=`${x},${y}`;
  const cur=game.supports[k];
  if (cur && !cur.removed && cur.style===d.style && cur.mat===d.mat && cur.face===d.face
    && (normalizeSupportDraft(cur).pat||'')===(d.pat||'')) return null;
  if (!canPlaceSupport(x,y,k)) return null;
  setTile('supports',k,Object.assign({},d,{t:Date.now()}));
  return 'support';
}
function boulderDraft(){ return game.boulderDraft=normalizeBoulderDraft(game.boulderDraft); }
function boulderLabel(b){ return boulderLabelFor(b||boulderDraft()); }
function boulderAt(x,y){ return footprintAt('boulders',boulderTileSize,x,y); }
function boulderFootprint(x,y,b){
  const sz=boulderTileSize(b), tiles=[];
  for (let yy=y;yy<y+sz.h;yy++) for (let xx=x;xx<x+sz.w;xx++) tiles.push([xx,yy]);
  return tiles;
}
function boulderBlocker(x,y,ignoreKey){ return footprintBlocker(boulderFootprint(x,y,boulderDraft()),'boulder',ignoreKey); }
function canPlaceBoulder(x,y,ignoreKey){ return !boulderBlocker(x,y,ignoreKey); }
function placeBoulderAt(x,y){
  if (!game.boulders) game.boulders={};
  const d=normalizeBoulderDraft(boulderDraft()), k=`${x},${y}`;
  const cur=game.boulders[k];
  if (cur && !cur.removed && cur.type===d.type && boulderStoneFor(cur.type,cur.stone)===d.stone
    && normalizeFacing(cur.face)===d.face) return null;
  if (!canPlaceBoulder(x,y,k)) return null;
  // restyling a stone in place keeps the stone; a new one is a new shape
  const seed=cur && !cur.removed ? boulderSeedAt(cur,x,y) : newBoulderSeed(x,y);
  setTile('boulders',k,Object.assign({},d,{seed,t:Date.now()}));
  return 'boulder';
}

/* ---------- house placement / sizing / paint ---------- */
/* A footprint is a DIAGRAM, not a building. What the gardener sees is the area
   it covers and the thin extruded edge around it, so "wall colour" and "roof
   colour" — inherited wholesale from the house model, which really does have
   walls and a roof — named the code rather than the picture: the "roof" was the
   whole shape and the "wall" was a few pixels of rim. They are `fill` and
   `edge` now, read through the old keys so an existing garden or a shared file
   keeps exactly the colours it had. Houses keep wall/roof; they have them. */
function normalizeBuildingStyle(d){
  d=d&&typeof d==='object'?d:{};
  return {status:d.status==='proposed'?'proposed':'existing',label:buildingLabel(d.label),
    edge:d.edge||d.wall||'#8a7a60', fill:d.fill||d.roof||'#9a5f3a'};
}
// what a footprint is called on the canvas and the plan. Empty falls back at
// draw time, so clearing the field is "unnamed", not a literal empty label.
function buildingLabel(s){ return String(s==null?'House':s).replace(/\s+/g,' ').trim().slice(0,24); }
function buildingStyleDraft(){ return game.buildingStyleDraft=normalizeBuildingStyle(game.buildingStyleDraft); }
function buildingSignedArea(vs){
  let a=0; for (let i=0;i<vs.length;i++){ const p=vs[i],q=vs[(i+1)%vs.length]; a+=p[0]*q[1]-q[0]*p[1]; }
  return a/2;
}
function samePoint(a,b){ return a[0]===b[0]&&a[1]===b[1]; }
function between(v,a,b){ return v>=Math.min(a,b)&&v<=Math.max(a,b); }
function orthSegmentsTouch(a,b,c,d){
  const abH=a[1]===b[1], cdH=c[1]===d[1];
  if (abH===cdH){
    if (abH && a[1]===c[1]) return Math.max(Math.min(a[0],b[0]),Math.min(c[0],d[0]))<=Math.min(Math.max(a[0],b[0]),Math.max(c[0],d[0]));
    if (!abH && a[0]===c[0]) return Math.max(Math.min(a[1],b[1]),Math.min(c[1],d[1]))<=Math.min(Math.max(a[1],b[1]),Math.max(c[1],d[1]));
    return false;
  }
  const h=abH?[a,b]:[c,d], v=abH?[c,d]:[a,b];
  /* h is the horizontal pair and v the vertical one, so the test is "does the
     vertical's X fall inside the horizontal's X span, and the horizontal's Y
     inside the vertical's Y span". Both arguments used to be the POINTS rather
     than their coordinates — `between([6,2], 2, 9)` coerces the array to NaN
     and is always false, so the perpendicular case, which is every real
     self-crossing, never fired and a bow-tie outline committed happily. */
  return between(v[0][0],h[0][0],h[1][0]) && between(h[0][1],v[0][1],v[1][1]);
}
function buildingOutlineValid(vs){
  if (!Array.isArray(vs)||vs.length<3) return 'Use at least three corners.';
  for (let i=0;i<vs.length;i++){
    const a=vs[i],b=vs[(i+1)%vs.length];
    if (!Number.isInteger(a[0])||!Number.isInteger(a[1])||a[0]<0||a[1]<0||a[0]>GW||a[1]>GH) return 'Keep every corner on the plot.';
    if (samePoint(a,b) || (a[0]!==b[0]&&a[1]!==b[1])) return 'Footprints use straight north/south or east/west edges.';
  }
  if (Math.abs(buildingSignedArea(vs))<1) return 'That outline has no usable area.';
  for (let i=0;i<vs.length;i++) for (let j=i+1;j<vs.length;j++){
    if (j===i+1 || (i===0&&j===vs.length-1)) continue;
    if (orthSegmentsTouch(vs[i],vs[(i+1)%vs.length],vs[j],vs[(j+1)%vs.length])) return 'The outline crosses itself.';
  }
  return '';
}
function validateBuildingFootprint(vs,ignoreId){
  const outline=buildingOutlineValid(vs); if (outline) return {ok:false,msg:outline};
  const draft={vertices:vs}, tiles=buildingTiles(draft);
  if (!tiles.length) return {ok:false,msg:'That outline does not cover a full tile.'};
  for (const [x,y] of tiles){
    if (!onPlot(x,y)) return {ok:false,msg:'The lot line cuts through there.'};
    const k=`${x},${y}`, p=game.plants[k], b=game.bulbs[k];
    if (siteStructureAt(x,y) || buildingAt(x,y,ignoreId)) return {ok:false,msg:'A building cannot overlap another structure.'};
    if ((p&&!p.removed)||(b&&!b.removed)||terrainAt(x,y)||elevationAt(x,y)||fenceAt(x,y)||lightAt(x,y)||firepitAt(x,y)||boulderAt(x,y)||waterFeatureAt(x,y)||ornamentAt(x,y))
      return {ok:false,msg:'Lift plants, paths, and hardscape before drawing a building here.'};
  }
  return {ok:true,tiles};
}
function commitBuildingFootprint(vertices){
  const vs=vertices.map(p=>[p[0],p[1]]), check=validateBuildingFootprint(vs);
  if (!check.ok){ hapticFeedback('invalid'); toast(check.msg,'warn'); return false; }
  const style=buildingStyleDraft();
  addBuilding(Object.assign({id:newId('b'),vertices:vs,t:Date.now()},style));
  hapticFeedback('success');
  toast(`${style.status==='existing'?'Existing':'Proposed'} building footprint added.`);
  return true;
}
function removeBuildingAt(x,y){
  const b=buildingAt(x,y); if (!b) return false;
  const i=game.buildings.indexOf(b); return removeBuildingAtIndex(i);
}

/* ---------- editing a placed footprint ----------
   A footprint drawn corner-by-corner is rarely right first time — a bay was
   missed, the garage is a foot too deep — and redrawing the whole outline to
   fix a corner is the kind of thing that makes people not bother.

   The model does NOT change. `vertices` stays the single source of truth and
   the save format is untouched; an edit rasterises the polygon to tiles, adds
   or removes the brushed tiles, and traces the result straight back to a
   polygon with `traceOutlines` — the same function the plan sheet and the
   organic terrain edges already use. So the outline after an edit is the same
   kind of object as the outline before it, and an older build reading the file
   sees an ordinary footprint.

   The price is that a footprint stays ONE simply-connected polygon: an edit
   that would punch a hole or split the building in two is refused, because a
   single vertex ring cannot express either. traceOutlines returns one loop per
   boundary, so both cases are just `loops.length!==1`. */
function buildingVerticesFromTiles(keys){
  if (!keys.size) return null;
  const loops=traceOutlines(keys);
  // 2+ loops is a hole or a separate island; neither fits one vertex ring
  if (loops.length!==1) return null;
  const vs=loops[0].map(p=>[p[0],p[1]]);
  return buildingOutlineValid(vs) ? null : vs;      // also catches a pinched figure-eight
}
// replace rather than mutate: buildingGeometry caches on object identity, and
// an in-place edit is exactly the kind sceneStale cannot see (see LAYER_CACHES)
function replaceBuilding(b,patch){
  const i=game.buildings.indexOf(b); if (i<0) return null;
  const next=Object.assign({},b,patch);
  game.buildings[i]=next;
  markModelChanged(); markLayerCacheChanged('buildings');
  return next;
}
function buildingEditMode(){
  return ['add','remove','rename'].includes(game.buildingEditMode) ? game.buildingEditMode : 'add';
}
// the footprint a new tile would join: the one it already touches edge-on
function buildingToExtendAt(x,y){
  for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const b=buildingAt(x+dx,y+dy); if (b) return b;
  }
  return null;
}
// ground a footprint may grow onto: on the lot, and holding nothing else
function buildingTileFree(x,y){
  if (!onPlot(x,y) || buildingAt(x,y) || houseAt(x,y) || isDoor(x,y)) return false;
  const k=`${x},${y}`, p=game.plants[k], bl=game.bulbs[k];
  return !((p&&!p.removed)||(bl&&!bl.removed)||terrainAt(x,y)||elevationAt(x,y)||fenceAt(x,y)
    ||lightAt(x,y)||firepitAt(x,y)||boulderAt(x,y)||waterFeatureAt(x,y)||ornamentAt(x,y));
}
function tilesTouch(x,y,keys){
  return keys.has(`${x+1},${y}`)||keys.has(`${x-1},${y}`)||keys.has(`${x},${y+1}`)||keys.has(`${x},${y-1}`);
}
/* Both halves take a LIST of tiles, because the brush hands over a whole disc
   and the polygon is rebuilt once for the lot rather than once per tile. */
function extendBuildingTiles(tiles){
  let target=null;
  for (const [x,y] of tiles){
    if (buildingAt(x,y)) continue;
    const b=buildingToExtendAt(x,y); if (b){ target=b; break; }
  }
  if (!target) return null;
  const keys=new Set(buildingTiles(target).map(t=>t[0]+','+t[1]));
  /* Grow to a fixed point: a disc tile two cells out becomes adjacent once its
     neighbour joins, so one pass would leave ragged holes in a fat brush. */
  let added=0, grew=true;
  while (grew){
    grew=false;
    for (const [x,y] of tiles){
      const k=`${x},${y}`;
      if (keys.has(k) || !tilesTouch(x,y,keys) || !buildingTileFree(x,y)) continue;
      keys.add(k); added++; grew=true;
    }
  }
  if (!added) return null;
  const vs=buildingVerticesFromTiles(keys); if (!vs) return null;
  return replaceBuilding(target,{vertices:vs}) ? 'building' : null;
}
function trimBuildingTiles(tiles){
  const byBuilding=new Map();
  for (const [x,y] of tiles){
    const b=buildingAt(x,y); if (!b) continue;
    if (!byBuilding.has(b)) byBuilding.set(b,new Set());
    byBuilding.get(b).add(`${x},${y}`);
  }
  let what=null;
  for (const [b,cut] of byBuilding){
    const keys=new Set(buildingTiles(b).map(t=>t[0]+','+t[1]));
    for (const k of cut) keys.delete(k);
    if (!keys.size){                                 // trimmed away to nothing
      if (removeBuildingAtIndex(game.buildings.indexOf(b))) what='building';
      continue;
    }
    const vs=buildingVerticesFromTiles(keys);
    if (vs && replaceBuilding(b,{vertices:vs})) what='building';
  }
  return what;
}
function extendBuildingAt(x,y){ return extendBuildingTiles([[x,y]]); }
function trimBuildingAt(x,y){ return trimBuildingTiles([[x,y]]); }
function applyBuildingEdit(x,y){ return applyBuildingEditTiles([[x,y]]); }
function applyBuildingEditTiles(tiles){
  const mode=buildingEditMode();
  if (mode==='rename') return null;                  // tap-only, handled in actHere
  return mode==='remove' ? trimBuildingTiles(tiles) : extendBuildingTiles(tiles);
}
/* Rename is a dialog, so it cannot ride the brush path (a drag would open one
   prompt per tile). It fires from the tap handler instead. */
function renameBuildingAt(x,y){
  const b=buildingAt(x,y);
  if (!b){ toast('Tap a building footprint to rename it.'); return false; }
  showPrompt('Name this footprint',
    'What is this building? The name shows on the plan and on the canvas.',
    b.label||'', 'Save',
    name=>{
      const label=buildingLabel(name);
      if (label===(b.label||'')) return;
      withUndo(()=>{ replaceBuilding(b,{label}); });
      toast(label?`Renamed to ${label}.`:'Name cleared.');
      refreshCanvasTools();
    });
  return true;
}
/* A house can't share ground with the plants standing inside it. A shrub BESIDE
   it stays, whatever its spread: that is a foundation planting, the commonest
   place a shrub goes, and its skirt against the wall is what pruning is for. */
function displacePlants(x,y,w,h){
  let n=0;
  for (const k in game.plants){ const p=game.plants[k];
    if (!p || p.removed) continue;
    const [px2,py2]=k.split(',').map(Number);
    if (px2>=x&&px2<x+w&&py2>=y&&py2<y+h){ clearTile('plants',k); n++; }
  }
  return n;
}
function clearTerrainForHouse(x,y,w,h){
  let n=0;
  const clear=(xx,yy)=>{
    if (xx<0||yy<0||xx>=GW||yy>=GH) return;
    const k=`${xx},${yy}`;
    if (terrainAt(xx,yy)){ clearTile('terrain',k); n++; }
    if (fenceAt(xx,yy)){ clearTile('fences',k); n++; }
    if (lightAt(xx,yy)){ clearTile('lights',k); n++; }
    const fp=firepitAt(xx,yy);
    if (fp){ clearTile('firepits',fp.key); n++; }
    const wfc=waterFeatureAt(xx,yy);
    if (wfc){ clearTile('waterFeatures',wfc.key); n++; }
    const bo=boulderAt(xx,yy);
    if (bo){ clearTile('boulders',bo.key); n++; }
    const orn=ornamentAt(xx,yy);
    if (orn){ clearTile('ornaments',orn.key); n++; }
    if (petAt(xx,yy)){ clearTile('pets',k); n++; }
  };
  for (let yy=y;yy<y+h;yy++) for (let xx=x;xx<x+w;xx++) clear(xx,yy);
  clear(x+((w-1)>>1),y+h); // keep the doorstep standable
  return n;
}
// every footprint tile plus the doorstep must sit on the lot — mirrors the
// fence/light/firepit/boulder placers, which each refuse per occupied tile
function houseFootprintOnPlot(x,y,w,h){
  for (let yy=y; yy<y+h; yy++) for (let xx=x; xx<x+w; xx++)
    if (!onPlot(xx,yy)) return false;
  return onPlot(x+((w-1)>>1), y+h);
}
function placeHouse(x,y){
  const d=game.houseDraft || (game.houseDraft=defaultDraft());
  const nx=Math.max(0,Math.min(GW-d.w,x)), ny=Math.max(0,Math.min(GH-d.h-1,y));
  if (!houseFootprintOnPlot(nx,ny,d.w,d.h)){ rejectPlacement('The lot line cuts through there.'); return; }
  if (game.houses.some(o=>nx<o.x+o.w&&nx+d.w>o.x&&ny<o.y+o.h&&ny+d.h>o.y)
    || game.buildings.some(b=>buildingTiles(b).some(([bx,by])=>bx>=nx&&bx<nx+d.w&&by>=ny&&by<ny+d.h))){
    rejectPlacement('That overlaps another building.'); return; }
  addHouse({x:nx,y:ny,w:d.w,h:d.h,wall:d.wall,roof:d.roof,sizeFt:d.sizeFt});
  const n=displacePlants(nx,ny,d.w,d.h);
  clearTerrainForHouse(nx,ny,d.w,d.h);
  hapticFeedback('success');
  toast('House placed.'+(n?` ${n} plant${n>1?'s':''} lifted from under it.`:''));
}
// the House tab's size/colour chips edit the draft — the settings the next
// placed house uses (existing houses are changed by erasing + re-placing)
function applyHouseSize(wFt,dFt,label){
  const w=ftToTiles(wFt), d=ftToTiles(dFt);
  if (w>GW-2 || d>GH-3){ toast('The plot is too small for that house.'); return; }
  const dr=game.houseDraft || (game.houseDraft=defaultDraft());
  dr.w=w; dr.h=d; dr.sizeFt=[wFt,dFt];
  toast(`${label} — ${wFt}' × ${dFt}'. Tap the map to place it.`);
}
function paintHouse(part,col,label){
  const dr=game.houseDraft || (game.houseDraft=defaultDraft());
  dr[part]=col;
  toast(part==='wall'?`Walls set ${label.toLowerCase()}. Tap to place.`
                     :`Roof set ${label.toLowerCase()}. Tap to place.`);
}
/* The plant card's and the Library's measurement. Switches to feet later than
   a general dimension does (96 in, not 24) because a gardener reads spacing and
   plant height in inches well past two feet — "30 in apart", not "2.5 ft". The
   metric side switches at 1 m for the same reason in reverse: "45 cm apart",
   "1.5 m tall". */
function plantMeasure(v,html){
  return fmtLengthIn(v,{ftAt:96,ftDp:0,glyph:true,html,min:1});
}
/* Height and width in ONE unit, the one the larger of the two reads in: each
   used to pick its own, so a narrow tree read "25 ft H x 84″ W". The larger is
   said exactly as plantMeasure says it; the smaller follows it into feet or
   metres when it has to, with a decimal while it is small. Both under 8 ft (or
   1 m) are inches (or cm) as before. */
function matureSizeText(P,html){
  // heightIn is real inches (trees declare it — px h under-reads them ~8x);
  // herbaceous/shrub px h sits near 1:1 with inches, so it stays the fallback
  const h=Math.max(0,+(P.heightIn||P.h)||0), w=Math.max(0,+P.spread||0), x=html?'&times;':'x';
  const big=Math.max(h,w), longUnit=metricUnits() ? big*CM_PER_IN>=100 : big>=96;
  const say=v=>{
    if (v===big || !longUnit) return plantMeasure(v,html);
    if (metricUnits()){ const m=v*CM_PER_IN/100; return `${trimNum(m,m<1?2:1)} m`; }
    const ft=v/12; return `${trimNum(ft,ft<10?1:0)} ft`;
  };
  return `${say(h)} H ${x} ${say(w)} W`;
}
function yearsToSizeText(P){ return P.grow ? `~${P.grow} yrs to size` : ''; }
/* A placed tree or shrub's size, changed from its card (0.9.221). One undo
   step, and a NEW record, so the scene, the shade map and the tree index all
   see it (a plant record is never edited in place). Returns the new record, the
   old one if nothing changed, or null. */
function resizeWoodyPlant(k,sz){
  const p=game.plants[k]; if (!p || p.removed) return null;
  const def=plantDef(p.s,p.v); if (!isWoodyDef(def)) return null;
  const z=Math.max(0,Math.min(1,+sz||0));
  if (fixedWoodySize(p)===z) return p;
  let next=null;
  withUndo(()=>{ next=Object.assign({},p,{sz:z,d:woodyPlantedDay(def,z)}); setTile('plants',k,next); });
  return next;
}
/* What a tree's or shrub's card says about its size, and the row of heights
   it can be set to. */
function woodySizeStatus(P,p){
  const z=fixedWoodySize(p), M=woodyFtFromSize(P,1), mature=fmtFeet(M,M<5?1:0);
  if (z<0) return '';
  if (z>=0.999) return `Shown at its mature height, ${mature}.`;
  const h=woodyFtFromSize(P,z);
  return `Shown at ${fmtFeet(h,metricUnits()||h>=5?0:1)}. Mature: ${mature}.`;
}
function woodySizeRow(P,p,k,onResize){
  const sizes=woodySizeChoices(P), at=woodySizeChoiceAt(sizes,fixedWoodySize(p));
  const row=document.createElement('div'); row.className='seg card-sizes';
  row.setAttribute('role','group'); row.setAttribute('aria-label',`Height of this ${P.type}`);
  sizes.forEach((c,i)=>{
    const b=document.createElement('button'); b.type='button';
    b.className='seg-opt'+(i===at?' on':''); b.setAttribute('aria-pressed',i===at?'true':'false');
    b.title=i===sizes.length-1?`Set it to its mature height, ${c.label}`:`Set it to ${c.label}`;
    const sp=document.createElement('span'); sp.textContent=c.label; b.appendChild(sp);
    b.onclick=()=>{ const next=resizeWoodyPlant(k,c.sz); if (next && next!==p){ hapticFeedback('place'); onResize(next); } };
    row.appendChild(b);
  });
  return row;
}
function crownTilesText(P){
  if (!isWoodyDef(P)) return '';
  const n=Math.max(1,Math.round(woodyRadiusTiles(P)*2));
  return `crown covers ~${n} tile${n===1?'':'s'} wide`;
}
/* The plant card stays until it is dismissed: the ✕, Escape, a Hand tap on
   open ground, a change of tool, or opening something that replaces it. It
   used to close itself after 8 seconds, which is shorter than it takes to read
   the blurb and the roles and then decide whether to press Replace… — the card
   went away under the pointer on its way to the button. */
/* A card on its way out (data-leave, a 110ms fade) is already closed: Escape,
   the next tap and the compass treat it as gone, and it takes no pointer. */
function plantCardOpen(){
  const el=document.getElementById('plantCard');
  return !!(el && el.style && el.style.display==='block' && !(el.hasAttribute && el.hasAttribute('data-leave')));
}
const PLANT_CARD_LEAVE_MS=120;
function hidePlantCard(){
  const el=document.getElementById('plantCard'); if (!el) return false;
  const was=plantCardOpen();
  const leaving=!!(el.hasAttribute && el.hasAttribute('data-leave'));
  if (!leaving){
    clearTimeout(el._t);
    if (was && el.setAttribute && !reducedMotion()){
      /* Fade where it stands, then go. Focus leaves it now, as display:none
         would have taken it, so a key pressed during the fade is not typed
         into a card that is no longer there. */
      el.removeAttribute('data-enter'); el.setAttribute('data-leave','');
      const a=document.activeElement;
      if (a && a!==document.body && el.contains && el.contains(a) && a.blur) a.blur();
      el._t=setTimeout(()=>{ el.style.display='none'; el.removeAttribute('data-leave'); },PLANT_CARD_LEAVE_MS);
    } else {
      el.style.display='none';
      if (el.removeAttribute) el.removeAttribute('data-leave');
    }
  }
  game.focusPlantKey=null; game.focusTile=null;
  return was;
}
function showPlantCard(p,px2,py2){
  const P=plantDef(p.s,p.v), g=Math.round(plantEstab(p)*100), el=document.getElementById('plantCard');
  clearTimeout(el._t);
  const focusKey=plantKeyOf(p);
  /* It comes in only when it OPENS or turns to another plant. placePlantCard
     runs again on a resize and rewrites the class; the entrance rides an
     attribute instead, so re-placing it never plays it again. */
  const wasShowing=plantCardOpen(), prevTile=game.focusTile;
  const enters=!wasShowing || game.focusPlantKey!==focusKey ||
    String(prevTile)!==String(px2!==undefined && py2!==undefined ? [px2,py2] : null);
  if (el.removeAttribute) el.removeAttribute('data-leave');
  game.focusPlantKey=focusKey;
  game.focusTile=(px2!==undefined && py2!==undefined) ? [px2,py2] : null;
  const shaded = px2!==undefined && P.sun!=='part' && !isTreeDef(P) && shadeInfoAt(px2,py2,false);
  const detailBits=[
    `<b>Mature size:</b> ${matureSizeText(P,true)}`,
    `${plantMeasure(P.space,true)} apart`,
    `zones ${P.zones[0]}-${P.zones[1]}`,
    `${P.sun} sun`,
    `${P.moist} soil`,
  ];
  const yrs=yearsToSizeText(P), crown=crownTilesText(P);
  if (yrs) detailBits.push(yrs);
  if (crown) detailBits.push(crown);
  const bloomInfo=typeof bloomRangeText==='function' ? bloomRangeText(P) : '';
  const bloomFamily=typeof resultFlowerFamily==='function' ? resultFlowerFamily({s:p.s,v:p.v||null},activeDiscovery()) : null;
  // what the year is doing to it, where that is why it looks small (seasonGrowth; a tree or shrub is never cut back)
  const yr=isWoodyDef(P) ? 1 : seasonGrowth(p.s);
  const seasonal=isWoodyDef(P) ? '' : P.type==='bulb' ? (yr<=0.02 ? ' Under ground now.' : '')
    : (yr<0.95 ? ` Cut back for spring: ${Math.round(yr*100)}% regrown.` : '');
  // a tree or shrub stands at the size chosen for it, so its card says that size and offers the others
  const sizedWoody=fixedWoodySize(p)>=0 && focusKey!==null;
  const status=sizedWoody ? woodySizeStatus(P,p) : (establishedPreviewActive()
    ? (g>=100?'Shown grown in.':`Shown grown in - ${g}% established today.`)
    : (g>=100?'Fully established.':`Establishing - ${g}% grown.`))+seasonal;
  const nativeRelationHere=nativeRelation(P,activeFilters().nativeRegion);
  const nativeText=nativeStatusText(P,activeFilters().nativeRegion);
  el.innerHTML=`<h3>${P.name}</h3><div class="latin">${botanicalHtml(P.latin)}</div>
    <p>${P.blurb}</p>
    <p style="margin-top:6px;color:var(--text-secondary)">${detailBits.join(' - ')}</p>
    <p style="color:${nativeRelationHere.regional?'var(--color-accent-2-700)':'var(--icon-warm)'}">${nativeText} · ${provenanceLabel(P)}</p>
    <p style="color:var(--text-muted)">Roles: ${roleSummary(p.s,6,p.v||null)}</p>
    ${bloomInfo&&bloomInfo!=='No bloom time recorded'?`<p style="color:var(--text-secondary)">Blooms ${bloomInfo}${bloomFamily?` \u00b7 ${bloomFamily}`:''}</p>`:''}
    ${shaded?`<p style="color:var(--icon-warm)">Struggling — active canopy shade from ${PLANTS[shaded.p.s].name} and it wants full sun.</p>`:''}
    <p style="margin-top:6px;color:var(--text-primary)">${status}</p>`;
  const xb=document.createElement('button'); xb.className='card-x'; xb.title='Close plant details';
  xb.setAttribute('aria-label','Close plant details'); setUiIcon(xb,'close');
  const close=()=>hidePlantCard();
  xb.onclick=close;
  el.prepend(xb);
  if (sizedWoody && el.appendChild) el.appendChild(woodySizeRow(P,p,focusKey,next=>showPlantCard(next,px2,py2)));
  el.appendChild(plantGuidanceButton({s:p.s,v:p.v||null},true));
  if (typeof isFavorite==='function' && typeof el.appendChild==='function'){
    const fb=document.createElement('button'); fb.type='button'; fb.className='card-action';
    const ref={s:p.s,v:p.v||null}; fb.textContent=isFavorite(ref)?'Remove from Favorites':'Add to Favorites';
    fb.onclick=()=>{ toggleFavorite(ref); fb.textContent=isFavorite(ref)?'Remove from Favorites':'Add to Favorites'; };
    el.appendChild(fb);
  }
  if (px2!==undefined && py2!==undefined){
    const rb=document.createElement('button'); rb.type='button'; rb.className='card-action'; rb.textContent='Replace\u2026';
    rb.title=`Replace ${P.name} here or across the garden`;
    rb.onclick=()=>{ close(); openReplacePlant(p,px2,py2); };
    if (el.appendChild) el.appendChild(rb); else el.prepend(rb);
  }
  el.style.display='block';
  placePlantCard();
  if (enters) plantCardEnter(el);
}
/* Grows out of the edge that faces its plant (the side class placePlantCard
   writes sets the origin, styles.css). Two names for one entrance, swapped
   each time, so a card turning to a new plant mid-entrance starts over without
   a forced reflow. */
function plantCardEnter(el){
  if (!el.setAttribute || reducedMotion()) return;
  const v=el.getAttribute('data-enter')==='a' ? 'b' : 'a';
  el.setAttribute('data-enter',v);
  if (el._enterStop) el._enterStop();
  el._enterStop=afterMotion(el,400,()=>{ el._enterStop=null; if (el.getAttribute('data-enter')===v) el.removeAttribute('data-enter'); });
}
/* The card sits BESIDE the plant it describes, inside the part of the canvas
   the chrome leaves clear (usableCanvasRect) — never over the docked library
   or the tool rail. It was pinned at `right:10px`, which on the docked layout
   is the library: the card covered the plant list and the library's own
   controls, every time, whichever plant you tapped.
   Where there is room for it beside the plant, it goes to the far side from
   it: a plant right of centre gets the card on the left, one left of centre on
   the right. Where there is not (a phone, a narrow window) it goes above or
   below instead, whichever leaves more room, and is capped to that room so it
   cannot grow back over the plant. The side is chosen when the card opens and
   again when the canvas area changes (library opened or closed, a resize) —
   deliberately not as the camera moves, where a card flipping sides under a
   pan would be harder to read than one that stays put.
   The side is also written to the card's className, which is part of the key
   the compass labels use to stay clear of chrome — an inline position change
   alone would leave them avoiding where the card used to be. */
const PLANT_CARD_GAP=12, PLANT_CARD_MIN_H=120;
function plantCardSide(safe,w,h,px,pyTop,pyBase,narrow){
  if (!narrow) return px > (safe.left+safe.right)/2 ? 'left' : 'right';
  const above=pyTop-PLANT_CARD_GAP-safe.top, below=safe.bottom-(pyBase+PLANT_CARD_GAP);
  return below>=above ? 'bottom' : 'top';
}
function placePlantCard(){
  const el=document.getElementById('plantCard');
  if (!el || !plantCardOpen() || !el.getBoundingClientRect || typeof usableCanvasRect!=='function') return;
  const safe=usableCanvasRect(), frame=canvasViewportRect();
  el.style.maxHeight='none';                // measure the card's natural size
  const w=el.offsetWidth||300, h=el.offsetHeight||240;
  const sw=safe.right-safe.left, sh=safe.bottom-safe.top;
  const tile=game.focusTile;
  let px=(safe.left+safe.right)/2, pyBase=safe.top, pyTop=safe.top;
  if (tile && game.inGarden){
    const Wd=VW/ZOOM, Hd=VH/ZOOM, [sx,sy]=screenOf(tile[0],tile[1],Wd,Hd);
    px=sx*ZOOM; pyBase=(sy+TILE_H)*ZOOM;
    // how far the plant rises above its tile, capped: a mature oak is taller
    // than the screen, and planning for all of it would leave no room at all
    const p=game.plants[tile[0]+','+tile[1]]||game.bulbs[tile[0]+','+tile[1]];
    const P=p&&PLANTS[p.s] ? plantDef(p.s,p.v) : null;
    const rise=P&&typeof plantVisualH==='function' ? plantVisualH(P)*ZOOM : 60;
    pyTop=pyBase-Math.min(rise,sh*0.45);
  }
  // Beside the plant needs the card plus an equal-sized clear column for the
  // plant to stand in; anything narrower stacks instead.
  const narrow=mobileSheetUi() || sw < w*2+PLANT_CARD_GAP*3;
  const side=tile ? plantCardSide(safe,w,h,px,pyTop,pyBase,narrow) : (narrow?'top':'right');
  let left, top, maxH;
  if (side==='left'||side==='right'){
    left=side==='left' ? safe.left : safe.right-w;
    top=safe.top; maxH=sh;
  } else {
    left=safe.left+Math.max(0,(sw-w)/2);
    const room=side==='top' ? pyTop-PLANT_CARD_GAP-safe.top : safe.bottom-(pyBase+PLANT_CARD_GAP);
    // never squeeze below a readable strip — the name, the Latin and the first
    // lines, the rest scrolling — and past that, overlapping the plant's top is
    // better than a card too short to use. 120, not more: a phone with the sheet
    // at half height leaves under 300px of garden, and a 180px floor measured
    // straight over the plant that had been tapped.
    maxH=Math.max(Math.min(PLANT_CARD_MIN_H,sh),Math.min(sh,room));
    top=side==='top' ? safe.top : safe.bottom-Math.min(h,maxH);
  }
  left=Math.max(safe.left,Math.min(safe.right-Math.min(w,sw),left));
  el.style.left=Math.round(frame.left+left)+'px';
  el.style.top=Math.round(frame.top+top)+'px';
  el.style.right='auto'; el.style.bottom='auto';
  el.style.maxHeight=Math.round(maxH)+'px';
  el.className='plant-card-'+side;
}
function toast(msg,kind){
  const el=document.getElementById('toast');
  const showing=!!(el.classList && el.classList.contains('on'));
  el.textContent=msg; el.style.opacity=1;
  if (el.classList) el.classList.toggle('warn',kind==='warn');
  toastClearOfHint(el);   // measured at rest, before the entrance moves it
  toastMotion(el,showing);
  clearTimeout(el._t);
  el._t=setTimeout(()=>{ el.style.opacity=0; if (el.classList) el.classList.remove('on'); },2600);
}
/* The toast rises a few pixels into place as it fades in, and a message that
   replaces one still on screen comes in again rather than swapping its words
   in place; a warning adds one small sideways nudge (styles.css). Each is a
   one-shot class, and each comes in two names used alternately, so a toast
   arriving mid-animation restarts it without a forced reflow. The opacity is
   still the inline style and its transition, as before. */
function toastMotion(el,showing){
  if (!el.classList) return;
  el.classList.add('on');
  /* under reduced motion no one-shot at all: even a .01ms animation shows its
     first keyframe for a frame */
  if (reducedMotion()) return;
  const was=el._motion||'';
  if (was) el.classList.remove(was);
  // the suffix flips on every toast, so the animation name always changes
  el._flip=el._flip!==true;
  const cls=(showing ? 'toast-swap' : 'toast-in')+(el._flip ? '' : '2');
  el._motion=cls; el.classList.add(cls);
  afterMotion(el,700,()=>{ if (el._motion===cls){ el.classList.remove(cls); el._motion=''; } });
}
/* A tool hint standing in the toast's band is stepped under, not printed
   across: both are translucent, and on a phone with a new garden's Start here
   bar folded above them they share one strip, so "Pick a plant" came out on
   top of "Drag to pan". Asked once per toast, never per frame. */
function toastClearOfHint(el){
  const hint=document.getElementById('activeToolStatus');
  if (!el.style || !el.style.setProperty || !hint || !hint.classList) return;
  el.style.removeProperty('--toast-under');
  if (!hint.classList.contains('show')) return;
  const h=hint.getBoundingClientRect(), t=el.getBoundingClientRect();
  if (h.width>0 && h.height>0 && h.bottom>t.top && h.top<t.bottom && h.right>t.left && h.left<t.right)
    el.style.setProperty('--toast-under',Math.round(h.bottom+8)+'px');
}



/* tap / click: the tapped tile is acted on directly */
let sweep=null; // shovel drag-lift in progress: {plants, terr}
// where that drag began, and whether it has left the tile — see eraseShrubBySpread
let sweepTap=null;
/* the eraser: clears a disc brush (game.brushSize, shared with the paint
   brushes) centered on the tile, removing the layers selected by
   game.eraseMode. 'all' wipes plant + bulb + terrain on every tile in one
   pass; the others touch only their layer. Counts tally into `counts`.
   A shrub is taken by its OWN tile here, as a tree is by its trunk. Reaching it
   through its mature spread was right while nothing else could stand in that
   spread; since 0.9.61 perennials and bulbs do, so an erase stroke clearing a
   drift beside a viburnum — a matrix drift especially, every other tile bare —
   would take the viburnum out with it. The visible-edge reach survives for a
   TAP that erased nothing else (eraseShrubBySpread). */
function eraseBrush(cx,cy,counts){
  const m=game.eraseMode;
  // a layer is erasable only if it's visible, in edit focus, and in eraseMode
  const can=(name,mode)=>layerShown(name) && layerEditable(name) && (m==='all'||m===mode);
  const peren=can('perennials','plant'), woody=can('woody','plant');
  const bulbOK=can('bulbs','bulb'), terrOK=can('landscape','terrain');
  fxLiftGesture(counts);   // a new tally is a new gesture, with its own allowance of ghosts
  for (const [dx,dy] of brushOffsets(game.brushSize)){
    const x=cx+dx, y=cy+dy;
    if (!onPlot(x,y)) continue;
    const k=`${x},${y}`, p=game.plants[k];
    // what goes shrinks away where it stood (fxLiftPlant), anything else a red diamond
    const n0=eraseCountTotal(counts); let lifted=false;
    if (p && !p.removed && (plantLayerOf(p)==='woody'?woody:peren)){
      lifted=true; fxLiftPlant('plants',k,x,y,counts); clearTile('plants',k); counts.plants++; }
    const b=game.bulbs[k];
    if (bulbOK && b && !b.removed){
      lifted=true; fxLiftPlant('bulbs',k,x,y,counts); clearTile('bulbs',k); counts.bulbs++; }
    /* A crossing first, the water under it on a second pass: erasing a bridge
       should not drain the pond it crosses. */
    if (terrOK && crossingAt(x,y)){
      const rec=Object.assign({},game.terrain[k],{t:Date.now()}); delete rec.x;
      setTile('terrain',k,rec); counts.crossings=(counts.crossings||0)+1; }
    else if (terrOK && tileTerrain(x,y)){
      clearTile('terrain',k); counts.terr++; }
    /* The RECORD, not the height: a grade-level wall {h:0,w} reads elevation 0
       and could not be erased. And lifting a hollow tidies the rim walls that
       faced it (tidyGradeWallsAround), or they ride every save as tombstones. */
    const er=game.elevation && game.elevation[k];
    if (terrOK && er && !er.removed){
      clearTile('elevation',k); counts.elev=(counts.elev||0)+1;
      tidyGradeWallsAround(x,y); }
    if (terrOK && fenceAt(x,y)){
      /* A fence is a support (supportAt), so it takes its climber with it, as
         a support or a pergola does below: a vine left standing would be on
         ground placePlantAt refuses. */
      const pv=game.plants[k];
      if (pv && !pv.removed && (PLANTS[pv.s]||{}).type==='vine'){ lifted=true; fxLiftPlant('plants',k,x,y,counts); clearTile('plants',k); counts.plants++; }
      clearTile('fences',k); counts.fence=(counts.fence||0)+1; }
    if (terrOK && lightAt(x,y)){
      clearTile('lights',k); counts.light=(counts.light||0)+1; }
    if (terrOK){
      const fp=firepitAt(x,y);
      if (fp){ clearTile('firepits',fp.key); counts.firepit=(counts.firepit||0)+1; }
      const wfe=waterFeatureAt(x,y);
      if (wfe){ clearTile('waterFeatures',wfe.key); counts.waterFeature=(counts.waterFeature||0)+1; }
      /* Lifting a support takes its climber with it, exactly as lifting a pot
         takes its planting (§12b): a vine left standing would be on ground
         placePlantAt refuses, which is a state an ordinary erase should not be
         able to reach. */
      const spe=structureSupportAt(x,y);
      if (spe){
        for (const [sx2,sy2] of supportFootprint(spe.x,spe.y,spe)){
          const pk=`${sx2},${sy2}`, pv=game.plants[pk];
          if (pv && !pv.removed && (PLANTS[pv.s]||{}).type==='vine'){ fxLiftPlant('plants',pk,sx2,sy2,counts); clearTile('plants',pk); counts.plants++; }
        }
        clearTile('supports',spe.key); counts.support=(counts.support||0)+1;
      }
      /* A pergola lifts the same way a support does, and for the same reason:
         it IS a support (supportAt), so a vine left behind would be standing on
         ground placePlantAt refuses. */
      if (pergolaAt(x,y)){
        const pv=game.plants[k];
        if (pv && !pv.removed && (PLANTS[pv.s]||{}).type==='vine'){ lifted=true; fxLiftPlant('plants',k,x,y,counts); clearTile('plants',k); counts.plants++; }
        clearTile('pergolas',k); counts.pergola=(counts.pergola||0)+1;
      }
      const bo=boulderAt(x,y);
      if (bo){ clearTile('boulders',bo.key); counts.boulder=(counts.boulder||0)+1; }
      if (petAt(x,y)){ clearTile('pets',k); counts.pet=(counts.pet||0)+1; }
      const po=potAt(x,y);
      // a lifted pot takes its planting with it — see clearPotAndPlanting
      if (po){ counts.plants+=clearPotAndPlanting(po); counts.pot=(counts.pot||0)+1; }
      const se=seatAt(x,y);
      if (se){ clearTile('seats',se.key); counts.seat=(counts.seat||0)+1; }
      const orn=ornamentAt(x,y);
      if (orn){ clearTile('ornaments',orn.key); counts.ornament=(counts.ornament||0)+1; }
    }
    if (terrOK){ const hh=houseAt(x,y);     // landscape erase also lifts a whole house
      if (hh){ const i=game.houses.indexOf(hh);
        if (removeHouseAtIndex(i)) counts.house=(counts.house||0)+1; } }
    if (terrOK){ const bb=buildingAt(x,y);
      if (bb){ const i=game.buildings.indexOf(bb);
        if (removeBuildingAtIndex(i)) counts.building=(counts.building||0)+1; } }
    if (!lifted && eraseCountTotal(counts)>n0) fxLiftMark(x,y);
  }
}
/* An erase drag covers every tile it crosses, as a paint drag does
   (paintToolDragLine). It used to erase only where a pointermove landed, and a
   quick stroke moves several tiles between two of them, so a drag across a bed
   left a dotted line of plants standing. And it erases a tile ONCE per visit:
   it ran again on every pointermove inside the same tile, so resting on a
   bridge took the bridge and then, a move later, the pond under it, which
   eraseBrush's two-pass rule exists to prevent. The last tile is kept on the
   tally (an array, which eraseCountTotal does not count). A centre farther off
   the grid than the brush reaches is ignored, so a stroke that leaves the plot
   and comes back joins its two ends without walking a line through nothing. */
function sweepLift(x,y){
  if (!sweep) return;
  const reach=Math.ceil(normalizeBrushSize(game.brushSize)/2);
  if (x< -reach || y< -reach || x>=GW+reach || y>=GH+reach) return;
  const last=sweep.at;
  if (last && last[0]===x && last[1]===y) return;
  sweep.at=[x,y];
  const pts=last ? strokeLineTiles(last[0],last[1],x,y).slice(1) : [[x,y]];
  for (const [xx,yy] of pts) eraseBrush(xx,yy,sweep);
}
// everything an erase counted, whatever the layer
function eraseCountTotal(counts){
  let n=0; for (const k in counts) if (typeof counts[k]==='number') n+=counts[k];
  return n;
}
/* A tap of Erase on a shrub's visible edge — its spread rather than its own
   tile — still lifts the shrub, but only a TAP, and only when nothing else was
   erased by it: the caller decides both. Anything on the tapped tile, or a drag
   through the spread, never reaches the shrub (see eraseBrush). */
function eraseShrubBySpread(x,y,counts){
  const m=game.eraseMode;
  if (!(layerShown('woody') && layerEditable('woody') && (m==='all'||m==='plant'))) return false;
  const sh=onPlot(x,y) && shrubAt(x,y);
  if (!sh) return false;
  fxLiftPlant('plants',sh.key,sh.x,sh.y,counts);
  clearTile('plants',sh.key); counts.plants++;
  return true;
}

/* ---------- selection tool: marquee a region, then move/copy/rotate/erase ----------
   game.sel is the committed rect; selDrag is an in-progress marquee; selMove
   is an in-progress move/copy drag. All edits go through withUndo so each is
   a single undo step. selResize is an in-progress drag of one of the committed
   marquee's handles (selection resize-in-place, below). */
let selDrag=null, selMove=null, selResize=null;
const AREA_CLIP_KEY='hortus:areaClipboard';
let areaClipboard=null;
function normRect(a,b){ return {x0:Math.min(a.x,b.x),y0:Math.min(a.y,b.y),
  x1:Math.max(a.x,b.x),y1:Math.max(a.y,b.y)}; }
function inRect(r,x,y){ return r && x>=r.x0 && x<=r.x1 && y>=r.y0 && y<=r.y1; }
function selValidDest(x,y){ return onPlot(x,y) && !siteStructureAt(x,y) && !isDoor(x,y); }
/* Everything a selection carries, as [cell field, game layer, dest record gets
   its {x,y}]. ONE table, read by the payload, the validation sets, the write,
   the erase and the paste clear, because the hand-kept copies of this list are
   how pergolas and climbing frames came to stay behind when a patio moved
   (F04): every one of those five lists had to remember them separately. */
const SEL_LAYERS=[
  ['plant','plants',1],['bulb','bulbs',1],['terr','terrain',0],['elev','elevation',0],
  ['fence','fences',0],['light','lights',0],['firepit','firepits',1],['waterFeature','waterFeatures',1],
  ['boulder','boulders',1],['pet','pets',0],['pot','pots',1],['seat','seats',1],
  ['ornament','ornaments',1],['support','supports',1],['pergola','pergolas',0],
];
/* The movable things that claim MORE than their origin tile, each with its own
   size rule (which already swaps for a turned piece) and its live lookup. A
   selection validates every tile each one claims (F06) — it used to check the
   footprint of three of the six, so a 3-tile bench could be moved off the
   plot by its far end. */
const SEL_FOOTPRINTS={
  firepit:{layer:'firepits', size:firepitTileSize, at:(x,y)=>firepitAt(x,y)},
  boulder:{layer:'boulders', size:boulderTileSize, at:(x,y)=>boulderAt(x,y)},
  waterFeature:{layer:'waterFeatures', size:waterFeatureTileSize, at:(x,y)=>waterFeatureAt(x,y)},
  pot:{layer:'pots', size:potTileSize, at:(x,y)=>potAt(x,y)},
  seat:{layer:'seats', size:seatTileSize, at:(x,y)=>seatAt(x,y)},
  ornament:{layer:'ornaments', size:ornamentTileSize, at:(x,y)=>ornamentAt(x,y)},
  support:{layer:'supports', size:supportTileSize, at:(x,y)=>structureSupportAt(x,y)},
};
const SEL_FOOTPRINT_KEYS=Object.keys(SEL_FOOTPRINTS);
// Selection moves validate against the post-move world: selected source tiles
// are empty for moves, while selected destination shrubs/terrain already count.
function liveSelectionValue(v){ return v && !v.removed ? v : null; }
function selectionEmptySets(){
  const out={};
  for (const [,layer] of SEL_LAYERS) out[layer]=new Set();
  return out;
}
function selectionSourceSets(items,copy){
  const out=selectionEmptySets();
  if (copy) return out;
  items.forEach(c=>{
    const k=`${c.x},${c.y}`;
    for (const [f,layer] of SEL_LAYERS) if (c[f]) out[layer].add(k);
  });
  return out;
}
function selectionDestMaps(items,dst){
  const out={};
  for (const [,layer] of SEL_LAYERS) out[layer]=new Map();
  items.forEach(c=>{
    const [x,y]=dst(c), k=`${x},${y}`;
    for (const [f,layer,xy] of SEL_LAYERS) if (c[f]) out[layer].set(k,xy?Object.assign({x,y},c[f]):c[f]);
  });
  return out;
}
/* No shrub question here any more. A move used to ask, for every item, "does
   any shrub in this move claim that tile" — a spread test that was O(items^2)
   until the destination shrubs were listed once. Since 0.9.61 a shrub claims
   only its own tile, which the plant-occupancy test already answers, so the
   whole question went with the rule. */
function selectionValidationContext(items,dst,copy){
  const dest=selectionDestMaps(items,dst);
  return {ignore:selectionSourceSets(items,copy), dest};
}
function selectionIgnored(ctx,layer,k){ return !!(ctx && ctx.ignore[layer] && ctx.ignore[layer].has(k)); }
function selectionDest(ctx,layer,k){ return ctx && ctx.dest[layer] && ctx.dest[layer].get(k); }
function selectionTerrainKindAt(x,y,ctx){
  const k=`${x},${y}`, d=selectionDest(ctx,'terrain',k);
  if (liveSelectionValue(d)) return d.k;
  if (selectionIgnored(ctx,'terrain',k)) return null;
  return tileTerrain(x,y);
}
function selectionPlantAt(x,y,ctx,ownDestKey){
  const k=`${x},${y}`, d=selectionDest(ctx,'plants',k);
  if (liveSelectionValue(d) && k!==ownDestKey) return d;
  if (selectionIgnored(ctx,'plants',k)) return null;
  const cur=liveSelectionValue(game.plants[k]);
  if (cur) return cur;
  return null;
}
function selectionBulbAt(x,y,ctx,ownDestKey){
  const k=`${x},${y}`, d=selectionDest(ctx,'bulbs',k);
  if (liveSelectionValue(d) && k!==ownDestKey) return d;
  if (selectionIgnored(ctx,'bulbs',k)) return null;
  return liveSelectionValue(game.bulbs[k]);
}
function selectionFenceAt(x,y,ctx){
  const k=`${x},${y}`, d=selectionDest(ctx,'fences',k);
  if (liveSelectionValue(d)) return d;
  if (selectionIgnored(ctx,'fences',k)) return null;
  return fenceAt(x,y);
}
function selectionLightAt(x,y,ctx){
  const k=`${x},${y}`, d=selectionDest(ctx,'lights',k);
  if (liveSelectionValue(d)) return d;
  if (selectionIgnored(ctx,'lights',k)) return null;
  return lightAt(x,y);
}
function selectionPergolaAt(x,y,ctx){
  const k=`${x},${y}`, d=selectionDest(ctx,'pergolas',k);
  if (liveSelectionValue(d)) return {moving:true, p:d};
  if (selectionIgnored(ctx,'pergolas',k)) return null;
  const p=pergolaAt(x,y);
  return p ? {moving:false, p} : null;
}
/* The multi-tile object of one kind standing on a tile in the post-move world,
   as {key,x,y,...record}. */
function selectionObjectAt(x,y,ctx,f){
  const F=SEL_FOOTPRINTS[f];
  if (ctx) for (const [key,o] of ctx.dest[F.layer]){
    if (!liveSelectionValue(o)) continue;
    const sz=F.size(o);
    if (x>=o.x && x<o.x+sz.w && y>=o.y && y<o.y+sz.h) return Object.assign({key},o);
  }
  const live=F.at(x,y);
  if (!live || selectionIgnored(ctx,F.layer,live.key)) return null;
  return live;
}
function selectionWaterFeatureAt(x,y,ctx){ return selectionObjectAt(x,y,ctx,'waterFeature'); }
function selectionFirepitAt(x,y,ctx){ return selectionObjectAt(x,y,ctx,'firepit'); }
function selectionBoulderAt(x,y,ctx){ return selectionObjectAt(x,y,ctx,'boulder'); }
/* What a moving piece can collide with is what is STAYING. A move, a copy and a
   turn are all rigid, so the pieces of one selection keep their places relative
   to each other and can only meet at the destination if they already overlap
   where they stand. Older gardens can hold that: the placers used to disagree
   (F08), and water could be painted under a pot or a seat (F09). Counting those
   as collisions left such a group immovable wherever it was dragged, so these
   never look at the selection's own destinations. A copy's source stays, so a
   copy onto itself still collides. A pet claims nothing. */
function selectionStayingSolidAt(x,y,ctx){
  for (const f of SEL_FOOTPRINT_KEYS){
    const F=SEL_FOOTPRINTS[f], live=F.at(x,y);
    if (live && !selectionIgnored(ctx,F.layer,live.key)) return f;
  }
  return null;
}
function selectionStayingFenceAt(x,y,ctx){ return !selectionIgnored(ctx,'fences',`${x},${y}`) && !!fenceAt(x,y); }
function selectionStayingLightAt(x,y,ctx){ return !selectionIgnored(ctx,'lights',`${x},${y}`) && !!lightAt(x,y); }
function selectionStayingWaterAt(x,y,ctx){
  return selectionTerrainKindAt(x,y,ctx)==='water' && !liveSelectionValue(selectionDest(ctx,'terrain',`${x},${y}`));
}
/* What a plant on this tile would climb, in the post-move world: a placed
   frame, a fence that is not a gate, or a pergola roof. The supportAt rule,
   asked of the arrangement after the move. */
function selectionSupportAt(x,y,ctx){
  const so=selectionObjectAt(x,y,ctx,'support');
  if (so){ const sz=supportTileSize(so), way=supportTileOpen(so,(x-so.x)+(y-so.y),Math.max(sz.w,sz.h));
    return {kind:'frame', open:way, way}; }
  const f=selectionFenceAt(x,y,ctx);
  if (f && !f.gate) return {kind:'fence', open:false};
  const pg=selectionPergolaAt(x,y,ctx);
  if (pg){
    // a roof that moves with the selection keeps its frame, translated; one
    // that stays put has its posts where they are, climbers aside
    if (pg.moving) return {kind:'pergola', open:true};
    const reg=pergolaRegionAt(x,y), fr=reg?pergolaFrameIn(reg.has,reg.info,x,y,null):null;
    return {kind:'pergola', open:!(fr&&fr.posts.length)};
  }
  return null;
}
/* F07: a moved plant obeys placePlantAt's rules on the arrangement AFTER the
   move — the terrain, pots and supports moving with it count, so a potted
   plant carried with its pot onto paving is fine and a vine must land on
   something to climb. What it deliberately does not re-ask is the soft advice
   (shrub crowding, matrix spacing) and the canopy-shade refusal: those judge a
   new planting, and an established one dragged a tile along is not that. */
function selectionPlantDestValid(rec,x,y,ctx,isBulb){
  const k=`${x},${y}`, P=rec&&PLANTS[rec.s]?plantDef(rec.s,rec.v):null;
  if (!P) return true;
  const isVine=P.type==='vine', tree=isTreeDef(P);
  const pot=selectionObjectAt(x,y,ctx,'pot'), sup=selectionSupportAt(x,y,ctx);
  if (isVine && (!sup || sup.way)) return false;
  if (sup && !isVine && !sup.open) return false;
  if (sup && sup.kind==='pergola' && tree) return false;
  if (sup && sup.way && isWoodyDef(P)) return false;
  if (selectionLightAt(x,y,ctx)) return false;
  for (const f of ['firepit','waterFeature','boulder','seat','ornament'])
    if (selectionObjectAt(x,y,ctx,f)) return false;
  if (pot && tree) return false;
  const terr=selectionTerrainKindAt(x,y,ctx);
  if (!isBulb && plantedOnWater(P,terr)){
    if (terr!=='water') return false;
  } else if ((pot ? selectionStayingWaterAt(x,y,ctx) : terr==='water') || (!pot && terr==='path')) return false;
  if (isBulb){
    if (selectionBulbAt(x,y,ctx,k)) return false;
    const above=selectionPlantAt(x,y,ctx,null);
    return !(above && PLANTS[above.s] && isWoodyDef(plantDef(above.s,above.v)));
  }
  if (selectionPlantAt(x,y,ctx,k)) return false;
  // a tree or shrub stands on its own tile, and a bulb tucked in there is lost —
  // which a move must not do silently, so it refuses instead
  if (isWoodyDef(P) && selectionBulbAt(x,y,ctx,null) && !selectionDest(ctx,'bulbs',k)) return false;
  return true;
}
// a tree's trunk or a shrub's stem: the one tile a woody plant claims
function selectionWoodyStemDestValid(c,x,y,ctx){
  return selValidDest(x,y) && selectionPlantDestValid(c.plant,x,y,ctx,false);
}
function selectionUnderplantDestValid(c,x,y,ctx){
  return c.plant ? selectionPlantDestValid(c.plant,x,y,ctx,false) : selectionPlantDestValid(c.bulb,x,y,ctx,true);
}
// every tile a cell's objects claim at destination (x,y): its own tile, plus
// each multi-tile object's whole footprint
function selItemTiles(c,x,y){
  const tiles=[[x,y]];
  for (const f of SEL_FOOTPRINT_KEYS){
    if (!c[f]) continue;
    const sz=SEL_FOOTPRINTS[f].size(c[f]);
    for (let yy=y;yy<y+sz.h;yy++) for (let xx=x;xx<x+sz.w;xx++) tiles.push([xx,yy]);
  }
  return tiles;
}
function selItemValidDest(c,x,y){
  return selItemTiles(c,x,y).every(([xx,yy])=>selValidDest(xx,yy));
}
/* A solid piece landing on its footprint: nothing else solid that is staying
   may share a tile, and it refuses what its own placement refuses — a fence or
   light, water (a water feature is wholly in or wholly out), a planting, and for
   a fire pit or a climbing frame, a pergola roof. A pot takes no new in-ground
   plant under it, but its own planting travels with it and is judged from the
   plant side; a frame carries its climbers. */
function selectionFootprintDestValid(f,o,x,y,ctx){
  const sz=SEL_FOOTPRINTS[f].size(o);
  let wet=0, stayingWet=0, n=0;
  for (let yy=y;yy<y+sz.h;yy++) for (let xx=x;xx<x+sz.w;xx++){
    n++;
    if (!selValidDest(xx,yy)) return false;
    if (selectionStayingSolidAt(xx,yy,ctx)) return false;
    if (selectionStayingFenceAt(xx,yy,ctx) || selectionStayingLightAt(xx,yy,ctx)) return false;
    if (selectionTerrainKindAt(xx,yy,ctx)==='water') wet++;
    if (selectionStayingWaterAt(xx,yy,ctx)) stayingWet++;
    if ((f==='firepit'||f==='support'||(f==='ornament'&&ornamentTooTallForRoof(o))) && selectionPergolaAt(xx,yy,ctx)) return false;
    const k=`${xx},${yy}`, p=selectionPlantAt(xx,yy,ctx,null), b=selectionBulbAt(xx,yy,ctx,null);
    if (f==='pot'){
      // a plant already in the ground there would be standing in the pot by accident
      if ((p && !selectionDest(ctx,'plants',k)) || (b && !selectionDest(ctx,'bulbs',k))) return false;
    } else if (f==='support'){
      if (b || (p && !(PLANTS[p.s] && PLANTS[p.s].type==='vine'))) return false;
    } else if (p || b) return false;
  }
  if (f==='waterFeature') return !wet || wet===n;
  return !stayingWet;
}
function selItemDestValid(c,x,y,ctx){
  if (!selItemValidDest(c,x,y)) return false;
  const k=`${x},${y}`;
  for (const f of SEL_FOOTPRINT_KEYS)
    if (c[f] && !selectionFootprintDestValid(f,c[f],x,y,ctx)) return false;
  if (c.fence || c.light){
    if (selectionStayingSolidAt(x,y,ctx)) return false;
    if (c.fence && selectionStayingLightAt(x,y,ctx)) return false;
    if (c.light && selectionStayingFenceAt(x,y,ctx)) return false;
    if (c.fence && selectionPergolaAt(x,y,ctx)) return false;
  }
  if (c.pergola){
    if (selectionStayingWaterAt(x,y,ctx) || selectionFenceAt(x,y,ctx)) return false;
    if (selectionObjectAt(x,y,ctx,'firepit') || selectionObjectAt(x,y,ctx,'support')) return false;
    const orn=selectionObjectAt(x,y,ctx,'ornament');
    if (orn && ornamentTooTallForRoof(orn)) return false;
    const p=selectionPlantAt(x,y,ctx,null);
    if (p && PLANTS[p.s] && isTreeDef(plantDef(p.s,p.v))) return false;
  }
  if (c.plant && !selectionPlantDestValid(c.plant,x,y,ctx,false)) return false;
  if (c.bulb && !selectionPlantDestValid(c.bulb,x,y,ctx,true)) return false;
  return true;
}
// the first item that cannot land, or null
function selectionBlockedItem(items,dst,copy){
  const ctx=selectionValidationContext(items,dst,copy);
  return items.find(c=>{ const [x,y]=dst(c); return !selItemDestValid(c,x,y,ctx); })||null;
}
function selectionDestinationsValid(items,dst,copy){ return !selectionBlockedItem(items,dst,copy); }
function selectionBlockedText(c,what){
  const P=c && c.plant && PLANTS[c.plant.s] ? plantDef(c.plant.s,c.plant.v) : null;
  if (P && P.type==='vine') return 'A climber has to land on something to climb. Move its support with it.';
  return what;
}
function cloneCell(c){ return JSON.parse(JSON.stringify(c)); }
/* Pergola roofs the rect cuts: a pergola is one roof (pergolaRegions), so a
   selection takes it only when its whole footprint is inside and otherwise
   leaves it standing — splitting a roof would leave two frames and a row of
   orphaned posts. Returns the tile keys of the whole roofs and the count of
   cut ones, which the move reports. */
function selectionRoofs(r){
  const whole=new Set(); let cut=0;
  if (!game.pergolas) return {whole,cut};
  const seen=new Set();
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++){
    const reg=pergolaRegionAt(x,y);
    if (!reg || seen.has(reg)) continue;
    seen.add(reg);
    if (reg.tiles.every(([tx,ty])=>inRect(r,tx,ty))) reg.tiles.forEach(([tx,ty])=>whole.add(`${tx},${ty}`));
    else cut++;
  }
  return {whole,cut};
}
function selectionCutRoofText(r){
  const n=r?selectionRoofs(r).cut:0;
  return n ? ` ${n===1?'A pergola':`${n} pergolas`} stayed put: select the whole roof to move it.` : '';
}
// snapshot every occupied tile in the rect across plants, bulbs, terrain, elevation, fences, lights, and hardscape
function selectionPayload(r){
  const items=[], roofs=selectionRoofs(r);
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++){
    const k=`${x},${y}`, cell={x,y};
    for (const [f,layer] of SEL_LAYERS){
      if (f==='pergola' && !roofs.whole.has(k)) continue;
      const v=(game[layer]||{})[k];
      if (v && !v.removed) cell[f]=cloneCell(v);
    }
    if (cell.boulder){
      // the shape travels with the stone: an old record is given the seed of the
      // tile it is drawn from now, before anything moves it (boulderSeedAt)
      cell.boulder.seed=boulderSeedAt(game.boulders[k],x,y);
    }
    if (Object.keys(cell).length>2) items.push(cell);
  }
  /* A climbing frame carries its climbers, including any on the part of its
     footprint the rect does not reach: a frame moved out from under a vine
     would leave it standing on nothing. */
  const held=new Set(items.map(c=>`${c.x},${c.y}`));
  for (const c of items.slice()){
    if (!c.support) continue;
    const sz=supportTileSize(c.support);
    for (let yy=c.y;yy<c.y+sz.h;yy++) for (let xx=c.x;xx<c.x+sz.w;xx++){
      const k=`${xx},${yy}`, p=game.plants[k];
      if (held.has(k) || !p || p.removed || !PLANTS[p.s] || PLANTS[p.s].type!=='vine') continue;
      items.push({x:xx,y:yy,plant:cloneCell(p)}); held.add(k);
    }
  }
  return items;
}
function selectionEstimate(r=game.sel,depthIn=3,items=game.selItems){
  if (!r) return null;
  const w=r.x1-r.x0+1, h=r.y1-r.y0+1, owned=items||selectionPayload(r);
  const bedKeys=new Set(); let plants=0, bulbs=0;
  for (const c of owned){
    if (c.terr && c.terr.k==='bed') bedKeys.add(`${c.x},${c.y}`);
    if (c.plant) plants++;
    if (c.bulb) bulbs++;
  }
  // measured inside any walls, as the planting list measures it (surfaceSqInAt)
  let bedSqIn=0;
  for (const k of bedKeys){ const ci=k.indexOf(','); bedSqIn+=surfaceSqInAt(+k.slice(0,ci),+k.slice(ci+1)); }
  const bedArea=bedSqIn/144, armed=PLANTS[game.lastBrushTool]?plantDef(game.lastBrushTool,game.lastBrushVar):null;
  // a raised bed's soil goes under the mulch the dialog is quoting, so it takes that depth
  const soil=raisedBedSoil(bedKeys,depthIn);
  return {
    w,h,widthFt:w*TILE_IN/12,heightFt:h*TILE_IN/12,areaSqFt:tileAreaSqFt(w*h),
    bedTiles:bedKeys.size,bedAreaSqFt:bedArea,edgeFt:materialPerimeterFt(bedKeys),
    mulchCuYd:mulchYards(bedArea,depthIn),soilCuYd:soil.cuYd,raisedTiles:soil.tiles,plants,bulbs,
    armedName:armed&&armed.name,approxPlants:armed&&bedKeys.size?plantsForTiles(bedKeys.size,armed.space,plantingDensity(armed)):null,
  };
}
function replacementGroup(D){
  if (!D) return null;
  if (D.type==='bulb'||D.type==='water'||D.type==='shrub'||D.type==='tree') return D.type;
  return ['grass','sedge','forb'].includes(D.type)?'perennial':null;
}
function exactPlantMatch(p,s,v){ return !!(p&&!p.removed&&p.s===s&&(p.v||null)===(v||null)); }
function replacementScopeTargets(ctx){
  if (!ctx) return [];
  const D=plantDef(ctx.source.s,ctx.source.v), layer=D.type==='bulb'?'bulbs':'plants';
  const out=[], seen=new Set(), add=k=>{
    if (seen.has(k)) return; const p=game[layer][k];
    if (exactPlantMatch(p,ctx.source.s,ctx.source.v)){ seen.add(k); out.push({layer,key:k,p}); }
  };
  if (ctx.scope==='one') add(ctx.key);
  else if (ctx.scope==='selection'){
    for (const c of (game.selItems||[])) add(`${c.x},${c.y}`);
  } else for (const k in game[layer]) add(k);
  return out;
}
function replacementPreflight(ctx,target){
  const from=plantDef(ctx.source.s,ctx.source.v), to=plantDef(target.s,target.v);
  const targets=replacementScopeTargets(ctx);
  if (!from||!to||replacementGroup(from)!==replacementGroup(to)) return {valid:[],blocked:targets,reason:'Choose a compatible plant type.'};
  if (!plantRefFitsCriteria({s:target.s,v:target.v||null},activeFilters()))
    return {valid:[],blocked:targets,reason:'That plant does not fit this garden\'s active criteria.'};
  const candidates=[], ignoredShrubs=isShrubDef(to)?new Set(targets.map(item=>item.key)):null;
  // a replacement is judged on the tile it stands on, as a planting is: since
  // 0.9.61 a shrub's spread refuses nothing, so there is no batch overlap left
  for (const item of targets){
    const [x,y]=item.key.split(',').map(Number), np=Object.assign({},item.p,{s:target.s,t:Date.now()});
    if (target.v) np.v=target.v; else delete np.v;
    let ok=!siteStructureAt(x,y)&&!isDoor(x,y);
    if (ok && to.type==='water') ok=isMarginalDef(to) ? tileTerrain(x,y)!=='path' : tileTerrain(x,y)==='water';
    if (ok && to.type==='bulb'){
      const above=game.plants[item.key];
      ok=!(above&&!above.removed&&plantLayerOf(above)==='woody');
    }
    if (ok && isShrubDef(to)) ok=canPlaceShrubAt(x,y,np,{ignoreKeys:ignoredShrubs}).ok;
    if (ok && !isShrubDef(to) && to.type!=='bulb' && to.type!=='water'){
      const terr=tileTerrain(x,y); ok=terr!=='path'&&(terr!=='water'||!!to.wades);
    }
    candidates.push(Object.assign({},item,{next:np,x,y,ok}));
  }
  const valid=candidates.filter(c=>c.ok), blocked=candidates.filter(c=>!c.ok);
  return {valid,blocked,reason:blocked.length?'Some positions are blocked or too small for the replacement.':''};
}
function updateReplacementSelection(valid,clearedBulbs){
  if (!game.selItems) return;
  const changed=new Map(valid.map(item=>[item.key,item]));
  game.selItems.forEach(cell=>{
    const key=`${cell.x},${cell.y}`, item=changed.get(key);
    if (item) cell[item.layer==='bulbs'?'bulb':'plant']=JSON.parse(JSON.stringify(item.next));
    if (clearedBulbs&&clearedBulbs.has(key)) delete cell.bulb;
  });
}
function replacePlantInstances(ctx,target){
  const check=replacementPreflight(ctx,target);
  if (!check.valid.length) return Object.assign(check,{changed:0});
  const clearedBulbs=new Set();
  withUndo(()=>{ check.valid.forEach(item=>{
    if (item.layer==='plants'&&isWoodyDef(plantDef(item.next.s,item.next.v)))
      clearBulbUnderStem(item.x,item.y,clearedBulbs);
    setTile(item.layer,item.key,item.next);
  }); });
  updateReplacementSelection(check.valid,clearedBulbs);
  hapticFeedback('success');
  return Object.assign(check,{changed:check.valid.length});
}
function selectedFillBrush(){
  const k=game.lastBrushTool;
  if (PLANTS[k]){
    const v=game.lastBrushVar||null, def=plantDef(k,v);
    return {tool:k, toolVar:v, label:def.name, plantDef:def};
  }
  if (k==='path') return {tool:k, toolVar:null, label:`${pathColor(game.pathColor).label} path`};
  if (k==='bed') return {tool:k, toolVar:null, label:`${bedStyle(game.bedStyle).label} bed`};
  if (k==='water') return {tool:k, toolVar:null, label:`${waterStyle(game.waterStyle).label} water`};
  return null;
}
function selectionAreaPayload(r){
  return {v:1,w:r.x1-r.x0+1,h:r.y1-r.y0+1,items:selectionPayload(r).map(c=>{
    const out=cloneCell(c); out.x-=r.x0; out.y-=r.y0; return out;
  })};
}
function storedArea(){
  if (areaClipboard) return areaClipboard;
  if (!hasStorage) return null;
  try{
    const raw=localStorage.getItem(AREA_CLIP_KEY);
    areaClipboard=raw?JSON.parse(raw):null;
  }catch(_){ areaClipboard=null; }
  return areaClipboard;
}
/* The selection's COPY (More → Copy area, Ctrl/Cmd+C). It was called Save area,
   beside a drag mode called Copy that was really a duplicate. Returns whether
   anything was copied, which is what a cut (Ctrl/Cmd+X) waits on. */
function saveSelectedArea(){
  if (!game.sel){ toast('Select an area first.'); return false; }
  const area=selectionAreaPayload(game.sel);
  if (!area.items.length){ toast('Nothing in the selection to copy.'); return false; }
  area.savedAt=Date.now();
  areaClipboard=area;
  if (hasStorage){
    try{ localStorage.setItem(AREA_CLIP_KEY,JSON.stringify(area)); }
    catch(_){ toast('That selection is too large to copy here.'); return false; }
  }
  buildToolTray();
  toast(`Copied ${area.items.length} occupied tile${area.items.length>1?'s':''}. Select where it goes, then Paste area.`);
  return true;
}
function rectForSavedArea(area,x0,y0){ return {x0,y0,x1:x0+area.w-1,y1:y0+area.h-1}; }
function rectFits(r){
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++)
    if (!selValidDest(x,y)) return false;
  return true;
}
function clearRectLayers(r){
  for (let y=r.y0;y<=r.y1;y++) for (let x=r.x0;x<=r.x1;x++){
    const k=`${x},${y}`;
    if (game.plants[k] && !game.plants[k].removed) clearTile('plants',k);
    if (game.bulbs[k] && !game.bulbs[k].removed) clearTile('bulbs',k);
    if (game.terrain[k] && !game.terrain[k].removed) clearTile('terrain',k);
    if (game.elevation[k] && !game.elevation[k].removed) clearTile('elevation',k);
    if (game.fences[k] && !game.fences[k].removed) clearTile('fences',k);
    if (game.lights[k] && !game.lights[k].removed) clearTile('lights',k);
    const fp=firepitAt(x,y);
    if (fp) clearTile('firepits',fp.key);
    const wfd=waterFeatureAt(x,y);
    if (wfd) clearTile('waterFeatures',wfd.key);
    const bo=boulderAt(x,y);
    if (bo) clearTile('boulders',bo.key);
    if (petAt(x,y)) clearTile('pets',k);
    const po=potAt(x,y);
    if (po) clearTile('pots',po.key);
    const se=seatAt(x,y);
    if (se) clearTile('seats',se.key);
    const orn=ornamentAt(x,y);
    if (orn) clearTile('ornaments',orn.key);
    const su=structureSupportAt(x,y);
    if (su) clearTile('supports',su.key);
    if (pergolaAt(x,y)) clearTile('pergolas',k);
  }
}
function pasteSavedArea(){
  const area=storedArea();
  if (!area || !area.items || !area.items.length){ toast('Nothing copied yet.'); return; }
  if (!game.sel){ toast('Select where to paste the area.'); return; }
  const target=rectForSavedArea(area,game.sel.x0,game.sel.y0);
  if (!rectFits(target)){ toast('That area would run off the plot or into a house.'); return; }
  const items=area.items.map(c=>{ const out=cloneCell(c); out.x=target.x0+c.x; out.y=target.y0+c.y; return out; });
  withUndo(()=>{ clearRectLayers(target); selWrite(items,c=>[c.x,c.y],false); });
  game.sel=target;
  game.selItems=selectionPayload(game.sel);
  buildToolTray();
  toast(`Pasted ${items.length} occupied tile${items.length>1?'s':''}.`);
}
/* Ctrl/Cmd+V: paste at the selection, or — with no selection — at the tile
   under the pointer, arming Select to do it, since that is where a paste by
   keyboard is aimed. */
function pasteAreaFromKeys(){
  if (game.tool!=='select') setTool('select');
  if (!game.sel){
    const t=game.hoverTile;
    if (!t){ toast('Point at where the area should go, then paste.'); return; }
    game.sel={x0:t[0],y0:t[1],x1:t[0],y1:t[1]};
  }
  pasteSavedArea(); renderSelectionActions(); refreshCanvasTools();
}
function fillSelectionWithPlant(){
  if (!game.sel){ toast('Select an area first.'); return; }
  const brush=selectedFillBrush();
  if (!brush){ toast('Pick a plant or landscape material first, then return to Select.'); return; }
  const {tool,toolVar,plantDef:def}=brush;
  const oldTool=game.tool, oldVar=game.toolVar, oldDrift=game.drift;
  let placed=0, what=null;
  withUndo(()=>{
    game.tool=tool; game.toolVar=toolVar; game.drift=false;
    for (let y=game.sel.y0;y<=game.sel.y1;y++) for (let x=game.sel.x0;x<=game.sel.x1;x++){
      const k=`${x},${y}`;
      const oldPlant=def&&game.plants[k]?cloneCell(game.plants[k]):null;
      const oldBulb=def&&game.bulbs[k]?cloneCell(game.bulbs[k]):null;
      let clearedPlant=false, clearedBulb=false;
      if (def && def.type==='bulb'){
        if (oldBulb && !oldBulb.removed){ clearTile('bulbs',k); clearedBulb=true; }
      } else if (def) {
        if (oldPlant && !oldPlant.removed){ clearTile('plants',k); clearedPlant=true; }
      }
      if (applyToolAt(x,y)) placed++;
      else if (def) {
        if (clearedPlant) setTile('plants',k,oldPlant);
        if (clearedBulb) setTile('bulbs',k,oldBulb);
      }
    }
    game.tool=oldTool; game.toolVar=oldVar; game.drift=oldDrift;
  });
  game.tool=oldTool; game.toolVar=oldVar; game.drift=oldDrift;
  if (placed){
    hapticFeedback('place');
    game.selItems=selectionPayload(game.sel);
    toast(`Filled ${placed} tile${placed>1?'s':''} with ${brush.label}.`);
  } else toast(`No open spots for ${brush.label} in that selection.`);
  buildToolTray(); refreshCanvasTools();
}
// write items to their destination tiles (getDst(cell)->[x,y]); clearSource
// first wipes the originals (move) — skipped for copy
function selWrite(items, getDst, clearSource){
  if (clearSource){
    for (const c of items){ const k=`${c.x},${c.y}`;
      for (const [f,layer] of SEL_LAYERS) if (c[f]) clearTile(layer,k);
    }
  }
  const now=Date.now();
  for (const c of items){ const [nx,ny]=getDst(c); const k=`${nx},${ny}`;
    for (const [f,layer] of SEL_LAYERS){
      if (!c[f]) continue;
      if (f==='plant'){
        const plant=Object.assign({},c.plant,{t:now});
        if(!clearSource)delete plant.dailySiteId; // a copy is a new planting, even if its source was site context
        setTile('plants',k,plant);
        c.plant=plant; // later moves/rotations must use the copied identity too
      } else setTile(layer,k,Object.assign({},c[f],{t:now}));
    }
  }
}
// commit a move or copy by tile offset; returns true if applied. Operates on
// the selection's OWNED items (game.selItems), not whatever is in the rect now
function commitSelectionOffset(dx,dy,copy){
  if (!game.sel || (dx===0&&dy===0 && !copy)) return false;
  const items=game.selItems||[];
  if (!items.length) return false;
  const dst=c=>[c.x+dx,c.y+dy];
  const blocked=selectionBlockedItem(items,dst,copy);
  if (blocked){
    toast(selectionBlockedText(blocked,'That spot is blocked for the selected plants or hardscape.')); return false;
  }
  const cut=selectionCutRoofText(game.sel);
  withUndo(()=>selWrite(items, dst, !copy));
  items.forEach(c=>{ c.x+=dx; c.y+=dy; });   // the selection now owns the moved/copied tiles
  game.sel={x0:game.sel.x0+dx,y0:game.sel.y0+dy,x1:game.sel.x1+dx,y1:game.sel.y1+dy};
  toast((copy?`Duplicated ${items.length} tile${items.length>1?'s':''}.`
             :`Moved ${items.length} tile${items.length>1?'s':''}.`)+cut);
  return true;
}
/* A quarter turn of a piece that has a facing (F05). Rotating the selection
   turns the arrangement clockwise in tile space, which is exactly what face+1
   does to a piece's own axes (turnAxes: u goes to +y), so the drawing and the
   footprint follow the turn. A fire pit stores only the turns it can show. */
function turnSelectionRecord(f,rec){
  const out=cloneCell(rec);
  if (!SEL_FOOTPRINTS[f]) return out;
  out.face=normalizeFacing((rec.face|0)+1);
  if (f==='firepit') out.face=normalizeFirepitDraft(out).face;
  return out;
}
/* The rotated selection as fresh items with their destinations. A multi-tile
   piece goes into an item of its own, because its origin after a turn is NOT
   the turned origin tile: it is the turned image of its far corner (the tile
   at the bottom-left of its old footprint), and the plants and paving on the
   origin tile go where that tile goes. */
function rotatedSelectionItems(items,rot){
  const out=[], dstOf=new Map();
  for (const c of items){
    const rest={x:c.x,y:c.y};
    for (const [f] of SEL_LAYERS){
      if (!c[f]) continue;
      if (SEL_FOOTPRINTS[f]){
        const sz=SEL_FOOTPRINTS[f].size(c[f]), item={x:c.x,y:c.y};
        item[f]=turnSelectionRecord(f,c[f]);
        out.push(item); dstOf.set(item,rot(c.x,c.y+sz.h-1));
      } else rest[f]=cloneCell(c[f]);
    }
    // a step goes down the way it went, turned with everything else
    if (rest.elev && rest.elev.s>=1 && rest.elev.s<=4) rest.elev.s=(rest.elev.s%4)+1;
    if (Object.keys(rest).length>2){ out.push(rest); dstOf.set(rest,rot(c.x,c.y)); }
  }
  return {items:out, dst:c=>dstOf.get(c)};
}
// rotate the selection's owned contents 90° clockwise in integer tile space.
// Anchoring at the rect origin avoids half-tile rounding drift for mixed parity
// selections, so four rotations return exactly to the starting footprint.
function rotateSelection(){
  if (!game.sel) return;
  const r=game.sel, items=game.selItems||[];
  if (!items.length){ toast('Nothing in the selection to rotate.'); return; }
  const w=r.x1-r.x0+1, h=r.y1-r.y0+1;
  const nr={x0:r.x0,y0:r.y0,x1:r.x0+h-1,y1:r.y0+w-1};
  const rot=(x,y)=>[nr.x0+(r.y1-y), nr.y0+(x-r.x0)];
  const turned=rotatedSelectionItems(items,rot);
  const blocked=nr.x1>=GW || nr.y1>=GH ? true : selectionBlockedItem(turned.items,turned.dst,false);
  if (blocked){
    toast(selectionBlockedText(blocked,'Rotated selection would be blocked.')); return;
  }
  const cut=selectionCutRoofText(r);
  withUndo(()=>selWrite(turned.items, turned.dst, true));
  turned.items.forEach(c=>{ const [nx,ny]=turned.dst(c); c.x=nx; c.y=ny; });
  game.selItems=turned.items;
  game.sel=nr;
  toast(`Rotated ${items.length} tile${items.length>1?'s':''}.`+cut);
}
function eraseSelection(){
  if (!game.sel) return;
  const items=game.selItems||[];
  if (!items.length){ toast('Nothing in the selection to erase.'); clearSelection(); return; }
  withUndo(()=>{
    for (const c of items){ const k=`${c.x},${c.y}`;
      for (const [f,layer] of SEL_LAYERS) if (c[f]) clearTile(layer,k);
    } });
  toast(`Erased ${items.length} tile${items.length>1?'s':''}.`);
  clearSelection();
}
function resetSelectionState(){ game.sel=null; game.selItems=null; selDrag=null; selMove=null; selResize=null; }
function clearSelection(){ resetSelectionState(); buildToolTray(); refreshCanvasTools(); }
/* ---------- resizing a committed selection in place ----------
   Eight handles sit on the marquee's outline: four corners and four edge
   midpoints. Dragging one moves that side (or two sides) of the rect to the
   tile under the pointer; it changes WHICH tiles are selected and never scales
   what is in them, and on release the selection re-owns what is now inside it
   (selectionPayload), exactly as drawing a fresh marquee does.
   Handles are hit-tested in SCREEN space, not by tile, because the tiles under
   a handle belong to the selection and a press inside the selection means
   'move' — that has to stay true except right on a handle that has room to be
   one (selHandleGrab, below).
   Each handle names which rect sides it moves: sx/sy are 'x0'|'x1'|null. */
const SEL_HANDLES=[
  {id:'nw',sx:'x0',sy:'y0'},{id:'n',sx:null,sy:'y0'},{id:'ne',sx:'x1',sy:'y0'},
  {id:'e',sx:'x1',sy:null},{id:'se',sx:'x1',sy:'y1'},{id:'s',sx:null,sy:'y1'},
  {id:'sw',sx:'x0',sy:'y1'},{id:'w',sx:'x0',sy:null}];
// a 44px target on a finger, 24px for a mouse (the radius, in CSS px)
const SEL_HANDLE_HIT_PX={coarse:22,fine:12};
function selHandleHitPx(){
  const coarse=typeof matchMedia==='function' && matchMedia('(pointer: coarse)').matches;
  return coarse ? SEL_HANDLE_HIT_PX.coarse : SEL_HANDLE_HIT_PX.fine;
}
/* World tile-CORNER coordinates of each handle: tile x owns corners x..x+1, so
   the rect's outline runs x0..x1+1 (screenOfCorner, never screenOf — §10). */
function selHandleCorners(r){
  const cx={x0:r.x0, x1:r.x1+1}, cy={y0:r.y0, y1:r.y1+1};
  const mx=(r.x0+r.x1+1)/2, my=(r.y0+r.y1+1)/2;
  return SEL_HANDLES.map(h=>({id:h.id, sx:h.sx, sy:h.sy,
    cx:h.sx?cx[h.sx]:mx, cy:h.sy?cy[h.sy]:my}));
}
function selHandlePoints(r,W,H){
  return selHandleCorners(r).map(h=>{
    const [px,py]=screenOfCorner(h.cx,h.cy,W,H);
    /* The corner lattice is ground level and the marquee is not: selDrawRect
       draws each tile through screenOf, which lifts it by its elevation. So a
       handle rides on the tile it belongs to, or on a terrace it floats below
       the very outline it is a corner of. */
    const tx=h.sx?r[h.sx]:Math.floor(h.cx), ty=h.sy?r[h.sy]:Math.floor(h.cy);
    return {id:h.id, sx:h.sx, sy:h.sy, x:px, y:py-elevationAt(tx,ty)*ELEV_STEP};
  });
}
/* The handle nearest (px,py) within `radius` (draw units), or null. Corners win
   a tie with an edge midpoint, since on a one-tile selection they crowd. */
function selHandleAt(points,px,py,radius){
  let best=null, bd=radius*radius;
  for (const h of points){
    const d=(h.x-px)*(h.x-px)+(h.y-py)*(h.y-py);
    if (d<bd || (d===bd && best && !(best.sx&&best.sy) && h.sx&&h.sy)){ best=h; bd=d; }
  }
  return best;
}
/* A tile is ~32x16px at the zoom a garden opens at, so a handle's reach can cover
   a small selection entirely: measured, a press anywhere on a 1x1 or 2x1 selection
   took a handle, on a phone up to 4x1, and a pot could be selected and never
   dragged. So handles make room, in two ways, and a press inside the marquee
   always means 'move' on anything too small to hold them.
   An edge midpoint needs an edge long enough for it: below this many screen px it
   drops out, drawn and hit-tested alike, and the corners do the job. */
const SEL_HANDLE_MID_EDGE_PX=48;
function selHandleSides(points){
  const p=id=>points.find(h=>h.id===id), d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  return {wide:d(p('nw'),p('ne')), tall:d(p('nw'),p('sw'))};
}
function selActiveHandles(r,W,H,zoom=ZOOM){
  const pts=selHandlePoints(r,W,H), s=selHandleSides(pts), need=SEL_HANDLE_MID_EDGE_PX/zoom;
  return pts.filter(h=>(h.sx&&h.sy) || (h.sy ? s.wide>=need : s.tall>=need));
}
/* Which handle a press takes. Outside the marquee a handle has its whole reach.
   Inside it, that reach is nothing while two handles' reaches would meet across
   the selection, and after that 14% of the shorter side: eight handles reaching
   that far in cover about a quarter of a square marquee's area (3*pi*r^2 of
   0.8*a^2, the diamond's sin), so the interior stays a thing you can grab. Without
   that limit a 3x3 selection at the opening zoom was 58% handle. `radius` and the
   points are in the same (draw) units. */
const SEL_HANDLE_INNER_SHARE=0.14;
function selHandleGrab(points,px,py,radius,inside){
  const h=selHandleAt(points,px,py,radius);
  if (!h || !inside) return h;
  const s=selHandleSides(points), short=Math.min(s.wide,s.tall);
  const inner=short<2*radius ? 0 : Math.min(radius,short*SEL_HANDLE_INNER_SHARE);
  return Math.hypot(h.x-px,h.y-py)<=inner ? h : null;
}
function clampSelRect(r){
  const cl=(v,hi)=>Math.max(0,Math.min(hi,v));
  return {x0:cl(r.x0,GW-1), y0:cl(r.y0,GH-1), x1:cl(r.x1,GW-1), y1:cl(r.y1,GH-1)};
}
/* The rect a handle drag gives: the handle's sides move to the tile (tx,ty),
   dragged past the opposite side the rect flips rather than inverting, and the
   result stays on the plot's rectangle and at least one tile. */
function selResizeRect(r0,handle,tx,ty){
  const r={x0:r0.x0, y0:r0.y0, x1:r0.x1, y1:r0.y1};
  if (handle.sx) r[handle.sx]=tx;
  if (handle.sy) r[handle.sy]=ty;
  return clampSelRect(normRect({x:r.x0,y:r.y0},{x:r.x1,y:r.y1}));
}
/* Pointerdown with Select armed and a selection up: start a resize if the press
   is on a handle. Runs BEFORE the off-plot early return in input.js, because a
   corner handle of a selection touching the plot edge sits on its outer line. */
function selHandlePointerDown(e,tile){
  if (!game.sel || selMove || selDrag || typeof canvasClientPoint!=='function') return false;
  const W=VW/ZOOM, H=VH/ZOOM, pt=canvasClientPoint(e);
  const inside=!!tile && inRect(game.sel,tile.x,tile.y);
  const h=selHandleGrab(selActiveHandles(game.sel,W,H), pt.x/ZOOM, pt.y/ZOOM, selHandleHitPx()/ZOOM, inside);
  if (!h) return false;
  try{ cnv.setPointerCapture(e.pointerId); }catch(_){}
  selResize={handle:h, r0:{...game.sel}};
  return true;
}
function cancelSelResize(){
  if (!selResize) return false;
  game.sel=selResize.r0; selResize=null; return true;
}
function selPointerDown(x,y,e){
  try{ cnv.setPointerCapture(e.pointerId); }catch(_){}
  if (inRect(game.sel,x,y)){            // grab the selection to move/copy it
    selMove={grabX:x,grabY:y,curX:x,curY:y,copy:game.selMode==='copy'};
  } else {                              // start a fresh marquee
    selDrag={x0:x,y0:y,x1:x,y1:y};
    if (game.sel){ game.sel=null; game.selItems=null; buildToolTray(); refreshCanvasTools(); }
  }
}
function selPointerMove(x,y){
  if (selResize){ game.sel=selResizeRect(selResize.r0,selResize.handle,x,y); return true; }
  if (selDrag){ selDrag.x1=x; selDrag.y1=y; return true; }
  if (selMove){ selMove.curX=x; selMove.curY=y; return true; }
  return false;
}
function selPointerUp(){
  if (selResize){
    selResize=null;
    game.selItems=selectionPayload(game.sel);   // re-own what is inside it now
    buildToolTray(); refreshCanvasTools();
    return;
  }
  if (selDrag){
    game.sel=normRect({x:selDrag.x0,y:selDrag.y0},{x:selDrag.x1,y:selDrag.y1});
    // the selection OWNS exactly what was in the box when it was drawn — it
    // won't scoop up items that later end up inside the rect
    game.selItems=selectionPayload(game.sel);
    selDrag=null; buildToolTray(); refreshCanvasTools();
    return;
  }
  if (selMove){
    const dx=selMove.curX-selMove.grabX, dy=selMove.curY-selMove.grabY;
    const copy=selMove.copy; selMove=null;
    if (dx||dy) commitSelectionOffset(dx,dy,copy);
    buildToolTray(); refreshCanvasTools();
  }
}
function evPlacement(e){ // pointer position -> owning world tile + sub-tile offset
  const W=VW/ZOOM, H=VH/ZOOM;
  const pt=canvasClientPoint(e), sx=pt.x/ZOOM, sy=pt.y/ZOOM;
  // the Wall and Steps tools aim at a terrace FACE, which is nobody's top (wallTileAt)
  const [x,y]=(game.tool==='wall'||game.tool==='steps') ? wallTileAt(sx, sy, W, H) : tileAt(sx, sy, W, H);
  const [wx,wy]=worldPointAt(sx, sy, W, H, elevationAt(x,y));
  return {x,y,wx,wy,ox:wx-x,oy:wy-y};
}
/* ---------- undo: a stack of layer snapshots ----------
   A gesture snapshots state on pointerdown and commits it only if a mutation
   helper bumped game.rev by pointerup, so no-op taps don't pile up. */
let spaceHeld=false, panDrag=null, undoStack=[], redoStack=[], pendSnap=null, pendRev=0;
function updateCanvasCursor(){
  if (!cnv) return;
  cnv.style.cursor = game.underlayCalibration ? 'crosshair' : panDrag ? 'grabbing'
    : (game.tool==='hand'||spaceHeld) ? 'grab'
    : (game.tool==='select'||game.tool==='ruler'||game.tool==='pick'||game.tool==='building') ? 'crosshair' : '';
}
/* Fires on EVERY pointerdown and is O(all plants) — see 'snap' in the debug HUD.
   A JSON round-trip here measured 9.5ms on a fully planted quarter acre, which
   is a visible hitch at the START of a gesture, before anything has been drawn.

   It does not need a deep copy. Tile VALUES are replace-only by construction:
   setTile assigns a new object, clearTile assigns a fresh tombstone, and
   nothing anywhere mutates a stored tile in place (the only property writes on
   tile-shaped objects are to local drafts — matureWoodyDraft, houseDraft). So a
   shallow copy of a keyed layer is a correct snapshot: the entries it shares
   can never change underneath it, only be replaced in the live map.

   Nor is there an aliasing hazard from applySnapshot assigning the stored map
   straight onto `game`. doUndo/doRedo push a FRESH snapshot before applying the
   popped one, so the map that goes live is never still referenced by a stack.

   Arrays (houses, buildings) keep the deep clone: their members ARE edited in
   place on some paths, and there are only ever a handful of them. */
function snapshotState(){
  const t0=dnow();
  const s={};
  for (const L of GAME_LAYERS){
    const src=game[L.k]||(L.array?[]:{});
    s[L.k]= L.array ? JSON.parse(JSON.stringify(src)) : Object.assign({},src);
  }
  // Which planting scheme these layers belong to. A string, so tagging costs
  // nothing measurable — and it is what keeps one shared stack correct across
  // schemes. Cloning every scheme into each snapshot was measured at 4x the
  // per-pointerdown cost, and per-scheme stacks at ~73MB of heap on a quarter
  // acre, so neither is affordable.
  s.scheme=game.schemeActive;
  dev('snap',t0);
  return s;
}
// a new action invalidates the redo chain (standard undo/redo semantics)
function pushUndo(snap){ undoStack.push(snap); if (undoStack.length>30) undoStack.shift();
  redoStack.length=0; updateUndoBtn(); }
// Model mutations go through helpers that bump game.rev, so undo change
// detection is an O(1) revision comparison instead of a full-layer hash.
function changedSince(rev){ return game.rev!==rev; }
function beginUndo(){ pendRev=game.rev; pendSnap=snapshotState(); beginGestureTouches(); }
function commitUndo(){ if (pendSnap && changedSince(pendRev)) pushUndo(pendSnap); pendSnap=null; endGestureTouches(); }
function cancelPendingUndo(restore){
  if (restore && pendSnap && changedSince(pendRev)) applySnapshot(pendSnap);
  pendSnap=null; endGestureTouches();
}
function withUndo(fn){ const rev=game.rev, snap=snapshotState(); fn();
  if (changedSince(rev)) pushUndo(snap); }
/* Which tiles an undo actually moves on the two LOCATED ground layers.

   applySnapshot used to say nothing, and saying nothing means groundDamageFull:
   a full viewport bake AND a full region retrace. Measured on a real 105ft
   garden that is 87ms of bake and 9.7ms of trace on every undo — for an action
   whose commonest form, undoing a planting, changes no ground whatsoever.

   Record IDENTITY is an exact detector here, and cheaply: snapshotState
   SHALLOW-copies each layer (Object.assign({},src)), so a tile nobody wrote is
   the same record object on both sides, and every writer — placeTerrainAt,
   paintEdgingAt, paintWallAt, setElevationAt — builds a fresh object and goes
   through setTile. That is the invariant this rests on: mutate a terrain or
   elevation record in place and the diff silently stops seeing it. */
function locatedGroundDiff(prev,next,out){
  prev=prev||{}; next=next||{};
  for (const k in next) if (prev[k]!==next[k]){ if (out.size>=GROUND_DAMAGE_CAP) return false; out.add(k); }
  for (const k in prev) if (!(k in next)){ if (out.size>=GROUND_DAMAGE_CAP) return false; out.add(k); }
  return true;
}
/* The ground tiles the last applySnapshot moved, for the undo flash: a Set,
   null where a house or footprint moved (no tiles say where), or false past
   GROUND_DAMAGE_CAP, which is far too much to point at. */
let snapshotGroundTiles=null;
/* Close planting on or off for this garden (CLOSE_PLANTING, world.js). A
   setting, like the edge style: not an undo step. Every perennial's tile
   changes what it draws, so the scene is rebuilt, and the change crossfades as
   a layer toggle does. */
function setClosePlanting(on){
  on=!!on;
  if (!!game.closePlanting===on) return false;
  if (typeof requestViewFade==='function' && game.inGarden) requestViewFade('layer');
  game.closePlanting=on;
  markModelChanged(); game.sceneRev++;
  toast(on ? 'Close planting on. Perennials stand two or three to a tile, and the planting list orders twice as many.'
           : 'Close planting off. One plant a tile, and the planting list is back to catalog spacing.');
  return true;
}
function applySnapshotGround(before){
  snapshotGroundTiles=null;
  /* Houses and building footprints are UNLOCATED. A footprint joins the organic
     edge classification (isLawnTile refuses a building tile), so adding or
     removing one re-classifies arcs over an area no tile list describes — they
     keep the full bake. snapshotState deep-clones the arrays, so identity always
     differs and the comparison has to be on content. Both are tiny. */
  if (JSON.stringify(before.houses)!==JSON.stringify(game.houses) ||
      JSON.stringify(before.buildings)!==JSON.stringify(game.buildings)){
    markGroundChanged({terrain:true}); return 'full';
  }
  const tiles=new Set(), levels=new Set();
  if (!locatedGroundDiff(before.terrain,game.terrain,tiles) ||
      !locatedGroundDiff(before.elevation,game.elevation,levels)){
    snapshotGroundTiles=false;
    markGroundChanged({terrain:true}); return 'full';   // past the cap the overlay stops being cheaper
  }
  for (const k of levels){ if (tiles.size>=GROUND_DAMAGE_CAP){ snapshotGroundTiles=false; markGroundChanged({terrain:true}); return 'full'; } tiles.add(k); }
  snapshotGroundTiles=tiles;
  // Nothing on the ground moved, so the bake and the traced contours still
  // stand — this is the planting undo, and it is the common case.
  if (!tiles.size) return 0;
  for (const k of tiles) markGroundChanged({terrain:true, tile:k});
  noteCrossingDamage([...tiles]);       // a deck's look is its whole deck's (0.9.154)
  if (levels.size) groundDamageBroad=true;
  return tiles.size;
}
/* Restore a keyed layer WITHOUT replacing the object.

   The ground bake also rebakes when the layer object itself is swapped
   (groundRefsChanged), which is there to catch a load or a new garden — and
   applySnapshot swapped all four ground layers on every undo, so naming the
   changed tiles bought nothing: the identity check forced the full bake
   regardless. Restoring the CONTENT in place keeps identity stable, so the
   located damage decides the bake, which is the whole point.

   Only the ground layers get this. plants/bulbs/fences and the rest are still
   swapped wholesale on purpose: sceneStale and ensureShadeMap detect a restore
   BY that identity change, and restoring them in place would make an undo
   invisible to both. */
function restoreLayerInPlace(dst,src){
  for (const k in dst) if (!(k in src)) delete dst[k];
  for (const k in src) dst[k]=src[k];
  return dst;
}
/* Two keyed layers holding the very same records under the same keys. A snapshot
   is a shallow copy, so a layer the undone action never wrote is exactly this. */
function sameLayerRecords(a,b){
  if (a===b) return true;
  let n=0;
  for (const k in b){ if (!(k in a) || a[k]!==b[k]) return false; n++; }
  for (const k in a) n--;
  return n===0;
}
function applySnapshot(s){ // restore every layer + refresh UI
  resetSelectionState();
  hidePlantCard();   // the plant it described may be exactly what this undoes
  // A snapshot belongs to the scheme it was taken in. Undoing across a switch
  // has to re-enter that scheme FIRST, or the restored plants land in whatever
  // scheme happens to be active and silently overwrite it.
  /* ...and a scheme can be deleted while its snapshots are still stacked.
     The guard below used to gate only the activateScheme call, so a snapshot
     tagged with a deleted scheme skipped the switch and then restored that
     dead scheme's layers over whichever scheme WAS active: measured, one
     Ctrl+Z replaced a 323-plant garden with the empty planting that had just
     been deleted. deleteScheme now drops those snapshots, and this refuses
     any that reach here by another path. */
  if (s.scheme && !schemeById(s.scheme)) return null;
  if (s.scheme && s.scheme!==game.schemeActive) activateScheme(s.scheme);
  /* Shallow-copy the two maps we are about to restore IN PLACE, or the diff
     below would compare an object with itself and never see a change. */
  const before={terrain:Object.assign({},game.terrain), elevation:Object.assign({},game.elevation),
    houses:game.houses, buildings:game.buildings};
  const GROUND_MAPS={terrain:1, elevation:1};
  /* Whether anything the SCENE holds moved (0.9.185). Every layer but the terrain
     is in the scene list, and an undo used to swap each of them for the
     snapshot's copy and rebuild the list whatever it undid: 53 ms on a garden of
     16,000 plants, for undoing one bed tile. A layer whose records are all the
     ones it had (sameLayerRecords) keeps its map, so nothing keyed on that map
     rebuilds either: the scene, the shade map, the tree and shrub indexes. */
  let sceneMoved=!sameLayerRecords(game.elevation,s.elevation||{});   // a terrace lifts what stands on it
  for (const L of GAME_LAYERS){
    const src=s[L.k]||(L.array?[]:{});
    if (!L.array && GROUND_MAPS[L.k] && game[L.k]) restoreLayerInPlace(game[L.k],src);
    else if (!L.array && game[L.k] && sameLayerRecords(game[L.k],src)) continue;
    else { game[L.k]=src; if (!L.array) sceneMoved=true; }
  }
  /* The structure arrays keep their identity too when nothing in them moved,
     for the same reason — and when something DID move they are swapped and
     applySnapshotGround forces the full bake that a footprint change needs. */
  if (JSON.stringify(before.houses)===JSON.stringify(game.houses)) game.houses=before.houses; else sceneMoved=true;
  if (JSON.stringify(before.buildings)===JSON.stringify(game.buildings)) game.buildings=before.buildings; else sceneMoved=true;
  /* Returned so a test can read the decision. It cannot be read off
     groundDamage afterwards: the very next bake consumes the set, and in the
     test sandbox the rAF stub runs that frame inside buildToolTray below. */
  const groundResult=applySnapshotGround(before);
  /* ...and water restored under a perennial, or taken back from under one: its
     record says whether its tile is ground (markLayerCacheChanged, world.js). */
  if (!sceneMoved){
    if (snapshotGroundTiles===false) sceneMoved=true;           // too many tiles to ask one by one
    else if (snapshotGroundTiles) for (const k of snapshotGroundTiles){
      const p=game.plants[k];
      if (p && !p.removed && terrainRecWater(before.terrain[k])!==terrainRecWater(game.terrain[k])){ sceneMoved=true; break; }
    }
  }
  markModelChanged();
  /* The scene list holds every layer this just replaced. sceneStale's map
     identity check catches it today, but pots and seats are not in that check,
     so say it outright rather than relying on the layers that happen to be. */
  if (sceneMoved) game.sceneRev++;
  updateUndoBtn();
  buildToolTray();
  return groundResult;
}
// undo/redo can walk across a scheme boundary; say so rather than silently
// swapping the garden under the gardener
function historyNote(verb,before){
  if (!multiScheme() || game.schemeActive===before) return verb+'.';
  return `${verb} — now in "${activeSchemeName()}".`;
}
/* Undo and redo skip snapshots whose scheme is gone rather than restoring
   them (see applySnapshot). Popping happens BEFORE the opposite stack is
   pushed, so discarding a dead snapshot cannot leave the two out of step. */
function popLiveSnapshot(stack){
  while (stack.length && stack[stack.length-1] && stack[stack.length-1].scheme
         && !schemeById(stack[stack.length-1].scheme)) stack.pop();
  return stack.length ? stack.pop() : null;
}
function doUndo(){
  const snap=popLiveSnapshot(undoStack);
  if (!snap){ updateUndoBtn(); toast('Nothing to undo.'); return; }
  redoStack.push(snapshotState()); if (redoStack.length>30) redoStack.shift();
  const before=game.schemeActive, was=historyLayersNow();
  applySnapshot(snap); toast(historyNote('Undone',before));
  historyFlash(was,before);
}
function doRedo(){
  const snap=popLiveSnapshot(redoStack);
  if (!snap){ updateUndoBtn(); toast('Nothing to redo.'); return; }
  undoStack.push(snapshotState()); if (undoStack.length>30) undoStack.shift();
  const before=game.schemeActive, was=historyLayersNow();
  applySnapshot(snap); toast(historyNote('Redone',before));
  historyFlash(was,before);
}
/* ---------- the undo flash ----------
   In a big garden an undo is a toast and a change you cannot find. applySnapshot
   already knows which ground tiles it moved (snapshotGroundTiles); the rest of
   the keyed layers are swapped whole, so the maps from before are compared with
   the restored ones by RECORD IDENTITY, the invariant locatedGroundDiff rests
   on (a shallow snapshot shares every record nobody wrote). A piece standing on
   several tiles is keyed, and flashed, by its origin tile. Past FLASH_CAP tiles,
   or across a scheme switch, there is nothing local to point at, so no flash. */
function historyLayersNow(){
  const o={};
  for (const L of GAME_LAYERS) if (!L.array && L.k!=='terrain' && L.k!=='elevation') o[L.k]=game[L.k];
  return o;
}
const recGone=r=>!r || r.removed;
function historyDiffKeys(prev,next,out,cap){
  prev=prev||{}; next=next||{};
  if (prev===next) return true;
  for (const k in next){ const a=prev[k], b=next[k];
    if (a!==b && !(recGone(a)&&recGone(b))){ if (out.size>=cap) return false; out.add(k); } }
  for (const k in prev) if (!(k in next) && !recGone(prev[k])){ if (out.size>=cap) return false; out.add(k); }
  return true;
}
function historyFlash(was,schemeBefore){
  if (game.schemeActive!==schemeBefore || snapshotGroundTiles===false) return false;
  const cap=EDIT_FX.FLASH_CAP, tiles=new Set(snapshotGroundTiles||[]);
  if (tiles.size>cap) return false;
  for (const k in was) if (!historyDiffKeys(was[k],game[k],tiles,cap)) return false;
  return fxFlashTiles(tiles);
}
/* ---------- what a scheme switch changed ----------
   Comparing two schemes is flicking between them, and in a big garden the
   eye cannot find what is different. A crossfade would answer with colours
   neither scheme has (the Skip's reason, §11), so the switch is a cut and the
   tiles whose plant or bulb differs are outlined, with the undo flash, for
   SCHEME_FLASH_MS. "Differs" is the species and cultivar on the tile, or one
   scheme having a plant there and the other not: a copied scheme holds copies
   of every record, so identity would call every tile changed. Past FLASH_CAP
   tiles there is nothing local to point at, as for an undo. It shows under
   reduced motion too, held still, as the undo flash does: it moves nothing. */
function samePlanting(a,b){
  return recGone(a) ? recGone(b) : !recGone(b) && a.s===b.s && (a.v||null)===(b.v||null);
}
function schemeDiffTiles(prev,next,out,cap){
  prev=prev||{}; next=next||{};
  if (prev===next) return true;
  for (const k in next) if (!samePlanting(prev[k],next[k])){ if (out.size>=cap) return false; out.add(k); }
  for (const k in prev) if (!(k in next) && !recGone(prev[k])){ if (out.size>=cap) return false; out.add(k); }
  return true;
}
function schemeFlash(was){
  const cap=EDIT_FX.FLASH_CAP, tiles=new Set();
  for (const k of SCHEME_LAYERS) if (!schemeDiffTiles(was[k],game[k],tiles,cap)) return false;
  return fxFlashTiles(tiles,EDIT_FX.SCHEME_FLASH_MS);
}
/* ---------- scheme commands (switching is navigation, not an edit) ----------
   A switch does not push an undo snapshot: it is the same class of action as
   rotating the view or changing season. Undo still crosses schemes safely via
   the snapshot tag above. */
function switchScheme(id){
  if (!schemeById(id) || id===game.schemeActive) return false;
  resetSelectionState(); hidePlantCard();   // the selection and the card own the outgoing scheme's plants
  const was={};
  for (const k of SCHEME_LAYERS) was[k]=game[k];
  if (!activateScheme(id)) return false;
  schemeFlash(was);
  buildToolTray(); refreshCanvasTools(); updateHUD();
  toast(`Now showing "${activeSchemeName()}".`);
  if (game.inGarden&&hasStorage) saveSolo(true);
  return true;
}
function cycleScheme(dir){
  const list=schemeList(); if (list.length<2) return false;
  const i=activeSchemeIndex(), n=list.length;
  return switchScheme(list[((i+dir)%n+n)%n].id);
}
function schemeAtIndex(i){
  const list=schemeList();
  return (i>=0 && i<list.length) ? switchScheme(list[i].id) : false;
}
function createScheme(copyCurrent){
  const list=schemeList();
  if (list.length>=MAX_SCHEMES){ toast(`A garden holds up to ${MAX_SCHEMES} planting schemes.`,'warn'); return null; }
  // refuse before the work, rather than letting the save fail after it
  if (!saveHasRoomForScheme(copyCurrent)){
    toast('This garden is too large to hold another planting scheme.','warn'); return null;
  }
  const s={id:newSchemeId(), name:nextSchemeName(), t:Date.now(),
    plants: copyCurrent?JSON.parse(JSON.stringify(game.plants||{})):{},
    bulbs:  copyCurrent?JSON.parse(JSON.stringify(game.bulbs||{})):{}};
  list.push(s);
  resetSelectionState(); hidePlantCard();
  activateScheme(s.id);                       // stashes the outgoing scheme on the way out
  buildToolTray(); refreshCanvasTools(); updateHUD();
  toast(copyCurrent?`"${s.name}" started from a copy.`:`"${s.name}" started empty.`);
  if (game.inGarden&&hasStorage) saveSolo(true);
  return s;
}
function renameScheme(id,name){
  const s=schemeById(id); if (!s) return false;
  const clean=String(name||'').trim().slice(0,32);
  if (!clean || clean===s.name) return false;
  s.name=clean; s.t=Date.now();
  refreshCanvasTools();
  if (game.inGarden&&hasStorage) saveSolo(true);
  return true;
}
function deleteScheme(id){
  const list=schemeList();
  if (list.length<2){ toast('A garden keeps at least one planting scheme.','warn'); return false; }
  const i=list.findIndex(s=>s.id===id); if (i<0) return false;
  const name=list[i].name;
  if (id===game.schemeActive){        // leave before deleting the ground under us
    resetSelectionState(); hidePlantCard();
    activateScheme(list[(i+1)%list.length].id);
  }
  list.splice(list.findIndex(s=>s.id===id),1);
  /* Its history goes with it. A snapshot tagged with this scheme can no
     longer be restored into anything (applySnapshot refuses it), so leaving
     them stacked would only make undo appear to do nothing. */
  const live=s=>!s || s.scheme!==id;
  undoStack=undoStack.filter(live); redoStack=redoStack.filter(live);
  if (pendSnap && pendSnap.scheme===id) pendSnap=null;
  updateUndoBtn();
  markModelChanged();
  buildToolTray(); refreshCanvasTools(); updateHUD();
  toast(`Deleted "${name}".`);
  if (game.inGarden&&hasStorage) saveSolo(true);
  return true;
}
function updateUndoBtn(){
  // Undo/Redo live in the canvas rail now; their greyed state is recomputed from
  // undoStack/redoStack each time the rail is (re)built.
  refreshCanvasTools();
}
