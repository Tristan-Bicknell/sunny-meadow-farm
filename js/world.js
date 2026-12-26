// Draws the isometric world and turns touches into taps. Knows nothing about rules beyond reading the saved state.
import { BUILD, DECO, CROPS, MAP } from './data.js';
import * as G from './sim.js';
const TW = 96, TH = 48, HALF = .5; // one tile is 96x48 at zoom 1; pictures are stored at double size
export const ART = {}; const SHEET = {};
const SETS = ['build', 'pens', 'town', 'crop', 'land', 'animal', 'deco', 'gift', 'icon', 'folk0', 'folk1', 'folk2', 'folk3'];
// home wifi drops things, so every picture gets a few tries
const again = async (f, n = 4) => { for (let i = 0; ; i++) try { return await f(i); } catch (e) { if (i >= n) throw e; await new Promise(r => setTimeout(r, 300 * 2 ** i)); } };
const getJSON = u => again(async () => { const r = await fetch(u); if (!r.ok) throw 0; return r.json(); });
const getPic = u => again(i => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = u + (i ? '?r=' + i : ''); }));
export async function loadArt(tick) {
  let n = 0; const total = SETS.length + 1;
  await Promise.all(SETS.map(async s => {
    const j = await getJSON('art/' + s + '.json'); SHEET[s] = await Promise.all(Array.from({ length: j.sheets }, (_, i) => getPic(`art/${s}${i}.webp`)));
    for (const [k, v] of Object.entries(j.s)) ART[k] = { im: SHEET[s][v[0]], url: SHEET[s][v[0]].src, x: v[1], y: v[2], w: v[3], h: v[4], ax: v[5], ay: v[6] };
    tick(++n / total);
  }));
}
const LOOK = { balloon: 'balloonpad', harbour: 'boathouse', board: 'signpost' };
export const lookOf = t => t.startsWith('d_house') ? t.slice(2) : t === 'field' ? 'soil' : t === 'orchard' ? 'orchardplot' : LOOK[t] || t;
const hash = (a, b, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ease = t => 1 - (1 - t) ** 3, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

export class World {
  constructor(cv) {
    this.cv = cv; this.g = cv.getContext('2d'); this.cam = { x: (15.5 - 20.5) * 0 - 200, y: 36 * TH / 2, z: 1 }; this.S = null; this.t = 0; this.parts = []; this.walk = []; this.brush = null; this.ghost = null; this.editing = false; this.parcel = null; this.arrow = null; this.hits = [];
    this.probe = document.createElement('canvas'); this.probe.width = this.probe.height = 1; this.pg = this.probe.getContext('2d', { willReadFrequently: true });
    this.onTap = () => { }; this.onPaint = () => false; this.ptr = new Map(); this.input(); this.resize(); addEventListener('resize', () => this.resize());
  }
  resize() { const d = this.dpr = Math.min(2, devicePixelRatio || 1); this.w = innerWidth; this.h = innerHeight; this.cv.width = this.w * d; this.cv.height = this.h * d; if (!this.sized) { this.sized = 1; this.cam.z = Math.max(.62, Math.min(1.05, Math.min(this.w / 1000, this.h / 640))); this.look(15.5, 20); } }
  look(x, y, fly = false) { const p = [(x - y) * TW / 2, (x + y) * TH / 2]; if (fly) this.fly = { x: p[0], y: p[1] }; else { this.cam.x = p[0]; this.cam.y = p[1]; } }
  toScreen(x, y) { return [((x - y) * TW / 2 - this.cam.x) * this.cam.z + this.w / 2, ((x + y) * TH / 2 - this.cam.y) * this.cam.z + this.h / 2]; }
  toTile(sx, sy) { const wx = (sx - this.w / 2) / this.cam.z + this.cam.x, wy = (sy - this.h / 2) / this.cam.z + this.cam.y; return [wy / TH + wx / TW, wy / TH - wx / TW]; }
  setState(S) { this.S = S; this.walk = []; this.chat = null; this.order = {}; this.ground(); }

  /* ---------- ground: painted once, repainted when land opens ---------- */
  ground() {
    const S = this.S, paint = (n, x0, y0, isle) => {
      const c = document.createElement('canvas'), pad = 3.2, W = Math.ceil((n + pad * 2) * TW), H = Math.ceil((n + pad * 2) * TH) + 40; c.width = W; c.height = H; const g = c.getContext('2d');
      const ox = W / 2, oy = pad * TH, iso = (dy = 0) => g.setTransform(TW / 2, TH / 2, -TW / 2, TH / 2, ox, oy + dy);
      const blob = (a, r, w) => { g.beginPath(); const N = 96, m = n / 2; for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t), q = 5, k = (m + a) / Math.pow(Math.abs(ct) ** q + Math.abs(st) ** q, 1 / q), wob = 1 + Math.sin(t * 9 + r) * w + Math.sin(t * 17 + r * 2) * w * .6; g[i ? 'lineTo' : 'moveTo'](m + ct * k * wob, m + st * k * wob); } g.closePath(); };
      iso(10); blob(2.5, 1, .008); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); iso(12); blob(2.1, 1, .008); g.fillStyle = '#d9b877'; g.fill(); iso(); blob(2.1, 1, .008); g.fillStyle = '#f5dfa6'; g.fill(); iso(); blob(1.5, 1, .008); g.fillStyle = '#fbe9b9'; g.fill();
      iso(7); blob(.75, 2, .006); g.fillStyle = '#5f9c39'; g.fill(); iso(); blob(.75, 2, .006); g.fillStyle = isle ? '#a5d85f' : '#92cf58'; g.fill(); g.save(); g.clip();
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { const open = isle ? S.isle : S.land.includes(G.chunkOf(x, y)); g.fillStyle = open ? ((x + y) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(40,110,20,.05)') : 'rgba(38,92,40,.30)'; g.fillRect(x, y, 1.01, 1.01); }
      if (!isle) { // roads, railway bed
        const road = (x, y, w, h) => { g.fillStyle = '#d2b27a'; g.fillRect(x - .06, y - .06, w + .12, h + .12); g.fillStyle = '#ecd6a4'; g.fillRect(x, y, w, h); };
        for (let i = 0; i < n; i++) { if (i < 32 && S.land.includes(G.chunkOf(MAP.roadX, i))) road(MAP.roadX, i, 1, 1.02); if (S.land.includes(G.chunkOf(i, MAP.roadY))) road(i, MAP.roadY, 1.02, 1); }
        for (let i = 0; i < n; i++) { if (i < 32 && S.land.includes(G.chunkOf(MAP.roadX, i))) { g.fillStyle = '#ecd6a4'; g.fillRect(MAP.roadX, i, 1, 1.03); } if (S.land.includes(G.chunkOf(i, MAP.roadY))) { g.fillStyle = '#ecd6a4'; g.fillRect(i, MAP.roadY, 1.03, 1); } }
        for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(150,110,60,.22)'; const a = hash(i, k, 5), b = hash(i, k, 6); if (S.land.includes(G.chunkOf(MAP.roadX, i)) && i < 32) { g.beginPath(); g.ellipse(MAP.roadX + .15 + a * .7, i + b, .06, .05, 0, 0, 7); g.fill(); } if (S.land.includes(G.chunkOf(i, MAP.roadY))) { g.beginPath(); g.ellipse(i + b, MAP.roadY + .15 + a * .7, .06, .05, 0, 0, 7); g.fill(); } }
      }
      for (let i = 0; i < n * n * .5; i++) { const x = hash(i, 1, n) * n, y = hash(i, 2, n) * n; if (!isle && (G.isRoad(Math.floor(x), Math.floor(y)))) continue; g.fillStyle = hash(i, 3) < .5 ? 'rgba(255,255,255,.10)' : 'rgba(40,120,30,.10)'; g.beginPath(); g.ellipse(x, y, .1 + hash(i, 4) * .3, .08 + hash(i, 5) * .16, 0, 0, 7); g.fill(); }
      g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); return { c, x: (x0 - y0) * TW / 2 - ox, y: (x0 + y0) * TH / 2 - oy };
    };
    this.grounds = [paint(MAP.n, 0, 0, false), paint(MAP.isle.n, MAP.isle.x, MAP.isle.y, true)];
    this.woods = []; const kinds = ['tree0', 'tree1', 'tree2', 'tree3', 'tree4', 'tree5', 'tree0', 'tree3', 'bush0', 'rock0', 'rock1', 'stump'];
    for (let c = 0; c < 36; c++) if (!S.land.includes(c)) for (let i = 0; i < 15; i++) { const cx = c % 6 * 6, cy = Math.floor(c / 6) * 6, x = cx + .5 + (i % 4) * 1.6 + hash(c, i) * .9, y = cy + .5 + Math.floor(i / 4) * 1.5 + hash(c, i, 2) * .9; if (y > 34.2 || x > 35.6) continue; this.woods.push({ k: kinds[Math.floor(hash(c, i, 3) * kinds.length)], x, y, c }); }
    for (let i = 0; i < 26; i++) { const a = hash(i, 9), side = i % 4, p = [a * 36, -.9, a * 36, 36.6][side], q = [-.9, a * 36, 36.9, a * 36][side]; if (side === 3 || side === 2) continue; this.woods.push({ k: ['palm0', 'palm1', 'rock1'][i % 3], x: p, y: q }); }
    for (let i = 0; i < 7; i++) this.woods.push({ k: ['palm0', 'palm1', 'palm1'][i % 3], x: MAP.isle.x + hash(i, 21) * 12, y: MAP.isle.y + (i % 2 ? -.5 : 12.3) });
    this.wild = []; for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 31) * 36), y = Math.floor(hash(i, 32) * 35); if (!G.isRoad(x, y)) this.wild.push({ k: ['tuft0', 'tuft1', 'wild0', 'wild1', 'wild2', 'tuft0'][i % 6], x, y }); }
  }

  /* ---------- one frame ---------- */
  sprite(k, x, y, { up = 0, sc = 1, sy = 1, a = 1, e = null, flat = false } = {}) {
    const s = ART[k]; if (!s) return; const [px, py] = this.toScreen(x, y), z = this.cam.z * HALF * sc, dx = px - s.ax * z, dy = py - up * this.cam.z - s.ay * z * sy, w = s.w * z, h = s.h * z * sy;
    if (dx > this.w || dy > this.h || dx + w < 0 || dy + h < 0) return; const g = this.g; if (a < 1) g.globalAlpha = a; g.drawImage(s.im, s.x, s.y, s.w, s.h, dx, dy, w, h); if (a < 1) g.globalAlpha = 1;
    if (e) this.hits.push({ e, s, dx, dy, w, h, flat });
  }
  draw(now, dt) {
    const g = this.g, S = this.S, z = this.cam.z; this.t += dt; const T = this.t;
    if (this.fly) { const f = this.fly, k = Math.min(1, dt * 5); this.cam.x += (f.x - this.cam.x) * k; this.cam.y += (f.y - this.cam.y) * k; if (Math.abs(f.x - this.cam.x) + Math.abs(f.y - this.cam.y) < 2) this.fly = null; }
    this.cam.x = Math.max(-1900, Math.min(2700, this.cam.x)); this.cam.y = Math.max(-150, Math.min(1950, this.cam.y));
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.imageSmoothingQuality = 'high';
    g.fillStyle = '#58c2ea'; g.fillRect(0, 0, this.w, this.h); this.hits = [];
    // sea sparkle
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(1, 2 * z); g.lineCap = 'round'; const gap = 170;
    const x0 = Math.floor((this.cam.x - this.w / 2 / z) / gap) - 1, x1 = Math.ceil((this.cam.x + this.w / 2 / z) / gap) + 1, y0 = Math.floor((this.cam.y - this.h / 2 / z) / 90) - 1, y1 = Math.ceil((this.cam.y + this.h / 2 / z) / 90) + 1;
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const h = hash(i, j), a = Math.sin(T * .8 + h * 6.3); if (a < 0) continue; const wx = (i + h) * gap + Math.sin(T * .3 + h * 9) * 10, wy = (j + hash(j, i)) * 90, sx = (wx - this.cam.x) * z + this.w / 2, sy = (wy - this.cam.y) * z + this.h / 2, l = (12 + h * 16) * z; g.globalAlpha = a; g.beginPath(); g.moveTo(sx - l, sy); g.quadraticCurveTo(sx, sy - 4 * z, sx + l, sy); g.stroke(); } g.globalAlpha = 1;
    // railway causeway
    if (G.find(S, 'station')) { for (const [a, b] of [[-14, 0], [36, 52]]) { const p = [[a, 35], [b, 35], [b, 36], [a, 36]].map(q => this.toScreen(...q)); g.fillStyle = '#c9a866'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1] + 9 * z)); g.fill(); g.fillStyle = '#ecd6a4'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.fill(); } }
    for (const q of this.grounds) g.drawImage(q.c, (q.x - this.cam.x) * z + this.w / 2, (q.y - this.cam.y) * z + this.h / 2, q.c.width * z, q.c.height * z);
    const L = [], put = (d, f) => L.push([d, f]);
    // flat things first
    if (G.find(S, 'station')) for (let i = -14; i < 52; i++) this.sprite('track', i + .5, 35.5);
    for (const e of S.ents) if (this.ghost?.e !== e) { if (e.t === 'field' || e.t === 'orchard') this.sprite(lookOf(e.t), e.x + .5, e.y + .5, { e, flat: true }); else if (DECO[e.t.slice(2)]?.flat && e.t.startsWith('d_')) this.sprite(e.t, e.x + .5, e.y + .5, { e, flat: true }); }
    const used = new Set(); for (const e of S.ents) { const [w, h] = G.sizeOf(e); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) used.add((e.x + i) * 100 + e.y + j); }
    for (const w of this.wild) if (S.land.includes(G.chunkOf(w.x, w.y)) && !used.has(w.x * 100 + w.y)) put(w.x + w.y + 1, () => this.sprite(w.k, w.x + .5, w.y + .5));
    for (const w of this.woods) put(w.x + w.y, () => this.sprite(w.k, w.x, w.y));
    for (const e of S.ents) { if (this.ghost?.e === e) continue; const [w, h] = G.sizeOf(e), cx = e.x + w / 2, cy = e.y + h / 2; put(cx + cy, () => this.ent(e, cx, cy, w, now)); }
    this.traffic(now, put); this.walkers(dt, put, now);
    if (this.parcel) { const p = this.parcel; put(p.x + p.y + 1.1, () => { const b = Math.abs(Math.sin(T * 3)) * 10; this.sprite('d_presents', p.x + .5, p.y + .5, { up: b, sc: 1.25, e: p }); this.bubble(p.x + .5, p.y + .5, 74 + b, null, '?', p); }); }
    L.sort((a, b) => a[0] - b[0]); for (const l of L) l[1]();
    // land for sale
    if (S.level >= 5 && G.landBought(S) < G.landLimit(S)) for (let c = 0; c < 36; c++) if (G.canBuyLand(S, c)) { const x = c % 6 * 6 + 3, y = Math.floor(c / 6) * 6 + 3; if (y < 34) { this.sprite('signpost', x, y, { sc: 1.35, e: { land: c } }); this.sprite('i_coin', x, y, { sc: .55, up: 62, e: { land: c } }); } }
    if (!S.isle) { for (let i = 0; i < 9; i++) this.sprite('cloud', MAP.isle.x + 1 + (i % 3) * 5 + Math.sin(T * .2 + i) * .4, MAP.isle.y + 1 + Math.floor(i / 3) * 5, { sc: 1.7, up: 20, a: .93, e: { cloud: 1 } }); }
    // passing cloud shadows
    g.fillStyle = 'rgba(20,60,40,.07)'; for (let i = 0; i < 4; i++) { const wx = ((i * 1300 + T * 14) % 5200) - 2300, wy = 200 + i * 420, sx = (wx - this.cam.x) * z + this.w / 2, sy = (wy - this.cam.y) * z + this.h / 2; g.beginPath(); g.ellipse(sx, sy, 230 * z, 80 * z, 0, 0, 7); g.ellipse(sx + 150 * z, sy + 30 * z, 170 * z, 60 * z, 0, 0, 7); g.fill(); }
    if (!this.ghost) this.greet();
    for (const e of S.ents) if (this.ghost?.e !== e) this.badge(e, now);
    if (this.ghost) this.drawGhost(); this.weather(dt); this.particles(dt); if (this.arrow) this.drawArrow();
  }
  ent(e, cx, cy, w, now) {
    const k = e.f && DECO[e.t.slice(2)]?.turn ? 'd_' + DECO[e.t.slice(2)].turn : lookOf(e.t); let sc = 1; if (e.pop) { const t = (performance.now() - e.pop) / 450; if (t < 1) sc = Math.max(.05, back(t)); else delete e.pop; }
    if (e.t === 'field' || e.t === 'orchard') { if (!e.c) return; const p = Math.min(1, (now - e.s) / e.d), st = p >= 1 ? 4 : Math.max(1, Math.ceil(p * 3)), sw = st === 4 ? 1 + Math.sin(this.t * 3 + e.x + e.y) * .035 : 1; this.sprite(e.c + st, cx, cy, { sc, sy: sw, e, flat: e.t === 'field' }); return; }
    if (DECO[e.t.slice(2)]?.flat && e.t.startsWith('d_')) return;
    const pen = BUILD[e.t]?.pen || (e.t === 'zoo' ? [] : null), z = this.editing && !BUILD[e.t]?.fixed ? 1 + Math.sin(this.t * 6 + e.id) * .008 : 1;
    this.sprite(k, cx, cy, { sc: sc * z, e });
    if (e.t === 'woolmill') this.sprite('blades' + Math.floor(this.t * (e.q.length ? 7 : 1.5)) % 6, cx, cy, { sc });
    if (pen && sc === 1) { const list = e.t === 'zoo' ? Object.keys(this.S.zoo) : pen; this.herd(e, list, w); if (e.t === 'hives') this.bees(e, cx, cy); this.sprite('penfront' + w, cx, cy, { e }); }
    if (['bakery', 'pizzeria', 'cakeshop'].includes(e.t) && e.q?.some(j => j.e > now)) { const g = this.g, [px, py] = this.toScreen(cx - .1, cy - .5); for (let i = 0; i < 4; i++) { const t = (this.t * .5 + i / 4) % 1; g.fillStyle = `rgba(255,255,255,${.55 * (1 - t)})`; g.beginPath(); g.arc(px + Math.sin(t * 5 + i) * 6 * this.cam.z, py - (95 + t * 60) * this.cam.z, (5 + t * 12) * this.cam.z, 0, 7); g.fill(); } }
  }
  herd(e, list, n) {
    e.h ||= null; const H = (this.herds ||= new Map()); if (!H.has(e.id) || H.get(e.id).length !== list.length) H.set(e.id, list.map((k, i) => ({ k, x: .6 + (i + .5) * (n - 1.2) / Math.max(1, list.length), y: n * .62 + (i % 2) * .5, d: i % 4, w: 1 + i, m: 0 })));
    const A = H.get(e.id), dt = Math.min(.05, 1 / 60); for (const a of A) { a.w -= dt; if (a.w < 0) { a.m = a.m ? 0 : 1; a.w = a.m ? 1 + Math.random() * 1.5 : 1.5 + Math.random() * 4; if (a.m) a.d = Math.floor(Math.random() * 4); } if (a.m) { const [dx, dy] = [[0, 1], [1, 0], [0, -1], [-1, 0]][a.d], nx = a.x + dx * dt * .35, ny = a.y + dy * dt * .35; if (nx > .45 && nx < n - .45 && ny > n * .56 && ny < n - .42) { a.x = nx; a.y = ny; } else a.m = 0; } }
    for (const a of [...A].sort((p, q) => p.x + p.y - q.x - q.y)) this.sprite(a.k + '_' + a.d, e.x + a.x, e.y + a.y, { up: a.m ? Math.abs(Math.sin(this.t * 9)) * 3 : 0, e });
  }
  bees(e, cx, cy) { const g = this.g, z = this.cam.z; for (let i = 0; i < 7; i++) { const t = this.t * (1 + i * .13) + i * 2, [x, y] = this.toScreen(cx + Math.sin(t) * 1.1, cy + Math.cos(t * 1.3) * 1.1); const yy = y - (26 + Math.sin(t * 3) * 8) * z; g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(x - 2 * z, yy - 4 * z, 3 * z, 2 * z, .5, 0, 7); g.ellipse(x + 2 * z, yy - 4 * z, 3 * z, 2 * z, -.5, 0, 7); g.fill(); g.fillStyle = '#ffc928'; g.beginPath(); g.ellipse(x, yy, 4.5 * z, 3 * z, 0, 0, 7); g.fill(); g.fillStyle = '#4a3310'; g.fillRect(x - 1 * z, yy - 3 * z, 1.6 * z, 6 * z); } }
  traffic(now, put) { // train, boat, balloon come and go
    const S = this.S, st = G.find(S, 'station'), ha = G.find(S, 'harbour'), ba = G.find(S, 'balloon');
    const place = T => { if (now >= T.back) return 0; const out = (now - (T.left || 0)) / 1000, inn = (T.back - now) / 1000; if (out < 9 && out >= 0) return out * out * .35 + out * .15; if (inn < 6) return -inn * inn * .55; return null; };
    if (st && S.train) { const o = place(S.train); if (o !== null) { const here = o === 0, w = here ? S.train.w : S.train.was || S.train.w, e = st; put(35.5 + 18.6 + o + .6, () => { w.slice(0, 3).forEach((c, i) => { const x = 13.1 + i * 1.62 + o; this.sprite('wagon', x, 35.5, { e }); if (c.ok || o > 0) { this.sprite('crate', x - .25, 35.5, { up: 17 }); this.sprite('crate', x + .25, 35.5, { up: 17 }); } }); this.sprite('loco', 18.0 + o, 35.5, { e }); if (!here || Math.sin(this.t) > 0) { const g = this.g, [px, py] = this.toScreen(18.5 + o, 35.5), z = this.cam.z; for (let i = 0; i < 3; i++) { const t = (this.t * .7 + i / 3) % 1; g.fillStyle = `rgba(255,255,255,${.6 * (1 - t)})`; g.beginPath(); g.arc(px - t * 20 * z, py - (75 + t * 45) * z, (5 + t * 11) * z, 0, 7); g.fill(); } } }); } }
    if (ha) { put(58.3, () => this.sprite('dock', 38, 23.5, { e: ha })); if (S.boat) { const o = place(S.boat); if (o !== null) put(61 + o, () => this.sprite('boat', 38.6 + Math.abs(o) * 1.2, 25.2, { up: Math.sin(this.t * 1.6) * 2 - 6, e: ha })); } }
    if (ba && S.balloon) { const o = place(S.balloon); if (o !== null) put(ba.x + ba.y + 3.2, () => this.sprite('balloon', ba.x + 1.5 + Math.abs(o) * .5, ba.y + 1.5, { up: Math.abs(o) * 40 + (o ? 0 : Math.sin(this.t * 1.2) * 3 + 4), e: ba })); }
    const sx = ((this.t * .35) % 60) - 12; put(200, () => 0); this.sprite('sailboat', sx, 44 + Math.sin(this.t * .1) * 2, { up: Math.sin(this.t) * 2 });
  }
  walkers(dt, put, now) {
    const S = this.S, homes = S.ents.filter(e => G.houseOf(e)).length, want = Math.min(12, 3 + homes); const D = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const ok = (x, y) => G.isRoad(x, y) && y < 32 && G.openTile(S, x, y) && !G.onIsle(x, y), order = {}; for (const o of S.orders) if (o.at <= now) order[o.who] = o;
    // everyone with an order is out and about; others stroll too, and slip away only when nobody can see
    const folk = this.walk.filter(a => a.who !== undefined), free = () => { const L = []; for (let i = 0; i < 36; i++) for (const [x, y] of [[MAP.roadX, i], [i, MAP.roadY]]) if (ok(x, y) && !(x === MAP.roadX && y === MAP.roadY && i !== x)) L.push([x, y, this.walk.reduce((m, a) => Math.min(m, Math.abs(a.x - x) + Math.abs(a.y - y)), 9)]); const top = Math.min(4, Math.max(...L.map(l => l[2]))), P = L.filter(l => l[2] >= top); return P[Math.floor(Math.random() * P.length)] || [15, 20]; };
    const add = o => { const [x, y] = free(); this.walk.push({ x, y, d: x === MAP.roadX ? 0 : 1, f: 0, rest: 0, ...o }); };
    for (const o of S.orders) if (!folk.some(a => a.who === o.who)) { add({ who: o.who }); folk.push(this.walk[this.walk.length - 1]); }
    for (let w = 0; folk.length < want && w < 12; w++) if (!folk.some(a => a.who === w)) { add({ who: w }); folk.push(this.walk[this.walk.length - 1]); }
    if (folk.length > want) { const i = this.walk.findIndex(a => a.who !== undefined && a !== this.chat && !S.orders.some(o => o.who === a.who) && ((p) => p[0] < -60 || p[1] < -60 || p[0] > this.w + 60 || p[1] > this.h + 90)(this.toScreen(a.x, a.y))); if (i >= 0) this.walk.splice(i, 1); }
    const pets = this.walk.filter(a => a.pet).length; for (let i = pets; i < S.pets.length; i++) add({ pet: S.pets[i] });
    this.walk.forEach((a, i) => {
      const pet = a.pet, still = a === this.chat; if (still) { /* stands still while you talk */ } else if (a.rest > 0) a.rest -= dt; else { a.f += dt * (pet ? 1.1 : .5); if (a.f >= 1 && !pet && this.busy(a, a.x + D[a.d][0], a.y + D[a.d][1], a.d)) { a.f = .999; a.wait = (a.wait || 0) + dt; if (a.wait > 1.5) { a.wait = 0; a.x += D[a.d][0]; a.y += D[a.d][1]; a.d = (a.d + 2) % 4; a.f = 0; } } else if (a.f >= 1) { a.wait = 0; a.f = 0; a.x += D[a.d][0]; a.y += D[a.d][1]; let o = [0, 1, 2, 3].filter(d => ok(a.x + D[d][0], a.y + D[d][1])); const fwd = o.filter(d => d !== (a.d + 2) % 4); if (fwd.length) o = fwd; const clear = o.filter(d => pet || !this.busy(a, a.x, a.y, d)); if (clear.length) o = clear; if (!o.length) { a.x = 15; a.y = 20; o = [0]; } a.d = o.includes(a.d) && Math.random() < .75 ? a.d : o[Math.floor(Math.random() * o.length)]; if (Math.random() < .08) a.rest = 1 + Math.random() * 3; } }
      // keep to the left, so people going opposite ways pass side by side
      const [dx, dy] = D[a.d], tx = a.x + (dx ? .5 + dx * a.f : dy > 0 ? .76 : .24), ty = a.y + (dy ? .5 + dy * a.f : dx > 0 ? .24 : .76), k = a.px === undefined || Math.abs(tx - a.px) + Math.abs(ty - a.py) > 1.6 ? 1 : Math.min(1, dt * 7), x = a.px === undefined ? tx : a.px + (tx - a.px) * k, y = a.py === undefined ? ty : a.py + (ty - a.py) * k; a.px = x; a.py = y;
      put(x + y + .4, () => { if (pet) this.sprite(pet + '_' + a.d, x, y, { up: a.rest > 0 ? 0 : Math.abs(Math.sin(this.t * 9 + i)) * 5 }); else this.sprite(`walk${a.who}_${still ? 0 : a.d}_${a.rest > 0 || a.wait > 0 || still ? 0 : Math.floor((this.t * 7 + i) % 6)}`, x, y); });
    });
    this.order = order;
  }
  busy(a, x, y, d) { return this.walk.some(b => b !== a && !b.pet && b.d === d && (b.x === x && b.y === y)); } // is someone going the same way just ahead?
  // drawn above the town so that a small finger can find people easily
  greet() {
    const z = this.cam.z; for (const a of this.walk) { if (a.px === undefined) continue; const [px, py] = this.toScreen(a.px, a.py); this.hits.push({ e: { walker: a }, round: 1, px, py: py - 22 * z, r: Math.max(18, 24 * z) }); const o = !this.editing && a.who !== undefined && this.order[a.who]; if (o) { const items = Object.keys(o.items), ready = G.canPay(this.S, o.items); this.bubble(a.px, a.py, 76, ready ? 'star' : items[Math.floor(this.t / 2.5) % items.length], '', { walker: a }, ready ? null : 0, .72); } }
  }
  bubble(x, y, up, icon, text, e, ring = null, size = 1) {
    const g = this.g, z = Math.max(.75, this.cam.z) * size, [px, py0] = this.toScreen(x, y), py = py0 - up * this.cam.z + Math.sin(this.t * 2.5 + x) * 3, r = 23 * z; if (px < -40 || py < -40 || px > this.w + 40 || py > this.h + 60) return;
    g.fillStyle = 'rgba(30,50,30,.22)'; g.beginPath(); g.arc(px, py + 3, r + 1, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, r, 0, 7); g.moveTo(px - 8 * z, py + r - 4 * z); g.lineTo(px, py + r + 9 * z); g.lineTo(px + 8 * z, py + r - 4 * z); g.fill();
    if (ring !== null) { g.strokeStyle = '#5cb548'; g.lineWidth = 4 * z; g.beginPath(); g.arc(px, py, r - 2 * z, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring); g.stroke(); } else { g.strokeStyle = '#ffc928'; g.lineWidth = 3.5 * z; g.beginPath(); g.arc(px, py, r - 1.5 * z, 0, 7); g.stroke(); }
    if (icon) { const s = ART['i_' + icon], q = r * 1.42; if (s) g.drawImage(s.im, s.x, s.y, s.w, s.h, px - q / 2, py - q / 2, q, q); } else { g.fillStyle = '#3f7fc4'; g.font = `700 ${28 * z}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, px, py + 2 * z); }
    if (e) this.hits.push({ e, round: 1, px, py, r: r + 8 });
  }
  badge(e, now) {
    const S = this.S, [w, h] = G.sizeOf(e), cx = e.x + w / 2, cy = e.y + h / 2, H = w >= 4 ? 120 : 150;
    if (e.q) { const d = G.done(e, now); if (d.length) this.bubble(cx, cy, H, d[0].r, '', e); else if (e.q.length) { const j = e.q[0]; this.bubble(cx, cy, H - 8, j.r, '', e, Math.max(0, Math.min(1, (now - j.s) / (j.e - j.s)))); } }
    if (e.t === 'board' && S.orders.some(o => o.at <= now && G.canPay(S, o.items))) this.bubble(cx, cy, 78, 'star', '', e);
    if (e.t === 'market' && S.stall.some(s => s && now >= s.e)) this.bubble(cx, cy, 130, 'coin', '', e);
    for (const [t, k] of [['station', 'train'], ['harbour', 'boat'], ['balloon', 'balloon']]) if (e.t === t && !e.q?.length && G.isHere(S, k, now) && S[k].w.some(c => !c.ok && G.have(S, c.i) >= c.q)) this.bubble(cx, cy, t === 'balloon' ? 215 : 150, S[k].w.find(c => !c.ok && G.have(S, c.i) >= c.q).i, '', e);
    if (e.t === 'zoo') { const a = Object.keys(S.zoo).some(k => now >= S.zoo[k].fed + G.ZOOWAIT); if (a) this.bubble(cx, cy, 110, 'carrot', '', e); }
    if (e.t === 'festival' && S.fest?.w.some(c => !c.ok && G.have(S, c.i) >= c.q)) this.bubble(cx, cy, 120, S.fest.w.find(c => !c.ok && G.have(S, c.i) >= c.q).i, '', e);
  }
  drawGhost() { const G1 = this.ghost, [w, h] = G.sizeOf({ t: G1.t }), g = this.g, ok = G1.ok = G.fits(this.S, G1.t, G1.x, G1.y, G1.e || null), p = [[0, 0], [w, 0], [w, h], [0, h]].map(q => this.toScreen(G1.x + q[0], G1.y + q[1])); g.fillStyle = ok ? 'rgba(90,220,90,.45)' : 'rgba(240,70,60,.5)'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); g.fill(); g.stroke(); const k = G1.f && DECO[G1.t.slice(2)]?.turn ? 'd_' + DECO[G1.t.slice(2)].turn : lookOf(G1.t); this.sprite(k, G1.x + w / 2, G1.y + h / 2, { a: .88, up: 6 + Math.sin(this.t * 4) * 3 }); if (G1.e?.c) this.sprite(G1.e.c + 4, G1.x + .5, G1.y + .5, { a: .8, up: 6 }); const pen = BUILD[G1.t]?.pen || G1.t === 'zoo'; if (pen) this.sprite('penfront' + w, G1.x + w / 2, G1.y + h / 2, { a: .88, up: 6 }); }
  drawArrow() { const a = this.arrow, [x, y0] = this.toScreen(a.x, a.y), y = y0 - (a.up || 40) * this.cam.z - 26 - Math.abs(Math.sin(this.t * 3.5)) * 16, g = this.g; g.fillStyle = '#ff5d5d'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y + 26); g.lineTo(x - 22, y); g.lineTo(x - 9, y); g.lineTo(x - 9, y - 26); g.lineTo(x + 9, y - 26); g.lineTo(x + 9, y); g.lineTo(x + 22, y); g.closePath(); g.stroke(); g.fill(); }

  /* ---------- sparkle ---------- */
  burst(x, y, n = 10, cols = ['#ffd95a', '#ff8fb1', '#8fe07a', '#7ccbf5'], up = 30) { const [sx, sy] = this.toScreen(x, y); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 130; this.parts.push({ x: sx, y: sy - up * this.cam.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 340, life: .9, t: 0, c: cols[i % cols.length], r: 3 + Math.random() * 4 }); } }
  confetti(n = 120) { const cs = ['#ef5d72', '#ffcb3d', '#4fb3e8', '#6cbb45', '#a678f0', '#ff9f45']; for (let i = 0; i < n; i++) this.parts.push({ x: Math.random() * this.w, y: -20 - Math.random() * this.h * .6, vx: (Math.random() - .5) * 50, vy: 130 + Math.random() * 150, g: 0, life: 5, t: 0, c: cs[i % 6], r: 5 + Math.random() * 4, spin: Math.random() * 6 }); }
  fireworks() { for (let k = 0; k < 16; k++) setTimeout(() => { const x = this.w * (.15 + Math.random() * .7), y = this.h * (.12 + Math.random() * .35), c = ['#ff6b81', '#ffd95a', '#7ccbf5', '#a7f08a', '#d0a5ff'][k % 5]; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283, v = 130 + (i % 3) * 45; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 90, life: 1.3, t: 0, c, r: 4 }); } }, k * 420); }
  float(x, y, icon, text, up = 60) { const [sx, sy] = this.toScreen(x, y); this.parts.push({ x: sx, y: sy - up * this.cam.z, vx: 0, vy: -48, g: 0, life: 1.2, t: 0, icon, text }); }
  particles(dt) { const g = this.g; this.parts = this.parts.filter(p => (p.t += dt) < p.life && p.y < this.h + 40); for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; const a = Math.min(1, (p.life - p.t) * 2.5); g.globalAlpha = a; if (p.text) { const s = ART['i_' + p.icon]; if (s) g.drawImage(s.im, s.x, s.y, s.w, s.h, p.x - 34, p.y - 17, 34, 34); g.font = '700 24px Fredoka, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.strokeText(p.text, p.x + 2, p.y); g.fillStyle = '#38761d'; g.fillText(p.text, p.x + 2, p.y); } else if (p.spin !== undefined) { g.fillStyle = p.c; const w = p.r * Math.abs(Math.cos(p.t * 5 + p.spin)); g.fillRect(p.x - w / 2, p.y, w, p.r * 1.4); } else { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * (1 - p.t / p.life * .6), 0, 7); g.fill(); } } g.globalAlpha = 1; }
  weather(dt) { const m = new Date().getMonth(), k = m === 11 || m === 0 ? 0 : m === 3 ? 1 : m === 9 || m === 10 ? 2 : -1; if (k < 0) return; const F = (this.flakes ||= Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), s: .5 + Math.random() }))), g = this.g; g.fillStyle = ['rgba(255,255,255,.85)', 'rgba(255,175,205,.85)', 'rgba(235,140,50,.8)'][k]; for (const f of F) { f.y += dt * .05 * f.s; f.x += Math.sin(this.t * f.s + f.s * 9) * dt * .02; if (f.y > 1) { f.y = -.02; f.x = Math.random(); } g.beginPath(); if (k) g.ellipse(f.x * this.w, f.y * this.h, 5 * f.s, 3 * f.s, this.t * f.s, 0, 7); else g.arc(f.x * this.w, f.y * this.h, 3.2 * f.s, 0, 7); g.fill(); } }

  /* ---------- touch, mouse, trackpad ---------- */
  pickAt(sx, sy) {
    for (let i = this.hits.length - 1; i >= 0; i--) { const h = this.hits[i]; if (h.round) { if (Math.hypot(sx - h.px, sy - h.py) < h.r) return h.e; } }
    const [tx, ty] = this.toTile(sx, sy), tile = G.at(this.S, Math.floor(tx), Math.floor(ty));
    for (let i = this.hits.length - 1; i >= 0; i--) { const h = this.hits[i]; if (h.round || h.flat || sx < h.dx || sy < h.dy || sx > h.dx + h.w || sy > h.dy + h.h) continue; this.pg.clearRect(0, 0, 1, 1); this.pg.drawImage(h.s.im, h.s.x + (sx - h.dx) / h.w * h.s.w, h.s.y + (sy - h.dy) / h.h * h.s.h, 1, 1, 0, 0, 1, 1); if (this.pg.getImageData(0, 0, 1, 1).data[3] > 128) return h.e; }
    return tile || null;
  }
  fieldAt(sx, sy) { const [x, y] = this.toTile(sx, sy), e = G.at(this.S, Math.floor(x), Math.floor(y)); return e && (e.t === 'field' || e.t === 'orchard') ? e : null; }
  input() {
    const c = this.cv, P = this.ptr; let moved = 0, paint = false, start = null, pinch = null, grab = null, last = [0, 0];
    c.addEventListener('pointerdown', ev => { try { c.setPointerCapture(ev.pointerId); } catch { } P.set(ev.pointerId, [ev.clientX, ev.clientY]); this.fly = null; if (P.size === 2) { const [a, b] = [...P.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: this.cam.z }; paint = false; grab = null; moved = 99; return; } moved = 0; start = [ev.clientX, ev.clientY, this.cam.x, this.cam.y]; if (!this.S) return;
      if (this.ghost) { const [tx, ty] = this.toTile(ev.clientX, ev.clientY), [w, h] = G.sizeOf({ t: this.ghost.t }); if (tx > this.ghost.x - 1 && ty > this.ghost.y - 1 && tx < this.ghost.x + w + 1 && ty < this.ghost.y + h + 1) grab = [tx - this.ghost.x, ty - this.ghost.y]; return; }
      if (this.editing) return; const e = this.fieldAt(ev.clientX, ev.clientY); last = [ev.clientX, ev.clientY]; paint = !!(e && this.onPaint(e, true)); });
    c.addEventListener('pointermove', ev => { if (!P.has(ev.pointerId)) return; P.set(ev.pointerId, [ev.clientX, ev.clientY]); if (P.size === 2 && pinch) { const [a, b] = [...P.values()]; this.zoom(pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return; } if (!start) return; moved = Math.max(moved, Math.hypot(ev.clientX - start[0], ev.clientY - start[1]));
      if (grab) { const [tx, ty] = this.toTile(ev.clientX, ev.clientY); this.ghost.x = Math.round(tx - grab[0]); this.ghost.y = Math.round(ty - grab[1]); return; }
      if (paint) { const n = Math.ceil(Math.hypot(ev.clientX - last[0], ev.clientY - last[1]) / 12); let was = null; for (let i = 1; i <= n; i++) { const e = this.fieldAt(last[0] + (ev.clientX - last[0]) * i / n, last[1] + (ev.clientY - last[1]) * i / n); if (e && e !== was) this.onPaint(was = e, false); } last = [ev.clientX, ev.clientY]; return; }
      if (moved > 8) { this.cam.x = start[2] - (ev.clientX - start[0]) / this.cam.z; this.cam.y = start[3] - (ev.clientY - start[1]) / this.cam.z; } });
    const end = ev => { if (!P.delete(ev.pointerId)) return; if (P.size) { const q = [...P.values()][0]; start = [q[0], q[1], this.cam.x, this.cam.y]; pinch = null; return; } pinch = null; if (ev.type === 'pointerup' && moved <= 8 && !paint && this.S) { if (this.ghost) { if (!grab) { const [tx, ty] = this.toTile(ev.clientX, ev.clientY), [w, h] = G.sizeOf({ t: this.ghost.t }); this.ghost.x = Math.round(tx - w / 2); this.ghost.y = Math.round(ty - h / 2); } } else this.onTap(this.pickAt(ev.clientX, ev.clientY), ev.clientX, ev.clientY); } paint = false; grab = null; start = null; };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end); c.addEventListener('wheel', ev => { ev.preventDefault(); this.zoom(this.cam.z * Math.exp(-ev.deltaY * .0012), ev.clientX, ev.clientY); }, { passive: false });
    addEventListener('keydown', ev => { if (/INPUT|TEXTAREA/.test(ev.target.tagName) || document.querySelector('.modal')) return; const s = 70 / this.cam.z, k = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[ev.key]; if (k) { this.fly = { x: this.cam.x + k[0] * 2, y: this.cam.y + k[1] * 2 }; ev.preventDefault(); } if (ev.key === '+' || ev.key === '=') this.zoom(this.cam.z * 1.15); if (ev.key === '-') this.zoom(this.cam.z / 1.15); });
  }
  zoom(z, sx = this.w / 2, sy = this.h / 2) { z = Math.max(.36, Math.min(1.9, z)); const wx = (sx - this.w / 2) / this.cam.z + this.cam.x, wy = (sy - this.h / 2) / this.cam.z + this.cam.y; this.cam.z = z; this.cam.x = wx - (sx - this.w / 2) / z; this.cam.y = wy - (sy - this.h / 2) / z; }
}
