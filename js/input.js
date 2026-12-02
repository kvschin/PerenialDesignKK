'use strict';

/* keyboard */
addEventListener('keydown',e=>{
  if (gardenOpening) return; // the view and clock are being prepared, like the inert HUD
  const northScreen=document.getElementById('siteNorthScreen');
  if (northScreen&&!northScreen.classList.contains('hidden')){
    if (e.key==='Escape'){ e.preventDefault(); cancelSiteNorthEditor(); }
    else trapOverlayFocus(northScreen,e);
    return;
  }
  /* The library opens from the MENU, where the HUD is hidden — so the guard
     on the next line returned before any Escape branch could run, and Escape
     did nothing at all on this screen. It has to be handled ABOVE that line. */
  const guidanceScreen=document.getElementById('plantGuidanceScreen');
  if (guidanceScreen&&!guidanceScreen.classList.contains('hidden')){
    if (e.key==='Escape'){ e.preventDefault(); closeOverlay('plantGuidanceScreen'); }
    else trapOverlayFocus(guidanceScreen,e);
    return;
  }
  const libraryScreen=document.getElementById('libraryScreen');
  if (libraryScreen&&!libraryScreen.classList.contains('hidden')){
    if (e.key==='Escape'){
      e.preventDefault();
      const search=document.getElementById('librarySearch');
      if (e.target===search && search.value){ search.value=''; applyLibrarySearch(); }
      else libraryBack();
    }
    return;
  }
  /* Above the hidden-HUD guard for the library's reason: the guidebook opens
     from the MAIN MENU, where the HUD is hidden, so an Escape branch below
     that line would never run here. Escape walks the views back the way the
     on-screen Back does rather than closing outright, so a phone reader is not
     thrown to the title screen from the middle of a tool page. */
  const guideScreenEl=document.getElementById('guideScreen');
  if (guideScreenEl&&!guideScreenEl.classList.contains('hidden')){
    if (e.key==='Escape'){ e.preventDefault(); guideBack(); }
    return;
  }
  /* Above the hidden-HUD guard for the same reason the library block is: the
     settings dialog opens from the MAIN MENU as well as from a garden, and the
     HUD is hidden there — so an Escape branch below this line would never run
     on half the routes into it. It also takes precedence over every other
     overlay while open, which is what modal means. */
  const settingsScreenEl=document.getElementById('settingsScreen');
  if (settingsScreenEl&&!settingsScreenEl.classList.contains('hidden')){
    if (e.key==='Escape'){ e.preventDefault(); closeSettings(); }
    else trapOverlayFocus(settingsScreenEl,e);
    return;
  }
  /* Above the hidden-HUD guard, exactly like the settings block: a confirm
     can be raised from the MAIN MENU and from the worlds list (Delete
     garden is one), where the HUD is hidden — so an Escape branch below
     this line never ran on those routes, and focus was not trapped. */
  const confirmPop=document.getElementById('confirmPop');
  if (confirmPop){
    if (e.key==='Escape') closeConfirmPop(confirmPop);
    else trapOverlayFocus(confirmPop,e);
    return;
  }
  /* The two panels the menu opens beside the Library. Escape leaves them the way
     their Back does, and it has to be asked here, above the hidden-HUD guard,
     for the Library's reason: on these screens the HUD is hidden. A card's
     overflow menu and a confirm both answer Escape before this is reached. */
  for (const id of ['worldsScreen','dailyScreen']){
    const el=document.getElementById(id);
    if (el && !el.classList.contains('hidden')){
      if (e.key==='Escape'){ e.preventDefault(); show('menuScreen'); }
      return;
    }
  }
  /* New garden, for the same reason and through its own Back, which keeps what
     the page holds and returns to Your gardens, where it was opened from. */
  const newGarden=document.getElementById('designScreen');
  if (newGarden && !newGarden.classList.contains('hidden')){
    if (e.key==='Escape'){ e.preventDefault(); document.getElementById('btnDesignBack').click(); }
    return;
  }
  if (document.getElementById('hud').classList.contains('hidden')) return;
  if (game.photoEditing && e.key==='Escape'){ e.preventDefault();
    if (game.underlayCalibration) cancelSitePhotoCalibration(); else closeSitePhotoEdit(false); return; }
  if (e.target && (e.target.tagName==='INPUT'||e.target.tagName==='SELECT') && e.key!=='Escape' && e.key!=='Tab') return;
  const selectionMore=document.getElementById('selectionMore');
  if (selectionMore && e.key==='Escape'){ e.preventDefault(); selectionMore.remove();
    const more=document.querySelector('#selectionActions button[aria-haspopup="menu"]'); if (more) more.focus(); return; }
  if (e.key==='`'){ toggleDebug(); return; }
  const overlay=['challengeFinishScreen','challengeScreen','siteNorthScreen','sitePhotoCalibrateScreen','replacePlantScreen','estimateScreen','gardenMenu','schemeScreen','exportScreen','discoveryFilterScreen','paletteScreen','planScreen','bloomScreen']
    .map(id=>document.getElementById(id)).find(el=>el && !el.classList.contains('hidden'));
  if (overlay){ // an overlay is open: only Escape closes, game keys ignored
    if (e.key==='Escape'){
      if (overlay.id==='siteNorthScreen') cancelSiteNorthEditor();
      else { closeOverlay(overlay.id); if (overlay.id==='replacePlantScreen') replacePlantContext=null; }
    }
    else trapOverlayFocus(overlay,e);
    return;
  }
  const k=e.key.toLowerCase();
  if ((e.ctrlKey||e.metaKey) && k==='z'){ e.preventDefault(); e.shiftKey?doRedo():doUndo(); return; }
  if ((e.ctrlKey||e.metaKey) && k==='y'){ e.preventDefault(); doRedo(); return; }
  const pauseOpen=!document.getElementById('pauseScreen').classList.contains('hidden');
  if (pauseOpen){ if (e.key==='Escape') closePause(); else trapOverlayFocus(document.getElementById('pauseScreen'),e); return; }
  const toolMenu=(game.toolMenu==='view'&&document.getElementById('viewToolsPop')) ||
    (game.toolMenu==='layers'&&document.getElementById('layerPop')) ||
    (game.toolMenu==='schemes'&&document.getElementById('schemePop'));
  if (toolMenu){
    const opener=game.toolMenu==='schemes' ? document.getElementById('schemeChip')
      : (game.toolMenu==='layers' && visibleEl(document.getElementById('btnLayersTool')))
      ? document.getElementById('btnLayersTool') : document.getElementById('btnViewTools');
    if (e.key==='Escape' || e.key==='Tab'){
      e.preventDefault(); game.toolMenu=null; refreshCanvasTools();
      if (opener) opener.focus({preventScroll:true});
      return;
    }
    const items=Array.from(toolMenu.querySelectorAll('button:not([disabled])'));
    if (items.length && ['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
      e.preventDefault();
      const at=items.indexOf(document.activeElement);
      const next=e.key==='Home'?0:e.key==='End'?items.length-1:
        e.key==='ArrowDown'?(at<0?0:(at+1)%items.length):(at<0?items.length-1:(at-1+items.length)%items.length);
      items[next].focus({preventScroll:true});
      return;
    }
    // Keep canvas shortcuts from firing while focus is in a menu. Enter and
    // Space retain their native button activation.
    return;
  }
  if (e.key==='Escape' && document.querySelector('.discovery-source-menu')){
    e.preventDefault(); closeDiscoverySourceMenu(true); return;
  }
  /* The plant card is the nearest thing to the pointer, so it answers Escape
     before the library does. It had no Escape of its own, and the branch
     further down collapsed the LIBRARY instead — the card you were trying to
     dismiss stayed put and the list behind it vanished. */
  if (e.key==='Escape' && plantCardOpen()){ e.preventDefault(); hidePlantCard(); return; }
  /* The selection's clipboard and its Delete, where every editor keeps them.
     Copy and paste had menu rows only, and the only way to erase a marquee was
     the last row of the More menu. X cuts: copy, then erase what was copied. */
  if ((e.ctrlKey||e.metaKey) && !e.altKey && (k==='c'||k==='x') && game.tool==='select' && game.sel){
    e.preventDefault();
    if (saveSelectedArea() && k==='x'){ eraseSelection(); refreshCanvasTools(); }
    return;
  }
  if ((e.ctrlKey||e.metaKey) && !e.altKey && k==='v' && storedArea()){ e.preventDefault(); pasteAreaFromKeys(); return; }
  if ((e.key==='Delete'||e.key==='Backspace') && game.tool==='select' && game.sel){
    e.preventDefault(); eraseSelection(); refreshCanvasTools(); return;
  }
  if (e.key==='Escape' && game.tool==='select'){  // back out of a move, then the selection
    if (selMove){ selMove=null; toast('Move cancelled.'); }
    else if (cancelSelResize()){ toast('Resize cancelled.'); }
    else if (game.sel){ clearSelection(); toast('Selection cleared.'); }
    return;
  }
  if (e.key==='Escape' && game.tool==='building' && game.buildingDraft){
    cancelBuildingDraft(); toast('Building outline cancelled.'); return;
  }
  if (e.key==='Escape' && normalizedSheetState(game.sheetState)!=='collapsed'){
    e.preventDefault(); setSheetState('collapsed'); return;
  }
  if ((e.key===' '||e.key==='Enter') && focusHoldsKeys(document.activeElement)) return;
  if (k===' '){ // hold space to pan the canvas (PC)
    e.preventDefault(); spaceHeld=true; updateCanvasCursor(); return;
  }
  if (k==='e'||k===' '){ e.preventDefault(); withUndo(actHere); return; }
  if (k==='r'){ e.preventDefault(); rotateView(); return; }
  // L shows or hides the library, as the top-bar toggle does
  if (k==='l' && !e.ctrlKey && !e.metaKey && !e.altKey){ e.preventDefault(); toggleLibrary(); return; }
  // planting schemes: [ and ] cycle, 1-6 jump straight to one. This is the
  // desktop A/B — flicking between schemes with the camera, zoom, rotation and
  // season all held constant is the whole point of the feature.
  if ((k==='['||k===']') && multiScheme()){ e.preventDefault(); cycleScheme(k===']'?1:-1); return; }
  if (k>='1' && k<='6' && multiScheme() && !e.ctrlKey && !e.metaKey && !e.altKey){
    e.preventDefault(); schemeAtIndex(+k-1); return;
  }
  if (k==='+'||k==='='){ e.preventDefault(); zoomStep(1.12); return; }
  if (k==='-'){ e.preventDefault(); zoomStep(0.89); return; }
});
addEventListener('keyup',e=>{
  if (e.key===' '){ spaceHeld=false; updateCanvasCursor(); } });



/* two fingers pinch the zoom; everything else is one-finger business */
const activePtrs=new Map(); let pinch=null, toolDrag=null, fillTap=null, rulerDrag=null, buildingHover=null, photoDrag=null, photoPinch=null;
function buildingCornerForPlacement(place){
  return [Math.max(0,Math.min(GW,Math.round(place.wx+0.5))),
    Math.max(0,Math.min(GH,Math.round(place.wy+0.5)))];
}
function snapBuildingCorner(raw,prev){
  if (!prev || samePoint(prev,raw) || prev[0]===raw[0] || prev[1]===raw[1]) return raw;
  // Let a loose mouse/finger motion resolve to the dominant orthogonal axis.
  return Math.abs(raw[0]-prev[0])>=Math.abs(raw[1]-prev[1])
    ? [raw[0],prev[1]] : [prev[0],raw[1]];
}
function previewBuildingCorner(place){
  const raw=buildingCornerForPlacement(place), vs=game.buildingDraft&&game.buildingDraft.vertices||[];
  if (vs.length>=3 && samePoint(raw,vs[0])) return raw;
  return snapBuildingCorner(raw,vs[vs.length-1]);
}
function updateBuildingUi(){
  if (typeof renderBuildingDraftActions==='function') renderBuildingDraftActions();
  if (typeof updateActiveToolStatus==='function') updateActiveToolStatus();
}
function cancelBuildingDraft(){
  game.buildingDraft=null; buildingHover=null;
  const actions=document.getElementById('buildingActions'); if (actions) actions.remove();
  updateBuildingUi();
}
function addBuildingCorner(place){
  const raw=buildingCornerForPlacement(place);
  const draft=game.buildingDraft || (game.buildingDraft={vertices:[]});
  const vs=draft.vertices;
  if (vs.length>=3 && samePoint(raw,vs[0])){ commitBuildingDraft(); return; }
  const prev=vs[vs.length-1], next=snapBuildingCorner(raw,prev);
  if (prev && samePoint(prev,next)){ toast('Choose a different corner.'); return; }
  if (vs.some(p=>samePoint(p,next))){ toast('That corner is already in this outline.'); return; }
  vs.push(next); buildingHover=null;
  updateBuildingUi();
  toast(vs.length<3 ? 'Add another corner, then tap the first corner or Close.' : 'Corner added. Tap the first corner or Close to finish.');
}
function commitBuildingDraft(){
  const draft=game.buildingDraft;
  if (!draft || !draft.vertices || draft.vertices.length<3){ toast('Add at least three corners first.'); return false; }
  let committed=false;
  withUndo(()=>{ committed=commitBuildingFootprint(draft.vertices); });
  if (committed){ cancelBuildingDraft(); refreshCanvasTools(); }
  return committed;
}
function buildingPointerDown(place){
  if (!layerShown('landscape')){ toast('Show Landscape/Hardscape to draw a building footprint.'); return; }
  addBuildingCorner(place);
}
function shouldStartPan(e){
  return game.tool==='hand' || e.button===1 || spaceHeld;
}
/* How far a Hand press may travel and still count as a tap rather than a pan.
   Generous enough for a finger on glass, tight enough that a deliberate drag
   never opens a plant card behind the panned view. */
const TAP_SLOP_PX=6;
function showGestureCancel(msg){
  const el=document.getElementById('gestureCancel'); if (!el) return;
  el.textContent=msg||'Placement cancelled';
  el.classList.remove('hidden');
  el.classList.add('show');
  clearTimeout(el._t);
  el._t=setTimeout(()=>{ el.classList.remove('show'); el.classList.add('hidden'); },900);
}
/* Would cancelling right now actually LOSE the gardener something?
   A second finger landing cancels whatever gesture was running, and that used
   to announce itself unconditionally — so an ordinary pinch-zoom, by far the
   most common two-finger gesture and usually made with nothing in progress at
   all, reported the cancellation of something that never started.
   Excluded on purpose:
   - panDrag: the Hand tool sets it on the FIRST finger, so counting it would
     make every single pinch announce, which is the bug.
   - toolDrag unless `active`: it is created on pointerdown but paints nothing
     until the pointer crosses a tile line.
   - fillTap: a flood fill commits on pointerup, so nothing has happened yet.
   - rulerDrag unless `moved`: an unmoved ruler has no measurement to lose.
   sweep counts because sweepLift runs on contact — a shovel touch has already
   erased something by the time the second finger lands. */
function canvasGestureWouldLoseWork(){
  if (sweep || selDrag || selMove || selResize) return true;
  if (toolDrag && toolDrag.active) return true;
  if (rulerDrag && rulerDrag.moved) return true;
  if (game.tool==='building' && game.buildingDraft) return true;
  return false;
}
function cancelCanvasGesture(restore,notice){
  cancelPendingUndo(restore);
  sweep=null; sweepTap=null; toolDrag=null; fillTap=null; rulerDrag=null; panDrag=null; selDrag=null; selMove=null; cancelSelResize(); photoDrag=null; photoPinch=null;
  game.hoverTile=null;
  if (game.tool==='building' && game.buildingDraft) cancelBuildingDraft();
  if (notice) showGestureCancel(notice);
  updateCanvasCursor();
}
/* ---------- two- and three-finger taps: undo and redo ----------
   A tap is judged over the whole TOUCH SEQUENCE, first finger down to last
   finger up. It used to be judged from the moment the second finger landed,
   and three things let the end of a zoom read as a two-finger tap:
   - A finger that dropped out and landed again restarted the check with a
     fresh clock and no movement. Two fingers pinched close together are the
     commonest way to lose one — the screen merges the touches at the end of a
     pinch-in — so a zoom out that ended in a quick re-touch said Undo.
   - A pointercancel finished the check exactly like a lift, although the
     system taking the touches away is the opposite of a deliberate tap.
   - Movement counted only from the second finger's landing, and never while
     the first finger was panning (that branch returned before looking).
   So a tap now needs every finger to have landed exactly once (downs===max),
   none to have moved past the slop from where it landed, no cancel, and the
   whole sequence to fit in MULTI_TAP_MS. */
const MULTI_TAP_MS=320, MULTI_TAP_SLOP_PX=10;
let touchSeq=null;
function noteTouchDown(id,x,y,first){
  if (first || !touchSeq) touchSeq={start:Date.now(), downs:0, max:0, moved:false, cancelled:false, pts:new Map()};
  touchSeq.downs++; touchSeq.max=Math.max(touchSeq.max,activePtrs.size);
  touchSeq.pts.set(id,[x,y]);
}
function noteTouchMove(id,x,y){
  const s=touchSeq; if (!s || s.moved) return;
  const p=s.pts.get(id);
  if (p && Math.hypot(x-p[0],y-p[1])>MULTI_TAP_SLOP_PX) s.moved=true;
}
// pure: what a finished sequence asks for, if anything
function multiTapAction(s,now){
  if (!s || s.cancelled || s.moved || s.downs!==s.max) return null;
  if (now-s.start>=MULTI_TAP_MS) return null;
  return s.max===2 ? 'undo' : s.max>=3 ? 'redo' : null;
}
/* ---------- two fingers: a pan, and a zoom about the fingers ----------
   Both halves of this used to be wrong, and both only exist on a touch screen,
   which is why a phone showed it a little and an iPad showed it a lot.
   The zoom scaled about a FIXED screen point, the renderer's anchor (half the
   width, 24% of the height — viewScreen), while the pan followed the fingers.
   So whenever the zoom moved, the garden under the fingers slid by (zoom
   change) x (distance from that point). Fingers sit well below it, so the
   slide was mostly VERTICAL and it grew with the screen: with the fingers at
   the middle of the screen, a 3% wobble in their spacing slid the garden
   ~9px on an iPad in portrait (820x1180) against ~7px on a phone (390x844),
   and two to three times that with the fingers near the bottom. The world point first under
   the fingers' midpoint is now held under it for the whole gesture, which is
   what a pinch means.
   And there was no dead zone. Nobody holds two fingers a fixed distance apart
   while dragging, so EVERY two-finger pan was also a zoom: the garden breathed
   under the fingers, and the ground could not take the cheap scrolled bake
   (render requires !zoomStale), so crossing the bake margin paid a full ground
   bake, and a zoom-out wobble could force a synchronous one
   (groundZoomDriftDue) — a stall in the middle of a pan. The gesture is a pan
   until the spacing has changed by PINCH_SLOP, and a zoom measured from that
   moment after, so it does not jump when it engages. */
const PINCH_SLOP_PX=16, PINCH_SLOP_FRAC=0.08;
function pinchSpacing(a,b){ return Math.hypot(a[0]-b[0],a[1]-b[1])||1; }
// a, b: client points; rect: the canvas's client rect (read once per gesture)
function beginPinch(a,b,rect){
  const mx=(a[0]+b[0])/2-rect.left, my=(a[1]+b[1])/2-rect.top;
  return {d0:pinchSpacing(a,b), z0:userZoom, zooming:false, left:rect.left, top:rect.top,
    // the world point, in draw units, under the midpoint — held there throughout
    ix:cam.x+(mx-VW/2)/ZOOM, iy:cam.y+(my-VH*0.24)/ZOOM};
}
function movePinch(p,a,b){
  const d=pinchSpacing(a,b);
  if (!p.zooming && Math.abs(d-p.d0)>Math.max(PINCH_SLOP_PX,p.d0*PINCH_SLOP_FRAC)){
    p.zooming=true; p.d0=d; p.z0=userZoom;
  }
  if (p.zooming) setUserZoom(p.z0*d/p.d0);
  // after the zoom, and against the ZOOM it produced: at a clamp the pan still tracks
  const mx=(a[0]+b[0])/2-p.left, my=(a[1]+b[1])/2-p.top;
  cam.x=p.ix-(mx-VW/2)/ZOOM;
  cam.y=p.iy-(my-VH*0.24)/ZOOM;
}
function screenDeltaToWorld(dx,dy){
  const W=VW/ZOOM,H=VH/ZOOM, o=screenOfFlat(0,0,W,H), px=screenOfFlat(1,0,W,H), py=screenOfFlat(0,1,W,H);
  const ax=px[0]-o[0], ay=px[1]-o[1], bx=py[0]-o[0], by=py[1]-o[1], det=ax*by-ay*bx||1;
  dx/=ZOOM; dy/=ZOOM;
  return [(dx*by-dy*bx)/det,(ax*dy-ay*dx)/det];
}
function photoWorldPoint(e){ const p=canvasClientPoint(e); return worldPointAt(p.x/ZOOM,p.y/ZOOM,VW/ZOOM,VH/ZOOM,0); }
function beginPhotoPointer(e){
  e.preventDefault();
  const pts=[...activePtrs.values()];
  if (pts.length>=2){
    const a=pts[0],b=pts[1], u=game.underlay;
    photoPinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,angle:Math.atan2(b[1]-a[1],b[0]-a[0]),
      mid:[(a[0]+b[0])/2,(a[1]+b[1])/2],width:u.widthTiles,rotation:u.rotation,cx:u.cx,cy:u.cy};
    photoDrag=null;
  } else photoDrag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:game.underlay.cx,cy:game.underlay.cy};
  try{ cnv.setPointerCapture(e.pointerId); }catch(_){}
}
function movePhotoPointer(e){
  if (!activePtrs.has(e.pointerId)||!game.underlay) return;
  activePtrs.set(e.pointerId,[e.clientX,e.clientY]); e.preventDefault();
  const pts=[...activePtrs.values()], u=game.underlay;
  if (pts.length>=2){
    if (!photoPinch) beginPhotoPointer(e);
    const a=pts[0],b=pts[1], d=Math.hypot(a[0]-b[0],a[1]-b[1])||1, ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2], move=screenDeltaToWorld(mid[0]-photoPinch.mid[0],mid[1]-photoPinch.mid[1]);
    u.widthTiles=Math.max(.5,Math.min(Math.max(GW,GH)*8,photoPinch.width*d/photoPinch.d));
    u.rotation=Math.max(-180,Math.min(180,photoPinch.rotation+(ang-photoPinch.angle)*180/Math.PI));
    u.cx=photoPinch.cx+move[0]; u.cy=photoPinch.cy+move[1];
  } else if (photoDrag){
    const move=screenDeltaToWorld(e.clientX-photoDrag.x,e.clientY-photoDrag.y);
    u.cx=photoDrag.cx+move[0]; u.cy=photoDrag.cy+move[1];
  }
  markUnderlayChanged(); if (typeof syncSitePhotoEditor==='function') syncSitePhotoEditor();
}
function finishMultiTouch(){
  if (activePtrs.size) return;
  const act=multiTapAction(touchSeq,Date.now());
  touchSeq=null;
  if (act==='undo'){ doUndo(); showGestureCancel('Undo'); }
  else if (act==='redo'){ doRedo(); showGestureCancel('Redo'); }
}
cnv.addEventListener('pointerdown',e=>{
  cancelViewTween();   // any press takes the camera from an eased Fit or zoom step
  const first=!activePtrs.size;
  activePtrs.set(e.pointerId,[e.clientX,e.clientY]);
  if (game.photoEditing && game.underlayCalibration){ e.preventDefault(); recordSitePhotoCalibrationPoint(photoWorldPoint(e)); return; }
  if (game.photoEditing && game.underlay){ beginPhotoPointer(e); return; }
  noteTouchDown(e.pointerId,e.clientX,e.clientY,first);
  if (activePtrs.size>=3){
    pinch=null;
    cancelCanvasGesture(true,canvasGestureWouldLoseWork()?'Placement cancelled':null);
    return;
  }
  if (activePtrs.size===2){
    const [a,b2]=[...activePtrs.values()];
    pinch=beginPinch(a,b2,canvasViewportRect());
    // silent unless the pinch really interrupted something (see the helper)
    cancelCanvasGesture(true,canvasGestureWouldLoseWork()?'Placement cancelled':null);
    return;
  }
  if (activePtrs.size>1) return;
  // Hand tool pans the map; design mode also supports middle mouse / Space-drag.
  if (shouldStartPan(e)){
    e.preventDefault();
    /* A Hand press is ambiguous until it ends: drag pans, but a plain tap is
       how you ask what a plant is (inspectPlantAt, resolved at pointerup).
       Middle-mouse and Space-drag are unambiguously panning, so they opt out
       and keep behaving exactly as before. */
    const handTap = game.tool==='hand' && e.button!==1 && !spaceHeld;
    const pl = handTap ? evPlacement(e) : null;
    panDrag={sx:e.clientX, sy:e.clientY, camx0:cam.x, camy0:cam.y,
             tap:handTap, tx:pl?pl.x:0, ty:pl?pl.y:0};
    updateCanvasCursor();
    try{ cnv.setPointerCapture(e.pointerId); }catch(_){}
    return;
  }
  const place=evPlacement(e), x=place.x, y=place.y;
  game.hoverTile=(x>=0&&y>=0&&x<GW&&y<GH)?[x,y]:null;
  if (game.tool==='select' && selHandlePointerDown(e,place)) return;
  if (x<0||y<0||x>=GW||y>=GH) return;
  if (game.tool==='building'){ buildingPointerDown(place); return; }
  if (game.tool==='select'){ selPointerDown(x,y,e); return; }
  if (game.tool==='ruler'){
    const pending=game.ruler && game.ruler.a && !game.ruler.b ? game.ruler.a.slice() : null;
    rulerDrag={sx:x, sy:y, cx:x, cy:y, moved:false, pending};
    game.ruler=pending ? {a:pending,b:[x,y],active:true} : {a:[x,y],b:null,active:true};
    try{ cnv.setPointerCapture(e.pointerId); }catch(_){}
    updateCanvasCursor();
    return;
  }
  if (game.tool==='pick'){ pickAt(x,y); return; }   // eyedropper: sample, then become that brush
  // drawing onto a hidden layer? warn and offer to reveal it before placing
  if (isPlacementTool(game.tool)){
    const layer=toolTargetLayer(game.tool);
    if (blockIfWrongEditLayer(layer)) return;
    if (layer && !layerShown(layer)){ promptRevealLayer(layer,x,y); return; }
  }
  /* An editing gesture puts an open plant card away. The card no longer times
     itself out, so without this a stray tap on a planted tile mid-drag left a
     card standing through the rest of the session's painting — and an erase
     could lift the very plant it was describing. A tap that lands on a planted
     tile reopens it at pointerup (actHere), so nothing is lost. */
  hidePlantCard();
  if (fillActive()){ // bucket fill commits on pointerup so a pinch can still cancel it
    fillTap={x,y};
    try{ cnv.setPointerCapture(e.pointerId); }catch(_){}
    return;
  }
  beginUndo();   // snapshot before any placement gesture; committed at pointerup if it changed anything
  if (game.tool==='house'){ placeHouse(x,y); return; }
  if (game.tool==='shovel'){ // drag across the bed to lift plant after plant
    sweep={plants:0, bulbs:0, terr:0, elev:0, house:0, building:0, fence:0, light:0, firepit:0, boulder:0, pet:0, pot:0, seat:0, ornament:0, waterFeature:0, support:0};
    sweepTap={x,y,moved:false};
    try{ cnv.setPointerCapture(e.pointerId); }catch(_){}
    sweepLift(x,y); return;
  }
  // plant/bulb/path/bed/water/elevation/fence/light/firepit: press-and-drag paints tiles like the shovel
  // sweeps them; a plain tap (resolved at pointerup) acts. (house already returned above.)
  if (isBrushTool(game.tool)){
    toolDrag={sx:x, sy:y, cx:x, cy:y, ox:place.ox, oy:place.oy, active:false, count:0, what:null,
      lastX:x,lastY:y,trace:[[x,y]],edgeSeen:new Set(),affected:new Set(),runInches:0,
      // a RECT tool (the pergola) paints nothing while dragging: the two corners
      // are the gesture, and the footprint between them is laid at pointerup
      rect:!!toolMeta(game.tool).rect};
    try{ cnv.setPointerCapture(e.pointerId); }catch(_){}
    return;
  }
  tapAction(x,y,place);
});
/* Space and Enter activate whatever the keyboard is on, so the canvas must not
   swallow them there. It did: Space was taken for the pan before any focused
   control saw it, and the season box — wired on pointer events, because a HOLD
   fast-forwards — got neither key, so the control that opens the time menu,
   pause/resume and the Today/Established lens could not be operated at all.

   :focus-visible rather than :focus is the whole subtlety. Clicking a rail tool
   with a MOUSE leaves it focused, and a desktop user expects to keep holding
   Space to pan after that; only a keyboard-focused control should claim the key.
   Kept as a predicate rather than inlined so the rule can be tested — a real
   :focus-visible needs real keyboard input, which a headless run has not got. */
function focusHoldsKeys(el){
  if (!el || el===document.body) return false;
  const role=el.getAttribute&&el.getAttribute('role');
  if (!(el.tagName==='BUTTON'||el.tagName==='A'||role==='switch'||role==='button')) return false;
  return !el.matches || el.matches(':focus-visible');
}
function tapAction(x,y,opts){ // a plain tap acts directly on the tapped tile
  if (x<0||y<0||x>=GW||y>=GH) return;
  game.actX=x; game.actY=y; actHere(opts);
}
/* What a completed drag reports. Keyed on the apply hook's own return value,
   which is finer-grained than the tool id (a fence run reports 'gate' when the
   draft is a gate), so a tool whose noun is missing here falls to the generic
   line below instead of the plant branch. It used to be an if-chain ending in
   an unguarded `def.name`, and pot/seat/edging/wall reached it: def is
   undefined for a non-plant tool, so dragging any of the four threw — after
   the tiles were placed and before commitUndo() ran, so the work stuck with
   no undo step and the gesture stayed armed. boulder was in the chain, which
   is why exactly those four broke. */
const DRAG_DONE={
  path:      n=>`Updated ${n} path tile${n>1?'s':''}.`,
  bed:       n=>`Dug ${n} bed tile${n>1?'s':''}.`,
  water:     n=>`Laid ${n} water tile${n>1?'s':''}.`,
  // "tiles of", because a lawn's name is a noun phrase: "12 stepping stones tiles"
  lawn:      n=>lawnMowArmed() ? `Mowed ${n} tile${n>1?'s':''}.`
    : `Laid ${n} tile${n>1?'s':''} of ${lawnLabelFor(game.lawnStyle).toLowerCase()}.`,
  elevation: n=>`Adjusted ${n} elevation tile${n>1?'s':''}.`,
  /* A fence is laid as a run, so it is reported as one ("18 ft of 6 ft cedar
     privacy fence"), and every counted piece the same way: how many, then which.
     They were three shapes, and the labels that start with a size read "Placed 2
     36 in round brick fire pits". */
  fence:     n=>`Placed ${fmtFeet(n*TILE_IN/12,1)} of ${fenceLabel()}.`,
  gate:      n=>`Placed ${fmtFeet(n*TILE_IN/12,1)} of ${fenceLabel()}.`,
  light:     n=>`Placed ${n} light${n>1?'s':''}: ${lowerFirst(lightLabel())}.`,
  firepit:   n=>`Placed ${n} fire pit${n>1?'s':''}: ${firepitLabel()}.`,
  waterfeature: n=>`Placed ${n} water feature${n>1?'s':''}: ${lowerFirst(waterFeatureLabel())}.`,
  support:   n=>`Placed ${n} climbing frame${n>1?'s':''}: ${lowerFirst(supportLabel())}.`,
  boulder:   n=>`Placed ${n} boulder${n>1?'s':''}: ${lowerFirst(boulderLabel())}.`,
  pot:       n=>`Placed ${n} container${n>1?'s':''}: ${potLabel()}.`,
  seat:      n=>`Placed ${n} seat${n>1?'s':''}: ${lowerFirst(seatLabel())}.`,
  ornament:  n=>`Placed ${n} ornament${n>1?'s':''}: ${lowerFirst(ornamentLabel())}.`,
  survey:    n=>`Marked what the stroke crossed as ${surveyDraft()}.`,
  crossing:  n=>crossingDraft()==='none' ? `Lifted the crossing off ${n} tile${n>1?'s':''}.`
    : `Laid ${n} tile${n>1?'s':''} of ${lowerFirst(crossingLabel())}.`,
  // a drag edges each bed it crosses once, so the count is of beds, not tiles
  edging:    n=>edgingDraft()==='none' ? `Lifted the edging off ${n} bed${n>1?'s':''}.`
    : `${edgingLabel()} laid round ${n} bed${n>1?'s':''}.`,
  // a drag faces each terrace it crosses once, so the count is of terraces
  wall:      n=>wallDraft()==='none' ? `Stripped the walls of ${n} terrace${n>1?'s':''}.`
    : `${wallLabel()} round ${n} terrace${n>1?'s':''}.`,
  building:  n=>`${buildingEditMode()==='remove'?'Trimmed':'Added'} ${n} tile${n>1?'s':''}.`,
};
function finishToolDrag(){
  if (!toolDrag || !toolDrag.active) return;
  if (toolDrag.rect){ toolMeta(game.tool).rect(toolDrag.sx,toolDrag.sy,toolDrag.cx,toolDrag.cy); return; }
  if (toolDrag.count){
    hapticFeedback('place');
    const changed=toolDrag.affected&&toolDrag.affected.size?toolDrag.affected.size:toolDrag.count;
    const def=PLANTS[game.tool] && plantDef(game.tool,game.toolVar);
    const done=DRAG_DONE[toolDrag.what];
    let msg;
    // a plant drag says once, for the whole stroke, what a shrub will crowd
    const crowd=def ? gestureCrowdingNote([...toolDrag.affected].map(k=>k.split(',').map(Number))) : '';
    if (done) msg=done(changed);
    else if (def) msg=`Planted ${def.name}: ${plantCountText(changed,def)}.`+plantSeasonNote(def,changed>1)+(crowd?' '+crowd:'');   // and why they look small, or cannot be seen
    else msg=`Placed ${changed} tile${changed>1?'s':''}.`;
    toast(msg,crowd?placementPolicy('shrubSpacing').toast:null);
  } else if (!(game.tool==='building-edit' && buildingEditMode()==='rename')){
    // Rename acts on a tap, so a stray drag in that mode changed nothing on
    // purpose — "nothing would take along that line" would be a lie about it.
    toast('Nothing would take along that line.');
  }
}
function strokeLineTiles(x0,y0,x1,y1){
  const out=[], dx=Math.abs(x1-x0), sx=x0<x1?1:-1, dy=-Math.abs(y1-y0), sy=y0<y1?1:-1;
  let err=dx+dy, x=x0, y=y0;
  while (true){ out.push([x,y]); if (x===x1&&y===y1) break;
    const e2=2*err; if (e2>=dy){ err+=dy; x+=sx; } if (e2<=dx){ err+=dx; y+=sy; }
  }
  return out;
}
/* `affected` is the set of tiles a drag's readout and its completion toast
   count. For a ground material it is every tile under the stroke that now
   carries it — scanned across the disc, since a 5-wide bed brush covers
   twenty-one tiles, not the one under the pointer. Which nouns get that scan
   is TERRAIN_RANK's question (isTerrainKind), not a list: it said
   bed||water||path, so a lawn drag counted one tile per step, whatever the
   brush size.
   MOWING cannot use that rule, and `lifted` is why. "Now carries it" works for
   a material because the untouched plot is not made of it; mown lawn is what
   the untouched plot IS, so the scan would count the lawn beside a meadow as
   mown, and a trim along a meadow's edge with a 5-wide brush would read about
   double. So a mowing stamp is judged by what it actually lifted: the tiles
   that carried a record before it ran (mowCandidates) and carry none after. */
function recordToolDragPoint(drag,x,y,what,lifted){
  const prev=drag.trace[drag.trace.length-1];
  if (!prev || prev[0]!==x || prev[1]!==y){
    const a=prev?`${prev[0]},${prev[1]}`:'', b=`${x},${y}`, edge=a<b?`${a}|${b}`:`${b}|${a}`;
    if (prev && !drag.edgeSeen.has(edge)){ drag.edgeSeen.add(edge); drag.runInches+=Math.hypot(x-prev[0],y-prev[1])*TILE_IN; }
    drag.trace.push([x,y]);
  }
  if (!what) return;
  if (lifted){
    for (const [xx,yy] of lifted) if (!terrainAt(xx,yy)) drag.affected.add(`${xx},${yy}`);
  } else if (isTerrainKind(what)){
    for (const [dx,dy] of brushOffsets(toolBrushSize())){
      const xx=x+dx, yy=y+dy; if (xx<0||yy<0||xx>=GW||yy>=GH) continue;
      const terr=terrainAt(xx,yy); if (terr&&terr.k===what) drag.affected.add(`${xx},${yy}`);
    }
  } else drag.affected.add(`${x},${y}`);
}
// the tiles under the disc a mowing stamp could lift; null for any other brush
function mowCandidates(x,y){
  if (!lawnMowArmed()) return null;
  const out=[];
  for (const [dx,dy] of brushOffsets(toolBrushSize())) if (terrainAt(x+dx,y+dy)) out.push([x+dx,y+dy]);
  return out;
}
// one stamp of a paint-drag: place, then record what it did
function stampToolDrag(drag,x,y,opts){
  const lifted=mowCandidates(x,y), r=withShrubAutoSpacing(()=>stampBrushAt(x,y,opts));
  recordToolDragPoint(drag,x,y,r,lifted);
  if (r){ drag.count++; drag.what=r; }
  return r;
}
function paintToolDragLine(drag,x,y,place){
  const pts=strokeLineTiles(drag.lastX,drag.lastY,x,y).slice(1);
  for (const [xx,yy] of pts) stampToolDrag(drag,xx,yy,(xx===x&&yy===y)?place:null);
  drag.lastX=x; drag.lastY=y;
}
cnv.addEventListener('pointermove',e=>{
  /* Every tracked pointer's position, first and always. The pan branch below
     used to return before this, so while one finger panned, activePtrs held
     where it LANDED — and a second finger then began its pinch from that stale
     point: the spacing and midpoint were off by the whole pan, so the view
     jumped on the first move. */
  if (activePtrs.has(e.pointerId)){
    activePtrs.set(e.pointerId,[e.clientX,e.clientY]);
    noteTouchMove(e.pointerId,e.clientX,e.clientY);
  }
  if (game.photoEditing && game.underlayCalibration) return;
  if (game.photoEditing && game.underlay){ movePhotoPointer(e); return; }
  if (panDrag){ // PC space/middle-drag pan
    cam.x=panDrag.camx0-(e.clientX-panDrag.sx)/ZOOM;
    cam.y=panDrag.camy0-(e.clientY-panDrag.sy)/ZOOM;
    return;
  }
  if (pinch && activePtrs.size>=2){
    const [a,b2]=[...activePtrs.values()];
    // before movePinch, which re-bases d0 when the zoom engages
    if (touchSeq && Math.abs(pinchSpacing(a,b2)-pinch.d0)>8) touchSeq.moved=true;
    movePinch(pinch,a,b2);   // pans with the fingers; zooms about them past the slop
    // (two-finger twist-to-rotate removed — rotate via the ⟳ button or R key)
    return;
  }
  const place=evPlacement(e), x=place.x, y=place.y;
  // keep the brush/erase footprint ghost under the cursor even mid-drag
  game.hoverTile=(x>=0&&y>=0&&x<GW&&y<GH)?[x,y]:null;
  buildingHover=game.tool==='building' ? previewBuildingCorner(place) : null;
  // the edge a Steps tap would build on depends on where in the tile the pointer is
  stepsHover=game.tool==='steps'&&game.hoverTile ? stepsAim(x,y,place) : null;
  if (game.tool==='select'){ if (selPointerMove(x,y)) return; }
  if (rulerDrag){
    if (x>=0&&y>=0&&x<GW&&y<GH){
      if (x!==rulerDrag.sx || y!==rulerDrag.sy) rulerDrag.moved=true;
      rulerDrag.cx=x; rulerDrag.cy=y;
      const a=rulerDrag.pending || [rulerDrag.sx,rulerDrag.sy];
      game.ruler={a:a,b:[x,y],active:true};
    }
    return;
  }
  if (sweep){
    if (sweepTap && (x!==sweepTap.x || y!==sweepTap.y)) sweepTap.moved=true;
    sweepLift(x,y); return;
  }
  if (toolDrag){
    if (x<0||y<0||x>=GW||y>=GH) return;
    toolDrag.cx=x; toolDrag.cy=y;
    if (toolDrag.rect){ if (x!==toolDrag.sx||y!==toolDrag.sy) toolDrag.active=true; return; }
    if (!toolDrag.active && (x!==toolDrag.sx||y!==toolDrag.sy)){
      toolDrag.active=true; // crossed a tile line: it's a paint-drag now
      stampToolDrag(toolDrag,toolDrag.sx,toolDrag.sy,toolDrag);
    }
    if (toolDrag.active){
      paintToolDragLine(toolDrag,x,y,place);
    }
    return;
  }
});
cnv.addEventListener('wheel',e=>{
  if (!game.inGarden) return;
  if (game.photoEditing&&game.underlayCalibration){ e.preventDefault(); return; }
  if (game.photoEditing&&game.underlay){ e.preventDefault(); game.underlay.widthTiles=Math.max(.5,Math.min(Math.max(GW,GH)*8,game.underlay.widthTiles*(e.deltaY<0?1.06:.94)));
    markUnderlayChanged(); if (typeof syncSitePhotoEditor==='function') syncSitePhotoEditor(); return; }
  e.preventDefault();
  const p=canvasClientPoint(e);
  zoomAt(e.deltaY<0?1.12:0.89,p.x,p.y);
},{passive:false});
/* One entry per counter eraseBrush can raise. It used to be ten hand-written
   lines against thirteen counters: erasing only a pet, an empty pot or a
   seat raised a count nobody read, so a successful erase reported "Nothing
   to erase there." A PLANTED pot still reported, because lifting it clears
   its planting and that does count — which is most of why this hid. */
const SWEEP_NOUNS=[
  ['plants','plant'], ['bulbs','bulb'],
  ['terr','terrain tile'], ['crossings','crossing tile'], ['elev','elevation tile'],
  ['fence','fence'], ['light','light'],
  ['firepit','fire pit'], ['boulder','boulder'], ['waterFeature','water feature'],
  ['support','support'],
  // BAYS, not pergolas: a pergola is one however many tiles its roof covers
  ['pergola','pergola bay'],
  ['pet','pet'], ['pot','container'], ['seat','seat'], ['ornament','ornament'],
  ['house','house'], ['building','building footprint'],
];
function endSweep(){
  if (!sweep) return;
  // a TAP on a shrub's visible edge that erased nothing else lifts that shrub;
  // a drag never does, or clearing a drift beside one would take it too
  if (sweepTap && !sweepTap.moved && eraseCountTotal(sweep)===0) eraseShrubBySpread(sweepTap.x,sweepTap.y,sweep);
  sweepTap=null;
  const parts=[];
  for (const [k,noun] of SWEEP_NOUNS){
    const n=sweep[k];
    if (n) parts.push(`${n} ${noun}${n>1?'s':''}`);
  }
  if (parts.length){
    toast(`Erased ${parts.join(' and ')}.`);
  }
  else toast('Nothing to erase there.');
  sweep=null;
}
cnv.addEventListener('pointerup',e=>{
  activePtrs.delete(e.pointerId);
  if (game.photoEditing){
    photoPinch=null; photoDrag=null;
    if (activePtrs.size===1){ const [id,p]=[...activePtrs.entries()][0]; photoDrag={id,x:p[0],y:p[1],cx:game.underlay.cx,cy:game.underlay.cy}; }
    return;
  }
  if (activePtrs.size<2) pinch=null;
  finishMultiTouch();
  if (panDrag){
    const pd=panDrag; panDrag=null; updateCanvasCursor();
    /* Did the Hand press turn out to be a tap? A pinch can't reach here — the
       second pointer runs cancelCanvasGesture, which nulls panDrag — and
       activePtrs.size guards a finger still being down. */
    if (pd.tap && activePtrs.size===0 &&
        Math.abs(e.clientX-pd.sx)<=TAP_SLOP_PX && Math.abs(e.clientY-pd.sy)<=TAP_SLOP_PX){
      game.actX=pd.tx; game.actY=pd.ty;   // move the cursor diamond to the tapped tile
      // a tap on open ground puts an open card away, the way tapping off a
      // selection clears it — the card no longer times itself out
      if (!inspectPlantAt(pd.tx,pd.ty)) hidePlantCard();
    } else tourNote('look');   // it travelled: that was a pan, which is the camera step
    return;
  }
  if (game.tool==='select' && (selDrag||selMove||selResize)){ selPointerUp(); return; }
  if (rulerDrag){
    const r=rulerDrag; rulerDrag=null;
    if (r.pending) game.ruler={a:r.pending,b:[r.cx,r.cy],active:false};
    else if (r.moved) game.ruler={a:[r.sx,r.sy],b:[r.cx,r.cy],active:false};
    else game.ruler={a:[r.sx,r.sy],b:null,active:false};
    updateCanvasCursor();
    return;
  }
  if (fillTap){ const f=fillTap; fillTap=null; doFloodFill(f.x,f.y); return; }
  /* try/finally: a throw while REPORTING the gesture must not cost the
     gesture. finishToolDrag threw for four landscape brushes, and because
     the cleanup sat on the lines after it, the tiles stayed placed with no
     undo step and toolDrag stayed armed. The error still reaches
     window.onerror -> noteError; only the cleanup is made unconditional. */
  try{
    if (toolDrag){
      if (toolDrag.active) finishToolDrag();
      else tapAction(toolDrag.sx,toolDrag.sy,toolDrag);
    }
  } finally {
    toolDrag=null;
    endSweep();
    commitUndo();   // push the pre-gesture snapshot only if something changed
  }
});
cnv.addEventListener('pointercancel',e=>{
  activePtrs.delete(e.pointerId);
  if (game.photoEditing){ photoPinch=null; photoDrag=null; return; }
  if (activePtrs.size<2) pinch=null;
  if (touchSeq) touchSeq.cancelled=true;   // the system took the touch: never a tap
  finishMultiTouch();
  cancelCanvasGesture(true);
});
cnv.addEventListener('auxclick',e=>{ if (e.button===1) e.preventDefault(); }); // no middle-click autoscroll
cnv.addEventListener('pointerleave',()=>{ game.hoverTile=null; buildingHover=null; stepsHover=null; });
