/* Botanical names set by run (botanicalRuns, core.js): genus, species and an
   infraspecific epithet italic; the hybrid sign, rank words, group names, trade
   names and the quoted cultivar epithet upright. Loaded after game.test.js in
   the same sandbox (see run.js). */
testFile('botanical.test.js');

const bnMarked = s => botanicalRuns(s).map(r => r.i ? '_' + r.t + '_' : r.t).join('');

test('botanical names: epithets italic, cultivar, rank, group and trade names upright', () => {
  const cases = [
    ["Schizachyrium scoparium", "_Schizachyrium scoparium_"],
    ["Calamagrostis × acutiflora 'Karl Foerster'", "_Calamagrostis_ × _acutiflora_ 'Karl Foerster'"],
    ["Acer x freemanii 'Armstrong'", "_Acer_ × _freemanii_ 'Armstrong'"],
    ["Athyrium niponicum var. pictum 'Burgundy Lace'", "_Athyrium niponicum_ var. _pictum_ 'Burgundy Lace'"],
    ["Molinia caerulea subsp. caerulea 'Moorhexe'", "_Molinia caerulea_ subsp. _caerulea_ 'Moorhexe'"],
    ["Cornus florida f. rubra", "_Cornus florida_ f. _rubra_"],
    ["Hylotelephium (Herbstfreude Group) 'Herbstfreude'", "_Hylotelephium_ (Herbstfreude Group) 'Herbstfreude'"],
    ["Heuchera 'Palace Purple'", "_Heuchera_ 'Palace Purple'"],
    ["Echinacea purpurea Sombrero Salsa Red", "_Echinacea purpurea_ Sombrero Salsa Red"],
    ["Geranium 'Gerwat' ROZANNE", "_Geranium_ 'Gerwat' ROZANNE"],
    ["x Hesperotropsis leylandii 'Castlewellan'", "× _Hesperotropsis leylandii_ 'Castlewellan'"],
    ["Baptisia sphaerocarpa 'Screamin' Yellow'", "_Baptisia sphaerocarpa_ 'Screamin' Yellow'"],
    ["Prunus salicina × Prunus americana hybrids 'Toka'", "_Prunus salicina_ × _Prunus americana_ hybrids 'Toka'"],
    ["Lilium Oriental Group", "_Lilium_ Oriental Group"],
    ["Buxus sempervirens / hybrids", "_Buxus sempervirens_ / hybrids"],
    ["Nymphaea hardy hybrids", "_Nymphaea_ hardy hybrids"],
    ["Dianthus barbatus 'PAS905052' (Sweet Black Cherry)", "_Dianthus barbatus_ 'PAS905052' (Sweet Black Cherry)"],
  ];
  for (const [name, want] of cases){
    const got = bnMarked(name);
    assert(got === want, `${name}: got ${got}, wanted ${want}`);
  }
});

test('every botanical name in the catalog keeps its text and italicises only epithets', () => {
  const names = new Set();
  for (const k of Object.keys(PLANTS)){
    names.add(PLANTS[k].latin || '');
    for (const v of Object.keys(PLANTS[k].cv || {})) names.add(planBotanicalName(k, v));
  }
  names.delete('');
  assert(names.size > 1500, `expected the whole catalog, got ${names.size} names`);
  for (const s of names){
    const runs = botanicalRuns(s), text = runs.map(r => r.t).join('');
    // the one change of text: a lone "x" between words is the hybrid sign
    assert(text === s.replace(/(^|\s)x(?=\s)/g, '$1×'), `${s}: text changed to ${text}`);
    for (const r of runs) if (r.i){
      assert(!/['‘’()×\/]/.test(r.t), `${s}: italic run "${r.t}" holds a quote, bracket or hybrid sign`);
      assert(!/(^|\s)(subsp|ssp|var|f|cv)\.(\s|$)/.test(r.t), `${s}: italic run "${r.t}" holds a rank word`);
      assert(!/\b(Group|hybrids)\b/.test(r.t), `${s}: italic run "${r.t}" holds a group or "hybrids"`);
    }
    if (/^[A-Z]/.test(s)) assert(runs[0].i, `${s}: the genus should be italic`);
  }
});

test('botanicalHtml escapes the name and marks each run', () => {
  const html = botanicalHtml("Acer x freemanii 'A&B <i>'");
  assert(html === '<span class="bn-i">Acer</span><span class="bn-r bn-k"> × </span>'
    + '<span class="bn-i">freemanii</span><span class="bn-r bn-k"> \'A&amp;B &lt;i&gt;\'</span>', html);
});

test('setBotanical replaces what an element held, run by run', () => {
  const el = document.createElement('em');
  setBotanical(el, 'Old name');
  setBotanical(el, "Heuchera 'Palace Purple'");
  assert(el.children.length === 2, `two runs, got ${el.children.length}`);
  assert(el.children[0].className === 'bn-i' && el.children[0].textContent === 'Heuchera', 'genus italic');
  assert(el.children[1].className === 'bn-r bn-k' && el.children[1].textContent === " 'Palace Purple'",
    'cultivar upright, with room after the italic');
});

test('the plan schedule draws a wrapped name as italic and upright pieces', () => {
  const calls = [];
  const ctx = { font: '10px Atkinson Hyperlegible Next',
    fillText(t, x, y){ calls.push({ t, x, y, font: this.font }); },
    measureText(t){ return { width: t.length * 5 }; } };
  const full = "Calamagrostis x acutiflora 'Karl Foerster'";
  drawBotanicalLines(ctx, ['Calamagrostis x acutiflora', "'Karl Foerster'"], full, 10, 20, 12, 10);
  const lines = calls.map(c => (c.font.startsWith('italic') ? '_' + c.t + '_' : c.t) + '@' + c.y).join('|');
  assert(lines === "_Calamagrostis_@20| × @20|_acutiflora_@20|'Karl Foerster'@32", lines);
  assert(calls[1].x === 10 + 13 * 5 + 1.2, 'room after the italic genus: ' + calls[1].x);
  assert(ctx.font === '10px Atkinson Hyperlegible Next', 'font put back');
  // a line that is not part of the name (cut with an ellipsis) is drawn as it is
  calls.length = 0;
  drawBotanicalLines(ctx, ['Verylongwor…'], 'Verylongword species', 0, 0, 12, 10);
  assert(calls.length === 1 && calls[0].font === '10px Atkinson Hyperlegible Next', 'ellipsised line drawn plainly');
});

test('no screen prints a Latin name without setting its runs', () => {
  const files = ['library.js', 'screens.js', 'tray.js', 'ui.js', 'commands.js', 'io.js'];
  for (const f of files){
    const src = readRepoFile('js/' + f);
    const bad = src.split('\n').filter(l => /textContent\s*=\s*[\w$.()]*\.latin\b/.test(l)
      || />\$\{[^}]*\.latin\}</.test(l) || />\$\{htmlEscape\([^)]*\.latin\)\}</.test(l));
    assert(!bad.length, `${f} sets a Latin name as plain text: ${bad.map(l => l.trim()).join(' | ')}`);
  }
});
