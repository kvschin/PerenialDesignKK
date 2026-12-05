'use strict';
/* ---------- world / state ---------- */
const DEFAULT_LAYER_VIS = Object.freeze({
  perennials:true,
  bulbs:true,
  woody:true,
  landscape:true,
  shade:false,
  moisture:false,
  height:false,
  matureCanopies:false,
  edgeRulers:false,
  existing:false,          // hatch what is already there (0.9.155)
  night:false,
});
function defaultLayerVis(){ return Object.assign({}, DEFAULT_LAYER_VIS); }
function normalizeLayerVis(vis){
  const out=defaultLayerVis();
  if (vis && typeof vis==='object'){
    Object.keys(DEFAULT_LAYER_VIS).forEach(k=>{
      if (vis[k]!==undefined) out[k]=!!vis[k];
    });
  }
  return out;
}
function normalizeSiteNorthDeg(value){
  const n=Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round(((n%360)+360)%360)%360;
}
const UNDERLAY_DATA_LIMIT=950000;
function normalizeUnderlay(raw){
  if (!raw || typeof raw!=='object') return null;
  const data=typeof raw.data==='string'?raw.data:'';
  if (!/^data:image\/(?:jpeg|png|webp);base64,/i.test(data) || data.length>UNDERLAY_DATA_LIMIT) return null;
  const sourceW=Math.round(+raw.pixelW||0), sourceH=Math.round(+raw.pixelH||0);
  if (sourceW<1||sourceH<1) return null;
  const pixelW=Math.min(4096,sourceW), pixelH=Math.min(4096,sourceH);
  return {
    v:1,
    data,
    pixelW,
    pixelH,
    cx:Number.isFinite(+raw.cx)?+raw.cx:GW/2,
    cy:Number.isFinite(+raw.cy)?+raw.cy:GH/2,
    widthTiles:Math.max(0.5,Math.min(Math.max(GW,GH)*8,+raw.widthTiles||Math.min(GW,pixelW/pixelH*GH))),
    rotation:Math.max(-180,Math.min(180,+raw.rotation||0)),
    opacity:Math.max(0.1,Math.min(0.85,+raw.opacity||0.35)),
    visible:raw.visible!==false,
    locked:raw.locked!==false,
  };
}
function underlaySize(u=game.underlay){
  if (!u) return {w:0,h:0};
  const w=Math.max(0.5,+u.widthTiles||1);
  return {w,h:w*(Math.max(1,+u.pixelH||1)/Math.max(1,+u.pixelW||1))};
}
function underlayContainsWorldPoint(u,p){
  if (!u||!p) return false;
  const {w,h}=underlaySize(u), rad=(+u.rotation||0)*Math.PI/180;
  const dx=p[0]-u.cx, dy=p[1]-u.cy;
  const lx=dx*Math.cos(rad)+dy*Math.sin(rad), ly=-dx*Math.sin(rad)+dy*Math.cos(rad);
  return Math.abs(lx)<=w/2+0.001 && Math.abs(ly)<=h/2+0.001;
}
// Scale the reference from a real-world distance while keeping the first
// calibration point anchored to the same garden position.
function calibrateUnderlayDistance(u,a,b,knownFt){
  const measured=a&&b?Math.hypot(b[0]-a[0],b[1]-a[1]):0;
  const feet=+knownFt, oldWidth=u&&+u.widthTiles;
  if (!u||!Number.isFinite(measured)||measured<0.001||!Number.isFinite(feet)||feet<=0||!oldWidth) return null;
  const desiredTiles=feet*12/TILE_IN, rawScale=desiredTiles/measured;
  const widthTiles=Math.max(0.5,Math.min(Math.max(GW,GH)*8,oldWidth*rawScale));
  const scale=widthTiles/oldWidth;
  return normalizeUnderlay(Object.assign({},u,{widthTiles,
    cx:a[0]+(u.cx-a[0])*scale,cy:a[1]+(u.cy-a[1])*scale}));
}
// underlayRev is part of renderStateSig: the photo is drawn every frame, and its
// editor's sliders and buttons change it without touching game.rev
function markUnderlayChanged(){ game.dirty=true; game.underlayRev=(game.underlayRev||0)+1; }
function tileAreaSqFt(n){ return Math.max(0,+n||0)*TILE_IN*TILE_IN/144; }
function mulchYards(areaSqFt,depthIn){ return Math.max(0,+areaSqFt||0)*(Math.max(0,+depthIn||0)/12)/27; }
function plantsForTiles(n,spaceIn,density){
  const cells=Math.max(0,+n||0), spacing=Math.max(1,+spaceIn||TILE_IN);
  return Math.ceil(cells*TILE_IN*TILE_IN*(density>0?density:1)/(spacing*spacing));
}
/* Close planting (0.9.199): a garden's own choice, off unless its gardener
   turns it on (game.closePlanting, saved as `close`). The catalog's spacing is
   a nursery's: each plant given room to reach its full spread. A naturalistic
   border is planted closer than that so it knits in a season or two, and the
   one this was measured against holds about twice what the catalog's spacing
   gives for its area. So in a garden planted close, a grass, sedge or
   perennial is counted at TWICE the density (seven tenths of the spacing) on
   every document, and its tile draws two or three clumps (closeClumps; the
   renderer's plantTileGnd). Bulbs already draw and bill the clump they are;
   trees, shrubs and climbers are counted one by one; water plants are left.
   It is the DENSITY that is kept whole, so quantities are exact; the spacing a
   document prints is that density's spacing to the nearest inch. */
const CLOSE_PLANTING={DENSITY:2};
function closePlantedDef(P){ return !!game.closePlanting && !!P && (P.type==='grass'||P.type==='sedge'||P.type==='forb'); }
function plantingDensity(P){ return closePlantedDef(P) ? CLOSE_PLANTING.DENSITY : 1; }
// the spacing a plant is set at in this garden, in whole inches, as a document prints it
function plantingSpaceShown(P){
  const sp=P && P.space;
  return closePlantedDef(P) && sp>0 ? Math.max(1,Math.round(sp/Math.sqrt(CLOSE_PLANTING.DENSITY))) : sp;
}
// the clumps one tile of it draws: a plant set two feet apart or more is still one to a tile
function closeClumps(P){
  if (!closePlantedDef(P)) return 1;
  const sp=+P.space||TILE_IN;
  return sp>=24 ? 1 : sp>12 ? 2 : 3;
}
/* How many plants ONE stand takes — the number the plan's own label carries,
   and therefore the unit every quantity on every document is summed from
   (see `plantingQuantities`).  A placed plant is counted, not derived; painted
   ground is derived from its area.  The rounding has to happen HERE, per
   stand, because you plant a stand at a time and cannot buy four tenths of a
   plant twelve times over. */
function plantsForStand(def,tiles){
  return isIndividualDef(def) ? Math.max(0,+tiles||0) : plantsForTiles(tiles,def&&def.space,plantingDensity(def));
}
/* Is this tile plain LAWN — the one thing a bed or path edge is free to wander
   into? Everything else is a line the design has to run up to exactly: the
   deeded plot boundary, and a wall you cannot paint terrain through.
   A house used to answer "lawn" here, because the only question asked was
   whether the neighbour carried terrain. So a bed against the foundation
   curved away from it and left a sliver of unmowable grass — measured 0.5 ft
   on average and 3.2 ft at its worst on a real garden, along 54 ft of wall.
   Nobody builds a rounded bed edge against their house. The escape hatch is
   the one the plot boundary already documents: want a mown strip along the
   foundation, leave a lawn tile.
   ONE predicate, because FOUR surfaces have to agree about it — the planting
   list bills these sides, the formal renderer draws them per tile, the organic
   renderer asks which tiles in a region carry edging worth drawing at all, and
   terrainUnitEdges asks whether the blob's edge there is soft or hard. The
   organic path used to answer the hardness question its own way and the two
   drifted; see regionEdging. */
/* A painted LAWN material answers yes too, and has to. A meadow, a clover
   lawn or a moss carpet is still the green a bed edge wanders into and still
   the thing a steel restraint holds it back from, so all four surfaces want
   the same answer for it as for bare ground. Reading only 'carries no terrain'
   would classify a bed against a meadow as a peer BUTT — the exact hard tile
   staircase this predicate was written to stop against a house wall, except
   here it is wrong rather than right. */
function isLawnTile(x,y){
  if (!onPlot(x,y) || siteStructureAt(x,y)) return false;
  const k=tileTerrain(x,y);
  return !k || k==='lawn';
}
/* How much of a tile's edging DRAWS: the number of its four sides facing lawn. */
/* A crossing laid over the water on this tile (CROSSING_TYPES), or null. */
function crossingAt(x,y){
  const t=game.terrain && game.terrain[`${x},${y}`];
  if (!t || t.removed || t.k!=='water' || !t.x) return null;
  const id=crossingTypeId(t.x);
  return id==='none' ? null : id;
}
// ground kept wet: a bog bed (BED_STYLES' `wet`)
function wetBedAt(x,y){
  const t=game.terrain && game.terrain[`${x},${y}`];
  return !!(t && !t.removed && t.k==='bed' && bedStyle(t.c).wet);
}
/* ---------- what an edit changed in a ground layer (0.9.185) ----------
   Everything derived from the terrain is kept on terrainRev, which says THAT the
   ground moved and nothing about where. So one bed tile retraced every region in
   the garden, rebuilt the inner-tile grid and re-read every tile for water, pools
   and decks: 176 ms a stamp on a 19,000-tile garden, where the stamp itself is one
   tile. A layer's LOG says which tiles changed, by RECORD IDENTITY, the invariant
   undo already rests on (locatedGroundDiff, commands.js): every writer builds a
   fresh record, so a tile nobody wrote is the same object as last time. One pass
   over the map per edit (about a millisecond at that size), and each cache that
   reads it takes only the keys noted since it last looked (layerLogSince).

   `info[k]` is {r: the live record, i: its place in the map's own key order},
   which is the order a trace floods its regions in. `epoch` moves when the log
   starts again (another map object), and a reader on another epoch, or one the
   capped journal has left behind, rebuilds in full. The terrain log also counts
   what three whole-map scans were asking: `water` moves when a tile's water
   changes (waterSetSig), `nPool` and `nCross` are how many formal-pool tiles and
   crossing tiles there are, so a garden with none never looks for them.
   Both ground layers ride terrainRev (LAYER_CACHES: `trace`). */
const LAYER_LOG_CAP=4096;
const LAYER_LOG_NONE=Object.freeze([]);
const layerLogs=Object.create(null);
function layerLog(layer,force){
  const T=game[layer];
  let L=layerLogs[layer];
  if (!L) L=layerLogs[layer]={layer, ref:null, rev:-1, info:null, live:0, epoch:0, seq:0, base:0, keys:[],
    water:0, nPool:0, nCross:0};
  if (L.ref===T && L.rev===game.terrainRev && L.info && !force) return L;
  const terr=layer==='terrain';
  const note=(k,was,now)=>{
    L.keys.push(k); L.seq++;
    if (!terr) return;
    const a=!!was && was.k==='water', b=!!now && now.k==='water';
    if (!a && !b) return;
    if ((a?(was.c||''):null)!==(b?(now.c||''):null)) L.water++;
    if (a){ if (waterStyle(was.c).crisp) L.nPool--; if (was.x) L.nCross--; }
    if (b){ if (waterStyle(now.c).crisp) L.nPool++; if (now.x) L.nCross++; }
  };
  if (L.ref!==T || !L.info){                 // another map (a load, a new garden): start again
    L.ref=T; L.info=Object.create(null); L.live=0; L.epoch++; L.keys=[]; L.base=L.seq;
    L.water++; L.nPool=0; L.nCross=0;
    let i=0;
    for (const k in T||{}){ const r=T[k]; if (!r || r.removed) continue;
      L.info[k]={r, i:i++}; L.live++;
      if (terr && r.k==='water'){ if (waterStyle(r.c).crisp) L.nPool++; if (r.x) L.nCross++; } }
    L.rev=game.terrainRev;
    return L;
  }
  if (L.keys.length>LAYER_LOG_CAP){ L.keys=[]; L.base=L.seq; }
  const info=L.info, had=L.live; let i=0, seen=0;
  for (const k in T){
    const r=T[k], t=info[k];
    if (!r || r.removed){ if (t){ seen++; delete info[k]; L.live--; note(k,t.r,null); } continue; }
    if (!t){ info[k]={r, i:i++}; L.live++; note(k,null,r); continue; }
    seen++;
    if (t.r!==r){ note(k,t.r,r); t.r=r; }
    t.i=i++;
  }
  // a key that left the map altogether, which is how an undo restores "nothing here"
  if (seen!==had) for (const k in info) if (!(k in T)){ const t=info[k]; delete info[k]; L.live--; note(k,t.r,null); }
  L.rev=game.terrainRev;
  return L;
}
// the keys a log has noted since `mark` ({epoch, seq}), or null when that cannot be said
function layerLogSince(L,mark){
  if (!mark || mark.epoch!==L.epoch || mark.seq<L.base || mark.seq>L.seq) return null;
  return mark.seq===L.seq ? LAYER_LOG_NONE : L.keys.slice(mark.seq-L.base);
}
function layerLogMark(L){ return {epoch:L.epoch, seq:L.seq}; }
/* Each DECK (tiles of one crossing kind, 4-connected) and which world axis it
   SPANS: the long way of its bounding box, or where that is square, the way its
   ends meet land. Kept on terrainRev, which every terrain edit moves. */
let crossingRegionCache={key:'', ref:null, at:new Map(), list:[]};
function crossingRegions(){
  const key=game.terrainRev+'|'+GW+'x'+GH;
  if (crossingRegionCache.key===key && crossingRegionCache.ref===game.terrain) return crossingRegionCache;
  // no crossing anywhere, which is nearly every garden: nothing to look for
  if (!layerLog('terrain').nCross) return (crossingRegionCache={key, ref:game.terrain, at:new Map(), list:[]});
  const at=new Map(), list=[], seen=new Set();
  for (const k in game.terrain||{}){
    if (seen.has(k)) continue;
    const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1), type=crossingAt(x,y);
    if (!type) continue;
    const tiles=[], stack=[[x,y]]; seen.add(k);
    let x0=x,x1=x,y0=y,y1=y;
    while (stack.length){
      const [cx,cy]=stack.pop(); tiles.push([cx,cy]);
      if (cx<x0) x0=cx; if (cx>x1) x1=cx; if (cy<y0) y0=cy; if (cy>y1) y1=cy;
      for (const [dx,dy] of ELEV_DIRS){
        const nx=cx+dx, ny=cy+dy, nk=nx+','+ny;
        if (!seen.has(nk) && crossingAt(nx,ny)===type){ seen.add(nk); stack.push([nx,ny]); }
      }
    }
    const w=x1-x0+1, h=y1-y0+1, has=new Set(tiles.map(t=>t[0]+','+t[1]));
    let axis=w>h?'x':h>w?'y':null;
    if (!axis){
      // a square deck spans the way its ends land: count dry ground off each pair of sides
      const dry=(a,b)=>tileTerrain(a,b)!=='water';
      let ex=0, ey=0;
      for (const [tx,ty] of tiles){
        if (!has.has((tx-1)+','+ty) && dry(tx-1,ty)) ex++; if (!has.has((tx+1)+','+ty) && dry(tx+1,ty)) ex++;
        if (!has.has(tx+','+(ty-1)) && dry(tx,ty-1)) ey++; if (!has.has(tx+','+(ty+1)) && dry(tx,ty+1)) ey++;
      }
      axis=ey>ex?'y':'x';
    }
    const reg={type, tiles, has, axis, x0, x1, y0, y1,
      ex:tiles.every(([tx,ty])=>{ const r=game.terrain[tx+','+ty]; return !!(r&&r.ex); })};
    list.push(reg); for (const t of tiles) at.set(t[0]+','+t[1],reg);
  }
  crossingRegionCache={key, ref:game.terrain, at, list};
  return crossingRegionCache;
}
/* ---------- crossings over water (0.9.154) ----------
   Drawn in the ground bake through a projector, proj(gx,gy,zIn) in tile-corner
   coordinates and inches up, so the garden and a tray chip go through one
   painter, as a wall's top does. A DECK is a rectangle in those coordinates:
   rect [gx0,gx1,gy0,gy1], outer the sides [-x,+x,-y,+y] that are its edge (an
   inner side joins the next tile of one deck), axis the way it spans. Boards
   or slabs run ACROSS the span, laid out on the world lattice (a board every
   unitIn along it), so a deck drawn tile by tile is one continuous run of
   boards, each its own tone off its own index. */
const CROSSING_LAND=0.42;             // how far a deck lands onto the bank, in tiles
function drawCrossingDeck(ctx,rect,outer,ct,axis,proj,seed,snow){
  const gx0=rect[0], gx1=rect[1], gy0=rect[2], gy1=rect[3], top=ct.riseIn, bot=Math.max(0,ct.riseIn-ct.deckIn);
  const P=proj;
  const quad=(a,b,c,d)=>{ ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.lineTo(c[0],c[1]); ctx.lineTo(d[0],d[1]); ctx.closePath(); };
  const tone=snow?mixHex(ct.tone,'#e9eef3',0.7):ct.tone;
  // its shadow on the water, a little down and right of it
  { const a=P(gx0,gy0,0), b=P(gx1,gy0,0), c=P(gx1,gy1,0), d=P(gx0,gy1,0);
    ctx.fillStyle='rgba(14,26,28,0.24)'; ctx.beginPath();
    quad([a[0]+2.5,a[1]+2],[b[0]+2.5,b[1]+2],[c[0]+2.5,c[1]+2],[d[0]+2.5,d[1]+2]); ctx.fill(); }
  // its edges, where they face the camera: a side is the deck's thickness
  const sides=[[gx0,gy1,gx0,gy0,-1,0],[gx1,gy0,gx1,gy1,1,0],[gx0,gy0,gx1,gy0,0,-1],[gx1,gy1,gx0,gy1,0,1]];
  const facing=i=>{ const sd=sides[i], mx=(sd[0]+sd[2])/2, my=(sd[1]+sd[3])/2;
    return outer[i] && P(mx+sd[4]*0.2,my+sd[5]*0.2,0)[1] > P(mx,my,0)[1]+1e-6; };
  ctx.fillStyle=ct.lo; ctx.beginPath();
  for (let i=0;i<4;i++) if (facing(i)){ const sd=sides[i];
    quad(P(sd[0],sd[1],top),P(sd[2],sd[3],top),P(sd[2],sd[3],bot),P(sd[0],sd[1],bot)); }
  ctx.fill();
  // the top, then a board or a slab at a time across the span
  ctx.fillStyle=tone; ctx.beginPath(); quad(P(gx0,gy0,top),P(gx1,gy0,top),P(gx1,gy1,top),P(gx0,gy1,top)); ctx.fill();
  const u=ct.unitIn/TILE_IN, ax=axis==='x';
  const a0=ax?gx0:gy0, a1=ax?gx1:gy1, c0=ax?gy0:gx0, c1=ax?gy1:gx1;
  const at=(f,c)=>ax ? P(f,c,top) : P(c,f,top);
  if (!snow){
    const tones=[shade(ct.tone,-8),shade(ct.tone,7)];
    for (let k=Math.floor(a0/u);k*u<a1;k++){
      const f0=Math.max(a0,k*u), f1=Math.min(a1,(k+1)*u);
      if (f1<=f0) continue;
      const pick=(((k*2654435761)^seed)>>>0)%5;
      if (pick<2){ ctx.fillStyle=tones[pick]; ctx.beginPath(); quad(at(f0,c0),at(f1,c0),at(f1,c1),at(f0,c1)); ctx.fill(); }
    }
    ctx.strokeStyle=shade(ct.lo,-12); ctx.lineWidth=ct.id==='plank'?0.7:0.9; ctx.beginPath();
    for (let k=Math.floor(a0/u)+1;k*u<a1;k++){ const p=at(k*u,c0), q=at(k*u,c1); ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]); }
    ctx.stroke();
  }
  // light on the edges that face the camera
  ctx.strokeStyle=snow?'rgba(255,255,255,0.5)':'rgba(255,248,232,0.30)'; ctx.lineWidth=1; ctx.beginPath();
  for (let i=0;i<4;i++) if (facing(i)){ const sd=sides[i], p=P(sd[0],sd[1],top), q=P(sd[2],sd[3],top);
    ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]); }
  ctx.stroke();
}
/* One stepping stone, on tile (x,y): a flat irregular stone a little proud of
   the water, its own shadow, and a ring of ripple round it. Seeded off the
   tile, so a stone keeps its shape. */
// its outline in tile coordinates, the one the plan draws too
function steppingStoneShape(x,y){
  const r=mulberry(tileSeed(x,y)^0x57e9),
    cx=x+0.5+(r()-0.5)*0.18, cy=y+0.5+(r()-0.5)*0.18, R=0.34+r()*0.05, rad=[];
  for (let i=0;i<9;i++) rad.push(R*(0.84+r()*0.26));
  return {cx,cy,rad};
}
function drawSteppingStoneOnWater(ctx,x,y,ct,proj,snow){
  const {cx,cy,rad}=steppingStoneShape(x,y), N=rad.length;
  const ring=(z,k,dx,dy)=>{ ctx.beginPath();
    for (let i=0;i<N;i++){ const a=i/N*6.2832, q=proj(cx+Math.cos(a)*rad[i]*k,cy+Math.sin(a)*rad[i]*k,z);
      if (i) ctx.lineTo(q[0]+dx,q[1]+dy); else ctx.moveTo(q[0]+dx,q[1]+dy); }
    ctx.closePath(); };
  // the ripple it sets in the water, then its shadow
  if (!snow){ ctx.strokeStyle='rgba(226,242,244,0.22)'; ctx.lineWidth=0.9; ring(0,1.28,0,0); ctx.stroke(); }
  ctx.fillStyle='rgba(14,26,28,0.26)'; ring(0,1.02,2.2,1.6); ctx.fill();
  ctx.fillStyle=ct.lo; ring(0,1,0,0); ctx.fill();                     // its side, between the water and its top
  ctx.fillStyle=snow?mixHex(ct.tone,'#eef2f6',0.75):ct.tone; ring(ct.riseIn,1,0,0); ctx.fill();
  if (!snow){ ctx.fillStyle=ct.hi; ctx.globalAlpha=0.55; ring(ct.riseIn,0.62,-1.2,-0.8); ctx.fill(); ctx.globalAlpha=1; }
}
/* One tile of a crossing. has(x,y) says whether a neighbour is the same deck
   and dry(x,y) whether it is land, so a deck's end lands on a bank. */
// the rectangle one tile of a deck covers, landings and seams included, and its outer sides
function crossingDeckRect(x,y,axis,has,dry){
  let gx0=x, gx1=x+1, gy0=y, gy1=y+1;
  const hx0=has(x-1,y), hx1=has(x+1,y), hy0=has(x,y-1), hy1=has(x,y+1);
  // the deck lands on the bank at each end of its span, never at its sides
  if (axis==='x'){ if (!hx0 && dry(x-1,y)) gx0-=CROSSING_LAND; if (!hx1 && dry(x+1,y)) gx1+=CROSSING_LAND; }
  else { if (!hy0 && dry(x,y-1)) gy0-=CROSSING_LAND; if (!hy1 && dry(x,y+1)) gy1+=CROSSING_LAND; }
  // an inner side reaches a hair into the next tile, so two tiles of one deck show no seam
  const J=0.02;
  if (hx0) gx0-=J; if (hx1) gx1+=J; if (hy0) gy0-=J; if (hy1) gy1+=J;
  return {rect:[gx0,gx1,gy0,gy1], outer:[!hx0,!hx1,!hy0,!hy1]};
}
function drawCrossingTile(ctx,x,y,type,axis,proj,has,dry,snow,seed){
  const ct=crossingType(type);
  if (type==='stepping'){ drawSteppingStoneOnWater(ctx,x,y,ct,proj,snow); return; }
  const d=crossingDeckRect(x,y,axis,has,dry);
  drawCrossingDeck(ctx,d.rect,d.outer,ct,axis,proj,seed||0,snow);
}
function edgingSidesAt(x,y){
  let n=0;
  for (const [dx,dy] of ELEV_DIRS) if (isLawnTile(x+dx,y+dy)) n++;
  return n;
}
function edgingDrawsAt(x,y){ return edgingSidesAt(x,y)>0; }
/* The BED a tile belongs to, as the renderer traces it: 8-connected tiles of
   one kind, colour and level (buildTerrainRegions floods by exactly that key,
   and a test holds the two together). Edging is a property of this, not of a
   tile: the organic renderer has only ever drawn one material round a whole
   region, so painting it tile by tile left the gardener repainting every edge
   tile to change a bed, and a single forgotten tile decided what was drawn.
   Returns null on a tile with no terrain. `sides` is the bed's lawn-facing
   tile sides, which is its edge length in 18 in units. */
function edgingRegionAt(x,y){
  const k0=x+','+y, o0=game.terrain&&game.terrain[k0];
  if (!o0 || o0.removed) return null;
  const key=o0.k+'|'+(o0.c||'')+'|'+(elevationAt(x,y)||0);
  const keyAt=k=>{ const o=game.terrain[k]; if (!o||o.removed) return null;
    const ci=k.indexOf(','); return o.k+'|'+(o.c||'')+'|'+(elevationAt(+k.slice(0,ci),+k.slice(ci+1))||0); };
  const seen=new Set([k0]), stack=[[x,y]], tiles=[];
  let sides=0;
  while (stack.length){
    const [cx,cy]=stack.pop(); tiles.push([cx,cy]); sides+=edgingSidesAt(cx,cy);
    for (let dx=-1;dx<=1;dx++) for (let dy=-1;dy<=1;dy++){
      if (!dx&&!dy) continue;
      const nk=(cx+dx)+','+(cy+dy);
      if (seen.has(nk) || keyAt(nk)!==key) continue;
      seen.add(nk); stack.push([cx+dx,cy+dy]);
    }
  }
  return {kind:o0.k, c:o0.c, tiles, has:seen, sides};
}
/* What a tile painted onto a bed should be edged with: the bed's own edging,
   read off its neighbours of the same kind, colour and level. Without it,
   widening an edged bed drew its steel all the way round (the renderer reads
   one material for the whole outline) while the planting list billed only the
   old tiles; with it the new ground simply joins the bed it was painted onto. */
function edgingInheritedAt(x,y,kind,c){
  const lvl=elevationAt(x,y)||0;
  for (let dx=-1;dx<=1;dx++) for (let dy=-1;dy<=1;dy++){
    if (!dx&&!dy) continue;
    const o=game.terrain[(x+dx)+','+(y+dy)];
    if (!o || o.removed || o.k!==kind || (o.c||'')!==(c||'') || (elevationAt(x+dx,y+dy)||0)!==lvl) continue;
    const e=edgingStyleId(o.e); if (e!=='none') return e;
  }
  return null;
}
/* Linear feet of edging, by material. It counts exactly the edges that DRAW
   — a tile side facing lawn — so the number on the planting list is the
   number of feet you can see, and an edge that becomes interior stops being
   billed the moment it stops being drawn. */
/* EXISTING and PROPOSED (0.9.155): a record carries `ex:true` when it is
   already on the site, so the planting list leaves it off the orders and lists
   it apart, and the plan hatches it. `exWant` filters a tally: undefined counts
   everything, false only what is proposed, true only what is there already. */
function exMatch(r,exWant){ return exWant===undefined || !!(r && r.ex)===exWant; }
function edgingRunFeet(exWant){
  const out={};
  for (const k in game.terrain){
    const t=game.terrain[k]; if (!t || t.removed || !exMatch(t,exWant)) continue;
    const e=edgingStyleId(t.e); if (e==='none') continue;
    const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1);
    const n=edgingSidesAt(x,y);
    if (n) out[e]=(out[e]||0)+n;
  }
  for (const e in out) out[e]=out[e]*TILE_IN/12;
  return out;
}
/* Linear feet of FENCE, by material and height. A tile is one 18in section of
   panel, so unlike a retaining wall there is no contour to trace and no double
   counting to undo: a wall's faces double-count a diagonal step and count a far
   side you only build once, which is why wallRunFeet measures the run instead.
   A fence tile is simply a fence tile.
   GATES are billed separately and as ITEMS, because a gate is a thing you buy
   rather than a length you buy -- and a contiguous run of gate tiles is ONE
   opening (fenceGateSpan), so counting gate tiles would sell three gates to
   somebody who drew one 4 ft one. */
function fenceRunFeet(exWant){
  const out={};
  for (const k in game.fences){
    const f=game.fences[k]; if (!f || f.removed || f.gate || !exMatch(f,exWant)) continue;
    const st=fenceStyleId(f.style);
    const id=st+'|'+fenceHeightFor(st,f.height);
    out[id]=(out[id]||0)+1;
  }
  for (const id in out) out[id]=out[id]*TILE_IN/12;
  return out;
}
/* One entry per OPENING, keyed style|height|spanTiles. Only the leading tile of
   a run bills it -- fenceGateSpan counts the gate tiles either side, so the tile
   with none before it is the one that draws the gate and the one that pays. */
function fenceGateOpenings(exWant){
  const out={};
  for (const k in game.fences){
    const f=game.fences[k]; if (!f || f.removed || !f.gate || !exMatch(f,exWant)) continue;
    const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1);
    const g=fenceGateSpan(x,y,fenceRunAxis(x,y));
    if (g.a) continue;                       // not the leading tile of this opening
    const st=fenceStyleId(f.style);
    const id=st+'|'+fenceHeightFor(st,f.height)+'|'+(g.a+g.b+1);
    out[id]=(out[id]||0)+1;
  }
  return out;
}
function materialPerimeterFt(keys){
  const set=keys instanceof Set?keys:new Set(keys||[]); let edges=0;
  set.forEach(k=>{ const [x,y]=k.split(',').map(Number);
    if (!set.has(`${x-1},${y}`)) edges++;
    if (!set.has(`${x+1},${y}`)) edges++;
    if (!set.has(`${x},${y-1}`)) edges++;
    if (!set.has(`${x},${y+1}`)) edges++;
  });
  return edges*TILE_IN/12;
}
function persistLayerVis(){
  game.dirty=true;
  if (game.inGarden && hasStorage && typeof saveSolo==='function') saveSolo(true);
}
function setLayerVis(key,val,autosave){
  if (!game.layerVis) game.layerVis=defaultLayerVis();
  const next=!!val;
  if (game.layerVis[key]===next) return false;
  game.layerVis[key]=next;
  if (autosave!==false) persistLayerVis();
  return true;
}
const game = {
  inGarden:false,    // a garden is open (menu screens leave it false)
  plants:{},          // "x,y" -> {s:key, d:absDayPlanted, t:ts} or {removed:true,t}
  bulbs:{},           // same shape — the layer under the plants
  terrain:{},         // "x,y" -> {k:'path'|'bed'|'water', t:ts} or {removed:true,t}
  elevation:{},       // "x,y" -> {h:-2..4, t:ts} or {removed:true,t}
  fences:{},          // "x,y" -> {style,height,gate,t} or {removed:true,t}
  lights:{},          // "x,y" -> {type,tone,t} or {removed:true,t}
  firepits:{},        // "x,y" origin -> {style,finish,shape,size,face,t} or {removed:true,t}
  waterFeatures:{},   // "x,y" origin -> {form,finish,face,t} or {removed:true,t}
  supports:{},        // "x,y" origin -> {style,mat,face,t} or {removed:true,t}
  pergolas:{},        // "x,y" -> {mat,height,t} or {removed:true,t} -- a RUN, like a fence
  boulders:{},        // "x,y" origin -> {type,t} or {removed:true,t}
  pets:{},            // "x,y" -> {species,coat,mark,t} or {removed:true,t} — ornament only, never on the plan
  pots:{},            // "x,y" origin -> {style,size,t} or {removed:true,t} — the one thing that makes paving plantable
  seats:{},           // "x,y" origin -> {type,finish,t} or {removed:true,t}
  ornaments:{},       // "x,y" origin -> {kind,finish,face,t} or {removed:true,t}: spheres, feeders, rain barrels
  startTs:Date.now(), elapsedMs:0, dayOffset:0, clockSuspended:false, skipClockHeld:false,
  actX:15, actY:15,                                  // tile the last tap / keyboard action addresses
  house:null,                                        // legacy single-house field; migrated into game.houses on load
  rot:0,                                             // view rotation, 90-degree steps
  siteNorthDeg:0,                                    // true north, degrees clockwise from plot-up; independent of view
  siteNorthPreviewDeg:null,                          // transient dialog preview; never persisted
  plotShape:null,                                    // optional lot-boundary polygon (tile-corner coords); null = full GWxGH rectangle
  hoverTile:null,                                    // pointer/armed tile for placement ghosts
  focusPlantKey:null,                                // plant card focus, used for shrub footprint outlines
  focusTile:null,                                    // [x,y] the open plant card describes; ringed on the ground, transient
  savedView:null,                                    // {x,y,z} a loaded garden's saved view, consumed by enterGarden (view.js)
  startHere:null,                                    // {north,dismissed} the new-garden checklist (ui.js); saved as blob.start
  worldId:null, worldName:'My garden',               // current solo save slot
  design:null,                                       // answers {zone,type,nativeRegion,nativeMode,deer,rabbit,squirrel}
  challenge:null,                                    // optional saved daily brief, self-review and completion
  drift:false,                                       // plant in clusters, Oudolf style
  matrix:false,                                      // scatter at real spacing across a painted region (flows around what's there)
  woodySize:1,                                       // where along a tree's/shrub's sizes the brush plants: 0 smallest, 1 mature (woodySizeChoices)
  freePlanting:false,                                // herbaceous plants can sit off the tile center
  closePlanting:false,                               // perennials at twice the catalog's density (CLOSE_PLANTING)
  edgeStyle:'organic',                               // terrain edge look: organic (smoothed) | formal (crisp tiles)
  eraseMode:'all',                                   // erase: all | plant | bulb | terrain
  buildingEditMode:'add',                            // footprint editor: add | remove | rename
  brushSize:1,                                       // shared paint/erase brush diameter in tiles (BRUSH_SIZES)
  fx:[],                                             // short-lived planting pulses
  tool:'hand', toolVar:null,                         // active canvas tool or species + optional cultivar
  lastBrushTool:null, lastBrushVar:null,             // last placement brush chosen from the catalog
  lastBrushTrayCat:'grasses', lastBrushDrill:null, trayScroll:{}, // where the brush catalog was last browsed
  toolMenu:null,                                     // open flyout on the left canvas toolbar
  sheetState:'half',                                 // mobile palette: collapsed | half | full
  sheetCollapsed:false,                              // legacy alias kept in sync with sheetState
  previewMode:'established',                         // design view: today | established (visual only)
  layerVis:defaultLayerVis(),                         // layer view: visibility + overlays
  layerFocus:'all',                                  // active editable layer: all|perennials|bulbs|woody|landscape
  ruler:null,                                        // tape measure {a:[x,y], b:[x,y]|null}
  underlay:null,                                     // optional calibrated site-photo reference; never part of undo layers
  photoEditing:false,                                // transient editor gesture mode; never persisted
  underlayCalibration:null,                          // transient two-point calibration; never persisted
  sel:null,                                          // committed selection rect {x0,y0,x1,y1} (world tiles, inclusive)
  selItems:null,                                     // payload the selection owns (snapshotted at marquee time)
  selMode:'move',                                    // selection drag intent: 'move' | 'copy'
  fillMode:false,                                    // bucket-fill: tap floods a connected same-material region
  shrubFx:[],                                        // short-lived footprint pulses naming the shrub a placement crowds
  houses:[],                                         // placed houses (multiple allowed); each {x,y,w,h,wall,roof,sizeFt}
  buildings:[],                                      // design-site footprints: {id,vertices,status,label,wall,roof,t}; independent of placed houses
  schemes:[],                                        // planting schemes over one site plan: [{id,name,t,plants,bulbs}] (see SCHEME_LAYERS)
  schemeActive:null,                                 // id of the scheme whose maps are live in game.plants/game.bulbs
  houseDraft:null,                                   // settings for the next house the House tool places
  buildingDraft:null,                                // unfinished footprint only; never persisted
  buildingStyleDraft:{status:'existing',label:'House',edge:'#8a7a60',fill:'#9a5f3a'},
  fenceDraft:{style:'black',height:4,gate:false},    // settings for the next fence/gate tile
  lightDraft:{type:'path',tone:'warm'},               // settings for the next lighting tile
  firepitDraft:{style:'stone',finish:'fieldstone',shape:'round',size:'round36',face:0}, // the next fire pit placed
  waterFeatureDraft:{form:'birdbath',finish:'stone',face:0}, // settings for the next water feature
  supportDraft:{style:'obelisk',mat:'timber',face:0}, // settings for the next vertical support
  boulderDraft:{type:'round1'},                        // settings for the next boulder footprint
  petDraft:{species:'cat',coat:'marmalade',mark:'solid'}, // settings for the next garden pet
  potDraft:{style:'terracotta',size:'p18'},          // settings for the next container
  seatDraft:{type:'bench4',finish:'teak'},           // settings for the next seat
  ornamentDraft:{kind:'sphere',finish:'granite',face:0}, // settings for the next garden ornament
  wallDraft:'drystone',                              // material the wall brush paints onto a terrace face
  terraceDraft:{h:3,w:'drystone',top:'bed'},        // the height, facing and top the next terrace is built with
  bermDraft:{h:3},                                   // the height (or a swale's depth) the next berm is laid to
  edgingDraft:'steel',                               // material the edging brush paints onto a bed or path edge
  crossingDraft:'stepping',                          // what the Crossing tool lays over water (CROSSING_TYPES)
  surveyDraft:'existing',                            // what the Existing tool marks: 'existing' or 'proposed'
  surveyLayer:'all',                                 // and which things: 'all', 'plants' or 'land'
  pathColor:'warm',                                  // selected path swatch for new/repainted paths
  bedStyle:'soil',                                   // selected bed material for new/repainted beds
  waterStyle:'pond',                                 // selected water swatch for ponds/rivers/lakes
  lawnStyle:'meadow',                                // selected lawn surface; 'mown' lifts the record
  trayCat:'grasses',                                 // active tool-tray category
  filters:{zone:null, nativeRegion:'north-america', nativeMode:'any', deer:false, rabbit:false, squirrel:false}, // palette filters, persisted
  // Garden rules above stay separate from these reversible catalog lenses.
  // `source` is recommended | all | favorites | palette; a palette id only
  // matters when source==='palette'.  The rest restores per-garden browsing
  // context without ever changing what is legal to plant in that garden.
  discovery:{source:'recommended', collectionId:null, category:null, returnCategory:null, query:'', colorFamilies:[], bloomSeasons:[], light:[], moisture:[], limit:36, filterOpen:false},
  pausedAt:0,
  lastDay:-1, dirty:false,
  rev:0,              // edit revision — bumped by every model mutation (see setTile/clearTile); undo watches it
  groundRev:0,         // ground render cache revision: terrain, elevation, houses, or plot-size state changed
  terrainRev:0,        // organic terrain-region cache revision: terrain map changed
  sceneRev:0,          // renderer scene-list revision: an entity moved/appeared/vanished (NOT terrain — see LAYER_CACHES)
  plantsRev:0,         // plants-map revision: the shade map and the shrub index track trees/shrubs only
  potsRev:0,           // pots-map revision: the pot tile index (potIndex) rebuilds on change, not on every scene edit
  pergolasRev:0,       // pergolas-map revision: the derived frames (pergolaRegions) rebuild on change, not on every scene edit
  shadeRev:0,          // "something unclassified may cast shade" — only the unknown-layer fallback bumps it
  plotRev:0,           // plot-shape mask revision: bumped by setPlotShape/setWorldSize; onPlot mask rebuilds on change
};
// The mutable layers a garden is made of, enumerated once so undo and
// save/load iterate this list instead of hand-listing every layer in six
// different places (a missed entry was a recurring bug — see the reverted
// `game.stock`). `array` marks the house/building lists (the rest are "x,y"
// maps); `GAME_MAPS` is the keyed subset that load shifts.
const GAME_LAYERS=[
  {k:'plants'},
  {k:'bulbs'},
  {k:'terrain'},
  {k:'elevation'},
  {k:'fences'},
  {k:'lights'},
  {k:'firepits'},
  {k:'waterFeatures'},
  {k:'supports'},
  {k:'pergolas'},
  {k:'boulders'},
  {k:'pets'},
  {k:'pots'},
  {k:'seats'},
  {k:'ornaments'},
  {k:'houses', array:true},
  {k:'buildings', array:true},
];
const GAME_MAPS=GAME_LAYERS.filter(L=>!L.array);
/* ---------- planting schemes: several plantings over one site plan ----------
   A scheme owns only SCHEME_LAYERS.  Every other layer in GAME_LAYERS is the
   shared site plan, so switching schemes leaves terrain/elevation/hardscape/
   houses untouched — which is what keeps a switch cheap: the ground bake and
   terrainLoopCache stay valid, and sceneStale() catches the swap by map
   identity, so a switch costs exactly one buildScene().  That is also why
   terrain is deliberately NOT per-scheme: it would invalidate the two most
   expensive caches in the renderer on every comparison.

   ONE invariant, mirrored in the save blob: the ACTIVE scheme's maps live in
   game.plants/game.bulbs and NEVER in its list entry (which holds null).
   stashActiveScheme() is the only thing that copies them back.  Runtime always
   holds at least one scheme; storage omits the key entirely below two, so
   single-scheme gardens save exactly as they always have. */
const SCHEME_LAYERS=['plants','bulbs'];
const MAX_SCHEMES=6;
function newSchemeId(){ return newId('sc'); }
function schemeList(){ return Array.isArray(game.schemes)?game.schemes:(game.schemes=[]); }
function schemeCount(){ return schemeList().length; }
function multiScheme(){ return schemeCount()>1; }
function activeSchemeIndex(){ return schemeList().findIndex(s=>s.id===game.schemeActive); }
function activeScheme(){ const i=activeSchemeIndex(); return i<0?null:game.schemes[i]; }
function schemeById(id){ return schemeList().find(s=>s.id===id)||null; }
function activeSchemeName(){ const s=activeScheme(); return s?s.name:'Planting 1'; }
/* "Planting N" where N is where it will stand in the list, or the next number
   past that which is free. It was the lowest number no scheme was called, so a
   garden of Planting 1-3 and one renamed scheme made its fifth "Planting 4",
   and the chip, which shows the position, said 5 beside it. */
function nextSchemeName(){
  const used=new Set(schemeList().map(s=>s.name));
  for (let n=schemeCount()+1;;n++){ const nm='Planting '+n; if (!used.has(nm)) return nm; }
}
function ensureSchemes(){
  const list=schemeList();
  if (!list.length){
    list.push({id:newSchemeId(), name:'Planting 1', t:Date.now(), plants:null, bulbs:null});
    game.schemeActive=list[0].id;
  }
  // the active entry must exist and must not hold maps (they're live in game.*)
  const act=schemeById(game.schemeActive) ? game.schemeActive : (game.schemeActive=list[0].id, list[0].id);
  const s=schemeById(act); if (s) for (const k of SCHEME_LAYERS) s[k]=null;
}
// Copy the live maps into the active scheme's entry. The ONLY writer of a
// scheme's stored maps — everything else in the app reads game.plants/bulbs.
function stashActiveScheme(){
  const s=activeScheme(); if (!s) return;
  for (const k of SCHEME_LAYERS) s[k]=game[k];
}
/* Switch schemes. Deliberately does NOT markGroundChanged(): shared layers did
   not move, so the ground bake and terrain region trace stay valid. */
function activateScheme(id){
  const next=schemeById(id);
  if (!next || id===game.schemeActive) return false;
  stashActiveScheme();
  game.schemeActive=id;
  for (const k of SCHEME_LAYERS){ game[k]=next[k]||{}; next[k]=null; }
  markModelChanged();
  return true;
}
// Single write paths for the layer maps, so the bookkeeping every edit needs —
// mark dirty for the renderer + bump the edit revision undo watches — can't be
// forgotten at a call site. Ground-cache revisions are narrower than game.rev:
// planting should not rebake terrain, but terrain/elevation/houses should.
// setTile stores a value; clearTile writes the {removed} tombstone the erase
// path expects and save-time compaction strips.
function markModelChanged(){
  game.dirty=true; game.rev++;
  if (game.inGarden && typeof requestGardenAutosave==='function') requestGardenAutosave();
}
/* ---------- ground damage: which tiles changed since the last bake ----------
   A brush drag changes the ground on every frame it paints a tile. The renderer
   throttles that (GROUND_EDIT_SETTLE), covers the not-yet-baked tiles with a
   transient overlay, and repaints only what changed (groundEditRect) — but only
   when it knows WHICH tiles those are.

   So the contract is: name the tile you touched and you can be deferred;
   say nothing and you force a full authoritative bake. Undo, load, plot
   reshape, elevation and houses all take the second path deliberately —
   elevation because `drawElevationSides` reads its neighbours and the sides are
   drawn in back-to-front tile order, which a partial overlay cannot reproduce.

   The overlay reads live model state per frame, so the SET can never go stale,
   only grow: a tile painted and then erased inside one window redraws as
   whatever it is now. */
let groundDamage=new Set(), groundDamageFull=false;
/* Named for the throttle's sake, but reaching further than the named tiles: an
   undo that moved elevation. The bake must not treat those tiles as all it needs
   to repaint (groundEditBox). */
let groundDamageBroad=false;
function clearGroundDamage(){ groundDamage.clear(); groundDamageFull=false; groundDamageBroad=false; }
function markGroundChanged(opts){
  game.groundRev++;
  if (opts && opts.terrain) game.terrainRev++;
  if (opts && opts.tile!==undefined && opts.tile!==null) groundDamage.add(opts.tile);
  else groundDamageFull=true;
}
/* Which render caches a layer's edits invalidate.
     scene  — the renderer's persistent depth-sorted entity list (renderer.js)
     plants — the shade map + the shrub index, which track trees/shrubs only
     trace  — the organic terrain-region cache (implies ground)
     ground — the baked ground layer
   These are all narrower than `game.rev`, which every mutation bumps. That is
   right for undo and for "is the model dirty" and wrong for the render caches:
   the ground bake ignores plants, the shade map only sees trees, and the scene
   list holds no terrain at all — yet all three were keyed on game.rev, so
   painting ONE path tile rebuilt every one of them. Measured on a quarter acre
   (69x69, 1486 plants) that was 6.4ms per frame of pure waste for the whole
   length of a brush drag, on top of the ground rebake.

   Note elevation DOES bump `scene`, even though nothing in the scene list is
   elevation-shaped: `screenOf` lifts by elevation, and hedge/bamboo records
   bake neighbour offsets in SCREEN space (plantRenderDetail), so a raised tile
   moves them. Depth is elevation-free (viewDepth), so the sort is safe either
   way. Terrain is the hot path — painting path/bed/water — and it is genuinely
   scene-independent, which is where the win is.

   A layer NOT in this table invalidates everything, so adding a layer is
   correct by default and only gets cheaper once deliberately classified. */
const LAYER_CACHES={
  plants:    {scene:1, plants:1},
  bulbs:     {scene:1},
  terrain:   {trace:1},
  elevation: {trace:1, scene:1},
  fences:    {scene:1},
  lights:    {scene:1},
  firepits:  {scene:1},
  waterFeatures: {scene:1},   // one sprite in the depth pass, like a fire pit
  /* A support carries `plants` as well as `scene`: climberRenderDetail reads it
     for every vine, so adding or lifting one changes how the PLANTS on it draw.
     Classified `scene` alone, a climber would keep its old shape until some
     unrelated edit rebuilt the scene. */
  supports:      {scene:1, plants:1},
  /* One sprite a tile in the depth pass. Note this table's own warning names a
     pergola as the example of a layer that must not silently leave the SHADE
     map stale -- leaving `shade` out is the deliberate statement that it does
     not shade, which is true today: ensureShadeMap walks treeIndex() and a tree
     is the only thing in this app that casts any. A pergola that shaded would
     be a new feature, not a missing flag. `plants` because its posts are where
     a climber may stand (supportAt); `pergolas` names the revision the derived
     frames are cached on, the pots rule: keyed on sceneRev they would rebuild
     on every stamp of a planting drag. */
  pergolas:      {scene:1, plants:1, pergolas:1},
  boulders:  {scene:1},
  pets:      {scene:1},   // one sprite in the depth pass; no ground, shade or spacing effect
  /* `pots` names its own revision for the same reason `plants` does: potIndex()
     answers "is this tile potted" for EVERY drawn plant on every frame, and
     keying it on sceneRev would rebuild it on every stamp of a planting drag —
     an unrelated edit paying for a cache it cannot have invalidated. */
  pots:      {scene:1, pots:1},   // the vessel is one sprite; its plant is an ordinary plant on the same tile
  seats:     {scene:1},
  ornaments: {scene:1},   // one sprite in the depth pass, like a seat
  /* Both structure layers carry `trace`, not merely `ground`, because a wall is
     now part of the organic edge classification: isLawnTile refuses a house or
     building tile, so terrainUnitEdges asks about them and the region cache has
     to be retraced when one appears, moves or is erased. Classified cheap, a
     footprint drawn against an existing bed would leave that bed's arcs soft
     until the next unrelated terrain edit — the fix would look like it had not
     worked. `trace` implies ground, so houses no longer name it separately. */
  houses:    {scene:1, trace:1},
  buildings: {scene:1, trace:1},
};
/* A per-LAYER edit counter, for the caches that only one layer can move (the
   structure footprint indexes in commands.js). sceneRev is the wrong key for
   those: a planting drag bumps it on every stamp, and a bench cannot have moved.
   Monotonic and never reset; a wholesale swap (load, undo, new garden) is
   caught by map identity, as potIndex does. */
const LAYER_REV=Object.create(null);
/* ---------- which planted tiles changed since the scene list was built ----------
   The renderer's scene list (buildScene) was rebuilt in full after ANY edit to a
   layer it holds, and it holds every plant: a record apiece with its depth, its
   cull box, its draw point and the fixed parts of its sprite key. On a 350-plant
   garden that is 2.3ms and nobody notices. On a 4,750-plant one it measured
   18-25ms on a desktop, per stamped tile, so a planting drag ran at 15 frames a
   second: the bigger the garden grew, the slower every plant went in.
   A perennial or a bulb going in or coming out changes one record and nothing
   else in that list. So setTile and clearTile name the tile here, and the
   renderer puts that one record in or takes it out (sceneApplyEdits). `base` is
   the scene revision the list starts from and `n` how many located edits have
   been counted since; an edit to any other scene layer, or a direct sceneRev
   bump, leaves base+n behind game.sceneRev, and the renderer rebuilds in full,
   as it does for a tree, a shrub or a climber, whose neighbours and shade
   depend on them. `fresh` says the key is new to its map: a full build draws
   plants of equal depth in the map's key order, and a new key goes last. */
const SCENE_EDITS={list:[], base:0, n:0, CAP:64};
function noteSceneEdit(layer,key,fresh){
  const E=SCENE_EDITS;
  if (E.base+E.n!==game.sceneRev){ E.list.length=0; E.base=game.sceneRev; E.n=0; }   // an unlocated change came between
  if (E.list.length<=E.CAP) E.list.push({layer,key,fresh:!!fresh});
  E.n++;
}
function resetSceneEdits(){ SCENE_EDITS.list.length=0; SCENE_EDITS.base=game.sceneRev; SCENE_EDITS.n=0; }
// is this plant record a live tree or shrub: the only kinds the tree and shrub indexes hold
function plantRecWoody(p){ return !!p && !p.removed && isWoodyDef(plantDef(p.s,p.v)); }
// is this terrain record water (a tombstone or nothing is not)
function terrainRecWater(t){ return !!t && !t.removed && t.k==='water'; }
function markLayerCacheChanged(layer,key,was){
  LAYER_REV[layer]=(LAYER_REV[layer]||0)+1;
  /* Terrain is not the scene's business, with one exception. A perennial's
     record says whether its tile is ground (plantTileGnd, renderer.js: in a
     garden planted close that is the tile that draws two or three clumps), and
     water is not ground. So water put under a plant that stands in it, or
     taken from under one, moves the scene; every other terrain edit, lawn laid
     over a planting included, leaves it be. */
  if (layer==='terrain' && was && key!==undefined && terrainRecWater(was.old)!==terrainRecWater(game.terrain[key])){
    const p=game.plants[key]; if (p && !p.removed) game.sceneRev++;
  }
  const c=LAYER_CACHES[layer] || {scene:1, plants:1, trace:1, pots:1, pergolas:1, shade:1};   // unknown layer: assume the worst
  if (c.scene){
    if (was && (layer==='plants' || layer==='bulbs')) noteSceneEdit(layer,key,was.fresh);
    game.sceneRev++;
  }
  /* plantsRev is what the tree index and the shrub index are kept on, and each
     rescans the whole planting when it moves: 1.5ms apiece on a 4,750-plant
     garden, for every perennial planted. Neither holds anything but trees and
     shrubs, so an edit that neither removes nor adds one leaves it alone. */
  if (c.plants && !(layer==='plants' && was && !plantRecWoody(was.old) && !plantRecWoody(game.plants[key]))) game.plantsRev++;
  if (c.pots) game.potsRev++;
  if (c.pergolas) game.pergolasRev++;
  /* `shade` means "this edit may have changed the shade map by a route the tree
     index cannot see". No classified layer sets it — the shade map is keyed on
     a signature of the TREES, and every layer in the table above is either not
     a plant or is covered by that signature. It exists for the unclassified
     fallback: a layer nobody has thought about yet might cast shade (a pergola,
     an awning), and a new layer must be safe by default. */
  if (c.shade) game.shadeRev++;
  // elevation splits organic terrain regions (a raised bed is its own terrace
  // blob), so elevation edits retrace the region cache along with terrain edits.
  // Only `terrain` names its tile: elevation deliberately forces a full bake
  // (see the ground-damage note above).
  if (c.trace) markGroundChanged({terrain:true, tile: layer==='terrain'?key:undefined});
  else if (c.ground) markGroundChanged();
  if (layer==='terrain' && key!=null) noteCrossingDamage(key);
}
/* A crossing's look depends on its whole DECK (which way it spans, where its
   ends land), so an edit beside one repaints every tile of the decks it touches,
   before and after: the cache still holds the decks as they were until it is
   asked again, so reading it first and then asking gives both. `keys` is one
   tile or a list (an undo restores many at once, in place, and calls this with
   all of them). A garden with no crossing pays one Map lookup and returns. */
function noteCrossingDamage(keys){
  if (!Array.isArray(keys)) keys=[keys];
  const before=crossingRegionCache.at;
  if (!before.size && !keys.some(k=>{ const r=game.terrain&&game.terrain[k]; return r && r.x; })) return;
  const near=k=>{ const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1);
    return [k,(x+1)+','+y,(x-1)+','+y,x+','+(y+1),x+','+(y-1)]; };
  const regs=new Set(), own=new Set(keys);
  for (const k of keys) for (const n of near(k)){ const r=before.get(n); if (r) regs.add(r); }
  const now=crossingRegions().at;
  for (const k of keys) for (const n of near(k)){ const r=now.get(n); if (r) regs.add(r); }
  for (const r of regs) for (const [tx,ty] of r.tiles){ const t=tx+','+ty; if (!own.has(t)) markGroundChanged({terrain:true, tile:t}); }
}
/* The two writers of every keyed layer. They say what was on the tile before
   (`old`) and whether the key is new to the map (`fresh`), which is what lets a
   planting edit be applied to the renderer's caches as one record, not a rebuild
   (noteSceneEdit, and the plantsRev rule above). */
function setTile(layer,key,val){
  const m=game[layer], old=m[key], fresh=old===undefined && !(key in m);
  m[key]=val; markModelChanged(); markLayerCacheChanged(layer,key,{old,fresh});
}
function clearTile(layer,key){
  const m=game[layer], old=m[key], fresh=old===undefined && !(key in m);
  m[key]={removed:true,t:Date.now()}; markModelChanged(); markLayerCacheChanged(layer,key,{old,fresh});
}
function addHouse(h){ game.houses.push(h); markModelChanged(); markLayerCacheChanged('houses'); }
function removeHouseAtIndex(i){
  if (i<0 || i>=game.houses.length) return false;
  game.houses.splice(i,1); markModelChanged(); markLayerCacheChanged('houses');
  return true;
}
// Buildings mutate the array IN PLACE, so sceneStale's identity check cannot
// see them — the scene-list revision is the only signal, and it has to be bumped
// here (houses go through markLayerCacheChanged via addHouse and are covered).
function addBuilding(b){ game.buildings.push(b); markModelChanged(); markLayerCacheChanged('buildings'); }
function removeBuildingAtIndex(i){
  if (i<0 || i>=game.buildings.length) return false;
  game.buildings.splice(i,1); markModelChanged(); markLayerCacheChanged('buildings');
  return true;
}
/* Gardens persist to IndexedDB, device preferences to localStorage (see the
   storage block at the top of io.js for which goes where and why). The async
   signatures sGet/sSet carried from the artifact era are what let that swap
   happen without touching the call sites.

   The probe still asks localStorage first because it is synchronous and a
   truthful answer here is worth more than a precise one — but a browser that
   blocks localStorage while allowing IndexedDB can still keep a garden, so it
   falls through rather than declaring the session unsaveable. */
const hasStorage = (()=>{
  try{ localStorage.setItem('hortus:probe','1');
    localStorage.removeItem('hortus:probe'); return true; }
  catch(e){ try{ return !!window.indexedDB; }catch(_){ return false; } }
})();

function clockActive(){ return !!(game.inGarden && !game.pausedAt && !game.clockSuspended && !game.skipClockHeld); }
function elapsedGameMs(){
  const base=game.elapsedMs||0;
  return base + (clockActive() ? Math.max(0, Date.now()-game.startTs) : 0);
}
function saveStartTs(){ return Date.now()-elapsedGameMs(); } // legacy field; elapsedMs is authoritative now
function absDay(){ return Math.floor(elapsedGameMs()/DAY_MS) + game.dayOffset; }
function calClock(){
  const ms=elapsedGameMs(), d=absDay(), year=Math.floor(d/(DAYS_PER_SEASON*4))+1;
  const sIdx=Math.floor(d/DAYS_PER_SEASON)%4;
  return {day:d%DAYS_PER_SEASON+1, season:SEASONS[sIdx], year,
          frac:(ms%DAY_MS)/DAY_MS};
}
/* ---------- phenology: how perennials actually behave ----------
   A plant's drawn size = establishment x seasonal envelope.

   Establishment counts only growing days (winter doesn't tick), so a
   plant put in the ground in January sits as a nub until spring.

   The envelope is the perennial year: everything is cut back to the
   crown when spring arrives, regrows on its own schedule (cool-season
   plants first, warm-season prairie grasses last), stands full through
   fall, and holds as dead structure all winter — the Oudolf point. */
const YEAR_DAYS = DAYS_PER_SEASON*4;
const PHEN = { cool:{w:0,f:14}, mid:{w:4,f:24}, warm:{w:7,f:28} }; // wake/full, in days into the year
function winterDaysBefore(d){ // winter days in [0,d); works for negative d
  const y=Math.floor(d/YEAR_DAYS), r=d-y*YEAR_DAYS;
  return y*DAYS_PER_SEASON + Math.max(0, r-(YEAR_DAYS-DAYS_PER_SEASON));
}
function growingDays(d0,d1){
  return (d1-d0)-(winterDaysBefore(d1)-winterDaysBefore(d0));
}
function plantEstab(p){ // perennials: 10 growing days; woody: grow years, or the size chosen
  const z=fixedWoodySize(p); if (z>=0) return z;
  const P=PLANTS[p.s]||{};
  const horizon=P.grow ? P.grow*(YEAR_DAYS-DAYS_PER_SEASON) : 10;
  return Math.max(0, Math.min(1, growingDays(p.d, absDay())/horizon));
}
/* A plant that keeps its leaves through winter has nothing to cut back in spring, so it
   stands at full size all year instead of dropping to 12% on the first day of Spring.
   It is read off the record: an authored evergreen role, or a Winter foliage colour that
   is still green, which the semi-evergreen sedges and ferns are. One colour test per
   species, then a Map lookup, since this runs for every plant drawn in Today view. */
const HOLDS_LEAVES=new Map();
function holdsWinterLeaves(key){
  let v=HOLDS_LEAVES.get(key);
  if (v===undefined){
    const P=PLANTS[key], W=P&&P.sea&&P.sea.Winter&&P.sea.Winter.fol, c=W?hexHsl(W):null;
    v=!!P && ((P.roles||[]).includes('evergreen') || !!(c && c.h>=60 && c.h<=170 && c.s>=0.12));
    HOLDS_LEAVES.set(key,v);
  }
  return v;
}
/* A few herbaceous-typed plants keep a top that lasts for years whatever colour their
   winter leaves are drawn in: yuccas, agaves, sotols and hesperaloes are evergreen
   rosettes in grey and blue-greens the colour test above cannot read, and ocotillo's
   canes are wood. The record says so with noCutback, and they stand at full size all
   year. A new planting still grows in over its establishment days. */
function seasonEnvelope(key){
  const P=PLANTS[key];
  if ((P&&P.noCutback) || holdsWinterLeaves(key)) return 1;
  const ydf=(((absDay()%YEAR_DAYS)+YEAR_DAYS)%YEAR_DAYS)+calClock().frac;
  if (ydf>=YEAR_DAYS-DAYS_PER_SEASON) return 1;      // winter: structure stands
  const g=PHEN[(PLANTS[key]&&PLANTS[key].phen)||'mid'];
  if (ydf<g.w) return 0.12;                          // still at the crown
  if (ydf>=g.f) return 1;
  const t=(ydf-g.w)/(g.f-g.w);
  return 0.12+0.88*t*t*(3-2*t);                      // smoothstep up
}
function bulbEnvelope(key){ // spring ephemerals by default; onions can carry summer/fall bulbs
  const ydf=(((absDay()%YEAR_DAYS)+YEAR_DAYS)%YEAR_DAYS)+calClock().frac;
  const P=PLANTS[key]||{};
  if (P.bulbSeason==='summer'){
    if (ydf<12) return 0;
    if (ydf<18) return (ydf-12)/6;
    if (ydf<48) return 1;
    if (ydf<56) return Math.max(0,(56-ydf)/8);
    return 0;
  }
  if (P.bulbSeason==='fall'){
    // Colchicum and ivy-leaved cyclamen flower in fall but carry a separate
    // spring leaf season. Only taxa that author winterFoliage remain above
    // ground between those phases.
    if (P.springFoliage && ydf<DAYS_PER_SEASON){
      if (ydf<10) return 1;
      return Math.max(0,(DAYS_PER_SEASON-ydf)/6);
    }
    if (ydf<24) return 0;
    if (ydf<32) return (ydf-24)/8;
    if (ydf<YEAR_DAYS-DAYS_PER_SEASON) return 1;
    return P.winterFoliage ? 1 : 0;
  }
  if (ydf>=DAYS_PER_SEASON) return 0;          // underground from summer on
  if (ydf<1.5) return ydf/1.5;
  if (ydf<10) return 1;
  return Math.max(0,(DAYS_PER_SEASON-1-ydf)/5); // foliage yellows away
}
/* What the YEAR does to a plant that is grown in, as a share of its full size:
   a perennial's spring cutback and regrowth (seasonEnvelope), a bulb coming up
   and going under (bulbEnvelope), and nothing at all for a tree or shrub. */
function seasonGrowth(key){
  const P=PLANTS[key];
  if (isWoodyDef(P)) return 1;             // woody: no cutback
  if (P && P.type==='bulb') return bulbEnvelope(key);
  return seasonEnvelope(key);
}
function plantGrowth(p){ return plantEstab(p)*seasonGrowth(p.s); }
function establishedPreviewActive(){
  return game.previewMode==='established';
}
/* How big a plant is drawn in the view the gardener has chosen.
   Today: how established it really is, times what the year is doing to it.
   Established: what the year is doing to it, as if it were grown in (0.9.196).
   Established used to be a flat 1, the design at full summer size wearing each
   season's colours. So the default view had no spring: on March 1 every
   perennial stood full size, where a real one has been cut to its crown, and
   the bulbs that carry a garden through April were drawn under three feet of
   foliage. A design is judged across the year, and how it comes up is part of
   that. Now the two views differ by establishment alone: Established is Today
   with every plant grown in. It is still not a clock: it changes nothing but
   the drawing.
   A new garden opens in late summer for this reason (NEW_GARDEN_DAY). */
function displayPlantGrowth(p){
  const z=fixedWoodySize(p); if (z>=0) return treeDrawGrowthOf(p,z);     // a tree or shrub at the size chosen
  return treeDrawGrowthOf(p, establishedPreviewActive() ? seasonGrowth(p.s) : plantGrowth(p));
}
/* A tree's growth as its DRAWING takes it (treeDrawGrowth, core.js): the same
   number for anything else, and for a tree under 30 ft. */
function treeDrawGrowthOf(p,g){
  const P=PLANTS[p.s];
  return P && P.type==='tree' ? treeDrawGrowth(plantDef(p.s,p.v||null),g) : g;
}
/* The day of the year a new garden opens on: the first on which every
   herbaceous plant stands at its full size, late summer. It was day 0, March 1,
   which was harmless while Established drew full size and would now greet a
   gardener with a cut-back crown for everything planted. Planting at full size
   and watching it die back and come up again is the better order anyway. */
const NEW_GARDEN_DAY = Math.max(PHEN.cool.f, PHEN.mid.f, PHEN.warm.f);
function matureWoodyDraft(key,v){ return woodyDraft(key,v,1); }
/* A tree or shrub at the size the gardener chose (0.9.221). */
function woodyDraft(key,v,sz){
  const def=plantDef(key,v), p={s:key,d:woodyPlantedDay(def,sz),t:0};
  if (v) p.v=v;
  if (isWoodyDef(def)) p.sz=Math.max(0,Math.min(1,+sz||0));
  return p;
}
/* A TREE OR SHRUB IS PLANTED AT A SIZE AND STAYS IT (0.9.221). `sz` on its
   record is its growth, 0..1, which is what plantEstab answers for it, worked
   out from the height chosen through the drawing's own sapling floor
   (woodySizeFromFt). The clock does not grow it. A design is judged at the size
   it is drawn, and a tree that grew a little at every Skip made checking the
   bloom year by year a moving target; somebody drawing their own yard has a
   10 ft serviceberry, not one that will be 20 ft by the time they have looked
   at four springs. The shade it casts, its footprint, its plan circle and its
   card all follow the size, in both views: Today and Established differ by the
   herbaceous plants' establishment alone now.
   A record without one (an older save before it is opened, a hand-made test
   record) still establishes by the clock, as it always did; opening a garden
   gives every tree and shrub the size it is drawn at (freezeWoodySizes).
   `d` is still backdated by the years that size stands for, so an older build
   reading the save draws it near that size and grows it on from there. */
function fixedWoodySize(p){
  const z=p&&p.sz;
  if (typeof z!=='number' || !(z>=0 && z<=1)) return -1;
  const P=PLANTS[p.s];
  return P && (P.type==='tree' || P.type==='shrub') ? z : -1;
}
function woodyPlantedDay(def,sz){
  if (!isWoodyDef(def)) return absDay();
  if (sz==='mature') sz=1;                        // the old age words, from a dev tool
  else if (sz==='young') sz=0.5;
  const z=Math.max(0,Math.min(1,+sz||0));
  return absDay() - Math.round(z*(def.grow||5))*YEAR_DAYS;
}
/* The drawing stands a tree at 0.12 of its mature height the day it is planted
   and a shrub at 0.25 (drawPlant's sapling floor, plantHFactor), then grows the
   rest in proportion. So a height is a size through that floor, both ways. */
function woodyMatureFt(def){ return Math.max(1,(def.heightIn||def.h||60)/12); }
function woodyFloorShare(def){ return isTreeDef(def) ? 0.12 : 0.25; }
function woodySizeFromFt(def,ft){
  const f=woodyFloorShare(def);
  return Math.max(0,Math.min(1,(ft/woodyMatureFt(def)-f)/(1-f)));
}
function woodyFtFromSize(def,sz){
  const f=woodyFloorShare(def);
  return woodyMatureFt(def)*(f+(1-f)*Math.max(0,Math.min(1,sz)));
}
/* The heights a tree or shrub is offered at: what a nursery sells it at, a few
   steps between, and mature. The steps are round numbers in the gardener's own
   units (a ladder of them), spaced about evenly by ratio, so a serviceberry is
   6, 10, 15 and 20 ft and a white oak 11, 20, 30, 50 and 90 ft. Nothing is
   offered below the drawing's sapling floor, and a label is read back off the
   size it stands for, so it says the height that is drawn. */
const WOODY_LADDER_FT=[1,1.5,2,3,4,5,6,8,10,15,20,25,30,40,50,60,80,100,120,150,200];
const WOODY_LADDER_M=[0.3,0.5,0.75,1,1.5,2,2.5,3,4,5,6,8,10,12,15,20,25,30,40,50,60];
function woodySizeChoices(def){
  if (!isWoodyDef(def)) return [];
  const M=woodyMatureFt(def), tree=isTreeDef(def), floor=woodyFloorShare(def)*M;
  const ladder=metricUnits() ? WOODY_LADDER_M.map(m=>m/M_PER_FT) : WOODY_LADDER_FT;
  const near=(ft,lo)=>{ let best=-1, bd=Infinity;
    for (const v of ladder){ if (v<lo || v>=M*0.88) continue;
      const d=Math.abs(Math.log(v/ft)); if (d<bd){ bd=d; best=v; } }
    return best; };
  const want=tree ? Math.min(8,Math.max(3,M*0.3)) : Math.min(3,Math.max(1,M*0.35));
  let lo=near(Math.max(want,floor),floor*0.92);
  if (lo<0) lo=floor;
  const fts=[lo], base=Math.max(lo,floor);       // spaced from the height that is really drawn
  const k=Math.max(1,Math.min(4,Math.round(Math.log(M/base)/Math.log(1.5))));
  for (let i=1;i<k;i++){
    const v=near(base*Math.pow(M/base,i/k),0);
    if (v>0 && v>fts[fts.length-1]*1.15 && v<M/1.15) fts.push(v);
  }
  if (M>fts[fts.length-1]*1.08) fts.push(M); else fts[fts.length-1]=M;
  return fts.map(ft=>{ const sz=ft>=M ? 1 : woodySizeFromFt(def,ft), h=woodyFtFromSize(def,sz);
    return {sz, ft:h, label:fmtFeet(h, metricUnits()||h>=5 ? 0 : 1)}; });
}
/* The brush keeps WHERE along its plant's sizes it is (game.woodySize, 0 the
   smallest, 1 mature), not a height: species differ, and switching from a
   serviceberry to an oak should keep "the second size" rather than "10 ft". */
function woodySizeIndex(choices,pos){
  if (!choices.length) return -1;
  const q=Number.isFinite(pos) ? Math.max(0,Math.min(1,pos)) : 1;
  return Math.round(q*(choices.length-1));
}
function woodyBrushChoice(def){
  const c=woodySizeChoices(def), i=woodySizeIndex(c,game.woodySize);
  return i<0 ? null : c[i];
}
/* Opening a garden saved before sizes existed gives each tree and shrub the
   size it was DRAWN at in the view the garden was saved in, so nothing moves:
   mature under Established, which drew every tree and shrub full grown, and
   its real establishment at the saved clock under Today. Inactive planting
   schemes too. A new record object each time, made before anything has cached
   one. Nothing is marked changed: the next save writes the sizes, and until
   then a reopen at the same saved clock works out the same numbers. */
function freezeWoodySizes(){
  const est=establishedPreviewActive();
  const fix=map=>{ let n=0; if (!map) return 0;
    for (const k in map){ const p=map[k];
      if (!p || p.removed || p.sz!==undefined) continue;
      const P=PLANTS[p.s]; if (!P || !(P.type==='tree' || P.type==='shrub')) continue;
      map[k]=Object.assign({},p,{sz:est ? 1 : Math.round(plantEstab(p)*1000)/1000}); n++;
    }
    return n; };
  let n=fix(game.plants);
  for (const sc of game.schemes||[]) if (sc && sc.plants) n+=fix(sc.plants);
  return n;
}
/* What a placed tree or shrub's card says its size is, and which of its
   choices that is (or -1 between them). */
function woodySizeChoiceAt(choices,sz){
  for (let i=0;i<choices.length;i++) if (Math.abs(choices[i].sz-sz)<0.004) return i;
  return -1;
}
/* the display lens for establishment-derived facts (canopy reach, shade
   washes/stunting, plan circles, footprint styling, the plant card): real
   establishment normally, maturity under the design "Established" preview.
   A tree or shrub at a chosen size is that size in both.
   Placement RULES never read this — legality must not change with a view
   toggle — they use plantEstab via shadeAt/ensureShadeMap(real). */
function effectiveEstab(p){
  const z=fixedWoodySize(p); if (z>=0) return z;
  return establishedPreviewActive() ? 1 : plantEstab(p);
}
function shrubClaimsTile(cx,cy,p,x,y,mature){
  const P=p && p.s ? plantDef(p.s,p.v) : p;
  if (!isShrubDef(P)) return x===cx && y===cy;
  if (x===cx && y===cy) return true;
  const est=p && p.s ? plantEstab(p) : 1;
  const r=woodyRadiusTiles(P)*(mature===false ? Math.max(0.35,est) : 1);
  const dx=Math.abs(x-cx), dy=Math.abs(y-cy), dist=Math.hypot(dx,dy);
  if (dist<=Math.max(0,r-0.36)) return true;
  if (!dx || !dy) return dist<=r+0.001;
  if (dist>r+0.72) return false;
  let hits=0;
  for (const ox of [-0.45,0,0.45]) for (const oy of [-0.45,0,0.45]){
    if (Math.hypot((x+ox)-cx,(y+oy)-cy)<=r+0.001) hits++;
  }
  return hits>=7;
}
function shrubFootprintTiles(cx,cy,p,mature){
  const P=p && p.s ? plantDef(p.s,p.v) : p;
  if (!isShrubDef(P)) return [[cx,cy]];
  const est=p && p.s ? plantEstab(p) : 1;
  const r=woodyRadiusTiles(P)*(mature===false ? Math.max(0.35,est) : 1);
  const reach=Math.ceil(r), tiles=[];
  for (let yy=cy-reach; yy<=cy+reach; yy++) for (let xx=cx-reach; xx<=cx+reach; xx++){
    if (xx<0||yy<0||xx>=GW||yy>=GH) continue;
    if (shrubClaimsTile(cx,cy,p,xx,yy,mature)) tiles.push([xx,yy]);
  }
  if (!tiles.some(([x,y])=>x===cx&&y===cy)) tiles.push([cx,cy]);
  return tiles;
}
function shrubHedgeCompatible(a,b){
  const A=plantDef(a.s,a.v), B=plantDef(b.s,b.v);
  return isShrubDef(A) && isShrubDef(B) &&
    A.group && A.group===B.group &&
    !!(A.look&&A.look.hedge) && !!(B.look&&B.look.hedge);
}
function livePlantKeyAt(x,y){ const k=`${x},${y}`, p=game.plants[k]; return (p&&!p.removed) ? k : null; }
function shrubInfoFromKey(k){
  const p=game.plants[k]; if (!p || p.removed) return null;
  if (!isShrubDef(plantDef(p.s,p.v))) return null;
  const [x,y]=k.split(',').map(Number);
  return {key:k,p,x,y,center:true};
}
/* Which shrub's MATURE SPREAD covers this tile — a shrub several tiles away can
   cover it, which is why this cannot be a map lookup and has to consider every
   shrub in the garden.

   Since 0.9.61 this answers IDENTIFICATION only: tapping the visible edge of a
   big shrub finds it (inspect, Pick, a tap of Erase, the hover ring), and the
   crowding advice below walks the same index. It no longer decides what may be
   placed — a shrub claims its own tile and nothing more (canPlaceShrubAt).

   It used to consider every PLANT in the garden, which is a different thing:
   on a quarter acre that is 1486 plants scanned to consult 26 shrubs, with a
   `k.split(',').map(Number)` allocation each, measured at 0.14ms a call. The
   call sites are the hot ones — once per selected item per frame while a
   selection drags (51ms/frame on a 20x20 marquee), once per disc tile on every
   paint stamp (5.1ms for a 7-wide brush, in the pointer handler), and once per
   frame on hover. Instrumented, the scan was ~97% of the cost of painting
   terrain.

   So index the shrubs alone, with their reach, and reject on the bounding box
   before the exact test. Keyed on plantsRev + the map identity (wholesale swaps
   — load, undo, scheme switch — keep the same revision counter but a new
   object). The radius is establishment-independent at `mature`, so nothing here
   needs to track the day. Measured ~700x on the lookup. */
let shrubIndexCache={rev:-1, ref:null, list:[]};
function shrubIndex(){
  if (shrubIndexCache.rev===game.plantsRev && shrubIndexCache.ref===game.plants) return shrubIndexCache.list;
  const list=[];
  for (const k in game.plants){ const p=game.plants[k];
    if (!p || p.removed) continue;
    const P=plantDef(p.s,p.v); if (!isShrubDef(P)) continue;
    const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1);
    list.push({key:k, p, x, y, reach:Math.ceil(woodyRadiusTiles(P))});
  }
  shrubIndexCache={rev:game.plantsRev, ref:game.plants, list};
  return list;
}
function shrubAt(x,y,opts){
  opts=opts||{};
  const ignore=opts.ignoreKey||null;
  const ignoreKeys=opts.ignoreKeys||null;
  const ignored=k=>k===ignore || !!(ignoreKeys && (ignoreKeys.has ? ignoreKeys.has(k) : ignoreKeys[k]));
  const direct=livePlantKeyAt(x,y);
  if (direct && !ignored(direct)){
    const sh=shrubInfoFromKey(direct);
    if (sh) return sh;
  }
  for (const s of shrubIndex()){
    if (ignored(s.key)) continue;
    if (s.x===x && s.y===y) continue;
    if (Math.abs(x-s.x)>s.reach || Math.abs(y-s.y)>s.reach) continue;
    if (shrubClaimsTile(s.x,s.y,s.p,x,y,true)) return {key:s.key,p:s.p,x:s.x,y:s.y,center:false};
  }
  return null;
}
/* Where a shrub may STAND: its own tile, and nothing about the ground around it.
   That is the tree-trunk rule, and since 0.9.61 shrubs and trees share it.
   Until then a shrub hard-reserved its whole mature spread — perennials, bulbs,
   paths, fences, seats and every other placeable were refused anywhere inside
   it — and gardeners could not see why. The disc came out of the tile lattice
   lumpy (a 3-5 ft shrub blocked the four tiles touching its sides and allowed
   the diagonals between them), it always blocked the MATURE size however young
   the shrub, and the ring drawn for it was three quarters of the blocked
   radius, so a tile that looked empty would not take a coneflower. Planting
   inside the spread is now ADVICE (shrubCrowding); a drag or fill of shrubs
   uses the same advice to space what it lays (shrubAutoSpacing, commands.js).
   Kept as a function because the hover ghost, selection moves and replacement
   all ask it, and it must say what placePlantAt does. */
function canPlaceShrubAt(x,y,np,opts){
  opts=opts||{};
  const P=plantDef(np.s,np.v);
  if (!isShrubDef(P)) return {ok:true};
  const ignore=opts.ignoreKey||null, ignoreKeys=opts.ignoreKeys||null;
  const ignored=k=>k===ignore || !!(ignoreKeys && (ignoreKeys.has ? ignoreKeys.has(k) : ignoreKeys[k]));
  if (!onPlot(x,y)) return {ok:false, reason:'plot'};
  if (siteStructureAt(x,y) || isDoor(x,y)) return {ok:false, reason:'house'};
  if (fenceAt(x,y)) return {ok:false, reason:'fence'};
  if (lightAt(x,y)) return {ok:false, reason:'light'};
  if (firepitAt(x,y)) return {ok:false, reason:'firepit'};
  if (waterFeatureAt(x,y)) return {ok:false, reason:'water feature'};
  if (structureSupportAt(x,y)) return {ok:false, reason:'support'};
  if (boulderAt(x,y)) return {ok:false, reason:'boulder'};
  if (seatAt(x,y)) return {ok:false, reason:'seat'};
  if (ornamentAt(x,y)) return {ok:false, reason:'ornament'};
  const terr=tileTerrain(x,y);
  if ((terr==='path'||terr==='water') && !potAt(x,y)) return {ok:false, reason:terr};
  const k=`${x},${y}`, p=game.plants[k];
  if (p && !p.removed && !ignored(k)) return {ok:false, reason:'plant'};
  return {ok:true};
}
/* A tree or shrub stands on its own tile, so a bulb on THAT tile is lost when
   one is planted there. Bulbs anywhere else in a shrub's spread stay: spring
   bulbs under a deciduous shrub are a textbook pairing, up and flowering before
   the shrub leafs out. (Planting a shrub used to clear every bulb inside its
   whole mature spread, silently.) */
function clearBulbUnderStem(x,y,removedKeys){
  const k=`${x},${y}`, b=game.bulbs[k];
  if (!b || b.removed) return 0;
  clearTile('bulbs',k); if (removedKeys) removedKeys.add(k);
  return 1;
}
/* Crowding: two plants standing closer than the average of their on-centre
   spacings, at least one of them a shrub. That is the designer's rule for
   spacing two different plants, and the one trees already use
   (nearestTreeCrowder), so a shrub and a tree warn by one idea; measured, a
   shrub's `space` is a median 0.83 of its spread, so this is "their mature
   spreads overlap" rather than "it is somewhere in the shrub's disc".
   It is ADVICE (PLANT_PLACEMENT_POLICY.shrubSpacing): a tap places anyway and
   says so, and only a drag or fill of SHRUBS uses it to space what it lays.
   Out of it: trees (what a tree does to the plants under it is shade, which has
   its own rule), bulbs (under a deciduous shrub they are a pairing, not a
   conflict), climbers (they stand on a support), and anything in a pot (the pot
   lifts it out of the ground rules). Hedge shrubs of one hedge are meant to
   touch, so they never crowd each other. */
function crowdingPlantDef(P){ return !!P && P.type!=='bulb' && P.type!=='vine' && !isTreeDef(P); }
function crowdingWantTiles(A,B){ return (treeSpacingTiles(A)+treeSpacingTiles(B))/2; }
let crowdHerbSpaceCache=0;
// the widest on-centre spacing any non-shrub that crowds can have, in tiles —
// how far a shrub being placed has to look for the plants it will crowd
function crowdHerbSpaceMax(){
  if (crowdHerbSpaceCache) return crowdHerbSpaceCache;
  let m=1;
  for (const s of PLANT_KEYS){
    for (const v of [null,...Object.keys(PLANTS[s].cv||{})]){
      const P=plantDef(s,v||undefined);
      if (crowdingPlantDef(P) && !isShrubDef(P)) m=Math.max(m,treeSpacingTiles(P));
    }
  }
  return crowdHerbSpaceCache=m;
}
/* For a plant `ref` ({s,v}) at (x,y): the nearest shrub crowding it (or, for a
   shrub, the nearest OTHER shrub it crowds), and for a shrub the keys of the
   ground-layer plants it will crowd as it fills in. null when there is none.
   `ignoreKey` is the plant's own record, when it has one. */
function shrubCrowding(x,y,ref,ignoreKey){
  const def=ref && plantDef(ref.s,ref.v);
  if (!crowdingPlantDef(def) || potAt(x,y)) return null;
  const me=isShrubDef(def), own=`${x},${y}`;
  let shrub=null;
  for (const s of shrubIndex()){
    if (s.key===ignoreKey || s.key===own || potAt(s.x,s.y)) continue;
    if (me && shrubHedgeCompatible(ref,s.p)) continue;
    const dist=Math.hypot(s.x-x,s.y-y), want=crowdingWantTiles(def,plantDef(s.p.s,s.p.v));
    if (dist<want && (!shrub || dist<shrub.dist)) shrub={key:s.key,x:s.x,y:s.y,p:s.p,dist,wantTiles:want};
  }
  const plants=[];
  if (me){
    const R=Math.ceil((treeSpacingTiles(def)+crowdHerbSpaceMax())/2);
    for (let yy=Math.max(0,y-R); yy<=Math.min(GH-1,y+R); yy++){
      for (let xx=Math.max(0,x-R); xx<=Math.min(GW-1,x+R); xx++){
        const k=`${xx},${yy}`; if (k===own || k===ignoreKey) continue;
        const p=game.plants[k]; if (!p || p.removed) continue;
        const P=plantDef(p.s,p.v); if (!P || isShrubDef(P) || !crowdingPlantDef(P) || potAt(xx,yy)) continue;
        if (Math.hypot(xx-x,yy-y)<crowdingWantTiles(def,P)) plants.push(k);
      }
    }
  }
  return (shrub || plants.length) ? {shrub,plants} : null;
}
function drawShrubFootprint(ctx,W,H,sh,mode,age){
  const p=sh && sh.p;
  if (!p || p.removed) return;
  const est=effectiveEstab(p);   // Established preview: never the "young" dashed style
  const P=plantDef(p.s,p.v), r=woodyRadiusTiles(P);
  let fill='rgba(35,52,31,0.075)', stroke='rgba(239,230,211,0.08)', dash=null, line=1;
  if (mode==='ghost'){
    fill='rgba(218,170,84,0.10)'; stroke='rgba(246,220,156,0.78)'; line=1.7; dash=[7,5];
  } else if (mode==='ghostBlocked'){
    fill='rgba(166,64,48,0.16)'; stroke='rgba(236,118,92,0.86)'; line=1.8; dash=[7,5];
  } else if (mode==='hover'){
    fill='rgba(218,170,84,0.13)'; stroke='rgba(246,220,156,0.72)'; line=1.6;
  } else if (mode==='focus'){
    fill='rgba(224,185,98,0.12)'; stroke='rgba(247,232,176,0.78)'; line=1.7;
  } else if (mode==='pulse'){
    // amber, the warning palette: since 0.9.61 a pulse points at the shrub a
    // placement will be crowded by, which is advice — nothing is refused
    const a=Math.max(0,1-(age||0)/760);
    fill=`rgba(206,150,58,${0.10+0.12*a})`;
    stroke=`rgba(246,204,120,${0.25+0.62*a})`;
    line=1.5+1.8*a;
  } else if (est<0.45){
    fill='rgba(35,52,31,0.045)';
    stroke='rgba(239,230,211,0.12)';
    dash=[4,4];
  }
  ctx.save();
  ctx.lineWidth=line;
  if (dash) ctx.setLineDash(dash);
  const [sx,sy]=screenOf(sh.x,sh.y,W,H), cy=sy+TILE_H/2;
  ctx.beginPath();
  ctx.ellipse(sx,cy,(TILE_W/2)*r*1.06,(TILE_H/2)*r*1.06,0,0,7);
  if (fill){ ctx.fillStyle=fill; ctx.fill(); }
  if (stroke){ ctx.strokeStyle=stroke; ctx.stroke(); }
  if (mode!=='base'){
    ctx.strokeStyle=stroke; ctx.lineWidth=line+0.3;
    ctx.beginPath(); ctx.ellipse(sx,sy+TILE_H/2,10,4,0,0,7); ctx.stroke();
  }
  ctx.restore();
}
function pulseShrubFootprint(hit){
  const key=typeof hit==='string'?hit:(hit&&hit.key);
  if (!key) return;
  game.shrubFx.push({key,t0:performance.now()});
}
/* Annual bloom windows ----------------------------------------------------
   Flower timing used to restart inside every 16-day visual season. That made
   a genuinely long-blooming gaura or salvia fade out at Summer's end and
   begin a second bloom cycle in Fall. `bloomMonths` is already the curated,
   real-world source for the calendar, so turn its consecutive runs into
   year-relative game windows as well. `sea` still supplies seasonal colour;
   it no longer owns the timing clock.

   The optional `bloomWindow:{start,end}` data shape is available for a later,
   finer-grained month contract. Existing catalogue entries need no migration:
   their month runs are continuous windows now.
   `bloomDay` remains the exact day-in-season override for bulbs, onions, and
   other carefully staggered single-season species. */
function bloomMonthPhase(month){ return ((month-3+12)%12)*(YEAR_DAYS/12); }
/* A plant's windows are a pure function of its record, and bloomLevel asks for
   them once per species per frame: the filter, the twelve-slot array and the
   run walk below were rebuilt each time, 17ms a second of it on a garden of many
   species. Kept per definition object, and checked against the three fields it
   reads, so a record whose bloom data is REPLACED (plants.js's BLOOM_MONTHS
   copy, a test's stand-in plant) is answered afresh. Callers only read the
   result; it is shared, so none may write to it. */
const _bloomWindows=new WeakMap();
function bloomWindowsFor(P){
  if (!P) return [];
  if (typeof P!=='object') return computeBloomWindows(P);
  const m=_bloomWindows.get(P);
  if (m && m.months===P.bloomMonths && m.win===P.bloomWindow && m.sea===P.sea) return m.out;
  const out=computeBloomWindows(P);
  _bloomWindows.set(P,{months:P.bloomMonths, win:P.bloomWindow, sea:P.sea, out});
  return out;
}
function computeBloomWindows(P){
  const explicit=P.bloomWindow;
  if (explicit && Number.isFinite(explicit.start) && Number.isFinite(explicit.end)){
    const start=((explicit.start-3+12)%12)*(YEAR_DAYS/12);
    const end=((explicit.end-3+12)%12)*(YEAR_DAYS/12);
    return [[start,end<=start ? end+YEAR_DAYS : end]];
  }
  const months=(P.bloomMonths||[]).filter(m=>Number.isInteger(m)&&m>=1&&m<=12);
  if (months.length){
    const on=Array(12).fill(false); months.forEach(m=>{ on[m-1]=true; });
    if (on.every(Boolean)) return [[0,YEAR_DAYS]];
    const gap=on.findIndex(v=>!v), out=[];
    for (let step=1;step<=12;){
      const i=(gap+step)%12;
      if (!on[i]){ step++; continue; }
      let len=0;
      while (len<12 && on[(i+len)%12]) len++;
      const start=bloomMonthPhase(i+1);
      out.push([start,start+len*(YEAR_DAYS/12)]);
      step+=len;
    }
    return out;
  }
  const on=SEASONS.map(s=>!!(P.sea&&P.sea[s]&&P.sea[s].bloom));
  if (!on.some(Boolean)) return [];
  if (on.every(Boolean)) return [[0,YEAR_DAYS]];
  const gap=on.findIndex(v=>!v), out=[];
  for (let step=1;step<=4;){
    const i=(gap+step)%4;
    if (!on[i]){ step++; continue; }
    let len=0;
    while (len<4 && on[(i+len)%4]) len++;
    out.push([i*DAYS_PER_SEASON,(i+len)*DAYS_PER_SEASON]);
    step+=len;
  }
  return out;
}
function bloomAppearance(P,season){
  const sea=P&&P.sea||{}, here=sea[season]||{};
  if (here.bloom) return here;
  const at=SEASONS.indexOf(season);
  if (at<0) return null;
  for (let d=1;d<SEASONS.length;d++){
    const before=sea[SEASONS[(at-d+SEASONS.length)%SEASONS.length]];
    if (before&&before.bloom) return before;
    const after=sea[SEASONS[(at+d)%SEASONS.length]];
    if (after&&after.bloom) return after;
  }
  return null;
}
// Exact bloomDay entries have a deliberately seasonal performance. The
// adjacent-season colour bridge belongs only to month-window plants.
function bloomAppearanceFor(P,season){
  const here=P&&P.sea&&(P.sea[season]||{});
  return P&&P.bloomDay!==undefined ? (here&&here.bloom?here:null) : bloomAppearance(P,season);
}
function smoothBloom(t){ t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t); }
function bloomWindowLevel(day,start,end){
  let d=day;
  if (end>YEAR_DAYS && d<start) d+=YEAR_DAYS;
  if (d<start || d>end) return 0;
  const span=end-start, rise=Math.min(3,span*0.32), fall=Math.min(4,span*0.34);
  return Math.min(smoothBloom((d-start)/rise),smoothBloom((end-d)/fall));
}
// the day a window's bloom is first full (bloomWindowLevel reaches BLOOM_FULL,
// 0.74 of the way up its rise)
function bloomFullDay(w){ return w[0]+Math.min(3,(w[1]-w[0])*0.32)*0.74; }
/* Within a single, deliberately staggered bloom season, retain the familiar
   rise/peak/fade. Across a month- or season-spanning run, use one annual
   rise/hold/fade instead, so it cannot blink off at a seasonal boundary. */
function bloomLevel(key,variant){
  const P=plantDef(key,variant)||{};
  // the clock is read once: it was read four times a call (absDay and calClock,
  // twice each), and calClock builds an object every time
  const ms=elapsedGameMs(), day=Math.floor(ms/DAY_MS)+game.dayOffset, frac=(ms%DAY_MS)/DAY_MS;
  if (P.bloomDay!==undefined){
    const seasonDay=(((day%DAYS_PER_SEASON)+DAYS_PER_SEASON)%DAYS_PER_SEASON)+frac;
    const t2=Math.max(0,1-Math.abs(seasonDay-P.bloomDay)/7);
    return t2*t2*(3-2*t2);
  }
  const annualDay=(((day%YEAR_DAYS)+YEAR_DAYS)%YEAR_DAYS)+frac;
  let level=0;
  for (const w of bloomWindowsFor(P)){ const l=bloomWindowLevel(annualDay,w[0],w[1]); if (l>level) level=l; }
  return level;
}
/* ---------- after the bloom: spent heads ----------
   A flower does not vanish when it finishes; it becomes the seedhead. The
   drawing had no way to say so: seedheads were drawn only from the season's own
   `seed` colour, so a plant whose flowers fade in May and whose seed is authored
   for Summer (prairie smoke) thinned to bare ground through late Spring and came
   back as full plumes on June 1, and one that flowers in Spring with seed
   authored for Fall (candytuft, wild geranium, 290-odd herbaceous choices in
   all) stood headless all Summer and grew dead heads in September.

   Two facts fix it, both a pure function of the record and the day of the year:

   AFTER  the plant is past the peak of its latest bloom: fading, or finished
          and not yet started again. The stems that have stopped flowering are
          then spent heads, not buds, wherever the season has a seed colour.
   CARRY  after the bloom, a season with no seed colour of its own borrows the
          next one authored later in the SAME year, so the head stands from the
          day the flower fades until its own season takes over. Never across the
          spring cutback (a Colchicum's spring capsules are not a winter
          seedhead), and never past the start of another bloom.

   Herbaceous plants only, and the hydrangeas, whose dried heads are the same
   idea. A tree's or shrub's `seed` is fruit, which colours months after the
   blossom: red crabapples in June would be wrong. A record opts out with
   `look.seedCarry:false`.

   A head carried from the very next season keeps that season's colour (it is
   the same head a few days earlier). One carried further back is fresher than
   it will be, so it is drawn part-way to the foliage colour. FRUIT is green
   until its own season: a berry or a fleshy fruit (`fruitStyle`, the berry
   seed styles, or `look.seedCarry:'unripe'` on a record whose seed is a berry
   the drawing has no style for) is carried most of the way to the leaf colour,
   or a jack-in-the-pulpit would hold red berries in May.
   The climber form draws no seed at all, so it is left out. */
// ?afterbloom=0 (BLOOM_AFTER.on=false) draws as before 0.9.159, for an A/B; clear the plant sprite cache after flipping it live
const BLOOM_AFTER={on: typeof location==='undefined' || !/[?&]afterbloom=0(&|$)/.test(location.search)};
const BLOOM_FULL=5/6;            // the level at which the sprite bloom bucket reaches "all stems"
const SEED_CARRY_FRESH=0.3;      // how far a head carried two seasons back sits toward the leaf colour
const SEED_CARRY_UNRIPE=0.8;     // and how far an unripe fruit does, however close its season
function seedCarries(P){
  return !!P && (!isWoodyDef(P) || P.form==='hydrangea' || fruitHeld(P)) && P.form!=='climber' && !(P.look && P.look.seedCarry===false);
}
/* A shrub whose berries wait for its own flowers (look.fruitAfter, heldFruit in
   draw.js): it asks "after the bloom" as a perennial does, and unlike one it
   has nothing to show before the bloom, which its sprite key has to say
   (bloomAfterBucket's `held`). */
function fruitHeld(P){ return !!(P && P.look && P.look.fruitAfter); }
function seedCarriesUnripe(P){
  const L=P.look||{};
  return L.seedCarry==='unripe' || !!L.fruitStyle || L.seedStyle==='berries' || L.seedStyle==='berryRaceme';
}
/* A plant's blooms as [start, fade, end] in days of the year: the fade is where
   bloomLevel begins to fall. Month windows come from bloomWindowsFor; a
   bloomDay plant blooms once in each season that authors a bloom, a tent 7 days
   either side of its day, cut off at the season's own ends as drawPlant's
   season gate cuts it. Kept per definition object, like the windows. */
const _bloomSpans=new WeakMap();
function bloomSpansFor(P){
  if (!P || typeof P!=='object') return [];
  const m=_bloomSpans.get(P);
  if (m && m.months===P.bloomMonths && m.win===P.bloomWindow && m.sea===P.sea && m.day===P.bloomDay) return m.out;
  const out=[];
  if (P.bloomDay!==undefined){
    for (let i=0;i<SEASONS.length;i++){
      const s=P.sea&&P.sea[SEASONS[i]];
      if (!(s&&s.bloom)) continue;
      const b=i*DAYS_PER_SEASON, c=Math.max(0,Math.min(DAYS_PER_SEASON,P.bloomDay));
      out.push([b+Math.max(0,Math.min(c,P.bloomDay-7)), b+c, b+Math.min(DAYS_PER_SEASON,Math.max(c,P.bloomDay+7))]);
    }
  } else for (const w of bloomWindowsFor(P)){
    out.push([w[0], w[1]-Math.min(4,(w[1]-w[0])*0.34), w[1]]);
  }
  _bloomSpans.set(P,{months:P.bloomMonths, win:P.bloomWindow, sea:P.sea, day:P.bloomDay, out});
  return out;
}
function mixColHex(a,b,t){
  const p=colorParts(a), q=colorParts(b), u=1-t;
  const h=v=>{ const n=Math.max(0,Math.min(255,Math.round(v))); return (n<16?'0':'')+n.toString(16); };
  return '#'+h(p[0]*u+q[0]*t)+h(p[1]*u+q[1]*t)+h(p[2]*u+q[2]*t);
}
/* What each season can borrow: per season, null or {col, at} where `at` is the
   day of the year the lending season starts. Also whether the after-bloom state
   can change anything drawn in that season at all (`use`), which is what lets
   every plant with nothing to show skip the question. Per definition object. */
const _seedCarry=new WeakMap();
function seedCarryTable(P){
  let t=_seedCarry.get(P);
  if (t && t.sea===P.sea && t.spans===bloomSpansFor(P)) return t;
  const spans=bloomSpansFor(P), by=[null,null,null,null], use=[false,false,false,false];
  if (spans.length && P.sea && seedCarries(P)){
    const unripe=seedCarriesUnripe(P);
    for (let i=0;i<SEASONS.length;i++){
      const here=P.sea[SEASONS[i]]||{};
      if (here.seed){ use[i]=true; continue; }
      for (let k=1;i+k<SEASONS.length;k++){
        const s=P.sea[SEASONS[i+k]];
        if (!(s&&s.seed)) continue;
        by[i]={col:!here.fol ? s.seed : unripe ? mixColHex(s.seed,here.fol,SEED_CARRY_UNRIPE)
          : k===1 ? s.seed : mixColHex(s.seed,here.fol,SEED_CARRY_FRESH), at:(i+k)*DAYS_PER_SEASON, slot:null};
        use[i]=true;
        break;
      }
    }
  }
  t={sea:P.sea, spans, by, use};
  _seedCarry.set(P,t);
  return t;
}
function bloomAfterMatters(P,season){
  if (!P || !P.sea || !BLOOM_AFTER.on) return false;
  const i=SEASONS.indexOf(season);
  return i>=0 && seedCarryTable(P).use[i];
}
/* 0  not after a bloom, or nothing to show for it
   1  after, and this season authors a seed colour
   2  after, and a later season's seed is carried here */
function bloomAfterAt(P,season,d){
  const i=SEASONS.indexOf(season);
  if (i<0 || !P || !P.sea || !BLOOM_AFTER.on) return 0;
  const t=seedCarryTable(P);
  if (!t.use[i]) return 0;
  const Y=YEAR_DAYS;
  let sinceStart=Infinity, sinceFade=Infinity, next=Infinity;
  for (const w of t.spans){
    const a=(((d-w[0])%Y)+Y)%Y, b=(((d-w[1])%Y)+Y)%Y, n=(((w[0]-d)%Y)+Y)%Y;
    if (a<sinceStart) sinceStart=a;
    if (b<sinceFade) sinceFade=b;
    if (n>0 && n<next) next=n;
  }
  // not after a bloom; or after LAST year's, which the spring cutback took with it
  // (without this a summer bloomer stood seedheads in March)
  if (!(sinceFade<sinceStart) || sinceFade>d) return 0;
  const c=t.by[i];
  if (!c) return 1;
  return next>=c.at-d ? 2 : 0;       // another bloom starts before the seed's own season: no head yet
}
function bloomAfterNow(P,season){
  const ms=elapsedGameMs(), day=Math.floor(ms/DAY_MS)+game.dayOffset;
  return bloomAfterAt(P,season,(((day%YEAR_DAYS)+YEAR_DAYS)%YEAR_DAYS)+(ms%DAY_MS)/DAY_MS);
}
/* A picture with no clock (the library's season tiles, a catalog card) shows a
   season as it stands at its middle. */
function bloomAfterMid(P,season){
  const i=SEASONS.indexOf(season);
  return i<0 ? 0 : bloomAfterAt(P,season,(i+0.5)*DAYS_PER_SEASON);
}
/* What a sprite key and its bake carry of that state: 0 wherever it changes
   nothing drawn. Full bloom (bucket 3) has no spent stem to show; an authored
   seed is drawn anyway once nothing is flowering, except on a shrub whose fruit
   is held for its flowers (`held`, fruitHeld), which has none before them. */
function bloomAfterBucket(bB,aft,held){
  return (!aft || bB>=3) ? 0 : aft===2 ? 2 : (bB>0 || held) ? 1 : 0;
}
/* ---------- how far the flowering has climbed its stems (0.9.207) ----------
   A raceme opens from the bottom up, a few flowers at a time, all through its
   season: a gaura's wands flower from August to frost, so early in the bloom
   the open flowers are at the foot of each wand with a long run of buds above,
   and by October they are at the tips over a run of capsules. bloomLevel cannot
   say where along a wand the flowers are, since it rises, holds and falls. The
   climb is the share of the current bloom window that has gone: 0 as it opens,
   1 at its end and on until the spring cutback; after it, until the bloom
   opens again, 0 (the wands are not yet there to flower).
   A record opts in with look.bloomClimb; the garden reads it off the clock in
   BLOOM_CLIMB_STEPS steps, which the sprite key carries (renderer.js), and the
   procedural path is quantised to the same steps so the two agree. A picture
   with no clock (a catalog card) shows the middle of the season's share. */
const BLOOM_CLIMB_STEPS=6;
function bloomClimbAt(P,d){
  let since=Infinity, len=0;
  for (const w of bloomWindowsFor(P)){
    const a=(((d-w[0])%YEAR_DAYS)+YEAR_DAYS)%YEAR_DAYS;
    if (a<since){ since=a; len=w[1]-w[0]; }
  }
  if (!(len>0)) return 1;
  // past the window: finished, unless the bloom it finished was last year's
  // (d counts from the spring cutback, as bloomAfterAt's test does)
  return since<=len ? since/len : since>d ? 0 : 1;
}
function bloomClimbBucket(c){ return Math.max(0,Math.min(BLOOM_CLIMB_STEPS-1,Math.floor(c*BLOOM_CLIMB_STEPS))); }
function bloomClimbValue(cB){ return (cB+0.5)/BLOOM_CLIMB_STEPS; }
function bloomClimbNow(P){
  const ms=elapsedGameMs(), day=Math.floor(ms/DAY_MS)+game.dayOffset;
  return bloomClimbAt(P,(((day%YEAR_DAYS)+YEAR_DAYS)%YEAR_DAYS)+(ms%DAY_MS)/DAY_MS);
}
function bloomClimbMid(P,season){
  const i=SEASONS.indexOf(season);
  if (i<0) return 1;
  const a=i*DAYS_PER_SEASON, b=a+DAYS_PER_SEASON;
  for (const w of bloomWindowsFor(P)) for (let k=-1;k<=1;k++){
    const s=Math.max(a,w[0]+k*YEAR_DAYS), e=Math.min(b,w[1]+k*YEAR_DAYS);
    if (e>s) return bloomClimbAt(P,(s+e)/2);
  }
  return bloomClimbAt(P,(a+b)/2);
}
/* The season's colours with the carried seed added. One object per plant and
   season, made once: drawPlant reads it on every procedural draw. `S` is the
   slot drawPlant already resolved (its own, or with a bridged bloom colour). */
function seedCarriedSlot(P,season,S){
  const c=seedCarryTable(P).by[SEASONS.indexOf(season)];
  if (!c) return S;
  if (S!==(P.sea[season]||null)) return Object.assign({},S,{seed:c.col});   // a bridged bloom: not worth keeping
  return c.slot || (c.slot=Object.assign({},S,{seed:c.col}));
}
/* ---------- leaf-out ----------
   Leaves are authored once per season, so a deciduous tree was either in full
   leaf on March 1 (an oak, which leafs out in May) or, where its spring is
   blossom on bare wood (redbud, the cherries and plums, the magnolias), bare
   from the end of its bloom until June 1. Leaf-out is a ramp through spring,
   in days of the year (Spring is days 0-16: March to 5.3, April to 10.7, May
   to 16): bud break at `s`, full leaf at `f`, then the new leaves darken to
   their summer colour by the end of May, so the turn to Summer changes nothing.
   The timing is read off `phen`, which already orders the trees the way they
   leaf out: maples, birches and fruit trees first; oaks, beeches and the gums
   in the middle; walnuts, hickories, honeylocust and persimmons last. A tree
   whose spring is blossom on bare wood leafs out as the blossom passes its
   peak. An evergreen (green Winter foliage) has none, and nor has a tree with
   no summer foliage (palo verde's green twigs). Held winter leaves are not
   green, so a bur oak still leafs out.
   Stages are what the sprite key carries: 0 bare, 1-3 emerging, 4 full leaf,
   5-6 darkening. Quantised for the procedural path too, so the two agree and
   the colours drawn come from a short list.
   The leaves come down the same way in late fall (`lo.drop`, in days of the
   year: Fall is 32-48, October from 37.3, November from 42.7), from full fall
   colour at stage 4 to bare at 0, so the turn to Winter changes nothing. The
   order is phen's again, as it happens: the late leafers (walnuts,
   honeylocust, coffeetree, persimmons) are the first bare, the maples, birches
   and fruit trees next, the oaks, beeches and sweetgum last. A tree that HOLDS
   its leaves through winter (a bur oak's tan Winter fol) keeps them. */
const LEAF_OUT={cool:{s:6,f:10}, mid:{s:8,f:12.5}, warm:{s:9.8,f:14}};
const LEAF_DROP={warm:{s:40,f:45}, cool:{s:41.5,f:46.5}, mid:{s:43,f:47.6}};
const LEAF_STAGES=6, LEAF_FULL=4;
const _leafOut=new WeakMap();
function treeLeafOut(P){
  /* An evergreen conifer draws no leaf stages, so it has none: the "green
     winter foliage" test below called every blue or gold conifer deciduous (a
     blue spruce's winter needles are bluer than they are green), which only
     gave their sprites a leaf-stage key that churned through spring and fall
     for nothing. A DECIDUOUS conifer -- the larches, bald cypress, dawn
     redwood -- says so (`look.deciduous`) and takes the broadleaf cycle:
     needles out through spring, down through late fall. */
  // a palm keeps its fronds whatever their colour (0.9.137)
  if (!isTreeDef(P) || !P.sea || (P.form==='conifer' && !(P.look && P.look.deciduous)) || P.form==='palm') return null;
  let lo=_leafOut.get(P);
  if (lo!==undefined) return lo;
  lo=null;
  const sp=P.sea.Spring||{}, su=P.sea.Summer||{}, wi=P.sea.Winter||{};
  const green=c=>{ const [r,g,b]=colorParts(c); return g>r && g>=b; };
  if (su.fol && !(wi.fol && green(wi.fol))){
    const t=LEAF_OUT[P.phen]||LEAF_OUT.mid;
    let s=t.s;
    if (sp.bloom && !sp.fol){
      // blossom on bare wood: the leaves come as it passes its peak
      const w=bloomWindowsFor(P).find(([a])=>a<DAYS_PER_SEASON);
      if (w) s=Math.min(10, Math.max(s, (w[0]+Math.min(w[1],DAYS_PER_SEASON))/2));
    } else if (sp.bloom && P.look && (P.look.leafWith || P.look.leafFirst)){
      /* one that flowers as its leaves come out (look.leafWith: apple, the pears) is
         half in leaf on the day its bloom is full, and one that flowers in leaf
         (look.leafFirst: quince) is in full leaf by then (0.9.240; the shrubs' rule) */
      const w=bloomWindowsFor(P).find(([a])=>a<DAYS_PER_SEASON);
      if (w) s=Math.max(0, bloomFullDay(w)-(t.f-t.s)*(P.look.leafFirst ? 1 : 0.5));
    }
    // a spring colour of its own, or the summer one, fresher (lighter, if it
    // is a purple or a gold); the first leaves paler still
    const spring=sp.fol || (green(su.fol) ? mixCol(su.fol,'#bfd98b',0.5) : shade(su.fol,22));
    const first=green(spring) ? mixCol(spring,'#dfe6a2',0.4) : shade(spring,16);
    const cols=[null];
    for (let k=1;k<=LEAF_FULL;k++) cols.push(k===LEAF_FULL ? spring : mixCol(first,spring,(k-1)/(LEAF_FULL-1)));
    for (let k=LEAF_FULL+1;k<=LEAF_STAGES;k++) cols.push(k===LEAF_STAGES ? su.fol : mixCol(spring,su.fol,(k-LEAF_FULL)/(LEAF_STAGES-LEAF_FULL)));
    // held winter leaves are never green here (that was an evergreen, above)
    lo={s, f:s+(t.f-t.s), cols, drop:wi.fol ? null : (LEAF_DROP[P.phen]||LEAF_DROP.mid)};
  }
  _leafOut.set(P,lo);
  return lo;
}
/* The same cycle for a shrub drawn by the habit renderer (shrubHabitOf), and
   the one entry point the garden asks: a tree's treeLeafOut, or this. A shrub
   with winter foliage is evergreen and has none -- a shrub's evergreens are not
   all green in winter (an Oregon grape bronzes, a brittlebush is silver), so it
   is read off the foliage being THERE, not its colour. A shrub comes into leaf
   a few days ahead of the canopy above it, the understorey's head start, and
   one that flowers on bare stems (a forsythia, `bloomStyle:'bareStem'` with a
   spring bloom, or a shrub saying `look.bloomFirst`: dwarf fothergilla, whose
   bottlebrushes come "before the leaves appear", MBG) only as its flowers pass
   their peak. One that flowers in leaf (`look.leafFirst`: lilac, the
   viburnums, bridal wreath, weigela) is in full leaf by the day its spring
   bloom is full: the bloom months put that day in mid-April, where the
   generic ramp left them flowering on bare branches for two or three weeks
   (0.9.227). The clipped topiary is a solid block and draws no stages. */
const _shrubLeafOut=new WeakMap();
function woodyLeafOut(P){
  if (!P) return null;
  if (isTreeDef(P)) return treeLeafOut(P);
  if (!isShrubDef(P) || !P.sea || !shrubHabitOf(P)) return null;
  let lo=_shrubLeafOut.get(P);
  if (lo!==undefined) return lo;
  lo=null;
  const sp=P.sea.Spring||{}, su=P.sea.Summer||{}, wi=P.sea.Winter||{}, L=P.look||{};
  const green=c=>{ const [r,g,b]=colorParts(c); return g>r && g>=b; };
  if (su.fol && !wi.fol){
    const t=LEAF_OUT[P.phen]||LEAF_OUT.mid;
    let s=t.s-0.8;
    if (sp.bloom && (!sp.fol || L.bloomStyle==='bareStem' || L.bloomFirst)){
      const w=bloomWindowsFor(P).find(([a])=>a<DAYS_PER_SEASON);
      if (w) s=Math.min(10, Math.max(s, (w[0]+Math.min(w[1],DAYS_PER_SEASON))/2));
    } else if (sp.bloom && L.leafFirst){
      // in full leaf by the day its spring bloom is full
      const w=bloomWindowsFor(P).find(([a])=>a<DAYS_PER_SEASON);
      if (w) s=Math.max(1, Math.min(s, bloomFullDay(w)-(t.f-t.s)));
    }
    const spring=sp.fol || (green(su.fol) ? mixCol(su.fol,'#bfd98b',0.5) : shade(su.fol,22));
    const first=green(spring) ? mixCol(spring,'#dfe6a2',0.4) : shade(spring,16);
    const cols=[null];
    for (let k=1;k<=LEAF_FULL;k++) cols.push(k===LEAF_FULL ? spring : mixCol(first,spring,(k-1)/(LEAF_FULL-1)));
    for (let k=LEAF_FULL+1;k<=LEAF_STAGES;k++) cols.push(k===LEAF_STAGES ? su.fol : mixCol(spring,su.fol,(k-LEAF_FULL)/(LEAF_STAGES-LEAF_FULL)));
    lo={s, f:s+(t.f-t.s), cols, drop:LEAF_DROP[P.phen]||LEAF_DROP.mid};
  }
  _shrubLeafOut.set(P,lo);
  return lo;
}
// the leaf-out stage on a day of the year (with its fraction)
function treeLeafStage(lo, d){
  if (d<0 || d>=DAYS_PER_SEASON) return LEAF_STAGES;
  const a=(d-lo.s)/(lo.f-lo.s);
  if (a<1) return a<=0 ? 0 : Math.round(a*LEAF_FULL);
  const m=Math.min(1,(d-lo.f)/(DAYS_PER_SEASON-lo.f));
  return LEAF_FULL+Math.round(m*(LEAF_STAGES-LEAF_FULL));
}
// the leaf-drop stage on a day of the year: LEAF_FULL in full fall colour, 0 bare
function treeDropStage(drop, d){
  const a=(d-drop.s)/(drop.f-drop.s);
  return a<=0 ? LEAF_FULL : a>=1 ? 0 : Math.round((1-a)*LEAF_FULL);
}
// what drawPlant's leafStage is now, for a plant drawn in `season`: undefined
// unless it is a deciduous tree or shrub in spring, or one that drops its
// leaves in fall
function leafStageNow(P, season){
  if (season!=='Spring' && season!=='Fall') return undefined;
  const lo=woodyLeafOut(P);
  if (!lo || (season==='Fall' && !lo.drop)) return undefined;
  const d=(((absDay()%YEAR_DAYS)+YEAR_DAYS)%YEAR_DAYS)+calClock().frac;
  return season==='Spring' ? treeLeafStage(lo,d) : treeDropStage(lo.drop,d);
}
/* trees throw shade as they establish; baby trees show a future canopy,
   but they don't block full-sun perennials until the canopy is meaningful. */
const SHADE_ACTIVE_ESTAB = 0.35;
const SHADE_MIN_RADIUS = 1.5;
const SHADE_ACTIVE_SCORE = 0.42;
const SHADE_FUTURE_SCORE = 0.18;
const SHADE_AREA_SCALE = Math.SQRT1_2; // length x width ~= half the former restricted area
/* Site orientation is independent of camera rotation. Zero degrees means true
   north points toward plot y-; positive degrees rotate clockwise on the plan.
   SUN_PATH stays immutable in compass space (x=east, y=south), then a cached
   derived path rotates those samples into world-grid space. */
const DIRS = {N:[0,-1], E:[1,0], S:[0,1], W:[-1,0]};
const SUN_PATH = [
  {name:'morning',   sun:[0.72,0.70],  weight:0.25, len:1.20, width:0.44}, // SE sun -> NW shade
  {name:'midday',    sun:DIRS.S,       weight:0.40, len:0.88, width:0.56}, // S sun  -> N shade
  {name:'afternoon', sun:[-0.72,0.70], weight:0.35, len:1.25, width:0.46}, // SW sun -> NE shade
];
let siteDirectionCache={deg:null,dirs:null,path:null};
function effectiveSiteNorthDeg(){
  return game.siteNorthPreviewDeg===null||game.siteNorthPreviewDeg===undefined
    ? normalizeSiteNorthDeg(game.siteNorthDeg) : normalizeSiteNorthDeg(game.siteNorthPreviewDeg);
}
function siteDirections(deg=effectiveSiteNorthDeg()){
  deg=normalizeSiteNorthDeg(deg);
  if (siteDirectionCache.deg===deg && siteDirectionCache.dirs) return siteDirectionCache.dirs;
  const r=deg*Math.PI/180, north=[Math.sin(r),-Math.cos(r)], east=[Math.cos(r),Math.sin(r)];
  const dirs={N:north,E:east,S:[-north[0],-north[1]],W:[-east[0],-east[1]]};
  siteDirectionCache={deg,dirs,path:null};
  return dirs;
}
function orientedSunPath(){
  const deg=effectiveSiteNorthDeg(), dirs=siteDirections(deg);
  if (siteDirectionCache.deg===deg && siteDirectionCache.path) return siteDirectionCache.path;
  // A base sample is expressed as east/south components. Rotate both basis
  // vectors once per orientation, never once per shaded tile.
  siteDirectionCache.path=SUN_PATH.map(sample=>Object.assign({},sample,{sun:[
    sample.sun[0]*dirs.E[0]+sample.sun[1]*dirs.S[0],
    sample.sun[0]*dirs.E[1]+sample.sun[1]*dirs.S[1]
  ]}));
  return siteDirectionCache.path;
}
function setSiteNorthDeg(value){
  const next=normalizeSiteNorthDeg(value);
  clearSiteNorthPreview();
  if (next===normalizeSiteNorthDeg(game.siteNorthDeg)) return false;
  game.siteNorthDeg=next; siteDirectionCache={deg:null,dirs:null,path:null};
  markModelChanged(); resetShadeMapCache();
  if (typeof invalidateCompass==='function') invalidateCompass();
  return true;
}
function previewSiteNorthDeg(value){
  const next=normalizeSiteNorthDeg(value);
  if (next===effectiveSiteNorthDeg()) return;
  game.siteNorthPreviewDeg=next; siteDirectionCache={deg:null,dirs:null,path:null};
  resetShadeMapCache();
  if (typeof invalidateCompass==='function') invalidateCompass();
}
function clearSiteNorthPreview(){
  if (game.siteNorthPreviewDeg===null||game.siteNorthPreviewDeg===undefined) return;
  game.siteNorthPreviewDeg=null; siteDirectionCache={deg:null,dirs:null,path:null};
  resetShadeMapCache();
  if (typeof invalidateCompass==='function') invalidateCompass();
}
/* real=true reads true establishment (placement rules); default reads the
   display lens (effectiveEstab — mature under the Established preview) */
function canopyRadius(p,real){ const P=plantDef(p.s,p.v);
  if (!isTreeDef(P)) return 0;
  return woodyRadiusTiles(P)*(real?plantEstab(p):effectiveEstab(p));
}
function treeShadeInfo(k,p,real){
  const P=plantDef(p.s,p.v); if (!isTreeDef(P)) return null;
  const [tx2,ty2]=k.split(',').map(Number), r=canopyRadius(p,real), est=real?plantEstab(p):effectiveEstab(p);
  return {p,x:tx2,y:ty2,r,est,activePotential:est>=SHADE_ACTIVE_ESTAB && r>=SHADE_MIN_RADIUS};
}
/* Tree spacing (T3). A trunk is one HARD tile — occupancy already stops two
   trees (or a tree and a perennial/bulb) from sharing it, and the canopy area
   around it stays open for underplanting on purpose (§D). What was missing is
   that nothing noticed two big trees dropped inside their combined spread. So
   spacing is a SOFT signal: `nearestTreeCrowder` returns the closest tree the
   one at (x,y) would crowd — judged by the AVERAGE of the two species'
   recommended on-center spacing, so a large oak beside a small redbud is rated
   by their real needs — or null. It never blocks; callers just warn. */
function treeSpacingTiles(P){
  return Math.max(1, (P.space||P.spread||TILE_IN)/TILE_IN);
}
function nearestTreeCrowder(x,y,def,ignoreKey){
  if (!isTreeDef(def)) return null;
  const aSpace=treeSpacingTiles(def);
  let best=null;
  for (const key in game.plants){
    if (key===ignoreKey) continue;
    const p=game.plants[key]; if (!p||p.removed) continue;
    const P=plantDef(p.s,p.v); if (!isTreeDef(P)) continue;
    const ci=key.indexOf(','), tx=+key.slice(0,ci), ty=+key.slice(ci+1);
    if (tx===x && ty===y) continue;
    const dist=Math.hypot(tx-x,ty-y), want=(aSpace+treeSpacingTiles(P))/2;
    if (dist<want && (!best || dist<best.dist)) best={key,x:tx,y:ty,p,dist,wantTiles:want};
  }
  return best;
}
function shadeSeasonScale(){
  const s=calClock().season;
  return s==='Summer'?0.9:s==='Winter'?1.45:1.12;
}
function treeShadeReach(sh){
  return Math.ceil(sh.r*(1.4*shadeSeasonScale()*SHADE_AREA_SCALE+0.75));
}
function treeShadeScore(sh,x,y){
  if (!sh || sh.r<1 || (x===sh.x && y===sh.y)) return 0;
  const dx=x-sh.x, dy=y-sh.y, dist=Math.hypot(dx,dy);
  const scale=shadeSeasonScale();
  let score=0;
  for (const sample of orientedSunPath()){
    const mag=Math.hypot(sample.sun[0],sample.sun[1])||1;
    const sx=sample.sun[0]/mag, sy=sample.sun[1]/mag;
    const shx=-sx, shy=-sy;
    const proj=dx*shx+dy*shy;
    const crown=sh.r*(0.22+0.24*sh.est)*SHADE_AREA_SCALE;
    if (dist<=crown){
      score += sample.weight*0.58;
      continue;
    }
    const len=sh.r*sample.len*scale*(0.65+0.35*sh.est)*SHADE_AREA_SCALE;
    if (proj<-sh.r*0.12 || proj>len) continue;
    const perp=Math.abs(dx*(-shy)+dy*shx);
    const taper=1-(Math.max(0,proj)/Math.max(1,len))*0.55;
    const width=sh.r*sample.width*taper*SHADE_AREA_SCALE;
    if (perp<=width){
      const across=1-perp/Math.max(0.1,width)*0.35;
      const along=1-Math.max(0,proj)/Math.max(0.1,len)*0.25;
      score += sample.weight*across*along;
    }
  }
  return Math.min(1,score);
}
/* Shade only changes when the model, day/season, rotation, or plot size
   changes. Cache it per tile so render-time plant stunting, canopy washes, and
   shade overlays are table lookups instead of plant x tree x sun-sample math. */
/* two slots: `shadeMapCache` is the DISPLAY map (effectiveEstab — what washes,
   stunting, the plan, and cards show); `shadeMapCacheReal` is the RULES map
   (true establishment — what shadeAt/placement guards read). Outside the
   Established preview the two are identical, so the real path aliases the
   display slot and the second map is never built. */
function emptyShadeCache(){
  return {key:null, plantsRef:null, activeScore:null, activeAlpha:null,
    futureScore:null, futureDrawScore:null, activeTree:null, futureTree:null};
}
let shadeMapCache=emptyShadeCache(), shadeMapCacheReal=emptyShadeCache();
function shadeMapIndex(x,y){ return y*GW+x; }
/* The trees, and a counter that moves only when the trees do.

   shadeMapKey used to ride plantsRev, which is the right LAYER but the wrong
   granularity: plantsRev bumps for any plant edit, so a drag-to-plant stroke
   threw the map away on every stamped tile — and a groundcover casts no shade.
   Measured on a 46x46 garden with 63 trees, a forb drag frame cost 13.13ms of
   which 3.92ms was this rebuild producing a byte-identical map. (Same garden
   with the trees removed: 0.14ms. The cost is the sun-path math, not the six
   GW*GH arrays — don't "fix" the allocation.)

   So the index scans the plants once per plantsRev and compares a signature of
   what actually feeds the map: which trees exist, where, of what species and
   cultivar, planted when. Everything else the map depends on — rotation, true
   north, the day, the plot, the Established preview — is already in the key.
   The signature is compared HERE and turned into a small integer, because
   shadeMapKey is rebuilt on every ensureShadeMap call (~690 of them per frame
   from buildScene) and a 2KB key would cost more than it saves.

   This is the LAYER_CACHES idea one level in: the layer was classified, but not
   the kind of edit within it. */
let treeIndexCache={rev:-1, ref:null, list:[], sig:'', treesRev:0};
function treeIndex(){
  if (treeIndexCache.rev===game.plantsRev && treeIndexCache.ref===game.plants) return treeIndexCache;
  const list=[]; let sig='';
  for (const k in game.plants){ const p=game.plants[k];
    if (!p || p.removed) continue;
    if (!isTreeDef(plantDef(p.s,p.v))) continue;   // the same predicate treeShadeInfo uses
    list.push({k,p});
    sig+=k+':'+p.s+':'+(p.v||'')+':'+(p.d||0)+':'+(p.sz===undefined?'':p.sz)+';';
  }
  const treesRev = sig===treeIndexCache.sig ? treeIndexCache.treesRev : treeIndexCache.treesRev+1;
  treeIndexCache={rev:game.plantsRev, ref:game.plants, list, sig, treesRev};
  return treeIndexCache;
}
// Established display canopies do not grow between days. The rules map and
// Today view still use true age; all maps must change with the season's sun.
function shadeMapKey(real){ return treeIndex().treesRev+'.'+game.shadeRev+'|'+game.rot+'|N'+effectiveSiteNorthDeg()+'|'+
  ((!real && establishedPreviewActive())?calClock().season:absDay())+'|'+GW+'x'+GH+
  ((!real && establishedPreviewActive())?'|est':''); }
function resetShadeMapCache(){
  shadeMapCache=emptyShadeCache(); shadeMapCacheReal=emptyShadeCache();
}
function ensureShadeMap(real){
  real = !!real && establishedPreviewActive();   // maps coincide outside the preview
  const cached=cachedShadeMap(real);
  if (cached) return cached;
  const tMap=dnow();
  const steps=shadeMapSteps(real);
  let step;
  do { step=steps.next(); } while (!step.done);
  dev(real?'shadeR':'shadeM',tMap);
  return step.value;
}
function cachedShadeMap(real){
  const key=shadeMapKey(real), n=Math.max(0,GW*GH);
  const cached = real ? shadeMapCacheReal : shadeMapCache;
  if (cached.key===key && cached.plantsRef===game.plants &&
      cached.activeScore && cached.activeScore.length===n) return cached;
  return null;
}
// The normal path drains this synchronously; held skips resume the same math
// under their borrowed destination clock. No partial map is published.
function* shadeMapSteps(real=false){
  real = !!real && establishedPreviewActive();
  const cached=cachedShadeMap(real);
  if (cached) return cached;
  const key=shadeMapKey(real), n=Math.max(0,GW*GH);
  const activeScore=new Float32Array(n), activeAlpha=new Float32Array(n);
  const futureScore=new Float32Array(n), futureDrawScore=new Float32Array(n);
  const activeTree=new Array(n), futureTree=new Array(n);
  let trees=0, cells=0;   // hasShade lets the render wash loop skip treeless gardens entirely
  // the tree index already knows which plants these are — no second scan of the
  // whole planting, and one definition of "casts shade"
  for (const t of treeIndex().list){
    yield; // even many inactive trees cannot monopolize a preparation frame
    const sh=treeShadeInfo(t.k,t.p,real);
    if (!sh || sh.r<1) continue;
    trees++;
    const reach=treeShadeReach(sh);
    sh.reach=reach;
    const yA=Math.max(0,sh.y-reach), yB=Math.min(GH-1,sh.y+reach);
    const xA=Math.max(0,sh.x-reach), xB=Math.min(GW-1,sh.x+reach);
    for (let yy=yA; yy<=yB; yy++) for (let xx=xA; xx<=xB; xx++){
      if (++cells%64===0) yield;
      const score=treeShadeScore(sh,xx,yy);
      if (score<=0) continue;
      const idx=shadeMapIndex(xx,yy);
      if (sh.activePotential && score>activeScore[idx]){
        activeScore[idx]=score;
        if (score>=SHADE_ACTIVE_SCORE) activeTree[idx]=sh;
      }
      if (sh.activePotential && score>=SHADE_ACTIVE_SCORE){
        const alpha=(0.06+0.18*score)*(0.65+0.35*sh.est);
        if (alpha>activeAlpha[idx]) activeAlpha[idx]=alpha;
      } else if (score>=SHADE_FUTURE_SCORE && score>futureScore[idx]){
        futureScore[idx]=score; futureTree[idx]=sh;
      }
      if (!sh.activePotential && score>=SHADE_FUTURE_SCORE && score>futureDrawScore[idx])
        futureDrawScore[idx]=score;
    }
  }
  const built={key, plantsRef:game.plants, activeScore, activeAlpha,
    futureScore, futureDrawScore, activeTree, futureTree, hasShade:trees>0};
  if (real) shadeMapCacheReal=built; else shadeMapCache=built;
  return built;
}
function shadeScoreAt(x,y){
  if (x<0||y<0||x>=GW||y>=GH) return 0;
  return ensureShadeMap().activeScore[shadeMapIndex(x,y)]||0;
}
function shadeActiveAlphaAt(x,y){
  if (x<0||y<0||x>=GW||y>=GH) return 0;
  return ensureShadeMap().activeAlpha[shadeMapIndex(x,y)]||0;
}
function shadeFutureDrawScoreAt(x,y){
  if (x<0||y<0||x>=GW||y>=GH) return 0;
  return ensureShadeMap().futureDrawScore[shadeMapIndex(x,y)]||0;
}
function shadeInfoAt(x,y,includeFuture,real){
  if (x<0||y<0||x>=GW||y>=GH) return null;
  const m=ensureShadeMap(real), idx=shadeMapIndex(x,y);
  const active=m.activeTree[idx];
  if (active) return Object.assign({score:m.activeScore[idx],active:true},active);
  if (includeFuture){
    const future=m.futureTree[idx];
    if (future) return Object.assign({score:m.futureScore[idx],active:false},future);
  }
  return null;
}
function shadeAt(x,y){ // placement-rule helper: always TRUE establishment
  const sh=shadeInfoAt(x,y,false,true);
  return sh&&sh.p;
}
function tileSeed(x,y){ return (x*73856093 ^ y*19349663)>>>0; }

/* ---------- shared disc brush (materials, elevation, erase) ----------
   One `game.brushSize` (diameter in tiles) drives paint and erase alike.
   brushOffsets returns the tile offsets of a disc centered on the cursor
   tile — a rounded footprint, so a fat dragged stroke reads as a curved
   ribbon and a 5-wide erase clips its corners instead of a hard square.
   Pure + tiny, so it's unit-tested and cheap to call per gesture/frame.
   size 1 -> 1 tile, 3 -> the full 3x3, 5 -> a rounded 5x5 (21 of 25). */
const BRUSH_SIZES=[1,2,3,5,7];
function normalizeBrushSize(s){ s=s|0; return BRUSH_SIZES.includes(s)?s:1; }
function brushOffsets(size){
  size=normalizeBrushSize(size);
  if (size===1) return [[0,0]];
  const r=size/2, reach=Math.ceil(r), out=[];
  for (let dy=-reach;dy<=reach;dy++) for (let dx=-reach;dx<=reach;dx++)
    if (Math.hypot(dx,dy)<=r+1e-6) out.push([dx,dy]);
  return out;
}

/* the starter walkway — a lazy Oudolf curve, seeded as ordinary path
   terrain when a world is created so the shovel can take it out like
   anything else the gardener lays down */
function seedWalkway(){
  for (let x=0;x<GW;x++){
    const c = Math.round(GH/2 + Math.sin(x*0.55)*2.2);
    [c,c-1].forEach(y=>{
      if (!onPlot(x,y)) return;
      const k=`${x},${y}`;
      if (!game.terrain[k]) setTile('terrain',k,{k:'path',t:Date.now()});
    });
  }
}

/* houses: per-garden footprints nothing can be planted through, each with a door
   tile centered on its south side. Sleeping used to live there, but is
   feature-flagged off because it made the house feel like a daily chore and
   added HUD clutter. game.houses holds every placed house ({x,y,w,h,wall,
   roof,sizeFt}); game.houseDraft is the settings the House tool places with.
   Place adds a house, Erase (landscape) removes one. */
const HOUSE_TRIM = {door:'#3a2c22', trim:'#efe6d3', glow:'#d9c08a'};
const HOUSE_SIZES = [ // [label, width ft, depth ft] -> tiles via ftToTiles
  ['Shed',3,3],['Tiny home',12,9],['Cottage',24,18],['House',36,27],['Big house',45,36]];
const WALL_COLS = [['Cedar','#8a7a60'],['Cream','#d9cdb0'],['Sage','#8a9a78'],
  ['Barn red','#9a4a3a'],['Slate','#6e7787']];
const ROOF_COLS = [['Rust','#9a5f3a'],['Charcoal','#3f3a38'],['Forest','#4a5d46'],
  ['Weathered','#8a8274']];
function defaultDraft(){ // settings for a freshly-armed House tool
  const big=GW*GH>=1900;
  return {w: big?ftToTiles(24):2, h: big?ftToTiles(18):2,
          wall:'#8a7a60', roof:'#9a5f3a', sizeFt: big?[24,18]:[3,3]};
}
function defaultHouse(){ // a placed starter house, shed/cottage by plot size
  const d=defaultDraft();
  return {x:Math.max(0,Math.min(GW-d.w-1,SPAWNX+3)), y:Math.max(0,SPAWNY-6-(d.h-2)),
          w:d.w, h:d.h, wall:d.wall, roof:d.roof, sizeFt:d.sizeFt};
}
function draftFromHouses(){ // seed the draft from an existing house, else defaults
  const h=game.houses && game.houses[0];
  return h ? {w:h.w,h:h.h,wall:h.wall,roof:h.roof,sizeFt:h.sizeFt||[h.w,h.h]} : defaultDraft();
}
function houseAt(x,y){ // the placed house covering this tile, or null
  for (const h of game.houses){ if (x>=h.x && x<h.x+h.w && y>=h.y && y<h.y+h.h) return h; }
  return null;
}
function inHouse(x,y){ return !!houseAt(x,y); }
/* Building Footprints are design-site context, not a second house system. The
   persisted truth is an orthogonal polygon on the tile-corner lattice; its
   tile fill/bounds live in a WeakMap so saves and the renderer never carry
   cache baggage or re-rasterize every frame. */
const BUILDING_GEOM=new WeakMap();
function polygonContains(px,py,verts){
  let inside=false;
  for (let i=0,j=verts.length-1;i<verts.length;j=i++){
    const [xi,yi]=verts[i], [xj,yj]=verts[j];
    if ((yi>py)!==(yj>py) && px<(xj-xi)*(py-yi)/(yj-yi)+xi) inside=!inside;
  }
  return inside;
}
function buildingGeometry(b){
  if (!b || !Array.isArray(b.vertices) || !b.vertices.length) return {tiles:[],tileSet:new Set(),bounds:null};
  const hit=BUILDING_GEOM.get(b); if (hit) return hit;
  const vs=b.vertices, xs=vs.map(p=>p[0]), ys=vs.map(p=>p[1]);
  const minX=Math.max(0,Math.floor(Math.min(...xs))), maxX=Math.min(GW-1,Math.ceil(Math.max(...xs))-1);
  const minY=Math.max(0,Math.floor(Math.min(...ys))), maxY=Math.min(GH-1,Math.ceil(Math.max(...ys))-1);
  const tiles=[];
  for (let y=minY;y<=maxY;y++) for (let x=minX;x<=maxX;x++)
    if (polygonContains(x+.5,y+.5,vs)) tiles.push([x,y]);
  const out={tiles,tileSet:new Set(tiles.map(p=>p[0]+','+p[1])),
    bounds:tiles.length?{x0:minX,y0:minY,x1:maxX,y1:maxY}:null};
  BUILDING_GEOM.set(b,out); return out;
}
function buildingTiles(b){ return buildingGeometry(b).tiles; }
function buildingTileSet(b){ return buildingGeometry(b).tileSet; }
function buildingBounds(b){ return buildingGeometry(b).bounds; }
function buildingAt(x,y,ignoreId){
  for (const b of game.buildings||[]){
    if (!b || b.id===ignoreId) continue;
    const r=buildingBounds(b); if (!r || x<r.x0||x>r.x1||y<r.y0||y>r.y1) continue;
    /* The tileSet is built and cached in the same pass as the tile list, so the
       membership test is a hash lookup — it used to `.some()` down the array,
       i.e. up to one compare per tile of the building. buildingAt sits under
       siteStructureAt, which every applyToolAt calls, so a 136-tile footprint
       cost ~136 compares per painted tile and a 7-wide brush stamp multiplied
       that by 37. Same lesson as shrubIndex: keep it O(1) in the footprint. */
    if (buildingTileSet(b).has(x+','+y)) return b;
  }
  return null;
}
function inBuilding(x,y){ return !!buildingAt(x,y); }
function siteStructureAt(x,y){ return buildingAt(x,y) || houseAt(x,y); }
function buildingDrawDepth(b){
  const r=buildingBounds(b); return r ? footprintDrawDepth(r.x0,r.y0,r.x1-r.x0+1,r.y1-r.y0+1)+0.355 : -Infinity;
}
function doorPos(h){ return h ? [h.x+((h.w-1)>>1), h.y+h.h] : [-1,-1]; }
function isDoor(x,y){
  for (const h of game.houses){ const [dx,dy]=doorPos(h); if (x===dx && y===dy) return true; }
  return false;
}
function pergolaAt(x,y){ const p=game.pergolas&&game.pergolas[`${x},${y}`]; return (p&&!p.removed)?p:null; }
function pergolaNeighbor(x,y){ return x>=0 && y>=0 && x<GW && y<GH && !!pergolaAt(x,y); }
/* ---------- pergola frames ----------
   A pergola is stored as the tiles its roof covers and nothing else; every
   structural member is DERIVED from that shape, here and only here, so the
   garden, the tray chip, the plan sheet, the materials list and the climber
   rule cannot disagree about where a post stands.
   A pergola is the 4-connected run of tiles sharing one material and height
   (two materials side by side are two frames that meet). Its beams run the
   LONG way of its bounding box and its rafters cross the short span, which is
   how one is built: the rafters are the members that have to span, so they
   take the short direction. In a tile's own frame `b` runs along the beams and
   `r` across them, both -0.5..0.5 from the tile's centre.
   Cached on pergolasRev + map identity (load, undo and a new garden swap the
   map) + the plot size, since tiles are indexed y*GW+x. */
const PERGOLA_OVERHANG = PERGOLA_SPEC.overhangIn/TILE_IN;   // tails past the beams, in tiles
const PERGOLA_NARROW = 0.28;     // a one-tile-wide run: the two beams sit this far either side of its centre
/* Festoon string lights hang ACROSS the roof, along a rafter from one edge
   beam to the other in one deep swag, on every EVERY-th rafter (evenly spaced
   stops, so both ends of the roof get a string): 3 ft apart, which is how they
   are hung. A bulb every BULB_IN, the swag SAG of the span and never more than
   SAG_MAX_IN, hung DROP_IN under the rafter. */
const FESTOON={EVERY:2, BULB_IN:12, SAG:0.12, SAG_MAX_IN:22, DROP_IN:2};
let pergolaRegionCache={rev:-1, ref:null, gw:0, gh:0, at:new Map(), list:[]};
function pergolaRegionKey(p){ return pergolaMatId(p&&p.mat)+'|'+pergolaHeightFor(p&&p.height); }
// stops along a line of `len` tiles, evenly spaced and never more than maxGap apart
function pergolaStops(len,maxGap){
  const n=Math.max(1,Math.ceil((len-1)/maxGap)), s=new Set();
  for (let k=0;k<=n;k++) s.add(Math.round(k*(len-1)/n));
  return s;
}
function pergolaRegionInfo(tiles){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for (const [x,y] of tiles){ if (x<x0)x0=x; if (x>x1)x1=x; if (y<y0)y0=y; if (y>y1)y1=y; }
  const a=(x1-x0)>=(y1-y0)?0:1;
  const lenB=(a?y1-y0:x1-x0)+1, lenR=(a?x1-x0:y1-y0)+1;
  const midR=pergolaStops(lenR,PERGOLA_SPAN_TILES); midR.delete(0); midR.delete(lenR-1);
  return {a, x0, y0, x1, y1, bMin:a?y0:x0, rMin:a?x0:y0, lenB, lenR,
    postB:pergolaStops(lenB,PERGOLA_POST_TILES), midR, festB:pergolaStops(lenB,FESTOON.EVERY)};
}
function pergolaRegions(){
  const c=pergolaRegionCache;
  if (c.rev===game.pergolasRev && c.ref===game.pergolas && c.gw===GW && c.gh===GH) return c;
  const map=game.pergolas||{}, at=new Map(), list=[], keyOf=new Map();
  for (const k in map){ const p=map[k]; if (!p||p.removed) continue;
    const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1);
    if (x>=0&&y>=0&&x<GW&&y<GH) keyOf.set(y*GW+x,pergolaRegionKey(p));
  }
  for (const [i0,key] of keyOf){
    if (at.has(i0)) continue;
    const reg={key, tiles:[], info:null, has:null};
    const stack=[i0]; at.set(i0,reg);
    while (stack.length){
      const i=stack.pop(), x=i%GW, y=(i-x)/GW; reg.tiles.push([x,y]);
      for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx, ny=y+dy; if (nx<0||ny<0||nx>=GW||ny>=GH) continue;
        const j=ny*GW+nx; if (at.has(j) || keyOf.get(j)!==key) continue;
        at.set(j,reg); stack.push(j);
      }
    }
    const [mat,ht]=key.split('|'); reg.mat=mat; reg.height=+ht;
    /* Lit if any of its bays is: a roof laid in two strokes, one with lights
       armed, is one roof, and half a roof of festoons is nobody's design. */
    reg.lights='none';
    for (const [tx,ty] of reg.tiles){ const p=map[`${tx},${ty}`];
      if (p && p.lights==='festoon'){ reg.lights='festoon'; break; } }
    // existing when every bay is (0.9.155)
    reg.ex=reg.tiles.every(([tx,ty])=>{ const p=map[tx+','+ty]; return !!(p&&p.ex); });
    reg.info=pergolaRegionInfo(reg.tiles);
    reg.has=(xx,yy)=>xx>=0&&yy>=0&&xx<GW&&yy<GH&&at.get(yy*GW+xx)===reg;
    list.push(reg);
  }
  pergolaRegionCache={rev:game.pergolasRev, ref:game.pergolas, gw:GW, gh:GH, at, list};
  return pergolaRegionCache;
}
/* The frame over ONE tile, as plain data -- which is also the whole of its
   sprite key, so the drawing can only read what the key names.
     a       which world axis the beams run along (0 = x, 1 = y)
     beams   [r, endsBack, endsFront]: a beam across the tile along b at offset r
     posts   [b, r]
     braces  [b, r, dir]: a knee brace from the post toward +b or -b
     raf     [capBack, capFront]: the rafter across the tile, and which of its
             ends is a real end rather than a joint with the next tile's
   Edge beams sit PERGOLA_OVERHANG in from the roof's edge, so the rafter tails
   overhang them by that much; a one-tile run has nowhere to overhang and keeps
   its pair of beams PERGOLA_NARROW either side of the centre. Posts stand where
   a beam ends -- at the corners, and where an L-shaped roof steps -- and at the
   evenly spaced stops pergolaRegionInfo hands out along the long side. */
function pergolaFrameIn(has,info,x,y,pin){
  const a=info.a, B=a?[0,1]:[1,0], R=a?[1,0]:[0,1];
  const at=(db,dr)=>has(x+B[0]*db+R[0]*dr, y+B[1]*db+R[1]*dr);
  const edge=0.5-PERGOLA_OVERHANG;
  const linesAt=db=>{
    if (!at(db,0)) return [];
    const n0=at(db,-1), n1=at(db,1), out=[];
    if (!n0 && !n1) return [-PERGOLA_NARROW, PERGOLA_NARROW];
    if (!n0) out.push(-edge);
    if (!n1) out.push(edge);
    const ri=(a?x:y)-info.rMin;               // the row is the same along b
    if (n0 && n1 && info.midR.has(ri)) out.push(0);
    return out;
  };
  const bi=(a?y:x)-info.bMin, out={a, beams:[], posts:[], braces:[], raf:[!at(0,-1)?1:0, !at(0,1)?1:0]};
  const back=linesAt(-1), front=linesAt(1);
  for (const r of linesAt(0)){
    const e0=back.indexOf(r)<0, e1=front.indexOf(r)<0;
    out.beams.push([r, e0?1:0, e1?1:0]);
    let b=null;
    if (e0 && e1) b=0;
    else if (e0) b=-edge;
    else if (e1) b=edge;
    else if (info.postB.has(bi)) b=0;
    if (b===null) continue;
    out.posts.push([b,r]);
    // a short beam has no room for a brace: it would reach the next post
    if (!(e0 && e1) && info.lenB>=4){
      if (!e1) out.braces.push([b,r,1]);
      if (!e0) out.braces.push([b,r,-1]);
    }
  }
  /* A climber PINS a post: planted on a tile with none, it gets one at its
     foot -- under the beam when the tile carries one, otherwise standing up to
     the rafter -- so a wisteria may go anywhere on the roof, and reshaping the
     roof can never leave it climbing nothing. */
  if (pin && !out.posts.length && pin(x,y)){
    const r=out.beams.length ? out.beams[0][0] : 0;
    out.posts.push([0,r]);
  }
  return out;
}
// a climber planted on this tile -- the `pin` the live garden hands pergolaFrameIn
function pergolaVineAt(x,y){
  const p=game.plants[`${x},${y}`];
  return !!(p && !p.removed && PLANTS[p.s] && PLANTS[p.s].type==='vine');
}
// the frame over a tile of the live garden (a tile outside it is a lone bay)
function pergolaFrameAt(x,y){
  const R=pergolaRegions(), reg=(x>=0&&y>=0&&x<GW&&y<GH)?R.at.get(y*GW+x):null;
  if (!reg) return pergolaFrameIn((xx,yy)=>xx===x&&yy===y, pergolaRegionInfo([[x,y]]), x, y, pergolaVineAt);
  return pergolaFrameIn(reg.has, reg.info, x, y, pergolaVineAt);
}
/* Whether a string hangs from this tile's rafter, and where on the run of roof
   it crosses: [ri, nR], the tile's place along the rafter line and how many
   tiles that line has, or null. As plain data, because it joins the frame in
   the pergola's sprite key (renderer.js): what the bay draws is what it names. */
function festoonRunIn(has,info,x,y){
  const a=info.a, bi=(a?y:x)-info.bMin;
  if (!info.festB || !info.festB.has(bi)) return null;
  const R=a?[1,0]:[0,1];
  let back=0, fwd=0;
  while (has(x-R[0]*(back+1), y-R[1]*(back+1))) back++;
  while (has(x+R[0]*(fwd+1), y+R[1]*(fwd+1))) fwd++;
  return [back, back+fwd+1];
}
/* One string across a run of nR tiles: where it is tied on (g0..g1, in tiles
   along the rafter line), its swag, its length along the curve and its bulbs.
   One definition for the drawing (festoonGeom) and the planting list, which
   orders it by the foot. The length is the parabola's, span + 8 sag^2 / 3 span. */
function festoonLine(nR){
  const narrow=nR===1, g0=narrow?0.5-PERGOLA_NARROW:PERGOLA_OVERHANG, g1=narrow?0.5+PERGOLA_NARROW:nR-PERGOLA_OVERHANG;
  const span=Math.max(0.05,g1-g0), spanIn=span*TILE_IN, sagIn=Math.min(FESTOON.SAG_MAX_IN,spanIn*FESTOON.SAG);
  return {g0, g1, span, sagIn, lenIn:spanIn+8*sagIn*sagIn/(3*spanIn), bulbs:Math.max(1,Math.round(spanIn/FESTOON.BULB_IN))};
}
function pergolaLitAt(x,y){ const reg=pergolaRegionAt(x,y); return !!(reg && reg.lights==='festoon'); }
function festoonRunAt(x,y){
  const reg=pergolaRegionAt(x,y); if (!reg || reg.lights!=='festoon') return null;
  return festoonRunIn(reg.has, reg.info, x, y);
}
// the pergola a tile belongs to, or null
function pergolaRegionAt(x,y){
  if (!(x>=0&&y>=0&&x<GW&&y<GH)) return null;
  return pergolaRegions().at.get(y*GW+x)||null;
}
function fenceAt(x,y){ const f=game.fences[`${x},${y}`]; return (f&&!f.removed)?f:null; }
function fenceBlocks(x,y){ const f=fenceAt(x,y); return !!(f && !f.gate); }
function fenceNeighbor(x,y){ return x>=0 && y>=0 && x<GW && y<GH && !!fenceAt(x,y); }

/* ---------- plot shape (lot boundary) ----------
   An optional polygon mask over the GWxGH rectangle, for an irregular lot
   instead of the default axis-aligned plot. game.plotShape is either null
   (the full rectangle) or exactly four [x,y] tile-CORNER lattice vertices
   (integers, 0..GW / 0..GH), listed once around a simple (non-crossing)
   quad. The mask is derived, never stored: rebuildPlotMask() only runs on
   setup/load (see setWorldSize/setPlotShape below), never per frame. */
let plotMask=null;
function rebuildPlotMask(){
  if (!game.plotShape){ plotMask=null; return; }
  const verts=game.plotShape, mask=new Uint8Array(Math.max(0,GW*GH));
  for (let y=0;y<GH;y++) for (let x=0;x<GW;x++)
    if (polygonContains(x+0.5,y+0.5,verts)) mask[y*GW+x]=1;
  plotMask=mask;
}
// the one legality predicate for "is this the player's lot": bounds, then
// the mask lookup (or true everywhere when no shape is set). Allocation-free
// so it's cheap to call from placement/collision loops.
function onPlot(x,y){
  if (x<0||y<0||x>=GW||y>=GH) return false;
  return plotMask ? !!plotMask[y*GW+x] : true;
}
// Ray-vs-polygon-boundary hit test, used by the compass to find where a
// direction ray leaves an irregular lot instead of the default rectangle.
// verts are plotShape's tile-CORNER lattice coords; origin/dir are in the
// tile-CENTER space screenOfFlat uses, so each vertex shifts -0.5 first.
// Returns the smallest non-negative t (origin + t*dir), or null if the ray
// never crosses an edge (e.g. origin sits outside a concave shape).
function rayPolygonExitT(origin,dir,verts){
  let best=null;
  for (let i=0;i<verts.length;i++){
    const ax=verts[i][0]-0.5, ay=verts[i][1]-0.5;
    const bx=verts[(i+1)%verts.length][0]-0.5, by=verts[(i+1)%verts.length][1]-0.5;
    const ex=ax-origin[0], ey=ay-origin[1], sx=bx-ax, sy=by-ay;
    const denom=dir[0]*sy-dir[1]*sx;
    if (Math.abs(denom)<1e-9) continue;             // parallel to this edge
    const t=(ex*sy-sx*ey)/denom, u=(ex*dir[1]-dir[0]*ey)/denom;
    if (t>=0 && u>=-1e-6 && u<=1+1e-6 && (best===null||t<best)) best=t;
  }
  return best;
}
function plotEdgesCross(a,b,c,d){ // strict segment intersection (CCW test)
  const ccw=(p,q,r)=>(r[1]-p[1])*(q[0]-p[0])>(q[1]-p[1])*(r[0]-p[0]);
  return ccw(a,c,d)!==ccw(b,c,d) && ccw(a,b,c)!==ccw(a,b,d);
}
// null clears the shape (full rectangle). Otherwise: exactly four vertices,
// rounded to integers and clamped onto the lattice, non-self-intersecting
// (only the two diagonally-opposite edge pairs of a simple quad can cross),
// and enclosing at least 9 tiles (reject slivers). Returns true/false.
function setPlotShape(verts){
  if (verts===null || verts===undefined){
    game.plotShape=null;
  } else {
    if (!Array.isArray(verts) || verts.length!==4 || !verts.every(v=>Array.isArray(v)&&v.length>=2))
      return false;
    const clean=verts.map(v=>[
      Math.max(0,Math.min(GW,Math.round(+v[0]))),
      Math.max(0,Math.min(GH,Math.round(+v[1])))
    ]);
    if (clean.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y))) return false;
    if (plotEdgesCross(clean[0],clean[1],clean[2],clean[3])) return false;   // edge 0-1 vs 2-3
    if (plotEdgesCross(clean[1],clean[2],clean[3],clean[0])) return false;   // edge 1-2 vs 3-0
    let enclosed=0;
    for (let y=0;y<GH;y++) for (let x=0;x<GW;x++)
      if (polygonContains(x+0.5,y+0.5,clean)) enclosed++;
    if (enclosed<9) return false;
    game.plotShape=clean;
  }
  game.plotRev++;
  rebuildPlotMask();
  markGroundChanged({terrain:true});
  markModelChanged();
  return true;
}
/* player-laid terrain (paths, beds, and water) on top of the built-in walkway */
function terrainAt(x,y){ const t=game.terrain[`${x},${y}`]; return (t&&!t.removed)?t:null; }
function tileTerrain(x,y){ const t=terrainAt(x,y); return t?t.k:null; }
/* Elevation as a flat grid, so a lookup is an array index instead of a
   template-string key. screenOf calls elevationAt on every lookup, which makes
   it one of the two or three hottest functions in the renderer: measured 2,600
   calls a frame at 0.0485us each, of which the STRING was ~85% — screenOf cost
   0.0965us and screenOfFlat, the identical maths without this call, cost
   0.0075us. Most gardens have no elevation at all and were paying it in full.

   Keyed on terrainRev, which is exactly the signal an elevation edit already
   raises (LAYER_CACHES gives `elevation` a `trace`, and trace bumps it) and
   which a planting edit never raises — so a paint drag does not rebuild this.
   Object identity and the plot size ride along to catch a wholesale swap.
   Int8Array is enough: ELEV_MIN/MAX are -2 and 7. */
let elevGrid={rev:-1, ref:null, gw:-1, gh:-1, g:null, empty:true, lo:0, hi:0};
function elevationGrid(){
  const src=game.elevation;
  if (elevGrid.rev===game.terrainRev && elevGrid.ref===src && elevGrid.gw===GW && elevGrid.gh===GH)
    return elevGrid;
  const g=new Int8Array(GW*GH); let empty=true, sunken=false, lo=0, hi=0;
  for (const k in src||{}){
    const e=src[k]; if (!e || e.removed) continue;
    const h=+e.h; if (!Number.isFinite(h)) continue;
    const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1);
    if (!(x>=0 && y>=0 && x<GW && y<GH)) continue;   // off-grid: the slow path below still finds it
    const v=Math.max(ELEV_MIN,Math.min(ELEV_MAX,h|0));
    g[y*GW+x]=v; if (v) empty=false; if (v<0) sunken=true;
    if (v<lo) lo=v; if (v>hi) hi=v;
  }
  /* lo/hi: the lowest and highest level any in-grid tile stands at (0 when
     flat). Recorded for tileAt, which used to probe all six non-zero levels on
     every pointermove of a garden that has none. Only the LAST write per tile
     lands in g, so a duplicate key could in principle widen this range beyond
     what g holds — harmless, since a wider range only probes more. */
  /* Soft ground (0.9.156): a tile whose record is mounded (`m`), with no wall
     facing, no step and no water on it. Water stays flat at the bottom of a
     swale, and a faced or stepped tile is built, not shaped. */
  /* A berm's TOE is soft ground at grade: its level is 0, which is what every
     rule reads, and its record keeps only the little height (`z`) the drawing
     needs to feather the berm out into the lawn. */
  let soft=null, anySoft=false;
  for (const k in src||{}){
    const e=src[k]; if (!e || e.removed || !e.m || e.s || wallStyleId(e.w)!=='none') continue;
    const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1);
    if (!(x>=0 && y>=0 && x<GW && y<GH)) continue;
    if (!g[y*GW+x] && !(Number.isFinite(+e.z) && e.z!==null && +e.z)) continue;
    const t=game.terrain && game.terrain[k];
    if (t && !t.removed && t.k==='water') continue;
    if (!soft) soft=new Uint8Array(GW*GH);
    soft[y*GW+x]=1; anySoft=true;
  }
  elevGrid={rev:game.terrainRev, ref:src, gw:GW, gh:GH, g, empty:empty && !anySoft, sunken, lo, hi, soft, anySoft, cz:null, sc:null};
  if (anySoft){ elevGrid.sc=softCentreGrid(g,soft,src); elevGrid.cz=softCornerGrid(g,soft,elevGrid.sc); }
  return elevGrid;
}
/* The height a soft tile is DRAWN at, at its centre. A berm's tiles carry the
   exact height of its profile (`z`, in levels), which the rules round to the
   whole level they read. A tile shaped by hand (Raise, Lower) has only its level,
   which is eased toward its eight neighbours' (weights 4 / 2 / 1): levels are
   whole 5 in steps, and held at them a slope is a run of little plateaus with a
   kink at every step. Everything that stands on the tile stands at this height
   (drawnLevelAt), so nothing floats. Built tiles keep their level. */
function softCentreGrid(g,soft,src){
  const sc=Float32Array.from(g);
  for (let y=0;y<GH;y++) for (let x=0;x<GW;x++){
    const i=y*GW+x; if (!soft[i]) continue;
    const e=src[x+','+y], z=e && +e.z;
    if (Number.isFinite(z) && e.z!==undefined && e.z!==null){ sc[i]=Math.max(ELEV_MIN,Math.min(ELEV_MAX,z)); continue; }
    let sum=0, wt=0;
    for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++){
      const nx=x+dx, ny=y+dy, w=(dx?1:2)*(dy?1:2);
      const v=(nx<0||ny<0||nx>=GW||ny>=GH) ? g[i] : g[ny*GW+nx];
      sum+=v*w; wt+=w;
    }
    sc[i]=sum/wt;
  }
  return sc;
}
/* The height of every tile CORNER a soft tile touches, in levels. Where all four
   tiles round it are soft it is their mean. Where a built or flat tile touches
   it, the surface comes to that tile's level, so it meets the lawn with no face
   and no gap: ground at grade always, other ground only at or below it, so a
   terrace standing higher keeps its wall and the berm runs to the wall's foot
   (the mean again). Of two such tiles, the higher. NaN where no soft tile
   touches it. */
function softCornerGrid(g,soft,sc){
  const W1=GW+1, cz=new Float32Array(W1*(GH+1)).fill(NaN), round=[];
  for (let cy=0;cy<=GH;cy++) for (let cx=0;cx<=GW;cx++){
    round.length=0;
    for (let j=0;j<4;j++){
      const tx=cx-1+(j&1), ty=cy-1+(j>>1);
      if (tx<0||ty<0||tx>=GW||ty>=GH) continue;
      const i=ty*GW+tx;
      round.push(soft[i] ? {soft:true, v:sc[i]} : {soft:false, v:g[i]});
    }
    cz[cy*W1+cx]=softCornerValue(round);
  }
  return cz;
}
/* One corner, from the tiles round it ({soft, v}: a soft tile's drawn height or a
   built tile's level): NaN with no soft tile, else the rule above. Pure, so the
   guidebook's stage meets its lawn by the same rule. */
function softCornerValue(round){
  let n=0, sum=0, best=null;
  for (const t of round) if (t.soft){ n++; sum+=t.v; }
  if (!n) return NaN;
  const m=sum/n;
  // ground at grade is where every berm and swale starts: a swale meets the lawn above it too
  for (const t of round) if (!t.soft && (t.v<=m+0.5 || t.v===0) && (best===null || t.v>best)) best=t.v;
  return best===null ? m : best;
}
/* The berms and swales of a garden: each 8-connected run of soft ground, with its
   crown (the tile standing highest, or lowest for a swale), its level there, and
   the earth it holds in cubic inches, worked out from the surface as drawn: a
   tile's four triangles, each a prism standing on grade under its three heights.
   Kept with the elevation grid, so it is redone only when the ground changes. */
let softComponentCache={grid:null, list:[], at:null};
function softComponents(){
  const E=game.elevation ? elevationGrid() : null;
  if (!E || !E.anySoft) return [];
  if (softComponentCache.grid===E) return softComponentCache.list;
  const at=new Int32Array(GW*GH).fill(-1), list=[];
  const tileIn2=TILE_IN*TILE_IN, levelIn=ELEV_RISER_IN;
  for (let i=0;i<GW*GH;i++){
    if (!E.soft[i] || at[i]>=0) continue;
    const id=list.length, tiles=[], q=[i]; at[i]=id;
    let up=0, down=0, crown=null, crownV=0, fill=0, cut=0;
    while (q.length){
      const j=q.pop(), x=j%GW, y=(j/GW)|0; tiles.push([x,y]);
      const v=E.sc[j];
      if (Math.abs(v)>Math.abs(crownV)){ crownV=v; crown=[x,y]; }
      if (E.g[j]>up) up=E.g[j];
      if (E.g[j]<down) down=E.g[j];
      // the earth under (over, for a swale) the tile's four triangles: a third of each one's heights
      const c00=softCornerAt(x,y), c10=softCornerAt(x+1,y), c11=softCornerAt(x+1,y+1), c01=softCornerAt(x,y+1);
      const mean=(v/3+(c00+c10+c11+c01)/6)*levelIn;
      if (mean>0) fill+=mean*tileIn2; else cut-=mean*tileIn2;
      for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++){
        const nx=x+dx, ny=y+dy; if (nx<0||ny<0||nx>=GW||ny>=GH) continue;
        const k=ny*GW+nx; if (!E.soft[k] || at[k]>=0) continue;
        at[k]=id; q.push(k);
      }
    }
    list.push({id, tiles, crown, crownV, up, down, swale:Math.abs(down)>up, fillCuIn:fill, cutCuIn:cut});
  }
  softComponentCache={grid:E, list, at};
  return list;
}
function softComponentAt(x,y){
  if (!isSoftTile(x,y)) return null;
  const list=softComponents(), id=softComponentCache.at[y*GW+x];
  return id>=0 ? list[id] : null;
}
function isSoftTile(x,y){
  if (!game.elevation || !(x>=0 && y>=0 && x<GW && y<GH)) return false;
  const E=elevationGrid();
  return E.anySoft && E.soft[y*GW+x]===1;
}
function anySoftGround(){ return !!(game.elevation && elevationGrid().anySoft); }
function softCornerAt(cx,cy){
  const E=elevationGrid(); if (!E.cz || cx<0 || cy<0 || cx>GW || cy>GH) return 0;
  const v=E.cz[cy*(GW+1)+cx];
  return Number.isNaN(v) ? 0 : v;
}
/* The drawn height of a soft tile at a point in it, (u,v) from its corner (x,y)
   in tile units: the triangle of its four that holds the point, centre at the
   tile's own level and corners from softCornerGrid. */
/* The level a tile is drawn at, at its centre: its own, or a soft tile's eased
   height (softCentreGrid). screenOf stands everything on this. */
function drawnLevelAt(x,y){
  if (!game.elevation) return 0;
  const gx=Math.round(x), gy=Math.round(y);
  if (gx>=0 && gy>=0 && gx<GW && gy<GH){
    const E=elevationGrid(); if (E.empty) return 0;
    const i=gy*GW+gx;
    return E.anySoft && E.soft[i] ? E.sc[i] : E.g[i];
  }
  return elevationAt(x,y);
}
function softTileHeight(x,y,u,v){
  const h=drawnLevelAt(x,y);
  const c00=softCornerAt(x,y), c10=softCornerAt(x+1,y), c01=softCornerAt(x,y+1), c11=softCornerAt(x+1,y+1);
  const d1=u-v, d2=u+v-1;
  if (d1>=0 && d2<=0) return c00+(c10-c00)*u+(2*h-c00-c10)*v;            // the edge y = 0
  if (d1>=0)          return c10+(c11-c10)*v+(2*h-c10-c11)*(1-u);        // x = 1
  if (d2>=0)          return c01+(c11-c01)*u+(2*h-c01-c11)*(1-v);        // y = 1
  return c00+(c01-c00)*v+(2*h-c00-c01)*u;                                // x = 0
}
/* The height the ground is DRAWN at, at a point in tile-corner space: a tile's
   level, or a soft tile's surface. On a tile edge, a soft tile beside it answers
   first when asked (soft), so a soft region's own outline stays on its surface. */
function groundHeightAt(px,py,soft){
  let tx=Math.floor(px), ty=Math.floor(py);
  if (soft && !isSoftTile(tx,ty)){
    const ex=px===tx, ey=py===ty;
    if (ex && isSoftTile(tx-1,ty)) tx--;
    else if (ey && isSoftTile(tx,ty-1)) ty--;
    else if (ex && ey && isSoftTile(tx-1,ty-1)){ tx--; ty--; }
  }
  if (tx<0||ty<0||tx>=GW||ty>=GH) return 0;
  return isSoftTile(tx,ty) ? softTileHeight(tx,ty,px-tx,py-ty) : elevationAt(tx,ty);
}
/* A soft tile on screen: its four triangles, each the centre and one edge, as the
   flat points (the tile at grade), the lifted points, and the canvas transform
   that carries the first onto the second (x stays, y is sheared by the height).
   A painter that draws a tile at grade draws it on the slope through this. */
function softTileTris(x,y,W,H){
  const h=drawnLevelAt(x,y), flat=screenOfFlat(x,y,W,H), ctr=[flat[0],flat[1]+TILE_H/2];
  const cs=[[0,0],[1,0],[1,1],[0,1]].map(([ox,oy])=>({c:[ox,oy], f:screenOfCorner(x+ox,y+oy,W,H), z:softCornerAt(x+ox,y+oy)}));
  const inG=(tx,ty)=>tx>=0&&ty>=0&&tx<GW&&ty<GH;
  return softTileGeom(h,ctr,cs,
    (dx,dy)=>inG(x+dx,y+dy) ? drawnLevelAt(x+dx,y+dy) : h,
    (dx,dy)=>inG(x+dx,y+dy) ? isSoftTile(x+dx,y+dy) : null,
    game.rot);
}
/* A soft tile's triangles, plane, outline and lights from its parts, with no game
   state: h its drawn centre height, ctr the flat screen point of its centre, cs
   its four corners in order ((0,0),(1,0),(1,1),(0,1): {c offset, f flat screen
   point, z height}), D(dx,dy) the drawn height of the tile at that offset, S(dx,dy)
   whether it is soft (null off the ground), rot the view's turn. The garden and
   the guidebook's stage both build a tile through this. */
function softTileGeom(h,ctr,cs,D,S,rot){
  /* Light from the eased slope, not from each triangle's own plane, and per
     VERTEX: the light at a tile's centre comes from its central differences, at a
     corner from the mean of the four tiles round it, so two triangles sharing an
     edge agree along it and the light runs across a berm without a facet. A tile
     is then filled with the linear ramp that fits its five (softTileFill), one
     canvas linear gradient. */
  const grad=(tx,ty)=>[(D(tx+1,ty)-D(tx-1,ty))/2,(D(tx,ty+1)-D(tx,ty-1))/2];
  const gC=grad(0,0);
  /* At a corner on built or flat ground the light is flat ground's (none), so a
     berm fades into the lawn round it rather than stopping at a lit edge. */
  const gCorner=(cx,cy)=>{ let gx=0, gy=0;
    for (const [tx,ty] of [[cx-1,cy-1],[cx,cy-1],[cx-1,cy],[cx,cy]]){
      if (S(tx,ty)===false) return [0,0];
      const q=grad(tx,ty); gx+=q[0]; gy+=q[1]; }
    return [gx/4,gy/4]; };
  const out=[];
  for (let i=0;i<4;i++){
    const a=cs[i], b=cs[(i+1)%4], P=[ctr,a.f,b.f], Z=[h,a.z,b.z];
    // the plane z = A x + B y + C through the three flat points
    const x1=P[1][0]-P[0][0], y1=P[1][1]-P[0][1], z1=Z[1]-Z[0];
    const x2=P[2][0]-P[0][0], y2=P[2][1]-P[0][1], z2=Z[2]-Z[0];
    const det=(x1*y2-x2*y1)||1e-9, A=(z1*y2-z2*y1)/det, B=(x1*z2-x2*z1)/det, C=Z[0]-A*P[0][0]-B*P[0][1];
    const k=ELEV_STEP;
    const ga=gCorner(...a.c), gb=gCorner(...b.c);
    const vl=[softSlopeLight(gC[0],gC[1],rot), softSlopeLight(ga[0],ga[1],rot), softSlopeLight(gb[0],gb[1],rot)];
    out.push({f:P, l:P.map((p,j)=>[p[0],p[1]-Z[j]*k]), z:Z, m:[1,-k*A,0,1-k*B,0,-k*C], vl, light:(vl[0]+vl[1]+vl[2])/3});
  }
  /* The plane that fits the tile's centre and four corners best (least squares),
     as a shear like each triangle's: the tile's marks (grass blades, grain) are
     drawn ONCE through it, clipped to the tile, where drawing them once a triangle
     cost four times the flat tile. A blade lands within a fraction of a level of
     the surface, which a blade's own height hides. */
  const pts=[[ctr[0],ctr[1],h]].concat(cs.map(c=>[c.f[0],c.f[1],c.z]));
  let sx=0,sy=0,sz=0,sxx=0,syy=0,sxy=0,sxz=0,syz=0;
  const mx=ctr[0], my=ctr[1];
  for (const [px,py,pz] of pts){ const u=px-mx, v=py-my; sx+=u; sy+=v; sz+=pz; sxx+=u*u; syy+=v*v; sxy+=u*v; sxz+=u*pz; syz+=v*pz; }
  const n=pts.length, d=sxx*syy-sxy*sxy;
  const A=d ? (sxz*syy-syz*sxy)/d : 0, B=d ? (syz*sxx-sxz*sxy)/d : 0, C0=sz/n-A*sx/n-B*sy/n;
  const k=ELEV_STEP;
  out.plane=[1,-k*A,0,1-k*B,0,-k*(C0-A*mx-B*my)];
  out.outline=cs.map((c)=>[c.f[0],c.f[1]-c.z*k]);
  // the light at the centre and the four corners, lifted, for a single ramp across the tile
  out.lights=[[ctr[0],ctr[1]-h*k,out[0].vl[0]]].concat(out.map((t,i)=>[out.outline[i][0],out.outline[i][1],t.vl[1]]));
  return out;
}
/* Light on a soft triangle, from the upper left of the SCREEN as every structure
   here is lit: positive where it faces the light more than flat ground does. */
const SOFT_LIGHT=(()=>{ const v=[-0.55,-0.22,0.8], n=Math.hypot(...v); return v.map(c=>c/n); })();
function softSlopeLight(gx,gy,rot){
  const zs=ELEV_RISER_IN/TILE_IN, [vx,vy]=worldDirToView(-gx*zs,-gy*zs,rot===undefined ? game.rot : rot);
  const L=Math.hypot(vx,vy,1);
  return (vx*SOFT_LIGHT[0]+vy*SOFT_LIGHT[1]+SOFT_LIGHT[2])/L - SOFT_LIGHT[2];
}
// a colour lit or shaded by softSlopeLight, in whole steps (shade's cache is keyed on them)
const SOFT_SHADE_K=300;
function softShade(col,light){ const a=Math.round(light*SOFT_SHADE_K); return a ? shade(col,a) : col; }
/* One fill for a whole soft tile: the linear ramp that best fits the light at its
   centre and its four corners (least squares), so a tile costs one gradient where
   one a triangle cost four; neighbours share their corners' light, so the ramps
   meet nearly level across an edge. */
function softTileFill(ctx,tris,col){ return softRampFill(ctx,tris.lights,v=>softShade(col,v)); }
/* The linear ramp of `tone` that fits lights at points [x,y,light], as a canvas
   gradient: exact on a triangle's three, the least-squares fit on a tile's five. */
function softRampFill(ctx,L,tone){
  let sx=0,sy=0,sv=0,sxx=0,syy=0,sxy=0,sxv=0,syv=0;
  const mx=L[0][0], my=L[0][1];
  for (const [px,py,v] of L){ const u=px-mx, w=py-my; sx+=u; sy+=w; sv+=v; sxx+=u*u; syy+=w*w; sxy+=u*w; sxv+=u*v; syv+=w*v; }
  const n=L.length, d=sxx*syy-sxy*sxy;
  const A=d ? (sxv*syy-syv*sxy)/d : 0, B=d ? (syv*sxx-sxv*sxy)/d : 0, c0=sv/n-A*sx/n-B*sy/n;
  let lo=Infinity, hi=-Infinity;
  for (const [px,py] of L){ const v=c0+A*(px-mx)+B*(py-my); if (v<lo) lo=v; if (v>hi) hi=v; }
  const g2=A*A+B*B;
  if (hi-lo<0.004 || g2<1e-12) return tone((lo+hi)/2);
  const t0=(lo-c0)/g2, t1=(hi-c0)/g2;
  const gr=ctx.createLinearGradient(mx+A*t0,my+B*t0,mx+A*t1,my+B*t1);
  gr.addColorStop(0,tone(lo)); gr.addColorStop(1,tone(hi));
  return gr;
}
/* One soft tile's ground: its outline filled with the tile's ramp, bled a little
   so no seam shows between tiles, then its marks (`marks()`, which draws the
   tile's blades or grain at grade) once, clipped to it, through its plane. The
   garden's paintSoftTile and the guidebook's stage both draw a tile through it. */
function drawSoftTileGround(ctx,tris,col,marks){
  const ol=tris.outline, outline=()=>{ ctx.beginPath(); ol.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); };
  const lit=softTileFill(ctx,tris,col);
  outline(); ctx.fillStyle=lit; ctx.fill(); ctx.strokeStyle=lit; ctx.lineWidth=1.2; ctx.stroke();
  if (!marks) return;
  ctx.save(); outline(); ctx.clip(); ctx.transform(...tris.plane);
  marks();
  ctx.restore();
}
/* The wash over a material's grain (softShadeOverlay): white lightens, black
   darkens, through soft-light, by an alpha that rises with the light to a cap. */
const SOFT_WASH={lift:2.8, liftMax:0.6, sink:3.2, sinkMax:0.7};
/* `up` says which side a light of exactly 0 belongs to: clear white starts a ramp
   that goes up from it, clear black ends one that comes up to it. */
function softWashTone(v,up){
  return (v>0 || (v===0 && up)) ? `rgba(255,255,255,${Math.min(SOFT_WASH.liftMax,v*SOFT_WASH.lift).toFixed(3)})`
                                : `rgba(0,0,0,${Math.min(SOFT_WASH.sinkMax,-v*SOFT_WASH.sink).toFixed(3)})`;
}
/* One soft triangle's wash, from its three corners [x,y] and their lights V: the
   EXACT plane of light through them, as a gradient that follows softWashTone to
   the letter. The tone is not linear in the light: it changes colour at 0 (black
   to white) and stops at two caps. A gradient from tone(lo) to tone(hi) alone
   interpolates straight across those bends, so two triangles sharing an edge, each
   with its own lo and hi, gave that edge two different washes; drawn over a bed
   on a berm, every triangle edge showed, a diamond grid across the mound (0.9.168).
   So a stop goes at each bend the ramp crosses, zero being a pair (black, then
   white, both clear), and a ramp that starts or ends at exactly 0 (a corner on
   flat ground) takes the clear colour of its own side, or it runs through grey.
   Between stops the colour is constant and only the alpha moves, linearly in the
   light, which is the same whether a browser interpolates premultiplied or not;
   and the light is the same at a shared corner from either side, so the wash runs
   on across the edge. */
const SOFT_WASH_BENDS=[-SOFT_WASH.sinkMax/SOFT_WASH.sink, 0, SOFT_WASH.liftMax/SOFT_WASH.lift];
function softWashFill(ctx,P,V){
  let lo=V[0], hi=V[0];
  if (V[1]<lo) lo=V[1]; if (V[1]>hi) hi=V[1]; if (V[2]<lo) lo=V[2]; if (V[2]>hi) hi=V[2];
  if (hi-lo<0.004) return softWashTone((lo+hi)/2);
  const x1=P[1][0]-P[0][0], y1=P[1][1]-P[0][1], v1=V[1]-V[0];
  const x2=P[2][0]-P[0][0], y2=P[2][1]-P[0][1], v2=V[2]-V[0];
  const det=x1*y2-x2*y1;
  if (!det) return softWashTone((lo+hi)/2);
  // the light rises along (A,B) at g2 a unit; the gradient runs from lo to hi along it,
  // set out from the first corner so it stays beside the triangle
  const A=(v1*y2-v2*y1)/det, B=(x1*v2-x2*v1)/det, g2=A*A+B*B;
  if (g2<1e-12) return softWashTone((lo+hi)/2);
  const s0=(lo-V[0])/g2, s1=(hi-V[0])/g2, span=hi-lo;
  const gr=ctx.createLinearGradient(P[0][0]+A*s0,P[0][1]+B*s0,P[0][0]+A*s1,P[0][1]+B*s1);
  gr.addColorStop(0,softWashTone(lo,true));
  for (const b of SOFT_WASH_BENDS){
    if (!(b>lo && b<hi)) continue;
    const at=(b-lo)/span;
    if (b===0){ gr.addColorStop(at,'rgba(0,0,0,0)'); gr.addColorStop(at,'rgba(255,255,255,0)'); }
    else gr.addColorStop(at,softWashTone(b));
  }
  gr.addColorStop(1,softWashTone(hi,false));
  return gr;
}
/* Does this garden hold any ground BELOW grade? The face of a hollow belongs
   to the tiles AROUND it, which sit at grade and carry no elevation record, so
   "is this tile raised" is the wrong question to early-out on — but asking it
   is free and true for every garden that has never dug. */
function elevationHasSunken(){
  const src=game.elevation;
  if (!src) return false;
  return !!elevationGrid().sunken;
}
function elevationAt(x,y){
  const src=game.elevation;
  if (!src) return 0;
  const gx=Math.round(x), gy=Math.round(y);        // Math.round, not |0: a plant's
  if (gx>=0 && gy>=0 && gx<GW && gy<GH){           // sub-tile offset must round, not truncate
    const E=elevationGrid();
    return E.empty ? 0 : E.g[gy*GW+gx];
  }
  // outside the grid — vanishingly rare (a neighbour probe at the plot edge),
  // and the only way a legacy blob's off-plot record stays visible
  const e=src[gx+','+gy];
  return (e && !e.removed && Number.isFinite(+e.h)) ? Math.max(ELEV_MIN,Math.min(ELEV_MAX,+e.h|0)) : 0;
}
/* `soft` true marks the tile as shaped earth (a berm, a swale, a Raise stroke),
   false makes it built ground; left out, the tile keeps what it was. */
function setElevationAt(x,y,h,soft,z){
  const k=`${x},${y}`, n=Math.max(ELEV_MIN,Math.min(ELEV_MAX,+h|0));
  const was=game.elevation && game.elevation[k], wasSoft=!!(was && !was.removed && was.m);
  const zz=Number.isFinite(z) ? Math.round(Math.max(ELEV_MIN,Math.min(ELEV_MAX,z))*100)/100 : undefined;
  if (n===elevationAt(x,y) && (soft===undefined || wasSoft===!!soft)
      && (zz===undefined || (was && !was.removed && was.z===zz))
      && (n!==0 || soft!==true || wasSoft) && !(n===0 && soft===undefined && wasSoft)) return false;
  if (!game.elevation) game.elevation={};
  /* Merge, never replace: the retaining-wall facing rides this record (w), so
     writing a bare {h,t} silently stripped the wall off a terrace the moment its
     height changed — raise a walled bank one more course and the stone was gone,
     with nothing said. Levelling to 0 does drop it, and should: there is no
     exposed face left to hold anything up. */
  const cur=game.elevation && game.elevation[k], live=(cur&&!cur.removed)?cur:null;
  /* At grade the record survives only to carry a wall that still has a face:
     levelling a terrace beside a sunken patio leaves this tile the patio's RIM,
     and stripping its facing would undo a wall the gardener painted. A grade
     tile falls away only toward a lower neighbour, and the neighbours did not
     move, so asking them is exact. */
  const keepWall=n===0 && live && wallStyleId(live.w)!=='none'
    && ELEV_DIRS.some(([dx,dy])=>{ const nx=x+dx, ny=y+dy;
      return nx>=0 && ny>=0 && nx<GW && ny<GH && elevationAt(nx,ny)<0; });
  // a berm's toe: grade, shaped, with only its drawn height (elevationGrid)
  const toe=n===0 && soft===true && zz!==undefined && Math.abs(zz)>=0.1;
  if (n===0 && !keepWall && !toe) clearTile('elevation',k);
  else { const rec=Object.assign({},live,{h:n,t:Date.now()}); delete rec.s;   // a step raised or lowered is a step no longer
    if (soft===true) rec.m=true; else if (soft===false) delete rec.m;
    // a berm's exact height goes with its level: a new level by hand drops it
    if (zz!==undefined && rec.m) rec.z=zz; else if (!live || live.h!==n || !rec.m) delete rec.z;
    setTile('elevation',k,rec); }
  tidyGradeWallsAround(x,y);
  return true;
}
/* A grade-level elevation record exists only to carry a wall facing a hollow
   (paintWallAt, setTerraceTile). When the hollow beside it is filled or erased
   there is nothing left to face, and the record is a tombstone that would ride
   every save -- so drop it. Only the four neighbours can have lost their face. */
function tidyGradeWallsAround(x,y){
  if (!game.elevation) return;
  for (const [dx,dy] of ELEV_DIRS){
    const nx=x+dx, ny=y+dy, nk=`${nx},${ny}`, ne=game.elevation[nk];
    if (!ne || ne.removed || ne.m || elevationAt(nx,ny)!==0) continue;
    if (!elevationDropDirs(nx,ny).length) clearTile('elevation',nk);
  }
}
/* A retaining wall lives on the exposed face of a level change, and that face
   belongs to the HIGHER tile — it is the higher tile drawElevationSides paints.
   So the material is stored there, on the elevation record itself. */
const ELEV_DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
function edgingAt(x,y){
  const t=game.terrain && game.terrain[`${x},${y}`];
  return (t && !t.removed) ? edgingStyleId(t.e) : 'none';
}
function wallStyleAt(x,y){
  const e=game.elevation && game.elevation[`${x},${y}`];
  return (e && !e.removed) ? wallStyleId(e.w) : 'none';
}
/* A step's downhill direction ([dx,dy], one of ELEV_DIRS), or null for any tile
   that is not a step (normalizeStepDraft, core.js). */
function stepDirAt(x,y){
  const e=game.elevation && game.elevation[`${x},${y}`];
  return (e && !e.removed && e.s>=1 && e.s<=4) ? ELEV_DIRS[(e.s|0)-1] : null;
}
// the directions this tile actually falls away in — where a wall has a face
function elevationDropDirs(x,y){
  const h=elevationAt(x,y), out=[];
  if (isSoftTile(x,y)) return out;
  ELEV_DIRS.forEach(([dx,dy],i)=>{
    if (x+dx<0||y+dy<0||x+dx>=GW||y+dy>=GH) return;
    // soft ground beside it: a face only down to where the surface meets it
    if (isSoftTile(x+dx,y+dy)){ if (softFaceDrop(x,y,dx,dy,h)>=0.5) out.push(i); return; }
    if (h-elevationAt(x+dx,y+dy) > 0) out.push(i);
  });
  return out;
}
function applyElevationTool(x,y){
  const h=elevationAt(x,y);
  if (game.tool==='level') return setElevationAt(x,y,0);
  if (game.tool!=='raise' && game.tool!=='lower') return false;
  const n=h+(game.tool==='raise'?1:-1);
  /* Shaped earth (0.9.156). Ground at grade, or ground already shaped, comes up
     soft; a built terrace or bank (a record without `m`) stays built, and a
     faced or stepped tile is not shaped. */
  const e=game.elevation && game.elevation[x+','+y], live=e && !e.removed ? e : null;
  const built=!!(live && (live.s || wallStyleId(live.w)!=='none'));
  const soft=!built && (!live || !live.h || !!live.m);
  if (soft && !softSlopeOk(x,y,n)){ lastElevationSteep=true; return false; }
  return setElevationAt(x,y,n,soft?true:undefined);
}
/* Would this tile, at level n, stand within BERM_SLOPE_MAX of every one of its
   eight neighbours? (A neighbour off the plot does not count.) */
let lastElevationSteep=false;
function softSlopeOk(x,y,n){
  for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++){
    if (!dx && !dy) continue;
    const nx=x+dx, ny=y+dy;
    if (nx<0||ny<0||nx>=GW||ny>=GH || !onPlot(nx,ny)) continue;
    if (Math.abs(n-elevationAt(nx,ny))>BERM_SLOPE_MAX) return false;
  }
  return true;
}

/* ---------- isometric math + view rotation ----------
   The camera always looks at VIEW space; game.rot rotates world tiles
   into it in 90-degree steps so the garden can be seen from any side.
   World logic (movement, planting, saves) never changes — only the
   world<->view mapping. */
let cam = {x:0,y:0};
function isoX(x,y){ return (x-y)*TILE_W/2; }
function isoY(x,y){ return (x+y)*TILE_H/2; }
function worldToView(x,y){
  switch(game.rot){
    case 1:  return [y, GW-1-x];
    case 2:  return [GW-1-x, GH-1-y];
    case 3:  return [GH-1-y, x];
    default: return [x,y];
  }
}
function viewToWorld(vx,vy){
  switch(game.rot){
    case 1:  return [GW-1-vy, vx];
    case 2:  return [GW-1-vx, GH-1-vy];
    case 3:  return [vy, GH-1-vx];
    default: return [vx,vy];
  }
}
/* Tile-CORNER lattice, which is a different space from the tile lattice and
   rotates differently. `worldToView` reflects around tile INDICES (`GW-1-x`),
   and tile x owns corners {x, x+1} — so putting a corner through the tile
   transform lands on the corner set of the NEXT tile over. It happens to be
   right at rot 0, because `screenOfFlat(tileIndex)` is the tile's top corner
   and the two lattices coincide there; at rot 1/2/3 the geometry was measured
   38px (a whole tile height) out of place, which is the building outline
   floating off its own footprint and the organic terrain blob sliding off its
   tiles. The corner lattice has GW+1 points, so its reflection is `GW-cx`.
   Equivalently: worldToView(c-0.5) + 0.5, since a corner is a tile shifted half
   a tile and the reflection turns that +0.5 into a -0.5. */
function cornerToView(cx,cy){
  switch(game.rot){
    case 1:  return [cy, GW-cx];
    case 2:  return [GW-cx, GH-cy];
    case 3:  return [GH-cy, cx];
    default: return [cx,cy];
  }
}
function screenOfCorner(cx,cy,W,H){ const [vx,vy]=cornerToView(cx,cy); return viewScreen(vx,vy,W,H); }
/* Direction vectors, the other way: the linear part of worldToView, i.e. where
   one tile STEP goes. Pure in `rot`, because the guidebook's stage turns on its
   own rotation rather than game.rot, and isoAxes is derived from this rather
   than typed out as a table — the table it replaced had x negated at rot 1 and
   3, a mirror image of the true basis. */
function worldDirToView(dx,dy,rot){
  switch(rot&3){
    case 1:  return [ dy,-dx];
    case 2:  return [-dx,-dy];
    case 3:  return [-dy, dx];
    default: return [dx,dy];
  }
}
function viewDirToWorld(dvx,dvy){ // direction vectors: linear part of viewToWorld
  switch(game.rot){
    case 1:  return [-dvy, dvx];
    case 2:  return [-dvx,-dvy];
    case 3:  return [ dvy,-dvx];
    default: return [dvx,dvy];
  }
}
function viewScreen(vx,vy,W,H){ return [W/2 + isoX(vx,vy) - cam.x, H*0.24 + isoY(vx,vy) - cam.y]; }
function screenOfFlat(x,y,W,H){ const [vx,vy]=worldToView(x,y); return viewScreen(vx,vy,W,H); }
/* Lifts the point screenOfFlat just made rather than building a second one.
   Safe because that array is freshly created by viewScreen on every call and
   nothing else can be holding it — and this is one of the two or three hottest
   functions in the renderer, so a pair of allocations saved here is thousands
   a frame. Do NOT copy this pattern onto a function that can return a shared or
   cached array. */
function screenOf(x,y,W,H){ const p=screenOfFlat(x,y,W,H); p[1]-=drawnLevelAt(x,y)*ELEV_STEP; return p; }
function plantOffset(p){
  const ox=Number(p&&p.ox), oy=Number(p&&p.oy);
  return {ox:Number.isFinite(ox)?ox:0, oy:Number.isFinite(oy)?oy:0};
}
function plantScreenOf(x,y,p,W,H){
  /* A plant standing in a container stands on the COMPOST, in the middle of the
     vessel — not on the ground, and not on its own origin tile. This is the one
     choke point the plant AND bulb passes share, so both are decided here and a
     pot of tulips and a pot of sedge cannot disagree.

     Centre first, because a vessel wider than a tile is centred on its whole
     footprint (groundCenterRot) while its planting is recorded on the origin
     tile: a 30 in pot and both troughs are 2-3 tiles long, so the plant stood
     half a tile — a whole tile for the 54 in trough — beside the pot it was
     supposed to be in. Ask groundCenterRot rather than re-deriving the midpoint,
     so the two can only ever agree; it returns the ground centre including the
     TILE_H/2 every caller here adds back, so take that off again. */
  const pot=typeof potAt==='function' && potAt(x,y);
  if (pot){
    const s2=groundCenterRot(pot.x,pot.y,potTileSize(pot),W,H);
    s2[1]-=TILE_H/2+potSoilLiftPx(pot);
    return s2;
  }
  // the offset read inline: plantOffset allocates an object, and this runs once
  // per drawn plant per frame
  const ox=Number(p&&p.ox), oy=Number(p&&p.oy);
  let wx=Number.isFinite(ox)?ox:0, wy=Number.isFinite(oy)?oy:0;
  const b=plantWallBounds(x,y);
  if (b){ wx=b.lx>b.hx ? 0 : Math.max(b.lx,Math.min(b.hx,wx));
          wy=b.ly>b.hy ? 0 : Math.max(b.ly,Math.min(b.hy,wy)); }
  // on soft ground a free-planted clump stands on the surface where it is, not at the centre
  if ((wx||wy) && isSoftTile(x,y)){ const sp=screenOfFlat(x+wx,y+wy,W,H); sp[1]-=softTileHeight(x,y,0.5+wx,0.5+wy)*ELEV_STEP; return sp; }
  return screenOf(x+wx, y+wy, W, H);
}
/* A plant on a tile with a capped wall face stands IN the bed, clear of the
   wall's top (0.9.147). A tile is 18 in and a plant stands at its middle, 9 in
   from the face, while a brick top is 8 in across (0.9.146), so a plant on a
   raised bed's edge tile had its foot on the coping and read as standing on the
   wall: the back row sat on the back cap, the front row over the front one. Its
   DRAWING is now kept the top's width plus WALL_PLANT_CLEAR from every capped
   face of its own tile, a free-planting offset clamped the same way. Only where
   it is drawn moves: its tile, its spacing and every rule are unchanged. The
   bounds stay inside +-0.45 so the point rounds onto its own tile, where its
   elevation is read; the cull box's slip already allows a whole tile. A tile
   with faces on both sides of an axis (a wall one tile wide) keeps its middle. */
const WALL_PLANT_CLEAR=6;
function plantWallBounds(x,y){
  const g=elevationGrid();
  if (!(g.hi>0) && !g.sunken) return null;          // no earthworks: the common case, one check
  const st=wallStyle(wallStyleAt(x,y));
  if (!st.cap) return null;
  const h=elevationAt(x,y), off=0.5-Math.min(0.95,(st.topIn+WALL_PLANT_CLEAR)/TILE_IN);
  if (off>=0.45) return null;                       // a thin top (steel) leaves the middle clear
  let lx=-0.45, hx=0.45, ly=-0.45, hy=0.45, any=false;
  if (elevationAt(x+1,y)<h){ hx=Math.min(hx,off); any=true; }
  if (elevationAt(x-1,y)<h){ lx=Math.max(lx,-off); any=true; }
  if (elevationAt(x,y+1)<h){ hy=Math.min(hy,off); any=true; }
  if (elevationAt(x,y-1)<h){ ly=Math.max(ly,-off); any=true; }
  return any ? {lx,hx,ly,hy} : null;
}
/* RAISED-BED SOIL (0.9.152). The planting list billed a raised bed's wall and
   not the soil that fills it. A bed tile above grade is filled from the ground
   to the underside of its surface layer (the bed's own material, `surfaceIn`
   deep, which its Bed row already bills), less what its walls stand on: a
   wall's top is `topIn` thick and stands inside the tile whose face it is, so a
   5 x 3 tile bed in 8 in brick holds 74 x 38 in of soil, not 90 x 54, and a bed
   one tile wide between two such walls holds 2 in across. It is counted a level
   at a time, because a wall stands only where its neighbour is lower: the upper
   wall of a two-tier bed stands on the lower tier's soil, not on the ground. A
   bank (no facing) takes no room. The same wall tops come off every SURFACE
   on a walled tile (surfaceSqInAt): the bed's mulch, a patio's paving and a
   lawn's turf stop at the coping. */
function wallTopInAt(x,y){ const st=wallStyle(wallStyleAt(x,y)); return st.face ? (st.topIn||0) : 0; }
// the level of the ground beside a tile, west, east, north, south
function tileSideLevels(x,y){ return [elevationAt(x-1,y),elevationAt(x+1,y),elevationAt(x,y-1),elevationAt(x,y+1)]; }
// a tile's area inside walls `th` thick, at the layer of earth from level L to L+1
function insideSqIn(th,nb,L){
  const t=i=>nb[i]<=L ? th : 0;
  return Math.max(0,TILE_IN-t(0)-t(1))*Math.max(0,TILE_IN-t(2)-t(3));
}
/* The surface on one tile, in square inches: the tile less any wall tops on it.
   A step is whole, since its tread is laid over its riser. */
function surfaceSqInAt(x,y){
  const g=elevationGrid(), full=TILE_IN*TILE_IN;
  if (!(g.hi>0) && !g.sunken) return full;        // no earthworks: the common case, one check
  if (stepDirAt(x,y)) return full;
  const th=wallTopInAt(x,y);
  return th ? insideSqIn(th,tileSideLevels(x,y),elevationAt(x,y)-1) : full;
}
// cubic inches of soil under one bed tile's surface, from the ground up
function raisedBedFillCuIn(x,y,surfaceIn=BED_DEPTH_IN){
  const h=elevationAt(x,y), R=ELEV_RISER_IN, fill=h*R-surfaceIn;
  if (h<=0 || fill<=0) return 0;
  const th=wallTopInAt(x,y), nb=th ? tileSideLevels(x,y) : null;
  let v=0;
  for (let L=0;L<h;L++){
    const z0=L*R, z1=Math.min((L+1)*R,fill); if (z1<=z0) break;
    v+=(th ? insideSqIn(th,nb,L) : TILE_IN*TILE_IN)*(z1-z0);
  }
  return v;
}
/* Every raised bed tile among `keys` (all the garden's terrain if none), with
   the soil to fill them: cubic yards, the surface inside the walls, the range of
   depths, how many separate beds (4-connected, any height, so a two-tier bed is
   one), whether any is walled, and the surface materials on top. A step is
   paving, never bed. */
function raisedBedSoil(keys,surfaceIn=BED_DEPTH_IN){
  const out={cuYd:0, sqFt:0, lo:Infinity, hi:0, beds:0, tiles:0, walled:false, surfaces:new Set()};
  const g=elevationGrid(); if (!(g.hi>0)) return out;
  const raised=new Set();
  for (const k of (keys || Object.keys(game.terrain||{}))){
    const t=game.terrain[k]; if (!t || t.removed || t.k!=='bed' || t.ex) continue;   // an existing bed is filled already
    const ci=k.indexOf(','), x=+k.slice(0,ci), y=+k.slice(ci+1);
    if (stepDirAt(x,y) || isSoftTile(x,y)) continue;   // a berm's earth is its own line (Berm fill)
    const v=raisedBedFillCuIn(x,y,surfaceIn); if (!(v>0)) continue;
    const d=elevationAt(x,y)*ELEV_RISER_IN-surfaceIn;
    raised.add(k); out.tiles++;
    out.cuYd+=v/46656; out.sqFt+=surfaceSqInAt(x,y)/144;
    out.lo=Math.min(out.lo,d); out.hi=Math.max(out.hi,d);
    if (wallTopInAt(x,y)) out.walled=true;
    out.surfaces.add(bedStyleId(t.c));
  }
  const seen=new Set();
  for (const k of raised){
    if (seen.has(k)) continue;
    out.beds++; seen.add(k);
    const stack=[k];
    while (stack.length){
      const c=stack.pop(), ci=c.indexOf(','), x=+c.slice(0,ci), y=+c.slice(ci+1);
      for (const [dx,dy] of ELEV_DIRS){
        const n=(x+dx)+','+(y+dy);
        if (raised.has(n) && !seen.has(n)){ seen.add(n); stack.push(n); }
      }
    }
  }
  return out;
}
function isHedgePlant(p){
  const D=p && plantDef(p.s,p.v);
  return !!(D && D.look && D.look.hedge);
}
function hedgeRenderDetail(x,y,p,W,H){
  if (!isHedgePlant(p)) return null;
  const base=PLANTS[p.s], group=base && (base.group||p.s);
  const [sx,sy]=screenOf(x,y,W,H);
  const hedgeDirs=[], neighbors={};
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{
    const np=game.plants[`${x+dx},${y+dy}`];
    if (!np || np.removed || !isHedgePlant(np)) return;
    const nb=PLANTS[np.s], ng=nb && (nb.group||np.s);
    if (ng!==group) return;
    const [nx,ny]=screenOf(x+dx,y+dy,W,H);
    neighbors[`${dx},${dy}`]=true;
    hedgeDirs.push([nx-sx,ny-sy]);
  });
  if (!hedgeDirs.length) return null;
  const axis = (neighbors['1,0'] || neighbors['-1,0']) ? [1,0] : [0,1];
  const [ax,ay]=screenOf(x+axis[0],y+axis[1],W,H);
  const hx=ax-sx, hy=ay-sy, hedgeStep=Math.hypot(hx,hy)||1;
  let hedgeAngle=Math.atan2(hy,hx);
  if (hedgeAngle>Math.PI/2) hedgeAngle-=Math.PI;
  if (hedgeAngle<-Math.PI/2) hedgeAngle+=Math.PI;
  return {
    hedgeDirs, hedgeAngle, hedgeAxis:[hx/hedgeStep,hy/hedgeStep], hedgeStep,
    hedgeEndNeg:!neighbors[`${-axis[0]},${-axis[1]}`],
    hedgeEndPos:!neighbors[`${axis[0]},${axis[1]}`]
  };
}
function bambooRenderDetail(x,y,p,W,H){
  const P=p && plantDef(p.s,p.v);
  if (!P || P.form!=='bamboo') return null;
  /* A grove is one SPECIES: black bamboo beside a clumping Fargesia is two
     plantings, not one stand. (It linked by presentation group while all bamboo
     was one record; a selection still joins its own species.) */
  const [sx,sy]=screenOf(x,y,W,H), bambooDirs=[];
  [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].forEach(([dx,dy])=>{
    const np=game.plants[`${x+dx},${y+dy}`];
    if (!np || np.removed) return;
    const NP=plantDef(np.s,np.v);
    if (!NP || NP.form!=='bamboo' || np.s!==p.s) return;
    const [nx,ny]=screenOf(x+dx,y+dy,W,H);
    bambooDirs.push([nx-sx,ny-sy]);
  });
  return bambooDirs.length ? {bambooDirs} : null;
}
function climberRenderDetail(x,y,p,W,H){
  const P=PLANTS[p.s]; if (!P || P.type!=='vine') return null;
  const sup=supportAt(x,y); if (!sup) return null;
  let run=null, ext=null;
  /* Along a fence the frame is the RUN: a climber may spread as far as the
     fence goes either side of it (a few tiles is all a sprite holds), and stops
     at an end post or a gate. */
  if (sup.kind==='fence'){
    run=fenceRunAxis(x,y);
    const along=dir=>{ let k=0, f;
      while (k<4 && (f=fenceAt(x+dir*(k+1)*run[0],y+dir*(k+1)*run[1])) && !f.gate) k++;
      return k; };
    ext=[-(0.5+along(-1)), 0.5+along(1)];
  }
  return climberSupportDetail(sup,x,y,P,isoAxes(),run,ext);
}
/* What a climber grows on, baked into the render detail exactly as a hedge's
   neighbours are — which is the whole reason this feature was affordable. The
   detail is computed once per buildScene and bakePlantKeyParts already folds it
   into the sprite key, so a climber that changes support re-bakes for free and
   nothing new had to learn about caching.
   A pure function of the frame, the tile and the drawing basis, so the garden
   and the guidebook's stage (which has its own camera) hand drawPlant the same
   description. `sup` is what supportAt answers; `run` and `ext` are a fence's
   run and reach, which only the garden can see.
   `ft` is what the plant may REACH here: its own mature height clamped by the
   support, so a 30ft wisteria on a 6ft obelisk fills the obelisk and stops.
   Since 0.9.158 a climber also knows how WIDE its frame is. A flat frame -- a
   fence, a panel, wires, a fan -- hands over `axis` (the screen run), `step`
   (px per tile along it) and `ext`, how far the frame reaches either side of
   this tile in tiles, and the plant spreads by its own real `spread` within
   that: before, every climber was the same 1.6 tiles wide whatever it was on,
   so two roses on a 3 ft trellis spilled a tile past both posts. A round frame
   hands over its radius at the foot and the top (`r0`, `r1`) and its height
   (`fh`). An arch hands over its run, its depth and which leg this tile is, and
   the climber goes up that leg and over the top to the crown. Everything
   screen-shaped is rounded, because it rides the sprite key. */
function climberSupportDetail(sup,x,y,P,axes,run,ext){
  const reachFt=(P.heightIn||P.h*12)/12;
  const out={climb:sup.kind, ft:Math.min(sup.ft, reachFt)};
  const [ax,ay]=axes;
  const r1=v=>Math.round(v*10)/10, r3=v=>Math.round(v*1000)/1000;
  /* On a pergola it climbs the POST and spreads over the roof, so the drawing
     needs where the post stands on screen relative to the tile's centre. */
  if (sup.kind==='pergola'){
    if (sup.post){
      const a=sup.a, b=sup.post[0], r=sup.post[1];
      const wx=a?r:b, wy=a?b:r;
      out.post=[Math.round(ax[0]*wx+ay[0]*wy), Math.round(ax[1]*wx+ay[1]*wy)];
    }
    return out;
  }
  const spec=sup.kind==='fence' ? null : supportStyle(sup.style);
  const form=spec ? spec.form : 'fence';
  if (form==='fence'||form==='panel'||form==='wire'||form==='fan'||form==='arch'){
    const rw=form==='fence' ? (run||[1,0]) : (normalizeFacing(sup.face)%2 ? [0,1] : [1,0]);
    const rv=[rw[0]*ax[0]+rw[1]*ay[0], rw[0]*ax[1]+rw[1]*ay[1]], step=Math.hypot(rv[0],rv[1])||1;
    out.axis=[rv[0]/step, rv[1]/step];
    out.step=r1(step);
    if (form==='fence'){ const e=ext||[-0.5,0.5]; out.ext=[r3(e[0]),r3(e[1])]; return out; }
    const n=Math.max(sup.w,sup.h), i=(x-sup.x)+(y-sup.y), off=i-(n-1)/2, half=inchesToTiles(spec.wIn)/2;
    if (form==='arch'){
      const dw=normalizeFacing(sup.face)%2 ? [1,0] : [0,1], halfD=inchesToTiles(spec.dIn)/2;
      out.span=n; out.leg=i;
      out.side=off<0?-1:1;                 // the leg this tile's climber goes up
      out.off=r3(off); out.hw=r3(half);
      out.run=[r1(rv[0]), r1(rv[1])];
      out.dep=[r1((dw[0]*ax[0]+dw[1]*ay[0])*halfD), r1((dw[0]*ax[1]+dw[1]*ay[1])*halfD)];
      out.fh=r1(feetToPx(spec.ft)); out.sp=SUPPORT_ARCH_SPRING;
      return out;
    }
    out.ext=[r3(-half-off), r3(half-off)];
    // a fan is one plant's frame: narrow at its foot, its full spread at the top
    if (form==='fan'){ const foot=inchesToTiles(6)/2; out.ext0=[r3(-foot-off), r3(foot-off)]; }
    return out;
  }
  const half=inchesToTiles(spec.wIn)/2;
  out.fh=r1(feetToPx(spec.ft));
  if (form==='obelisk'){ out.r0=r1(half*TILE_W*0.95); out.r1=r1(half*TILE_W*0.2); }
  else if (form==='wigwam'){ out.r0=r1(half*Math.SQRT2*TILE_W/2*1.05); out.r1=r1(out.r0*0.16); }
  else { out.r0=out.r1=r1(TILE_W*0.3); }   // foliage wound round a post
  return out;
}
function plantRenderDetail(x,y,p,W,H){
  return climberRenderDetail(x,y,p,W,H) ||
    hedgeRenderDetail(x,y,p,W,H) || bambooRenderDetail(x,y,p,W,H);
}
function viewDepth(x,y){ const [vx,vy]=worldToView(x,y); return vx+vy; }
function plantDepth(x,y,p){
  const o=plantOffset(p);
  return viewDepth(x+o.ox,y+o.oy);
}
function viewPointAt(sx,sy,W,H){
  const rx = sx - W/2 + cam.x, ry = sy - H*0.24 + cam.y - TILE_H/2;
  const fx = (rx/(TILE_W/2) + ry/(TILE_H/2))/2;
  const fy = (ry/(TILE_H/2) - rx/(TILE_W/2))/2;
  return [fx,fy];
}
function worldPointAt(sx,sy,W,H,elev){
  return viewToWorld(...viewPointAt(sx,sy+(elev||0)*ELEV_STEP,W,H));
}
function inWorldTile(x,y){ return x>=0&&y>=0&&x<GW&&y<GH; }
function pointInTileDiamond(sx,sy,x,y,W,H){
  const [tx,ty]=screenOf(x,y,W,H), cx=tx, cy=ty+TILE_H/2;
  const dx=Math.abs(sx-cx)/(TILE_W/2), dy=Math.abs(sy-cy)/(TILE_H/2);
  return dx+dy<=1.0001;
}
function tileAtElevation(sx,sy,W,H,h){
  const [vx,vy]=viewPointAt(sx,sy+h*ELEV_STEP,W,H);
  return viewToWorld(Math.round(vx),Math.round(vy));
}
/* Screen point -> tile, nearest the camera first: a raised tile's top is drawn
   above its ground position, so each level is tried from the highest down
   before the grade inversion. Only the levels the garden actually HOLDS can
   match (elevationAt(x,y)===h is the test), so the loop is bounded by the
   elevation grid's own lo/hi — on a flat garden, which is most of them, it
   runs zero times instead of six. Every canvas pointermove (evPlacement) and
   the renderer's corner inversions come through here. A test compares it with
   the full six-level probe over a grid of screen points at all four rotations. */
/* The soft tile whose drawn surface holds a screen point, nearest the camera, or
   null (0.9.156). A soft tile is drawn as four triangles off its own level, so
   the level probe below finds it only near its centre. */
function softTileAtScreen(sx,sy,W,H){
  const [pvx,pvy]=viewPointAt(sx,sy,W,H).map(Math.round);
  let best=null, bestD=-Infinity;
  const inTri=(t)=>{ const [a,b,c]=t.l;
    const s1=(b[0]-a[0])*(sy-a[1])-(b[1]-a[1])*(sx-a[0]);
    const s2=(c[0]-b[0])*(sy-b[1])-(c[1]-b[1])*(sx-b[0]);
    const s3=(a[0]-c[0])*(sy-c[1])-(a[1]-c[1])*(sx-c[0]);
    return (s1>=0&&s2>=0&&s3>=0)||(s1<=0&&s2<=0&&s3<=0); };
  for (let vy=pvy-5;vy<=pvy+2;vy++) for (let vx=pvx-5;vx<=pvx+2;vx++){
    const [x,y]=viewToWorld(vx,vy);
    if (!isSoftTile(x,y)) continue;
    const d=viewDepth(x,y); if (d<=bestD) continue;
    // the tile's flat diamond, lifted anywhere from its lowest to its highest corner
    const [fx,fy]=screenOfFlat(x,y,W,H), lv=drawnLevelAt(x,y);
    if (sx<fx-TILE_W/2 || sx>fx+TILE_W/2) continue;
    if (sy<fy-(lv+BERM_SLOPE_MAX)*ELEV_STEP || sy>fy+TILE_H-(lv-BERM_SLOPE_MAX)*ELEV_STEP) continue;
    if (softTileTris(x,y,W,H).some(inTri)){ best=[x,y]; bestD=d; }
  }
  return best;
}
function tileAt(sx,sy,W,H){
  const E=game.elevation ? elevationGrid() : null;
  if (E && E.anySoft){
    const soft=softTileAtScreen(sx,sy,W,H), hard=tileAtBuilt(sx,sy,W,H,E);
    if (!soft) return hard;
    const [hx,hy]=hard;
    // a built raised tile drawn in front of the slope still wins where it is drawn
    if (inWorldTile(hx,hy) && !isSoftTile(hx,hy) && elevationAt(hx,hy)!==0
        && pointInTileDiamond(sx,sy,hx,hy,W,H) && viewDepth(hx,hy)>viewDepth(soft[0],soft[1])) return hard;
    return soft;
  }
  return tileAtBuilt(sx,sy,W,H,E);
}
function tileAtBuilt(sx,sy,W,H,E){
  const hi=E ? Math.min(E.hi,ELEV_MAX) : 0, lo=E ? Math.max(E.lo,ELEV_MIN) : 0;
  for (let h=hi; h>=lo; h--){
    if (h===0) continue;
    const [x,y]=tileAtElevation(sx,sy,W,H,h);
    if (inWorldTile(x,y) && elevationAt(x,y)===h && pointInTileDiamond(sx,sy,x,y,W,H)) return [x,y];
  }
  const [vx,vy]=viewPointAt(sx,sy,W,H);
  return viewToWorld(Math.round(vx), Math.round(vy));
}
/* The visible wall faces of one tile, as screen quads: a face is drawn hanging
   below the HIGHER tile's top edge (drawElevationSides), on the two edges that
   face the camera, toward an in-grid neighbour it stands above. `a`/`b` are the
   top edge, `drop` how far it falls; `depth` sorts faces nearest the camera
   last. The same test elevationDropDirs makes, so a face found here is one
   paintWallAt will accept. */
function wallFaceQuads(x,y,W,H){
  const h=elevationAt(x,y), out=[];
  if (isSoftTile(x,y)) return out;
  const [sx,sy]=screenOf(x,y,W,H), cy=sy+TILE_H/2;
  const right=[sx+TILE_W/2,cy], bottom=[sx,sy+TILE_H], left=[sx-TILE_W/2,cy];
  [[1,0,right,bottom],[0,1,bottom,left]].forEach(([dvx,dvy,a,b])=>{
    const [dx,dy]=viewDirToWorld(dvx,dvy), nx=x+dx, ny=y+dy;
    if (!inWorldTile(nx,ny)) return;
    const diff=isSoftTile(nx,ny) ? softFaceDrop(x,y,dx,dy,h) : h-elevationAt(nx,ny);
    if (diff>0) out.push({a,b,drop:diff*ELEV_STEP,depth:viewDepth(x,y)+0.5});
  });
  return out;
}
function pointOnWallFace(px,py,f){
  const x0=Math.min(f.a[0],f.b[0]), x1=Math.max(f.a[0],f.b[0]);
  if (px<x0 || px>x1) return false;
  const t=(px-f.a[0])/((f.b[0]-f.a[0])||1), ey=f.a[1]+t*(f.b[1]-f.a[1]);
  return py>=ey && py<=ey+f.drop;
}
/* Which tile's face is under a screen point, nearest the camera first. The point
   is mapped to a tile at GRADE, so a hollow's face (below its owner's edge) maps
   up to a tile or two in front of the owner, and a terrace's face (above its
   owner's grade edge, by up to ELEV_MAX*ELEV_STEP = 63px at 36 in) maps up to two
   or three tiles BEHIND it. The window reached one tile forward, which held for
   21 in walls and missed the top of a 36 in one (0.9.145). */
function wallFaceAt(sx,sy,W,H){
  if (!game.elevation) return null;
  const [pvx,pvy]=viewPointAt(sx,sy,W,H).map(Math.round);
  let best=null;
  for (let vy=pvy-3;vy<=pvy+3;vy++) for (let vx=pvx-3;vx<=pvx+3;vx++){
    const [x,y]=viewToWorld(vx,vy);
    if (!inWorldTile(x,y)) continue;
    for (const f of wallFaceQuads(x,y,W,H))
      if (pointOnWallFace(sx,sy,f) && (!best || f.depth>best.depth)) best={x,y,depth:f.depth};
  }
  return best;
}
/* Where a press lands for the Wall tool. tileAt answers "whose TOP is under the
   pointer", and a wall face is not anyone's top. On a low raised terrace that
   happened not to matter: its grade fallback lands inside the raised tile's own
   flat footprint, which is where its face hangs. It mattered in two places,
   measured. On a sunken patio the visible walls are the RIM's, hanging over the
   floor, so a tap on the wall itself resolved to the floor -- no face -- and was
   refused with "raise or lower the ground first". And on a terrace three or four
   steps tall the upper half of a face resolved to the next tile along the edge,
   so the facing went on beside where you tapped. A face under the pointer now
   wins, unless a raised top nearer the camera is drawn over it. */
function wallTileAt(sx,sy,W,H){
  const hit=tileAt(sx,sy,W,H), face=wallFaceAt(sx,sy,W,H);
  if (!face) return hit;
  const [hx,hy]=hit;
  if (inWorldTile(hx,hy) && elevationAt(hx,hy)!==0 && pointInTileDiamond(sx,sy,hx,hy,W,H)
      && viewDepth(hx,hy)>face.depth) return hit;
  return [face.x,face.y];
}
function footprintDrawDepth(x,y,w,h){
  return Math.max(
    viewDepth(x,y), viewDepth(x+w-1,y),
    viewDepth(x,y+h-1), viewDepth(x+w-1,y+h-1)
  );
}
function houseDrawDepth(h){
  return footprintDrawDepth(h.x,h.y,h.w,h.h)+0.05;
}
/* The depth a POTTED plant sorts from: its vessel's footprint, not its own
   tile. A container wider than a tile records its planting on the origin tile,
   so a plant in a 3-tile trough sorted a whole tile in front of the far end of
   the very thing it is standing in — the trellis-leg bug (§12e) in a second
   costume. The vessel itself sits a little behind this, so the foliage always
   draws over the rim. */
function potPlantDepth(pot){
  const sz=potTileSize(pot);
  return footprintDrawDepth(pot.x,pot.y,sz.w,sz.h);
}
function isoDiamondPath(ctx,sx,sy,inset){
  const i=inset||0, hw=TILE_W/2-i, hh=TILE_H/2-i*0.5, cy=sy+TILE_H/2;
  ctx.beginPath(); ctx.moveTo(sx,sy+i*0.5); ctx.lineTo(sx+hw,cy);
  ctx.lineTo(sx,sy+TILE_H-i*0.5); ctx.lineTo(sx-hw,cy); ctx.closePath();
}
function tileDiamond(ctx,sx,sy,fill,stroke,dash){
  if (dash){ ctx.save(); ctx.setLineDash(dash); }
  isoDiamondPath(ctx,sx,sy,0);
  if (fill){ ctx.fillStyle=fill; ctx.fill(); }
  if (stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=1.5; ctx.stroke(); }
  if (dash) ctx.restore();
}
/* ---------- retaining walls + steps ----------
   Both live on the exposed FACE of a level change, which is a parallelogram in
   screen space: `a` and `b` are the two ends of its top edge and `drop` is how
   far it falls. Everything is derived from ELEV_RISER_IN, so a wall course and
   a step riser on the same terrace agree by construction. */
function wallCourses(drop,st){
  const inches=drop/ELEV_STEP*ELEV_RISER_IN;
  return Math.max(1,Math.min(14,Math.round(inches/(st.courseIn||6))));   // 12 brick courses in 36 in
}
/* One tile SIDE — 18 real inches — as a screen segment. Everything about a
   run scales off it, so the same painter serves the garden and the plan
   sheet, where a tile is `cell` px instead. */
const TILE_EDGE_PX = Math.hypot(TILE_W/2, TILE_H/2);
const EDGE_IN_PX = TILE_EDGE_PX/TILE_IN;   // draw units per real inch along the ground
const EDGE_RISE_PX = PX_PER_FT/12;         // and up a built face (the fence scale)
/* The thinnest a strip, a rise and a unit may come out, in DEVICE pixels.
   Measured at the opening zoom of a 31-tile plot (38%), a true 2-unit steel
   strip was 0.76px and every metal edging vanished: only the 5-unit brick read
   at all. So the painter asks the context how many device pixels a unit is
   and widens a strip to at least this, which at 100% and over changes nothing. */
const EDGE_MIN_W = 1.8, EDGE_MIN_RISE = 1.1, EDGE_MIN_UNIT = 3.2;
function edgeRunCum(pts){
  const cum=[0];
  for (let i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  return cum;
}
/* A cursor along the run: at(d), for d that only ever increases, gives the
   point and the unit tangent of the segment it lies on. */
function edgeCursor(pts,cum){
  let i=1;
  return d=>{
    while (i<pts.length-1 && cum[i]<d) i++;
    const a=pts[i-1], b=pts[i], seg=(cum[i]-cum[i-1])||1, f=Math.max(0,Math.min(1,(d-cum[i-1])/seg));
    return [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f, (b[0]-a[0])/seg, (b[1]-a[1])/seg];
  };
}
/* One laid unit between d0 and d1 along the run, `hw` either side of it,
   lifted by `oy`: as a polygon that FOLLOWS the run, every vertex between the
   two ends included. A chord from end to end was right for a 2.6 in brick and
   wrong for a 4 ft concrete slab, which cut straight across a curved bed. */
function edgeSpanPoly(pts,cum,d0,d1,hw,oy,cur){
  const L=[], R=[];
  const add=(x,y,tx,ty)=>{ L.push(x-ty*hw,y+tx*hw+oy); R.push(x+ty*hw,y-tx*hw+oy); };
  // units are laid in order, so the walk starts where the last unit's did
  const pointAt=d=>{ let i=cur?cur.i:1; while (i<pts.length-1 && cum[i]<d) i++; if (cur && d===d0) cur.i=i;
    const a=pts[i-1], b=pts[i], seg=(cum[i]-cum[i-1])||1, f=Math.max(0,Math.min(1,(d-cum[i-1])/seg));
    return [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f, (b[0]-a[0])/seg, (b[1]-a[1])/seg, i]; };
  const s=pointAt(d0), e=pointAt(d1);
  add(s[0],s[1],s[2],s[3]);
  for (let j=s[4];j<e[4];j++){
    // a vertex inside the unit: lean the sides on the mean of its two segments
    const p=pts[j], a=pts[j-1], b=pts[j+1];
    let tx=(b[0]-a[0]), ty=(b[1]-a[1]); const m=Math.hypot(tx,ty)||1; tx/=m; ty/=m;
    add(p[0],p[1],tx,ty);
  }
  add(e[0],e[1],e[2],e[3]);
  const out=L;
  for (let j=R.length-2;j>=0;j-=2) out.push(R[j],R[j+1]);
  return out;
}
function edgeLinePath(ctx,pts,oy){
  ctx.moveTo(pts[0][0],pts[0][1]+oy);
  for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]+oy);
}
/* The SIDE you see of a strip standing on the line: the run and the run lifted
   by `rise`, as one subpath, forward along the top and back along the foot.
   Filled nonzero that is their symmetric difference, which on a closed bed is
   the far strip's inner face and the near strip's outer face — the two a camera
   looking down from the south sees — and on an open run is the band itself. */
function edgeFacePath(ctx,pts,rise){
  ctx.beginPath(); edgeLinePath(ctx,pts,-rise);
  for (let i=pts.length-1;i>=0;i--) ctx.lineTo(pts[i][0],pts[i][1]);
  ctx.closePath();
}
function edgeUnitTone(st,i,seed){
  const t=st.tones||[st.col];
  return t[((Math.imul(i+1,2654435761)^(seed|0))>>>0)%t.length];
}
/* One run of edging along a polyline of screen points (a closed loop repeats
   its first point last). Every kind stands ON the line: its foot is `pts`, its
   top `rise` above, and between them is the face you see. `flat` (the plan
   sheet) draws only what is seen from overhead, since a plan has no camera.
   `seed` has to come from the WORLD, never from a screen point: the ground is
   baked a band at a time and scrolled, so anything derived from the camera
   would draw a different stone on each side of a band's edge. */
function drawEdgingRun(ctx,pts,st,seed,edgePx,flat){
  if (!st || !st.w || !pts || pts.length<2) return;
  edgePx = edgePx || TILE_EDGE_PX;
  const k = edgePx / TILE_EDGE_PX;
  const m=ctx.getTransform&&ctx.getTransform(), dev=(m&&(m.a||m.b))?Math.hypot(m.a,m.b):1;
  const w=Math.max(st.w*k, EDGE_MIN_W/dev);
  const rise=(flat||!st.rise) ? 0 : Math.max(st.rise*EDGE_RISE_PX*k, EDGE_MIN_RISE/dev);
  const hair=0.6/dev, kind=st.kind||'strip';
  const cum=edgeRunCum(pts), total=cum[cum.length-1];
  if (!(total>0)) return;
  const unit=(st.unitIn||0)*EDGE_IN_PX*k;            // one unit along the run
  /* big enough on screen to draw one by one. A stone needs more room than a
     joint: at the fitted zoom of a 46-tile plot stones came out 3.6px each,
     unreadable, and cost 2ms of a bake, against nothing measurable for any
     other edging, so below 5px they are drawn as the band they read as. */
  const fine=unit>0 && unit*dev>=(kind==='stones'?5:EDGE_MIN_UNIT);
  const n=fine ? Math.max(1,Math.min(1600,Math.round(total/unit))) : 0, u=n?total/n:0;
  ctx.save(); ctx.lineJoin='round'; ctx.lineCap='butt';
  const stroke=(oy,col,lw)=>{ ctx.beginPath(); edgeLinePath(ctx,pts,oy); ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.stroke(); };
  // a soft shadow at the foot of anything that stands proud (stones cast their
  // own: a band under a row of stones reads as a trench between them)
  if (rise && !(kind==='stones' && fine)) stroke(w*0.35, 'rgba(14,10,4,0.20)', w+rise*0.5);

  if (kind==='cut'){
    /* A spade cut is a slot in the turf: a shadowed soil face as deep as the
       cut, a dark line where it meets the bed, and the turf's lit lip along the
       top. As a translucent stroke it all but vanished on dark mulch and grass. */
    const deep=flat?0:Math.max(2.4*EDGE_RISE_PX*k, EDGE_MIN_RISE/dev);
    if (deep){ edgeFacePath(ctx,pts,deep); ctx.fillStyle='rgba(52,36,20,0.9)'; ctx.fill(); }
    stroke(0,'rgba(22,14,6,0.7)',Math.max(EDGE_MIN_W/dev,w*0.45));
    stroke(-deep,'rgba(206,226,160,0.42)',Math.max(hair,w*0.28));
  }
  else if (kind==='units'){
    if (rise){ edgeFacePath(ctx,pts,rise); ctx.fillStyle=st.face||st.col; ctx.fill(); }
    if (!fine){ stroke(-rise,st.col,w); }
    else {
      // the joint shows between the units, so lay it as a band under them
      stroke(-rise,st.joint||'#00000055',w);
      const gap=Math.max(0.45/dev,Math.min(u*0.13,0.9*k)), hw=w/2-gap/2, cur={i:1};
      const byTone=new Map();
      for (let i=0;i<n;i++){
        const col=edgeUnitTone(st,i,seed);
        let q=byTone.get(col); if (!q) byTone.set(col,q=[]);
        q.push(edgeSpanPoly(pts,cum,i*u+gap/2,(i+1)*u-gap/2,hw,-rise,cur));
      }
      for (const [col,list] of byTone){
        ctx.beginPath();
        for (const p of list){ ctx.moveTo(p[0],p[1]); for (let j=2;j<p.length;j+=2) ctx.lineTo(p[j],p[j+1]); ctx.closePath(); }
        ctx.fillStyle=col; ctx.fill();
      }
    }
  }
  else if (kind==='stones' && fine){
    const at=edgeCursor(pts,cum), rnd=mulberry((seed|0)^0x5bd1e995);
    const shade=[], base=[], tops=new Map(), lit=[], lift=rise*0.7;
    // a stone is an irregular seven-sided lump, every corner its own distance out
    const ring=(arr,cx,cy,r,ry,f,j)=>{ for (let s=0;s<7;s++){ const a=s/7*Math.PI*2+j;
      arr.push(cx+Math.cos(a)*r*f[s], cy+Math.sin(a)*ry*f[s]); } };
    for (let i=0;i<n;i++){
      const d=Math.min(total,Math.max(0,(i+0.5+(rnd()-0.5)*0.35)*u)), p=at(d);
      const r=Math.min(w*0.56,u*0.66)*(0.8+0.4*rnd()), off=(rnd()-0.5)*w*0.25, jit=rnd()*6;
      const f=[]; for (let s=0;s<7;s++) f.push(0.74+0.36*rnd());
      const cx=p[0]-p[3]*off, cy=p[1]+p[2]*off, ry=r*0.64, col=edgeUnitTone(st,i,seed);
      if (!flat){ shade.push([cx+r*0.18,cy+ry*0.35,r*1.05,ry*0.8]);
        const b=[]; ring(b,cx,cy,r,ry,f,jit); base.push(b); }
      const t=[]; ring(t,cx,cy-lift,r*0.96,ry*0.96,f,jit);
      let q=tops.get(col); if (!q) tops.set(col,q=[]); q.push(t);
      if (!flat) lit.push([cx-r*0.3,cy-lift-ry*0.32,r*0.4,ry*0.32]);
    }
    const poly=list=>{ for (const a of list){ ctx.moveTo(a[0],a[1]); for (let j=2;j<a.length;j+=2) ctx.lineTo(a[j],a[j+1]); ctx.closePath(); } };
    if (shade.length){ ctx.beginPath(); for (const [x,y,rx,ry] of shade){ ctx.moveTo(x+rx,y); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); }
      ctx.fillStyle='rgba(14,10,4,0.16)'; ctx.fill(); }
    if (base.length){ ctx.beginPath(); poly(base); ctx.fillStyle=st.face; ctx.fill(); }
    for (const [col,list] of tops){ ctx.beginPath(); poly(list); ctx.fillStyle=col; ctx.fill(); }
    if (lit.length){ ctx.beginPath(); for (const [x,y,rx,ry] of lit){ ctx.moveTo(x+rx,y); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); }
      ctx.fillStyle='rgba(255,255,250,0.16)'; ctx.fill(); }
  }
  else if (kind==='teeth' && fine){
    // bricks set on the skew, so each shows a triangle standing out of the bed
    stroke(0,st.face,Math.max(hair,w*0.55));
    const at=edgeCursor(pts,cum), byTone=new Map();
    for (let i=0;i<n;i++){
      const a=at(i*u), c=at((i+0.5)*u), b=at((i+1)*u), col=edgeUnitTone(st,i,seed);
      const ax=flat?c[0]-c[3]*w:c[0], ay=flat?c[1]+c[2]*w:c[1]-rise;
      let q=byTone.get(col); if (!q) byTone.set(col,q=[]); q.push(a[0],a[1],ax,ay,b[0],b[1]);
    }
    for (const [col,q] of byTone){ ctx.beginPath();
      for (let j=0;j<q.length;j+=6){ ctx.moveTo(q[j],q[j+1]); ctx.lineTo(q[j+2],q[j+3]); ctx.lineTo(q[j+4],q[j+5]); ctx.closePath(); }
      ctx.fillStyle=col; ctx.fill(); ctx.strokeStyle='rgba(52,24,14,0.5)'; ctx.lineWidth=hair; ctx.stroke(); }
  }
  else if (kind==='logs' && fine){
    const at=edgeCursor(pts,cum);
    if (rise){ edgeFacePath(ctx,pts,rise); ctx.fillStyle=st.col; ctx.fill();
      ctx.beginPath();
      for (let i=1;i<n;i++){ const p=at(i*u); ctx.moveTo(p[0],p[1]); ctx.lineTo(p[0],p[1]-rise); }
      ctx.strokeStyle=st.face; ctx.lineWidth=Math.max(hair,u*0.12); ctx.stroke(); }
    // the cut tops, round end grain, are what reads as a log roll from above
    const at2=edgeCursor(pts,cum), rx=u*0.47, ry=flat?rx:Math.min(rx,w*0.5)*0.62;
    ctx.beginPath();
    for (let i=0;i<n;i++){ const p=at2((i+0.5)*u); ctx.moveTo(p[0]+rx,p[1]-rise); ctx.ellipse(p[0],p[1]-rise,rx,ry,0,0,Math.PI*2); }
    ctx.fillStyle=st.top; ctx.fill(); ctx.strokeStyle=st.face; ctx.lineWidth=hair; ctx.stroke();
  }
  else if (kind==='weave' && !flat){
    edgeFacePath(ctx,pts,rise); ctx.fillStyle=st.col; ctx.fill();
    if (rise*dev>=4){
      // the gaps between the woven rods, and the stakes they are woven round
      ctx.beginPath(); edgeLinePath(ctx,pts,-rise*0.34); edgeLinePath(ctx,pts,-rise*0.67);
      ctx.strokeStyle=st.face; ctx.lineWidth=Math.max(hair,rise*0.07); ctx.stroke();
      if (fine){ const at=edgeCursor(pts,cum); ctx.beginPath();
        for (let i=0;i<=n;i++){ const p=at(Math.min(total,i*u)); ctx.moveTo(p[0],p[1]); ctx.lineTo(p[0],p[1]-rise*1.12); }
        ctx.lineWidth=Math.max(hair,1.1*k); ctx.stroke(); }
    }
    stroke(-rise,st.top,Math.max(hair,w*0.55));
  }
  else {
    // strip: a steel, aluminium, corten, timber or tile edge — and the
    // fallback for any kind whose units are too small to draw one by one
    if (rise){
      edgeFacePath(ctx,pts,rise); ctx.fillStyle=st.face||st.col; ctx.fill();
      if (fine && st.kind==='strip'){
        // board ends or tile joints down the face
        const at=edgeCursor(pts,cum); ctx.beginPath();
        for (let i=1;i<n;i++){ const p=at(i*u); ctx.moveTo(p[0],p[1]); ctx.lineTo(p[0],p[1]-rise); }
        ctx.strokeStyle='rgba(0,0,0,0.3)'; ctx.lineWidth=hair; ctx.stroke();
      }
    }
    stroke(-rise,st.col,w);
    // the lit top arris: what makes a strip read as something standing
    if (st.top) stroke(-rise-w*0.22,st.top,Math.max(hair,w*0.38));
    if (st.rope && !flat){
      const step=1.3*EDGE_IN_PX*k;
      if (step*dev>=2.4){
        const at=edgeCursor(pts,cum), hw=w*0.55, c=Math.min(2000,Math.floor(total/step));
        ctx.beginPath();
        for (let i=0;i<c;i++){ const p=at((i+0.5)*step);
          ctx.moveTo(p[0]-p[3]*hw-p[2]*hw,p[1]+p[2]*hw-p[3]*hw-rise); ctx.lineTo(p[0]+p[3]*hw+p[2]*hw,p[1]-p[2]*hw+p[3]*hw-rise); }
        ctx.strokeStyle=st.face; ctx.lineWidth=hair; ctx.stroke();
      }
    }
  }
  ctx.restore();
}
/* The formal edge style draws crisp per-tile cells rather than a traced blob,
   so its edging is per-tile too: a strip along each side that faces lawn. */
function drawTileEdging(ctx,W,H,x,y){
  const st=edgingStyle(edgingAt(x,y));
  if (!st.w) return;
  const [sx,sy]=screenOf(x,y,W,H), cy=sy+TILE_H/2;
  const N=[sx,sy], E=[sx+TILE_W/2,cy], S=[sx,sy+TILE_H], Wp=[sx-TILE_W/2,cy];
  [[[1,0],E,S],[[0,1],S,Wp],[[-1,0],Wp,N],[[0,-1],N,E]].forEach(([[dx,dy],a,b])=>{
    if (!isLawnTile(x+dx,y+dy)) return;             // only where it meets lawn
    drawEdgingRun(ctx,[a,b],st,tileSeed(x,y));
  });
}
/* A wall as a SURFACE: `pts` is its top edge in screen space, `drop` how far it
   falls, and P(t,u) walks it — t along the run, u down the face. Every coursing
   recipe below is therefore written once and serves a straight tray chip, a
   single tile edge and a whole curved contour alike. Same idea as fencePanel.
   `units` is the run's length in tile edges (18 in each), and it is what keeps
   the masonry the right SIZE: a perpend every half tile is right whether the
   wall is one tile long or twelve, so the joints are laid out per unit rather
   than as fixed fractions of the run. Drawn per tile they were fractions of a
   tile and it never came up. */
function wallGeom(pts, units){
  const cum=[0];
  for (let i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const total=cum[cum.length-1]||1;
  const at=t=>{
    const d=Math.max(0,Math.min(1,t))*total;
    let i=1; while (i<pts.length-1 && cum[i]<d) i++;
    const seg=(cum[i]-cum[i-1])||1, f=(d-cum[i-1])/seg;
    return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f, pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f];
  };
  // the run's own bends strictly inside (t0,t1): a band or a course has to
  // FOLLOW them, not cut the corner off its own wall
  const between=(t0,t1)=>{ const out=[], d0=t0*total, d1=t1*total;
    for (let i=1;i<pts.length-1;i++) if (cum[i]>d0+1e-6 && cum[i]<d1-1e-6) out.push(pts[i]);
    return out; };
  // the same bends, each with where it falls along the run (0..1)
  const betweenT=(t0,t1)=>{ const out=[], d0=t0*total, d1=t1*total;
    for (let i=1;i<pts.length-1;i++) if (cum[i]>d0+1e-6 && cum[i]<d1-1e-6) out.push([pts[i][0],pts[i][1],cum[i]/total]);
    return out; };
  return {at, between, betweenT, total, units:Math.max(1,Math.round(units||1)),
          lenIn:Math.max(1,(units||1)*TILE_IN)};
}
/* Dry stone, laid as STONES (0.9.146). It was a pale band with a few wandering
   course lines and tick marks, which read as rendered concrete; what makes dry
   stone read is the stones themselves, irregular and of different sizes, with
   dark gaps between them where no mortar is. So the face is filled with its
   gap colour and the stones are laid over it: courses from the top down, lower
   and larger toward the foot as a waller lays them, each course a row of stones
   of their own lengths, each stone a rough six-sided polygon inset from its
   neighbours, in one of four tones, with the light catching its top edge.
   Everything is in the wall's own inches (s along, v down), so a stone is the
   same size on a short wall and a long one, and it follows the run round its
   bends like any course line. Stones are batched by tone: four fills and two
   strokes a run, however many stones. Below about 2.6 device px a course is
   noise, so there it draws the old course lines instead. */
function drawDryStoneFace(ctx,g,drop,st,seed,P){
  const D=Math.max(1,drop/ELEV_STEP*ELEV_RISER_IN), L=g.lenIn, r=mulberry((seed||1)>>>0);
  const m=ctx.getTransform&&ctx.getTransform(), dev=(m&&(m.a||m.b))?Math.hypot(m.a,m.b):1;
  const dpi=drop/D*dev;                                   // device px per inch down the face
  // the courses, top down: lower and smaller near the coping, bigger at the foot
  const cs=[]; let v=0;
  while (v<D-0.4){ const f=v/D, ch=(3.2+3.4*f)*(0.82+0.36*r()); cs.push(ch); v+=ch; }
  const k=D/(v||1);
  if (Math.min(...cs)*k*dpi<2.6){                          // too small to read as stones
    for (let i=1;i<cs.length;i++){ let u=0; for (let j=0;j<i;j++) u+=cs[j]*k/D;
      const p0=P(0,u), p1=P(1,u); ctx.strokeStyle=st.line; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(p0[0],p0[1]);
      for (const p of g.betweenT(0,1)) ctx.lineTo(p[0],p[1]+drop*u);
      ctx.lineTo(p1[0],p1[1]); ctx.stroke(); }
    return;
  }
  ctx.fillStyle=shade(st.tone,-44); ctx.beginPath();      // the gaps
  const ringAll=[P(0,0)].concat(g.between(0,1),[P(1,0),P(1,1)],
    g.between(0,1).reverse().map(p=>[p[0],p[1]+drop]),[P(0,1)]);
  ctx.moveTo(ringAll[0][0],ringAll[0][1]); for (const p of ringAll) ctx.lineTo(p[0],p[1]);
  ctx.closePath(); ctx.fill();
  const tones=[shade(st.tone,-8),st.tone,shade(st.tone,9),mixHex(st.tone,'#a08a6a',0.28)];
  const paths=tones.map(()=>[]), tops=[];
  const at=(s,vv)=>P(s/L,vv/D);
  const edge=(s0,s1,vv,out)=>{ for (const p of g.betweenT(s0/L,s1/L)) out.push([p[0],p[1]+drop*(vv/D)]); };
  const gap=0.55;
  let v0=0;
  for (let ci=0;ci<cs.length;ci++){
    const ch=cs[ci]*k, v1=v0+ch;
    let s=-r()*ch*1.4;                                     // stagger: a course starts part-way into a stone
    while (s<L){
      const len=ch*(1.1+1.7*r())*(r()<0.12?1.7:1), s1=Math.min(L,s+len), a=Math.max(0,s);
      if (s1-a>gap*2.2){
        const x0=a+(a>0?gap:0), x1=s1-(s1<L?gap:0), y0=v0+(ci?gap:0)+r()*ch*0.08, y1=v1-gap-r()*ch*0.1;
        const cut=()=>Math.min((x1-x0)*0.3,ch*0.22)*(0.3+r()*0.7);
        const c0=cut(), c1=cut(), c2=cut(), c3=cut(), mid=x0+(x1-x0)*(0.3+r()*0.4), bow=(r()-0.5)*ch*0.12;
        const poly=[at(x0,y0+c0*0.6),at(x0+c0,y0)];
        edge(x0+c0,mid,y0,poly); poly.push(at(mid,y0+bow));
        edge(mid,x1-c1,y0,poly); poly.push(at(x1-c1,y0),at(x1,y0+c1*0.6),at(x1,y1-c2*0.6),at(x1-c2,y1));
        const back=[]; edge(x0+c3,x1-c2,y1,back); for (let i=back.length-1;i>=0;i--) poly.push(back[i]);
        poly.push(at(x0+c3,y1),at(x0,y1-c3*0.6));
        paths[(r()*tones.length)|0].push(poly);
        const top=[at(x0+c0,y0)]; edge(x0+c0,mid,y0,top); top.push(at(mid,y0+bow)); edge(mid,x1-c1,y0,top); top.push(at(x1-c1,y0));
        tops.push(top);
      }
      s+=len;
    }
    v0=v1;
  }
  paths.forEach((ps,i)=>{ if (!ps.length) return; ctx.fillStyle=tones[i]; ctx.beginPath();
    for (const p of ps){ ctx.moveTo(p[0][0],p[0][1]); for (let j=1;j<p.length;j++) ctx.lineTo(p[j][0],p[j][1]); ctx.closePath(); }
    ctx.fill(); });
  ctx.strokeStyle='rgba(255,248,232,0.30)'; ctx.lineWidth=0.9; ctx.beginPath();   // light on each stone's top
  for (const t of tops){ ctx.moveTo(t[0][0],t[0][1]); for (let j=1;j<t.length;j++) ctx.lineTo(t[j][0],t[j][1]); }
  ctx.stroke();
}
function drawWallSurface(ctx, g, drop, st, seed){
  const lift=(p,u)=>[p[0], p[1]+drop*u];
  const P=(t,u)=>lift(g.at(t),u);
  const ring=(t0,u0,t1,u1)=>{
    const mid=g.between(t0,t1);
    return [P(t0,u0)].concat(mid.map(p=>lift(p,u0)), [P(t1,u0)],
                             [P(t1,u1)], mid.slice().reverse().map(p=>lift(p,u1)), [P(t0,u1)]);
  };
  const trace=pts=>{ ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
    for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]); ctx.closePath(); };
  const quad=(t0,u0,t1,u1,col)=>{ ctx.fillStyle=col; trace(ring(t0,u0,t1,u1)); ctx.fill(); };
  /* A course line follows the run round its bends even when its two ends sit at
     different heights on the face (dry stone wanders, so they do): u eases from
     one end to the other. It used to follow the bends only when u0===u1, so a
     dry-stone course went straight from end to end and cut across the top of
     the terrace at every corner. */
  const line=(t0,u0,t1,u1,col,w)=>{
    ctx.strokeStyle=col; ctx.lineWidth=w||1; ctx.beginPath();
    const p0=P(t0,u0); ctx.moveTo(p0[0],p0[1]);
    const span=(t1-t0)||1;
    for (const p of g.betweenT(t0,t1)) ctx.lineTo(p[0],p[1]+drop*(u0+(u1-u0)*(p[2]-t0)/span));
    const p1=P(t1,u1); ctx.lineTo(p1[0],p1[1]); ctx.stroke();
  };
  const U=g.units, tu=(m,f)=>(m+f)/U;                    // fraction f within unit m

  quad(0,0,1,1,st.tone);                                   // the wall itself
  const n=wallCourses(drop,st), r=mulberry((seed||1)>>>0);
  switch (st.face){
    case 'rubble':                                          // dry stone: stones, no straight joint
      drawDryStoneFace(ctx,g,drop,st,seed,P);
      break;
    case 'coursed':
    case 'brick':
      for (let i=1;i<n;i++) line(0,i/n,1,i/n,st.line,1);
      for (let i=0;i<n;i++){                                // staggered perpends
        const u0=i/n, u1=(i+1)/n, off=(i%2)?0.25:0;
        for (let m=0;m<U;m++) for (let j=0;j<2;j++){
          const t=tu(m,0.25+off+j*0.5); if (t<1) line(t,u0,t,u1,st.line,0.85); }
      }
      break;
    case 'sleeper':                                         // stacked timbers
      for (let i=1;i<n;i++){
        line(0,i/n,1,i/n,st.line,1.6);
        quad(0,i/n-0.03,1,i/n,'rgba(255,255,255,0.05)');
      }
      break;
    case 'gabion':                                          // a wire cage of stone
      for (let i=1;i<n;i++) line(0,i/n,1,i/n,st.line,1.4);
      for (let m=0;m<U;m++) for (let j=1;j<4;j++) line(tu(m,j/4),0,tu(m,j/4),1,st.line,1.4);
      for (let m=0;m<U;m++) for (let i=0;i<10;i++){         // rubble showing through
        const t=tu(m,r()), u=r();
        quad(t,u,Math.min(1,t+0.09/U),Math.min(1,u+0.13),r()>0.5?shade(st.tone,10):shade(st.tone,-12));
      }
      break;
    case 'plate':                                           // corten: one seam per panel
      for (let m=0;m<U;m++) line(tu(m,0.5),0,tu(m,0.5),1,st.line,1.2);
      quad(0,0,1,0.10,shade(st.tone,12));                   // weathered top edge
      break;
    default:                                                // smooth concrete
      quad(0,0,1,0.08,shade(st.tone,10));
      break;
  }
  // shade the foot so the wall sits into the ground rather than on top of it
  quad(0,0.86,1,1,'rgba(0,0,0,0.14)');
  ctx.strokeStyle='rgba(35,28,20,0.22)'; ctx.lineWidth=1;
  trace(ring(0,0,1,1)); ctx.stroke();
}
// one tile edge (or a tray chip): the degenerate two-point run
function drawWallFace(ctx,a,b,drop,st,seed){ drawWallSurface(ctx, wallGeom([a,b],1), drop, st, seed); }
// a whole traced contour, laid as ONE wall with continuous coursing
function drawWallRun(ctx,pts,drop,st,seed,units){
  if (!pts || pts.length<2) return;
  drawWallSurface(ctx, wallGeom(pts,units), drop, st, seed);
}
/* Where a wall's top runs, offset from its face line: per segment the unit
   normal pointing INTO the ground the wall holds (`sgn` says which side that is,
   in the polyline's own winding), and per vertex the mitre that offsets both
   neighbouring segments by the same distance, so a cap turns a corner without a
   notch or an overlap. A very sharp corner is clamped rather than spiking.
   `ends` gives an open run the inward normal of the wall it meets at either
   end, where there is one: the four sides of a sunken patio's rim are four runs
   (the corner tiles are not rim), so each cap stopped square at the corner and
   left a notch where a coping turns. */
function wallCapMiters(pts,sgn,closed,ends){
  const n=pts.length, segs=closed?n:n-1, segN=[], mit=[];
  for (let i=0;i<segs;i++){ const a=pts[i], b=pts[(i+1)%n], dx=b[0]-a[0], dy=b[1]-a[1], m=Math.hypot(dx,dy)||1;
    segN.push([-sgn*dy/m, sgn*dx/m]); }
  for (let i=0;i<n;i++){
    let A=closed?segN[(i-1+segs)%segs]:(i>0?segN[i-1]:(ends&&ends.n0)||null), B=closed?segN[i%segs]:(i<segs?segN[i]:(ends&&ends.n1)||null);
    if (!A) A=B; if (!B) B=A;
    const f=1/Math.max(0.3,1+A[0]*B[0]+A[1]*B[1]);
    mit.push([(A[0]+B[0])*f,(A[1]+B[1])*f]);
  }
  return {segN,mit,segs};
}
/* The TOP of a wall (0.9.146): its coping, or the top of its own last course.
   `pts` is the face line in WORLD tile-corner coordinates and `proj(x,y,zIn)`
   puts a point there, zIn inches above the ground the wall holds, on screen; so
   the garden, a raised bed's curve and a tray chip all draw a top through one
   function. It is drawn ALL the way round, not only where the face shows: the
   far side of a raised bed shows its coping's top and its inner edge, which is
   most of what makes the bed read as a box with walls rather than soil with a
   skirt. Where the face shows, the top's front edge stands over it (overhanging
   by `overIn`, with its shadow on the face); where it does not, the inner edge
   rises out of the soil. A coped top is laid in units (copeIn along the run):
   capstones of their own lengths, cut coping, bricks on edge; a timber top has
   its grain, a gabion its mesh over stone. Snow lies on it in winter. */
function drawWallCap(ctx,pts,sgn,closed,st,proj,seed,snow,ends){
  if (!st.cap || !pts || pts.length<2) return;
  if (closed && pts.length>2){ const a=pts[0], b=pts[pts.length-1]; if (Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6) pts=pts.slice(0,-1); }
  const {segN,mit,segs}=wallCapMiters(pts,sgn,closed,ends), n=pts.length;
  const tI=st.topIn/TILE_IN, oI=(st.overIn||0)/TILE_IN, rise=st.capIn||0;
  const off=(i,d)=>[pts[i][0]+mit[i][0]*d, pts[i][1]+mit[i][1]*d];
  const O=[], I=[], Ob=[], Ib=[];
  for (let i=0;i<n;i++){ const o=off(i,-oI), q=off(i,tI);
    O.push(proj(o[0],o[1],rise)); I.push(proj(q[0],q[1],rise)); Ob.push(proj(o[0],o[1],0)); Ib.push(proj(q[0],q[1],0)); }
  const quad=(a,b,c,d)=>{ ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.lineTo(c[0],c[1]); ctx.lineTo(d[0],d[1]); ctx.closePath(); };
  const top=snow ? mixHex(st.capTone,'#e8edf2',0.72) : st.capTone;
  // which segments' face shows: their outward side moves DOWN the screen
  const facing=[];
  for (let i=0;i<segs;i++){ const a=pts[i], b=pts[(i+1)%n], mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2;
    facing.push(proj(mx-segN[i][0]*0.25,my-segN[i][1]*0.25,0)[1] > proj(mx,my,0)[1]+1e-6); }
  const m=ctx.getTransform&&ctx.getTransform(), dev=(m&&(m.a||m.b))?Math.hypot(m.a,m.b):1;
  if (rise>0){
    // the overhang's shadow on the face, under the front edge
    if (st.overIn>0){ ctx.fillStyle='rgba(20,16,12,0.24)'; ctx.beginPath();
      for (let i=0;i<segs;i++) if (facing[i]){ const j=(i+1)%n;
        quad(proj(pts[i][0],pts[i][1],0),proj(pts[j][0],pts[j][1],0),proj(pts[j][0],pts[j][1],-1.3),proj(pts[i][0],pts[i][1],-1.3)); }
      ctx.fill(); }
    ctx.fillStyle=st.cope?shade(st.capTone,-16):st.tone; ctx.beginPath();          // the front edges
    for (let i=0;i<segs;i++) if (facing[i]){ const j=(i+1)%n; quad(Ob[i],Ob[j],O[j],O[i]); }
    ctx.fill();
    ctx.fillStyle=shade(st.cope?st.capTone:st.tone,-26); ctx.beginPath();          // the inner edges, out of the soil
    for (let i=0;i<segs;i++) if (!facing[i]){ const j=(i+1)%n; quad(Ib[i],Ib[j],I[j],I[i]); }
    // an open run's ends, where they face the camera and no other wall carries on
    if (!closed) for (const [i,sgnEnd,joined] of [[0,-1,ends&&ends.n0],[n-1,1,ends&&ends.n1]]){
      if (joined) continue;
      const k=i===0?0:segs-1, a=pts[k], b=pts[(k+1)%n], dx=(b[0]-a[0])*sgnEnd, dy=(b[1]-a[1])*sgnEnd;
      if (proj(pts[i][0]+dx*0.05,pts[i][1]+dy*0.05,0)[1] > proj(pts[i][0],pts[i][1],0)[1]+1e-6) quad(Ob[i],Ib[i],I[i],O[i]); }
    ctx.fill();
  }
  // the top
  ctx.fillStyle=top; ctx.beginPath();
  if (closed){ ctx.moveTo(O[0][0],O[0][1]); for (let i=1;i<n;i++) ctx.lineTo(O[i][0],O[i][1]); ctx.closePath();
    ctx.moveTo(I[0][0],I[0][1]); for (let i=1;i<n;i++) ctx.lineTo(I[i][0],I[i][1]); ctx.closePath(); ctx.fill('evenodd'); }
  else { ctx.moveTo(O[0][0],O[0][1]); for (let i=1;i<n;i++) ctx.lineTo(O[i][0],O[i][1]);
    for (let i=n-1;i>=0;i--) ctx.lineTo(I[i][0],I[i][1]); ctx.closePath(); ctx.fill(); }
  // what it is laid in, segment by segment: units along, or lines along
  const r=mulberry(((seed||1)^0x5bd1e995)>>>0), lerp=(p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
  const lenPx=(i,j)=>Math.hypot(O[j][0]-O[i][0],O[j][1]-O[i][1])*dev;
  if (!snow && st.cap!=='flat' && st.cap!=='lip'){
    const tones=[shade(top,-9),top,shade(top,8)], fills=tones.map(()=>[]), lines=[];
    for (let i=0;i<segs;i++){
      const j=(i+1)%n, a=pts[i], b=pts[j], segIn=Math.hypot(b[0]-a[0],b[1]-a[1])*TILE_IN;
      const unit=st.copeIn, px=unit/Math.max(segIn,1e-6)*lenPx(i,j);
      if (px<3.2) continue;                                 // under a few device px, units are noise
      if (st.cap==='timber' || st.cap==='cage'){
        // lines ALONG the top: grain, or the mesh's long wires
        for (const f of st.cap==='timber'?[0.36,0.7]:[0.5]) lines.push([lerp(O[i],I[i],f),lerp(O[j],I[j],f)]);
      }
      // and the joints ACROSS it: equal units, or a waller's own lengths
      let f=0; const cuts=[];
      if (st.cap==='slabs'){ while (true){ f+=unit*(0.6+0.8*r())/segIn; if (f>=1-0.25*unit/segIn) break; cuts.push(f); } }
      else { const k=Math.max(1,Math.round(segIn/unit)); for (let c=1;c<k;c++) cuts.push(c/k); }
      for (const c of cuts){ const p=lerp(O[i],O[j],c); lines.push([p,lerp(I[i],I[j],c)]);
        if (rise>0 && facing[i]) lines.push([p,lerp(Ob[i],Ob[j],c)]); }
      if (st.cap==='slabs' || st.cap==='rowlock' || st.cap==='cage'){   // each unit its own tone
        const all=[0].concat(cuts,[1]);
        for (let u=0;u<all.length-1;u++){ const f0=all[u], f1=all[u+1];
          if (st.cap==='cage'){ fills[(r()*3)|0].push([lerp(O[i],O[j],f0),lerp(O[i],O[j],f1),lerp(lerp(O[i],I[i],0.5),lerp(O[j],I[j],0.5),f1),lerp(lerp(O[i],I[i],0.5),lerp(O[j],I[j],0.5),f0)]);
            fills[(r()*3)|0].push([lerp(lerp(O[i],I[i],0.5),lerp(O[j],I[j],0.5),f0),lerp(lerp(O[i],I[i],0.5),lerp(O[j],I[j],0.5),f1),lerp(I[i],I[j],f1),lerp(I[i],I[j],f0)]); }
          else fills[(r()*3)|0].push([lerp(O[i],O[j],f0),lerp(O[i],O[j],f1),lerp(I[i],I[j],f1),lerp(I[i],I[j],f0)]); }
      }
    }
    fills.forEach((ps,t)=>{ if (!ps.length || tones[t]===top) return; ctx.fillStyle=tones[t]; ctx.beginPath();
      for (const p of ps) quad(p[0],p[1],p[2],p[3]); ctx.fill(); });
    ctx.beginPath(); for (const [p,q] of lines){ ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]); }
    ctx.strokeStyle=st.cap==='cage'?'rgba(52,54,50,0.62)':st.cap==='timber'?'rgba(48,32,18,0.34)':shade(st.capTone,-38);
    ctx.lineWidth=st.cap==='cage'?0.8:0.75; ctx.stroke();
  }
  // light on the front arris; a shadow where the top meets the soil behind it
  ctx.lineWidth=1; ctx.strokeStyle='rgba(255,250,236,0.34)'; ctx.beginPath();
  for (let i=0;i<segs;i++) if (facing[i]){ const j=(i+1)%n; ctx.moveTo(O[i][0],O[i][1]); ctx.lineTo(O[j][0],O[j][1]); }
  ctx.stroke();
  ctx.strokeStyle='rgba(28,22,16,0.30)'; ctx.beginPath();
  for (let i=0;i<segs;i++){ const j=(i+1)%n, P0=facing[i]?I[i]:Ib[i], P1=facing[i]?I[j]:Ib[j]; ctx.moveTo(P0[0],P0[1]); ctx.lineTo(P1[0],P1[1]); }
  ctx.stroke();
}
/* A step's front edge (0.9.151): the tread laid on the riser, overhanging it.
   What makes a step read as a step from above is its NOSING -- the lit front
   edge of the tread, the slab's thickness under it and its shadow on the riser
   -- and not a coping round every step, which is what a flight built as
   terraces a level apart drew: a stack of planter boxes. A loose tread (gravel,
   bark) has no slab, so the riser's own top shows round it instead, flush, the
   way a sleeper or a stone edge holds a gravel step. `pts`, `sgn`, `closed`,
   `proj` and `ends` are drawWallCap's; `st` is the riser, `tread` a PATH_COLORS
   id or null. */
const STEP_NOSE_IN = 1, STEP_SLAB_IN = 2;
function drawStepNosing(ctx,pts,sgn,closed,st,tread,proj,snow,ends){
  if (!pts || pts.length<2) return;
  const pc=tread ? PATH_COLORS.find(c=>c.id===tread) : null;
  if (!pc || pc.depth){
    if (st.cap) drawWallCap(ctx,pts,sgn,closed,
      Object.assign({},st,{topIn:Math.min(st.topIn,5),capIn:0,overIn:0,cope:null}),proj,0,snow,ends);
    return;
  }
  if (closed && pts.length>2){ const a=pts[0], b=pts[pts.length-1]; if (Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6) pts=pts.slice(0,-1); }
  const {segN,mit,segs}=wallCapMiters(pts,sgn,closed,ends), n=pts.length, oI=STEP_NOSE_IN/TILE_IN;
  const tones=pc.tones||[pc.fill,pc.fill,pc.fill,pc.fill];
  const lit=snow ? '#e6ebf0' : tones[2], edge=snow ? '#c3c9cf' : shade(tones[0],-4);
  const O=pts.map((p,i)=>[p[0]-mit[i][0]*oI, p[1]-mit[i][1]*oI]);
  const facing=[];
  for (let i=0;i<segs;i++){ const a=pts[i], b=pts[(i+1)%n], mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2;
    facing.push(proj(mx-segN[i][0]*0.25,my-segN[i][1]*0.25,0)[1] > proj(mx,my,0)[1]+1e-6); }
  const quad=(a,b,c,d)=>{ ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.lineTo(c[0],c[1]); ctx.lineTo(d[0],d[1]); ctx.closePath(); };
  const each=(fill,f)=>{ ctx.fillStyle=fill; ctx.beginPath();
    for (let i=0;i<segs;i++) if (facing[i]){ const j=(i+1)%n; f(i,j); } ctx.fill(); };
  // the slab's shadow on the riser, under the overhang
  each('rgba(20,16,12,0.28)',(i,j)=>quad(proj(pts[i][0],pts[i][1],-STEP_SLAB_IN),proj(pts[j][0],pts[j][1],-STEP_SLAB_IN),
    proj(pts[j][0],pts[j][1],-STEP_SLAB_IN-1.6),proj(pts[i][0],pts[i][1],-STEP_SLAB_IN-1.6)));
  // its front edge, standing proud of the riser by the nosing
  each(edge,(i,j)=>quad(proj(O[i][0],O[i][1],0),proj(O[j][0],O[j][1],0),proj(O[j][0],O[j][1],-STEP_SLAB_IN),proj(O[i][0],O[i][1],-STEP_SLAB_IN)));
  // and the strip of tread that overhangs, lit
  each(lit,(i,j)=>quad(proj(pts[i][0],pts[i][1],0),proj(pts[j][0],pts[j][1],0),proj(O[j][0],O[j][1],0),proj(O[i][0],O[i][1],0)));
  ctx.lineWidth=1; ctx.strokeStyle='rgba(255,250,236,0.42)'; ctx.beginPath();
  for (let i=0;i<segs;i++) if (facing[i]){ const j=(i+1)%n, a=proj(O[i][0],O[i][1],0), b=proj(O[j][0],O[j][1],0); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); }
  ctx.stroke();
}
/* How far a built tile at level h falls to a SOFT neighbour (dx,dy), in levels:
   to the mean of the two corners of the edge they share, which is where the soft
   surface meets it (softCornerGrid). 0 where the soft ground came up to it. */
function softFaceDrop(x,y,dx,dy,h){
  const [a,b]=sideCorners(x,y,dx,dy), d=h-(softCornerAt(a[0],a[1])+softCornerAt(b[0],b[1]))/2;
  return d>0.25 ? d : 0;
}
// the two corners of the edge a tile shares with its neighbour (dx,dy)
function sideCorners(x,y,dx,dy){
  if (dx===1) return [[x+1,y],[x+1,y+1]];
  if (dx===-1) return [[x,y],[x,y+1]];
  if (dy===1) return [[x,y+1],[x+1,y+1]];
  return [[x,y],[x+1,y]];
}
/* A bank, per tile; a faced wall is drawn as a run (paintWallRuns). */
function drawElevationSides(ctx,W,H,x,y,base){
  const h=elevationAt(x,y);
  /* NOT `h<=0`. ELEV_MIN is -2, so Lower digs two courses below grade — and a
     sunken patio drew no cut face at all, because the face belongs to the
     HIGHER tile and the higher tile of a hollow is ordinary ground at grade.
     The per-edge test below already asks the only question that matters (is
     this tile higher than that neighbour), so the guard here exists purely to
     keep the overwhelmingly common case — a garden with no earthworks — at one
     comparison per tile inside the ground bake. */
  if (h<=0 && !elevationHasSunken()) return;
  if (isSoftTile(x,y)) return;                      // shaped earth has no face
  const [sx,sy]=screenOf(x,y,W,H), cy=sy+TILE_H/2;
  const right=[sx+TILE_W/2,cy], bottom=[sx,sy+TILE_H], left=[sx-TILE_W/2,cy];
  const wall=wallStyle(wallStyleAt(x,y));
  const side=(a,b,dy,fill)=>{
    ctx.fillStyle=fill;
    ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]);
    ctx.lineTo(b[0],b[1]+dy); ctx.lineTo(a[0],a[1]+dy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(35,28,20,0.16)'; ctx.lineWidth=1; ctx.stroke();
  };
  [[1,0,right,bottom,-18],[0,1,bottom,left,-28]].forEach(([dvx,dvy,a,b,shadeAmt])=>{
    const [dx,dy]=viewDirToWorld(dvx,dvy), nh=elevationAt(x+dx,y+dy), diff=h-nh;
    if (isSoftTile(x+dx,y+dy)){
      /* Soft ground beside a built tile meets it at the height its corners were
         given (softCornerGrid), so the bank falls to that, end by end. */
      if (wall.face) return;
      const ends=sideCorners(x,y,dx,dy).map(([cx,cy])=>({p:screenOfCorner(cx,cy,W,H), d:(h-softCornerAt(cx,cy))*ELEV_STEP}));
      if (ends[0].d<=0.01 && ends[1].d<=0.01) return;
      // which end is a and which b: the nearer on screen, in x (the corners are lifted, a and b are not)
      const first=Math.abs(ends[0].p[0]-a[0])<=Math.abs(ends[1].p[0]-a[0]) ? 0 : 1;
      const A=Math.max(0,ends[first].d), B=Math.max(0,ends[1-first].d);
      ctx.fillStyle=toneColor(base,shadeAmt);
      ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]);
      ctx.lineTo(b[0],b[1]+B); ctx.lineTo(a[0],a[1]+A); ctx.closePath(); ctx.fill();
      return;
    }
    if (diff<=0) return;
    const drop=diff*ELEV_STEP;
    /* Bare earth is still the default — a grass bank is a real answer to a
       terrace, so a wall is something you paint on, not something the app
       assumes you wanted. It stays per TILE because it is tinted from each
       tile's own ground colour and reads as a bank rather than as masonry; a
       faced wall is drawn afterwards as one continuous run (paintWallRuns), so
       it follows the contour instead of stepping around the tile lattice. */
    if (wall.face) return;
    side(a,b,drop,toneColor(base,shadeAmt));
  });
}
/* A level's tint: lighter on a terrace, shadowed in a hollow. It used to stroke
   every tile's outline as well, which drew a cream grid across every terrace top
   and a blue one across every sunken patio: the tile lattice showing through,
   the artifact the ground materials were rebuilt to stop. */
function drawElevationRim(ctx,sx,sy,h){
  if (!h) return;
  const a=Math.min(0.32,0.12+Math.abs(h)*0.045);
  tileDiamond(ctx,sx,sy,h>0?`rgba(255,244,210,${a*0.28})`:`rgba(28,36,48,${a})`,null);
}
function toneColor(col,amt){ return col && col[0]==='#' ? shade(col,amt) : col; }
function drawSoftShadow(ctx,x,y,rx,ry,alpha){
  ctx.fillStyle=`rgba(0,0,0,${alpha*0.22})`;
  ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,7); ctx.fill();
  ctx.fillStyle=`rgba(0,0,0,${alpha*0.34})`;
  ctx.beginPath(); ctx.ellipse(x,y,rx*0.70,ry*0.68,0,0,7); ctx.fill();
  ctx.fillStyle=`rgba(0,0,0,${alpha*0.42})`;
  ctx.beginPath(); ctx.ellipse(x,y,rx*0.42,ry*0.42,0,0,7); ctx.fill();
}
function fillDiamondFace(ctx,sx,sy,points,fill){
  ctx.fillStyle=fill;
  ctx.beginPath(); ctx.moveTo(points[0][0],points[0][1]);
  for (let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
  ctx.closePath(); ctx.fill();
}
/* ---------- ground grain: batched material texture ----------
   A ground material reads as a material when its grains are DENSE, varied in
   hue as well as value, shaped like the stuff actually is, and lit the same way
   as everything else in the scene. The old texture was none of those: five to
   ten randomly-rotated ellipses of flat white-or-black alpha, scattered inside
   a small box around the tile centre. That is noise, and it made crushed gravel,
   river cobble and bark mulch differ only by base tint.

   THE COST MODEL, measured on this canvas at 961 tiles a bake. Do not design
   against intuition here; the intuitive answer is wrong in both directions.

     ctx.fill()          ~0.02us   — a fill of an EMPTY path is free, and 961
                                     fills measured 0.17ms total
     ctx.rect            ~0.42us   — special-cased in Skia, but see grainGrit
     baked triangle      ~0.63us
     baked quad          ~0.80us
     baked pentagon      ~0.90us
     ellipse r<=2        ~0.88us
     ellipse r~4         ~1.15us   — ellipse cost rises with radius (tessellation)
     ellipse r~6         ~1.76us
     ellipse r~10        ~1.65us
     baked hexagon r~6   ~1.09us   — polygons do NOT scale with radius

   So the currency is SHAPE INSTANCES, not fills, and the old assumption that
   "batching into one fill makes grains free" is false — grouping 60 shapes into
   4 fills measured the same as 60 shapes in 1 fill (57.1ms vs 55.3ms). What
   batching buys is TONE GROUPS AT NO COST: a recipe can split its grains into
   four or six colours for nothing, and hue variety is most of what makes a
   material read. So each recipe stages its grains once in module-level scratch
   (as draw.js's fcPush/fcDraw do for florets) and paints them in several tones
   with a stride.

   The corollary is the expensive habit to avoid: painting the SAME staged set a
   second time as a dropped shadow, or a third as a sheen, doubles or triples the
   instance count. A first cut did that everywhere and came in 2-3x over — the
   soil bed at 12.8x. Now only grains large enough to show one get a highlight,
   and on a stride so it is a quarter-pass, not a whole one. Where a material
   needs dark between its grains, that comes from the BASE COLOUR showing
   through, which costs nothing at all.

   Budget: ~21us of grain per tile, which lands each material at or under what
   its flat speckle used to cost. Two more rules, both measured:
   - Batch within a TILE, never across tiles. One path holding a whole 961-tile
     region measured 199ms against 35ms per-tile: Skia degrades sharply past a
     few hundred subpaths in one path.
   - Nothing allocates. The scratch is reused and never grown; overflow past
     GRAIN_MAX is dropped rather than reallocated, as fcPush does.

   Colours come from BED_STYLES/PATH_COLORS `tones` (core.js), never from here.

   Measured (0.9.68, headless Chrome's software raster, the pessimistic case: a
   full bake of a 31x31 plot of ONE material, organic edges; bare lawn is 30ms
   of it). Before the materials pass every material sat at 52-77ms, brick the
   dearest. After: 53-75ms, river rock the dearest and brick down to 66 — laid
   units are staged once and culled to the tile now. Fines, clay and concrete
   ~55, gravels ~68, mulches and flagstone ~68, setts 71, rock 75. Herringbone
   first measured 127ms (bricks well off the tile) and raked gravel 94ms
   (stroked lines); both are culled/filled now and sit at ~65. Re-measure any
   new recipe against this, and keep it under the dearest one here. */
const GRAIN_MAX = 64;    // the densest recipe stages 38; the rest is headroom
// Mortar/sand joint between laid units, in real inches. Wider than a mason
// would lay it, because much under this it stops reading as masonry at all.
const JOINT_IN = 0.75;
const _gnX=new Float64Array(GRAIN_MAX), _gnY=new Float64Array(GRAIN_MAX),
      _gnA=new Float64Array(GRAIN_MAX), _gnB=new Float64Array(GRAIN_MAX),
      _gnC=new Float64Array(GRAIN_MAX), _gnD=new Float64Array(GRAIN_MAX);
let _gnN=0, _gnDropped=0;
function grainReset(){ _gnN=0; }
function grainAt(x,y){ _gpx=x; _gpy=y; }   // place a grain directly, without grainSite's scatter
function grainPush(a,b,c,d){    // x,y come from the last grainSite / grainAt
  if (_gnN>=GRAIN_MAX){ _gnDropped++; return; }   // counted, not grown: a recipe
  _gnX[_gnN]=_gpx; _gnY[_gnN]=_gpy;               // that overflows would just go
  _gnA[_gnN]=a; _gnB[_gnN]=b;                     // quiet, so a test watches this
  _gnC[_gnN]=c||0; _gnD[_gnN]=d||0; _gnN++;
}
function grainDropCount(){ return _gnDropped; }
function grainStagedCount(){ return _gnN; }
/* Uniform point in the tile diamond. The map (u+v)/2, (u-v)/2 carries the unit
   square exactly onto the diamond, so this is a fixed two rng draws per grain
   with no rejection loop.

   Covering the WHOLE diamond is most of why the old texture read as sparse: it
   scattered inside a +-17 x +-6 box around the tile centre — under a quarter of
   the tile — so every boundary wore a bare ring and the grid showed through the
   material. The extent is inset by most of the grain's radius. Inset by ALL of
   it no grain crosses the tile line and a band of thin coverage traces the grid
   back in; inset by none, the per-tile path's next base fill slices every
   overhang off along the tile edge, which is worse — a hard line rather than a
   soft one. At 0.72 the overhang is small enough to be invisible where it is
   cut, and the organic path does not cut it at all because there is no per-tile
   base fill inside a region. */
const GRAIN_INSET = 0.72;
let _gpx=0, _gpy=0;
function grainSite(sx,cy,rx,ry,rs){
  const u=rs()*2-1, v=rs()*2-1;
  _gpx = sx + (u+v)*0.5*(TILE_W*0.5-rx*GRAIN_INSET);
  _gpy = cy + (u-v)*0.5*(TILE_H*0.5-ry*GRAIN_INSET);
}
/* Crushed stone and cut slate are SHARP; an ellipse reads as a pebble however
   it is tinted. Three sets of unit silhouettes are baked at load — five-sided
   chips for stone you can see the shape of, three-sided grits for the fines,
   and the pebbles below — twelve of each, and each carries its own vertex
   phase, so choosing a silhouette is also choosing a rotation.

   The grit set exists because a triangle costs ~0.63us against ~0.90us for the
   chip, which is what makes a dense fine material affordable. `ctx.rect` is
   cheaper still at ~0.42us and was tried first: at two or three pixels it does
   not read as a speck, it reads as a SQUARE, and a gravel path came out as
   grey confetti in a scene where every other edge runs on the isometric
   diagonal. The extra 0.2us buys the material back. */
const CHIP_SIL=12, CHIP_V=5, GRIT_V=3, PEB_V=6;
const _chipPt=new Float64Array(CHIP_SIL*CHIP_V*2);
const _gritPt=new Float64Array(CHIP_SIL*GRIT_V*2);
// Water-worn cobble: six sides with only a little wobble, so it reads as a
// rounded stone with the slight flats a real one has. It exists mainly because
// a baked hexagon costs ~1.09us at cobble size against ~1.76us for the ellipse
// it replaced — polygon cost does not grow with radius and ellipse cost does.
const _pebPt=new Float64Array(CHIP_SIL*PEB_V*2);
(function bakeGrainSilhouettes(){
  const r=mulberry(0x51ed270b);
  const bake=(buf,n,wob,lo,hi)=>{
    for (let s=0;s<CHIP_SIL;s++){
      const phase=r()*6.283;
      for (let v=0;v<n;v++){
        const a=phase+(v/n)*6.283+(r()-0.5)*wob, rad=lo+r()*hi, j=(s*n+v)*2;
        buf[j]=Math.cos(a)*rad; buf[j+1]=Math.sin(a)*rad;
      }
    }
  };
  bake(_chipPt,CHIP_V,0.72,0.60,0.55);
  bake(_gritPt,GRIT_V,0.72,0.60,0.55);
  bake(_pebPt, PEB_V, 0.22,0.88,0.22);
})();
/* Every grain is a baked polygon; there is no ellipse painter here. Ellipses
   lost on both counts — dearer (and dearer still as they grow), and smoother
   than any of these materials actually are.

   Each painter walks the staged set with a stride, so one staged scatter splits
   into tone groups without sorting or a second pass of placement maths:
   (ph, md) = (0,3),(1,3),(2,3) paints thirds, and the default (0,1) paints all.
   dx/dy offset the whole group (sheen, joint shadow) and k scales it. */
function grainPoly(ctx,buf,n,col,dx,dy,k,ph,md){    // A=rx B=ry C=silhouette
  if (!_gnN) return;
  ctx.fillStyle=col; ctx.beginPath();
  for (let i=ph||0;i<_gnN;i+=md||1){
    const rx=_gnA[i]*k, ry=_gnB[i]*k, x=_gnX[i]+dx, y=_gnY[i]+dy;
    const p=((_gnC[i]|0)%CHIP_SIL)*n*2;
    ctx.moveTo(x+buf[p]*rx, y+buf[p+1]*ry);
    for (let v=1;v<n;v++) ctx.lineTo(x+buf[p+v*2]*rx, y+buf[p+v*2+1]*ry);
    ctx.closePath();
  }
  ctx.fill();
}
function grainChips (ctx,col,dx,dy,k,ph,md){ grainPoly(ctx,_chipPt,CHIP_V,col,dx,dy,k,ph,md); }
function grainGrit  (ctx,col,dx,dy,k,ph,md){ grainPoly(ctx,_gritPt,GRIT_V,col,dx,dy,k,ph,md); }
function grainPebble(ctx,col,dx,dy,k,ph,md){ grainPoly(ctx,_pebPt, PEB_V, col,dx,dy,k,ph,md); }
/* Laid units — brick, paver. X,Y is the unit's CENTRE already projected to
   screen; A,B are its half-length and half-width in TILES along the two ground
   axes, so the quad lands on the iso plane rather than on the screen plane. */
function grainUnits(ctx,col,dx,dy,k,ph,md){         // A=halfLen B=halfWid (tiles)
  if (!_gnN) return;
  const HX=TILE_W*0.5, HY=TILE_H*0.5;
  ctx.fillStyle=col; ctx.beginPath();
  for (let i=ph||0;i<_gnN;i+=md||1){
    const ax=_gnA[i]*k*HX, ay=_gnA[i]*k*HY;         // along +u
    const bx=-_gnB[i]*k*HX, by=_gnB[i]*k*HY;        // along +v
    const x=_gnX[i]+dx, y=_gnY[i]+dy;
    ctx.moveTo(x-ax-bx, y-ay-by);
    ctx.lineTo(x+ax-bx, y+ay-by);
    ctx.lineTo(x+ax+bx, y+ay+by);
    ctx.lineTo(x-ax+bx, y-ay+by);
    ctx.closePath();
  }
  ctx.fill();
}
// The staged units whose tone (C) is `tone`: a laid material stages each unit
// once with the tone hashed from its own position, then paints one pass a tone.
function grainUnitsOf(ctx,col,tone){
  if (!_gnN) return;
  const HX=TILE_W*0.5, HY=TILE_H*0.5;
  ctx.fillStyle=col; ctx.beginPath();
  for (let i=0;i<_gnN;i++){
    if (_gnC[i]!==tone) continue;
    const ax=_gnA[i]*HX, ay=_gnA[i]*HY, bx=-_gnB[i]*HX, by=_gnB[i]*HY, x=_gnX[i], y=_gnY[i];
    ctx.moveTo(x-ax-bx, y-ay-by); ctx.lineTo(x+ax-bx, y+ay-by);
    ctx.lineTo(x+ax+bx, y+ay+by); ctx.lineTo(x-ax+bx, y-ay+by); ctx.closePath();
  }
  ctx.fill();
}
/* Shredded bark is fibrous and directional — it lies the way it was raked — so
   a shred is a tapered quad along its own axis, not a rotated ellipse. Four
   corners, not six: the torn butt and frayed tip of the first cut cost a third
   more per shred and are two pixels of detail nobody can see. */
function grainShreds(ctx,col,dx,dy,k,ph,md){        // A=halfLen B=halfWid C,D=unit dir
  if (!_gnN) return;
  ctx.fillStyle=col; ctx.beginPath();
  for (let i=ph||0;i<_gnN;i+=md||1){
    const L=_gnA[i]*k, w=_gnB[i]*k, ux=_gnC[i], uy=_gnD[i];
    const x=_gnX[i]+dx, y=_gnY[i]+dy, px=-uy*w, py=ux*w;
    ctx.moveTo(x-ux*L+px*0.55, y-uy*L+py*0.55);
    ctx.lineTo(x+ux*L+px*0.30, y+uy*L+py*0.30);
    ctx.lineTo(x+ux*L-px*0.30, y+uy*L-py*0.30);
    ctx.lineTo(x-ux*L-px*0.55, y-uy*L-py*0.55);
    ctx.closePath();
  }
  ctx.fill();
}
/* A deterministic hash of a lattice point, 0..1. Laid materials (units,
   flagstone, ashlar) are laid out in VIEW space and every tile that overlaps a
   stone draws it, so anything about that stone — its colour, its corners —
   must be a function of the stone and not of the tile drawing it. */
const _laidCols=['','','',''];   // per-tile tone list, reused rather than allocated
function latHash(i,j,s){
  let h=Math.imul(i|0,0x27d4eb2d)^Math.imul(j|0,0x165667b1)^Math.imul(s|0,0x9e3779b1);
  h=Math.imul(h^(h>>>15),0x85ebca6b); h=Math.imul(h^(h>>>13),0xc2b2ae35); h^=h>>>16;
  return (h>>>0)/4294967296;
}
/* Stage the laid units (brick, setts, pavers, porcelain, decking) that overlap
   this tile, each carrying its tone in C for grainUnitsOf. A unit's tone is hashed
   from its own lattice position: it used to be its index in this tile's staging
   order, which differs from tile to tile, so a unit big enough to be clipped to
   the tile — a 5ft deck board, a 16in paver — took one colour in one tile and
   another in the next and changed colour in the middle of itself.
   Bonds: running (default), 'stack', and 'herringbone', the last on a cell of
   one unit WIDTH: a staircase of a flat unit over a standing one, repeated
   every four cells (worked out by search: those two translations tile the
   plane with no gap and no overlap). */
let _luSx=0,_luCy=0,_luVx=0,_luVy=0;
function putLaidUnit(X,Y,a,b,id){
  const ca=X-(_luVx+0.5), cb=Y-(_luVy+0.5);
  // only a unit that actually reaches this tile: the loops' margins are
  // generous, and herringbone's twice over, which measured 127ms a plot
  if (Math.abs(ca)>=a+0.52 || Math.abs(cb)>=b+0.52) return;
  grainAt(_luSx+(ca-cb)*TILE_W*0.5, _luCy+(ca+cb)*TILE_H*0.5); grainPush(a,b,(id*4)|0);
}
function stageLaidUnits(mat,sx,cy,vx,vy){
  const U=mat.unit||[8,4], bl=U[0]/TILE_IN, bw=U[1]/TILE_IN;
  // Joint width is a real dimension, and BOTH neighbours inset by half of it,
  // or a 16in paver ends up grouted like a brick.
  const jt=Math.min((mat.joint||JOINT_IN)*0.5/TILE_IN, bl*0.14, bw*0.14);
  _luSx=sx; _luCy=cy; _luVx=vx; _luVy=vy;
  const put=putLaidUnit;
  if (mat.bond==='herringbone'){
    const c=bw;
    const X0=Math.floor(vx/c)-3, X1=Math.ceil((vx+1)/c)+1, Y0=Math.floor(vy/c)-3, Y1=Math.ceil((vy+1)/c)+1;
    for (let t=Y0;t<=Y1;t++){
      for (let k=Math.ceil((X0-t)/4), k1=Math.floor((X1-t)/4); k<=k1; k++){
        const x=t+4*k;
        put((x+1)*c,(t+0.5)*c, c-jt, c*0.5-jt, latHash(x,t,21));     // flat
        put((x+0.5)*c,(t+2)*c, c*0.5-jt, c-jt, latHash(x,t,22));     // standing
      }
    }
    return;
  }
  // margin of half a unit: that is exactly far enough for every unit that
  // overlaps this tile, and a whole unit either side was a third more fills
  const j0=Math.floor((vy-bw*0.5)/bw), j1=Math.floor((vy+1+bw*0.5)/bw);
  for (let j=j0;j<=j1;j++){
    const off=(mat.bond!=='stack' && (j&1))?bl*0.5:0;
    const i0=Math.floor((vx-bl*0.5-off)/bl), i1=Math.floor((vx+1+bl*0.5-off)/bl);
    for (let i=i0;i<=i1;i++) put((i+0.5)*bl+off,(j+0.5)*bw, bl*0.5-jt, bw*0.5-jt, latHash(i,j,23));
  }
}
/* Random rectangular stone ('ashlar', bluestone): courses of 12 and 18in and
   stones 12 to 30in long, all on a 6in module. Both come from short repeating
   cycles, offset per course by a hash, so where any stone starts is
   computable from the tile alone; a cycle of 26 modules is 13ft, too long to
   see repeat. */
const ASHLAR_COURSE=[3,2,3,3,2,2], ASHLAR_COURSE_AT=[0,3,5,8,11,13], ASHLAR_COURSE_SUM=15;
const ASHLAR_LEN=[4,2,3,5,3,2,4,3], ASHLAR_LEN_AT=[0,4,6,9,14,17,19,23], ASHLAR_LEN_SUM=26;
function stageAshlar(mat,sx,cy,vx,vy){
  const M=6/TILE_IN, jt=(mat.joint||JOINT_IN)*0.5/TILE_IN, HX=TILE_W*0.5, HY=TILE_H*0.5;
  const ym0=vy/M-5, ym1=(vy+1)/M+5, xm0=vx/M-5, xm1=(vx+1)/M+5;
  for (let c=Math.floor(ym0/ASHLAR_COURSE_SUM); c<=Math.floor(ym1/ASHLAR_COURSE_SUM); c++){
    for (let q=0;q<ASHLAR_COURSE.length;q++){
      const y0=c*ASHLAR_COURSE_SUM+ASHLAR_COURSE_AT[q], h=ASHLAR_COURSE[q], g=c*6+q;
      if (y0+h<ym0 || y0>ym1) continue;
      const o=(latHash(g,0,31)*ASHLAR_LEN_SUM)|0;
      for (let n=Math.floor((xm0+o)/ASHLAR_LEN_SUM)-1; n<=Math.floor((xm1+o)/ASHLAR_LEN_SUM); n++){
        for (let r=0;r<ASHLAR_LEN.length;r++){
          const x0=n*ASHLAR_LEN_SUM-o+ASHLAR_LEN_AT[r], len=ASHLAR_LEN[r];
          if (x0+len<xm0 || x0>xm1) continue;
          const ca=(x0+len*0.5)*M-(vx+0.5), cb=(y0+h*0.5)*M-(vy+0.5);
          if (Math.abs(ca)>=len*M*0.5+0.52 || Math.abs(cb)>=h*M*0.5+0.52) continue;
          grainAt(sx+(ca-cb)*HX, cy+(ca+cb)*HY);
          grainPush(len*M*0.5-jt, h*M*0.5-jt, (latHash(g,n*8+r,32)*4)|0);
        }
      }
    }
  }
}
/* Irregular flagstone ('flag'): stones are the cells of a jittered lattice in
   view space, `pitch` tiles apart, each shrunk toward its centre to open an
   even joint, and some split corner to corner so the paving reads as random
   rather than as a warped grid. The old recipe overlapped a few big shards on
   a slab, which read as broken crockery: laid stone is defined by its joints,
   and here the joint is the base colour showing through a constant gap.
   Corners and splits are hashed from the lattice, so neighbouring tiles draw
   the same stones; the scratch holds up to 16 cells (a tile overlaps 4-9). */
const FLAG_JITTER=0.62, FLAG_INSET=0.93, FLAG_MAXC=16;
const _flagPts=new Float64Array(FLAG_MAXC*2*4*2), _flagN=new Int8Array(FLAG_MAXC*2), _flagTone=new Int8Array(FLAG_MAXC*2);
const _flagCx=new Float64Array(4), _flagCy=new Float64Array(4);
const FLAG_WHOLE=[[0,1,2,3]], FLAG_SPLIT_A=[[0,1,2],[0,2,3]], FLAG_SPLIT_B=[[0,1,3],[1,2,3]];
/* Inside an organic region a stone is drawn ONCE, by the first tile that meets
   it, and the region's own clip trims it, with no clip per tile. That costs
   Firefox ~41ms less a full bake on 70 flagstone tiles (Chrome ~3ms), because a
   clip is what it pays for, and it also fixes the look: clipped to its tile a
   stone stopped short where the path's outline runs past its tiles, leaving a
   sawtooth and a flat strip of joint colour down the edge. FLAG_REGION_REACH is
   how far past a tile it looks for stones, and has to clear LAID_OVER_BLEED, or a
   wedge of that strip survives where no stone touches a tile of the region.
   Outside a region (formal edges, a material swatch, the damage overlay) there is
   no clip to trim it, so the tile keeps its own and flagRegionSeen stays null. */
const FLAG_REGION_REACH=0.6, FLAG_CELL_KEY=4096;   // plots are at most 256 tiles a side
let flagRegionSeen=null;
const _flagSeenCells=new Set();
function flagRegionBegin(){ _flagSeenCells.clear(); flagRegionSeen=_flagSeenCells; }
function flagRegionEnd(){ flagRegionSeen=null; }
function drawFlagstone(ctx,mat,sx,cy,vx,vy,cols){
  const s=mat.pitch||1.05, HX=TILE_W*0.5, HY=TILE_H*0.5;
  const seen=flagRegionSeen, m=seen?FLAG_REGION_REACH:0;
  // only the cells whose jittered corners can reach this tile: a corner moves
  // at most FLAG_JITTER/2 of a pitch, so cell i spans i*s-0.31s..(i+1)*s+0.31s.
  // A margin of a whole cell either side was 9-16 stones a tile, each drawn
  // whole and clipped, and cost a third again over the paver.
  const r=FLAG_JITTER*0.5;
  const i0=Math.floor((vx-m)/s-1-r)+1, i1=Math.ceil((vx+1+m)/s+r)-1;
  const j0=Math.floor((vy-m)/s-1-r)+1, j1=Math.ceil((vy+1+m)/s+r)-1;
  let n=0;
  const cxv=_flagCx, cyv=_flagCy;
  for (let j=j0;j<=j1;j++) for (let i=i0;i<=i1;i++){
    if (n>=FLAG_MAXC*2-1) break;
    const cell=i*FLAG_CELL_KEY+j;
    if (seen && seen.has(cell)) continue;
    let xlo=1e9, xhi=-1e9, ylo=1e9, yhi=-1e9;
    for (let q=0;q<4;q++){
      const ci=i+((q===1||q===2)?1:0), cj=j+(q>=2?1:0);
      cxv[q]=ci*s+(latHash(ci,cj,41)-0.5)*FLAG_JITTER*s;
      cyv[q]=cj*s+(latHash(ci,cj,42)-0.5)*FLAG_JITTER*s;
      if (cxv[q]<xlo) xlo=cxv[q]; if (cxv[q]>xhi) xhi=cxv[q];
      if (cyv[q]<ylo) ylo=cyv[q]; if (cyv[q]>yhi) yhi=cyv[q];
    }
    if (xhi<=vx-m || xlo>=vx+1+m || yhi<=vy-m || ylo>=vy+1+m) continue;
    if (seen) seen.add(cell);
    const split=latHash(i,j,43)<0.25, diag=latHash(i,j,44)<0.5;
    const polys = split ? (diag ? FLAG_SPLIT_A : FLAG_SPLIT_B) : FLAG_WHOLE;
    for (let pi=0;pi<polys.length;pi++){
      const P=polys[pi], m=P.length; let mx=0,my=0;
      for (let v=0;v<m;v++){ mx+=cxv[P[v]]; my+=cyv[P[v]]; } mx/=m; my/=m;
      const base=n*8;
      for (let v=0;v<m;v++){
        const X=mx+(cxv[P[v]]-mx)*FLAG_INSET, Y=my+(cyv[P[v]]-my)*FLAG_INSET;
        const ca=X-(vx+0.5), cb=Y-(vy+0.5);
        _flagPts[base+v*2]=sx+(ca-cb)*HX; _flagPts[base+v*2+1]=cy+(ca+cb)*HY;
      }
      _flagN[n]=m; _flagTone[n]=(latHash(i*2+pi,j,45)*cols.length)|0; n++;
    }
  }
  if (!n) return;
  for (let k=0;k<cols.length;k++){
    ctx.fillStyle=cols[k]; ctx.beginPath();
    for (let p=0;p<n;p++){
      if (_flagTone[p]!==k) continue;
      const base=p*8, m=_flagN[p];
      ctx.moveTo(_flagPts[base],_flagPts[base+1]);
      for (let v=1;v<m;v++) ctx.lineTo(_flagPts[base+v*2],_flagPts[base+v*2+1]);
      ctx.closePath();
    }
    ctx.fill();
  }
}
// Clip to this tile's diamond, a hair oversize so neighbouring clips overlap
// rather than leave a hairline of the joint colour along every tile edge.
function clipTileDiamond(ctx,sx,cy){
  const HX=TILE_W*0.5, HY=TILE_H*0.5;
  ctx.save(); ctx.beginPath();
  ctx.moveTo(sx,cy-HY-0.3); ctx.lineTo(sx+HX+0.6,cy);
  ctx.lineTo(sx,cy+HY+0.3); ctx.lineTo(sx-HX-0.6,cy); ctx.closePath();
  ctx.clip();
}
/* Materials whose base follows the season (soil reads AMBIENCE) declare no
   palette, so derive one from whatever the base currently is. shade() memoises,
   so this is a map hit per tile rather than four colour parses. */
const _derivedTones=['','','',''];
function materialTones(tones,base){
  if (tones) return tones;
  _derivedTones[0]=shade(base,-26); _derivedTones[1]=shade(base,-6);
  _derivedTones[2]=shade(base,22);  _derivedTones[3]=shade(base,-15);
  return _derivedTones;
}
/* One recipe per material. `mat` is the BED_STYLES / PATH_COLORS entry, so a
   recipe can read anything the material declares — `tones`, and `unit` for the
   laid ones. `T` is [deep, body, light, accent]. `wx,wy` are the world tile,
   which only the laid units need (their bond has to line up across tiles).
   Sizes are real: the tile is 18in across and drawn 76x38, so an inch is
   ~4.2px in x and ~2.1px in y, and a 3in river cobble really is ~12x6px. */
function drawMaterialGrain(ctx,sx,cy,mat,base,rs,wx,wy,amb){
  const tex=mat&&mat.texture, T=materialTones(mat&&mat.tones,base);
  grainReset();
  if (tex==='gravel'){
    // Crushed stone is GRADED — a dominant fine size with a scatter of larger
    // pieces — and packed, so the dark you see is between stones rather than
    // under them. A handful of dark mottle grains carry that interstitial
    // shadow for a fraction of what re-painting every grain as a shadow pass
    // would cost.  (~23us)
    // The stones are larger than they were, at the same count: a polygon costs
    // the same whatever its size, and at the old sizes the base covered most of
    // the tile, so every gravel read as speckled sand and charcoal as tarmac.
    for (let i=0;i<7;i++){
      const rx=2.0+rs()*1.9; grainSite(sx,cy,rx,rx*0.56,rs); grainPush(rx,rx*0.56,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[0],0,0,1);
    grainReset();
    for (let i=0;i<30;i++){
      const rx=1.3+rs()*1.7; grainSite(sx,cy,rx,rx*0.58,rs); grainPush(rx,rx*0.58,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[1],0,0,1,0,3);
    grainGrit(ctx,T[2],0,0,1,1,3);
    grainGrit(ctx,T[3],0,0,1,2,3);
    grainReset();
    for (let i=0;i<6;i++){
      const rx=2.0+rs()*1.7; grainSite(sx,cy,rx,rx*0.58,rs); grainPush(rx,rx*0.58,(rs()*CHIP_SIL)|0);
    }
    grainChips(ctx,T[2],0,0,1,0,2);
    grainChips(ctx,T[3],0,0,1,1,2);
  } else if (tex==='fines'){
    // Compacted screenings: mostly dust walked flat, with a few chips sitting
    // proud of it. Quieter than gravel on purpose — a limestone path is a
    // surface you notice the edge of, not the grain of.  (~21us)
    for (let i=0;i<26;i++){
      const rx=0.6+rs()*1.0; grainSite(sx,cy,rx,rx*0.60,rs); grainPush(rx,rx*0.60,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[0],0,0,1,0,3);
    grainGrit(ctx,T[2],0,0,1,1,3);
    grainGrit(ctx,T[1],0,0,1,2,3);
    grainReset();
    for (let i=0;i<5;i++){
      const rx=1.1+rs()*1.2; grainSite(sx,cy,rx,rx*0.60,rs); grainPush(rx,rx*0.60,(rs()*CHIP_SIL)|0);
    }
    grainChips(ctx,T[3],0,0,1);
  } else if (tex==='rock'){
    // Water-worn cobble, 2-4in: rounded, close packed, and MIXED — a river bar
    // is grey and tan and rust together, which is why the accent tone earns its
    // place here more than anywhere else. No shadow pass: at this size the base
    // colour showing between the cobbles IS the gap, and re-painting the whole
    // set to say so again costs more than every other tone put together. Four
    // body tones on a stride of four rather than three, because grains this big
    // merge into one pale mass when two neighbours share a tone — that merging
    // is what read as popcorn.  (~22us)
    // Close packed is the point: at 18 cobbles a tile the base showed through
    // half the bed and read as spotted terrazzo. 22 bigger ones cover it, and
    // the base is now dark enough to read as the shadow between them. (~26us)
    for (let i=0;i<22;i++){
      const rx=4.0+rs()*3.0, sq=0.46+rs()*0.16;
      grainSite(sx,cy,rx,rx*sq,rs); grainPush(rx,rx*sq,(rs()*CHIP_SIL)|0);
    }
    grainPebble(ctx,T[1],0,0,1,0,4);
    grainPebble(ctx,T[3],0,0,1,1,4);
    grainPebble(ctx,T[2],0,0,1,2,4);
    grainPebble(ctx,shade(T[0],26),0,0,1,3,4);        // the odd dark basalt cobble
    grainPebble(ctx,T[2],LIT.x*2.6,LIT.y*2.2,0.22,0,3);   // wet-worn sheen, quarter pass
  } else if (tex==='mulch'){
    // Shredded hardwood, 1-3in shreds, raked into a common drift with the usual
    // spread around it, laid deep enough that shreds are all you see. Fresh
    // shreds are dark and the top layer weathers grey-tan; that value split is
    // what makes a mulch bed read as mulch rather than as brown ground. The
    // dark between them is the bed's own base colour.  (~21us)
    // Chunky, not hairlike: the first shreds were a pixel wide and the bed read
    // as dirt with hair on it. Shorter and two to three times as wide, at the
    // same count, so the shreds cover the ground the way mulch does.
    const drift=rs()*6.283, dcx=Math.cos(drift), dsx=Math.sin(drift);
    for (let i=0;i<34;i++){
      const L=2.6+rs()*2.4, w=2.0+rs()*1.4, a=(rs()-0.5)*1.35;
      const ca=Math.cos(a), sa=Math.sin(a);
      grainSite(sx,cy,L,w+0.6,rs);
      grainPush(L,w, dcx*ca-dsx*sa*0.42, (dsx*ca+dcx*sa)*0.42);   // flattened into the ground plane
    }
    grainShreds(ctx,T[1],0,0,1,0,4);
    grainShreds(ctx,T[3],0,0,1,1,4);
    grainShreds(ctx,T[2],0,0,1,2,4);
    grainShreds(ctx,T[0],0,0,1,3,4);
  } else if (tex==='needle'){
    // Pine straw: 4-6in needles in two- and three-needle fascicles, raked into
    // a deep mat. Longer and far finer than a bark shred, and layered in more
    // than one direction — a single drift reads as combed hair rather than as
    // straw. The dark between them is the bed's own base.  (~24us)
    // A MAT, so the needles have to cover: a little wider and a few more than
    // the first cut, over a base close to their own colour.  (~27us)
    const dA=rs()*6.283, dB=dA+1.1+rs()*0.9;
    for (let i=0;i<42;i++){
      const drift=(i%3)?dA:dB, a=drift+(rs()-0.5)*0.55;
      const L=3.8+rs()*3.6, w=0.36+rs()*0.24;
      const ca=Math.cos(a), sa=Math.sin(a);
      grainSite(sx,cy,L,w+0.5,rs);
      grainPush(L,w, ca, sa*0.42);               // flattened into the ground plane
    }
    grainShreds(ctx,T[1],0,0,1,0,4);
    grainShreds(ctx,T[3],0,0,1,1,4);
    grainShreds(ctx,T[2],0,0,1,2,4);
    grainShreds(ctx,T[0],0,0,1,3,4);
  } else if (tex==='pebble'){
    // Pea gravel: 3/8in rounded stone, the size between crushed gravel and
    // river cobble. Rounded like the cobble and small like the grit, packed
    // tight enough that the base is a shadow rather than a background. (~26us)
    // It read as polka dots: pale stones scattered on a dark base. Denser, and
    // the base is now the middle of the stones' own range, not a dark ground.
    for (let i=0;i<34;i++){
      const rx=2.2+rs()*1.8; grainSite(sx,cy,rx,rx*0.54,rs); grainPush(rx,rx*0.54,(rs()*CHIP_SIL)|0);
    }
    grainPebble(ctx,T[1],0,0,1,0,4);
    grainPebble(ctx,T[3],0,0,1,1,4);
    grainPebble(ctx,T[2],0,0,1,2,4);
    grainPebble(ctx,shade(T[0],16),0,0,1,3,4);
  } else if (tex==='brick'){
    // Laid units in running bond — brick at 8x4in, concrete paver at whatever
    // `unit` says. Laid out in VIEW space, not tile-local: the courses have to
    // run continuously from tile to tile, and taking the phase from view coords
    // keeps every tile agreeing on where they fall (the bake is per-rotation,
    // so the bond turns with the garden rather than with the screen). A unit
    // that overhangs onto the next tile is exactly where that tile would draw
    // it too, so the bond is seamless with no per-tile clip.
    // The joint is the base colour showing between units — the same trick the
    // loose materials use for the dark between their grains, and it costs
    // nothing where an extra full-tile fill would have cost the most.
    const U=(mat&&mat.unit)||[8,4];
    const bl=U[0]/TILE_IN, bw=U[1]/TILE_IN;      // unit length / width, in tiles
    const vv=worldToView(wx|0,wy|0), vx=vv[0], vy=vv[1];
    // Big units get clipped to the tile. They are drawn whole so the bond stays
    // continuous, but a 16in paver is larger than the tile it is being drawn
    // for, so most of every fill lands outside it: unclipped the paver measured
    // ~19x the tile's area in overdraw and cost 59ms against 38ms clipped.
    // Brick is small enough that its fills mostly land on the tile anyway, and
    // there the clip measured as pure overhead — so it is paid for only when a
    // unit is a decent fraction of a tile.
    const clipped = bl>0.5 || bw>0.5;
    if (clipped) clipTileDiamond(ctx,sx,cy);
    // Four tones, each unit drawn exactly once in the tone hashed from its own
    // position (stageLaidUnits). A shrunk highlight pass was tried and stamps a
    // dot in the middle of every unit, which reads as a maker's mark, not wear.
    const cols=_laidCols; cols[0]=T[1]; cols[1]=T[2]; cols[2]=T[3]; cols[3]=shade(T[2],9);
    grainReset(); stageLaidUnits(mat,sx,cy,vx,vy);
    for (let k=0;k<4;k++) grainUnitsOf(ctx,cols[k],k);
    if (clipped) ctx.restore();
  } else if (tex==='ashlar'){
    // Bluestone, random rectangular: few stones a tile and most cross its
    // edge, so always clipped, and coloured by the stone like the units above.
    const vv=worldToView(wx|0,wy|0);
    clipTileDiamond(ctx,sx,cy);
    const cols=_laidCols; cols[0]=T[1]; cols[1]=T[2]; cols[2]=T[3]; cols[3]=T[0];
    grainReset(); stageAshlar(mat,sx,cy,vv[0],vv[1]);
    for (let k=0;k<4;k++) grainUnitsOf(ctx,cols[k],k);
    ctx.restore();
  } else if (tex==='leaf'){
    // Fallen deciduous leaves, lying every which way and overlapping so heavily
    // that what you actually see is edges and partial leaves, not whole ones.
    // Angular silhouettes, NOT ellipses: a smooth oval with a midrib down it is
    // a coffee bean, and no amount of recolouring fixed that. The irregular
    // outline carries the leaf on its own, so the rib pass goes away with it —
    // which also makes this the cheapest of the three big-grain materials at
    // ~0.9us a leaf against ~1.4us for the ellipse it replaced.  (~22us)
    // Bigger leaves, a couple more: at the old size they sat apart on a dark
    // base like chocolate chips, where leaf litter is a mat.
    for (let i=0;i<26;i++){
      const rx=3.4+rs()*3.6, sq=0.46+rs()*0.24;
      grainSite(sx,cy,rx,rx*sq,rs); grainPush(rx,rx*sq,(rs()*CHIP_SIL)|0);
    }
    grainChips(ctx,T[1],0,0,1,0,4);
    grainChips(ctx,T[3],0,0,1,1,4);
    grainChips(ctx,T[2],0,0,1,2,4);
    grainChips(ctx,shade(T[0],20),0,0,1,3,4);    // the odd wet, dark leaf
  } else if (tex==='soil'){
    // Worked soil is a CRUMB — aggregates a quarter-inch to an inch, each one
    // shading the crevice behind it — but it is the quietest recipe here on
    // purpose. Soil is the backdrop a planting is read against, and pushing the
    // contrast further turns a seedbed into coffee grounds. Grit rather than
    // chips throughout, because a crumb is 2px and this is the material most
    // likely to cover a whole garden.
    // (~20us; the first cut of this one measured 12.8x its old cost)
    for (let i=0;i<36;i++){
      const rx=0.9+rs()*1.5; grainSite(sx,cy,rx,rx*0.60,rs); grainPush(rx,rx*0.60,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[0],0,0,1,0,3);               // crevices
    grainGrit(ctx,T[1],0,0,1,1,3);
    grainGrit(ctx,T[3],0,0,1,2,3);
    grainGrit(ctx,T[2],LIT.x*0.8,LIT.y*0.7,0.55,0,4);   // lit crumb tops, quarter pass
  } else if (tex==='clay'){
    // Compacted clay: a smooth surface that crazes as it dries, with the odd
    // pebble worked up out of it. The cracks are the identity, so they are a
    // single batched stroke rather than a fill.  (~12us)
    for (let i=0;i<12;i++){
      const rx=1.8+rs()*2.6; grainSite(sx,cy,rx,rx*0.58,rs); grainPush(rx,rx*0.58,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[1],0,0,1,0,2);               // damp/dry mottling, low contrast
    grainGrit(ctx,T[2],0,0,1,1,2);
    grainReset();
    for (let i=0;i<5;i++){                       // the odd pebble worked up out of it
      const rx=0.9+rs()*1.0; grainSite(sx,cy,rx,rx*0.60,rs); grainPush(rx,rx*0.60,(rs()*CHIP_SIL)|0);
    }
    grainChips(ctx,T[3],0,0,1);
    // Crazing: fine and low-contrast. Drawn dark and heavy it stops reading as
    // a dried surface and starts reading as twigs dropped on the path.
    ctx.strokeStyle=shade(T[0],16); ctx.lineWidth=0.4; ctx.beginPath();
    for (let i=0;i<4;i++){
      const u=rs()*2-1, v=rs()*2-1;
      const x=sx+(u+v)*0.5*30, y=cy+(u-v)*0.5*14, a=rs()*3.14, len=2.5+rs()*3.5;
      ctx.moveTo(x-Math.cos(a)*len,y-Math.sin(a)*len*0.5);
      ctx.lineTo(x+Math.cos(a)*len*0.4,y+Math.sin(a)*len*0.2);
      ctx.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len*0.5);
    }
    ctx.stroke();
  } else if (tex==='flag'){
    // Irregular flagstone on a jittered lattice: see drawFlagstone. A few
    // grains of the stone's own grain over the top, so a big plate is not a
    // flat swatch.  (~14us)
    const vv=worldToView(wx|0,wy|0), tileClip=!flagRegionSeen;
    if (tileClip) clipTileDiamond(ctx,sx,cy);
    const cols=_laidCols; cols[0]=T[1]; cols[1]=T[2]; cols[2]=T[3]; cols[3]=T[0];
    drawFlagstone(ctx,mat,sx,cy,vv[0],vv[1],cols);
    if (tileClip) ctx.restore();
    for (let i=0;i<8;i++){
      const rx=0.7+rs()*0.9; grainSite(sx,cy,rx,rx*0.6,rs); grainPush(rx,rx*0.6,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,shade(T[0],-10),0,0,1,0,2);
    grainGrit(ctx,shade(T[2],10),0,0,1,1,2);
  } else if (tex==='concrete'){
    // A poured slab: almost nothing on the surface but the odd aggregate speck
    // and the faint blotching of the cure, and saw-cut control joints every
    // `bay` tiles along both view axes — the joints are what say "concrete"
    // rather than "a grey bed". Each joint is drawn by the tile on its far
    // side, a hair inside it, so a later neighbour's base cannot cover it.
    for (let i=0;i<3;i++){
      const rx=7+rs()*7; grainSite(sx,cy,rx*0.5,rx*0.3,rs); grainPush(rx,rx*0.55,(rs()*CHIP_SIL)|0);
    }
    ctx.globalAlpha=0.16; grainPebble(ctx,T[3],0,0,1); ctx.globalAlpha=1;
    grainReset();
    for (let i=0;i<10;i++){
      const rx=0.6+rs()*0.7; grainSite(sx,cy,rx,rx*0.6,rs); grainPush(rx,rx*0.6,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[0],0,0,1,0,2);
    grainGrit(ctx,T[2],0,0,1,1,2);
    const P=(mat&&mat.bay)||3, vv=worldToView(wx|0,wy|0), HX=TILE_W*0.5, HY=TILE_H*0.5, e=0.035;
    const atX=((vv[0]%P)+P)%P===0, atY=((vv[1]%P)+P)%P===0;
    if (atX||atY){
      // the joint along view x=0 runs (e,-.5)->(e,.5) in tile-local view
      // units, along y=0 (-.5,e)->(.5,e); projected, each is one segment
      const a=-0.5+e;
      for (let pass=0;pass<2;pass++){
        const dy=pass?0.8:0;
        ctx.lineWidth=pass?0.6:0.9; ctx.strokeStyle=pass?T[2]:T[0]; ctx.beginPath();
        if (atX){ ctx.moveTo(sx+(a+0.5)*HX, cy+(a-0.5)*HY+dy); ctx.lineTo(sx+(a-0.5)*HX, cy+(a+0.5)*HY+dy); }
        if (atY){ ctx.moveTo(sx+(-0.5-a)*HX, cy+(-0.5+a)*HY+dy); ctx.lineTo(sx+(0.5-a)*HX, cy+(0.5+a)*HY+dy); }
        ctx.stroke();
      }
    }
  } else if (tex==='chips'){
    // Arborist wood chips: flat angular flakes of mixed size, a little paler
    // and chunkier than shredded bark, gold when fresh and greying with age,
    // which is why the accent tone is a grey-brown.  (~27us)
    for (let i=0;i<32;i++){
      const rx=3.0+rs()*2.2, sq=0.42+rs()*0.20;
      grainSite(sx,cy,rx,rx*sq,rs); grainPush(rx,rx*sq,(rs()*CHIP_SIL)|0);
    }
    grainChips(ctx,T[1],0,0,1,0,4);
    grainChips(ctx,T[3],0,0,1,1,4);
    grainChips(ctx,T[2],0,0,1,2,4);
    grainChips(ctx,shade(T[0],14),0,0,1,3,4);
  } else if (tex==='lava'){
    // Lava rock: porous angular lumps, red-brown to near black, and the pores
    // are what make it lava rather than red gravel.  (~26us)
    for (let i=0;i<24;i++){
      const rx=3.0+rs()*2.2, sq=0.55+rs()*0.2;
      grainSite(sx,cy,rx,rx*sq,rs); grainPush(rx,rx*sq,(rs()*CHIP_SIL)|0);
    }
    grainChips(ctx,T[1],0,0,1,0,3);
    grainChips(ctx,T[3],0,0,1,1,3);
    grainChips(ctx,T[2],0,0,1,2,3);
    grainReset();
    for (let i=0;i<14;i++){
      const rx=0.45+rs()*0.45; grainSite(sx,cy,rx,rx*0.7,rs); grainPush(rx,rx*0.7,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[0],0,0,1);
  } else if (tex==='slatechip'){
    // Slate chippings: flat flakes lying face up, blue-grey with a plum one
    // among them -- face up, so as wide on the ground plane as any stone here.  (~27us)
    for (let i=0;i<30;i++){
      const rx=2.8+rs()*1.9, sq=0.46+rs()*0.14;
      grainSite(sx,cy,rx,rx*sq,rs); grainPush(rx,rx*sq,(rs()*CHIP_SIL)|0);
    }
    grainChips(ctx,T[1],0,0,1,0,4);
    grainChips(ctx,T[2],0,0,1,1,4);
    grainChips(ctx,T[3],0,0,1,2,4);
    grainChips(ctx,shade(T[0],18),0,0,1,3,4);
  } else if (tex==='raked'){
    // Raked gravel: pale fine gravel combed into ridges 3in apart along a view
    // axis, each a shadowed groove with a lit crest beside it. The lines end
    // on the tile's edges, so the next tile carries them on unbroken.  (~10us)
    for (let i=0;i<14;i++){
      const rx=0.6+rs()*0.8; grainSite(sx,cy,rx,rx*0.6,rs); grainPush(rx,rx*0.6,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[0],0,0,1,0,2);
    grainGrit(ctx,T[3],0,0,1,1,2);
    // Each line is a thin quad spanning the tile, drawn by the laid-unit
    // painter: a stroked line measured 94ms a plot, a filled quad a third of it.
    const HX=TILE_W*0.5, HY=TILE_H*0.5, N=6;
    for (let pass=0;pass<2;pass++){
      grainReset();
      for (let k=0;k<N;k++){
        const b=(k+0.5)/N-0.5+(pass?0.5/N:0);
        grainAt(sx-b*HX, cy+b*HY); grainPush(0.5, 0.011, 0);
      }
      grainUnits(ctx,pass?T[2]:T[0],0,0,1);
    }
  } else if (tex==='tussock' || tex==='meadow' || tex==='flowermeadow'){
    /* Grass is the one grain here that STANDS UP. Every other material in this
       function is stuff LYING on the ground, placed inside the tile diamond; a
       blade grows out of its site, so it is staged from a full-tile scatter
       (tiny rx/ry, so GRAIN_INSET barely pulls it in) and allowed to overhang
       the tile above. Tiles paint back-to-front, so that overhang lands on
       ground already drawn — which is what gives long grass its depth — and
       inside an organic region the clip trims it at the mown line, where the
       region's own edge stroke covers the cut.
       The tapered quad is exactly a blade: grainShreds draws its wide end at
       -u and its narrow end at +u, so pointing +u up-screen gives a leaf broad
       at the base and fine at the tip, for free.
       One drift per tile, because grass lies the way the wind left it and a
       tile of blades all at independent angles reads as a lawn full of weeds.
       (~22us for the tall ones — the top of the budget, which is what a
       surface made of thousands of separate objects costs.) */
    const tall = tex!=='tussock';
    const drift=(rs()-0.5)*0.55;
    const n = tall?26:28, len = tall?5.0:3.1, wid = tall?0.44:0.38;
    const fan = tall?0.80:1.20;          // fescue flops; meadow stands
    for (let i=0;i<n;i++){
      grainSite(sx,cy,1.6,1.6,rs);
      const a=-1.5708+drift+(rs()-0.5)*fan;
      grainPush(len*(0.60+rs()*0.85), wid*(0.7+rs()*0.7), Math.cos(a), Math.sin(a));
    }
    grainShreds(ctx,T[0],0,0,1,0,4);
    grainShreds(ctx,T[1],0,0,1,1,4);
    grainShreds(ctx,T[2],0,0,1,2,4);
    grainShreds(ctx,T[3],0,0,1,3,4);
    if (tall){
      // Seedheads, carried above the leaf mass on their own culms. They are
      // most of what says "not mown" at a distance, where the blades merge.
      grainReset();
      for (let i=0;i<7;i++){
        grainSite(sx,cy,1.8,1.8,rs);
        grainPush(1.5+rs()*1.1, 0.34+rs()*0.22, drift*0.5, -1);
      }
      grainShreds(ctx,T[2],0,-4.4,1,0,2);
      grainShreds(ctx,T[3],0,-4.4,1,1,2);
    }
    if (tex==='flowermeadow'){
      /* Flower colour is SEASONAL and reads AMBIENCE, not the material: a
         wildflower meadow in October is seedheads and bleached stems, and
         painting it in June's yellows all year would be the one thing on this
         surface a gardener could point at and call wrong. Winter never gets
         here — drawGroundTexture returns on snow before any grain runs. */
      grainReset();
      for (let i=0;i<9;i++){
        grainSite(sx,cy,2.2,2.2,rs);
        grainPush(1.05+rs()*0.62, 0.70+rs()*0.40, (rs()*CHIP_SIL)|0);
      }
      const cols = (amb&&amb.bloom) ? ['#e6d97e','#e2e6ee','#c98aa8'] : [T[2],T[3]];
      for (let i=0;i<cols.length;i++) grainGrit(ctx,cols[i],0,-3.4,1,i,cols.length);
    }
  } else if (tex==='clover'){
    // Trefoil: small rounded leaflets, overlapping into a mat with no bare
    // ground between them. Pebble rather than chip — a clover leaf is the one
    // thing in this file that really is round, and the rounded silhouette is
    // what separates it from a lawn at a glance.  (~21us)
    for (let i=0;i<30;i++){
      const rx=1.5+rs()*1.35; grainSite(sx,cy,rx,rx*0.62,rs); grainPush(rx,rx*0.62,(rs()*CHIP_SIL)|0);
    }
    grainPebble(ctx,T[0],0,0,1,0,4);
    grainPebble(ctx,T[1],0,0,1,1,4);
    grainPebble(ctx,T[2],0,0,1,2,4);
    grainPebble(ctx,T[3],0,0,1,3,4);
    if (amb&&amb.bloom){
      // The white flower is most of why anyone chooses a clover lawn, and it
      // is also the thing that makes it read as clover rather than as moss.
      grainReset();
      for (let i=0;i<7;i++){
        grainSite(sx,cy,1.5,1.5,rs); grainPush(0.95+rs()*0.5, 0.70+rs()*0.35, (rs()*CHIP_SIL)|0);
      }
      grainPebble(ctx,'#e9e7d5',0,-1.5,1);
    }
  } else if (tex==='tapestry'){
    // A thyme or chamomile lawn is a dense mat of leaves too small to resolve
    // individually — so this is the finest grain in the file, and its identity
    // comes almost entirely from the bloom haze over it in season.  (~19us)
    for (let i=0;i<36;i++){
      const rx=0.75+rs()*0.9; grainSite(sx,cy,rx,rx*0.60,rs); grainPush(rx,rx*0.60,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[0],0,0,1,0,3);
    grainGrit(ctx,T[1],0,0,1,1,3);
    grainGrit(ctx,T[2],0,0,1,2,3);
    if (amb&&amb.bloom){
      grainReset();
      for (let i=0;i<14;i++){
        grainSite(sx,cy,1.4,1.4,rs); grainPush(1.0+rs()*0.7, 0.62+rs()*0.4, (rs()*CHIP_SIL)|0);
      }
      grainGrit(ctx,T[3],0,-0.9,1,0,2);                          // the accent tone IS the flower
      grainGrit(ctx,mixHex(T[3],'#e8dbe6',0.45),0,-0.9,1,1,2);
    }
  } else if (tex==='moss'){
    // Moss has no blades and no grain you can pick out — it is CUSHIONS, a
    // lumpy surface at two scales. Big soft pebbles for the cushions, then a
    // fine grit over the whole tile for the pile, with one lit quarter-pass
    // because the only relief a moss lawn has is the light on its domes.
    // (~20us)
    for (let i=0;i<10;i++){
      const rx=2.6+rs()*2.6; grainSite(sx,cy,rx,rx*0.55,rs); grainPush(rx,rx*0.55,(rs()*CHIP_SIL)|0);
    }
    grainPebble(ctx,T[1],0,0,1,0,3);
    grainPebble(ctx,T[2],0,0,1,1,3);
    grainPebble(ctx,T[3],0,0,1,2,3);
    grainReset();
    for (let i=0;i<28;i++){
      const rx=0.55+rs()*0.62; grainSite(sx,cy,rx,rx*0.60,rs); grainPush(rx,rx*0.60,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[0],0,0,1,0,2);
    grainGrit(ctx,T[3],LIT.x*0.5,LIT.y*0.5,0.8,1,2);
  } else if (tex==='bog'){
    /* A bog: dark wet peat, cushions of sphagnum moss and here and there a
       little standing water with the sky in it. The water is what says WET; a
       bog without it is just dark soil. Pebbles for the cushions, grit for the
       peat, and a pebble of water with a glint line over it.  (~20us) */
    for (let i=0;i<22;i++){
      const rx=0.9+rs()*1.4; grainSite(sx,cy,rx,rx*0.6,rs); grainPush(rx,rx*0.6,(rs()*CHIP_SIL)|0);
    }
    grainGrit(ctx,T[0],0,0,1,0,2);
    grainGrit(ctx,T[1],0,0,1,1,2);
    grainReset();
    for (let i=0;i<7;i++){
      const rx=1.8+rs()*2.4; grainSite(sx,cy,rx,rx*0.55,rs); grainPush(rx,rx*0.55,(rs()*CHIP_SIL)|0);
    }
    grainPebble(ctx,T[2],0,0,1,0,2);
    grainPebble(ctx,T[3],LIT.x*0.4,LIT.y*0.4,0.7,1,2);
    if (rs()<0.6){
      grainReset();
      const rx=2.6+rs()*2.6; grainSite(sx,cy,rx,rx*0.5,rs); grainPush(rx,rx*0.5,(rs()*CHIP_SIL)|0);
      const px=_gpx, py=_gpy;
      grainPebble(ctx,'#4f666b',0,0,1);
      ctx.strokeStyle='rgba(214,232,236,0.42)'; ctx.lineWidth=0.7; ctx.beginPath();
      ctx.moveTo(px-rx*0.5,py-rx*0.08); ctx.lineTo(px+rx*0.35,py-rx*0.2); ctx.stroke();
    }
  } else if (tex==='stepstone'){
    /* ONE slab per tile, because a tile is 18 inches and that IS about the
       spacing a stepping stone is set at -- so painting a line of tiles lays a
       line of stones. The turf between them is the lawn base, drawn already.
       grainSite insets a grain by the radius it is HANDED, so handing it a
       bigger stone than we draw is the lever that keeps the slab near the
       walking line instead of wandering into the corner of its own tile. */
    const rx=TILE_W*0.29, ry=TILE_H*0.29;
    grainSite(sx,cy,rx*1.9,ry*1.9,rs); grainPush(rx,ry,(rs()*CHIP_SIL)|0);
    grainPebble(ctx,T[0],0,1.6,1);                 // the shadow it sits in
    grainPebble(ctx,T[2],0,0,1);
    grainReset();
    grainSite(sx,cy,rx*1.9,ry*1.9,rs); grainPush(rx*0.82,ry*0.82,(rs()*CHIP_SIL)|0);
    grainPebble(ctx,T[1],0,0,1);                   // a weathered face on the slab
    // a smaller stone on some tiles, so a run does not read as a stencil
    if (rs()<0.32){
      grainReset();
      const r2=TILE_W*0.13;
      grainSite(sx,cy,r2*4,ry*1.6,rs); grainPush(r2,r2*0.56,(rs()*CHIP_SIL)|0);
      grainPebble(ctx,T[3],0,0,1);
    }
  } else if (tex==='synthetic'){
    /* Artificial turf: the same blade, the same length, the same lean, over
       and over. The tell is not the colour — a good one is a convincing green
       — it is that NOTHING VARIES, so this is the one recipe in the file that
       deliberately spends none of its rng on variety. Only the placement is
       random, and only because a visible lattice would read as a texture bug
       rather than as a manufactured surface.  (~20us) */
    for (let i=0;i<30;i++){
      grainSite(sx,cy,1.4,1.4,rs);
      grainPush(2.05, 0.40, 0, -1);
    }
    grainShreds(ctx,T[0],0,0,1,0,4);
    grainShreds(ctx,T[1],0,0,1,1,4);
    grainShreds(ctx,T[2],0,0,1,2,4);
    grainShreds(ctx,T[3],0,0,1,3,4);
  }
}
const BLADE_INKS=['rgba(38,63,38,0.1325)','rgba(38,63,38,0.1575)','rgba(38,63,38,0.1825)','rgba(38,63,38,0.2075)'];
/* `skipBase` is set by the organic path, where paintTerrainBlobs has already
   filled the whole region in one go: repainting the base per tile inside it
   only re-covers ground that is already covered, and it is a full-tile fill —
   the most expensive kind — on every tile of every bed. */
function drawGroundTexture(ctx,sx,sy,x,y,terr,path,amb,base,rs,terrObj,skipBase){
  // The material's grain recipe and palette both come from its data entry, so a
  // "Bark mulch" path and a bark-mulch bed are the same material rather than two
  // tints of one generic speckle.
  /* A lawn resolves a material like anything else, and the 'mown' row does
     not reach here: painting it removes the record, so the tile is bare ground
     again and takes the grass branch below. That is what keeps mown lawn
     byte-identical to the lawn this app has always drawn. */
  const mat = terr==='bed' ? bedStyle(terrObj&&terrObj.c)
            : terr==='lawn' ? lawnMaterial(terrObj&&terrObj.c)
            : path ? pathColor(terrObj&&terrObj.c) : null;
  // A material's base is bled half a pixel past the tile so neighbouring
  // diamonds overlap. Two antialiased fills that merely ABUT leave a hairline
  // of whatever is underneath along every shared edge — invisible while the
  // bevel stroke below covered it, and a full tile grid the moment a material
  // stopped drawing that stroke.
  if (!skipBase){ isoDiamondPath(ctx,sx,sy,mat?-0.6:0); ctx.fillStyle=base; ctx.fill(); }
  // Grass (and the flagstone doorstep) keep the bevelled tile: the lit facet,
  // the shaded skirt and the seam are what give a lawn its isometric relief.
  // A MATERIAL gets a flat base instead, because that bevel and seam are drawn
  // per tile and a continuous gravel bed with a grid stamped across it does not
  // read as gravel — it reads as a tilemap. Its relief comes from the grain,
  // which does not know where the tile edges are. Under snow nothing else is
  // visible, so the bevel is all the relief there is and every tile keeps it.
  if ((!mat || amb.snow) && skipBase!=='marks'){
    const top=toneColor(base,amb.snow?12:9), bottom=toneColor(base,-9);
    fillDiamondFace(ctx,sx,sy,[[sx,sy],[sx+TILE_W/2,sy+TILE_H/2],[sx,sy+TILE_H/2]],top);
    fillDiamondFace(ctx,sx,sy,[[sx,sy+TILE_H/2],[sx+TILE_W/2,sy+TILE_H/2],[sx,sy+TILE_H],[sx-TILE_W/2,sy+TILE_H/2]],bottom);
    ctx.strokeStyle='rgba(0,0,0,0.08)'; ctx.lineWidth=1;
    isoDiamondPath(ctx,sx,sy,0); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.moveTo(sx,sy+1); ctx.lineTo(sx+TILE_W/2-1,sy+TILE_H/2); ctx.stroke();
  }
  if (amb.snow) return;
  ctx.save();
  if (mat){
    drawMaterialGrain(ctx,sx,sy+TILE_H/2,mat,base,rs,x,y,amb);
  } else {
    /* One stroke a tile. A stroke's cost is mostly per call, and this was two or
       three of them on every lawn tile, each with its own freshly built colour
       string: taking the blades out of a full bake is 137 -> 97ms in Firefox and
       104 -> 91ms in Chrome. The blades share the first one's ink, read from the
       same point in the seeded stream, so nothing later in the tile moves; four
       inks at the old range's bin centres keep its mean. Measured on a software
       canvas in Spring, Summer and Fall, about 0.1% of the bake's pixels changed,
       by at most 5/255. */
    const blades=2+((x*17+y*11)&1);
    let ink=0;
    ctx.beginPath();
    for (let i=0;i<blades;i++){
      const ox=sx+(rs()-0.5)*30, oy=sy+TILE_H/2+(rs()-0.5)*12, len=3+rs()*4;
      const tone=rs(); if (!i) ink=(tone*BLADE_INKS.length)|0;
      const bend=(rs()-0.5)*3, tip=(rs()-0.5)*5;
      ctx.moveTo(ox,oy);
      ctx.quadraticCurveTo(ox+bend,oy-len*0.7,ox+tip,oy-len);
    }
    ctx.strokeStyle=BLADE_INKS[ink]; ctx.lineWidth=0.8; ctx.stroke();
  }
  ctx.restore();
}
/* ---------- water ----------
   Pond, river and lake used to be three tints of one thing: the same bevelled
   tile, the same two ripple ellipses, and a `t` term that read as an animation
   but could not be one — the ground is BAKED, so all it did was make each
   rebake differ slightly from the last. It is gone.

   What actually separates them is not colour, it is DEPTH and FLOW, and neither
   is a property of a tile: depth is how far the tile is from the bank, and a
   river's flow runs along its channel. So both are derived once per terrain
   edit into a field cached on `terrainRev` — the same budget as the region
   traces, never per frame — and the recipes read it.

   Depth is a distance transform seeded from every water tile that touches a
   bank. Flow is the axis along which water runs FURTHEST, probed a few tiles
   each way: on a channel that is the channel, and on open water no axis wins,
   which is the correct answer for a pond. Deriving flow from the gradient of
   the depth field is tempting and wrong — the gradient vanishes along the
   centreline, exactly where the flow matters most. */
const WATER_PROBE = 7;                 // how far to look for the long axis, tiles
const WATER_AXES = [[1,0],[1,1],[0,1],[1,-1]];
let _waterField = {key:'', ref:null, depth:null, ax:null, max:0, any:false};
function waterField(){
  const key = game.terrainRev+'|'+GW+'x'+GH;
  if (_waterField.key===key && _waterField.ref===game.terrain) return _waterField;
  const n=GW*GH, raw=new Float32Array(n), depth=new Float32Array(n), ax=new Int8Array(n);
  let any=false, max=0;
  const isW=(x,y)=> x>=0&&y>=0&&x<GW&&y<GH && tileTerrain(x,y)==='water';
  /* Two-pass chamfer, not a 4-connected flood. A flood measures MANHATTAN
     distance, whose contours are diamonds, and once those are quantised into
     colour bands a pond renders as a stepped pyramid with the tile grid running
     through it. The (1, sqrt2) chamfer is near-Euclidean, so its contours
     follow the bank. Out of bounds counts as bank. */
  const D=1e9, SQ=1.41421356;
  for (let i=0;i<n;i++) raw[i]=D;
  for (let y=0;y<GH;y++) for (let x=0;x<GW;x++){
    if (isW(x,y)) any=true; else raw[y*GW+x]=0;
  }
  if (!any){ _waterField={key,ref:game.terrain,depth,ax,max:0,any:false}; return _waterField; }
  const at=(x,y)=> (x<0||y<0||x>=GW||y>=GH) ? 0 : raw[y*GW+x];
  for (let y=0;y<GH;y++) for (let x=0;x<GW;x++){
    const i=y*GW+x; if (raw[i]===0) continue;
    let v=raw[i];
    v=Math.min(v, at(x-1,y)+1, at(x,y-1)+1, at(x-1,y-1)+SQ, at(x+1,y-1)+SQ);
    raw[i]=v;
  }
  for (let y=GH-1;y>=0;y--) for (let x=GW-1;x>=0;x--){
    const i=y*GW+x; if (raw[i]===0) continue;
    let v=raw[i];
    v=Math.min(v, at(x+1,y)+1, at(x,y+1)+1, at(x+1,y+1)+SQ, at(x-1,y+1)+SQ);
    raw[i]=v;
  }
  // one smoothing pass: rounds the last of the chamfer's corners off, so the
  // band edges wander instead of turning at 45 degrees
  for (let y=0;y<GH;y++) for (let x=0;x<GW;x++){
    const i=y*GW+x;
    if (raw[i]===0){ depth[i]=0; continue; }
    depth[i]=(raw[i]*2 + at(x-1,y)+at(x+1,y)+at(x,y-1)+at(x,y+1))/6;
    if (depth[i]>max) max=depth[i];
  }
  // Only a river has a current, and probing four axes seven tiles each way is
  // most of this function's cost — on a plot of solid water it was ~10ms of the
  // 15 it took to build the whole field. Ponds and lakes skip it.
  if (any) for (let y=0;y<GH;y++) for (let x=0;x<GW;x++){
    const t=terrainAt(x,y);
    if (!t || t.removed || t.k!=='water' || waterStyle(t.c).texture!=='river'){ ax[y*GW+x]=-1; continue; }
    let best=-1, bestRun=0;
    for (let a=0;a<4;a++){
      const dx=WATER_AXES[a][0], dy=WATER_AXES[a][1];
      let run=0;
      for (let s=1;s<=WATER_PROBE;s++){ if (!isW(x+dx*s,y+dy*s)) break; run++; }
      for (let s=1;s<=WATER_PROBE;s++){ if (!isW(x-dx*s,y-dy*s)) break; run++; }
      if (run>bestRun){ bestRun=run; best=a; }
    }
    // a run that is not clearly longer than the others is open water, not a
    // channel: leave it unset so the recipe knows there is no current
    ax[y*GW+x] = bestRun>=4 ? best : -1;
  }
  _waterField={key,ref:game.terrain,depth,ax,max,any};
  return _waterField;
}
function waterDepthAt(x,y){
  const f=waterField();
  if (!f.any||x<0||y<0||x>=GW||y>=GH) return 1;
  return f.depth[y*GW+x]||1;
}
/* The flow axis as a SCREEN direction, through the current rotation, or null on
   open water. Length is normalised in screen space so a streamline drawn along
   it is the same length whichever way the camera is turned. */
const _wFlow=[0,0];
function waterFlowAt(x,y){
  const f=waterField();
  if (!f.any||x<0||y<0||x>=GW||y>=GH) return null;
  const a=f.ax[y*GW+x];
  if (a<0) return null;
  const wd=WATER_AXES[a];
  // world direction -> view (the linear part of worldToView) -> screen
  let vx,vy;
  switch(game.rot){
    case 1:  vx= wd[1]; vy=-wd[0]; break;
    case 2:  vx=-wd[0]; vy=-wd[1]; break;
    case 3:  vx=-wd[1]; vy= wd[0]; break;
    default: vx= wd[0]; vy= wd[1];
  }
  let ex=(vx-vy)*TILE_W*0.5, ey=(vx+vy)*TILE_H*0.5;
  const L=Math.sqrt(ex*ex+ey*ey)||1;
  _wFlow[0]=ex/L; _wFlow[1]=ey/L;
  return _wFlow;
}
/* Depth ramp, resolved once per style+season rather than per tile: mixHex
   builds a string, and a per-tile colour mix on every water tile of a lake is
   exactly the kind of per-tile allocation the grain work went to some trouble
   to remove. `reach` is how many tiles it takes to get from bank to full
   depth — a pond shelves fast, a lake barely shelves at all. */
/* The four diamond edges: view direction the edge faces, then its two endpoints
   as multiples of the tile half-width/half-height from the tile centre. Baked,
   because building it per water tile is an allocation per tile per bake. */
const _WEDGE = new Float64Array([
   0,-1,  0,-1,  1, 0,      // top -> right, faces view -y
   1, 0,  1, 0,  0, 1,      // right -> bottom, faces view +x
   0, 1,  0, 1, -1, 0,      // bottom -> left, faces view +y
  -1, 0, -1, 0,  0,-1,      // left -> top, faces view -x
]);
const WATER_BANDS = 12;
/* mixHex parses HEX only — it does `parseInt(a.slice(1),16)` — so feeding it
   its own `rgb(...)` output silently yields NaN channels, which is how the
   first frozen lake came out solid black. This one goes through colorParts,
   which reads both forms, so ramps can be built from mixed colours. */
function mixCol(a,b,t){
  const p=colorParts(a), q=colorParts(b), u=1-t;
  return `rgb(${Math.round(p[0]*u+q[0]*t)},${Math.round(p[1]*u+q[1]*t)},${Math.round(p[2]*u+q[2]*t)})`;
}
const _wRamp = new Map();
function waterRamp(w,frozen){
  const key=w.id+'|'+(frozen?1:0);
  let cols=_wRamp.get(key);
  if (cols) return cols;
  const shallow = frozen ? mixCol(w.fill,'#e8f0f5',0.62) : w.fill;
  const deep    = frozen ? mixCol(w.deep,'#d7e7f0',0.50) : w.deep;
  cols=new Array(WATER_BANDS);
  for (let i=0;i<WATER_BANDS;i++) cols[i]=mixCol(shallow,deep,i/(WATER_BANDS-1));
  _wRamp.set(key,cols);
  return cols;
}
/* `reach` is deliberately generous — several tiles more than a real bank would
   shelve over. A tile holds one flat colour, so the depth ramp is only ever as
   smooth as the number of TILES it is spread across, and stretching it is what
   keeps the per-tile step under the eye's threshold.

   The obvious alternative was tried and rejected on measurement: rasterise the
   field to one pixel per tile and blit it through the isometric matrix, letting
   the GPU interpolate. It looks marginally better — genuinely no tile anywhere
   — and it cost 74ms a bake for one pond on a 62ft garden, because a drawImage
   that is both SHEARED and upscaled ~76x is a slow path (~17ms on its own,
   worse again inside the region clip) and bounding the source rect to the
   region changed nothing. The per-tile fill costs 0.6ms. Not worth 100x. */
function waterDepthK(w,d){ return Math.max(0, Math.min(1,(d-1)/Math.max(1,w.reach||3))); }
/* `depthHint` is for swatches, which are not part of any body of water and
   would otherwise all draw as the shallowest bank tile — where a pond has no
   lily pads and a lake has no chop, i.e. where the three look alike again. */
function drawWaterTexture(ctx,sx,sy,x,y,tile,amb,inRegion,depthHint){
  const w=waterStyle(tile&&tile.c), frozen=!!amb.snow;
  const cy=sy+TILE_H/2, HX=TILE_W*0.5, HY=TILE_H*0.5;
  const ramp=waterRamp(w,frozen);
  const d=depthHint||waterDepthAt(x,y);
  const rr=mulberry(tileSeed(x,y)^0x517cc1);
  const k=waterDepthK(w,d);
  /* The depth wash is NOT a base fill and is drawn either way — it is the whole
     point of the recipe. Skipping it inside a region, as the ground materials
     skip their base, left every pond the one flat colour the region silhouette
     had already painted. Safe to fill a whole diamond here because
     paintTerrainBlobs has the region clipped, so tile corners cannot square off
     the smoothed shoreline. */
  isoDiamondPath(ctx,sx,sy,-0.6);                         // bled, as the materials are
  ctx.fillStyle=ramp[Math.min(WATER_BANDS-1,Math.round(k*(WATER_BANDS-1)))];
  ctx.fill();
  if (!inRegion){
    /* Shoreline, on the sides that face a bank and only those. The old code
       stroked the whole diamond on every tile, which drew the tile grid across
       the middle of every pond. Inside a region the blob outline already draws
       this, which is what inRegion means here. */
    ctx.strokeStyle=frozen?'rgba(255,255,255,0.5)':w.edge;
    ctx.lineWidth=1.6; ctx.beginPath();
    let anyEdge=false;
    for (let e=0;e<4;e++){                        // unrolled over a scratch table:
      const dvx=_WEDGE[e*6], dvy=_WEDGE[e*6+1];   // a per-tile array literal here is
      const wd=viewDirToWorld(dvx,dvy);           // one allocation per water tile
      if (tileTerrain(x+wd[0],y+wd[1])==='water') continue;
      anyEdge=true;
      ctx.moveTo(sx+_WEDGE[e*6+2]*HX, cy+_WEDGE[e*6+3]*HY);
      ctx.lineTo(sx+_WEDGE[e*6+4]*HX, cy+_WEDGE[e*6+5]*HY);
    }
    if (anyEdge) ctx.stroke();
  }
  ctx.save();
  if (frozen){
    // Ice: sheet cracks, and the thin white rime that forms first at the edge.
    ctx.strokeStyle='rgba(255,255,255,0.34)'; ctx.lineWidth=0.8; ctx.beginPath();
    for (let i=0;i<3;i++){
      const ox=sx+(rr()-0.5)*40, oy=cy+(rr()-0.5)*16, a=rr()*3.14, L=5+rr()*9;
      ctx.moveTo(ox-Math.cos(a)*L,oy-Math.sin(a)*L*0.5);
      ctx.lineTo(ox+Math.cos(a)*L*0.3,oy+Math.sin(a)*L*0.16);
      ctx.lineTo(ox+Math.cos(a)*L,oy+Math.sin(a)*L*0.5);
    }
    ctx.stroke();
    ctx.restore(); return;
  }
  // Surface marks scatter through grainSite, the same allocation-free diamond
  // sampler the ground materials use — a local closure here would be one
  // allocation per water tile per bake.
  const tex=w.texture, flow=waterFlowAt(x,y);
  if (tex==='river'){
    // Moving water: streamlines along the channel, and a broken riffle where it
    // runs shallow over the bed. The flow axis comes from the cached field, so
    // the lines follow the channel round its bends instead of pointing one way.
    const fx=flow?flow[0]:0.89, fy=flow?flow[1]:0.45;
    // Few, long and faint. The first cut drew seven bright lines a tile and the
    // channel came out hatched like a pencil sketch; the depth blit underneath
    // is carrying the read, and these only have to say which way it is going.
    ctx.strokeStyle=`rgba(232,248,250,${0.10+0.10*(1-k)})`;
    ctx.lineWidth=0.8; ctx.beginPath();
    for (let i=0;i<3;i++){
      const L=9+rr()*13; grainSite(sx,cy,L*0.5,3,rr);
      ctx.moveTo(_gpx-fx*L,_gpy-fy*L); ctx.lineTo(_gpx+fx*L,_gpy+fy*L);
    }
    ctx.stroke();
    if (d<=1.6){                                // riffle, at the true margin only
      ctx.strokeStyle='rgba(255,255,255,0.26)'; ctx.lineWidth=1; ctx.beginPath();
      for (let i=0;i<3;i++){ const L=2+rr()*2.5; grainSite(sx,cy,4,3,rr);
        ctx.moveTo(_gpx-fy*L,_gpy+fx*L); ctx.lineTo(_gpx+fy*L,_gpy-fx*L); }
      ctx.stroke();
    }
  } else if (tex==='formal'){
    /* A formal pool: built sides and no shallows, so nothing grows at its
       margin and the surface is a dark mirror. All it shows is the sky in it, a
       faint light band now and then, running the same way across the pool so
       the tiles read as one sheet of water. */
    if (rr()<0.34){
      ctx.strokeStyle='rgba(214,232,238,0.10)'; ctx.lineWidth=1.6; ctx.beginPath();
      const L=10+rr()*12; grainSite(sx,cy,L*0.5,3,rr);
      ctx.moveTo(_gpx-L,_gpy+L*0.22); ctx.lineTo(_gpx+L,_gpy-L*0.22);
      ctx.stroke();
    }
  } else if (tex==='lake'){
    // Open water: wind chop, all of it running the same way, thickening as the
    // fetch grows so the middle is busier than the shore. The count carries a
    // random term as well as the depth one — stepping it purely by depth drew
    // the chop in concentric rings, because every tile at a depth got the same
    // number of marks.
    const n=1+((rr()*3 + k*4)|0);
    ctx.strokeStyle=`rgba(236,248,252,${0.10+0.13*k})`;
    ctx.lineWidth=0.75; ctx.beginPath();
    for (let i=0;i<n;i++){
      const L=3+rr()*4; grainSite(sx,cy,L,2.5,rr);
      ctx.moveTo(_gpx-L,_gpy+L*0.16);
      ctx.lineTo(_gpx+L,_gpy-L*0.16);
    }
    ctx.stroke();
  } else {
    /* Still water: the surface is very nearly EMPTY, which is the point — what
       makes a pond read as a pond is that it is a mirror, and the depth blit
       already gives it that. Everything here lives at the MARGIN: reeds in the
       first tile off the bank, lily pads floating just beyond them. Ripples
       across the middle were tried and read as white wire scribbled over the
       water; the only ones left are a couple of very faint ones near the edge. */
    if (d<=1.7){
      ctx.strokeStyle='rgba(88,124,78,0.60)'; ctx.lineWidth=1.1; ctx.beginPath();
      for (let i=0;i<5;i++){ const h=5+rr()*7; grainSite(sx,cy,2,2,rr);
        ctx.moveTo(_gpx,_gpy); ctx.lineTo(_gpx+(rr()-0.5)*4,_gpy-h); }
      ctx.stroke();
    }
    if (d>1.4 && d<3.2){
      const pads=1+((rr()*2.2)|0);
      for (let i=0;i<pads;i++){
        const r=4.6+rr()*3.2; grainSite(sx,cy,r,r*0.5,rr);
        const px=_gpx, py=_gpy, a=rr()*6.283;
        ctx.fillStyle=i&1?'#4a7546':'#59864f';
        // the notch is what makes a disc read as a lily pad rather than a coin
        ctx.beginPath(); ctx.ellipse(px,py,r,r*0.5,0,a+0.45,a+6.283-0.45);
        ctx.lineTo(px,py); ctx.closePath(); ctx.fill();
        ctx.fillStyle='rgba(255,255,255,0.10)';
        ctx.beginPath(); ctx.ellipse(px+LIT.x*r*0.3,py+LIT.y*r*0.2,r*0.42,r*0.20,0,0,7); ctx.fill();
      }
    }
    if (d<=2.6){
      ctx.strokeStyle='rgba(236,250,250,0.13)';
      ctx.lineWidth=0.7; ctx.beginPath();
      const r=6+rr()*5; grainSite(sx,cy,r,2.5,rr);
      ctx.ellipse(_gpx,_gpy,r,r*0.30,0,0,7);
      ctx.stroke();
    }
  }
  ctx.restore();
}
/* ---------- the season wash ----------
   Sky ramp + sun + haze before the frame, tint + beam + vignette after: six
   full-screen gradient fills every frame. Measured on a 117-plant garden at
   1490x863 they were ~11ms of a 15.5ms frame (65-71%), FLAT across all four
   seasons and independent of plant count — per-pixel work that does not know
   what it is washing. Drawing the garden itself was a fifth of the frame.

   All six are a pure function of (season, canvas size), so they need not be
   rebuilt per frame. Three ways to exploit that, all pixel-identical:

     'live'   — build the gradients every frame in DRAW units (the original).
     'cached' — build them ONCE in DEVICE pixels, still painted with fillRect.
     'baked'  — pre-render each to a canvas-sized bitmap and blit.

   MEASURED, same garden (145 plants, 1490x863), switching mid-session:

                       light        sky       frame
       'live'          5.5ms      5.4ms    17.6-18.6ms
       'cached'        0.00ms     0.02ms    1.7-5.1ms
       'baked'         9.0ms      4.1ms     22.5-24.4ms

   ~11ms to ~0.1ms. THE COST WAS NEVER THE PIXELS. 'cached' changes exactly one
   thing against 'live' — it reuses the gradient objects — and paints the same
   three fillRects, so the whole 11ms was createLinearGradient/
   createRadialGradient + addColorStop: five shader/LUT constructions a frame,
   300 a second. The fills are nearly free once the shader exists.

   That is why 'baked' read the way it did: it removed the construction (which
   is why it visibly killed the pan/zoom stutter) but paid ~4ms of full-canvas
   drawImage to do it, so the static means got worse while the feel got better.
   Two true measurements pointing opposite ways, because they were measuring
   different things and NEITHER of them was measuring the actual cost.

   The inference that produced both wrong fixes: the wash scaled linearly with
   canvas area, which was read as "per-pixel evaluation dominates". Gradient
   LUT setup also scales with the gradient's extent, so linear-in-area never
   distinguished construction from fill. Do not trust a scaling law to identify
   a mechanism.

   Keyed on DEVICE pixels — every stop is a fraction of W/H and
   W*DPR*ZOOM === canvas.width, so ZOOM cancels and a gesture cannot invalidate
   it. Building in DRAW units and painting at another zoom would NOT cancel:
   canvas gradient coordinates resolve in user space at PAINT time, so that
   variant is a rendering bug wearing an optimisation's clothes.

   'live' stays as a one-word A/B reference (SEASON_WASH.mode='live') and as a
   fallback if a browser ever regresses gradient reuse — it is ~25 lines and
   buys a free comparison in a system that has now mismeasured itself twice.
   'baked' is GONE: a measured loser on both counts, and it carried three
   canvas-sized RGBA bitmaps (~5MB each) to be slower than the two-line fix.
   Its numbers are kept in the table above so nobody rebuilds it. */
const SEASON_WASH={mode:'surface'};
let washGrad={key:''};
// gradients built ONCE in device pixels; same geometry as the bakes, no bitmap
function seasonWashGradients(ctx,cw,ch,season,amb){
  const key=season+'|'+cw+'x'+ch;
  if (washGrad.key===key) return washGrad;
  const L=SEASON_LIGHT[season]||SEASON_LIGHT.Summer;
  const sky=ctx.createLinearGradient(0,0,0,ch);
  sky.addColorStop(0,amb.sky[0]); sky.addColorStop(1,amb.sky[1]);
  const sun=ctx.createRadialGradient(cw*0.72,ch*0.14,0,cw*0.72,ch*0.14,ch*0.9);
  sun.addColorStop(0,L.sun); sun.addColorStop(0.5,'rgba(255,255,255,0)'); sun.addColorStop(1,'rgba(255,255,255,0)');
  const haze=ctx.createLinearGradient(0,ch*0.18,0,ch*0.62);
  haze.addColorStop(0,'rgba(255,255,255,0)'); haze.addColorStop(1,L.haze);
  const beam=ctx.createLinearGradient(cw*0.18,0,cw*0.92,ch*0.92);
  beam.addColorStop(0,L.beam);
  beam.addColorStop(0.45,'rgba(255,255,255,0.02)');
  beam.addColorStop(1,'rgba(255,255,255,0)');
  const vg=ctx.createRadialGradient(cw*0.50,ch*0.44,Math.min(cw,ch)*0.20,cw*0.50,ch*0.44,Math.max(cw,ch)*0.74);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,L.vignette);
  washGrad={key,sky,sun,haze,beam,vg};
  return washGrad;
}
/* ---- 'surface' mode: the two RADIAL washes pre-rendered to bitmaps ----
   Measured in Firefox 155 on a 2130x973 canvas, min of 7 rounds: one
   full-screen radial gradient fill is 12ms, against 2ms for a linear one, 2ms
   for a flat fill and 2ms for THREE HUNDRED AND THIRTY sprite blits. Firefox's
   accelerated canvas (DrawTargetWebgl) has no radial path, so the fill falls
   back to Skia's software raster pipeline; a profile of a real session put
   57.6% of the content process's CPU in that pipeline, 46% of it under
   drawSeasonSky and applySeasonLighting — which between them fill exactly two
   radials a frame, the sun and the vignette. That is the whole of this app's
   `sky 9.18ms / light 9.18ms` on that machine, identical to two decimals
   because each pass contains precisely one of them.

   Only the RADIALS are baked. The linear gradients measured the same as a
   flat fill, so baking those would trade a cheap fill for a blit and buy
   nothing. This is deliberately NOT the `baked` mode that was built, measured
   and deleted earlier: that one baked all six washes at full canvas size and
   lost on Chrome, where a full-canvas drawImage is dearer than the gradient
   it replaced.

   The bake is EXACT — full canvas size, no resampling. A downscaled bake was
   built and measured alongside it (the washes are smooth, so half- and
   quarter-size upscale nearly invisibly) and is not shipped: it bought
   1.42ms -> 1.33ms a frame on Firefox for a real 2/255 error over 2.5% of the
   picture, which is the wrong side of that trade and exactly the kind of
   untested tuning constant this file keeps out.

   Verified by dev/wash-verify.cjs, three runs, both engines, against a control
   of the same mode photographed twice:
     Firefox 155  control 0% differing;  surface 0% — literally byte-identical
                  frame 8.08ms -> 1.42ms   (5.7x)
     Chrome 152   control 18.1% at max 3/255 (GPU rasteriser noise);
                  surface 14.0% at max 1/255 — QUIETER than the control
                  frame 4.23ms -> 3.76ms   (no regression)
   So it is faster on both and changes nothing anyone can see. Read the frame
   column, not the per-pass one: flushing between fills is free on a software
   canvas and stalls the pipeline on a GPU one, which is what made the earlier
   `baked` attempt look like a Chrome regression. */
let washSurf={key:''};
/* `reuse` is the canvas this wash was last painted into. A new season used to
   make two new whole-screen canvases and drop the old pair for the collector,
   every eight seconds of a held fast-forward; in WebKit a dropped canvas keeps
   its pixels until a collection its memory does not hurry (12MB each on a large
   tablet). Painted over in place, a season turn allocates nothing.
   Null when the browser will not give a context (it is out of canvas memory):
   the callers then fill the gradient straight onto the frame, as 'cached' does. */
function radialSurface(cw,ch,build,reuse){
  const w=Math.max(1,Math.round(cw)), h=Math.max(1,Math.round(ch));
  const c=reuse||document.createElement('canvas');
  if (c.width!==w || c.height!==h){ c.width=w; c.height=h; }
  const k=c.getContext('2d');
  if (!k){ c.width=0; c.height=0; return null; }
  k.clearRect(0,0,w,h);
  k.fillStyle=build(k,w,h);
  k.fillRect(0,0,w,h);
  return c;
}
// leaving the garden: the whole-screen washes go back (releaseGardenSurfaces)
function releaseWashSurfaces(){
  for (const c of [washSurf.sun,washSurf.vg,duskSurf.moon,duskSurf.vg]) if (c){ c.width=0; c.height=0; }
  washSurf={key:''}; duskSurf={key:''};
}
function seasonWashSurfaces(cw,ch,season){
  const key=season+'|'+cw+'x'+ch;
  if (washSurf.key===key) return washSurf;
  const L=SEASON_LIGHT[season]||SEASON_LIGHT.Summer;
  const sun=radialSurface(cw,ch,(k,w,h)=>{
    const g=k.createRadialGradient(w*0.72,h*0.14,0,w*0.72,h*0.14,h*0.9);
    g.addColorStop(0,L.sun); g.addColorStop(0.5,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(255,255,255,0)');
    return g;
  },washSurf.sun);
  const vg=radialSurface(cw,ch,(k,w,h)=>{
    const g=k.createRadialGradient(w*0.50,h*0.44,Math.min(w,h)*0.20,w*0.50,h*0.44,Math.max(w,h)*0.74);
    g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,L.vignette);
    return g;
  },washSurf.vg);
  washSurf={key,sun,vg};
  return washSurf;
}
/* The whole sky pass — three fills, rebuilt per frame or built once.
   `direct` takes the 'live' branch whatever the mode: gradients built on THIS
   context and painted here, no shared cache, no baked bitmap. It is for the
   garden portrait (renderGardenPortrait), which draws on a software canvas so
   that its pixels repeat; the surfaces are accelerated canvases, and compositing
   one would bring back the GPU rasterisation that canvas exists to avoid. */
function drawSeasonSky(ctx,W,H,season,amb,direct){
  amb=amb||AMBIENCE[season]||AMBIENCE.Summer;
  if (direct || SEASON_WASH.mode==='live'){       // original: rebuilt every frame, in draw units
    const L=SEASON_LIGHT[season]||SEASON_LIGHT.Summer;
    let g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,amb.sky[0]); g.addColorStop(1,amb.sky[1]);
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    g=ctx.createRadialGradient(W*0.72,H*0.14,0,W*0.72,H*0.14,H*0.9);
    g.addColorStop(0,L.sun); g.addColorStop(0.5,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    g=ctx.createLinearGradient(0,H*0.18,0,H*0.62);
    g.addColorStop(0,'rgba(255,255,255,0)');
    g.addColorStop(1,L.haze);
    ctx.fillStyle=g; ctx.fillRect(0,H*0.18,W,H*0.46);
    return;
  }
  const cw=ctx.canvas.width, ch=ctx.canvas.height;
  const g=seasonWashGradients(ctx,cw,ch,season,amb);
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle=g.sky;  ctx.fillRect(0,0,cw,ch);
  const sunSurf=SEASON_WASH.mode==='surface' ? seasonWashSurfaces(cw,ch,season).sun : null;
  if (sunSurf) ctx.drawImage(sunSurf,0,0,cw,ch);
  else { ctx.fillStyle=g.sun;  ctx.fillRect(0,0,cw,ch); }
  ctx.fillStyle=g.haze; ctx.fillRect(0,ch*0.18,cw,ch*0.46);
  ctx.restore();
}
/* tint (source-over) -> beam ('screen') -> vignette (source-over). The blend in
   the middle is against the LIVE scene, so the three cannot be folded into one
   layer. The flat tint needs no cached gradient — it is a solid colour.
   `direct` as drawSeasonSky's: the portrait's path, no cache and no bitmap. */
function applySeasonLighting(ctx,W,H,amb,season,direct){
  if (direct || SEASON_WASH.mode==='live'){
    const L=SEASON_LIGHT[season]||SEASON_LIGHT.Summer;
    ctx.fillStyle=amb.tint; ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    const beam=ctx.createLinearGradient(W*0.18,0,W*0.92,H*0.92);
    beam.addColorStop(0,L.beam);
    beam.addColorStop(0.45,'rgba(255,255,255,0.02)');
    beam.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=beam; ctx.fillRect(0,0,W,H);
    ctx.restore();
    const vg=ctx.createRadialGradient(W*0.50,H*0.44,Math.min(W,H)*0.20,W*0.50,H*0.44,Math.max(W,H)*0.74);
    vg.addColorStop(0,'rgba(0,0,0,0)');
    vg.addColorStop(1,L.vignette);
    ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
    return;
  }
  const cw=ctx.canvas.width, ch=ctx.canvas.height;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  const g=seasonWashGradients(ctx,cw,ch,season,amb);
  ctx.fillStyle=amb.tint; ctx.fillRect(0,0,cw,ch);
  ctx.globalCompositeOperation='screen';
  ctx.fillStyle=g.beam; ctx.fillRect(0,0,cw,ch);
  ctx.globalCompositeOperation='source-over';
  const vgSurf=SEASON_WASH.mode==='surface' ? seasonWashSurfaces(cw,ch,season).vg : null;
  if (vgSurf) ctx.drawImage(vgSurf,0,0,cw,ch);
  else { ctx.fillStyle=g.vg;   ctx.fillRect(0,0,cw,ch); }
  ctx.restore();
}
/* The same three-gradients-a-frame pattern as the day wash, on the night path.
   It only runs under layerVis.night, which is why it survived the day fix — but
   at night it runs IN ADDITION to applySeasonLighting, so the gardener paying
   for it is paying twice. Cached identically: keyed on device pixels, painted
   with the transform reset. See the season-wash note above for why the key is
   correctness and not just speed. */
let duskGrad={key:''};
function duskMoonGradient(ctx,cw,ch,winter){
  const g=ctx.createRadialGradient(cw*0.74,ch*0.16,0,cw*0.74,ch*0.16,ch*0.86);
  g.addColorStop(0,winter?'rgba(178,202,232,0.18)':'rgba(156,178,220,0.14)');
  g.addColorStop(0.38,'rgba(92,118,176,0.07)');
  g.addColorStop(1,'rgba(255,255,255,0)');
  return g;
}
function duskVignetteGradient(ctx,cw,ch){
  const g=ctx.createRadialGradient(cw*0.48,ch*0.46,Math.min(cw,ch)*0.22,cw*0.48,ch*0.46,Math.max(cw,ch)*0.78);
  g.addColorStop(0,'rgba(0,0,0,0)');
  g.addColorStop(1,'rgba(5,10,20,0.26)');
  return g;
}
function duskGradients(ctx,cw,ch,winter){
  const key=(winter?'w':'s')+'|'+cw+'x'+ch;
  if (duskGrad.key===key) return duskGrad;
  const moon=duskMoonGradient(ctx,cw,ch,winter);
  const warm=ctx.createLinearGradient(0,ch*0.52,0,ch);
  warm.addColorStop(0,'rgba(255,255,255,0)');
  warm.addColorStop(1,'rgba(186,116,72,0.08)');
  const vg=duskVignetteGradient(ctx,cw,ch);
  duskGrad={key,moon,warm,vg};
  return duskGrad;
}
/* 'surface' mode for the night: the moon and the vignette are RADIALS, which
   Firefox's accelerated canvas cannot fill (the day wash's note above), so each
   night frame drew both through a software layer. Measured in Firefox 157 at
   2130x1259 on a 261-plant garden: night panning ran 48fps and ~160fps with
   this pass removed, while removing every light and fire-pit glow instead
   left it at ~50 — so these two fills were the whole cost of night. Baked
   exactly as the day's are: full canvas size, no resampling, keyed on device
   pixels, the moon still composited with 'screen'. */
let duskSurf={key:''};
function duskWashSurfaces(cw,ch,winter){
  const key=(winter?'w':'s')+'|'+cw+'x'+ch;
  if (duskSurf.key===key) return duskSurf;
  duskSurf={key,
    moon:radialSurface(cw,ch,(k,w,h)=>duskMoonGradient(k,w,h,winter),duskSurf.moon),
    vg:radialSurface(cw,ch,(k,w,h)=>duskVignetteGradient(k,w,h),duskSurf.vg)};
  return duskSurf;
}
/* How dark night is, where no light reaches. It was a 26% blue tint, which
   read as an overcast afternoon: a lamp's pool barely showed, so lighting a
   garden had nothing to light. This is the colour the night light map is filled
   with (renderer.js nightLightMap) before each fixture erases its pool from it,
   so it is the darkness the lights are seen against. Winter is a shade lighter
   and bluer for moonlit snow. The flat tint is still what is laid when there is
   no map to lay (the guidebook's stage). */
const NIGHT_DARK={Spring:'rgba(8,13,32,0.62)', Summer:'rgba(7,12,30,0.64)',
  Fall:'rgba(9,12,28,0.64)', Winter:'rgba(14,22,44,0.56)'};
function nightDark(season){ return NIGHT_DARK[season]||NIGHT_DARK.Summer; }
function applyDuskLighting(ctx,W,H,season,lightMap){
  const winter=season==='Winter';
  if (SEASON_WASH.mode==='live'){
    ctx.save();
    if (lightMap) ctx.drawImage(lightMap,0,0,W,H);
    else { ctx.fillStyle=winter?'rgba(20,28,46,0.30)':'rgba(18,25,42,0.26)';
      ctx.fillRect(0,0,W,H); }
    ctx.globalCompositeOperation='screen';
    let g=ctx.createRadialGradient(W*0.74,H*0.16,0,W*0.74,H*0.16,H*0.86);
    g.addColorStop(0,winter?'rgba(178,202,232,0.18)':'rgba(156,178,220,0.14)');
    g.addColorStop(0.38,'rgba(92,118,176,0.07)');
    g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    g=ctx.createLinearGradient(0,H*0.52,0,H);
    g.addColorStop(0,'rgba(255,255,255,0)');
    g.addColorStop(1,'rgba(186,116,72,0.08)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.restore();
    const vg=ctx.createRadialGradient(W*0.48,H*0.46,Math.min(W,H)*0.22,W*0.48,H*0.46,Math.max(W,H)*0.78);
    vg.addColorStop(0,'rgba(0,0,0,0)');
    vg.addColorStop(1,'rgba(5,10,20,0.26)');
    ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
    return;
  }
  const cw=ctx.canvas.width, ch=ctx.canvas.height, g=duskGradients(ctx,cw,ch,winter);
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  if (lightMap) ctx.drawImage(lightMap,0,0,cw,ch);
  else { ctx.fillStyle=winter?'rgba(20,28,46,0.30)':'rgba(18,25,42,0.26)';
    ctx.fillRect(0,0,cw,ch); }
  const surf=SEASON_WASH.mode==='surface' ? duskWashSurfaces(cw,ch,winter) : null;
  ctx.globalCompositeOperation='screen';
  if (surf && surf.moon) ctx.drawImage(surf.moon,0,0,cw,ch);
  else { ctx.fillStyle=g.moon; ctx.fillRect(0,0,cw,ch); }
  ctx.fillStyle=g.warm; ctx.fillRect(0,0,cw,ch);
  ctx.globalCompositeOperation='source-over';
  if (surf && surf.vg) ctx.drawImage(surf.vg,0,0,cw,ch);
  else { ctx.fillStyle=g.vg; ctx.fillRect(0,0,cw,ch); }
  ctx.restore();
}
/* centre the camera on the plot. Design keeps a free camera afterwards, so this
   only runs when the view has no continuity to preserve: entering a garden and
   rotating it. */
function snapCam(){ const c=snapCamFor(game.rot); cam.x=c[0]; cam.y=c[1]; }
/* Where snapCam puts the camera at a given rotation. One definition, because
   the ground pre-bakes the NEXT rotation at exactly this camera: the two have
   to agree to the bit for the finished picture to be swapped in on rotate. */
function snapCamFor(rot){
  const r0=game.rot; game.rot=rot;
  try{ const [vx,vy]=worldToView(SPAWNX,SPAWNY); return [isoX(vx,vy), isoY(vx,vy)-(VH/ZOOM)*0.21]; }
  finally{ game.rot=r0; }
}
/* A turn of the view used to be a cut: the plot jumped a quarter turn, the
   camera snapped to its centre and a toast said how far. Now the last frame
   dissolves over the new view (requestViewFade, renderer.js) while the compass
   marks orbit round to their new edges (beginCompassTurn), and the toast is
   left for reduced motion, where the cut is still the whole of it. The camera
   still SNAPS, on this call: the ground pre-bakes the next rotation at
   snapCamFor's camera, and an eased Fit still under way must not carry it off
   that point afterwards (cancelViewTween). */
function rotateView(dir){
  cancelViewTween();
  const eased=requestViewFade('rot');
  if (eased) beginCompassTurn(VIEW_FADE_MS.rot);
  game.rot=(game.rot+(dir||1)+4)%4; snapCam(); game.dirty=true;
  updateCompass();
  if (!eased) toast(`View rotated — ${game.rot*90}°.`);
}
/* The golden-hour photo (takePhoto) was a row of the garden menu until 0.9.114
   and went with the menu's regrouping. `game.photo` outlives it as the
   renderer's "this frame is kept, bake everything exactly" flag: nothing in
   the app sets it now, and the sprite and ground tests still do. */
