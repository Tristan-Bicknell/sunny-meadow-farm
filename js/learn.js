// Maths and spelling questions. Pure functions: give them a random source, get a question back. No page code here, so it can all be tested.
import { WORDS, HOMO, PRE, SUF } from './words.js';
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pick = (r, a) => a[Math.floor(r() * a.length)];
export const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const num = (text, answer, hint, work, more = {}) => ({ kind: 'num', text, answer: String(answer), hint, work, ...more });
const choice = (r, text, answer, wrong, hint, work, more = {}) => ({ kind: 'choice', text, answer: String(answer), options: shuffle(r, [...new Set([String(answer), ...wrong.map(String)])]).slice(0, 9), hint, work, ...more });
const NAMES = ['Maya', 'Poppy', 'Omar', 'Sam', 'Leo', 'Hana'];
const THINGS = ['eggs', 'apples', 'carrots', 'pumpkins', 'cookies', 'flowers'];
const plus = (a, b) => { const o = (a % 10) + (b % 10); return b >= 10 ? `Add the ones: ${a % 10} + ${b % 10} = ${o}. Then add the tens${a + b >= 100 ? ' and hundreds' : ''}. ${a} + ${b} = ${a + b}.` : `Count on ${b} from ${a}. ${a} + ${b} = ${a + b}.`; };
const minus = (a, b) => b >= 10 ? `Take away in parts. ${a} − ${b - b % 10} = ${a - b + b % 10}${b % 10 ? `, then − ${b % 10} = ${a - b}` : ''}.` : `Count back ${b} from ${a}. ${a} − ${b} = ${a - b}.`;
const steps = (n, k) => Array.from({ length: k }, (_, i) => n * (i + 1)).join(', ');

function times(tables) {
  return (r, t) => {
    const n = pick(r, t === 0 ? [2, 5, 10, tables[0]] : tables), k = ri(r, 2, t === 0 ? 6 : 12), f = ri(r, 0, 3), p = n * k;
    const w = `Count in ${n}s: ${steps(n, k)}. So ${k} × ${n} = ${p}.`, h = `Count up in ${n}s, ${k} times.`;
    const more = { chk: ['mul', k, n, p] };
    if (f === 0) return num(`${k} × ${n} = ?`, p, h, w, more);
    if (f === 1) return num(`Each hen laid ${n} eggs. There are ${k} hens. How many eggs is that?`, p, h, w, { ...more, pic: k * n <= 40 ? ['groups', k, n, 'egg'] : null });
    if (f === 2) return num(`There are ${k} baskets with ${n} apples in each. How many apples altogether?`, p, h, w, { ...more, pic: k * n <= 40 ? ['groups', k, n, 'apple'] : null });
    return choice(r, `${n} × ${k} = ?`, p, [p + n, p - n, p + 1, p + 2 * n].filter(x => x > 0 && x !== p).slice(0, 3), h, w, more);
  };
}
const gcd = (a, b) => b ? gcd(b, a % b) : a, F = (a, b) => `${a}/${b}`;
const pence = p => p >= 100 ? (p % 100 ? `£${Math.floor(p / 100)} and ${p % 100}p` : `£${p / 100}`) : `${p}p`;
const HOURS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const clockWords = (h, m) => { const n = HOURS[h % 12 || 12], x = HOURS[(h % 12) + 1]; const W = { 0: `${n} o'clock`, 15: `quarter past ${n}`, 30: `half past ${n}`, 45: `quarter to ${x}`, 5: `five past ${n}`, 10: `ten past ${n}`, 20: `twenty past ${n}`, 25: `twenty-five past ${n}`, 35: `twenty-five to ${x}`, 40: `twenty to ${x}`, 50: `ten to ${x}`, 55: `five to ${x}` }; return W[m]; };

/* id: [name, level it starts at, maker(random, tier)] ; tier 0 = Year 2 style, 1 = Year 3, 2 = towards Year 4 */
export const MATHS = {
  add: ['Adding', 1, (r, t) => { const a = t === 0 ? ri(r, 5, 40) : t === 1 ? ri(r, 25, 95) : ri(r, 120, 480), b = t === 0 ? ri(r, 2, 9) : t === 1 ? ri(r, 11, 60) : ri(r, 25, 99); const th = pick(r, THINGS), who = pick(r, NAMES), c = { chk: ['add', a, b, a + b] }; return r() < .5 ? num(`${a} + ${b} = ?`, a + b, b < 10 ? `Start at ${a} and count on ${b}.` : `Add the tens first, then the ones.`, plus(a, b), c) : num(`${who} has ${a} ${th} and picks ${b} more. How many ${th} now?`, a + b, `"More" means add. Work out ${a} + ${b}.`, plus(a, b), c); }],
  sub: ['Taking away', 1, (r, t) => { const a = t === 0 ? ri(r, 12, 40) : t === 1 ? ri(r, 45, 99) : ri(r, 150, 480), b = t === 0 ? ri(r, 2, 9) : t === 1 ? ri(r, 11, 40) : ri(r, 25, 99); const th = pick(r, THINGS), who = pick(r, NAMES), c = { chk: ['sub', a, b, a - b] }; return r() < .5 ? num(`${a} − ${b} = ?`, a - b, b < 10 ? `Start at ${a} and count back ${b}.` : `Take away the tens first, then the ones.`, minus(a, b), c) : num(`${who} had ${a} ${th} and sold ${b}. How many ${th} are left?`, a - b, `"Left" means take away. Work out ${a} − ${b}.`, minus(a, b), c); }],
  more: ['10 or 100 more or less', 2, (r, t) => { const s = t === 0 ? 10 : pick(r, [10, 100]), up = r() < .5, n = t === 0 ? ri(r, 12, 89) : t === 1 ? ri(r, 110, 890) : ri(r, 190, 899), a = up ? n + s : n - s; return num(`What is ${s} ${up ? 'more' : 'less'} than ${n}?`, a, `Only the ${s === 10 ? 'tens' : 'hundreds'} digit goes ${up ? 'up' : 'down'} by one.`, `${n} ${up ? '+' : '−'} ${s} = ${a}.`, { chk: [up ? 'add' : 'sub', n, s, a] }); }],
  place: ['Place value', 2, (r, t) => { const n = t === 0 ? ri(r, 21, 98) : ri(r, 121, 987), d = String(n).split('').map(Number), L = d.length === 2 ? ['tens', 'ones'] : ['hundreds', 'tens', 'ones'], i = pick(r, d.map((_, j) => j).filter(j => d[j] > 0)), m = 10 ** (d.length - 1 - i);
    if (r() < .5) { const parts = d.map((x, j) => x * 10 ** (d.length - 1 - j)), k = parts.findIndex(x => x > 0), miss = parts[k]; return num(`${n} = ${parts.map((x, j) => j === k ? '?' : x).join(' + ')}`, miss, `Which part of ${n} is missing? Look at the ${L[k]}.`, `${n} = ${parts.join(' + ')}.`, { chk: ['sum', parts, n] }); }
    return choice(r, `In ${n}, what is the ${['first', 'second', 'third'][i]} digit worth?`, d[i] * m, [d[i], d[i] * 10, d[i] * 100, d[i] * 1000, m, d[i] + 1].filter(x => x !== d[i] * m).slice(0, 3), `The ${['first', 'second', 'third'][i]} digit is in the ${L[i]} place.`, `The digit ${d[i]} is in the ${L[i]} place, so it is worth ${d[i] * m}.`, { chk: ['digit', n, i, d[i] * m] }); }],
  t4: ['4 times table', 3, times([4])], t3: ['3 times table', 4, times([3])], t8: ['8 times table', 7, times([8])],
  div: ['Sharing and dividing', 5, (r, t) => { const n = pick(r, t === 0 ? [2, 5, 10] : t === 1 ? [3, 4, 2, 5] : [3, 4, 8]), k = ri(r, 2, t === 0 ? 6 : 12), p = n * k, c = { chk: ['mul', n, k, p] }; return r() < .5 ? num(`${p} ÷ ${n} = ?`, k, `How many ${n}s make ${p}? Count up in ${n}s.`, `${n} × ${k} = ${p}, so ${p} ÷ ${n} = ${k}.`, c) : num(`Share ${p} carrots equally between ${n} sheep. How many does each sheep get?`, k, `Think: ${n} times what makes ${p}?`, `${n} × ${k} = ${p}, so each sheep gets ${k}.`, { ...c, pic: p <= 40 ? ['groups', 1, p, 'carrot'] : null }); }],
  fracof: ['Fractions of a group', 6, (r, t) => { const d = t === 0 ? pick(r, [2, 4]) : pick(r, [3, 4, 5, 8, 10]), n = t === 2 ? ri(r, 2, Math.min(3, d - 1)) : 1, k = ri(r, 2, t === 0 ? 5 : 8), w = d * k; return num(`What is ${F(n, d)} of ${w} strawberries?`, n * k, `Share ${w} into ${d} equal groups${n > 1 ? `, then take ${n} of them` : ''}.`, `${w} ÷ ${d} = ${k}${n > 1 ? `, and ${n} × ${k} = ${n * k}` : ''}.`, { chk: ['mul', n * k, d, n * w], pic: w <= 40 ? ['groups', d, k, 'strawberry'] : null }); }],
  col: ['Three-digit sums', 8, (r, t) => { const up = r() < .5; let a = t === 0 ? ri(r, 101, 180) : ri(r, 120, 600), b = t === 0 ? ri(r, 1, 9) * 10 : t === 1 ? ri(r, 21, 99) : ri(r, 105, 390); if (!up && b >= a) [a, b] = [b + 1, a]; const x = up ? a + b : a - b; return num(`${a} ${up ? '+' : '−'} ${b} = ?`, x, 'Line up the ones, tens and hundreds. Start with the ones.', up ? plus(a, b) : minus(a, b), { chk: [up ? 'add' : 'sub', a, b, x], col: 1 }); }],
  money: ['Money and change', 9, (r, t) => { const pay = t === 0 ? pick(r, [20, 50]) : t === 1 ? 100 : pick(r, [200, 500]), cost = t === 0 ? ri(r, 2, pay / 5 - 1) * 5 : t === 1 ? ri(r, 5, 19) * 5 : ri(r, 11, pay / 10 - 1) * 10, x = pay - cost, w = [x + 10, x - 10, x + 5, x - 5, x + 20].filter(v => v > 0 && v < pay && v !== x).slice(0, 3); return choice(r, `A pie costs ${pence(cost)}. ${pick(r, NAMES)} pays with ${pence(pay)}. How much change?`, pence(x), w.map(pence), `Count up from ${pence(cost)} to ${pence(pay)}.`, `${pence(pay)} − ${pence(cost)} = ${pence(x)}.`, { chk: ['sub', pay, cost, x] }); }],
  time: ['Telling the time', 10, (r, t) => { const h = ri(r, 1, 12), m = pick(r, t === 0 ? [0, 30] : t === 1 ? [0, 15, 30, 45] : [5, 10, 20, 25, 35, 40, 50, 55]), a = clockWords(h, m), o = new Set(); while (o.size < 3) { const x = clockWords(ri(r, 1, 12), pick(r, t === 0 ? [0, 30] : t === 1 ? [0, 15, 30, 45] : [5, 10, 20, 25, 35, 40, 50, 55])); if (x !== a) o.add(x); } return choice(r, 'What time does the station clock show?', a, [...o], 'The short hand shows the hour. The long hand shows the minutes.', `The long hand is at ${m / 5 || 12}, and the short hand is ${m ? 'past' : 'at'} ${h}. It is ${a}.`, { pic: ['clock', h, m], chk: ['clock', h, m, a] }); }],
  perim: ['Perimeter', 11, (r, t) => { const a = ri(r, 2, t === 0 ? 6 : 15), b = ri(r, 2, t === 0 ? 6 : 12), x = 2 * (a + b); return num(`A pen is ${a} metres long and ${b} metres wide. How many metres of fence go all the way round?`, x, 'Add up all four sides.', `${a} + ${b} + ${a} + ${b} = ${x} metres.`, { pic: ['rect', a, b], chk: ['add', a * 2, b * 2, x] }); }],
  chart: ['Bar charts', 11, (r, t) => { const k = t === 0 ? 1 : t === 1 ? 2 : 5, n = shuffle(r, ['Pigs', 'Cows', 'Hens', 'Ducks']).slice(0, t === 0 ? 3 : 4), v = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n.length).map(x => x * k), [i, j] = shuffle(r, n.map((_, q) => q)); const hi = v[i] > v[j] ? i : j, lo = hi === i ? j : i, x = v[hi] - v[lo]; return r() < .4 ? num(`How many ${n[i].toLowerCase()} are there?`, v[i], `Find the ${n[i]} bar and read across from the top.`, `The ${n[i]} bar reaches ${v[i]}.`, { pic: ['bars', n, v, k], chk: ['add', v[i], 0, v[i]] }) : num(`How many more ${n[hi].toLowerCase()} than ${n[lo].toLowerCase()} are there?`, x, `Read both bars, then take the smaller from the bigger.`, `${v[hi]} − ${v[lo]} = ${x}.`, { pic: ['bars', n, v, k], chk: ['sub', v[hi], v[lo], x] }); }],
  fracadd: ['Adding fractions', 13, (r, t) => { const d = pick(r, t === 0 ? [4, 5] : [5, 6, 7, 8, 10]), a = ri(r, 1, d - 2), up = t === 0 || r() < .6, b = up ? ri(r, 1, d - 1 - a) : ri(r, 1, a), x = up ? a + b : a - b; if (!up && x === 0) return num(`${F(a, d)} + ${F(1, d)} = ?/${d}`, a + 1, 'The bottom number stays the same. Add the top numbers.', `${a} + 1 = ${a + 1}, so the answer is ${F(a + 1, d)}.`, { pic: ['frac', a, d], chk: ['add', a, 1, a + 1] }); return num(`${F(a, d)} ${up ? '+' : '−'} ${F(b, d)} = ?/${d}`, x, `The bottom number stays the same. ${up ? 'Add' : 'Take away'} the top numbers.`, `${a} ${up ? '+' : '−'} ${b} = ${x}, so the answer is ${F(x, d)}.`, { pic: ['frac', a, d], chk: [up ? 'add' : 'sub', a, b, x] }); }],
  measure: ['Weights and measures', 14, (r, t) => { const [B, S, k] = pick(r, [['m', 'cm', 100], ['kg', 'g', 1000], ['litres', 'ml', 1000], ['cm', 'mm', 10]]), n = ri(r, 2, 9); if (t === 0) return num(`How many ${S} are in ${n} ${B}?`, n * k, `There are ${k} ${S} in 1 ${B.replace('litres', 'litre')}.`, `${n} × ${k} = ${n * k} ${S}.`, { chk: ['mul', n, k, n * k] }); const e = k === 10 ? ri(r, 1, 9) : k === 100 ? ri(r, 1, 19) * 5 : ri(r, 1, 9) * 100; return num(`A crate measures ${n} ${B} and ${e} ${S}. How many ${S} is that altogether?`, n * k + e, `First turn ${n} ${B} into ${S}. There are ${k} ${S} in 1 ${B.replace('litres', 'litre')}.`, `${n} × ${k} = ${n * k}, then add ${e} to get ${n * k + e} ${S}.`, { chk: ['add', n * k, e, n * k + e] }); }],
  missing: ['Missing numbers', 15, (r, t) => { if (r() < .5) { const a = ri(r, 5, t === 0 ? 30 : 80), b = ri(r, 5, t === 0 ? 15 : 60); return num(`${a} + ? = ${a + b}`, b, `Count up from ${a} to ${a + b}.`, `${a + b} − ${a} = ${b}.`, { chk: ['add', a, b, a + b] }); } const n = pick(r, t === 0 ? [2, 5, 10] : [3, 4, 8]), k = ri(r, 2, t === 2 ? 12 : 9); return num(`${n} × ? = ${n * k}`, k, `Count in ${n}s until you reach ${n * k}.`, `${n} × ${k} = ${n * k}.`, { chk: ['mul', n, k, n * k] }); }],
  mul2: ['Two-digit times one-digit', 16, (r, t) => { const n = pick(r, t === 0 ? [2, 5] : [3, 4, 5, 8]), a = t === 0 ? ri(r, 11, 20) : t === 1 ? ri(r, 12, 33) : ri(r, 23, 68), T = a - a % 10, o = a % 10; return num(`${a} × ${n} = ?`, a * n, `Split ${a} into ${T} and ${o}. Times each part by ${n}.`, o ? `${T} × ${n} = ${T * n}, and ${o} × ${n} = ${o * n}. ${T * n} + ${o * n} = ${a * n}.` : `${a} × ${n} = ${a * n}.`, { chk: ['mul', a, n, a * n] }); }],
  fraccmp: ['Comparing fractions', 17, (r, t) => { if (t === 0 || r() < .5) { const ds = shuffle(r, [2, 3, 4, 5, 6, 8, 10]).slice(0, 3), a = Math.min(...ds); return choice(r, 'Which is the biggest?', F(1, a), ds.filter(x => x !== a).map(x => F(1, x)), 'Would you rather share a pizza between a few people or lots of people?', `Fewer shares means bigger pieces, so ${F(1, a)} is the biggest.`, { chk: ['big', ds.map(d => 1 / d), 1 / a] }); } const d = pick(r, [5, 6, 7, 8, 10]), ns = shuffle(r, Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 3), a = Math.max(...ns); return choice(r, 'Which is the biggest?', F(a, d), ns.filter(x => x !== a).map(x => F(x, d)), 'The pieces are the same size, so look at the top numbers.', `${a} pieces is the most, so ${F(a, d)} is the biggest.`, { chk: ['big', ns.map(n => n / d), a / d] }); }],
  two: ['Two-step problems', 18, (r, t) => { const n = pick(r, t === 0 ? [2, 5] : [3, 4, 8]), k = ri(r, 2, t === 2 ? 9 : 6), e = ri(r, 1, Math.min(9, n * k - 1)), up = r() < .5, x = up ? n * k + e : n * k - e, w = pick(r, NAMES); return num(`${w} fills ${k} boxes with ${n} cupcakes each, then ${up ? `bakes ${e} more` : `eats ${e}`}. How many cupcakes are there now?`, x, `First work out ${k} × ${n}. Then ${up ? 'add' : 'take away'} ${e}.`, `${k} × ${n} = ${n * k}. Then ${n * k} ${up ? '+' : '−'} ${e} = ${x}.`, { chk: [up ? 'add' : 'sub', n * k, e, x] }); }],
};
const words = t => WORDS.filter(w => w.t === t);
const blank = s => s.replace('___', '_____');
function gaps(r, w) { // hide the tricky middle: 2 letters next to each other
  const n = Math.max(1, w.length - 3), at = Array.from({ length: n }, (_, k) => k + 1), hard = at.filter(i => TRICKY.test(w.slice(i, i + 2))), i = pick(r, hard.length && r() < .75 ? hard : at); return [i, w.slice(i, i + 2)];
}
const TRICKY = /ou|ei|ie|ea|eo|ui|ue|au|ai|oe|gh|ph|ch|sc|rh|qu|gu|ti|ci|si|ct|gn|mb|wr|dg|ht|(.)\1/;
const LET = 'aeioutrnslcdhgmpbfywkv';
const tiles = (r, w, extra) => shuffle(r, [...w.replace(/'/g, ''), ...Array.from({ length: extra }, () => LET[Math.floor(r() * LET.length)])]);
const say = (w, s) => `${w}. ${s.replace('___', w)}. ${w}.`;
const chunks = w => w.length < 6 ? w.split('').join(' - ') : w.match(/.{1,3}/g).join(' - ');
export const SPELL = {
  gap: ['Missing letters', 1, (r, t, f) => { const o = f || pick(r, words(t)), [i, m] = gaps(r, o.w); return { kind: 'tiles', text: blank(o.s), show: o.w.slice(0, i) + '__' + o.w.slice(i + 2), pre: o.w.slice(0, i), post: o.w.slice(i + 2), answer: m, tiles: tiles(r, m, 4), word: o.w, say: say(o.w, o.s), hint: 'Say the word slowly. Which letters make that sound?', work: `The word is ${o.w}.`, chunk: chunks(o.w) }; }],
  build: ['Letter tiles', 3, (r, t, f) => { const o = f || pick(r, words(t)); return { kind: 'tiles', text: blank(o.s), pre: '', post: '', answer: o.w, tiles: tiles(r, o.w, t), word: o.w, say: say(o.w, o.s), hint: `It starts with "${o.w[0]}" and ends with "${o.w.slice(-1)}".`, work: `The word is ${o.w}.`, chunk: chunks(o.w) }; }],
  hear: ['Hear and spell', 4, (r, t, f) => { const o = f || pick(r, words(t)); return { kind: 'tiles', listen: 1, text: blank(o.s), pre: '', post: '', answer: o.w, tiles: tiles(r, o.w, 2 + t), word: o.w, say: say(o.w, o.s), hint: `It has ${o.w.length} letters and starts with "${o.w.slice(0, 2)}".`, work: `The word is ${o.w}.`, chunk: chunks(o.w) }; }],
  homo: ['Sound-alike words', 6, (r, t, f) => { const o = f || pick(r, HOMO); return { ...choice(r, blank(o.s), o.w, [o.x], 'Both words sound the same. Think about what each one means.', o.y), word: o.w, title: 'Which spelling is right?', say: o.s.replace('___', o.w) }; }],
  pre: ['Word beginnings', 8, (r, t, f) => { const o = f || pick(r, PRE), all = [...new Set(PRE.map(p => p.p))], ok = new Set(PRE.filter(p => p.r === o.r).map(p => p.p)); return { ...choice(r, blank(o.s), o.p + '-', shuffle(r, all.filter(p => !ok.has(p))).slice(0, 3).map(p => p + '-'), `Add a beginning to "${o.r}". Here, ${o.y}.`, `${o.p} + ${o.r} = ${o.w}. Here, ${o.y}.`), word: o.w, title: `Which beginning goes with "${o.r}"?`, say: o.s.replace('___', o.w) }; }],
  suf: ['Word endings', 10, (r, t, f) => { const o = f || pick(r, SUF); return { ...choice(r, blank(o.s), o.w, o.x, o.y, `${o.w}. ${o.y}`), word: o.w, title: o.e ? `Add -${o.e} to "${o.r}"` : 'Which spelling is right?', say: o.s.replace('___', o.w) }; }],
};
export const TOPICS = { ...MATHS, ...SPELL };
export const isMaths = t => t in MATHS;

/* ---------- choosing what to ask, from what she knows ---------- */
export const newLearn = () => ({ n: 0, tier: {}, run: {}, hist: {}, due: [], tricky: {}, days: {} });
export function openTopics(level, voice = true) { const f = o => Object.keys(o).filter(k => o[k][1] <= level && (voice || k !== 'hear')); return { m: f(MATHS), s: f(SPELL) }; }
const tierOf = (L, t, bias) => Math.max(0, Math.min(2, (L.tier[t] ?? 0) + bias));
export function nextQuestion(L, level, r, { voice = true, bias = 0, only = null } = {}) {
  L.n++; const o = openTopics(level, voice);
  let mathsTurn = only ? only === 'maths' : L.n % 2 === 1;
  const due = L.due.find(d => d.at <= L.n && (isMaths(d.t) ? o.m.includes(d.t) : o.s.includes(d.t)) && isMaths(d.t) === mathsTurn);
  if (due) { L.due.splice(L.due.indexOf(due), 1); const q = make(due.t, tierOf(L, due.t, bias), r, due.w); q.again = 1; q.step = due.k || 0; return q; }
  const list = mathsTurn ? o.m : o.s;
  // newer topics and topics with less practice come up more
  const wt = list.map(t => { const h = L.hist[t] || [0, 0]; return 1 + (level - TOPICS[t][1] < 2 ? 2.5 : 0) + (h[1] < 6 ? 1 : 0) + (h[1] >= 4 && h[0] / h[1] < .7 ? 1.5 : 0) - (t === L.last ? .8 : 0); });
  let x = r() * wt.reduce((a, b) => a + b, 0), i = 0; while (i < list.length - 1 && (x -= wt[i]) > 0) i++;
  L.last = list[i]; const t = tierOf(L, list[i], bias); return make(list[i], t, r, mathsTurn ? undefined : freshWord(L, list[i], t, r));
}
// a word she has not met lately. Words she has seen least, and ones she found tricky, come up more
function freshWord(L, topic, tier, r) {
  const all = { homo: HOMO, pre: PRE, suf: SUF }[topic] || WORDS.filter(o => o.t === tier || o.t === tier - 1), near = L.recent || []; let pool = all;
  for (const n of [40, 20, 8]) { const p = all.filter(o => !near.slice(-n).includes(o.w)); if (p.length >= Math.min(12, all.length / 2)) { pool = p; break; } }
  const wt = pool.map(o => (o.t !== undefined && o.t < tier ? .3 : 1) * (L.tricky[o.w] ? 2 : 1) / (1 + 2 * (L.seen?.[o.w] ?? L.words?.[o.w] ?? 0))); let x = r() * wt.reduce((a, b) => a + b, 0), i = 0; while (i < pool.length - 1 && (x -= wt[i]) > 0) i++; return pool[i].w;
}
function findWord(t, w) { return { homo: HOMO, pre: PRE, suf: SUF }[t]?.find(o => o.w === w) || WORDS.find(o => o.w === w); }
export function make(topic, tier, r, word) { const q = TOPICS[topic][2](r, tier, word ? findWord(topic, word) : undefined); q.topic = topic; q.tier = tier; q.title ||= TOPICS[topic][0]; return q; }
export function record(L, q, firstTry, day) {
  const t = q.topic, h = (L.hist[t] ||= [0, 0]); h[1]++; if (firstTry) h[0]++;
  const d = (L.days[day] ||= [0, 0]); d[1]++; if (firstTry) d[0]++;
  const run = L.run[t] = firstTry ? Math.max(0, L.run[t] || 0) + 1 : Math.min(0, L.run[t] || 0) - 1;
  if (run >= 4 && (L.tier[t] ?? 0) < 2) { L.tier[t] = (L.tier[t] ?? 0) + 1; L.run[t] = 0; }
  if (run <= -2 && (L.tier[t] ?? 0) > 0) { L.tier[t]--; L.run[t] = 0; }
  if (!firstTry) { L.due.push({ t, w: q.word, at: L.n + 4 }); if (L.due.length > 60) L.due.shift(); }
  else if (q.again && q.word && q.step < 2) L.due.push({ t, w: q.word, at: L.n + [16, 60][q.step], k: q.step + 1 }); // a missed word comes back soon, then later, then much later
  if (q.word) { (L.recent ||= []).push(q.word); if (L.recent.length > 40) L.recent.shift(); (L.seen ||= {})[q.word] = (L.seen[q.word] ?? L.words?.[q.word] ?? 0) + 1; if (!firstTry) L.tricky[q.word] = (L.tricky[q.word] || 0) + 1; else if (L.tricky[q.word]) { if (--L.tricky[q.word] <= 0) delete L.tricky[q.word]; } (L.words ||= {})[q.word] = (L.words[q.word] || 0) + (firstTry ? 1 : 0); }
}
export const right = (q, a) => String(a).trim().toLowerCase() === q.answer.toLowerCase();
