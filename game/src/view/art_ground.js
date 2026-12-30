// 땅. 큰 타일을 구워 두고(LRU), 분위기가 바뀌면 옛 타일을 깔아 둔 채 몇 장씩만 새로 굽는다.
import { c, L, O, F, S, E, R, P2, poly, line, clip, dk, lt, mix, rgba, TAU, hash, rng, mk, withPen, clamp, DPR, upload } from './art_util.js';

const TILE = 400, tiles = new Map(), low = new Map();
const inR = (x, y, b, m) => x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m;
function blob(x, y, r, k, n = 9, sq = .72) { // 종이로 오린 둥근 조각
  const p = [], q = new Path2D(); for (let i = 0; i < n; i++) { const a = i / n * TAU, d = r * (.78 + hash(i, k, 5) * .44); p.push([x + Math.cos(a) * d, y + Math.sin(a) * d * sq]); }
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (!i) { const z = p[n - 1]; q.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } q.quadraticCurveTo(a[0], a[1], mx, my); }
  q.closePath(); return q;
}
// 굽기는 제너레이터다: 여러 프레임에 나눠 그려 걷는 동안 끊기지 않게 한다
function* cells(b, sz, m, fn) { let n = 0; for (let i = Math.floor((b.x - m) / sz); i * sz < b.x + b.w + m; i++) for (let j = Math.floor((b.y - m) / sz); j * sz < b.y + b.h + m; j++) { fn((i + hash(i, j, 1)) * sz, (j + hash(i, j, 2)) * sz, hash(i, j, 3), i, j); if (++n % 12 === 0) yield; } }
let grain = null;
function paper(b) { // 종이결
  if (!grain) { grain = mk(160, 160); const g = grain.getContext('2d'), r = rng(3); for (let i = 0; i < 1500; i++) { g.fillStyle = r() < .5 ? 'rgba(255,250,230,.09)' : 'rgba(50,20,60,.075)'; g.fillRect(r() * 160, r() * 160, .8 + r() * 1.6, .8 + r() * 1.2); } for (let i = 0; i < 60; i++) { g.strokeStyle = r() < .5 ? 'rgba(255,250,230,.1)' : 'rgba(50,20,60,.07)'; g.lineWidth = .8; const x = r() * 160, y = r() * 160; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 10 - 5, y + r() * 6 - 3); g.stroke(); } }
  c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(b.x, b.y, b.w, b.h);
}
// ── 여울목 ──
const cove = (y) => Math.exp(-(((y - 1556) / 120) ** 2)); // 선착장 앞은 물이 깊이 들어온다
const shore = (y) => 168 + cove(y) * 62 + Math.sin(y * .011) * 15 + Math.sin(y * .031 + 1) * 6;
const sandX = (y) => 262 + cove(y) * 26 + Math.sin(y * .014 + 2) * 12 + Math.sin(y * .043) * 5;
const edge = (fn, x0, y0, y1, st = 20) => { const p = new Path2D(); p.moveTo(x0, y0); for (let y = y0; y <= y1 + st; y += st) p.lineTo(fn(y), y); p.lineTo(x0, y1 + st); p.closePath(); return p; };
let ROAD = null;
function roads() {
  if (ROAD) return ROAD; const big = new Path2D(), small = new Path2D(), yard = new Path2D();
  const w = (p, x0, y0, x1, y1, a) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 60); p.moveTo(x0, y0); for (let i = 1; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, o = i === n ? 0 : Math.sin(i * 1.3 + x0) * a; p.lineTo(x + (x0 === x1 ? o : 0), y + (y0 === y1 ? o : 0)); } };
  w(big, 1200, 285, 1200, 2450, 7); w(big, 300, 900, 2330, 900, 8); w(big, 300, 1650, 2330, 1650, 8);
  w(small, 1200, 1262, 1420, 1262, 3); w(small, 1720, 1470, 1720, 1650, 4); w(small, 1650, 1650, 1650, 2070, 6); w(small, 1650, 2072, 2150, 2072, 5); w(small, 2150, 2072, 2150, 1800, 5); w(small, 2110, 1800, 1650, 1800, 5);
  w(small, 2020, 815, 2020, 900, 3); w(small, 620, 850, 620, 900, 3); w(small, 340, 1540, 420, 1650, 3); small.moveTo(735, 2060); small.quadraticCurveTo(820, 2200, 1000, 2280); small.quadraticCurveTo(1060, 2320, 1100, 2420); w(small, 860, 2225, 1010, 2290, 3); w(small, 1580, 2255, 1370, 2420, 4); w(small, 735, 2050, 735, 1650, 5);
  yard.ellipse(1200, 2440, 250, 62, 0, 0, TAU); yard.moveTo(1330, 262); yard.ellipse(1200, 262, 130, 62, 0, 0, TAU); yard.moveTo(800, 2036); yard.ellipse(640, 2036, 160, 52, 0, 0, TAU); yard.moveTo(2100, 2010); yard.ellipse(1900, 2016, 210, 48, 0, 0, TAU); yard.moveTo(2150, 838); yard.ellipse(2020, 838, 130, 40, 0, 0, TAU);
  return (ROAD = { big, small, yard });
}
function tuft(x, y, k, col) { S(`M${x},${y} q-2,-6 -6,-9 M${x + 1},${y} q0,-7 1,-12 M${x + 2},${y} q2,-5 6,-8`, col, 2.2); }
function* town(b, mood) {
  F(R(b.x, b.y, b.w, b.h), '#a3bd68');
  yield* cells(b, 210, 190, (x, y, k) => F(blob(x, y, 70 + k * 80, k * 99 | 0), k < .5 ? '#99b562' : '#aec673'));
  yield* cells(b, 150, 90, (x, y, k) => { if (k < .55) F(blob(x, y, 22 + k * 40, k * 77 | 0, 8), k < .3 ? '#86a455' : '#bfd284'); });
  const r = roads(); c.lineCap = 'round'; c.lineJoin = 'round';
  // 흙길: 짙은 테 → 바탕 → 밝은 가운데
  for (const [st, add] of [['rgba(70,60,40,.28)', 22], ['#b08a62', 13], ['#dcbd8c', 0]]) { S(r.small, st, 58 + add); S(r.big, st, 116 + add); F(r.yard, st); S(r.yard, st, add + 1); yield; }
  S(r.small, '#e6cb9c', 30); S(r.big, '#e6cb9c', 66);
  yield* cells(b, 62, 20, (x, y, k) => { const m = 34, onBig = Math.abs(x - 1200) < 48 && y > 260 && y < 2470 || (Math.abs(y - 900) < 46 || Math.abs(y - 1650) < 46) && x > 300 && x < 2330; if (onBig) { if (k < .34) { F(E(x + 1, y + 1.6, 3 + k * 8, 2.2 + k * 5), '#b98a5c'); F(E(x, y, 3 + k * 8, 2.2 + k * 5), k < .17 ? '#f7e2bb' : '#cfa371'); } else if (k > .82) S(`M${x},${y} q7,-3 15,0`, '#cfa371', 2.4); } });
  // 풀포기, 들꽃. 길 위는 피한다
  const road = (x, y) => Math.abs(x - 1200) < 76 && y > 200 && y < 2520 || (Math.abs(y - 900) < 72 || Math.abs(y - 1650) < 72) && x > 250 || (((x - 1200) / 265) ** 2 + ((y - 2440) / 75) ** 2 < 1) || Math.abs(x - 1650) < 40 && y > 1650 && y < 2100 || Math.abs(y - 2072) < 40 && x > 1650 && x < 2150 || Math.abs(x - 735) < 40 && y > 1650 && y < 2080;
  yield* cells(b, 54, 20, (x, y, k, i, j) => { if (x < sandX(y) + 10 || road(x, y)) return; if (k < .42) tuft(x, y, k, k < .2 ? '#7a9850' : '#cbdc92'); else if (k > .93) { const col = ['#ffd45e', '#fff6e0', '#ff9a86', '#c9a0e0'][(i + j * 3 & 3)]; for (const [dx, dy] of [[0, 0], [9, 4], [-6, 7]]) { line(x + dx, y + dy, x + dx, y + dy + 6, '#6f8f4a', 1.8); for (let q = 0; q < 5; q++) F(E(x + dx + Math.cos(q * 1.257) * 2.4, y + dy + Math.sin(q * 1.257) * 2.4, 1.9), col); F(E(x + dx, y + dy, 1.5), '#e8873a'); } } });
  // 모래와 바다
  if (b.x < 330) {
    const y0 = b.y - 40, y1 = b.y + b.h + 40;
    F(edge((y) => sandX(y) + 9, -60, y0, y1), 'rgba(70,60,40,.3)'); F(edge(sandX, -60, y0, y1), '#f1d9a6'); F(edge((y) => sandX(y) - 26, -60, y0, y1), '#e9cb92');
    yield;
    F(edge((y) => shore(y) + 20, -60, y0, y1), '#c9a87a'); F(edge((y) => shore(y) + 9, -60, y0, y1), '#fff3da'); F(edge(shore, -60, y0, y1), '#7fc6c4'); F(edge((y) => shore(y) - 26 + Math.sin(y * .05) * 4, -60, y0, y1), '#4fa6b4'); F(edge((y) => shore(y) - 72 + Math.sin(y * .03) * 8, -60, y0, y1), '#3b87a2'); F(edge((y) => shore(y) - 124 + Math.sin(y * .024 + 2) * 9, -60, y0, y1), '#2f6c90');
    yield* cells(b, 58, 20, (x, y, k) => { if (x > shore(y) + 24 && x < sandX(y) - 8) { if (k < .22) { O(`M${x},${y + 5} C${x - 9},${y + 1} ${x - 7},${y - 7} ${x},${y - 7} C${x + 7},${y - 7} ${x + 9},${y + 1} ${x},${y + 5}Z`, k < .1 ? '#ffb9a0' : '#fff3e0', 1.6, { lw: 1.6 }); } else if (k < .5) { F(E(x, y, 3 + k * 4, 2 + k * 2), '#d6b684'); } } else if (x < shore(y) - 30 && k < .5) S(`M${x},${y} q8,-6 16,0 q8,6 16,0`, 'rgba(255,255,255,.28)', 2.6); });
  }
  yield; paper(b); yield;
  tint(b, TINT[mood]);
  if (mood === 'ruin') yield* cracks(b, '#2c0c26', '#ff7a4a', .55);
}
const TINT = { noon: [['multiply', '#fff4de']], dusk: [['multiply', '#e6c2b2'], ['source-over', 'rgba(84,46,124,.25)']], ruin: [['multiply', '#c07a80'], ['source-over', 'rgba(84,14,56,.36)']], night: [['multiply', '#5a6cb4'], ['source-over', 'rgba(20,20,70,.2)']] };
function tint(b, list) { for (const [op, col] of list || TINT.noon) { c.globalCompositeOperation = op; c.fillStyle = col; c.fillRect(b.x, b.y, b.w, b.h); } c.globalCompositeOperation = 'source-over'; }
function* cracks(b, d, g, prob) {
  yield* cells(b, 230, 240, (x, y, k, i, j) => { if (k > prob) return; let a = hash(i, j, 9) * TAU, p = `M${x},${y}`, X = x, Y = y; const br = []; for (let n = 0; n < 7; n++) { a += (hash(i * 7 + n, j, 11) - .5) * 1.5; const st = 12 + hash(i + n, j * 5, 12) * 26; a += (n % 2 ? .55 : -.55); X += Math.cos(a) * st; Y += Math.sin(a) * st * .7; p += `L${X},${Y}`; if (n % 3 === 1) br.push(`M${X},${Y}l${Math.cos(a + 1.1) * 15},${Math.sin(a + 1.1) * 11}l${Math.cos(a + .3) * 13},${Math.sin(a + .3) * 9}`); } p += br.join(''); S(p, 'rgba(255,90,60,.09)', 20); S(p, d, 6.4); S(p, '#8a2436', 3.4); S(p, g, 1.1); });
}
// ── 달밤장 ──
const C = 1300;
function* market(b, mood) {
  F(R(b.x, b.y, b.w, b.h), '#35586a');
  yield* cells(b, 220, 200, (x, y, k) => F(blob(x, y, 80 + k * 90, k * 99 | 0), k < .5 ? '#2d4c60' : '#3f6675'));
  yield* cells(b, 140, 90, (x, y, k) => { if (k < .5) F(blob(x, y, 24 + k * 50, k * 77 | 0, 8), k < .25 ? '#28445a' : '#4a7480'); });
  // 바깥으로 뻗는 흙길 넷
  for (const [st, w] of [['rgba(14,18,46,.4)', 92], ['#4a5474', 78], ['#6a7090', 62]]) for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .5; let p = `M${C},${C}`; for (let d = 250; d < 1500; d += 90) { const q = a + Math.sin(d * .006 + i) * .16; p += `L${C + Math.cos(q) * d},${C + Math.sin(q) * d}`; } S(p, st, w); yield; }
  // 달빛 웅덩이
  yield* cells(b, 420, 240, (x, y, k, i, j) => { const d = Math.hypot(x - C, y - C); if (k > .5 || d < 440) return; const r = 46 + k * 90, n = k * 88 | 0; F(blob(x, y + 5, r + 13, n, 11, .5), 'rgba(12,16,44,.5)'); F(blob(x, y, r + 7, n, 11, .5), '#6d86a0'); F(blob(x, y, r, n, 11, .5), '#3f7fae'); F(blob(x - 3, y + 2, r * .78, n, 11, .48), '#5aa6cc'); F(E(x + r * .16, y - r * .06, r * .3, r * .12), '#e8f6ff'); F(E(x + r * .1, y + r * .13, r * .2, r * .035), '#cfeaff'); F(E(x + r * .22, y + r * .21, r * .13, r * .026), '#cfeaff'); S(`M${x - r * .7},${y} q${r * .2},${r * .16} ${r * .42},${r * .2}`, 'rgba(230,246,255,.6)', 2.6); });
  yield* cells(b, 52, 30, (x, y, k, i, j) => {
    const d = Math.hypot(x - C, y - C); if (d < 335) return; const den = clamp((d - 330) / 500, .22, .62);
    if (k < den) { const h = 12 + hash(i, j, 8) * 16 + den * 12, q = (hash(i, j, 7) - .5) * 12, col = ['#5f8c8a', '#7fa892', '#486f80'][(i * 3 + j) % 3 & 3] || '#5f8c8a'; S(`M${x},${y} q${q * .3},${-h * .6} ${q},${-h} M${x + 4},${y + 1} q${q * .5},${-h * .5} ${q + 6},${-h * .8} M${x - 4},${y + 1} q${q * .2},${-h * .4} ${q - 5},${-h * .66}`, col, 2.4); } else if (k > .95) { O(E(x, y, 9, 6), '#8790b0', 2.6, { lw: 1.8, ol: '#232a50' }); }
  });
  // 널돌 바닥
  if (inR(C, C, b, 345)) {
    F(E(C, C + 8, 330, 330), 'rgba(12,14,44,.45)'); F(E(C, C, 324, 324), '#4b4a78');
    let n = 0; for (let r = 318; r > 30; r -= 44) { const seg = Math.max(6, Math.round(r * TAU / 74)); for (let i = 0; i < seg; i++) { n++; const a0 = (i + (r / 44 & 1) * .5) / seg * TAU, a1 = a0 + TAU / seg, g = 2.6 / r, ri = r - 40, k = hash(n, 3, 4), p = new Path2D(); p.arc(C, C, r, a0 + g, a1 - g); p.arc(C, C, ri, a1 - g * 1.2, a0 + g * 1.2, true); p.closePath(); const col = r > 300 ? mix('#8a80b8', '#a89ac8', k) : mix('#8c84a8', '#b8a8b4', k * .8 + (1 - r / 318) * .4); F(p, dk(col, .3)); c.save(); c.translate(-1, -2.4); F(p, col); c.restore(); if (k > .8) { const am = (a0 + a1) / 2, rm = (r + ri) / 2; S(`M${C + Math.cos(am) * rm},${C + Math.sin(am) * rm} l7,-5 l5,4`, dk(col, .28), 2); } } yield; }
    F(E(C, C, 30), '#ffe3a0'); F(E(C, C, 25), '#c79a78'); F(P2(`M${C + 5},${C - 17} a17,17 0 1 0 11,25 a14,14 0 0 1 -11,-25Z`), '#ffe9b0');
    const g = c.createRadialGradient(C, C, 40, C, C, 330); g.addColorStop(0, 'rgba(255,186,96,.42)'); g.addColorStop(.7, 'rgba(255,150,90,.2)'); g.addColorStop(1, 'rgba(255,140,90,0)'); c.fillStyle = g; c.fillRect(C - 340, C - 340, 680, 680);
  }
  yield; paper(b); yield;
  // 바깥일수록 어둡다
  const g = c.createRadialGradient(C, C, 300, C, C, 1350); g.addColorStop(0, 'rgba(24,20,66,0)'); g.addColorStop(.35, 'rgba(24,20,66,.2)'); g.addColorStop(1, 'rgba(18,10,52,.62)'); c.fillStyle = g; c.fillRect(b.x, b.y, b.w, b.h);
  if (mood !== 'night') tint(b, mood === 'ruin' ? [['multiply', '#b8606e']] : [['source-over', 'rgba(255,190,120,.12)']]);
}
const PAINT = { town, market };
// 일감 하나: 캔버스 k에 b 구역을 그린다. step(ms)가 true를 돌려주면 끝
function job(k, map, b, mood, res) {
  const g = k.getContext('2d', { willReadFrequently: true }); g.setTransform(res, 0, 0, res, -b.x * res, -b.y * res); const it = (PAINT[map] || town)(b, mood);
  return { map, mood, k, step(ms) { const end = performance.now() + ms; return withPen(g, 2.2, () => { for (;;) { if (it.next().done) return true; if (performance.now() >= end) return false; } }); } };
}
let RESG = 0, cur = null, work = null; // work: 굽는 데만 쓰는 CPU 캔버스 한 장
export function drawGround(ctx, map, view, o = {}) {
  const mood = TINT[o.mood] ? o.mood : map === 'market' ? 'night' : 'dusk', t = o.t || 0;
  if (!RESG) RESG = DPR() >= 1.5 ? 1.5 : 1.15;
  const S0 = Math.round(TILE * RESG), fl = (v) => Math.floor(v / TILE), x0 = fl(view.x), y0 = fl(view.y), x1 = fl(view.x + view.w), y1 = fl(view.y + view.h), vis = (x1 - x0 + 1) * (y1 - y0 + 1), max = Math.max(vis + 8, 24);
  const box = (i, j) => ({ x: i * TILE, y: j * TILE, w: TILE, h: TILE }), canvas = () => { if (tiles.size >= max) { const old = tiles.entries().next().value; tiles.delete(old[0]); return old[1].c; } return mk(S0, S0); };
  const done = (q) => { const old = tiles.get(q.key); tiles.delete(q.key); tiles.set(q.key, { c: upload(q.k, old ? old.c : canvas()), mood: q.mood }); };
  const begin = (i, j) => { const q = job(work || (work = mk(S0, S0)), map, box(i, j), mood, S0 / TILE); q.key = map + i + ',' + j; return q; };
  // 보이는 타일을 최근 것으로 올려 두어 버려지지 않게 한다
  const miss = [], stale = []; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const key = map + i + ',' + j, v = tiles.get(key); if (!v) miss.push([i, j]); else { tiles.delete(key); tiles.set(key, v); if (v.mood !== mood) stale.push([i, j]); } }
  if (cur && (cur.map !== map || cur.mood !== mood || cur.low && miss.length)) cur = null;
  if (miss.length > vis * .6) { cur = null; for (const [i, j] of miss) { const q = begin(i, j); while (!q.step(1e9)); done(q); } } else {
    if (!cur) {
      let n = miss[0] || stale[0];
      if (!n) { const m = TILE * .7; for (let j = fl(view.y - m); j <= fl(view.y + view.h + m) && !n; j++) for (let i = fl(view.x - m); i <= fl(view.x + view.w + m); i++) if (i >= 0 && j >= 0 && i <= 6 && j <= 6 && !tiles.has(map + i + ',' + j)) { n = [i, j]; break; } }
      if (n && (miss.length || stale.length || tiles.size < max || vis + 4 < max)) cur = begin(n[0], n[1]);
      else if (!n && !low.has(map + mood)) { cur = job(mk(270, 270), map, { x: 0, y: 0, w: 2700, h: 2700 }, mood, .1); cur.low = true; }
    }
    if (cur && cur.step(miss.length ? 5 : 3)) { if (cur.low) { if (low.size > 2) low.clear(); low.set(map + mood, cur.k); } else done(cur); cur = null; }
  }
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const v = tiles.get(map + i + ',' + j), b = box(i, j); if (v) ctx.drawImage(v.c, b.x, b.y, TILE + .5, TILE + .5); else lowTile(ctx, map, mood, b); }
  if (map === 'town') sea(ctx, view, t, mood); else flies(ctx, view, t);
}
const FLAT = { noon: '#a3bd68', dusk: '#837552', ruin: '#5f3c44', night: '#33485e' };
function lowTile(ctx, map, mood, b) { // 아직 안 구운 자리는 흐린 전체 지도로 메운다
  const k = low.get(map + mood);
  const sx = b.x / 10, sy = b.y / 10; if (!k || sx < 0 || sy < 0 || sx >= 270 || sy >= 270) { const fs = ctx.fillStyle; ctx.fillStyle = map === 'market' ? '#2d455a' : FLAT[mood]; ctx.fillRect(b.x, b.y, b.w + .5, b.h + .5); ctx.fillStyle = fs; return; }
  ctx.drawImage(k, sx, sy, Math.min(40, 270 - sx), Math.min(40, 270 - sy), b.x, b.y, Math.min(40, 270 - sx) * 10 + .5, Math.min(40, 270 - sy) * 10 + .5);
}
const FOAM = { noon: 'rgba(255,255,255,.75)', dusk: 'rgba(255,226,206,.62)', ruin: 'rgba(255,170,160,.5)', night: 'rgba(190,215,255,.5)' };
function sea(ctx, v, t, mood) {
  if (v.x > 210) return; const ss = ctx.strokeStyle, lw = ctx.lineWidth, ya = Math.floor(v.y / 12) * 12; ctx.strokeStyle = FOAM[mood];
  for (let k = 0; k < 3; k++) { const ph = (t * .16 + k / 3) % 1, off = -78 + ph * 84; ctx.globalAlpha *= 1; ctx.lineWidth = 1.5 + Math.sin(ph * Math.PI) * 4; ctx.beginPath(); for (let y = ya; y < v.y + v.h + 12; y += 12) { const x = shore(y) + off + Math.sin(y * .06 + t + k * 2) * 4; y === ya ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.lineWidth = 2.4; ctx.beginPath(); for (let i = 0; i < 9; i++) { const y = ya + hash(i, 3) * v.h, x = 20 + hash(i, 4) * 90 + Math.sin(t * .7 + i) * 8, w = 7 + 5 * Math.sin(t * 2 + i * 1.7); if (w > 4) { ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); } } ctx.stroke(); ctx.strokeStyle = ss; ctx.lineWidth = lw;
}
function flies(ctx, v, t) { // 반딧불
  const fs = ctx.fillStyle, pa = ctx.globalAlpha, q = 190; for (let i = Math.floor(v.x / q); i * q < v.x + v.w; i++) for (let j = Math.floor(v.y / q); j * q < v.y + v.h; j++) { const k = hash(i, j, 21); if (k > .6) continue; const a = Math.sin(t * 1.6 + k * 40); if (a < 0) continue; const x = (i + k) * q + Math.sin(t * .5 + k * 9) * 26, y = (j + hash(i, j, 22)) * q + Math.cos(t * .7 + k * 7) * 18; ctx.globalAlpha = pa * a * .25; ctx.fillStyle = '#d8ff9a'; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); ctx.globalAlpha = pa * a; ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); } ctx.fillStyle = fs; ctx.globalAlpha = pa;
}
