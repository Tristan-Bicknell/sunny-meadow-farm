// The rules of the farm. No drawing here: every function takes the saved state S and the time in milliseconds, so a robot can test it.
import { ITEMS, CROPS, BUILD, RECIPES, DECO, ZOO, PEOPLE, SAYS, FESTS, FESTEXTRA, XP, MAXLVL, MAP, START, HOMEPOP, PATH, GOLD, MARKS, STARXP, landCost, FIELD_CAP, ORCH_CAP } from './data.js';
import { newLearn } from './learn.js';
export const VERSION = 1;
const rnd = Math.random, ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)];
let uid = 1;
export function newGame(name, now) {
  const S = { v: VERSION, name, born: now, coins: 40, stars: 5, xp: 0, level: 1, inv: { wheat: 4 }, ents: [], orders: [], land: [...MAP.start], learn: newLearn(), sett: { often: 1, bias: 0, mix: 0, sound: true, music: true, voice: true, limit: 0 },
    made: {}, sold: 0, sent: 0, train: null, boat: null, balloon: null, stall: [], zoo: {}, fest: null, trophies: [], project: null, pets: [], play: { day: '', sec: 0 }, tut: 0, gift: '', next: 1 };
  for (const [t, x, y] of START) S.ents.push({ id: S.next++, t, x, y });
  fillOrders(S, now); return S;
}
/* ---------- basics ---------- */
export const have = (S, i) => S.inv[i] || 0;
export const add = (S, i, n) => { S.inv[i] = have(S, i) + n; if (n > 0) S.made[i] = (S.made[i] || 0) + n; };
export const canPay = (S, items) => Object.entries(items).every(([k, q]) => have(S, k) >= q);
export const pay = (S, items) => { for (const [k, q] of Object.entries(items)) S.inv[k] = have(S, k) - q; };
export const short = (S, items) => Object.fromEntries(Object.entries(items).map(([k, q]) => [k, q - have(S, k)]).filter(e => e[1] > 0));
export const has = (S, t) => S.ents.some(e => e.t === t && !e.till);
export const find = (S, t) => S.ents.find(e => e.t === t);
export const xpNeed = S => XP[S.level] || Infinity;
export function gain(S, xp, now) { S.xp += xp; let up = 0; while (S.level < MAXLVL && S.xp >= XP[S.level]) { S.xp -= XP[S.level]; S.level++; up++; S.coins += 20 + S.level * 15; S.stars += 5; } if (up) fillOrders(S, now); return up; }
export const available = S => Object.keys(ITEMS).filter(i => ITEMS[i].lvl <= S.level && (CROPS[i] ? (CROPS[i].plot === 'field' || has(S, 'orchard')) && (i !== 'coconut' || S.isle) : has(S, RECIPES[i].at) && Object.keys(RECIPES[i].in).every(k => canMake(S, k))));
function canMake(S, i) { return ITEMS[i].lvl <= S.level && (CROPS[i] ? (CROPS[i].plot === 'field' || has(S, 'orchard')) && (i !== 'coconut' || S.isle) : has(S, RECIPES[i].at) && Object.keys(RECIPES[i].in).every(k => canMake(S, k))); }
export const worth = items => Object.entries(items).reduce((s, [k, q]) => s + ITEMS[k].v * q, 0);

/* ---------- map ---------- */
export const chunkOf = (x, y) => Math.floor(x / MAP.chunk) + Math.floor(y / MAP.chunk) * 6;
export const onIsle = (x, y) => x >= MAP.isle.x && y >= MAP.isle.y && x < MAP.isle.x + MAP.isle.n && y < MAP.isle.y + MAP.isle.n;
export const isRoad = (x, y) => (x === MAP.roadX && y < 32) || y === MAP.roadY || y === 35;
export const sizeOf = e => { const b = BUILD[e.t] || DECO[e.t.slice(2)]; return [b.w, b.h]; };
export function openTile(S, x, y) { if (onIsle(x, y)) return !!S.isle; return x >= 0 && y >= 0 && x < MAP.n && y < MAP.n && S.land.includes(chunkOf(x, y)); }
export function at(S, x, y) { return S.ents.find(e => { const [w, h] = sizeOf(e); return x >= e.x && y >= e.y && x < e.x + w && y < e.y + h; }); }
export function fits(S, t, x, y, skip = null) {
  const [w, h] = sizeOf({ t }), B = BUILD[t];
  for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) {
    if (!openTile(S, i, j) || (isRoad(i, j) && !onIsle(i, j))) return false;
    if (B && B.isle && !onIsle(i, j)) return false; if (B && !B.isle && !B.many && onIsle(i, j)) return false;
    const o = at(S, i, j); if (o && o !== skip) return false;
  } return true;
}
export function spot(S, t, cx = 15, cy = 21) { // nearest free place
  if (BUILD[t]?.isle) { cx = MAP.isle.x + 5; cy = MAP.isle.y + 5; } let best = null, bd = 1e9; const [w, h] = sizeOf({ t });
  const xs = onIsle(cx, cy) ? [MAP.isle.x, MAP.isle.x + MAP.isle.n] : [0, MAP.n], ys = onIsle(cx, cy) ? [MAP.isle.y, MAP.isle.y + MAP.isle.n] : [0, MAP.n];
  for (let x = xs[0]; x < xs[1]; x++) for (let y = ys[0]; y < ys[1]; y++) { const d = (x + w / 2 - cx) ** 2 + (y + h / 2 - cy) ** 2; if (d < bd && fits(S, t, x, y)) { bd = d; best = [x, y]; } }
  return best;
}
export const landBought = S => S.land.length - MAP.start.length;
export const nextLandCost = S => landCost(landBought(S));
export function canBuyLand(S, c) { if (S.land.includes(c) || S.level < 5) return false; const x = c % 6, y = Math.floor(c / 6); return S.land.some(l => Math.abs(l % 6 - x) + Math.abs(Math.floor(l / 6) - y) === 1); }
export const landLimit = S => Math.max(0, (S.level - 4) * 2);
export function buyLand(S, c) { if (!canBuyLand(S, c) || landBought(S) >= landLimit(S) || S.coins < nextLandCost(S)) return false; S.coins -= nextLandCost(S); S.land.push(c); return true; }

/* ---------- people: every house brings some, and bigger buildings need enough of them ---------- */
export const houseOf = e => { const d = e.t.startsWith('d_') && DECO[e.t.slice(2)]; return d && d.house ? d : null; };
export const people = S => S.ents.reduce((n, e) => n + (houseOf(e)?.people || 0), HOMEPOP);
/* ---------- building ---------- */
export function price(S, t) {
  if (t.startsWith('d_')) { const d = DECO[t.slice(2)]; if (d.house) return { coins: Math.round(d.coins * Math.pow(1.25, S.ents.filter(e => e.t === t).length) / 5) * 5 }; return d.stars ? { stars: d.stars } : { coins: d.coins }; }
  if (t === 'field') return { coins: Math.round(BUILD.field.cost * Math.pow(1.12, Math.max(0, S.ents.filter(e => e.t === 'field').length - 6))) };
  if (t === 'orchard') return { coins: Math.round(BUILD.orchard.cost * Math.pow(1.18, S.ents.filter(e => e.t === 'orchard').length)) };
  return { coins: BUILD[t].cost };
}
export function canBuild(S, t) { // '' = yes, otherwise the reason
  const d = t.startsWith('d_') ? DECO[t.slice(2)] : null, b = d || BUILD[t];
  if (d?.prize && !S.trophies.includes(d.id)) return 'Win this at a festival'; if (!d?.prize && b.lvl > S.level) return `Level ${b.lvl}`;
  if (!d) { const n = S.ents.filter(e => e.t === t).length; if (!b.many && n) return 'Built'; if (b.pop > people(S)) return `Needs ${b.pop} people`; if (t === 'field' && n >= FIELD_CAP(S.level)) return 'More at the next level'; if (t === 'orchard' && n >= ORCH_CAP(S.level)) return 'More at the next level'; if (b.isle && !S.isle) return 'Fly to Sunny Island first'; }
  if (d?.pet && S.pets.filter(p => p === d.pet).length >= 3) return 'You have three already';
  const p = price(S, t); if ((p.coins || 0) > S.coins) return 'coins'; if ((p.stars || 0) > S.stars) return 'stars'; return '';
}
export function build(S, t, x, y, now) {
  if (canBuild(S, t)) return null; const d = t.startsWith('d_') ? DECO[t.slice(2)] : null, b = BUILD[t];
  if (b?.fixed) { if (!S.land.includes(b.chunk)) S.land.push(b.chunk); [x, y] = b.fixed; clearFor(S, t, x, y); } else if (!d?.pet && !fits(S, t, x, y)) return null;
  const p = price(S, t); S.coins -= p.coins || 0; S.stars -= p.stars || 0;
  if (d?.pet) { S.pets.push(d.pet); return { pet: d.pet }; }
  const e = { id: S.next++, t, x, y }; if (d?.house) e.paid = p.coins; else if (d) count(S, 'placed'); if (b?.make) { e.q = []; e.slots = 3; } S.ents.push(e);
  if (t === 'market') S.stall = [null, null, null, null]; if (t === 'station') newTrain(S, now); if (t === 'harbour') newBoat(S, now); if (t === 'balloon') { S.isle = true; newBalloon(S, now); }
  if (t === 'festival') newFest(S, now); if (t === 'school') newProject(S, now); if (t === 'zoo') S.zoo.pig = { fed: 0 };
  return e;
}
function clearFor(S, t, x, y) { const [w, h] = sizeOf({ t }); for (const e of [...S.ents]) { const [a, b] = sizeOf(e); if (e.x < x + w && e.x + a > x && e.y < y + h && e.y + b > y) { S.ents.splice(S.ents.indexOf(e), 1); const s = spot(S, e.t); if (s) { [e.x, e.y] = s; } S.ents.push(e); } } }
export function move(S, e, x, y) { if (BUILD[e.t]?.fixed || !fits(S, e.t, x, y, e)) return false; e.x = x; e.y = y; return true; }
export function putAway(S, e) { const d = DECO[e.t.slice(2)]; if (!d) return false; S.ents.splice(S.ents.indexOf(e), 1); S.coins += e.paid ?? d.was ?? d.coins ?? 0; S.stars += d.stars || 0; return true; }

/* ---------- crops ---------- */
export const seedsFor = (S, e) => Object.values(CROPS).filter(c => c.plot === e.t && c.lvl <= S.level && (c.id !== 'coconut' || S.isle));
export function plant(S, e, c, now) { const C = CROPS[c]; if (e.c || C.plot !== e.t || C.lvl > S.level || S.coins < C.cost) return false; S.coins -= C.cost; e.c = c; e.s = now; e.d = C.secs * 1000; cover(S, now); return true; }
export const ripe = (e, now) => e.c && now >= e.s + e.d;
export function harvest(S, e, now) { if (!ripe(e, now)) return null; const c = e.c, n = CROPS[c].n; add(S, c, n); const up = gain(S, Math.max(1, Math.round(ITEMS[c].v * n / 14)), now); delete e.c; delete e.s; delete e.d; cover(S, now); return { c, n, up }; }

/* ---------- workshops and animals ---------- */
export const recipesAt = (S, t) => Object.values(RECIPES).filter(r => r.at === t && r.lvl <= S.level);
export function start(S, e, r, now) { const R = RECIPES[r]; if (!R || R.at !== e.t || R.lvl > S.level || e.q.length >= e.slots || !canPay(S, R.in)) return false; pay(S, R.in); const last = e.q[e.q.length - 1], pen = BUILD[e.t].pen, s = pen || !last ? now : Math.max(now, last.e); e.q.push({ r, s, e: s + R.secs * 1000 }); cover(S, now); return true; }
export const done = (e, now) => (e.q || []).filter(j => now >= j.e);
export function collect(S, e, now) { const d = done(e, now); if (!d.length) return null; e.q = e.q.filter(j => now < j.e); const got = {}; let xp = 0; for (const j of d) { const R = RECIPES[j.r]; add(S, j.r, R.n); got[j.r] = (got[j.r] || 0) + R.n; xp += Math.max(1, Math.round(ITEMS[j.r].v * R.n / 14)); } const up = gain(S, xp, now); cover(S, now); return { got, up }; }
export const slotCost = e => Math.round(BUILD[e.t].cost * (e.slots - 1) * .4 / 10) * 10;
export function addSlot(S, e) { if (e.slots >= 6 || S.coins < slotCost(e)) return false; S.coins -= slotCost(e); e.slots++; return true; }
export function hurry(S, e, now) { // finish the job in hand; later jobs in a workshop move up
  if (e.c) { if (ripe(e, now)) return false; e.s = now - e.d; return true; }
  const j = (e.q || []).find(j => now < j.e); if (!j) return false; const cut = j.e - now; if (BUILD[e.t].pen) j.e = now; else for (const k of e.q) if (k.e > now) { k.e -= cut; k.s -= cut; } return true;
}

/* ---------- orders from townsfolk ---------- */
export const orderSlots = S => Math.min(6, 2 + Math.ceil(S.level / 2));
const qtyFor = (S, i, scale = 1) => { const v = ITEMS[i].v, base = CROPS[i] ? 6 : v < 25 ? 3 : 2; return Math.max(1, Math.round(ri(Math.ceil(base / 2), base) * scale * (CROPS[i] ? 1 + S.level / 20 : 1))); };
/* everything the farm makes is wanted by somebody: an order, or a load, stall or class project that is open now */
const loads = (S, now) => [...['train', 'boat', 'balloon'].filter(k => isHere(S, k, now)).map(k => [k, S[k].w.filter(c => !c.ok)]), ['festival', (S.fest?.w || []).filter(c => !c.ok)], ['school', (S.project?.w || []).filter(c => c.ok < c.q)]];
export const wanters = (S, i, now) => [...S.orders.filter(o => o.items[i]).map(o => ({ who: o.who })), ...loads(S, now).filter(l => l[1].some(c => c.i === i)).map(l => ({ at: l[0] }))];
export function unwanted(S, now, fresh = true) { // goods in the barn, on the way, or never made yet, that nobody is asking for
  const busy = new Set(); for (const e of S.ents) { if (e.c) busy.add(e.c); for (const j of e.q || []) busy.add(j.r); }
  const ask = new Set(S.orders.flatMap(o => Object.keys(o.items))); for (const l of loads(S, now)) for (const c of l[1]) ask.add(c.i);
  const uses = i => { for (const k of Object.keys(RECIPES[i]?.in || {})) if (!into.has(k)) { into.add(k); uses(k); } }, into = new Set(); for (const i of ask) uses(i); // a crop is also wanted when it goes into something wanted
  return available(S).filter(i => !ask.has(i) && !(CROPS[i] && into.has(i)) && (have(S, i) > 0 || busy.has(i) || (fresh && RECIPES[i] && !S.made[i])));
}
export const MOSTORDERS = S => Math.min(8, orderSlots(S) + 2);
const untouched = (S, o) => Object.keys(o.items).every(i => !have(S, i) && !S.ents.some(e => e.c === i || (e.q || []).some(j => j.r === i)));
export function cover(S, now) { // more townsfolk come along when something has nobody to want it
  if (!S.sent) return; for (let u = unwanted(S, now); u.length && S.orders.length < MOSTORDERS(S); u = unwanted(S, now)) S.orders.push(mkOrder(S, freeFace(S), now, u));
  for (let u = unwanted(S, now, false), n = 0; u.length && n < 40; u = unwanted(S, now, false), n++) { // the board is full
    let k = S.orders.length - 1; while (k >= 0 && !untouched(S, S.orders[k])) k--; if (k >= 0) { S.orders.splice(k, 1, mkOrder(S, freeFace(S), now, u)); continue; } // change an order she has not started on
    const i = u.find(i => have(S, i) > 0) || u[0], n = have(S, i), size = o => Object.keys(o.items).length, o = S.orders.filter(o => n || !canPay(S, o.items)).sort((a, b) => size(a) - size(b))[0]; if (!o) return; // or somebody asks for one thing more, never more than she has, so an order that was ready stays ready
    o.items[i] = n ? Math.min(n, qtyFor(S, i)) : qtyFor(S, i); Object.assign(o, pays(o.items));
  }
}
function wanted(S, kinds, scale, minV = 0, first = []) { const a = available(S).filter(i => ITEMS[i].v >= minV), out = {}; const w = a.map(i => first.includes(i) ? 1e6 : S.orders.some(o => o.items[i]) ? .3 : 1 + (S.level - ITEMS[i].lvl < 3 ? 2 : 0) + (CROPS[i] ? 0 : 1)); for (let n = 0; n < kinds && n < a.length; n++) { let x = rnd() * w.reduce((p, q) => p + q, 0), k = 0; while (k < a.length - 1 && (x -= w[k]) > 0) k++; w[k] = 0; out[a[k]] = qtyFor(S, a[k], scale); } return out; }
export function fillOrders(S, now) {
  while (S.orders.length < orderSlots(S)) { let who; do who = ri(0, PEOPLE.length - 1); while (S.orders.some(o => o.who === who)); S.orders.push(mkOrder(S, who, now, unwanted(S, now))); }
  cover(S, now);
}
const pays = items => { const v = worth(items); return { coins: Math.round(v * 1.35 + 4), xp: Math.round(v * .5 + 4) }; };
function mkOrder(S, who, at, first = []) { const items = S.sent === 0 && !S.orders.length ? { wheat: 4 } : wanted(S, Math.max(S.level < 3 ? ri(1, 2) : ri(1, 3), Math.min(first.length, S.level < 3 ? 2 : 3)), 1, 0, first); return { id: S.next++, who, say: ri(0, SAYS.length - 1), items, ...pays(items), at }; }
export function deliver(S, o, now) { if (!canPay(S, o.items)) return null; pay(S, o.items); S.orders.splice(S.orders.indexOf(o), 1); S.coins += o.coins; S.sent++; const up = gain(S, o.xp, now); if (!up && S.orders.length < orderSlots(S)) S.orders.push(mkOrder(S, freeFace(S), now + 4000, unwanted(S, now))); fillOrders(S, now); return { up }; }
const freeFace = S => { let w; do w = ri(0, PEOPLE.length - 1); while (S.orders.some(o => o.who === w)); return w; };
export function skipOrder(S, o, now) { S.orders.splice(S.orders.indexOf(o), 1, mkOrder(S, freeFace(S), now + 20000)); cover(S, now); }

/* ---------- train, boat, balloon: loads of crates ---------- */
const load = (S, n, scale, minV) => Object.entries(wanted(S, n, scale, minV)).map(([i, q]) => ({ i, q, ok: 0 }));
const TR = { train: [3, 1.6, 0, 8, 1.7, 'station'], boat: [5, 1.8, 8, 25, 1.8, 'harbour'], balloon: [4, 2, 15, 40, 2, 'balloon'] };
const mk = (S, k, now) => { const [n, sc, mv, , b] = TR[k], w = load(S, n, sc, mv), v = w.reduce((s, c) => s + ITEMS[c.i].v * c.q, 0); S[k] = { w, coins: Math.round(v * b * .8), xp: Math.round(v * .55), stars: { train: 3, boat: 5, balloon: 6 }[k], back: now }; };
export const newTrain = (S, now) => mk(S, 'train', now), newBoat = (S, now) => mk(S, 'boat', now), newBalloon = (S, now) => mk(S, 'balloon', now);
export function loadCrate(S, k, n) { const c = S[k].w[n]; if (c.ok || have(S, c.i) < c.q) return false; S.inv[c.i] -= c.q; c.ok = 1; return true; }
export const isHere = (S, k, now) => S[k] && now >= S[k].back;
export function send(S, k, now) { const T = S[k]; if (!T || !T.w.every(c => c.ok)) return null; S.coins += T.coins; S.stars += T.stars; const r = { coins: T.coins, stars: T.stars }; S.trips = (S.trips || 0) + 1; r.up = gain(S, T.xp, now); mk(S, k, now + TR[k][3] * 60000); S[k].left = now; S[k].was = T.w; return r; }
export function swapLoad(S, k, now) { const old = S[k].w.filter(c => c.ok); for (const c of old) S.inv[c.i] = have(S, c.i) + c.q; mk(S, k, now + 60000); S[k].left = now; }

/* ---------- market stall ---------- */
export function setOut(S, n, i, q, now) { if (S.stall[n] || have(S, i) < q || q < 1) return false; S.inv[i] -= q; S.stall[n] = { i, q, coins: Math.round(ITEMS[i].v * q * 1.1), e: now + (60 + 25 * q + ri(0, 60)) * 1000 }; return true; }
export function takeMoney(S, n, now) { const s = S.stall[n]; if (!s || now < s.e) return null; S.coins += s.coins; S.sold += s.q; S.stall[n] = null; return { coins: s.coins, up: gain(S, Math.max(1, Math.round(s.coins * .12)), now) }; }

/* ---------- animal park ---------- */
export const zooNext = S => ZOO.find(z => !S.zoo[z[0]]);
export function adopt(S) { const z = zooNext(S); if (!z || S.coins < z[2]) return null; S.coins -= z[2]; S.zoo[z[0]] = { fed: 0 }; return z; }
export const ZOOWAIT = 20 * 60000;
export function feedZoo(S, id, now) { const z = ZOO.find(z => z[0] === id), a = S.zoo[id]; if (!a || now < a.fed + ZOOWAIT || !canPay(S, z[3])) return null; pay(S, z[3]); a.fed = now; a.n = (a.n || 0) + 1; count(S, 'fed'); S.stars += 1; return { up: gain(S, 6 + S.level * 2, now) }; }

/* ---------- festivals: one for each month, and they come round every year ---------- */
const monthKey = now => { const d = new Date(now); return d.getFullYear() * 12 + d.getMonth(); };
export function newFest(S, now) { const k = monthKey(now); S.fest = { k, m: k % 12, w: load(S, 6, 1.6, 0), done: 0, round: 0 }; }
export function festTick(S, now) { if (has(S, 'festival') && (!S.fest || S.fest.k !== monthKey(now))) newFest(S, now); }
export function festGive(S, n) { const c = S.fest.w[n]; if (c.ok || have(S, c.i) < c.q) return false; S.inv[c.i] -= c.q; c.ok = 1; return true; }
export function festStart(S, now) { // all stalls filled: party! then a fresh round begins
  const F = S.fest; if (!F.w.every(c => c.ok)) return null; const v = F.w.reduce((s, c) => s + ITEMS[c.i].v * c.q, 0); F.round++;
  const pool = [FESTS[F.m][1], ...FESTEXTRA[F.m]], prize = pool[(F.round - 1) % pool.length], coins = Math.round(v * 1.2), stars = 10;
  S.coins += coins; S.stars += stars; S.fests = (S.fests || 0) + 1; const grand = S.level >= 20 && !S.grand; if (grand) S.grand = now;
  const free = F.round <= pool.length; if (free) { if (DECO[prize]?.prize && !S.trophies.includes(prize)) S.trophies.push(prize); if (prize === 'bunny') { if (S.pets.length < 12) S.pets.push('bunny'); } else (S.box ||= {})[prize] = (S.box[prize] || 0) + 1; }
  F.w = load(S, 6, 1.6 + Math.min(1, F.round * .2), 0); return { coins, stars, prize: free ? prize : null, grand, up: gain(S, Math.round(v * .5), now) };
}
export function placeGift(S, id, x, y) { const t = 'd_' + id; if (!(S.box?.[id] > 0) || !fits(S, t, x, y)) return null; if (!--S.box[id]) delete S.box[id]; count(S, 'placed'); const e = { id: S.next++, t, x, y }; S.ents.push(e); return e; }

/* ---------- little goals: three at a time, never late, and any can be swapped ---------- */
export const count = (S, k) => { S[k] = (S[k] || 0) + 1; };
export const GOALLVL = 4;
const GOALS = { // kind: [can she do it?, how many, what to count]
  order: [() => true, () => ri(4, 8), S => S.sent],
  make: [S => available(S).some(i => !CROPS[i]), 0, (S, g) => S.made[g.i] || 0],
  pick: [() => true, 0, (S, g) => S.made[g.i] || 0],
  trip: [S => has(S, 'station'), S => S.level < 14 ? 1 : 2, S => S.trips || 0],
  feed: [S => has(S, 'zoo'), S => Math.min(4, 1 + Object.keys(S.zoo).length), S => S.fed || 0],
  sell: [S => has(S, 'market'), () => ri(4, 8) * 2, S => S.sold],
  chat: [() => true, () => 3, S => S.talks || 0],
  deco: [S => S.stars >= 12, () => 2, S => S.placed || 0],
  class: [S => has(S, 'school'), () => 1, S => S.projects || 0] };
function newGoal(S, not = []) {
  const ks = Object.keys(GOALS).filter(k => !not.includes(k) && GOALS[k][0](S)), k = pick(ks), g = { k }; if (k === 'make' || k === 'pick') { const a = available(S).filter(i => !CROPS[i] === (k === 'make')), late = a.filter(i => S.level - ITEMS[i].lvl < 5); g.i = pick(late.length && rnd() < .6 ? late : a); const t = (CROPS[g.i] || RECIPES[g.i]).secs; g.n = k === 'make' ? Math.max(2, Math.min(6, Math.round(1000 / t))) : 2 * Math.max(4, Math.min(10, Math.round(2000 / t))); } else g.n = GOALS[k][1](S);
  g.base = GOALS[k][2](S, g); return g;
}
export function fillGoals(S) { S.goals = (S.goals || []).filter(g => GOALS[g?.k] && (!g.i || ITEMS[g.i])); while (S.level >= GOALLVL && S.goals.length < 3) S.goals.push(newGoal(S, S.goals.map(g => g.k))); }
export const goalAt = (S, g) => Math.max(0, Math.min(g.n, GOALS[g.k][2](S, g) - g.base));
export const goalPay = S => ({ coins: 20 + S.level * 10, stars: 3, xp: Math.round((XP[S.level] || STARXP) * .012) });
export const swapGoal = (S, n) => { S.goals[n] = newGoal(S, S.goals.map(g => g.k)); };
export function claimGoal(S, n, now) { const g = S.goals[n]; if (!g || goalAt(S, g) < g.n) return null; const p = goalPay(S); S.coins += p.coins; S.stars += p.stars; count(S, 'goalsDone'); swapGoal(S, n); return { ...p, up: gain(S, p.xp, now) }; }

/* ---------- presents on the way through levels 11 to 19, then a town star every so often ---------- */
export const pathDue = S => S.level < 11 ? 0 : S.level >= MAXLVL ? PATH.length * 3 : (S.level - 11) * 3 + MARKS.filter(m => S.xp >= XP[S.level] * m).length;
export const starDue = S => S.level < MAXLVL ? 0 : Math.floor(S.xp / STARXP);
const present = (S, id, out) => { if (!S.trophies.includes(id)) S.trophies.push(id); (S.box ||= {})[id] = (S.box[id] || 0) + 1; out.items.push(id); };
export function takePath(S) { const out = { coins: 0, stars: 0, items: [] }; for (const due = pathDue(S); (S.path || 0) < due; S.path = (S.path || 0) + 1) { const n = S.path || 0, l = 11 + Math.floor(n / 3); if (n % 3 === 0) out.coins += l * 40; else if (n % 3 === 1) out.stars += 10; else present(S, PATH[Math.floor(n / 3)][0], out); } S.coins += out.coins; S.stars += out.stars; return out; }
export function takeStar(S) { if ((S.tstar || 0) >= starDue(S)) return null; const out = { n: S.tstar = (S.tstar || 0) + 1, coins: 500, stars: 5, items: [] }; if (out.n <= GOLD.length) present(S, GOLD[out.n - 1][0], out); else { out.coins = 1500; out.stars = 15; } S.coins += out.coins; S.stars += out.stars; return out; }

/* ---------- school project: a big class order, a bit at a time ---------- */
export function newProject(S, now) { S.project = { w: load(S, 4, 3.5, 0), name: pick(['class picnic', 'bake sale', 'art show', 'science fair', 'sports day', 'school play', 'book week']) }; }
export function giveProject(S, n) { const c = S.project.w[n], q = Math.min(have(S, c.i), c.q - c.ok); if (q <= 0) return 0; S.inv[c.i] -= q; c.ok += q; return q; }
export function endProject(S, now) { const P = S.project; if (!P.w.every(c => c.ok >= c.q)) return null; const v = P.w.reduce((s, c) => s + ITEMS[c.i].v * c.q, 0), coins = Math.round(v * 1.3), stars = 8; S.coins += coins; S.stars += stars; S.projects = (S.projects || 0) + 1; newProject(S, now); return { coins, stars, up: gain(S, Math.round(v * .5), now) }; }

/* ---------- a little welcome-back present, the same every day, with nothing lost for missing one ---------- */
export const dayOf = now => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function gift(S, now) { const d = dayOf(now); if (S.gift === d) return null; const first = !S.gift; S.gift = d; if (first) return null; const g = { coins: 20 + S.level * 10, stars: 3 }; S.coins += g.coins; S.stars += g.stars; return g; }

/* ---------- sticker book ---------- */
export function stickers(S) {
  const out = [], T = (group, id, name, got, icon) => out.push({ group, id, name, got: !!got, icon });
  for (const i of Object.values(ITEMS)) T('Goods', i.id, i.name, S.made[i.id] >= 5, 'i_' + i.id);
  for (const b of Object.values(BUILD)) if (!b.many && b.id !== 'board') T('Buildings', b.id, b.name, S.ents.some(e => e.t === b.id), 'b_' + b.id);
  for (const z of ZOO) T('Animals', z[0], z[1], S.zoo[z[0]], 'a_' + z[0]); for (const [p, n] of [['bunny', 'Bunny'], ['duck', 'Duckling']]) T('Animals', 'p' + p, n, S.pets.includes(p), 'a_' + p);
  const w = Object.values(S.learn.words || {}).filter(n => n >= 2).length, m = Object.values(S.learn.hist).reduce((s, h) => s + h[0], 0);
  for (const n of [5, 15, 30, 50, 75, 100, 130, 170, 220, 270]) T('Learning', 'w' + n, `${n} words mastered`, w >= n, 'word:' + n); for (const n of [10, 50, 100, 250, 500, 1000, 2000, 3000]) T('Learning', 'q' + n, `${n} right first time`, m >= n, 'quiz:' + n);
  for (const n of [1, 10, 50, 100, 250, 500, 1000]) T('Milestones', 'o' + n, `${n} order${n > 1 ? 's' : ''} sent`, S.sent >= n, 'i_star'); for (const n of [1, 5, 12, 24]) T('Milestones', 'f' + n, `${n} festival${n > 1 ? 's' : ''}`, (S.fests || 0) >= n, 'i_coin');
  for (const n of [10, 25, 50, 75, 100]) T('Milestones', 'p' + n, `${n} people in town`, people(S) >= n, 'i_star');
  for (const n of [5, 25, 75, 150]) T('Milestones', 'g' + n, `${n} goals`, (S.goalsDone || 0) >= n, 'i_star'); for (const [id, n] of [...PATH, ...GOLD]) T('Presents', id, n, S.trophies.includes(id), 'd_' + id);
  T('Milestones', 'top', 'Grand Festival', S.grand, 'i_star'); return out;
}
/* ---------- saves ---------- */
export function upgrade(S) { S.sett = { often: 1, bias: 0, mix: 0, sound: true, music: true, voice: true, limit: 0, ...S.sett }; S.learn = { ...newLearn(), ...S.learn }; S.pets ||= []; S.trophies ||= []; S.made ||= {}; return S; }
