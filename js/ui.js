'use strict';
const SVG_NS='http://www.w3.org/2000/svg';
function uiIcon(name,className){
  const svg=document.createElementNS(SVG_NS,'svg');
  svg.setAttribute('class','ui-icon'+(className?' '+className:''));
  svg.setAttribute('aria-hidden','true');
  const use=document.createElementNS(SVG_NS,'use');
  use.setAttribute('href',`#ui-${name}`);
  svg.appendChild(use);
  return svg;
}
function setUiIcon(el,name){ if (el) el.replaceChildren(uiIcon(name)); }

const TIME_COACH_KEY='hortus:coach:time-v1';
function dismissCoachTip(){
  const tip=document.getElementById('coachTip'); if (!tip) return;
  tip.classList.add('hidden'); clearTimeout(tip._timer);
}
/* `action` makes the tip itself tappable — a tip that names a thing the
   gardener has never found should be able to take them there, rather than
   asking them to go hunting through a menu from memory. */
/* Every ambient beat is a tour step without an anchor — beat 2 IS the drift
   step, beat 3 the season step, beat 4 the planting list — so while the tour is
   running they would fire the same advice a second time, in a second widget, a
   few pixels away. Observed: placing the first plant during the tour put "Drag
   across the ground… the Drift chip scatters them" in a banner over the garden
   while the tour's own "Plant a drift" callout pointed at the actual chip.

   Suppressed AND marked seen, deliberately: the tour covers this ground better
   (it points), so replaying the banner version afterwards is noise. Only the
   keys the tour really duplicates — the site-photo tips are not part of it, and
   swallowing one of those would lose it for good. */
const TOUR_COVERS=new Set(['first-plant','plant-drag','planting-list']);
function showCoachTip(text,key,action){
  const tip=document.getElementById('coachTip'), txt=document.getElementById('coachTipText');
  if (!tip||!txt||!text) return;
  const storeKey=key?`hortus:coach:${key}-v1`:null;
  const seenAttr=key?`data-coach-${String(key).toLowerCase().replace(/[^a-z0-9-]/g,'-')}`:null;
  if (key && TOUR_COVERS.has(key) && typeof tourRunning==='function' && tourRunning()){
    try{ if (storeKey) localStorage.setItem(storeKey,'1'); }catch(_){ }
    if (seenAttr) tip.setAttribute(seenAttr,'1');
    return;
  }
  try{ if (storeKey&&localStorage.getItem(storeKey)) return; if (storeKey) localStorage.setItem(storeKey,'1'); }
  catch(_){ if (seenAttr&&tip.hasAttribute(seenAttr)) return; }
  if (seenAttr) tip.setAttribute(seenAttr,'1'); txt.textContent=text; tip.classList.remove('hidden');
  tip._action=action||null;
  tip.classList.toggle('actionable',!!action);
  clearTimeout(tip._timer); tip._timer=setTimeout(dismissCoachTip,7500);
}
/* Wired once. The close button lives inside the tip, so it has to be excluded
   or dismissing would also fire the action. */
(function wireCoachTipAction(){
  const tip=document.getElementById('coachTip'); if (!tip) return;
  tip.addEventListener('click',e=>{
    if (e.target.closest('#coachTipClose')) return;
    const act=tip._action; if (!act) return;
    dismissCoachTip(); tip._action=null;
    try{ act(); }catch(err){ if (typeof noteError==='function') noteError(err,'coach-action'); }
  });
})();
function showTimeCoachTip(){
  const tip=document.getElementById('coachTip'), txt=document.getElementById('coachTipText');
  if (!tip || !txt || !game.inGarden) return;
  // the tour's season step says this while pointing at the box — see TOUR_COVERS
  if (typeof tourRunning==='function' && tourRunning()){
    try{ localStorage.setItem(TIME_COACH_KEY,'1'); }catch(_){ tip.dataset.shown='1'; }
    return;
  }
  try{ if (localStorage.getItem(TIME_COACH_KEY)) return;
    localStorage.setItem(TIME_COACH_KEY,'1'); }catch(_){ if (tip.dataset.shown) return; }
  tip.dataset.shown='1';
  const touch=typeof matchMedia==='function' && matchMedia('(pointer: coarse)').matches;
  /* Leads with the payoff rather than the control. This used to fire 900ms
     after entering a garden, where "hold to fast-forward" named a button
     attached to nothing the gardener cared about yet; it is now the third coach
     beat and waits until there is a planting worth watching change. */
  txt.textContent=touch
    ? 'Hold the season box to run the year — your planting will bloom, seed and stand through winter. Pinch to zoom.'
    : 'Hold the season box to run the year — your planting will bloom, seed and stand through winter.';
  tip.classList.remove('hidden');
  clearTimeout(tip._timer); tip._timer=setTimeout(dismissCoachTip,7500);
}

/* ---------- the three coach beats ----------
   Onboarding is three tips fired by DOING, not a tour with a step counter: name
   the core loop on arrival, name the gesture that makes it feel like this app
   once one plant is in, and only then point at the season box — which is the
   whole pitch, and meaningless before there is a planting to watch.

   Each beat is one-shot forever via showCoachTip's own localStorage key. On top
   of that they are ARMED only for a device that saw the first-run offer, so a
   gardener who has been using this for months is not told how to plant. The
   arming is deliberately not "has no gardens": someone who declines the demo
   and starts from scratch is still new and still wants the beats. */
const COACH_ARMED_KEY='hortus:coach:armed';
/* Storage can be unavailable (private mode, blocked cookies) — a real iOS
   cohort. The session fallback keeps the beats working there instead of
   silently disabling onboarding for exactly the users least likely to have
   seen the app before. It also has to match welcomeSeen()'s degraded
   behaviour, or a device gets the first-run prompt and then no beats at all. */
let coachArmedSession=false;
function armCoach(){
  coachArmedSession=true;
  try{ localStorage.setItem(COACH_ARMED_KEY,'1'); }catch(_){ }
}
function coachArmed(){
  if (coachArmedSession) return true;
  try{ return localStorage.getItem(COACH_ARMED_KEY)==='1'; }catch(_){ return false; }
}
/* Settings' "Show tips again". Every beat is one-shot FOREVER via a
   localStorage key, which is right the first time and wrong the second: a
   gardener coming back after a season away, or handing the app to someone else,
   had no way to see the three sentences that explain the core loop.

   It ENUMERATES rather than naming keys, so a tip added later is covered
   without anyone remembering this function exists — the prefix is the contract.
   It then re-ARMS, because the beats are gated on having seen the first-run
   offer and a long-time gardener never did: without that, the button would
   clear six keys and still show nothing, which is the worst kind of setting.
   In-memory state is reset too — the planted counter and the tip element's own
   attribute fallback (the path taken when storage throws). */
const COACH_PREFIX='hortus:coach:';
function resetCoachTips(){
  let n=0;
  try{
    const doomed=[];
    for (let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if (k && k.indexOf(COACH_PREFIX)===0) doomed.push(k);
    }
    doomed.forEach(k=>{ localStorage.removeItem(k); n++; });
  }catch(_){ }
  coachPlanted=0;
  clearTimeout(coachLookTimer); coachLookTimer=null;
  /* The tour rides COACH_PREFIX, so the sweep above already deleted its key —
     but tourSession is the live value whenever storage throws, and a stale one
     would report "done" for a tour whose key is gone. Clearing the step too
     tears down any callout currently on screen. */
  tourSession=null; tourStep=null;
  if (typeof tourRender==='function') tourRender();
  const tip=document.getElementById('coachTip');
  if (tip){
    delete tip.dataset.shown;
    /* The attribute fallback is per-key and there is no attribute list to walk,
       so clear the ones the tips actually set. Storage is the live path; this
       only matters on a device where it throws. */
    ['site-photo-calibrate','site-photo-edit','ready-garden','first-plant','plant-drag','planting-list']
      .forEach(k=>tip.removeAttribute('data-coach-'+k));
    dismissCoachTip();
  }
  armCoach();            // re-arm AFTER the sweep, which deletes the armed key
  return n;
}
const COACH_DRIFT_AT=1, COACH_TIME_AT=5, COACH_LIST_AT=15;
/* A garden that arrives already planted — the demo, or a shared file — is
   something to look at before it is something to edit. */
const COACH_READY_GARDEN=20, COACH_LOOK_MS=45000;
let coachPlanted=0, coachLookTimer=null;

function livePlantCount(){
  let n=0; for (const k in game.plants){ const p=game.plants[k]; if (p && !p.removed) n++; }
  return n;
}
function coachBeatEnter(){
  clearTimeout(coachLookTimer); coachLookTimer=null;
  if (!coachArmed()) return;
  if (livePlantCount()>=COACH_READY_GARDEN){
    /* A finished garden is the one entry where the tour makes sense — it is the
       only one with something already on screen worth pointing at, and every
       step assumes plants to identify and a year worth running.

       The tour STARTS here; it is not offered. It was offered first, riding
       this beat's own `action`, and that was too easy to miss: the tip
       auto-dismisses after 7.5s, it looks exactly like the five other tips that
       are pure prose, and the one thing distinguishing it was an underline. A
       gardener who glanced at the garden for eight seconds — which is what a
       finished garden invites — never saw there was a tour at all.

       Forced is defensible here only because leaving is one tap: every callout
       carries Skip, and taking it never asks again. That is a better trade than
       an offer nobody notices. It still fires once per device (tourFinished
       latches), and only for a device that saw the first-run offer. */
    if (!tourFinished() && !tourRunning() && startTour()) return;
    showCoachTip('This planting is already done — have a look around. Anything here can be moved, replaced or added to.','ready-garden');
    /* Beat 3 is keyed to PLANTING, so a gardener who opens the demo purely to
       look would never meet the seasonal loop — the one thing this app does
       that nothing else does. Time gets them there instead. Only reached when
       the tour did not start, since the tour covers the season at step 3. */
    coachLookTimer=setTimeout(()=>{ coachLookTimer=null;
      if (!tourRunning()) showTimeCoachTip(); }, COACH_LOOK_MS);
  } else {
    // an empty new garden has the start-here checklist, which says this and more
    if (startHereApplies()) return;
    showCoachTip('Pick a plant from the library, then tap the ground to plant it.','first-plant');
  }
}
/* ---------- Start here: a new garden's first steps ----------
   A new garden opened as a plain lawn and one tip about planting, while a real
   design starts from the SITE — which way is north, the house, where the beds
   go — and the tools for all of that sat in the last category of the
   Landscape library, scrolled out of sight. This is the order, once, where it
   can be seen.
   Every step DOES its step rather than describing it (sets north, opens a
   photo, arms the footprint or bed tool with the library open on it), and
   every tick is read off the garden itself — a footprint exists, terrain is
   laid — so there is no progress to fall out of step with. The one exception
   is north, whose default (up) may well be right: confirming it in the north
   dialog is the tick, recorded on game.startHere.north.
   It shows only in a garden with no planting that is not a daily challenge
   (those bring their own brief), and goes the moment the first plant is in —
   that is the list's last step, and a design under way does not need it. The
   ✕ dismisses it for that garden; both facts save with it (blob.start).
   It replaces the empty-garden coach tip, which said step 5 alone. */
const START_STEPS=[
  {id:'north',     title:'Set north',                   hint:'Sun and shade follow it.'},
  {id:'photo',     title:'Trace a site photo',          hint:'Optional: line up an aerial view or a sketch.'},
  {id:'buildings', title:'Draw the house and buildings',hint:'Beds then stop at the walls.'},
  {id:'ground',    title:'Lay out beds and paths',      hint:'Paint them; the edges curve on their own.'},
  {id:'plants',    title:'Choose plants and plant',     hint:'Pick one, then tap or drag the ground.'},
];
function normalizeStartProgress(v){
  if (!v || typeof v!=='object' || Array.isArray(v)) return null;
  return {north:v.north===true, dismissed:v.dismissed===true};
}
/* Asked on every frame (syncStartHere, from updateHUD), and the loop below is
   not the early exit it looks like: a layer map is a dictionary-mode object, and
   `for...in` over one collects ALL of its keys before the first iteration. So
   "return true on the first plant" walked every plant in the garden, every
   frame: measured 15ms a second at 164Hz on a 1,482-plant garden.
   A WITNESS makes the common answer O(1): the last live record found is still
   proof while it is still live in the same map. It is re-read from the map each
   time, so it needs no revision and cannot go stale however the map was written
   (undo, a scheme switch and a load swap the map; an erase tombstones the
   record), and "no planting" is never cached, so it is always a fresh scan. */
let plantingWitness=null;
function gardenHasPlanting(){
  const w=plantingWitness;
  if (w && game[w.layer]===w.map){ const p=w.map[w.key]; if (p && !p.removed) return true; }
  for (const layer of ['plants','bulbs']){
    const map=game[layer];
    for (const k in map){ const p=map[k]; if (p && !p.removed){ plantingWitness={layer,map,key:k}; return true; } }
  }
  plantingWitness=null;
  return false;
}
function startStepDone(id){
  const s=game.startHere||{};
  if (id==='north') return !!s.north || normalizeSiteNorthDeg(game.siteNorthDeg)!==0;
  if (id==='photo') return !!game.underlay;
  if (id==='buildings') return (game.buildings||[]).length>0 || (game.houses||[]).length>0;
  if (id==='ground'){ for (const k in game.terrain){ const t=game.terrain[k]; if (t && !t.removed) return true; } return false; }
  if (id==='plants') return gardenHasPlanting();
  return false;
}
function startHereApplies(){
  return !!(game.inGarden && !game.challenge && !(game.startHere && game.startHere.dismissed) && !gardenHasPlanting());
}
function markStartStep(id){
  if (id!=='north' || !game.inGarden) return;
  game.startHere=Object.assign({north:false,dismissed:false},game.startHere||{},{north:true});
  markModelChanged(); syncStartHere();
}
function dismissStartHere(){
  game.startHere=Object.assign({north:false,dismissed:false},game.startHere||{},{dismissed:true});
  markModelChanged(); syncStartHere();
}
function runStartStep(id){
  /* On a phone the open list is as tall as the ground left above the sheet, so
     a step that says "tap the ground" left nothing to tap: the next tap landed
     on another row of the list. Running a step folds it back to its one line. */
  if (mobileSheetUi() && !startHereCollapsed){ startHereCollapsed=true; syncStartHere(); }
  if (id==='north') openSiteNorthEditor('garden');
  else if (id==='photo') chooseSitePhoto();
  else if (id==='buildings') openLibraryAt('house','building');
  else if (id==='ground') openLibraryAt('landscape','bed');
  else if (id==='plants'){ openLibraryAt(lastCatByGroup.plants||'grasses',null); toast('Pick a plant, then tap or drag the ground.'); }
}
/* Collapsed by default where the canvas is a strip above a sheet (a phone),
   open where it sits beside the library. Per session; the ✕ is what persists. */
let startHereSig='', startHereCollapsed=null;
/* The ticks as last SHOWN, for one garden: a step's check draws in once, on
   the rebuild where it first appears done (.just-done, styles.css), never on a
   rebuild after that. A step done while the list is folded draws in when it
   is next opened. */
let startHereSeen=null;
/* Called from updateHUD, so it must cost nothing when there is nothing to do:
   hidden gardens return on booleans, and a visible list rebuilds only when a
   tick, the collapse or the canvas area moves. */
function syncStartHere(){
  const el=document.getElementById('startHere'); if (!el) return;
  if (!startHereApplies()){
    if (!el.classList.contains('hidden')){
      el.classList.add('hidden'); startHereSig='';
      /* Retired by the first plant (or its ✕), it folds up and away rather
         than vanishing; leaving the garden it simply goes. It is hidden at once
         all the same, so the toast and the hint take its place now. */
      if (game.inGarden) motionOut(el,260);
      setToastFloor(0); reseatActiveToolStatus();
    }
    return;
  }
  if (startHereCollapsed===null) startHereCollapsed=mobileSheetUi();
  const done=START_STEPS.map(s=>startStepDone(s.id));
  const sig=done.map(d=>d?1:0).join('')+'|'+(startHereCollapsed?1:0)+'|'+VW+'x'+VH+'|'+(game.sheetState||'')+'|'+(document.body.className||'');
  if (sig===startHereSig && !el.classList.contains('hidden')) return;
  startHereSig=sig;
  const n=done.filter(Boolean).length;
  const seen=startHereSeen && startHereSeen.id===game.worldId ? startHereSeen : null;
  hudText('startHereCount',`${n} of ${START_STEPS.length}`);
  // folded on a phone the count is all there is to see, so it ticks over instead
  if (seen && n>seen.n && !reducedMotion()) motionOnce(document.getElementById('startHereCount'),'tick',500);
  const toggle=document.getElementById('btnStartHereToggle');
  if (toggle){
    toggle.setAttribute('aria-expanded',startHereCollapsed?'false':'true');
    toggle.onclick=()=>{ startHereCollapsed=!startHereCollapsed; syncStartHere(); };
  }
  const close=document.getElementById('btnStartHereClose'); if (close) close.onclick=dismissStartHere;
  const list=document.getElementById('startHereSteps');
  if (list){
    list.hidden=!!startHereCollapsed;
    list.innerHTML='';
    const shown=!startHereCollapsed;
    START_STEPS.forEach((s,i)=>{
      const li=document.createElement('li'), b=document.createElement('button');
      const fresh=!!(shown && seen && done[i] && !seen.done[i]) && !reducedMotion();
      b.type='button'; b.className='start-step'+(done[i]?' done':'')+(fresh?' just-done':'');
      const check=document.createElement('span'); check.className='start-check'; check.setAttribute('aria-hidden','true');
      const copy=document.createElement('span'); copy.className='start-step-copy';
      const t=document.createElement('b'); t.textContent=s.title;
      const h=document.createElement('small'); h.textContent=s.hint;
      copy.append(t,h); b.append(check,copy);
      b.setAttribute('aria-label',`${s.title}${done[i]?' (done)':''}. ${s.hint}`);
      b.onclick=()=>runStartStep(s.id);
      li.appendChild(b); list.appendChild(li);
    });
    // a folded list records the count only, so the checks it hid draw in on opening
    startHereSeen={id:game.worldId, n, done: shown || !seen ? done.slice() : seen.done};
  }
  motionOutStop(el);   // back (an undo) before its exit had finished
  el.classList.remove('hidden');
  placeStartHere(el);
  /* Folded to its bar on a phone, it stands exactly where a toast appears, and
     "Bluestem selected." printed across "Start here 0 of 5". The toast goes
     under the bar; under an open list it would be halfway down the screen, so
     there it keeps its place. Measured here, on a change, never per frame. */
  setToastFloor(mobileSheetUi() && startHereCollapsed ? (el.offsetTop||0)+(el.offsetHeight||0)+8 : 0);
  reseatActiveToolStatus();
}
function setToastFloor(px){
  const root=document.documentElement; if (!root || !root.style || !root.style.setProperty) return;
  if (px>0) root.style.setProperty('--toast-floor',Math.round(px)+'px'); else root.style.removeProperty('--toast-floor');
}
/* Beside the library, top right of the clear canvas; across the top of the
   strip on a phone. Measured against usableCanvasRect so it clears the rail,
   the top bar and the sheet. */
function placeStartHere(el){
  if (!el.style || typeof usableCanvasRect!=='function') return;
  const safe=usableCanvasRect(), sw=safe.right-safe.left;
  if (mobileSheetUi()){
    el.style.left=Math.round(safe.left)+'px';
    el.style.width=Math.round(Math.min(sw,380))+'px';
  } else {
    const w=Math.min(300,sw);
    el.style.width=Math.round(w)+'px';
    el.style.left=Math.round(safe.right-w)+'px';
  }
  el.style.top=Math.round(safe.top)+'px';
}
/* Called once per successfully placed plant or bulb, from plantFx — the one
   choke point every route funnels through (tap, drag, drift, fill, matrix), and
   one that undo and loading a garden deliberately do not touch. */
/* Is the drag-and-drift tip saying its piece, now or on this planting? The
   toast for a first plant carried the same advice ("try the Drift toggle"), so
   a new gardener's first plant raised a tool hint, a toast and a tip at once,
   two of them saying one thing. The toast leaves it to the tip. */
let coachDriftShownAt=0;
function coachSaysDrift(){
  if (!coachArmed()) return false;
  if (Date.now()-coachDriftShownAt<7500) return true;
  try{ return !localStorage.getItem('hortus:coach:plant-drag-v1'); }catch(_){ return false; }
}
function coachNotePlanting(){
  // plantFx is the one route every planting funnels through, so the tour hangs
  // off it for the same reason the beats do — and BEFORE the armed check, since
  // the tour is opt-in and runs whether or not the ambient beats are armed
  tourNote('plant');
  if (!coachArmed()) return;
  const was=coachPlanted; coachPlanted++;
  if (was<COACH_DRIFT_AT && coachPlanted>=COACH_DRIFT_AT){
    coachDriftShownAt=Date.now();
    showCoachTip('Drag across the ground to plant several at once. The Drift chip scatters them naturally.','plant-drag');
  }
  else if (was<COACH_TIME_AT && coachPlanted>=COACH_TIME_AT)
    showTimeCoachTip();
  else if (was<COACH_LIST_AT && coachPlanted>=COACH_LIST_AT)
    /* The planting list is the thing this app is worth money for — it turns a
       drawing into a nursery order with real quantities — and nothing anywhere
       told anyone it existed. Tapping the tip opens it, because a tip naming a
       buried menu row and then leaving is barely better than silence. */
    showCoachTip('Your planting list turns this into a nursery order with real quantities. Tap to see it.',
      'planting-list', ()=>{ if (typeof openExport==='function') openExport(); });
}
/* ---------- the controls tour ----------
   The beats above are ambient: they fire when you happen to do a thing, and
   they name what you just did. They cannot answer "where is that", because a
   centred banner at top:116px points at nothing — and in the DEMO garden most
   of them never run at all. Beats 2 and 4 are gated on planting, and
   coachBeatEnter deliberately steers a finished garden AWAY from planting
   ("have a look around"), so the shop window ships with two sentences, neither
   of which names a control.

   So this is the explicit, opt-in half: a short chain of callouts ANCHORED to
   the real element, offered once on entering a garden that is already planted.
   Three rules keep it from becoming the tour this file's header argues against.

   It advances on DOING, never on a Next button — every step names a gesture and
   waits for it, so a step cannot be completed without learning it. It is ALWAYS
   skippable and never modal: no scrim, no focus trap, no blocked input, because
   a scrim over the garden would hide the thing being explained, which is the
   mistake the centred tip already makes. And it is SHORT — seven steps that
   stop at the payoff, leaving Select, Ruler, Pick, Grade, Site, schemes and
   rotation to toolGuide(), which already names each one the moment it is armed.
   The tour's whole job is getting you to arm a tool the first time.

   `hortus:coach:tour` rides the coach prefix on purpose, so Settings' "Show
   tips again" replays it without having to name it (see resetCoachTips). */
const TOUR_KEY=COACH_PREFIX+'tour';
const TOUR_DONE='done';
/* Storage can be unavailable — the same private-mode cohort welcomeSeen() and
   coachArmed() both degrade for. Memory is the live value there, so the tour
   runs once per launch rather than never. */
let tourStep=null, tourSession=null;

/* The steps. A PURE description — the anchor, the words, and the one event that
   completes each — with tourRender() a thin loop over it: exactly the split
   settingsSections() uses, and for the same reason. The test sandbox has no
   selector engine and no layout, so a test that counted rendered callouts would
   pass without testing anything. The table and its predicates are where the
   behaviour lives, and those run headless.

     on      the event that completes the step. tourNote(evt) is called from the
             one choke point for each — the discipline coachNotePlanting follows
             by counting from plantFx rather than from five call sites.
     anchor  candidate selectors, first VISIBLE one wins. Several controls move
             between tiers (the zoom pill becomes the View Tools menu on a
             phone), so a single selector would leave a step pointing at
             display:none on one of them.
     sheet   the sheet state the step needs on SHEET. Steps 1-3 explain the
             garden and need it out of the way; 4-6 point INTO the library. Get
             this wrong and half the tour anchors to hidden elements on a phone
             — which is exactly what the measured 375x812 first screen is: the
             sheet opens at full, and the garden, the rail and every tool are
             behind it.
     skip    optional: drop the step where it cannot apply. */
function tourSteps(){
  const sheetUi=typeof mobileSheetUi==='function' && mobileSheetUi();
  const steps=[
    {id:'sheet', on:'sheet', sheet:null,
     anchor:['#btnSheetDown','#sheetHandle'],
     title:'Your garden is under here',
     body:'Tap the chevron — the plant library slides down and gives the garden back.',
     /* The one step that is not about a tool, and the only one dropped
        wholesale: on the dock the library sits BESIDE the garden rather than on
        top of it, so there is nothing in the way to explain. */
     skip:()=>!sheetUi,
     /* And on a phone it only earns its place when the library really is over
        the garden. A garden opens at `half` (game.sheetState's default, and
        nothing on the entry path changes it), so asking this on entry describes
        a screen the gardener is not looking at — it also spends the opening
        beat and starts the counter at "2 of 8". The state is genuinely
        reachable, though (drilling into a species group sets full, and the
        sheet can be dragged there), so the step stands aside rather than being
        deleted. Read once, when startTour freezes the plan. */
     satisfied:()=>typeof normalizedSheetState!=='function'
       || normalizedSheetState(game.sheetState)!=='full'},
    {id:'look', on:'look', sheet:'collapsed',
     anchor:['#zoomPill','#btnViewTools'],
     title:'Move around',
     body:'Drag the garden to move it. Two fingers or the scroll wheel zoom; Fit frames the whole plot.'},
    {id:'identify', on:'identify', sheet:'collapsed',
     anchor:['[data-tour="hand"]'],
     title:'What is that one?',
     /* The highest-value undiscovered gesture in the app: the demo holds 21
        species and inspectPlantAt returns a full card for every one of them —
        name, latin, blurb, mature size — with nothing anywhere saying so. */
     body:'With the Hand, tap any plant to find out what it is.'},
    {id:'season', on:'season', sheet:'collapsed',
     anchor:['#btnSeasonBox'],
     title:'Run the year',
     /* The pitch — and it used to sit behind planting five things, so the one
        thing this app does that nothing else does was gated behind a chore. In
        a garden that already holds 323 plants there is nothing to wait for.
        Completes on the season actually TURNING (see maybeStartSeasonFade), so
        the copy has to say what to hold for — it used to complete the instant
        the 360ms hold threshold passed, which took the callout away before
        anything on screen had moved. */
     body:()=>game.ffActive
       ? 'Keep holding — watch the planting change as the season turns.'
       : 'Press and hold this until the season changes. The planting blooms, seeds, and stands through winter.'},
    {id:'plant', on:'plant', sheet:'half',
     anchor:['[data-tour="plant"]'],
     title:'Add something',
     /* "Add to it", never "plant a garden": the first-run offer already
        promised this is a copy that cannot be spoiled, and naming undo in the
        same breath is what converts a looker into an editor. */
     body:'Pick a plant from the library, then tap the ground. Undo takes back anything.'},
    {id:'drift', on:'drift', sheet:'half',
     anchor:['[data-tour="drift"]','#brushBar','[data-tour="plant"]'],
     title:'Plant a drift',
     /* The old wording — "drag to plant several at once" — described the wrong
        gesture and undersold the feature. With Drift armed a SINGLE tap runs
        stampDrift, which places driftCount() plants (9 at 6in spacing down to 3
        at 30in) in a shuffled cluster around the tapped tile. Dragging is a
        bigger sweep, not the price of admission.

        Two-part instruction, so it tracks which part is done. Arming the chip
        used to COMPLETE this step, which is the bug that made the tour feel
        like it was running ahead of the gardener: it moved on the moment Drift
        was switched on, having never shown them a drift. Now the chip is only
        the setup and the step waits for a cluster to land — so the copy has to
        acknowledge the switch, or it reads as though the tap did nothing. */
     body:()=>game.drift
       ? 'Drift is on. Now tap open ground once — a whole cluster of three to nine goes in, scattered the way they would seed themselves.'
       : 'Turn on Drift, then one tap plants a whole cluster — three to nine, scattered the way they would seed themselves.',
     /* The Drift chip lives in the brush bar, and the brush bar is hidden
        outright unless a placement tool is armed — so a gardener who reached
        this step without a plant on the brush (skipped ahead, or armed Hand in
        between) got a running tour with no callout and no way forward. The step
        prepares its own surface, exactly as `sheet` does one field up, and it is
        only ever called when the anchor is genuinely missing. Arming the plant
        brush is also what step 4 just asked for, so this restores the expected
        state rather than surprising anyone. */
     arm:()=>{ if (typeof armPlantToolFromRail==='function') armPlantToolFromRail(false); }},
    {id:'landscape', on:'landscape', sheet:'half',
     anchor:['.catalog-mode'],
     title:'The other half',
     /* Reads as a filter and is actually a door. Nobody finds it. Every other
        step names the gesture that completes it; this one stated a fact and
        left the gardener to guess that switching was the way on. */
     body:'Tap Landscape — the paths, beds, fences, walls and furniture live there.'},
    {id:'list', on:'list', sheet:null,
     anchor:['#btnMenu'],
     title:'Turn it into an order',
     body:'Open the Menu and tap Planting list — every species counted into real nursery quantities.'},
  ];
  return steps.filter(s=>!(s.skip&&s.skip()));
}

/* ---------- the run ----------
   startTour FREEZES the step list for the whole run (`tourPlan`), and the saved
   position is a step ID rather than an index. Both are fixes for the same class
   of bug: tourSteps() is a live function of the tier and of what the step can
   apply to, and it is recomputed on every call — so with an index into a
   recomputed list, anything that changed the list mid-run renumbered the tour
   underneath the gardener. Rotating a tablet across the SHEET/DOCK boundary
   does exactly that: the sheet step appears or vanishes and every later step
   shifts by one, silently moving them a step forward or back.

   Freezing also makes it safe to drop steps that are already satisfied when the
   tour starts, which is what `satisfied` is for. That matters most for the very
   first step: a garden opens with the sheet at `half`, not `full`, so on a
   phone "your garden is under here" is usually a lie, and asking it anyway both
   wastes the opening beat and starts the counter at "2 of 8". It is not deleted
   outright because the state it describes is genuinely reachable — drilling
   into a species group sets the sheet to full, and the gardener can drag it
   there — so the step stays and simply stands aside when it does not apply. */
let tourPlan=null;
function tourStored(){
  if (tourSession!=null) return tourSession;
  try{ return localStorage.getItem(TOUR_KEY); }catch(_){ return null; }
}
function tourSave(v){
  tourSession=v;
  try{ localStorage.setItem(TOUR_KEY,v); }catch(_){ }
}
/* A step whose instruction has two parts resolves its body live, so it can
   say which part is done. Without that, turning Drift on looked like a
   no-op: the step no longer completes there (a cluster has to land), so an
   unchanged sentence reads as the tap having been ignored. */
function tourBody(step){
  if (!step) return '';
  return typeof step.body==='function' ? step.body() : step.body;
}
function tourRunning(){ return tourStep!=null; }
function tourFinished(){ return tourStored()===TOUR_DONE; }
function tourCurrent(){
  if (tourStep==null || !tourPlan) return null;
  return tourPlan[tourStep]||null;
}
// what the callout shows as "3 of 7" — the frozen plan, not the live table
function tourProgress(){
  if (tourStep==null || !tourPlan) return null;
  return {at:tourStep+1, of:tourPlan.length};
}

/* Resume at the stored step rather than restarting — the difference between an
   aid and a punishment for reloading. Resolved by ID, so a plan that came out
   different (a rotated tablet, a step that no longer applies) lands the
   gardener on the same STEP rather than on whatever now sits at that number. */
function startTour(){
  const plan=tourSteps().filter(s=>!(s.satisfied&&s.satisfied()));
  if (!plan.length) return false;
  tourPlan=plan;
  const at=plan.findIndex(s=>s.id===tourStored());
  tourStep=at>0 ? at : 0;
  dismissCoachTip();                       // one voice at a time
  tourSave(tourPlan[tourStep].id);
  tourRender();
  return true;
}
function endTour(complete){
  const was=tourStep;
  tourStep=null; tourPlan=null;
  if (complete!==false) tourSave(TOUR_DONE);
  tourRender();
  return was;
}
function tourAdvance(){
  if (tourStep==null || !tourPlan) return;
  if (tourStep+1>=tourPlan.length){
    endTour(true);
    if (typeof toast==='function') toast('That is the tour. Every other tool names itself when you arm it.');
    return;
  }
  tourStep++;
  tourSave(tourPlan[tourStep].id);
  tourRender();
}
/* The one entry point the rest of the app calls. Doing a LATER step's gesture
   advances PAST it rather than being ignored: someone who reaches for the
   season box during the camera step has already learned the camera step, and a
   tour that insists on its own order is a tour people quit. An EARLIER step's
   gesture is ignored, or wandering back to pan the camera would rewind them. */
function tourNote(evt){
  if (tourStep==null || !tourPlan) return false;
  const at=tourPlan.findIndex(s=>s.on===evt);
  if (at<0 || at<tourStep) return false;
  tourStep=at;
  tourAdvance();
  return true;
}

/* ---------- the callout ----------
   Anchoring is the whole point of this half of the onboarding, and the app
   already knows how: anchorPopover() measures the anchor's rect, flips above or
   below when there is no room, and clamps into usableCanvasRect() so a callout
   cannot land under the docked library or off a phone. It is reused verbatim
   rather than reimplemented — the layer menu, the view tools and the discovery
   source menu all pin themselves that way, and a second copy of that arithmetic
   would drift from the tier rules the first one respects.

   Deliberately NOT a modal: no scrim, no focus trap, no inert background. Every
   step is completed by using the app, so anything blocking input would block
   the only way forward. The ring on the target is the whole pointing
   affordance — a dimming overlay would hide the garden the step is about. */
const TOUR_TARGET_CLASS='tour-target';
let tourArming=false;   // re-entry guard: step.arm() rebuilds the tray, which renders
function tourClearTarget(){
  const prev=document.querySelector('.'+TOUR_TARGET_CLASS);
  if (prev) prev.classList.remove(TOUR_TARGET_CLASS);
  const halo=document.getElementById('tourHalo');
  if (halo) halo.remove();
}
/* Lay the emphasis ring over the target's rect. A separate fixed element, not a
   pseudo-element on the target: the targets' own pseudo-elements are spoken for
   (.season-box::after is the hold-to-fast-forward sweep), and keeping it apart
   is also what lets the pulse animate transform/opacity on its own compositor
   layer instead of repainting chrome over the garden every frame. */
/* The halo is KEPT from step to step (and from one re-pin to the next), so it
   can travel to the next control with the callout (tourGlide) and its pulse
   runs on rather than starting over at every render. */
function tourPlaceHalo(anchor,hold){
  const prev=document.getElementById('tourHalo');
  const r=anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
  if (!r || (!r.width && !r.height)){ if (prev) prev.remove(); return null; }   // headless, or mid-rebuild
  const from=tourGlideFrom(prev);
  const halo=prev||document.createElement('div');
  halo.id='tourHalo';
  halo.setAttribute('aria-hidden','true');
  const pad=5;
  halo.style.left=Math.round(r.left-pad)+'px';
  halo.style.top=Math.round(r.top-pad)+'px';
  halo.style.width=Math.round(r.width+pad*2)+'px';
  halo.style.height=Math.round(r.height+pad*2)+'px';
  /* Follow the target's own corner radius where it has one, so ringing a
     capsule (the zoom pill) does not draw a rectangle around it. */
  const cs=typeof getComputedStyle==='function' ? getComputedStyle(anchor) : null;
  const br=cs && cs.borderRadius;
  halo.style.borderRadius=(br && br!=='0px' && br!=='') ? `calc(${br.split(' ')[0]} + ${pad}px)` : '';
  if (!prev) document.body.appendChild(halo);
  tourGlide(halo,from,true,hold);
  return halo;
}
/* The callout and its halo GO to the next step's control instead of jumping
   there: a FLIP on transform. Each is laid out at its new place, put back by a
   transform to where it was on screen, and the transform is let go of over
   --motion-view. Where it was: at rest, its own left/top (and size), which is
   no layout read, since tourRender runs on every rail refresh while the tour
   is up; in flight, read off the screen (getBoundingClientRect includes the
   transform), so a re-pin while it is still going (tourRepin, two frames and
   240ms on; the sheet's FLIP moving the control under it) carries on from
   where it has got to rather than jumping back. A render that lands it where
   it is already heading changes nothing, so the glide is not restarted by the
   re-pins that find the layout settled. Starting one costs a style flush and
   no layout: where it is going is the style just written.

   `hold`: a step that drives the library to another state places the callout
   against a sheet still on its way (applySheetState's FLIP), and the re-pin
   then moves it again, so gliding to each place in turn sent it down and back
   up. While the sheet travels (TOUR_HOLD_MS) the callout and halo are held
   where they are on screen, by the same transform, and glide once it has
   landed (tourHoldTimer renders again, whatever tourRepin is doing).

   The halo also takes the old control's SIZE back (scale, about its centre),
   and lets go of it with the move. The scale is held to a quarter and four
   times, wider than any two controls the tour rings (the season box is under
   three rail buttons): a tighter clamp drew a held ring at the wrong size, and
   a ring scaled that far is thick at the start of a glide only. Transform only: the
   halo sits over the garden canvas, and its size changing as a width would be
   a repaint of chrome over it on every frame. */
const TOUR_HOLD_MS=220;
let tourHoldUntil=0, tourHoldTimer=0;
function tourStyleBox(el){
  const st=el.style, l=parseFloat(st.left), t=parseFloat(st.top);
  return Number.isFinite(l) && Number.isFinite(t)
    ? {left:l, top:t, width:parseFloat(st.width)||0, height:parseFloat(st.height)||0} : null;
}
function tourGlideFrom(el){
  if (!el || !el.isConnected || !el.style) return null;
  if (!(el._glideUntil>performance.now())){ const b=tourStyleBox(el); if (b) return b; }
  if (!el.getBoundingClientRect) return null;
  const r=el.getBoundingClientRect();
  return (r.width || r.height) ? {left:r.left, top:r.top, width:r.width, height:r.height} : null;
}
function tourGlide(el,from,morph,hold){
  if (!el || !el.style) return;
  const st=el.style, at=[st.left,st.top,st.width,st.height].join('|');
  if (el._glideAt===at) return;               // already there, or on its way there
  el._glideAt=hold ? null : at;               // held: the render that lets go has to move it
  st.transition='none'; st.transform='';
  el._glideUntil=0;                           // at rest where its style says, until a glide or a hold starts
  const to=from && !reducedMotion() ? tourStyleBox(el) : null;
  if (!to) return;
  let dx=from.left-to.left, dy=from.top-to.top, sx=1, sy=1;
  if (morph){
    if (!(to.width>0 && to.height>0 && from.width>0 && from.height>0)) return;
    const k=v=>Math.max(0.25,Math.min(4,v));
    sx=k(from.width/to.width); sy=k(from.height/to.height);
    dx=(from.left+from.width/2)-(to.left+to.width/2);
    dy=(from.top+from.height/2)-(to.top+to.height/2);
  }
  if (Math.abs(dx)<1 && Math.abs(dy)<1 && Math.abs(sx-1)<0.02 && Math.abs(sy-1)<0.02) return;
  st.transform=`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`+(morph?` scale(${sx.toFixed(3)},${sy.toFixed(3)})`:'');
  if (hold){ el._glideUntil=Infinity; return; }   // stays where it was, read off the screen next time
  if (typeof getComputedStyle==='function') getComputedStyle(el).transform;   // the start, committed (a style flush)
  st.transition='transform var(--motion-view) var(--ease-emphasized)';
  st.transform='';
  el._glideUntil=performance.now()+VIEW_SLIDE_MS+40;
}
/* First VISIBLE candidate wins. visibleEl() is the same display check
   syncTopTools uses to decide whether the top bar or the compact View Tools
   menu is on screen, so the tour and the chrome agree about which tier is up. */
/* visibleEl() alone is not enough here. It asks `display!=='none'`, which is the
   right question for the tier swaps it was written for (the zoom pill really is
   display:none on a phone) and the wrong one for a control inside a CLOSED
   container: the Drift chip in a minimised library has a display, an offset
   parent and a box of 0x0. That resolved as the anchor, so the halo could not
   be drawn and anchorPopover pinned the callout to a zero rect in the top-left
   corner, over the season box. A control with no box cannot be pointed at.
   Zero-size also covers the mid-rebuild case for free. */
function tourAnchorVisible(el){
  if (!el) return false;
  if (typeof visibleEl==='function' && !visibleEl(el)) return false;
  if (!el.getBoundingClientRect) return true;          // headless: no geometry to judge
  const r=el.getBoundingClientRect();
  return !!(r.width || r.height) || !hasLayout();
}
/* The sandbox returns an all-zero rect for everything, so a size test there
   would reject every anchor and the tour would never render at all. Ask once
   whether rects mean anything in this environment. */
function hasLayout(){
  if (typeof document==='undefined' || !document.body || !document.body.getBoundingClientRect) return false;
  const r=document.body.getBoundingClientRect();
  return !!(r.width || r.height);
}
function tourAnchorEl(step){
  if (!step || !step.anchor) return null;
  for (const sel of step.anchor){
    let el=null;
    try{ el=document.querySelector(sel); }catch(_){ }
    if (tourAnchorVisible(el)) return el;
  }
  return null;
}
/* Re-pin after a layout that is still moving. Two frames then a timeout past
   --motion-panel: the rAF pair is the idiom sizeCanvas already uses for the
   same reason, and the timeout covers the sheet's own transition, which is
   longer than a frame. `tourRepinning` keeps a burst to one in flight —
   tourRender is called from several places and each would otherwise queue its
   own — and every re-entry is an ordinary render, so a settled layout simply
   re-pins to the same place and stops. */
let tourRepinning=false;
function tourRepin(){
  if (tourRepinning) return;
  tourRepinning=true;
  const again=()=>{ tourRepinning=false; if (tourRunning()) tourRender(); };
  if (typeof requestAnimationFrame==='function')
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ tourRepinning=false; if (tourRunning()) tourRender(); }));
  setTimeout(again,240);
}
function tourRender(){
  const old=document.getElementById('tourPop');
  const step=tourCurrent();
  /* Every step points at a control that only exists inside a garden, so quitting
     to the menu has to take the callout with it — otherwise it follows the
     gardener onto the title screen and rings whatever happens to share a
     selector there. The tour is not ENDED, only hidden: the step is already
     saved, so re-entering a garden picks it up exactly where it was left. */
  if (!step || !game.inGarden){ if (old) old.remove(); tourClearTarget(); return; }
  /* Put the library where the step can be seen BEFORE resolving the anchor.
     `sheet` names the state the step wants, and the two tiers read it
     differently because the library means different things on them.

     On SHEET it is literal: the library sits ON the garden, so a step about the
     canvas needs it collapsed and a step about a plant card needs it open.

     On DOCK it only has to be OPEN or not — there is no half — and it sits
     BESIDE the garden rather than over it, so a canvas step must not close it
     (that would be gratuitous, and it is where the gardener was reading). This
     gate used to be `mobileSheetUi()` only, which meant DOCK never opened it
     at all: with the library minimised to its launcher, steps 5-7 anchored to
     controls that still had a display but a 0x0 box, and the callout pinned
     itself to the top-left corner over the season box. */
  if (step.sheet && typeof normalizedSheetState==='function' && typeof setSheetState==='function'){
    const sheetUi=typeof mobileSheetUi==='function' && mobileSheetUi();
    const now=normalizedSheetState(game.sheetState);
    let drove=false;
    if (sheetUi){ if (now!==step.sheet){ setSheetState(step.sheet); drove=true; } }
    else if (step.sheet!=='collapsed' && now==='collapsed'){ setSheetState('full'); drove=true; }
    /* Opening the library is an ANIMATION (applySheetState runs a measured
       FLIP), so the rect a few lines below is mid-flight — the halo landed on
       where the Drift chip was passing through rather than where it came to
       rest. Re-pin once it settles. */
    if (drove){
      tourRepin();
      tourHoldUntil=performance.now()+TOUR_HOLD_MS;
      clearTimeout(tourHoldTimer);
      tourHoldTimer=setTimeout(()=>{ tourHoldUntil=0; if (tourRunning()) tourRender(); },TOUR_HOLD_MS+20);
    }
  }
  let anchor=tourAnchorEl(step);
  /* A step that can put its own control on screen gets one chance to, and only
     when the control is actually missing — calling it every render would fight
     whatever the gardener is doing. It re-enters tourRender through the tray
     rebuild, so the guard also stops that recursing.

     Keyed on the PREFERRED anchor, not on having found any: the later
     candidates are the safety net for when arming fails, and testing the whole
     list meant the net always caught first and `arm` never ran at all — the
     drift step settled for ringing the Plant button rather than revealing the
     Drift chip it is actually about. */
  if (!tourAnchorEl({anchor:step.anchor.slice(0,1)}) && step.arm && !tourArming){
    tourArming=true;
    try{ step.arm(); }catch(err){ if (typeof noteError==='function') noteError(err,'tour-arm'); }
    finally{ tourArming=false; }
    anchor=tourAnchorEl(step);
  }
  /* Still nothing means the control genuinely is not on screen — a tier changed
     under us, or a rebuild is mid-flight. Drop the callout rather than pinning
     it to the corner and pointing at nothing; the next refreshCanvasTools will
     bring it back. The step is NOT skipped: losing sight of a control is not
     the same as having learned it. */
  if (!anchor){ if (old) old.remove(); tourClearTarget(); return; }

  const prog=tourProgress();
  const from=tourGlideFrom(old);    // where the callout is on screen now, mid-glide or not
  const pop=old||document.createElement('div');
  pop.id='tourPop';
  pop.className='tour-pop';
  pop.setAttribute('role','status');
  pop.setAttribute('aria-live','polite');
  pop.replaceChildren();

  const head=document.createElement('div'); head.className='tour-head';
  const h=document.createElement('b'); h.textContent=step.title;
  const count=document.createElement('span'); count.className='tour-count';
  count.textContent=`${prog.at} of ${prog.of}`;
  head.append(h,count);
  const body=document.createElement('p'); body.textContent=tourBody(step);
  const foot=document.createElement('div'); foot.className='tour-foot';
  const skip=document.createElement('button'); skip.type='button'; skip.className='tour-skip';
  skip.textContent='Skip tour';
  skip.onclick=()=>{ endTour(true); toast('Tour closed. Settings can replay it.'); };
  /* An explicit way past a step you cannot perform right now — a trackpad with
     no pinch, a control the tier moved. Without it a tour that waits for one
     gesture is a tour that can strand someone on step 2. */
  const next=document.createElement('button'); next.type='button'; next.className='tour-next';
  next.textContent=prog.at>=prog.of?'Done':'Next';
  next.onclick=()=>tourAdvance();
  foot.append(skip,next);
  pop.append(head,body,foot);

  const prevTarget=document.querySelector('.'+TOUR_TARGET_CLASS);
  if (prevTarget && prevTarget!==anchor) prevTarget.classList.remove(TOUR_TARGET_CLASS);
  anchor.classList.add(TOUR_TARGET_CLASS);
  const hold=performance.now()<tourHoldUntil;
  tourPlaceHalo(anchor,hold);
  /* `keep`: the callout is not appended again, which would drop a glide in
     flight. It was appended at every render, which kept it last in the body and
     so above the other z-index:40 popovers; 41 keeps it there without that. */
  if (typeof anchorPopover==='function') anchorPopover(pop,anchor,true);
  else if (!pop.isConnected) document.body.appendChild(pop);
  if (pop.style) pop.style.zIndex='41';
  tourGlide(pop,from,false,hold);
}

/* The three per-device preference buttons that used to live in the garden menu
   — Appearance, Haptic feedback, Left-handed layout — moved to the settings
   screen, and their label-syncing helpers went with them: a settings row
   renders its own state from the preference every time the screen opens, so
   there is nothing left to keep in sync. themeLabel() (core.js) survives
   because the settings row still reads it. */
/* ---------- plant roles ----------
   Designer mode uses roles to push the right plants forward for the
   chosen garden style. Roles are computed from the plant data so the
   species file stays focused on botany; explicit PLANTS[k].roles can be
   added later for finer curation. */
const DESIGN_STYLE_LABELS={
  any:'Any garden',
  cottage:'Cottage',
  prairie:'Prairie / Meadow',
  butterfly:'Pollinator',
  shade:'Shade / Woodland',
  japanese:'Japanese',
  chinese:'Chinese',
  mediterranean:'Mediterranean',
  modern:'Modern',
  gravel:'Gravel / Rock',
  formal:'Formal',
  coastal:'Coastal',
  rain:'Rain garden',
};
const ROLE_LABELS={
  architectural:'Architectural',
  aromatic:'Aromatic',
  block:'Block planting',
  bulbLayer:'Bulb layer',
  canopy:'Canopy',
  coastal:'Coastal',
  cottage:'Cottage',
  deerOk:'Deer-resistant',
  dry:'Dry garden',
  dune:'Dunes',
  early:'Early season',
  evergreen:'Evergreen',
  late:'Late season',
  fern:'Fern layer',
  flower:'Flower color',
  formal:'Formal',
  fruit:'Fruit tree',
  gravel:'Gravel garden',
  groundcover:'Groundcover',
  hedge:'Hedge',
  host:'Host plant',
  hydrangea:'Hydrangea',
  chinese:'Chinese',
  japanese:'Japanese',
  matrix:'Matrix',
  mediterranean:'Mediterranean',
  modern:'Modern',
  movement:'Movement',
  native:'Native origin',
  naturalistic:'Naturalistic',
  nectar:'Nectar',
  nut:'Nut crop',
  orchard:'Orchard',
  pollinator:'Pollinator',
  prairie:'Prairie',
  rabbitOk:'Rabbit-resistant',
  rain:'Rain garden',
  romantic:'Romantic',
  squirrelOk:'Squirrel-resistant bulb',
  seasonal:'Seasonal color',
  seedhead:'Seedheads',
  shade:'Shade',
  silver:'Silver foliage',
  structure:'Structure',
  water:'Water plants',
  wet:'Moist soil',
  wind:'Wind tolerant',
  winter:'Winter interest',
  woodland:'Woodland',
};
const ROLE_DISPLAY_ORDER=[
  'orchard','fruit','nut','prairie','matrix','pollinator','nectar','host','shade','woodland','groundcover',
  'structure','hedge','evergreen','architectural','modern','formal','japanese','chinese',
  'cottage','romantic','bulbLayer','early','dry','gravel','mediterranean',
  'coastal','dune','wind','winter','seedhead','native','flower','seasonal','rain','water','wet',
  'fern','hydrangea','aromatic','silver','movement','canopy','block',
  'late','deerOk','rabbitOk','squirrelOk'
];
const STYLE_ROLE_WEIGHTS={
  cottage:{cottage:9,romantic:5,flower:4,pollinator:3,bulbLayer:3,hydrangea:4,seasonal:2,shade:1},
  prairie:{prairie:9,native:4,matrix:5,naturalistic:4,pollinator:3,winter:3,seedhead:3,dry:1,movement:1},
  butterfly:{pollinator:9,nectar:6,host:6,flower:4,native:3,early:2,seasonal:1},
  shade:{shade:9,woodland:7,groundcover:4,fern:5,early:2,wet:2,structure:1,canopy:1},
  japanese:{japanese:10,structure:5,evergreen:4,shade:3,formal:2,canopy:2,groundcover:1},
  chinese:{chinese:10,winter:3,structure:2,evergreen:2,water:1,canopy:1},
  mediterranean:{mediterranean:9,dry:6,aromatic:4,silver:4,architectural:3,gravel:2},
  modern:{modern:9,architectural:6,structure:5,block:5,matrix:3,winter:3,formal:2,seedhead:2},
  gravel:{gravel:9,dry:6,architectural:4,silver:3,matrix:2,mediterranean:2},
  formal:{formal:10,hedge:8,evergreen:5,structure:5,block:3,bulbLayer:2,architectural:1},
  coastal:{coastal:9,wind:6,matrix:3,dry:2,groundcover:1,movement:1},
  rain:{rain:9,wet:4,native:4,prairie:3,pollinator:3,matrix:2,naturalistic:1,seedhead:1,structure:1},
};
const STYLE_RECOMMEND_MIN={
  cottage:9,
  prairie:12,
  butterfly:14,
  shade:10,
  japanese:10,
  chinese:10,
  mediterranean:10,
  modern:10,
  gravel:10,
  formal:10,
  coastal:10,
  rain:10,
};
/* What the rain garden lists name (0.9.132), by the continent whose gardens a list describes.
   Thirteen lists were read: extension services, botanic gardens, state agencies and the RHS.
   A plant is here where two lists from its continent name it for the basin or the moist slope,
   or one puts it in the wet bottom and its own record already says moist soil. Lists, zones and
   every vote are in docs/plant-data/rain-sources.json. The continent matters: the RHS names
   yellow flag, pendulous sedge, bugle and miscanthus, all of which escape in North America. */
const RAIN_GARDEN_KEYS={
  'north-america':new Set(['americanelder','americansweetflag','arrowhead','arrowwood','awlfruitedsedge','babyjoe','baldcypress',
    'bigbluestem','bluebells','blueflagiris','bluemistflower','bottlebrushgrass','bristlysedge','broomsedgecarex','buttonbush',
    'coastaljoepye',
    'canadawildrye','cardinallobelia','chokeberry','cinnamonfern','cranberrybush','culvers','easternbluestar','falsesunflower',
    'filipendula','foamflower','foxsedge','fringedsedge','goldenalexander','goldenragwort','grayssedge','greatbluelobelia',
    'helenium','indiangrass','inkberry','interruptedfern','jackinthepulpit','joepye','lakesedge','liatrispycnostachya',
    'liatrisspicata','marshfern','marshmarigold','monarda','monkeyflower','newengland','northernblueflag','northernseaoats',
    'obedientplant','ostrichfern','palmsedge','penstemon','pickerelweed','porcupinesedge','prairiecordgrass','prairiedock',
    'prairieironweed','redbud','redmaple','redtwig','riverbirch','riverbirchmulti','royalfern','rudbeckiatriloba',
    'scarletbeebalm','sensitivefern','softrush','softstembulrush','spicebush','spottedjoepye','summersweet','swampmilkweed','swamprosemallow',
    'swampwhiteoak','sweetbaymagnolia','sweetjoepye','switchgrass','tussocksedge','virginiamountainmint','virginiasweetspire',
    'virginiawaterleaf','waterblueflag','whiteturtlehead','wildgeranium','willowamsonia','winterberry','woodlandphlox',
    'yauponholly','zigzaggoldenrod']),
  europe:new Set(['bugle','callalily','cardinallobelia','miscanthus','siberianiris','softrush','weepingsedge','yellowflag']),
};
/* What a Chinese garden is planted with (0.9.205), from two sources. Wikipedia's
   "Chinese garden" names the plants the scholar gardens gave meanings to: pine,
   bamboo and the winter plum, peach, pear, apricot, pomegranate, willow, peony,
   lotus, orchid and chrysanthemum. Lan Su Chinese Garden in Portland names what it
   plants in its seasonal guides: lacebark and Japanese white pine, bamboo, the
   plum, wintersweet, winter jasmine, heavenly bamboo, loquat, camellia, saucer
   magnolia, tree peony, wisteria, barrenwort, bergenia, forsythia, star jasmine,
   lilyturf, lotus, water lily, crape myrtle and osmanthus. Yulan magnolia is a
   Chinese temple-garden tree (Wikipedia's "Magnolia denudata"). Where a source
   names a genus, the plants here are the catalog's of that genus that grow in
   China or are bred from its plants. Every plant and its source:
   docs/plant-data/chinese-sources.json. */
const CHINESE_GARDEN_KEYS=new Set([
  'lacebarkpine','japanesewhitepine','bamboo','blackbamboo','umbrellabamboo','greenpandabamboo',
  'prunusmume','peach','apricot','asianpear','pomegranate','loquat','weepingwillow',
  'sacredlotus','hardywaterlily','peony','treepeony','chrysanthemum','bletilla',
  'sweetolive','wintersweet','winterjasmine','nandina','chinesewisteria','crapemyrtle',
  'japanesecamellia','saucermagnolia','yulanmagnolia','barrenwort','bergenia','forsythia',
  'starjasmine','liriope',
]);
const ROLE_CACHE={};
const SEDGE_GROUNDCOVER_IN=18;
/* A grass, a sedge, a rush or a catkin tree has an authored "bloom" colour and nothing
   for a butterfly to visit. A plant that is an exception says so in its own roles. */
function windPollinated(P){
  return P.type==='grass' || P.type==='sedge' || P.form==='emergent' || !!(P.look&&P.look.bloomStyle==='catkin');
}
// a cycad, a palm, an agave, an ocotillo: not a meadow plant and not a cottage one
const FRONDS_AND_SPINES=new Set(['agave','cycad','fanpalm','palm','ocotillo']);
function frondOrSpine(P){ return FRONDS_AND_SPINES.has(P.form) || !!(P.look&&P.look.twigCanopy); }
/* A sedge recorded on prairie or meadow belongs to open ground even where it also takes
   part shade. Fox Sedge is sun:'part' so that a canopy does not stunt it, not because
   anyone plants it as a woodland sedge. */
function sedgeOpenGround(P){
  return P.type==='sedge' && (P.sun==='full' || (P.roles||[]).includes('prairie'));
}
function hasSeasonProp(P,prop){
  return Object.values(P.sea||{}).some(s=>s && s[prop]);
}
/* A term must be a whole word, or that word plus an s. text.includes() let "aster"
   match Eastern and Masterwort, "iris" match Irish, "stipa" match stipata and
   "stachys" match planostachys: eastern hemlock was a cottage nectar plant, Irish yew
   a pollinator plant, and a wet sedge a Mediterranean one. */
function roleLetter(c){ return c>='a'&&c<='z'; }
function roleTermIn(text,term){
  for (let i=text.indexOf(term);i>=0;i=text.indexOf(term,i+1)){
    if (i>0 && roleLetter(text[i-1])) continue;
    let end=i+term.length;
    if (text[end]==='s') end++;
    if (end>=text.length || !roleLetter(text[end])) return true;
  }
  return false;
}
function roleMatches(text,terms){
  return terms.some(t=>roleTermIn(text,t));
}
/* ---------- deer & rabbit browse resistance ----------
   Curated from Rutgers / Missouri Botanical browse ratings for this palette.
   The texture rules in plantRoles already cover the broadly-avoided groups
   (grasses, sedges, ferns, aromatic mints, fuzzy/silver foliage). These sets
   add the toxic or bitter forbs, the resistant minor bulbs, and the few tough
   shrubs those rules miss. Whole genera that are uniformly left alone go in
   GROUPS; one-off species go in KEYS. Deer and rabbits track each other
   closely on this native/prairie palette, so one list drives both roles. */
const BROWSE_RESIST_GROUPS=new Set([
  'allium','alliumbulb','milkweed','iris','baptisia','amsonia','liatris',
  'coreopsis','burnet','blueeyedgrass','boxwood','rudbeckia','camassia','lilac',
  'joepye',   // MBG lists deer among what every Eutrochium page tolerates (0.9.160)
  // 0.9.163: lupines are toxic, and Rutgers rates Dianthus and Gaillardia seldom damaged
  'lupine','dianthus','gaillardia',
]);
const BROWSE_RESIST_KEYS=new Set([
  // toxic or bitter forbs
  'helenium','culvers','penstemon','largebeardtongue','columbine','wildgeranium',
  'bluebells','heuchera','astilbe','solomonsseal','shootingstar',
  'greatstjohnswort','filipendula','goldenrod','joepye','gaura','poppymallow',
  'pasqueflower','prairiesmoke','goldenalexander','heartleafalexander',
  // European additions: toxic latex, cardiac glycosides, aconitine, or simply
  // too bitter and woolly to browse
  'euphorbiawulfenii','cushionspurge','foxglove','rustyfoxglove','monkshood',
  'europeanpasqueflower','nettleleafmullein','bearsbreeches','carthusianpink',
  'redvalerian','meadowrue','globeflower','jacobsladder',
  // the rockery and woodland layer: toxic sap or alkaloids, or simply too
  // tough and leathery to be worth browsing
  'periwinkle','bugle','deadnettle','candytuft','thrift','rockrose','londonpride',
  'woodanemone','hepatica','comfrey','yellowcorydalis','marshmarigold','yellowflag',
  // the shade audit's first batch, where a source read says deer and rabbits pass it by
  'wildginger','celandinepoppy','creepingjacobsladder','bergenia',
  // pond plants NC State records as poisonous: calcium oxalate in the arums,
  // irritant rhizomes in the irises
  'taro','callalily','arrowarum','goldenclub','japaneseiris','rabbitiris','louisianairis',
  // wet-ground plants a source names: Fairfax Master Gardeners for ligularia,
  // Prairie Moon and NC State for monkey flower, NC State for spurge's poison sap.
  // Not rose mallow: Clemson says plainly that deer eat it.
  'bigleafligularia','rocketligularia','monkeyflower','marshspurge',
  // resistant minor bulbs (toxic alkaloids or onion scent)
  'daffodil','snowdrop','winteraconite','fritillaria','colchicum','lycoris',
  'muscari','scillaperuviana','puschkinia','ipheion','leucojum','anemoneblanda',
  'englishbluebell','cyclamenhederifolium','hyacinth',
  // the 0.9.124 bulb additions with the same defences: alkaloids, or the crown
  // imperial's foxy smell
  'muscarilatifolium','scillasiberica','glorysnow','crownimperial','lycorisradiata','irisreticulata','crocosmia',
  // the 0.9.136 additions a source names: MBG for the poppy anemone and Persian lily,
  // DutchGrown for the foxtail lily, Burncoose and Plant Lust for Cyclamen coum
  'poppyanemone','persianlily','foxtaillily','cyclamencoum',
  // tough shrubs — berried natives and the resistant viburnums, listed by key
  // rather than by group because doublefile shares group:'viburnum' and is browsed
  'sumac','coralberry','smokebush','coppicedsmokebush','smoketree','winterberry','inkberry','chokeberry',
  'arrowwood','cranberrybush','koreanspice','blackhaw',
]);
const SQUIRREL_RESIST_GROUPS=new Set(['allium','alliumbulb']);
const SQUIRREL_RESIST_KEYS=new Set([
  'daffodil','snowdrop','winteraconite','fritillaria','colchicum','lycoris',
  'muscari','leucojum','scillaperuviana','puschkinia','ipheion','hyacinth',
  'muscarilatifolium','scillasiberica','glorysnow','crownimperial','lycorisradiata',
  // John Scheepers: 'Deer- and rodent-resistant Fritillaria' (0.9.136)
  'persianlily'
]);
// readily browsed despite a broad cue (hosta, tulips, crocus, sedum, lilies,
// New Jersey tea, doublefile viburnum, ninebark, red-twig dogwood, both
// spireas) — left off the resistant list on purpose.
function staticPlantRoles(k){
  if (ROLE_CACHE[k]) return ROLE_CACHE[k];
  const P=PLANTS[k]; if (!P) return [];
  const roles=new Set(P.roles||[]);
  const text=`${P.name} ${P.latin} ${P.group||''} ${P.form||''}`.toLowerCase();
  const group=P.group||'';
  roles.add(P.type);
  if (P.sun==='part' && !sedgeOpenGround(P)) roles.add('shade'), roles.add('woodland');
  if (P.moist==='dry') roles.add('dry');
  if (P.moist==='moist') roles.add('wet');
  if (hasSeasonProp(P,'bloom')){
    roles.add('flower'); roles.add('seasonal');
    if (!windPollinated(P)) roles.add('pollinator');
  }
  if (hasSeasonProp(P,'seed')){
    const crop=roles.has('fruit')||roles.has('nut')||(P.look&&P.look.fruitStyle);
    if (!crop) roles.add('seedhead');
    if (P.sea&&P.sea.Winter&&P.sea.Winter.seed) roles.add('winter');
  }
  if (P.type==='grass') roles.add('matrix'), roles.add('movement'), roles.add('wind');
  /* Every sedge stays `matrix`, which is what draws it as the quiet layer on the
     plan sheet. `woodland` comes from sun:'part' above, never from being a sedge,
     and a 42 in Lake Sedge covers no ground. */
  if (P.type==='sedge'){
    roles.add('matrix');
    if (P.heightIn<=SEDGE_GROUNDCOVER_IN) roles.add('groundcover');
  }
  if (P.type==='bulb'){
    roles.add('bulbLayer'); roles.add('seasonal');
    if ((P.bloomMonths||[]).some(m=>m<=4)) roles.add('early');
  }
  if (P.type==='water') roles.add('wet'), roles.add('water'), roles.add('naturalistic');
  if (isShrubDef(P)) roles.add('structure');
  if (isTreeDef(P)) roles.add('structure'), roles.add('canopy');
  if (P.form==='fern') roles.add('fern'), roles.add('shade'), roles.add('woodland');
  if (P.form==='leafmound') roles.add('groundcover'), roles.add('shade'), roles.add('woodland');
  if (['globe','spike','drumstick','rosette','agave','cycad','fanpalm','palm','ocotillo','vertgrass','fountaingrass','cloudgrass','conifer','emergent','bamboo'].includes(P.form))
    roles.add('architectural');
  if (['umbel','cone','pincushion','bractstack'].includes(P.form)) roles.add('flower');
  if (P.form==='hydrangea') roles.add('hydrangea'), roles.add('cottage'), roles.add('romantic'), roles.add('shade');

  if (group==='boxwood' || group==='yew'){
    roles.add('evergreen'); roles.add('formal'); roles.add('hedge');
    roles.add('structure'); roles.add('japanese'); roles.add('block');
  }
  if (group==='allium' || text.includes('allium')){
    if (P.type==='bulb') roles.add('bulbLayer');
    roles.add('architectural'); roles.add('formal');
    roles.add('modern'); roles.add('pollinator'); roles.add('nectar');
  }
  if (roleMatches(text,['hydrangea','phlox','yarrow','stachys','scabiosa','sedum','sanguisorba','salvia','catmint','aster','monarda','iris','filipendula','lobelia','poppy mallow','poppymallow','gaura']))
    roles.add('cottage'), roles.add('romantic');
  if (roleMatches(text,['monarda','bee balm','asclepias','milkweed','butterfly weed','zizia','golden alexander','aster','goldenrod','liatris','mountain mint','agastache','coneflower','echinacea','rudbeckia','coreopsis','helenium','helianthus','sunflower','silphium','prairie dock','burnet','sanguisorba','scabiosa','phlox','penstemon','columbine','heuchera','lobelia','hypericum','st. johnswort','callirhoe','poppy mallow','gaura','oenothera','shooting star','primula','pasque','pulsatilla','filipendula','geum','prairie smoke','tradescantia','spiderwort','sisyrinchium','blue-eyed grass','iris','salvia','calamint','catmint','allium','yarrow','achillea','sedum','hylotelephium','stonecrop','echinops','globe thistle','knautia','scabious','verbena']))
    roles.add('pollinator'), roles.add('nectar');
  if (roleMatches(text,['asclepias','milkweed','butterfly weed'])) roles.add('host');
  if (roleMatches(text,['antennaria','pussytoes','zizia','golden alexander'])) roles.add('host');
  if (roleMatches(text,['monarda','mountain mint','calamint','agastache','catmint','salvia','yarrow']))
    roles.add('aromatic');
  /* 'festuca glauca', not 'fescue': the word put Idaho and California Fescue on the
     Mediterranean, Gravel and Coastal lists, and no source read places either there. Blue
     fescue is the one the shore and gravel books name (the UW Miller Library's salt list
     quotes Tenenbaum and Minnesota Extension). */
  if (roleMatches(text,['yucca','eryngium','rattlesnake','echinops','stipa','festuca glauca','mexican feather','calamint','catmint','salvia','yarrow','agastache','allium','baptisia','leadplant','pussytoes','antennaria','pasque','pulsatilla','prairie smoke','geum','poppy mallow','callirhoe','gaura','blue-eyed grass','sisyrinchium']))
    roles.add('dry'), roles.add('gravel'), roles.add('mediterranean');
  if (roleMatches(text,['silver','blue fescue','yucca','eryngium','echinops','yarrow','stachys','rattlesnake','pussytoes','antennaria']))
    roles.add('silver');
  if (roleMatches(text,['japanese maple','flowering cherry','hakonechloa','hosta','fern','astilbe','heuchera','hydrangea','ginkgo','birch','yew','boxwood','bamboo']))
    roles.add('japanese');
  if (CHINESE_GARDEN_KEYS.has(k)) roles.add('chinese');
  if (roleMatches(text,['fountain grass','miscanthus','feather reed','calamagrostis','fescue','hakonechloa','boxwood','yew','hydrangea','allium','ginkgo','maple','cherry','birch','rattlesnake','eryngium','echinops']))
    roles.add('modern'), roles.add('block');
  if (roleMatches(text,['boxwood','yew','hydrangea','allium','japanese maple','flowering cherry','ginkgo','serviceberry']))
    roles.add('formal'), roles.add('structure');
  if (roleMatches(text,['muhly','festuca glauca','stipa','panicum','switchgrass','dropseed','sideoats','yucca','bald cypress','birch']))
    roles.add('coastal'), roles.add('wind');
  // a plant of the dunes is a coastal plant, whatever else its record says
  if (roles.has('dune')) roles.add('coastal');
  // late-season bloom — drives the "Late-Season Glow" prompt
  if (P.sea && P.sea.Fall && P.sea.Fall.bloom) roles.add('late');
  // deer & rabbit resistance: broad texture cues + the curated lists above.
  // Trees outgrow browse height, so the questionnaire exempts them and they
  // never carry the role here.
  if (!isTreeDef(P) && (
        roles.has('grass') || roles.has('sedge') || roles.has('fern') ||
        roles.has('aromatic') || roles.has('silver') ||
        BROWSE_RESIST_GROUPS.has(group) || BROWSE_RESIST_KEYS.has(k))){
    roles.add('deerOk'); roles.add('rabbitOk');
  }
  if (P.type==='bulb' && (SQUIRREL_RESIST_GROUPS.has(group) || SQUIRREL_RESIST_KEYS.has(k)))
    roles.add('squirrelOk');
  return ROLE_CACHE[k]=[...roles].sort();
}
function plantRoles(k,criteria,v){
  const P=plantDef(k,v||null); if (!P) return [];
  const roles=new Set(staticPlantRoles(k));
  const source=criteria || (typeof game!=='undefined'&&game.filters) || {};
  const region=normalizeFilters(source).nativeRegion, relation=nativeRelation(P,region);
  if (relation.regional){
    roles.add('native'); roles.add('naturalistic');
    /* A native grass, forb or bulb of open ground reads as a prairie plant unless its
       record says otherwise. Being native is not enough: this added the role to ponds
       and woods, so Prairie recommended water lilies, ferns and eastern hemlock. A
       sedge, a shrub, or a plant of part shade carries it only where its own record
       does, which a source has to back. */
    if (['grass','forb','bulb'].includes(P.type) && P.sun==='full' && !frondOrSpine(P) && !roles.has('dune')) roles.add('prairie');
  }
  // the style asks for the garden's own natives, so the role means nothing elsewhere
  else roles.delete('prairie');
  if (rainGardenPlant(k,P,region,relation)) roles.add('rain');
  return [...roles].sort();
}
/* A rain garden fills after a storm, drains in a day or two, and dries out between, so its
   plants take both. A plant earns the role two ways. The lists name it (RAIN_GARDEN_KEYS),
   for the continent the garden is on. Or it is a sedge or grass of the garden's own wet
   meadows: open ground and moist soil, filed under Wet meadow on its tab. Those are the
   basin's matrix, and the lists name too few sedges to say so: Lake, Awl-fruited and Prairie
   Sedge were in no style at all. A floating plant needs standing water and never earns it. */
function rainGardenPlant(k,P,region,relation){
  if (P.type==='water' && !P.marginal) return false;
  const listed=RAIN_GARDEN_KEYS[region];
  if (listed && listed.has(k)) return true;
  if (!relation.regional) return false;
  if (P.type==='sedge') return sedgeSiteOf(P)==='wetmeadow';
  if (P.type==='grass') return grassSiteOf(P)==='wetmeadow';
  return false;
}
function roleLabel(role){ return ROLE_LABELS[role] || cap(role); }
function roleSummary(k,max=6,v=null,criteria=null){
  const roles=plantRoles(k,criteria,v).filter(r=>ROLE_LABELS[r]);
  roles.sort((a,b)=>{
    const ai=ROLE_DISPLAY_ORDER.indexOf(a), bi=ROLE_DISPLAY_ORDER.indexOf(b);
    return (ai<0?999:ai)-(bi<0?999:bi) || roleLabel(a).localeCompare(roleLabel(b));
  });
  return roles.slice(0,max).map(roleLabel).join(', ');
}
function activeDesignType(){
  const d=game.design && game.design.type;
  return (d && STYLE_ROLE_WEIGHTS[d]) ? d : null;
}
function designTypeName(type){ return DESIGN_STYLE_LABELS[type] || cap(type||'design'); }
/* A sum cannot say no. Prairie's bar is cleared by a native tree with a seedhead, Coastal's
   by being any grass at all, Cottage's by having a flower. So these say no first:
   Prairie, Coastal and Rain garden are places, and need a plant recorded as growing there
   (a moist woodland fern is wet enough for a rain garden's sum and is not a rain garden plant
   until a list says so); a sedge is chosen by site, so every style needs the role it is named
   for (no sedge is a butterfly plant, so that style has none); and a cottage border has no
   water plants but its irises, and no palms or spines. */
const PLACE_STYLES=new Set(['prairie','coastal','rain']);
/* A style whose plants are a list, as a place's are: a Chinese garden is planted
   with what its tradition names (CHINESE_GARDEN_KEYS), and an evergreen or a tree
   is not one for being an evergreen or a tree. */
const LISTED_STYLES=new Set(['chinese']);
function styleCouldAsk(P,type,roles){
  if (PLACE_STYLES.has(type)||LISTED_STYLES.has(type)||P.type==='sedge') return roles.includes(type);
  if (type==='cottage') return !frondOrSpine(P) && (P.type!=='water'||roles.includes('cottage'));
  return true;
}
function plantStyleScore(k,type=activeDesignType(),v=null,criteria=null){
  const weights=STYLE_ROLE_WEIGHTS[type]; if (!weights) return 0;
  const roles=plantRoles(k,criteria,v), P=PLANTS[k];
  if (P && !styleCouldAsk(P,type,roles)) return 0;
  return roles.reduce((n,r)=>n+(weights[r]||0),0);
}
/* Does this style actually ask for this plant?  The one predicate behind the
   `recommended` browsing source and the questionnaire's starting-palette tally,
   so the number promised at setup and the catalog that opens later cannot
   disagree about what "Recommended for Mediterranean" means.

   It is deliberately SPECIES-level (`v` is never passed on): a style wants
   lavender, and every named lavender comes with it.  Judged per cultivar a
   garden hybrid would quietly drop out of a prairie or pollinator palette --
   the `native` role is worth 4 and 3 in those weights -- thinning a family
   card's varieties for a reason no label on screen could explain.  Provenance
   is the native chips' axis, not the style's.

   No style at all (the 'Any garden' answer, or a legacy save carrying no
   `design`) means there is no recommendation to fail, so everything is
   recommended.  Returning true rather than false there is what lets callers
   use this as a plain filter instead of special-casing 'any' at every site. */
function plantStyleRecommended(k,type=activeDesignType(),criteria=null){
  if (!STYLE_ROLE_WEIGHTS[type]) return true;
  return plantStyleScore(k,type,null,criteria)>=(STYLE_RECOMMEND_MIN[type]||1);
}

/* A daily challenge can pin the palette to plants that fit its prompt. A
   plant must satisfy every criterion the match specifies:
     types — plant.type is one of these
     moist — plant.moist is one of these (e.g. dry/medium for a dry bed, so
             adaptable medium-moisture plants the prompt names aren't lost)
     roles — shares at least one role from plantRoles
   plus an escape hatch:
     keys  — explicit species the prompt names, always allowed
   No match → everything fits (mood/technique prompts like Monochrome,
   Repetition, Cottage Abundance leave the palette open). */
function matchAllows(m,k){
  if (!m) return true;
  if (m.palette) return m.palette.some(ref=>ref.s===k);
  if (m.keys && m.keys.includes(k)) return true;
  const P=PLANTS[k];
  if (m.types && !m.types.includes(P.type)) return false;
  if (m.moist && !m.moist.includes(P.moist)) return false;
  if (m.roles){ const rs=plantRoles(k); if (!m.roles.some(r=>rs.includes(r))) return false; }
  return true;
}
function activeChallengeMatch(){
  const c=game.inGarden&&game.challenge;
  return c&&!c.paletteFree ? (c.palette?{palette:c.palette}:c.match) : null;
}
function challengeAllows(k,v){
  const m=activeChallengeMatch();
  if(m&&m.palette&&arguments.length>1){
    const ref=canonicalPlantRef(k,v||null);
    return m.palette.some(p=>p.s===ref.s&&(p.v||null)===(ref.v||null));
  }
  return matchAllows(m,k);
}
// Total selectable species, and how many a given challenge admits (ignoring
// zone — that's a separate axis). 0 of total is the "full palette" case.
function speciesCount(){ return PLANT_KEYS.filter(k=>!PLANTS[k].hidden).length; }
function challengePaletteSize(c){
  if (c && c.palette) return c.palette.length;
  if (!c || !c.match) return speciesCount();
  return PLANT_KEYS.filter(k=>!PLANTS[k].hidden && matchAllows(c.match,k)).length;
}
/* ---------- plant filters ----------
   A plant fits if it survives the chosen zone and passes the optional
   native / browse-resistance gates. Squirrel resistance is bulb-focused:
   squirrels mostly affect planted bulbs, not established perennials. */
function normalizeFilters(src){
  src=src||{};
  const nativeMode=NATIVE_MODE_IDS.has(src.nativeMode)
    ? src.nativeMode
    : (src.nativesOnly?'straight':'any');
  return {
    zone:src.zone?+src.zone:null,
    nativeRegion:normalizeNativeRegion(src.nativeRegion),
    nativeMode,
    deer:!!src.deer,
    rabbit:!!src.rabbit,
    squirrel:!!src.squirrel
  };
}
function normalizeDesign(src){
  if (!src || typeof src!=='object') return null;
  const f=normalizeFilters(src);
  return {zone:f.zone,type:typeof src.type==='string'?src.type:'any',
    nativeRegion:f.nativeRegion,nativeMode:f.nativeMode,
    deer:f.deer,rabbit:f.rabbit,squirrel:f.squirrel};
}
function activeFilters(){ return normalizeFilters(game.filters); }

/* ---------- plant discovery ----------
   Garden criteria decide eligibility.  Discovery is a separate, reversible
   lens over that eligible catalog: palette source, query, light, moisture, flower color, and
   bloom timing.  Keeping the predicates here makes every tray entry point
   (categories, Find, Favorites, and saved palettes) agree. */
const DISCOVERY_COLOR_FAMILIES=[
  ['pink','Pink','#d77c9e'], ['purple','Purple','#9470c9'], ['blue','Blue','#6f93cb'],
  ['white','White','#eee9df'], ['yellow','Yellow','#e1bb42'], ['orange','Orange','#d98642'], ['red','Red','#c9554d']
];
const DISCOVERY_SEASONS=[['Spring',[3,4,5]],['Summer',[6,7,8]],['Fall',[9,10,11]]];
// Named as the cards name them, so a chip and the line on a card read the same.
const DISCOVERY_LIGHT=[['full','Full sun'],['part','Part shade']];
const DISCOVERY_MOISTURE=[['dry','Low water'],['medium','Average water'],['moist','Moist']];
function defaultDiscovery(){ return {source:'recommended',collectionId:null,category:null,returnCategory:null,query:'',colorFamilies:[],bloomSeasons:[],light:[],moisture:[],limit:36,filterOpen:false}; }
function normalizeDiscovery(src){
  src=src||{};
  const source=['recommended','all','favorites','palette'].includes(src.source) ? src.source : 'recommended';
  const colors=(src.colorFamilies||[]).filter(c=>DISCOVERY_COLOR_FAMILIES.some(x=>x[0]===c));
  const seasons=(src.bloomSeasons||[]).filter(s=>DISCOVERY_SEASONS.some(x=>x[0]===s));
  const light=(src.light||[]).filter(v=>DISCOVERY_LIGHT.some(x=>x[0]===v));
  const moisture=(src.moisture||[]).filter(v=>DISCOVERY_MOISTURE.some(x=>x[0]===v));
  let category=TRAY_CATS.some(c=>c.id===src.category && c.types) ? src.category : null;
  let returnCategory=TRAY_CATS.some(c=>c.id===src.returnCategory && c.types) ? src.returnCategory : null;
  const query=String(src.query||'').slice(0,120);
  // Older saves could retain a concrete category beside a non-empty query.
  // Migrate that category into the return slot so Find becomes global without
  // forgetting where clearing the query should go back to.
  if (query.trim() && category && !returnCategory){ returnCategory=category; category=null; }
  return {source,collectionId:source==='palette' && src.collectionId ? String(src.collectionId) : null,category,returnCategory,
    query,colorFamilies:[...new Set(colors)],bloomSeasons:[...new Set(seasons)],
    light:[...new Set(light)],moisture:[...new Set(moisture)],
    limit:Math.max(24,Math.min(240,Number(src.limit)||36)),filterOpen:!!src.filterOpen};
}
function activeDiscovery(){
  const d=normalizeDiscovery(game.discovery); game.discovery=d; return d;
}
function setDiscovery(patch,save){
  game.discovery=normalizeDiscovery(Object.assign({},activeDiscovery(),patch||{}));
  if (save && game.inGarden && typeof saveSolo==='function') saveSolo(true);
  return game.discovery;
}
function plantRef(s,v){ return canonicalPlantRef(s,v); }
function refDef(ref){
  if (!ref) return null;
  ref=canonicalPlantRef(ref.s,ref.v);
  if (!PLANTS[ref.s]) return null;
  // `plantDef` intentionally falls back to a species for ordinary renderer
  // callers. Discovery must be stricter: a saved retired cultivar is not its
  // parent species, and must never appear selectable as that parent by mistake.
  if (ref.v && !(PLANTS[ref.s].cv && PLANTS[ref.s].cv[ref.v])) return null;
  return plantDef(ref.s,ref.v||null);
}
function plantRefDisplayName(ref){ const P=refDef(ref); return P ? P.name : 'Retired plant'; }
function bloomSeasonForMonth(m){ return m>=3&&m<=5?'Spring':m>=6&&m<=8?'Summer':m>=9&&m<=11?'Fall':'Winter'; }
function bloomMonthsInSeason(P,season){ return bloomMonthsFor(P).filter(m=>bloomSeasonForMonth(m)===season); }
function hexHsl(hex){
  const m=/^#?([0-9a-f]{6})$/i.exec(String(hex||'')); if (!m) return null;
  const n=parseInt(m[1],16), r=((n>>16)&255)/255, g=((n>>8)&255)/255, b=(n&255)/255;
  const hi=Math.max(r,g,b), lo=Math.min(r,g,b), d=hi-lo, l=(hi+lo)/2;
  if (!d) return {h:0,s:0,l};
  const s=d/(1-Math.abs(2*l-1));
  let h=hi===r?((g-b)/d)%6:hi===g?(b-r)/d+2:(r-g)/d+4; h=(h*60+360)%360;
  return {h,s,l};
}
function colorFamilyFromHex(hex){
  const hsl=hexHsl(hex); if (!hsl) return null;
  const {h,s,l}=hsl;
  if (s<0.18 && l>0.72) return 'white';
  if (s<0.22 || l<0.16) return null;
  if (h>=315&&h<350&&l>=0.42) return 'pink';
  if (h>=250&&h<315) return 'purple';
  if (h>=190&&h<250) return 'blue';
  if (h>=42&&h<72) return 'yellow';
  if (h>=18&&h<42) return 'orange';
  if (h<18||h>=350) return 'red';
  return null;
}
/* Catalog fields may later override the conservative hue mapping with
   `flowerColorFamilies:{Spring:['pink']}` on a species or cultivar. */
function flowerFamiliesFor(P,season){
  const declared=P&&P.flowerColorFamilies&&P.flowerColorFamilies[season];
  if (Array.isArray(declared)) return declared.filter(c=>DISCOVERY_COLOR_FAMILIES.some(x=>x[0]===c));
  // `bloomMonths` is authoritative for timing.  Do not fall back to planColor
  // here: foliage and seedheads are useful in a plan, but never prove a flower
  // is this color.  Cultivars arrive already resolved through plantDef().
  if (!bloomMonthsInSeason(P,season).length) return [];
  const hex=P&&P.sea&&P.sea[season]&&P.sea[season].bloom;
  const family=colorFamilyFromHex(hex);
  return family?[family]:[];
}
function bloomRangeText(P){
  const months=bloomMonthsFor(P); if (!months.length) return 'No bloom time recorded';
  const labels=CAL_MONTH_LABELS||['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  if (months.length===12) return `${labels[0]}\u2013${labels[11]}`;
  let gapAt=0, maxGap=-1;
  for (let i=0;i<months.length;i++){
    const next=i===months.length-1?months[0]+12:months[i+1], gap=next-months[i];
    if (gap>maxGap){ maxGap=gap; gapAt=i; }
  }
  const first=months[(gapAt+1)%months.length], last=months[gapAt];
  return first===last ? labels[first-1] : `${labels[first-1]}\u2013${labels[last-1]}`;
}
function plantRefFitsCriteria(ref,criteria,ignoreChallenge=false){
  const P=refDef(ref), f=normalizeFilters(criteria); if (!P) return false;
  if (f.zone && (P.zones[0]>f.zone || P.zones[1]<f.zone)) return false;
  if (!passesNativeFilter(P,f)) return false;
  if (!ignoreChallenge && !challengeAllows(ref.s,ref.v||null)) return false;
  const roles=plantRoles(ref.s);
  if (!isTreeDef(P)){
    if (f.deer && !roles.includes('deerOk')) return false;
    if (f.rabbit && !roles.includes('rabbitOk')) return false;
  }
  if (f.squirrel && P.type==='bulb' && !roles.includes('squirrelOk')) return false;
  return true;
}
function plantRefFits(ref){ return plantRefFitsCriteria(ref,activeFilters()) && challengeAllows(ref.s); }
/* The catalog collapses a base species, its cultivars, and every other species
   sharing a presentation `group` into ONE family card, so "how many plants"
   means how many cards. Both surfaces that answer that question resolve the
   card here, or the questionnaire and the catalog end up counting different
   things under the same word -- which they did: 486 against 328 on a zone-6
   garden, because the panel counted species records and the catalog counted
   cards. */
function plantFamilyId(s){
  const P=PLANTS[s]; if (!P) return null;
  return P.group ? `group:${P.group}` : `species:${s}`;
}
function allPlantRefs(){
  const out=[];
  PLANT_KEYS.forEach(s=>{ const P=PLANTS[s]; if (!P||P.hidden) return;
    out.push(plantRef(s)); Object.keys(P.cv||{}).forEach(v=>out.push(plantRef(s,v))); });
  return out;
}
let discoverySearchIndex=null;
const discoverySearchEntries=new Map();
function discoverySearchText(ref){
  const P=refDef(ref); if (!P) return '';
  return [ref.s,ref.v||'',P.name,P.latin,(P.synonyms||[]).join(' '),PLANTS[ref.s].group||'',PLANTS[ref.s].chip||'',staticPlantRoles(ref.s).map(roleLabel).join(' '),trayCatLabel(plantCategoryFor(ref.s))]
    .join(' ').toLowerCase();
}
function ensureDiscoverySearchIndex(){
  if (discoverySearchIndex) return discoverySearchIndex;
  discoverySearchEntries.clear();
  return discoverySearchIndex=allPlantRefs().map(indexDiscoveryRef);
}
function indexDiscoveryRef(ref){
  const P=refDef(ref); if (!P) return null;
  const entry={ref,P,hay:discoverySearchText(ref),blooms:DISCOVERY_SEASONS
    .filter(([season])=>bloomMonthsInSeason(P,season).length)
    .map(([season])=>({season,families:flowerFamiliesFor(P,season)}))};
  discoverySearchEntries.set(plantRefId(ref),entry); return entry;
}
function discoverySearchEntry(ref){
  ensureDiscoverySearchIndex();
  // Saved collections may contain hidden catalog entries or retired names.
  // Index valid hidden entries too, but never retain arbitrary missing IDs.
  return discoverySearchEntries.get(plantRefId(ref)) || indexDiscoveryRef(ref);
}
/* Catalog text/bloom metadata is fixed for this page, like plantDef's cache.
   Eligibility depends on garden criteria and the challenge's actual rules.
   Keep only the current context; queries and source switches reuse its answers,
   while changing even an in-place challenge rule creates a fresh context. */
let discoveryEligibility=null, discoveryCandidatesCache=null;
function ensureDiscoveryEligibility(){
  const index=ensureDiscoverySearchIndex(), filters=activeFilters();
  const key=JSON.stringify([filters,activeChallengeMatch()||null]);
  if (!discoveryEligibility || discoveryEligibility.index!==index || discoveryEligibility.key!==key)
    discoveryEligibility={index,key,fits:new Map()};
  return discoveryEligibility;
}
function discoveryEligible(ref,context=ensureDiscoveryEligibility()){
  const id=plantRefId(ref);
  if (context.fits.has(id)) return context.fits.get(id);
  if (!discoverySearchEntry(ref)) return false;
  const fits=plantRefFits(ref); context.fits.set(id,fits); return fits;
}
function discoveryCandidates(d){
  const eligibility=ensureDiscoveryEligibility(), design=activeDesignType();
  const saved=d.source==='favorites'||d.source==='palette';
  const key=JSON.stringify([d.source,d.collectionId,design,saved?plantCollectionsRevision():0]);
  if (discoveryCandidatesCache && discoveryCandidatesCache.eligibility===eligibility && discoveryCandidatesCache.key===key)
    return discoveryCandidatesCache.entries;
  const seen=new Set(), entries=[];
  for (const ref of discoverySourceRefs(d,eligibility)){
    const id=plantRefId(ref); if (seen.has(id)||!discoveryEligible(ref,eligibility)) continue;
    seen.add(id); entries.push(discoverySearchEntry(ref));
  }
  // Filter a sorted eligible source for each query. Its order is independent of
  // the query/category/bloom lens; score each exact reference only once.
  const ranked=entries.map(entry=>({entry,score:d.source==='recommended'&&design?plantStyleScore(entry.ref.s,design,entry.ref.v):0}));
  ranked.sort((a,b)=>b.score-a.score || a.entry.P.name.localeCompare(b.entry.P.name));
  const sorted=ranked.map(x=>x.entry);
  discoveryCandidatesCache={eligibility,key,entries:sorted}; return sorted;
}
/* Which plants a source is ABOUT, before the category / query / colour lens
   narrows it further.

   `recommended` and `all` used to return the identical array and differ only in
   the sort below, so the source picker offered two entries that produced the
   same catalog -- and the questionnaire's "Recommended for Mediterranean" row
   could only ever echo the headline eligibility count, whatever style you
   picked.  `plantStyleRecommended` had been written for exactly this job and
   was wired to nothing.  It narrows here, in the browsing LENS, and never in
   `plantFits`: the style still changes nothing about what may be planted, only
   about what is put in front of you first, and "All eligible" is one tap away
   in the same picker. */
function discoverySourceRefs(d,eligibility=ensureDiscoveryEligibility()){
  if (d.source==='favorites' && typeof favoriteRefs==='function') return favoriteRefs();
  if (d.source==='palette' && typeof paletteRefs==='function') return paletteRefs(d.collectionId);
  const refs=ensureDiscoverySearchIndex().map(x=>x.ref);
  if (d.source!=='recommended') return refs;
  const type=activeDesignType(); if (!type) return refs;
  const rec=refs.filter(ref=>plantStyleRecommended(ref.s,type));
  /* A style that recommends nothing the garden can grow recommends everything
     instead.  Measured across all 600 zone x origin x style corners, 48 of them
     came out EMPTY -- a zone-2 Mediterranean garden, a zone-3 European-native
     formal one -- and an empty starting palette reads as a broken app, not as
     advice.  The test has to be the INTERSECTION with eligibility, not the
     recommended list's own length: zone 2 fails precisely because the styles
     still name plenty of plants and none of them survive the cold.  And it
     belongs here rather than in the questionnaire, because Plant filters can
     narrow a garden long after setup, so a check made once at the door would
     not hold. */
  return rec.some(ref=>discoveryEligible(ref,eligibility)) ? rec : refs;
}
function discoveryEntryMatches(entry,d){
  const P=entry.P;
  if (d.category){ const cat=TRAY_CATS.find(c=>c.id===d.category);
    if (!cat || !cat.types.includes(P.type) || (cat.sunFilter&&P.sun!==cat.sunFilter)) return false; }
  const q=(d.query||'').trim().toLowerCase();
  if (q && !entry.hay.includes(q)) return false;
  // a lily floats: asked for wet ground, it is not an answer, though its record says moist
  if (d.light&&d.light.length && !d.light.includes(P.sun)) return false;
  if (d.moisture&&d.moisture.length && (!d.moisture.includes(P.moist) || (P.type==='water'&&!P.marginal))) return false;
  const selectedSeasons=d.bloomSeasons.length ? d.bloomSeasons : DISCOVERY_SEASONS.map(x=>x[0]);
  const wantsColor=d.colorFamilies.length;
  if (!wantsColor && !d.bloomSeasons.length) return true;
  return entry.blooms.some(({season,families})=>{
    return selectedSeasons.includes(season) && (!wantsColor || families.some(c=>d.colorFamilies.includes(c)));
  });
}
function discoveryMatches(ref,d){
  const entry=discoverySearchEntry(ref);
  return !!entry && discoveryEligible(ref) && discoveryEntryMatches(entry,d);
}
function discoveryRefsUncached(d){
  return discoveryCandidates(d).filter(entry=>discoveryEntryMatches(entry,d)).map(entry=>entry.ref);
}
/* ---------- per-rebuild memo (perf) ----------
   Filtering discovery is O(catalog) and ends in a locale-collated sort, and one
   tray rebuild ran it TWELVE times: once per category chip purely to print a
   count, plus three identical discoveryRefs() calls for the header, the filter
   row and the result list. Measured 6.2ms of a 21.5ms rebuild — 29% — and every
   millisecond of it was the same work repeated.

   The memo is deliberately scoped to ONE synchronous rebuild: buildToolTray
   opens it on entry and closes it on exit, so identical calls inside a rebuild
   are free and query results never survive to go stale afterwards. Static
   metadata, current eligibility and the ranked source have their own explicit
   lifetimes above; this memo only shares a render's final filtered lists. */
let discoveryMemo=null, discoveryMemoDepth=0;   // depth-counted, so a nested rebuild cannot close it early
function openDiscoveryMemo(){ if (!discoveryMemoDepth++) discoveryMemo=new Map(); }
function closeDiscoveryMemo(){ if (discoveryMemoDepth>0 && !--discoveryMemoDepth) discoveryMemo=null; }
function discoveryMemoKey(d){
  return [d.source, d.collectionId||'', d.category||'', (d.query||'').trim().toLowerCase(),
    (d.colorFamilies||[]).join(','), (d.bloomSeasons||[]).join(','), (d.light||[]).join(','), (d.moisture||[]).join(',')].join('|');
}
function discoveryRefsFor(discovery){
  const d=normalizeDiscovery(discovery);
  if (!discoveryMemo) return discoveryRefsUncached(d);
  const k=discoveryMemoKey(d);
  let v=discoveryMemo.get(k);
  if (!v){ v=discoveryRefsUncached(d); discoveryMemo.set(k,v); }
  return v;
}
/* Every plant category's count from ONE pass instead of one pass each.
   Legitimate because the category test in discoveryMatches is independent of
   every other predicate AND of the sort, so filtering the uncategorised result
   by category is identical to re-running the whole filter per category — just
   without paying for eligibility, search and bloom matching eight more times.
   Counts are distinct presentation groups, matching the family cards. The
   expensive eligibility/search pass is still shared; only the cheap grouping
   step runs once per category bucket. */
function discoveryCategoryCounts(discovery){
  const d=normalizeDiscovery(discovery);
  const refs=discoveryRefsFor(Object.assign({},d,{category:null}));
  const cats=TRAY_CATS.filter(c=>TRAY_GROUPS[0].cats.includes(c.id));
  const buckets=new Map(cats.map(c=>[c.id,[]]));
  for (const ref of refs){
    const P=refDef(ref); if (!P) continue;
    for (const c of cats){
      if (!c.types.includes(P.type)) continue;
      if (c.sunFilter && P.sun!==c.sunFilter) continue;
      buckets.get(c.id).push(ref);
    }
  }
  const counts={};
  cats.forEach(c=>{ counts[c.id]=groupDiscoveryRefs(buckets.get(c.id)).length; });
  return {refs, all:groupDiscoveryRefs(refs).length, counts};
}
function discoveryRefs(){ return discoveryRefsFor(activeDiscovery()); }
/* Discovery remains exact-reference based for filtering, collections, and
   planting. Grouping is a presentation-only view model built after that
   pipeline, so a cultivar never loses its `{s,v}` identity. */
function groupDiscoveryRefs(refs){
  const groups=[], byPresentationGroup=new Map();
  (refs||[]).forEach(ref=>{
    if (!ref||!ref.s) return;
    const exact=plantRef(ref.s,ref.v||null), P=PLANTS[exact.s]; if (!P) return;
    const id=plantFamilyId(exact.s);
    let group=byPresentationGroup.get(id);
    if (!group){
      group={id,domId:id.replace(/[^a-z0-9_-]+/gi,'-'),s:exact.s,label:P.groupLabel||P.name,
        refs:[],baseRefs:[],baseRef:null,cultivarRefs:[],crossSpecies:false};
      byPresentationGroup.set(id,group); groups.push(group);
    }
    group.refs.push(exact);
    if (exact.v) group.cultivarRefs.push(exact); else group.baseRefs.push(exact);
  });
  groups.forEach(group=>{
    group.baseRef=group.baseRefs[0]||null;
    group.representativeRef=group.baseRef||group.refs[0]||null;
    group.s=group.representativeRef?group.representativeRef.s:group.s;
    group.crossSpecies=new Set(group.refs.map(ref=>ref.s)).size>1;
  });
  return groups;
}
/* Sedges are chosen by site, not by flower colour, so the Sedges tab reads as five
   headed lists, which the Light and Moisture filters can then narrow: open ground, then shade,
   each from dry to wet. The names are habitats rather than "sun", since a meadow sedge
   may also take part shade and its card says so. sedgeSiteOf answers for any record, so
   no sedge can fall out of the list. */
const SEDGE_SITES=[['meadow','Meadow'],['wetmeadow','Wet meadow'],
  ['dryshade','Dry shade'],['woodland','Woodland'],['moistshade','Moist shade']];
function sedgeSiteOf(P){
  const open=sedgeOpenGround(P);
  if (P.moist==='moist') return open?'wetmeadow':'moistshade';
  if (open) return 'meadow';
  return P.moist==='dry'?'dryshade':'woodland';
}
/* Grasses the same way (0.9.93), with one site more in front: dry sun is the largest group
   on the tab, prairie, steppe and gravel, and a different planting from the meadow grasses
   of average soil. No grass carries a prairie role while taking part shade, so its light
   and its moisture alone file it. */
const GRASS_SITES=[['drymeadow','Dry meadow'],['meadow','Meadow'],['wetmeadow','Wet meadow'],
  ['dryshade','Dry shade'],['woodland','Woodland'],['moistshade','Moist shade']];
function grassSiteOf(P){
  const open=P.sun!=='part';
  if (P.moist==='moist') return open?'wetmeadow':'moistshade';
  if (open) return P.moist==='dry'?'drymeadow':'meadow';
  return P.moist==='dry'?'dryshade':'woodland';
}
/* Shade perennials the same way (0.9.104), under the three shade headings the sedge and
   grass tabs already use, so "Dry shade" means one thing on every tab a gardener visits.
   Every plant on the tab takes part shade, so moisture alone files it: about 9 family
   cards in dry shade, 47 in woodland and 31 in moist shade. Ferns stay among the plants of
   their site rather than under a heading of their own; a heading is a site, not a kind. */
const SHADE_SITES=[['dryshade','Dry shade'],['woodland','Woodland'],['moistshade','Moist shade']];
function shadeSiteOf(P){
  if (P.moist==='moist') return 'moistshade';
  return P.moist==='dry'?'dryshade':'woodland';
}
const SITE_LAYOUTS={sedge:[SEDGE_SITES,sedgeSiteOf], grass:[GRASS_SITES,grassSiteOf], shade:[SHADE_SITES,shadeSiteOf]};
/* A family whose choices grow in different places is filed under each of them, with only
   the choices that grow there. Filed by its first member, the moor grass card put Nest and
   Silver Moor Grass, both for dry sun, under Dry shade with Autumn Moor Grass. A family that
   grows in one place keeps its own card, and its own id. */
function splitGroupBySite(group,siteOf){
  const by=new Map();
  for (const ref of group.refs){
    const id=siteOf(refDef(ref)||PLANTS[ref.s]);
    if (!by.has(id)) by.set(id,[]);
    by.get(id).push(ref);
  }
  if (by.size<2) return [[by.keys().next().value,group]];
  return [...by].map(([site,refs])=>{
    const baseRefs=refs.filter(r=>!r.v), rep=baseRefs[0]||refs[0];
    return [site,Object.assign({},group,{id:group.id+'@'+site,domId:group.domId+'-'+site,s:rep.s,refs,baseRefs,
      cultivarRefs:refs.filter(r=>r.v),baseRef:baseRefs[0]||null,representativeRef:rep,crossSpecies:new Set(refs.map(r=>r.s)).size>1})];
  });
}
/* null means an ordinary flat list. Choosing the category is what asks for sites, so
   searching, which clears the category, stays flat. */
function discoverySiteSections(groups,d){
  const cat=d.category && TRAY_CATS.find(c=>c.id===d.category), layout=cat&&SITE_LAYOUTS[cat.sites];
  if (!layout) return null;
  const [sites,siteOf]=layout, filed=groups.flatMap(g=>splitGroupBySite(g,siteOf));
  return sites.map(([id,label])=>({id,label,groups:filed.filter(([s])=>s===id).map(([,g])=>g)}))
    .filter(section=>section.groups.length);
}
/* The Filters button opens a tray of BROWSING filters (light, water, flower
   colour, bloom season), each applied as it is pressed, so its count is those.
   The garden's own criteria are named in that tray's foot and changed in their
   own dialog; counted on the button, a native garden showed "1" over a tray
   with nothing pressed in it. */
function discoveryLensCount(d=activeDiscovery()){ return d.colorFamilies.length+d.bloomSeasons.length+d.light.length+d.moisture.length; }
function discoveryFilterCount(){ return discoveryLensCount(); }
/* What is on, as a pill names it, with the field and id the pill removes. */
function discoveryLensPills(d=activeDiscovery()){
  const named=(rows,id)=>(rows.find(x=>x[0]===id)||[])[1]||id, out=[];
  d.light.forEach(id=>out.push({field:'light',id,label:named(DISCOVERY_LIGHT,id)}));
  d.moisture.forEach(id=>out.push({field:'moisture',id,label:named(DISCOVERY_MOISTURE,id)}));
  d.colorFamilies.forEach(id=>{ const row=DISCOVERY_COLOR_FAMILIES.find(x=>x[0]===id)||[];
    out.push({field:'colorFamilies',id,label:row[1]||id,color:row[2]||null}); });
  d.bloomSeasons.forEach(id=>out.push({field:'bloomSeasons',id,label:`Blooms in ${id}`}));
  return out;
}
/* One line for what the garden itself asks of a plant. */
function discoveryGardenLine(f=activeFilters()){
  const bits=[f.zone?`Zone ${f.zone}`:'Every zone'];
  const type=activeDesignType(); if (type) bits.push(designTypeName(type).split(' / ')[0]);
  if (f.nativeMode!=='any') bits.push(f.nativeMode==='straight'?'Straight species':'Natives');
  const resists=[f.deer&&'deer',f.rabbit&&'rabbits',f.squirrel&&'squirrels'].filter(Boolean);
  if (resists.length) bits.push('Resists '+resists.join(', '));
  return bits.join(' \u00b7 ');
}
function discoverySourceLabel(d=activeDiscovery()){
  if (d.source==='favorites') return 'Favorites';
  if (d.source==='palette' && typeof paletteById==='function'){ const p=paletteById(d.collectionId); return p?p.name:'Saved palette'; }
  return d.source==='all'?'All eligible':'Recommended';
}
function collectionAvailability(refs){
  const context=ensureDiscoveryEligibility();
  const total=(refs||[]).length, available=(refs||[]).filter(ref=>discoveryEligible(ref,context)).length;
  return {total,available};
}
function plantFits(k){
  const P=PLANTS[k], f=activeFilters();
  if (f.zone && (P.zones[0]>f.zone || P.zones[1]<f.zone)) return false;
  if (!passesNativeFilter(P,f)) return false;
  if (!challengeAllows(k)) return false;                // daily challenge limits the palette
  const roles=plantRoles(k);
  if (!isTreeDef(P)){
    if (f.deer && !roles.includes('deerOk')) return false;
    if (f.rabbit && !roles.includes('rabbitOk')) return false;
  }
  if (f.squirrel && P.type==='bulb' && !roles.includes('squirrelOk')) return false;
  return true;
}
/* How many FAMILY CARDS a hypothetical questionnaire selection leaves in the
   palette, computed without touching live game state - drives the live tally on
   the design-setup panel so each knob visibly does something.

   It counts what the catalog counts, by asking the catalog's own two
   questions: `plantRefFitsCriteria` per exact reference, then `plantFamilyId`.
   It used to run a hand-copied mirror of those gates over PLANT_KEYS and count
   species RECORDS, which is a different number under the same word -- 486 here
   against the catalog's "328 plants" on a zone-6 garden -- and the mirror could
   not have closed the gap on its own: a cultivar carries its own `zones`, so a
   family whose base species is too tender still earns a card when one of its
   selections is hardy enough, and creeping phlox does exactly that at zone 3.
   Counting per REFERENCE is what makes the two surfaces agree by construction
   rather than by maintenance.

   `type` is optional and answers the OTHER question on that panel: how many of
   those cards a style actually asks for, which is what the "Recommended for
   <style>" starting-palette row is promising.  Without it, plain eligibility --
   what the headline means by "fit this garden", and the number the style must
   never change, since a style ranks and browses but never restricts what may
   be planted.

   `sel` is passed down as the criteria: plantRoles derives `native` from the
   native region, and left to default it would read game.filters -- the LAST
   garden's answers -- so a prairie or pollinator tally on this panel would be
   scored against a region the gardener is in the middle of changing. */
function paletteCounts(sel,type=null){
  const f=normalizeFilters(sel), eligible=new Set(), recommended=new Set();
  for (const ref of allPlantRefs()){
    if (!plantRefFitsCriteria(ref,f)) continue;
    const id=plantFamilyId(ref.s); if (!id) continue;
    eligible.add(id);
    // a card survives the style if any of its own plants does, which is exactly
    // what the catalog does by filtering references and grouping afterwards
    if (type && plantStyleRecommended(ref.s,type,f)) recommended.add(id);
  }
  // `|| eligible` mirrors discoverySourceRefs' fallback: where a style
  // recommends nothing growable the catalog hands back the whole eligible
  // palette, so the row must promise that and not a 0 nobody could design from.
  return {eligible:eligible.size, recommended:(type ? (recommended.size||eligible.size) : eligible.size)};
}
/* The panel wants BOTH numbers and one walk produces both, so the pair is what
   the walk returns and this is the single-number view of it. Asked for the
   headline and the style row separately, the questionnaire crossed the whole
   catalog twice per keystroke for two figures it had already computed once. */
function paletteCount(sel,type=null){
  const c=paletteCounts(sel,type);
  return type ? c.recommended : c.eligible;
}
function trayKeys(){ // grasses first (the matrix), then sedges, forbs, bulbs/water, woody
  const ord={grass:0, sedge:1, forb:2, bulb:3, water:4, shrub:5, tree:6};
  const d=activeDesignType();
  return PLANT_KEYS.filter(k=>!PLANTS[k].hidden).filter(plantFits).sort((a,b)=>{
    if (d){
      const ds=plantStyleScore(b,d)-plantStyleScore(a,d);
      if (ds) return ds;
    }
    return (ord[PLANTS[a].type]-ord[PLANTS[b].type]) || PLANTS[a].name.localeCompare(PLANTS[b].name);
  });
}
// First plant sub-tab (in tab order) that actually has stock under the current
// filter - so a daily challenge whose palette skips grasses (bulbs, ephemerals,
// woody) opens on a populated tab instead of an empty one.
function firstStockedTrayCat(){
  const keys=trayKeys();
  for (const c of TRAY_CATS){
    if (!c.types) continue;                              // skip Build tool tabs
    if (keys.some(k=>c.types.includes(PLANTS[k].type) && (!c.sunFilter || PLANTS[k].sun===c.sunFilter)))
      return c.id;
  }
  return 'grasses';
}
function openFilters(){
  // The garden criteria dialog: what this garden asks of a plant. (The browsing
  // filters are a tray in the catalog.) `openDiscoveryFilters` lives in tray.js
  // but is safe to call after startup.
  if (typeof openDiscoveryFilters==='function') openDiscoveryFilters();
}
function applyGardenCriteria(next,{refresh=true,announce=true}={}){
  game.filters=normalizeFilters(next);
  if (game.design){
    game.design.zone=game.filters.zone;
    game.design.nativeRegion=game.filters.nativeRegion;
    game.design.nativeMode=game.filters.nativeMode;
    delete game.design.nativesOnly;
    game.design.deer=game.filters.deer;
    game.design.rabbit=game.filters.rabbit;
    game.design.squirrel=game.filters.squirrel;
  }
  sSet('hortus:filters',game.filters);
  updateFilterBtn();
  if (refresh && game.inGarden) buildToolTray();
  const visibleKeys=PLANT_KEYS.filter(k=>!PLANTS[k].hidden);
  const n=visibleKeys.filter(plantFits).length;
  if (announce) toast(`${n} of ${visibleKeys.length} species fit these filters.`);
  return n;
}
function applyFilters(){
  // Kept as a narrow programmatic entry point for callers outside the modal.
  return applyGardenCriteria(activeFilters());
}
function updateFilterBtn(){
  const f=activeFilters(), bits=[];
  if (f.zone) bits.push('z'+f.zone);
  if (f.nativeMode!=='any') bits.push((f.nativeMode==='straight'?'Straight':'Origin')+' · '+nativeRegionLabel(f.nativeRegion,true));
  if (f.deer) bits.push('Deer');
  if (f.rabbit) bits.push('Rabbit');
  if (f.squirrel) bits.push('Squirrel');
  const text=bits.length?bits.join(' / '):'Any';
  $('filterLbl').textContent=text;
  // the menu row shows it on one line and ellipsizes; the whole of it is here
  const row=$('btnFilters'); if (row) row.title='Garden criteria: '+text;
}

/* Plant guidance is built only when someone asks for details, never in render.
   All text remains available offline; only a deliberate source click leaves. */
function buildPlantGuidance(ref){
  const g=plantGuidance(ref), host=document.createElement('section'); host.className='plant-guidance';
  const paragraph=(parent,text,cls)=>{
    const p=document.createElement('p'); if (cls) p.className=cls;
    p.textContent=text; parent.appendChild(p); return p;
  };
  const note=(parent,n)=>{
    const box=document.createElement('div'); box.className='plant-guidance-note';
    const title=document.createElement('b'); title.textContent=n.area+(n.topic?' · '+n.topic:''); box.appendChild(title);
    paragraph(box,n.text);
    const source=PLANT_GUIDANCE_SOURCES[n.source], line=document.createElement('p'); line.className='plant-guidance-source';
    const a=document.createElement('a'); a.textContent=source.label; a.href=source.url;
    a.target='_blank'; a.rel='noopener noreferrer'; line.append(a,` · Reviewed ${n.reviewed}`);
    box.appendChild(line); parent.appendChild(box);
  };
  paragraph(host,LOCAL_NATIVE_UNKNOWN,'plant-guidance-scope');
  const details=document.createElement('details');
  const summary=document.createElement('summary'); summary.textContent='Reviewed range and site notes'; details.appendChild(summary);
  if (g.origin.length){
    const h=document.createElement('h3'); h.textContent='Species native range'; details.appendChild(h);
    g.origin.forEach(n=>note(details,n));
    if (g.selection) paragraph(details,'The species range does not verify the origin of a nursery selection.');
  } else paragraph(details,'No narrower native-range review is recorded for this plant yet.');
  if (g.site.length){
    const h=document.createElement('h3'); h.textContent='Growing conditions'; details.appendChild(h);
    g.site.forEach(n=>note(details,n));
  } else paragraph(details,'No additional reviewed site qualifications are recorded yet.');
  paragraph(details,SITE_GUIDANCE_SCOPE,'plant-guidance-scope');
  host.appendChild(details); return host;
}
function openPlantGuidance(ref){
  const P=refDef(ref); if (!P) return;
  hidePlantCard();
  $('plantGuidanceTitle').textContent=P.name;
  setBotanical($('plantGuidanceLatin'),P.latin);
  const body=$('plantGuidanceBody'); body.innerHTML=''; body.appendChild(buildPlantGuidance(ref));
  const panel=$('plantGuidanceScreen').querySelector('.panel'); if (panel) panel.scrollTop=0;
  openOverlay('plantGuidanceScreen','#btnPlantGuidanceClose');
}
/* Opens the reviewed origin and site notes. Without `always` it appears only
   for a plant that has some. */
function plantGuidanceButton(ref,always=false){
  const g=plantGuidance(ref);
  if (!always && !g.site.length && !g.origin.length) return null;
  const b=document.createElement('button'); b.type='button';
  b.className='plant-guidance-button';
  b.textContent='Local origin & site notes';
  b.setAttribute('aria-haspopup','dialog');
  b.onclick=()=>openPlantGuidance(ref); return b;
}

/* ---------- HUD readouts (hint, mobile action button, top/bottom bars) ---------- */
let lastHint='', lastAct='';
/* setHint, setActButton and updatePreviewToggle run on EVERY rendered frame
   (updateHUD), and a classList.add/remove/toggle is a DOM attribute write even
   when the class is already in that state — it runs the attribute update steps
   and queues a mutation record — so they were six class writes a frame that
   changed nothing. hudClass writes only on a real change, the classList twin of
   hudText below. */
function hudClass(el,cls,on){
  if (el && el.classList.contains(cls)!==!!on) el.classList.toggle(cls,!!on);
}
function setHint(txt){
  const el=document.getElementById('actionHint');
  if (!ENABLE_ACTION_HINT){
    hudClass(el,'hidden',true);
    if (lastHint!==''){ lastHint=''; el.textContent=''; }
    return;
  }
  hudClass(el,'hidden',false);
  if (txt!==lastHint){ lastHint=txt; el.textContent=txt; }
}
function setActButton(){ // the big mobile do-it button, labeled by context
  if (!ENABLE_MOBILE_ACT_BUTTON){
    hudClass(document.getElementById('btnAct'),'hidden',true);
    hudClass(document.getElementById('actionHint'),'hidden',!ENABLE_ACTION_HINT);
    lastAct='';
    return;
  }
  let label=null;
  if (game.tool==='hand') label=null;
  else if (game.tool==='shovel') label=game.brushSize>1?`Erase ${game.brushSize}-wide`:'Erase here';
  else if (game.tool==='path') label='Lay path';
  else if (game.tool==='bed') label='Dig bed';
  else if (game.tool==='water') label='Add water';
  else if (game.tool==='raise') label='Raise grade';
  else if (game.tool==='lower') label='Lower grade';
  else if (game.tool==='level') label='Level grade';
  else if (game.tool==='fence') label=fenceDraft().gate?'Place gate':'Place fence';
  else if (game.tool==='light') label='Place light';
  else if (game.tool==='firepit') label='Place fire pit';
  else if (game.tool==='pergola') label='Place pergola';
  else if (game.tool==='pet') label='Place pet';
  else if (game.tool==='edging') label=edgingDraft()==='none'?'Lift edging':'Edge this bed';
  else if (game.tool==='crossing') label=crossingDraft()==='none'?'Lift crossing':'Lay crossing';
  else if (game.tool==='survey') label=surveyLabel();
  else if (game.tool==='wall') label='Face the terrace';
  else if (game.tool==='terrace') label='Build terrace';
  else if (game.tool==='berm') label=bermDraft().h<0?'Dig a swale':'Shape a berm';
  else if (game.tool==='pot') label='Set down a pot';
  else if (game.tool==='seat') label='Place seating';
  else if (game.tool==='pot') label='Set down a pot';
  else if (game.tool==='seat') label='Place seating';
  else if (game.tool==='building-edit') label=buildingEditMode()==='remove'?'Trim footprint'
    :buildingEditMode()==='rename'?'Name footprint':'Extend footprint';
  else if (game.tool==='building-edit') label=buildingEditMode()==='remove'?'Trim footprint'
    :buildingEditMode()==='rename'?'Name footprint':'Extend footprint';
  else if (game.tool==='house'||game.tool==='building') label=null; // site objects place by direct canvas tap
  else if (PLANTS[game.tool]) label=game.drift?'Plant a drift':'Plant here';
  const state=(baseZoom<1 && label) ? label : '';
  if (state!==lastAct){ lastAct=state;
    const b=document.getElementById('btnAct');
    b.classList.toggle('hidden',!state);
    if (state) b.textContent=state;
    // the big button replaces the instructional hint on phones
    document.getElementById('actionHint').classList.toggle('hidden',!!state||!ENABLE_ACTION_HINT);
  }
}
/* the time readout string. This is a planner — real days are meaningless (a
   garden day is 20s), so it shows the season and how far through it we are. */
/* the season box fill colour — Kevin's palette: easter green, dark green, the
   existing fall bronze, a darker winter blue. Spring is 5.5% deeper than the
   original #7fc24e: it is the lightest band, so in DARK theme it is the one
   that decides how far .season-fill's opacity can be pushed, and this is what
   buys the current .55 while the season name still clears WCAG AA (4.52:1).
   See the .season-fill note in styles.css before changing either. */
const SEASON_FILL = { Spring:'#78b74a', Summer:'#2f7d3a', Fall:'#c97f3f', Winter:'#3f6190' };
// game-ms added per real-ms while holding the season box (~2 garden days/sec)
const FF_RATE = 40;
// how much real time one fast-forward frame may bank. See the note in frame().
const FF_MAX_STEP_MS = 250;
function clockMeta(){
  const cal=calClock(), sf=((cal.day-1)+cal.frac)/DAYS_PER_SEASON;
  return `${cal.season} · ${sf<0.34?'early':sf<0.67?'mid':'late'} season`;
}
/* the top-bar day/night toggle: promoted out of the Layers overlay menu, it
   flips game.layerVis.night (which relights the world and switches lighting on).
   Shows the current state — sun by day, moon by night. */
function updateDayNightBtn(){
  const b=document.getElementById('btnDayNight'); if (!b) return;
  const night=!!game.layerVis.night;
  if (b._night===night) return;   // runs per frame — write only on change
  b._night=night;
  setUiIcon(b,night?'moon':'sun');
  b.classList.toggle('on',night);
  b.title=night?'Switch to day':'Switch to night (preview lighting)';
}
/* The rendering lens lives in the Time menu (#previewToggle) and nowhere else.
   It had a top-bar chip for a while — an icon of a coneflower at two ages, so
   the chip demonstrated the lens rather than symbolising it — but the bar is
   already tight at 360px and the chip was clutter face-up in it. The seg keeps
   the explanatory copy, which is what the chip could never carry anyway. */
function updatePreviewToggle(){
  const wrap=document.getElementById('previewToggle'); if (!wrap) return;
  hudClass(wrap,'hidden',false);
  hudClass(document.getElementById('btnPreviewToday'),'on',game.previewMode!=='established');
  hudClass(document.getElementById('btnPreviewEstablished'),'on',game.previewMode==='established');
  const note=document.getElementById('previewModeNote');
  if (note && note._mode!==game.previewMode){   // per-frame: write only on change
    note._mode=game.previewMode;
    note.textContent=game.previewMode==='established'
      ? 'Shows every perennial grown in, as it stands this season: cut back in spring, full by summer. Trees and shrubs keep the height you chose. Garden time does not move.'
      : 'Shows current growth, bloom timing, and establishment.';
  }
}
function setPreviewMode(mode){
  mode = mode==='established' ? 'established' : 'today';
  if (game.previewMode===mode){ updatePreviewToggle(); return; }
  // the plants on screen grow (or shrink) to the new lens, read off them BEFORE it changes (LENS, renderer.js)
  lensSwitch();
  game.previewMode=mode;
  game.dirty=true;
  updatePreviewToggle();
  if (game.inGarden&&hasStorage) saveSolo(true);
  // No toast: the seg the gardener just pressed shows the new lens, and so
  // does the garden under it.
}
// updateHUD runs every rendered frame; assigning textContent replaces the text
// node even when the string is identical (a real DOM mutation + style recalc
// 60x/s), so every write here is guarded by a last-written cache on the
// element — the same pattern the season fill below has always used.
function hudText(id,txt){ const el=document.getElementById(id);
  if (el && el._t!==txt){ el._t=txt; el.textContent=txt; } }
/* The season's name ROLLS over when it changes: the old name slides up out of
   the box and the new one rises into its place (styles.css, .season-roll).
   Guarded like hudText, so it does DOM work only on the frame the season
   turns, never per frame. The outgoing name is one kept span (aria-hidden: the
   real name is already the new one), and the two classes alternate so a turn
   arriving mid-roll (a quick Skip, a long fast-forward) starts over without a
   forced reflow. No roll on the first name a garden shows. */
function hudSeasonName(txt){
  const el=document.getElementById('seasonName');
  if (!el || el._t===txt) return;
  const was=el._t, same=el._garden===game.worldId;
  el._t=txt; el.textContent=txt; el._garden=game.worldId;
  if (!was || !same || !game.inGarden || reducedMotion() || !el.parentNode || !el.parentNode.insertBefore) return;
  let out=el._out;
  if (!out){
    out=el._out=document.createElement('span');
    out.className='season-name season-name-out'; out.setAttribute('aria-hidden','true');
  }
  if (out.parentNode!==el.parentNode) el.parentNode.insertBefore(out,el);
  out.textContent=was;
  el._roll=el._roll==='season-roll' ? 'season-roll2' : 'season-roll';
  const host=el.parentNode, cls=el._roll;
  host.classList.remove('season-roll','season-roll2'); host.classList.add(cls);
  afterMotion(el,500,()=>{ if (el._roll===cls){ host.classList.remove(cls); if (out.parentNode) out.parentNode.removeChild(out); } });
}
/* the per-tool instruction for #actionHint (only built while that hint is enabled) */
function actionHintText(){
  return game.tool==='building'
    ? 'Tap exterior corners, then tap the first corner or Close to finish'
    : game.tool==='house'
    ? 'Hover shows where the house lands — click to set it down'
    : game.tool==='hand'
    ? 'Hand: drag the map to pan'
    : game.tool==='shovel'
    ? `Erase (${game.eraseMode==='all'?'everything':game.eraseMode+' only'}, ${game.brushSize}-wide) — tap or drag`
    : game.tool==='water'
    ? 'Drag to paint ponds, rivers, and lakes'
    : game.tool==='fence'
    ? `Drag to draw ${fenceLabel().toLowerCase()} runs`
    : game.tool==='light'
    ? `Drag to place ${lightLabel().toLowerCase()}`
    : game.tool==='firepit'
    ? `Tap clear ground to place a ${firepitLabel().toLowerCase()}`
    : game.tool==='building-edit'
    ? (buildingEditMode()==='rename' ? 'Tap a footprint to name it'
      : buildingEditMode()==='remove' ? `Tap or drag to trim tiles off a footprint (${game.brushSize}-wide)`
      : `Tap or drag ground touching a footprint to extend it (${game.brushSize}-wide)`)
    : game.tool==='pot'
    ? `Tap or drag to set down ${potLabel().toLowerCase()} — paving is fine`
    : game.tool==='seat'
    ? `Tap or drag to place ${seatLabel().toLowerCase()}`
    : game.tool==='terrace'
    ? (game.fillMode ? 'Tap a bed to build all of it to this height' : 'Drag corner to corner for a terrace, or tap for a raised bed')
    : game.tool==='berm'
    ? (bermDraft().h<0 ? 'Drag out the box a swale fills, or tap for one' : 'Drag out the box a berm fills, or tap for one')
    : game.tool==='wall'
    ? 'Tap a terrace or sunken patio to face all of it'
    : game.tool==='pet'
    ? `Tap a clear spot to settle your ${petLabel()}`
    : 'Tap a tile to place · drag to paint a run';
}
function updateHUD(){
  const cal=calClock();
  syncStartHere();   // returns on booleans unless a new garden's checklist is up
  hudSeasonName(cal.season);
  // A planner: real days are meaningless (a day is 20s), so the readout shows
  // the season + how far through it. The internal clock is unchanged.
  const seasonFrac=((cal.day-1)+cal.frac)/DAYS_PER_SEASON;
  const phase=seasonFrac<0.34?'Early season':seasonFrac<0.67?'Mid-season':'Late season';
  hudText('seasonPhase',phase);
  // the season box fills across the whole season, tinted by the season colour
  const fill=document.getElementById('seasonFill');
  if (fill){
    /* Moved, not resized. The fill is the box's full width and slides in from
       the left (styles.css), so a step is a transform: no layout. As a width it
       was a layout of the top bar on every frame of a fast-forward (113 a second
       measured), which also left the layout dirty for whatever read it next. */
    const w=Math.round(seasonFrac*1000)/10;
    if (w!==game._fillW){ fill.style.transform='translateX('+(w-100).toFixed(1)+'%)'; game._fillW=w; }
    const fillBg=game.pausedAt ? '#8c867c' : (SEASON_FILL[cal.season]||'#7fc24e');
    if (fillBg!==game._fillBg){ fill.style.background=fillBg; game._fillBg=fillBg; }
  }
  updateDayNightBtn();
  updatePreviewToggle();
  /* The hint is switched off (ENABLE_ACTION_HINT), and setHint ignores its
     argument then, so do not build the string — a template literal and a
     label lookup per frame for text nobody is shown. */
  setHint(ENABLE_ACTION_HINT ? actionHintText() : '');
  setActButton();
  const sd=absDay();
  if (sd!==game.lastDay){
    if (game.lastDay>=0 && sd%DAYS_PER_SEASON===0)
      toast(cal.season==='Spring'
        ? 'Spring. Last year is cut back — everything starts small and grows again.'
        : `${cal.season} begins. Watch the garden change.`);
    game.lastDay=sd;
    /* A day change is worth banking immediately — unless time is being held
       forward, when the calendar crosses a day every 500ms and NOTHING in the
       model moves but the clock. Writing the whole garden twice a second to
       persist one number is pure write amplification, and it is what the save
       backlog was made of. Hand it to the settling autosave instead: its
       deadline is pushed past every tick, so a sustained hold writes nothing
       and releasing the hold banks it once (see resetFF in screens.js).
       Backgrounding and pagehide still save regardless. */
    if (game.inGarden&&hasStorage){
      if (game.ffActive) requestGardenAutosave();
      else saveSolo(true);
    }
  }
}

/* ---------- screens ---------- */
const $=id=>document.getElementById(id);
function show(id){ ['menuScreen','worldsScreen','designScreen','libraryScreen','guideScreen','dailyScreen'].forEach(s=>
  $(s).classList.toggle('hidden',s!==id));
  if (id==='menuScreen'){ menuSeasonOwnScheme(); refreshMenuCards(); }
  syncStatusBand();
  /* and again once the screen has settled: Your gardens and the daily challenge
     fill in what they show after reading storage, which can change what is
     under the band */
  clearTimeout(showBandTimer); showBandTimer=setTimeout(syncStatusBand,400);
}
let showBandTimer=0;
function overlayController(id){ return document.querySelector(`[aria-controls="${id}"]`); }
function overlayFocusables(el){
  if (!el) return [];
  return Array.from(el.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'))
    .filter(n=>!n.classList.contains('hidden') && n.getAttribute('aria-hidden')!=='true');
}
/* ---------- chrome motion ----------
   Small one-shot movements for the chrome: entrances, exits and a changed
   value rolling over. Transform and opacity only (the chrome sits over an
   animating canvas), plain CSS keyframes (so the one [data-motion="reduce"]
   rule reaches them), and nothing loops. These two helpers are the JS half:
   a class put on for one run of its keyframes, and a callback when a node's
   own animation ends.

   afterMotion runs fn once, on the node's OWN animationend (a child's bubbles
   up with another target and does not count) or after `ms`, whichever is first.
   The timeout is what makes it safe: a node that is display:none, in a
   background tab, or under reduced motion with no animation at all never
   sends the event. Returns a cancel function. */
function afterMotion(node,ms,fn){
  let done=false, timer=0;
  const off=()=>{ if (node && node.removeEventListener) node.removeEventListener('animationend',finish); };
  function finish(e){ if (done || (e && e.target!==node)) return; done=true; clearTimeout(timer); off(); fn(); }
  if (node && node.addEventListener) node.addEventListener('animationend',finish);
  timer=setTimeout(finish,ms);
  return ()=>{ if (done) return; done=true; clearTimeout(timer); off(); };
}
/* cls on for one run of its keyframes, then off, so the next time it is put on
   it plays again (ngPop's idea, with afterMotion's timeout behind it). */
function motionOnce(node,cls,ms=700){
  if (!node || !node.classList) return;
  node.classList.add(cls);
  afterMotion(node,ms,()=>node.classList.remove(cls));
}
/* An exit that does not change what the app knows. The element is given
   `hidden` AT ONCE, as it always was, so every question asked of it ("is it
   open?", Escape, the focus trap, the next press, the tool hint stepping round
   it) has the answer it had before; .motion-out only keeps it PAINTED while its
   exit animation runs (styles.css: .hidden does not apply under .motion-out),
   inert and click-through, and the timeout takes it off by `ms` even if the
   animation never reports. Reduced motion hides it as it always did. Used by
   the overlays (closeOverlay, MOTION_EXIT_MS) and by Start here. */
const MOTION_EXIT_MS=150;
function motionOutStop(el){
  if (!el || !el.classList) return;
  if (el._outStop){ el._outStop(); el._outStop=null; }
  if (el.classList.contains('motion-out')){
    el.classList.remove('motion-out');
    if (el.removeAttribute) el.removeAttribute('inert');
  }
}
function motionOut(el,ms=MOTION_EXIT_MS){
  motionOutStop(el);
  if (!el || !el.classList || !el.setAttribute || reducedMotion()) return;
  el.classList.add('motion-out'); el.setAttribute('inert','');
  el._outStop=afterMotion(el,ms,()=>{ el._outStop=null; motionOutStop(el); });
}
/* A change of view on a phone's reading surface, given a DIRECTION: the Plant
   Library's categories -> list -> plant, and the guidebook's list -> tool.
   Forward, the new view comes in from the right while the one it replaces goes
   off to the left; back is the reverse, so Back reads as the way you came. Both
   move and they are never seen together: the old one is gone in the first
   third and the new one fades in after it (the shared-axis idea), so two lists
   never read through each other.

   The view being left is already hidden as far as the app knows (its
   [data-libview] / [data-guideview] selector says display:none, and every
   question asked of it answers as before). .view-leaving only keeps it PAINTED,
   laid over the body (position:absolute) so the new view takes its place in
   flow at once, inert and click-through, for the length of the slide. Nothing
   waits on it: the new view is measured the moment it is shown, which the
   guidebook's canvas depends on (syncGuideView before renderGuideDetail).

   No layout (the sandbox) or reduced motion swaps the two as before.
   `onLeft` runs once the old view has gone, and NOT if the slide is stopped
   early (the same view coming back in, a tier crossing): whoever stops it is
   about to rebuild that view anyway. */
const VIEW_SLIDE_MS=260;
function viewSlideStop(el){
  if (!el || !el.classList) return;
  if (el._slideStop){ el._slideStop(); el._slideStop=null; }
  el.classList.remove('view-in','view-back-in','view-leaving','view-back-out');
  if (el._slideInert){ el._slideInert=false; if (el.removeAttribute) el.removeAttribute('inert'); }
}
function viewSlide(incoming,outgoing,back,onLeft){
  viewSlideStop(incoming); viewSlideStop(outgoing);
  if (!incoming || incoming===outgoing || reducedMotion() || !hasLayout()) return false;
  incoming.classList.add(back?'view-back-in':'view-in');
  incoming._slideStop=afterMotion(incoming,VIEW_SLIDE_MS+80,()=>{
    incoming._slideStop=null; incoming.classList.remove('view-in','view-back-in'); });
  if (!outgoing) return true;
  outgoing.classList.add('view-leaving');
  if (back) outgoing.classList.add('view-back-out');
  if (outgoing.setAttribute && !(outgoing.hasAttribute && outgoing.hasAttribute('inert'))){
    outgoing.setAttribute('inert',''); outgoing._slideInert=true;
  }
  outgoing._slideStop=afterMotion(outgoing,VIEW_SLIDE_MS+80,()=>{
    outgoing._slideStop=null; viewSlideStop(outgoing); if (onLeft) onLeft(); });
  return true;
}
function openOverlay(id,focusSelector){
  const el=$(id); if (!el) return null;
  el._returnFocus=document.activeElement && document.activeElement.focus ? document.activeElement : null;
  motionOutStop(el);
  el.classList.remove('hidden');
  const ctl=overlayController(id); if (ctl) ctl.setAttribute('aria-expanded','true');
  syncStatusBand();   // a scrim dims the top of the screen, so the band has to dim too
  requestAnimationFrame(()=>{
    if (el.classList.contains('hidden')) return;
    const target=(focusSelector&&el.querySelector(focusSelector)) || overlayFocusables(el)[0] || el.querySelector('.panel') || el;
    if (target && target.focus) target.focus({preventScroll:true});
  });
  return el;
}
function closeOverlay(id,restoreFocus=true){
  const el=$(id); if (!el) return;
  if(id==='challengeFinishScreen'&&typeof clearDailyShare==='function')clearDailyShare();
  const wasOpen=!el.classList.contains('hidden');
  el.classList.add('hidden');
  if (wasOpen) motionOut(el);
  if (wasOpen) syncStatusBand();   // a leaving overlay is click-through, so it is not counted
  const ctl=overlayController(id); if (ctl) ctl.setAttribute('aria-expanded','false');
  const back=el._returnFocus; el._returnFocus=null;
  if (restoreFocus && back && back.isConnected!==false && back.focus) back.focus({preventScroll:true});
}
function trapOverlayFocus(el,e){
  if (!el || e.key!=='Tab') return false;
  const nodes=overlayFocusables(el); if (!nodes.length){ e.preventDefault(); return true; }
  const first=nodes[0], last=nodes[nodes.length-1], active=document.activeElement;
  const outside=!el.contains || !el.contains(active);
  if (e.shiftKey && (active===first || outside)){ e.preventDefault(); last.focus(); return true; }
  if (!e.shiftKey && (active===last || outside)){ e.preventDefault(); first.focus(); return true; }
  return false;
}
function suspendClock(){
  if (!game.inGarden || game.pausedAt || game.clockSuspended) return;
  game.elapsedMs=elapsedGameMs();
  game.clockSuspended=true;
  game.startTs=Date.now();
}
function resumeClockSession(){
  if (!game.inGarden || !game.clockSuspended) return;
  game.clockSuspended=false;
  game.startTs=Date.now();
}
function pauseClock(){
  if (!game.inGarden || game.pausedAt) return;
  game.elapsedMs=elapsedGameMs();
  game.pausedAt=Date.now();
  game.clockSuspended=false;
  game.startTs=Date.now();
}
function resumeClock(){
  if (!game.pausedAt) return;
  game.pausedAt=0;
  game.clockSuspended=false;
  game.startTs=Date.now();
}
/* the time dropdown's backdrop is pointer-transparent (see styles.css), so
   the season box keeps working while it's open — dismissal is this capture
   listener: any press outside the panel (and off the box, whose own handler
   toggles) closes the menu, and the press still acts on what it hit. */
function pauseOutsidePress(e){
  const ps=$('pauseScreen');
  if (ps.classList.contains('hidden')) return;
  const panel=ps.querySelector('.panel'), box=$('btnSeasonBox');
  if ((panel && panel.contains(e.target)) || (box && box.contains(e.target))) return;
  closePause();
}
function openPause(){
  const ps=$('pauseScreen');
  $('pauseMeta').textContent=clockMeta();
  $('btnPauseResume').textContent=game.pausedAt?'Resume':'Pause day';
  updatePreviewToggle();
  openOverlay('pauseScreen');
  document.addEventListener('pointerdown',pauseOutsidePress,true);
  // drop the panel down under the season box, left-aligned to it
  const box=$('btnSeasonBox'), p=ps.querySelector('.panel');
  if (box && p){ const r=box.getBoundingClientRect();
    p.style.top=(r.bottom+10)+'px';
    p.style.left=Math.max(8,Math.round(r.left))+'px'; }
  skipPrewarm=true;           // Skip is one tap away: start preparing where it goes
}
function closePause(){
  closeOverlay('pauseScreen');
  document.removeEventListener('pointerdown',pauseOutsidePress,true);
  skipPrewarm=false;
}
function toggleClock(){
  if (game.pausedAt){ resumeClock(); toast('Day started.'); }
  else { pauseClock(); toast('Day paused.'); }
  updateHUD();
}
/* ---------- a Skip lands in ONE frame ----------
   A Skip turns every plant, structure and the ground to another season at
   once, and it is the palette-comparison control, so it runs without the
   crossfade the clock's own turns hide behind. Applied on the click, every
   visible sprite and the ground needed re-baking at once: done in the frame
   that was a 280ms hitch, and spread over frames (with the old season standing
   in) it was a wipe down the screen with the lawn a season behind — measured,
   355 plants still in the old season on the first frame, clearing top to
   bottom over 21 frames, the ground flipping on the 12th.
   So a Skip is PREPARED first: `pendingSkip` names the destination, the
   renderer holds the complete current picture and prepares the destination
   scene, sprites and ground with one shared frame budget. The Skip lands only
   when that exact view is ready (landPreparedSkip, skipPrepared). A slow device
   takes more frames; a timeout never reveals unfinished seasonal artwork.
   Opening the time menu starts that preparation early (`skipPrewarm`), since
   Skip is one tap away: at the ordinary look-ahead budget it is usually done
   before the finger gets there, and the Skip is instant.
   A second Skip while one is pending goes a season further. Same-season year
   skips also prepare: growth and bloom can change even with the same palette.
   The held picture lets those sprites safely replace the current season's.
   Both clock paths wait with the picture, without changing the user's pause
   or hold controls. Only a Skip outside a garden lands immediately. */
let pendingSkip=null, skipPrewarm=false;
function skipPending(){ return !!pendingSkip; }
function holdSkipClock(elapsed){
  if (game.skipClockHeld) return;
  game.elapsedMs=elapsed; game.startTs=Date.now();
  game.skipClockHeld=true;
}
function releaseSkipClock(){
  if (!game.skipClockHeld) return;
  game.startTs=Date.now(); game.skipClockHeld=false;
}
function seasonOfDay(d){ return SEASONS[((Math.floor(d/DAYS_PER_SEASON)%4)+4)%4]; }
function nextSeasonStartDay(from){ return (Math.floor(from/DAYS_PER_SEASON)+1)*DAYS_PER_SEASON; }
function skipAheadTarget(){
  if (!game.inGarden) return null;
  const d=pendingSkip ? pendingSkip.day : (skipPrewarm ? nextSeasonStartDay(absDay()) : null);
  if (d===null) return null;
  return {season:seasonOfDay(d), at:(d-game.dayOffset)*DAY_MS, skip:!!pendingSkip, prewarm:!pendingSkip};
}
function requestSkipTo(targetDay,done){
  const elapsed=elapsedGameMs();
  if (targetDay<=Math.floor(elapsed/DAY_MS)+game.dayOffset) return;
  // Bank the same instant used to validate the destination, before releasing
  // an old preparation can spend any time near a season boundary.
  if (game.inGarden) holdSkipClock(elapsed);
  const season=seasonOfDay(targetDay);
  resetSkipPreparation();
  if (!game.inGarden){
    pendingSkip=null;
    try{ skipToAbsDay(targetDay); } finally { releaseSkipClock(); }
    done(); return;
  }
  pendingSkip={day:targetDay, season, t0:performance.now(), done};
}
function landPreparedSkip(){
  if (pendingSkip && !game.photo && skipPrepared(pendingSkip)) landSkipNow(true);
}
// also called by anything that must not leave a Skip hanging: quitting, hiding
function landSkipNow(fromRender){
  const p=pendingSkip; if (!p) return;
  pendingSkip=null;
  resetSkipPreparation();
  try{
    if (p.day<=absDay()) return;        // another operation replaced the clock
    skipToAbsDay(p.day,!!fromRender);
  } finally { releaseSkipClock(); }
  p.done();
}
function cancelPendingSkip(){ pendingSkip=null; skipPrewarm=false; resetSkipPreparation(); releaseSkipClock(); }
function skipToAbsDay(targetDay,deferSave){
  const d=absDay();
  if (targetDay<=d) return;
  game.dayOffset += targetDay-d;
  // Land exactly on the new season/year start, not partway through its first
  // day. A garden day is only 20s, so the sub-day remainder the clock carried
  // would otherwise burn off the instant you arrive (skip while 90% through a
  // day and the new season's day 1 is already almost over). Bank whole days and
  // restart the running segment from zero — correct whether paused or running.
  const egm=elapsedGameMs(), rem=egm%DAY_MS;
  if (rem){ game.elapsedMs=egm-rem; game.startTs=Date.now(); }
  // Skip is also the palette-comparison control. Do not blend the old green
  // season over the new one: green + burgundy briefly reads muddy yellow-brown.
  suppressNextSeasonFade();
  game.dirty=true;
  // landed from inside render: the save's clone waits for the frame to finish
  if (game.inGarden&&hasStorage){ if (deferSave) setTimeout(()=>saveSolo(true),0); else saveSolo(true); }
}
function skipNextSeason(){
  const from=pendingSkip?pendingSkip.day:absDay();
  requestSkipTo(nextSeasonStartDay(from),()=>{
    $('pauseMeta').textContent=clockMeta();
    toast(`${calClock().season} begins.`);
  });
}
function skipNextYear(){
  const from=pendingSkip?pendingSkip.day:absDay(), yearLen=DAYS_PER_SEASON*SEASONS.length;
  requestSkipTo((Math.floor(from/yearLen)+1)*yearLen,()=>{
    $('pauseMeta').textContent=clockMeta();
    toast(`Year ${calClock().year} begins.`);
  });
}
