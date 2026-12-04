'use strict';
// Cut the title kid's drawings (icons/SpringHat.png and the rest, on the app
// icon's own 1044x1007 canvas) into the layers the menu stacks: per season a kid
// and a swaying flower, plus the spring hat, the summer glasses and the winks
// (PEEK_ART, js/screens.js; CLAUDE.md, "The kid from the app icon"). Every layer
// is cropped to ONE canvas (U) so they all register. It prints whether the
// layers stack back into each drawing, the flowers' pivots (as percentages of
// that canvas, for PEEK_ART) and the file sizes. It renders in headless Chrome.
// Usage: node dev/make-title-peek.cjs [--write]   (--write replaces icons/peek-*.webp)
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const os = require('os');
const repo = path.resolve(__dirname, '..'), WRITE = process.argv.includes('--write');
const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'title-peek-'));
const { closeTestBrowser } = require(path.join(repo, 'dev', 'close-test-browser.cjs'));
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PROFILE = path.join(outDir, 'chrome-profile');
const DBG = 9355;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const NAMES = ['app-icon-source', 'SpringHat', 'SpringNoHat', 'IconWink', 'SummerSunGlasses', 'FallLeaves', 'WinterHat'];

const CFG = {
  U: [8, 294, 948, 956], OUT: [505, 356], BASE: [172, 318, 842, 950],
  overlap: 5, alphaMin: 24, glassChroma: 34, glassDark: 70, glassRimLum: 150,
  // The flower is one layer over both spring drawings, so they must agree on it.
  // Where her two spring buds were shaded apart (Dec 2026), the hat drawing's,
  // which is how he looks at rest, is used for both: inside this box, rows above
  // the brim, any pixel the no-hat drawing shades differently takes the hat one.
  sameBud: { from: 'SpringHat', into: 'SpringNoHat', box: [400, 360, 520, 460] },
  flowers: {
    summer: { img: 'app-icon-source', seed: [360, 400], pivot: [547, 549], dir: [28, 47] },
    spring: { img: 'SpringNoHat', seed: [465, 425], pivot: [524, 479], dir: [25, 32], onlyWhereSame: 'SpringHat' },
    fall:   { img: 'FallLeaves', seed: [470, 350], pivot: [535, 528], dir: [23, 78] },
    winter: { img: 'WinterHat', seed: [470, 350], pivot: [531, 488], dir: [25, 47] },
  },
};

async function inPage(srcs, cfg) {
  const load = async s => { const i = new Image(); i.src = s; await i.decode(); return i; };
  const W = 1044, H = 1007, N = W * H;
  const D = {};
  for (const k in srcs) { const i = await load(srcs[k]); const c = new OffscreenCanvas(W, H), x = c.getContext('2d'); x.drawImage(i, 0, 0); D[k] = x.getImageData(0, 0, W, H).data; }
  const rep = {};
  // 1. faint pixels more than 6px from anything solid are what an eraser left
  for (const k in D) {
    const a = D[k], near = new Uint8Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] >= cfg.alphaMin)
      for (let dy = -6; dy <= 6; dy++) { const ny = y + dy; if (ny < 0 || ny >= H) continue; for (let dx = -6; dx <= 6; dx++) { const nx = x + dx; if (nx >= 0 && nx < W) near[ny * W + nx] = 1; } }
    let n = 0; for (let p = 0; p < N; p++) if (a[p * 4 + 3] && !near[p]) { a[p * 4] = a[p * 4 + 1] = a[p * 4 + 2] = a[p * 4 + 3] = 0; n++; }
    rep['dust-' + k] = n;
  }
  const dd = (A, B, p) => { const i = p * 4; return Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2]), Math.abs(A[i + 3] - B[i + 3])); };
  const blank = () => new Uint8ClampedArray(N * 4);
  const copyPx = (dst, src, p) => { const i = p * 4; dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2]; dst[i + 3] = src[i + 3]; };
  if (cfg.sameBud) { const { from, into, box: [bx0, by0, bx1, by1] } = cfg.sameBud; let n = 0;
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) { const p = y * W + x; if (dd(D[from], D[into], p) > 2) { copyPx(D[into], D[from], p); n++; } }
    rep.sameBud = n; }

  // 2. each season's flower: flood from the head, never past the cut across the stem
  function flower(f) {
    const d = D[f.img], A = p => d[p * 4 + 3];
    const [px, py] = f.pivot, dl = Math.hypot(f.dir[0], f.dir[1]), ux = f.dir[0] / dl, uy = f.dir[1] / dl;
    const along = (x, y) => (x - px) * ux + (y - py) * uy;
    const same = f.onlyWhereSame ? D[f.onlyWhereSame] : null;
    const ok = p => !same || dd(d, same, p) <= 2;
    const mask = new Uint8Array(N), s0 = f.seed[1] * W + f.seed[0];
    if (A(s0) < cfg.alphaMin) return { error: 'seed is not on the flower: ' + f.img };
    const st = [s0]; mask[s0] = 1; let n = 1, bx0 = W, by0 = H, bx1 = 0, by1 = 0;
    while (st.length) {
      const p = st.pop(), x = p % W, y = (p - x) / W;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const q = ny * W + nx; if (mask[q] || A(q) < cfg.alphaMin || along(nx, ny) > 0 || !ok(q)) continue;
        mask[q] = 1; n++; st.push(q);
      }
    }
    for (let pass = 0; pass < 2; pass++) {   // the soft edge, into faint pixels only
      const add = [];
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const p = y * W + x; if (mask[p] || A(p) === 0 || A(p) >= cfg.alphaMin || along(x, y) > 0 || !ok(p)) continue;
        if (mask[p - 1] || mask[p + 1] || mask[p - W] || mask[p + W]) add.push(p);
      }
      for (const p of add) mask[p] = 1;
    }
    // loose specks near the flower that touch nothing else go with it
    const body = new Uint8Array(N), bs = [Math.round(H * 0.88) * W + Math.round(W / 2)]; body[bs[0]] = 1;
    while (bs.length) { const p = bs.pop(), x = p % W, y = (p - x) / W;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const q = ny * W + nx; if (body[q] || mask[q] || A(q) === 0) continue; body[q] = 1; bs.push(q); } }
    let loose = 0;
    for (let y = Math.max(0, by0 - 12); y <= Math.min(H - 1, by1 + 12); y++) for (let x = Math.max(0, bx0 - 12); x <= Math.min(W - 1, bx1 + 12); x++) {
      const p = y * W + x; if (A(p) && !mask[p] && !body[p] && along(x, y) <= 0 && ok(p)) { mask[p] = 1; loose++; } }
    const kid = new Uint8ClampedArray(d), fl = blank();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x;
      if (mask[p]) { copyPx(fl, d, p); if (along(x, y) <= -cfg.overlap) kid[p * 4 + 3] = 0; } }
    return { kid, fl, n, loose, bbox: [bx0, by0, bx1, by1] };
  }
  const L = {}, F = {};
  for (const s in cfg.flowers) { const r = flower(cfg.flowers[s]); if (r.error) return { error: r.error };
    L[s] = r.kid; L[s + '-flower'] = r.fl; F[s] = { filled: r.n, loose: r.loose, bbox: r.bbox }; }
  rep.flowers = F;

  // 3. spring: the hat is what the hat drawing changed; hair the no-hat drawing
  //    shows outside the hat's outline goes (a layer cannot hide what is under it)
  const SH = D.SpringHat, SN = D.SpringNoHat, hat = blank(); let hatN = 0, flick = 0, hx0 = W, hx1 = 0, hy1 = 0, hRight = null, hLeft = null;
  for (let p = 0; p < N; p++) {
    if (dd(SH, SN, p) > 2) { copyPx(hat, SH, p); hatN++;
      if (SH[p * 4 + 3] >= 128) { const x = p % W, y = (p - x) / W; if (x > hx1) { hx1 = x; hRight = [x, y]; } if (x < hx0) { hx0 = x; hLeft = [x, y]; } if (y > hy1) hy1 = y; } }
  }
  { const core = new Uint8Array(N), near = new Uint8Array(N);
    for (let p = 0; p < N; p++) if (SN[p * 4 + 3] - SH[p * 4 + 3] > 24 && !L['spring-flower'][p * 4 + 3]) core[p] = 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (core[y * W + x]) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H) near[ny * W + nx] = 1; }
    for (let p = 0; p < N; p++) if (near[p] && SN[p * 4 + 3] > SH[p * 4 + 3] && dd(SH, SN, p) > 2 && !L['spring-flower'][p * 4 + 3]) { copyPx(L.spring, SH, p); flick++; } }
  L['spring-hat'] = hat; rep.hat = { px: hatN, flickRemoved: flick, right: hRight, left: hLeft, bottom: hy1 };

  // 4. summer: the glasses are what the sunglasses drawing changed, less the skin
  //    she painted over the tops of his eyes above the frame. That skin is its own
  //    layer (the cover), which stays put and fades as the glasses come down: in
  //    the glasses' layer it slid down with them. A glasses pixel is grey or dark
  //    (frame, lenses, the glint), and the antialiased rim 2px round one.
  const S0 = D['app-icon-source'], SG = D.SummerSunGlasses, gl = blank(), cov = blank();
  const diffSG = new Uint8Array(N), core = new Uint8Array(N), rim = new Uint8Array(N);
  for (let p = 0; p < N; p++) if (dd(SG, S0, p) > 2) { diffSG[p] = 1; const i = p * 4, r = SG[i], g = SG[i + 1], b = SG[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b, chroma = Math.max(r, g, b) - Math.min(r, g, b);
    if (SG[i + 3] >= cfg.alphaMin && (chroma < cfg.glassChroma || lum < cfg.glassDark)) core[p] = 1; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (core[y * W + x])
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H) rim[ny * W + nx] = 1; }
  // a rim pixel as light as skin is skin; and the glasses are ONE piece, so a
  // speck of her brush on its own (the hair stroke over his brow) stays behind
  const isGl = new Uint8Array(N);
  for (let p = 0; p < N; p++) if (diffSG[p] && rim[p]) { const i = p * 4;
    if (core[p] || 0.2126 * SG[i] + 0.7152 * SG[i + 1] + 0.0722 * SG[i + 2] < cfg.glassRimLum) isGl[p] = 1; }
  { const comp = new Int32Array(N), sizes = [0]; let best = 0;
    for (let s = 0; s < N; s++) { if (!isGl[s] || comp[s]) continue; const id = sizes.length, st = [s]; comp[s] = id; let n = 0;
      while (st.length) { const p = st.pop(), x = p % W, y = (p - x) / W; n++;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx; if (isGl[q] && !comp[q]) { comp[q] = id; st.push(q); } } }
      sizes.push(n); if (n > sizes[best]) best = id; }
    for (let p = 0; p < N; p++) if (isGl[p] && comp[p] !== best) isGl[p] = 0;
    rep.glassesPieces = sizes.length - 1; }
  let glN = 0, covN = 0, gy0 = H, gy1 = 0;
  for (let p = 0; p < N; p++) { if (!diffSG[p]) continue;
    if (isGl[p]) { copyPx(gl, SG, p); glN++; const y = Math.floor(p / W); if (SG[p * 4 + 3] >= 128) { if (y < gy0) gy0 = y; if (y > gy1) gy1 = y; } }
    else { copyPx(cov, SG, p); covN++; } }
  L['summer-glasses'] = gl; L['summer-cover'] = cov; rep.glasses = { px: glN, cover: covN, top: gy0, bottom: gy1 };

  // 5. the wink: what the wink drawing changed, grown 4px over pixels that are
  //    the same face anyway, so a layer scaled down on its own has no seam.
  //    Winter keeps only the part its hat and hair leave showing.
  const WK = D.IconWink, wmask = new Uint8Array(N);
  for (let p = 0; p < N; p++) if (dd(WK, S0, p) > 2) wmask[p] = 1;
  const grown = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (wmask[y * W + x])
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H) grown[ny * W + nx] = 1; }
  const wink = blank(), wwink = blank(); let wN = 0, wwN = 0, wwBlocked = 0;
  const others = ['SpringHat', 'SpringNoHat', 'FallLeaves'];
  let shared = true;
  for (let p = 0; p < N; p++) { if (!grown[p] || (!wmask[p] && WK[p * 4 + 3] < 255)) continue;
    for (const o of others) if (dd(D[o], S0, p) > 2) shared = false;
    copyPx(wink, WK, p); wN++;
    if (dd(D.WinterHat, S0, p) <= 2) { copyPx(wwink, WK, p); wwN++; } else if (wmask[p]) wwBlocked++; }
  L.wink = wink; L['winter-wink'] = wwink; rep.wink = { px: wN, sharedBySpringAndFall: shared, winterPx: wwN, winterBlocked: wwBlocked };

  // 6. do the layers put each drawing back together? (full size, before scaling)
  const comp = (layers) => { const c = new OffscreenCanvas(W, H), g = c.getContext('2d');
    for (const l of layers) { const t = new OffscreenCanvas(W, H); t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(l), W, H), 0, 0); g.drawImage(t, 0, 0); }
    return g.getImageData(0, 0, W, H).data; };
  const cmp = (got, want) => { let n = 0, max = 0, box = [W, H, -1, -1], ex = []; for (let p = 0; p < N; p++) { const e = dd(got, want, p); if (e > 8) { n++; const x = p % W, y = (p - x) / W; if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y; if (x > box[2]) box[2] = x; if (y > box[3]) box[3] = y; if (e > 60 && ex.length < 12) ex.push([x, y, e, got[p*4+3], want[p*4+3]]); } if (e > max) max = e; } return { off: n, max, box, ex }; };
  rep.rebuild = {
    springHat: cmp(comp([L.spring, L['spring-hat'], L['spring-flower']]), SH),
    springNoHat: cmp(comp([L.spring, L['spring-flower']]), SN),
    summer: cmp(comp([L.summer, L['summer-flower']]), S0),
    summerGlasses: cmp(comp([L.summer, L['summer-cover'], L['summer-glasses'], L['summer-flower']]), SG),
    wink: cmp(comp([L.summer, L.wink, L['summer-flower']]), WK),
    fall: cmp(comp([L.fall, L['fall-flower']]), D.FallLeaves),
    winter: cmp(comp([L.winter, L['winter-flower']]), D.WinterHat),
  };

  // 7. crop to U, scale to OUT, encode
  const [x0, y0, x1, y1] = cfg.U, [OW, OH] = cfg.OUT, files = {};
  for (const k in L) {
    const a = new OffscreenCanvas(W, H); a.getContext('2d').putImageData(new ImageData(L[k], W, H), 0, 0);
    const b = new OffscreenCanvas(OW, OH), g = b.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(a, x0, y0, x1 - x0, y1 - y0, 0, 0, OW, OH);
    const url = async (type, q) => { const bl = await b.convertToBlob({ type, quality: q }); return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(bl); }); };
    files[k] = { webp: await url('image/webp', 0.88), png: await url('image/png') };
  }
  const pct = ([px, py]) => [+((px - x0) / (x1 - x0) * 100).toFixed(2), +((py - y0) / (y1 - y0) * 100).toFixed(2)];
  rep.pivots = {}; for (const s in cfg.flowers) rep.pivots[s] = pct(cfg.flowers[s].pivot);
  rep.hatRightPct = hRight && pct(hRight);
  return { rep, files };
}

(async () => {
  fs.rmSync(PROFILE, { recursive: true, force: true });
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${PROFILE}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let list;
    for (let i = 0; i < 50; i++) { try { list = await (await fetch(`http://127.0.0.1:${DBG}/json/list`)).json(); if (list.length) break; } catch (e) {} await sleep(200); }
    const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);
    let id = 0; const pending = new Map();
    ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
    const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const srcs = {}; for (const n of NAMES) srcs[n] = 'data:image/png;base64,' + fs.readFileSync(path.join(repo, 'icons', n + '.png')).toString('base64');
    const m = await send('Runtime.evaluate', { awaitPromise: true, returnByValue: true, timeout: 600000, expression: `(${inPage.toString()})(${JSON.stringify(srcs)}, ${JSON.stringify(CFG)})` });
    if (m.result.exceptionDetails) throw new Error(JSON.stringify(m.result.exceptionDetails));
    const r = m.result.result.value;
    if (r.error) throw new Error(r.error);
    const sizes = {};
    fs.mkdirSync(path.join(outDir, 'peek'), { recursive: true });
    for (const [k, v] of Object.entries(r.files)) {
      const webp = Buffer.from(v.webp.split(',')[1], 'base64'), png = Buffer.from(v.png.split(',')[1], 'base64');
      fs.writeFileSync(path.join(outDir, 'peek', `peek-${k}.webp`), webp); fs.writeFileSync(path.join(outDir, 'peek', `peek-${k}.png`), png);
      if (WRITE) fs.writeFileSync(path.join(repo, 'icons', `peek-${k}.webp`), webp);
      sizes[k] = webp.length;
    }
    r.rep.sizes = sizes; r.rep.total = Object.values(sizes).reduce((a, b) => a + b, 0);
    r.rep.pngs = path.join(outDir, 'peek');   // every layer as a PNG too, to look at
    console.log(JSON.stringify(r.rep, null, 1));
    ws.close();
  } finally { chrome.kill(); try { closeTestBrowser(PROFILE); } catch (e) {} }
})().catch(e => { console.error(e); process.exit(1); });
