// 하늘(타이틀 배경)과 저녁 식탁.
import { c, L, setL, O, F, S, E, R, P2, poly, line, limbs, clip, dk, lt, mix, rgba, OUT, TAU, Cache, bake, put, clamp, hash, DPR } from './art_util.js';
import { drawPortrait } from './art_people.js';
import { drawIcon } from './art_fx.js';
import { drawGlow } from './art_props.js';

const big = new Cache(9e6);
const SKY = {
  noon: { band: ['#7ec4dc', '#97d2dc', '#b4dedb', '#d3e8d6', '#f0eccd'], sun: '#fff6cf', sunY: .3, sea: ['#5fb0bf', '#4a9ab2', '#3a84a4'], hill: ['#9cc49a', '#6fa57c', '#4a7f6c'], town: '#3f6a6a', cloud: '#fffaf0', lit: 0 },
  dusk: { band: ['#4b3a80', '#7a4688', '#b4557f', '#e56f66', '#ff9a5c', '#ffc777'], sun: '#fff0b4', sunY: .6, sea: ['#e88a68', '#a85a78', '#643f76'], hill: ['#a4567e', '#6f3c70', '#472a5c'], town: '#33204c', cloud: '#ffb08a', lit: 1 },
  ruin: { band: ['#2a0f2e', '#4c1438', '#7a1c40', '#ab2f42', '#d8504a', '#f58a54'], sun: '#ffd08a', sunY: .6, sea: ['#a83a48', '#6a2044', '#3a1438'], hill: ['#6a2048', '#431638', '#280e2a'], town: '#1c0a20', cloud: '#b83a4e', lit: 1 },
  night: { band: ['#141a48', '#1c2860', '#273c7c', '#36568f', '#4f7ba0', '#7ba8b0'], sun: '#fff4c8', sunY: .24, sea: ['#3f6a94', '#2c4c7c', '#1f3462'], hill: ['#2f4a7c', '#22356a', '#172450'], town: '#101a40', cloud: '#5a78b0', lit: 1 },
};
const wavy = (w, y, a, k, s, to) => { const p = new Path2D(); p.moveTo(-10, to); p.lineTo(-10, y); for (let x = -10; x <= w + 20; x += 12) p.lineTo(x, y + Math.sin(x / w * k + s) * a + Math.sin(x / w * k * 2.7 + s * 2) * a * .4); p.lineTo(w + 20, to); p.closePath(); return p; };
function skyArt(w, h, m) {
  const s = SKY[m], n = s.band.length, u = Math.min(w, h), hz = h * .66;
  F(R(0, 0, w, h), s.band[0]);
  const sx = m === 'night' ? w * .76 : w * .3, sy = h * s.sunY, sr = u * (m === 'night' ? .095 : .115);
  for (let i = 1; i < n; i++) { const y = hz * (i / n) * 1.02 - h * .02; F(wavy(w, y + 3, u * .02, 5 + i, i * 1.9, h), 'rgba(40,14,60,.14)'); F(wavy(w, y, u * .02, 5 + i, i * 1.9, h), s.band[i]); }
  if (m === 'night' || m === 'ruin') for (let i = 0; i < (m === 'night' ? 90 : 26); i++) { const r = .7 + hash(i, 3) * 1.6; F(E(hash(i, 1) * w, hash(i, 2) * hz * .72, r), 'rgba(255,248,220,' + (.4 + hash(i, 4) * .6) + ')'); }
  for (const [k, a] of [[2.6, .1], [1.95, .15], [1.45, .22]]) F(E(sx, sy, sr * k), rgba(s.sun, a));
  F(E(sx, sy, sr), s.sun); if (m === 'night') { for (const [a, b, r] of [[-.3, -.2, .2], [.3, .25, .26], [.2, -.45, .14], [-.35, .4, .13]]) F(E(sx + a * sr, sy + b * sr, r * sr), '#ecd9a4'); }
  // 바다
  F(R(0, hz, w, h - hz), s.sea[0]); F(wavy(w, hz + h * .035, 3, 9, 1, h), s.sea[1]); F(wavy(w, hz + h * .085, 4, 7, 3, h), s.sea[2]);
  for (let i = 0; i < 16; i++) { const y = hz + 4 + i * i * h * .0009 + i * 2.2, hw = sr * (1.1 - i * .045) * (.5 + hash(i, 6) * .8); F(R(sx - hw + (hash(i, 7) - .5) * sr * .6, y, hw * 2, 2 + i * .16, 2), rgba(s.sun, .62 - i * .03)); }
  // 언덕 두 겹
  F(wavy(w, hz - h * .01, h * .022, 4.4, 4.1, h * .74), s.hill[0]);
  const h2 = (x) => hz + h * .05 - Math.max(0, (x / w - .28)) * h * .16 + Math.sin(x / w * 7) * h * .008, p2 = new Path2D(); p2.moveTo(w * .1, h); for (let x = w * .1; x <= w + 10; x += 10) p2.lineTo(x, h2(x) + Math.max(0, .34 - x / w) * h * .5); p2.lineTo(w + 10, h); p2.closePath(); F(p2, s.hill[1]);
  // 마을 실루엣과 종탑
  const z = u / 420, wn = (x, y, a, b) => F(R(x, y, a, b, 1), s.lit ? '#ffd27a' : '#e6f3ec');
  for (let i = 0; i < 9; i++) { const x = w * (.36 + i * .073), y = h2(x) + 5, a = (24 + hash(i, 8) * 16) * z, b = (17 + hash(i, 9) * 12) * z; F(R(x - a / 2, y - b - 1.5, a, b + 15.5), s.town); F(poly([x - a * .66, y - b, x - a * .36, y - b - 13 * z, x + a * .36, y - b - 13 * z, x + a * .66, y - b]), s.town); for (const q of [-.24, .16]) if (hash(i, q * 100 | 0) < .8) wn(x + a * q, y - b * .72, 5 * z, 6 * z); }
  const tx = w * .69, ty = h2(tx) + 4; F(poly([tx - 17 * z, ty, tx - 12 * z, ty - 84 * z, tx + 12 * z, ty - 84 * z, tx + 17 * z, ty]), s.town); F(R(tx - 14 * z, ty - 108 * z, 4 * z, 26 * z), s.town); F(R(tx + 10 * z, ty - 108 * z, 4 * z, 26 * z), s.town); F(poly([tx - 20 * z, ty - 106 * z, tx, ty - 134 * z, tx + 20 * z, ty - 106 * z]), s.town); line(tx, ty - 134 * z, tx, ty - 144 * z, s.town, 2.4 * z);
  O(`M${tx},${ty - 105 * z} C${tx + 7 * z},${ty - 104 * z} ${tx + 6 * z},${ty - 93 * z} ${tx + 10 * z},${ty - 89 * z} L${tx - 10 * z},${ty - 89 * z} C${tx - 6 * z},${ty - 93 * z} ${tx - 7 * z},${ty - 104 * z} ${tx},${ty - 105 * z}Z`, '#ffcf5a', 0, { lw: .01 }); wn(tx - 3 * z, ty - 58 * z, 6 * z, 9 * z);
  // 앞 언덕과 식당 불빛
  const h3 = (x) => h * .86 - Math.sin(x / w * 3 + .3) * h * .045, p3 = new Path2D(); p3.moveTo(-10, h + 10); for (let x = -10; x <= w + 12; x += 10) p3.lineTo(x, h3(x)); p3.lineTo(w + 12, h + 10); p3.closePath(); F(p3, s.hill[2]);
  for (let i = 0; i < w / 7; i++) { const x = i * 7 + hash(i, 12) * 6, y = h3(x) + 3, q = (hash(i, 13) - .4) * 14; S(`M${x},${y} q${q * .3},${-7 * z - hash(i, 14) * 10} ${q},${-13 * z - hash(i, 14) * 15}`, s.hill[2], 2); }
}
function cloudArt(col) { const p = 'M-86,14 C-96,-2 -72,-14 -58,-8 C-54,-30 -20,-34 -10,-18 C2,-34 36,-30 38,-10 C54,-20 82,-8 78,8 C84,16 70,20 60,18 L-74,18 C-82,18 -86,17 -86,14Z'; F(P2(p), col); clip(p, () => { F(R(-100, 6, 200, 20), rgba(dk(col, .3), .4)); F(E(-30, -18, 22, 12), 'rgba(255,255,255,.22)'); F(E(18, -16, 20, 10), 'rgba(255,255,255,.22)'); }); }
export function drawSky(ctx, w, h, o = {}) {
  const m = SKY[o.mood] ? o.mood : 'dusk', t = o.t || 0, k = clamp(o.crack || 0), res = Math.min(2, DPR(), 2200 / Math.max(w, h)), W = Math.ceil(w), H = Math.ceil(h);
  const s = big.get('sky' + m + W + 'x' + H, () => bake({ w: W, h: H, ox: 0, oy: 0, res, lw: 2, draw: () => skyArt(W, H, m) }));
  ctx.drawImage(s.c, 0, 0, w, h);
  const u = Math.min(w, h), pa = ctx.globalAlpha, fs = ctx.fillStyle;
  if (m === 'night') { ctx.fillStyle = '#fffbe6'; for (let i = 0; i < 14; i++) { const a = Math.sin(t * 1.4 + i * 2.1); if (a > .2) { const x = hash(i, 31) * w, y = hash(i, 32) * h * .42, r = 1.4 + a * 2.4; ctx.globalAlpha = pa * a; ctx.beginPath(); ctx.moveTo(x, y - r * 2); ctx.lineTo(x + r * .4, y - r * .4); ctx.lineTo(x + r * 2, y); ctx.lineTo(x + r * .4, y + r * .4); ctx.lineTo(x, y + r * 2); ctx.lineTo(x - r * .4, y + r * .4); ctx.lineTo(x - r * 2, y); ctx.lineTo(x - r * .4, y - r * .4); ctx.fill(); } } ctx.globalAlpha = pa; }
  const cl = big.get('cloud' + m, () => bake({ w: 190, h: 60, ox: 95, oy: 36, res: 2, draw: () => cloudArt(SKY[m].cloud) }));
  for (let i = 0; i < 5; i++) { const z = u / 420 * (.6 + hash(i, 41) * .8), sp = 4 + hash(i, 42) * 7, x = ((hash(i, 43) * (w + 260) + t * sp) % (w + 260)) - 130, y = h * (.07 + i * .085); ctx.globalAlpha = pa * (.55 + hash(i, 44) * .35); put(ctx, cl, x, y, z); } ctx.globalAlpha = pa;
  if (k > .01) { // 벌어지는 정도를 12단계로 구워 둔다
    const n = Math.max(1, Math.round(k * 12)), q = n / 12, a = Math.min(w * .44, u * .62) * (.25 + q * .75), b = u * .2 * q, rw = a * 2.7, rh = b * 4.4 + 60, r = big.get('rift' + n + '/' + W + 'x' + H, () => bake({ w: rw, h: rh, ox: rw / 2, oy: rh * .56, res: Math.min(res, 1.6), lw: 3, draw: () => rift(a, b, q, 1.4) })), br = 1 + Math.sin(t * 1.3) * .022;
    put(ctx, r, w * .5, h * .2 + Math.sin(t * .9) * 2, br * (k / q * .15 + .85), 2 - br);
  }
  if (m === 'noon' || m === 'dusk') { ctx.save(); ctx.strokeStyle = m === 'noon' ? '#4a6a7a' : '#4b2a58'; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x = (w * (.2 + i * .13) + t * 9) % (w + 60) - 20, y = h * (.42 + i * .035) + Math.sin(t + i) * 5, f = 3 + Math.sin(t * 5 + i * 2) * 3; ctx.beginPath(); ctx.moveTo(x - 9, y - f); ctx.quadraticCurveTo(x - 3, y - 4, x, y); ctx.quadraticCurveTo(x + 3, y - 4, x + 9, y - f); ctx.stroke(); } ctx.restore(); }
  ctx.fillStyle = fs;
}
// 하늘의 입: 종이가 찢어진 틈
function rift(a, b, k, t) {
  {
    const N = 30, mk1 = (e, j, s) => { const p = []; for (let i = 0; i < N; i++) { const q = i / N * TAU, cx = Math.cos(q), sy = Math.sin(q), z = (hash(i, s) - .5) * j; p.push(cx * (a + e) + z, sy * (b + e * .8) * Math.pow(1 - Math.abs(cx) * .5, .6) + (hash(i, s + 1) - .5) * j * .8 + Math.sin(t * 1.3 + q * 3) * 1.6); } return poly(p); };
    F(mk1(17, 13, 3), 'rgba(40,8,50,.35)'); O(mk1(11, 11, 3), '#fff0d2', 0, { lw: 2.4 }); const inn = mk1(0, 9, 5); O(inn, '#8a1f48', 0, { lw: 2.6 });
    c.save(); c.clip(inn); F(E(0, b * .08, a * .9, b * .86), '#4c1038'); F(E(0, b * .14, a * .7, b * .64), '#24082a'); F(E(0, b * .2, a * .46, b * .42), '#0c0314');
    const n = 15; for (let i = 0; i < n; i++) { const q = (i + .5) / n * 2 - 1, X = q * a * .94, e = b * Math.pow(Math.max(0, 1 - q * q), .5) * Math.pow(1 - Math.abs(q) * .5, .6), w = a / n * .86, hh = b * (.34 + hash(i, 7) * .26) * k; for (const s of [-1, 1]) { const T = poly([X - w, s * (e + 9), X + w, s * (e + 9), X + (hash(i, 9) - .5) * w, s * (e - hh)]); F(T, s < 0 ? '#fff3dc' : '#ecd0b8'); S(T, OUT, 1.8); } }
    c.restore(); S(inn, OUT, 2.6);
    if (k > .45) { const z = (k - .45) / .55; for (const [ex, ey, r] of [[-.72, -1.05, .2], [.66, -1.12, .24], [-.98, .1, .13], [1, .16, .15], [-.3, -1.38, .12], [.24, -1.42, .1]]) { const q = r * b * z * 1.5, X = ex * a, Y = ey * b * .82; F(E(X, Y, q * 1.22), OUT); F(E(X, Y, q), '#fff8ea'); S(E(X, Y, q * .7), '#8fb4e0', q * .13); F(E(X - Math.sign(ex) * q * .2 + Math.sin(t * .8) * q * .18, Y + q * .3, q * .3), OUT); } }
  }
}

// ─────────────────────────── 식탁 ───────────────────────────
// 설계 공간: 높이 300, 너비 VW. 뒤에 다섯, 양끝에 둘씩 앉아 모두 얼굴이 보인다.
const BACK = ['garam', 'harin', 'dodam', 'seul', 'bori'], ENDS = [['maru', 0], ['manbok', 1], ['sora', 2], ['eungyeol', 3]];
const SIZE = { maru: 1.13, bori: .92, garam: 1, eungyeol: 1.02, sora: 1.02, manbok: .98 };
const MOOD = { dodam: 'smile', seul: 'smile', bori: 'laugh', maru: 'laugh', manbok: 'smile', harin: 'smile', garam: 'laugh', sora: 'laugh', eungyeol: 'smile' };
const TCOL = '#b9764a';
function chairArt(empty) {
  const w = empty ? '#8f7fa8' : '#a86c48', o = { ol: empty ? '#e6dcf4' : OUT, lw: 2.2 };
  for (const s of [-1, 1]) O(R(s * 25 - 4, -92, 8, 92, 3), w, 2.4, o);
  O('M-29,-92 C-20,-104 20,-104 29,-92 L29,-78 C18,-86 -18,-86 -29,-78Z', w, 4, o); O(R(-23, -66, 46, 9, 3), w, 2.4, o); O(R(-23, -46, 46, 9, 3), w, 2.4, o); O(R(-31, -20, 62, 13, 5), empty ? '#a896bc' : '#e8593c', 3, o);
}
function seats(VW) {
  const P = [], gap = Math.min(118, (VW - 200) / 4), mid = VW / 2; BACK.forEach((id, i) => P.push({ id, x: mid + (i - 2) * gap, y: 203, k: 1, back: true, bx: mid + (i - 2) * gap, by: 214 }));
  const e = Math.max(51, Math.min(VW * .1, mid - gap * 2 - 88)); for (const [id, i] of ENDS) { const r = i > 1, low = i % 2; P.push({ id, x: r ? VW - e + (low ? -4 : 6) : e + (low ? 4 : -6), y: low ? 292 : 226, k: low ? 1.1 : 1.03, flip: r, low, bx: r ? VW - e - (low ? 62 : 58) : e + (low ? 62 : 58), by: low ? 247 : 222 }); } return P;
}
function tableArt(VW) {
  const x0 = Math.max(40, Math.min(VW * .1, 100)) - 6, a = 26, y0 = 200, y1 = 258;
  F(E(VW / 2, 294, VW / 2 - x0 + 14, 9), 'rgba(24,8,40,.4)');
  for (const x of [x0 + 40, VW - x0 - 52]) O(R(x, 262, 14, 32, 3), dk(TCOL, .25), 3);
  O(poly([x0 + a * .4, y1 - 2, VW - x0 - a * .4, y1 - 2, VW - x0 - a * .4 - 4, y1 + 15, x0 + a * .4 + 4, y1 + 15]), dk(TCOL, .2), 0);
  const top = `M${x0 + a + 8},${y0} L${VW - x0 - a - 8},${y0} Q${VW - x0 - a + 2},${y0} ${VW - x0 - a + 6},${y0 + 8} L${VW - x0 - 1},${y1 - 7} Q${VW - x0},${y1} ${VW - x0 - 8},${y1} L${x0 + 8},${y1} Q${x0},${y1} ${x0 + 1},${y1 - 7} L${x0 + a - 6},${y0 + 8} Q${x0 + a - 2},${y0} ${x0 + a + 8},${y0}Z`;
  O(top, TCOL, 0, { in() { F(R(x0, y0, VW, 60), TCOL); for (let i = 0; i < 4; i++) { const u = i / 4; line(x0 + a * (1 - u), y0 + 15 * i, VW - x0 - a * (1 - u), y0 + 15 * i, dk(TCOL, .22), 1.6); } for (let i = 0; i < VW / 12; i++) { const X = x0 + hash(i, 51) * (VW - x0 * 2), Y = y0 + hash(i, 52) * 56; S(`M${X},${Y} q9,-2 22,0`, i % 2 ? lt(TCOL, .16) : dk(TCOL, .14), 1.5); }
    F(E(VW / 2, y0 + 20, VW * .34, 34), 'rgba(255,214,130,.3)'); F(E(VW / 2, y0 + 18, VW * .2, 24), 'rgba(255,232,170,.3)');
    const q = VW * .3; O(poly([VW / 2 - q + 6, y0 + 9, VW / 2 + q - 6, y0 + 9, VW / 2 + q + 8, y1 - 12, VW / 2 - q - 8, y1 - 12]), '#f4e3c4', 0, { lw: 1.5 }); for (const y of [y0 + 13, y1 - 17]) line(VW / 2 - q, y, VW / 2 + q, y, '#e8593c', 2.2); } });
  S(`M${x0 + a + 8},${y0 + 2.4} L${VW - x0 - a - 8},${y0 + 2.4}`, lt(TCOL, .4), 1.8);
}
function backArt(VW) {
  const g = c.createRadialGradient(0, 0, 10, 0, 0, 150); g.addColorStop(0, 'rgba(255,206,120,.62)'); g.addColorStop(.45, 'rgba(255,150,86,.32)'); g.addColorStop(1, 'rgba(255,120,80,0)'); c.save(); c.translate(VW / 2, 150); c.scale((VW + 40) / 300, 1); c.fillStyle = g; c.fillRect(-150, -150, 300, 300); c.restore();
  F(poly([VW / 2 - 26, 40, VW / 2 + 26, 40, VW / 2 + VW * .36, 208, VW / 2 - VW * .36, 208]), 'rgba(255,232,160,.13)');
}
function lampArt() { line(0, -60, 0, 8, OUT, 3.4); O(R(-6, 4, 12, 9, 3), '#5a3450', 2); O('M-34,38 C-32,14 -14,10 0,10 C14,10 32,14 34,38 C18,44 -18,44 -34,38Z', '#3f8f94', 6, { hi: '#a8e0d8' }); O(E(0, 41, 14, 9), '#fff3b8', 3, { sh: '#ffc860' }); }
const riceB = (full) => { O('M-12,-3 C-11,8 -6,10 -5,10 L5,10 C6,10 11,8 12,-3Z', '#f4f0fa', 3, { lw: 1.7 }); S('M-11,1 C-4,3 4,3 11,1', '#4a78c0', 1.7); O(E(0, -3, 12, 3.8), full ? '#fffdf6' : '#c9bcd6', 0, { lw: 1.6 }); if (full) { O('M-10,-3 C-11,-14 11,-14 10,-3 C5,0 -5,0 -10,-3Z', '#fffdf6', 2, { lw: 1.6, sh: '#e0cfd2' }); } else F(E(0, -2.4, 8, 2), '#a898bc'); };
const upBowl = () => { O('M-13,8 C-12,-5 -6,-8 -5,-8 L5,-8 C6,-8 12,-5 13,8Z', '#c4b8d8', 3, { lw: 1.7, ol: '#4a3a5e' }); O(R(-6, -11, 12, 4, 1.4), '#c4b8d8', 1, { lw: 1.6, ol: '#4a3a5e' }); S('M-12,4 C-4,6 4,6 12,4', '#8a86c0', 1.7); };
const DISH = {
  fish() { O(E(0, 3, 30, 9), '#eaf2f6', 2.4, { lw: 1.8 }); O('M-22,0 C-14,-9 8,-9 15,-1 L25,-7 L24,7 L15,2 C6,9 -14,9 -22,0Z', '#e0964a', 3, { lw: 1.8 }); F(E(-15, -1, 1.7), OUT); S('M-6,-5 l3,9 M0,-6 l3,10 M6,-5 l3,8', '#8a4a30', 1.6); },
  kimchi() { O(E(0, 3, 17, 6.6), '#fdf6e8', 2, { lw: 1.8 }); O('M-13,2 C-14,-7 -5,-6 -4,-9 C2,-12 8,-8 8,-5 C14,-4 14,2 11,4 C4,7 -8,6 -13,2Z', '#e8492e', 3, { lw: 1.7 }); S('M-7,-1 l5,-3 M2,1 l5,-3 M-3,3 l4,-1', '#ffc8a0', 1.8); },
  carrot() { O(E(0, 3, 17, 6.4), '#e6f2e4', 2, { lw: 1.8 }); for (const [x, y] of [[-7, 0], [1, -2], [8, 1], [-1, 3]]) { O(E(x, y, 4.8, 3.4), '#ff8a3c', 1, { lw: 1.5 }); F(E(x, y, 1.6, 1), '#ffc27a'); } },
  egg() { O(E(0, 3, 20, 7), '#f4eef6', 2, { lw: 1.8 }); for (let i = 0; i < 4; i++) { O(R(-15 + i * 7.6, -5 + (i % 2), 7, 8, 2.4), '#ffd35a', 1.4, { lw: 1.5 }); F(E(-11.5 + i * 7.6, -1 + (i % 2), 1.6), '#e8873a'); } },
  stew() { O(E(0, 9, 28, 7), 'rgba(60,20,50,.35)', 0, { lw: .01 }); O(R(-33, -9, 9, 8, 3), '#5a3436', 1); O(R(24, -9, 9, 8, 3), '#5a3436', 1); O('M-27,-9 C-29,8 -18,13 -13,13 L13,13 C18,13 29,8 27,-9Z', '#6f423f', 5, { lw: 2, hi: '#b87a60' }); O(E(0, -9, 27, 8), '#4a2a30', 0, { lw: 1.8 }); F(E(0, -8.4, 22.5, 5.8), '#e8502e'); for (const [x, y, k] of [[-10, -9, '#fff6e4'], [-2, -6, '#fff6e4'], [8, -9, '#8fc25a'], [2, -11, '#ffb04a'], [14, -7, '#fff6e4']]) O(E(x, y, 4, 2.4), k, 0, { lw: 1.2 }); },
};
const PLATES = [['stew', 0, 241, 1.04], ['kimchi', -.105, 217, 1], ['egg', .11, 218, 1], ['fish', .125, 240, 1.05], ['carrot', .235, 222, 1], ['d_gimbap', -.13, 238, 34], ['d_janchi', -.235, 230, 34], ['kimchi', .245, 243, .95], ['d_dosirak', -.25, 246, 25]];
export function drawTable(ctx, x, y, w, h, o = {}) {
  const t = o.t || 0, seated = o.seated || new Set(), food = clamp(o.food == null ? 1 : o.food), just = o.just || null, U = h / 300, VW = clamp(w / U, 430, 1000), k = Math.min(U, w / VW), res = Math.min(3, Math.max(1, DPR() * k)), kk = Math.round(VW) + '@' + res.toFixed(2);
  const full = [...BACK, ...ENDS.map((e) => e[0])].every((id) => id === 'dodam' || seated.has(id));
  const G = (n, W, H, ox, oy, draw) => big.get('tb' + n + kk, () => bake({ w: W, h: H, ox, oy, res, lw: 2.2, draw }));
  ctx.save(); ctx.translate(x + w / 2 - VW * k / 2, y + h - 300 * k); ctx.scale(k, k); const pa = ctx.globalAlpha;
  put(ctx, G('bk', VW + 40, 300, 20, 0, () => backArt(VW)), 0, 0);
  const P = seats(VW), has = (id) => id === 'dodam' || seated.has(id);
  const chair = (q) => { const e = !has(q.id); if (e) drawGlow(ctx, q.x, q.y - 52, 62, '#9fb0ff', .32 + .12 * Math.sin(t * 2 + q.x)); put(ctx, G(e ? 'chE' : 'ch', 74, 112, 37, 106, () => chairArt(e)), q.x, q.y + (q.low ? -8 : 2), q.low ? .84 : q.k * (e ? 1.06 : 1)); };
  const person = (q) => {
    if (!has(q.id)) return; const j = just === q.id, H = 128 * q.k * (SIZE[q.id] || 1), hop = j ? Math.abs(Math.sin(t * 7)) * 7 : Math.sin(t * 1.7 + q.x) * .8; if (j) drawGlow(ctx, q.x, q.y - 60, 104, '#ffd86a', .95);
    const m = j ? 'laugh' : full ? (q.id === 'seul' ? (Math.sin(t * .4) > 0 ? 'shy' : 'laugh') : Math.sin(t * .7 + q.x * .05) > -.2 ? 'laugh' : 'smile') : MOOD[q.id];
    ctx.save(); const top = q.y - H - 16; ctx.beginPath(); ctx.rect(q.x - H, top - 30, H * 2, H + 46); ctx.clip(); drawPortrait(ctx, q.id, m, q.x - H * .48, q.y - H - hop, H * .96, H * 1.02 + hop, { t: t + q.x, flip: !!q.flip }); ctx.restore();
    if (j) { ctx.fillStyle = '#fff0b0'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * .8, r = 50 + Math.sin(t * 5 + i) * 8, s = 2.6 + Math.sin(t * 8 + i * 2) * 1.6; ctx.beginPath(); ctx.arc(q.x + Math.cos(a) * r, q.y - 66 + Math.sin(a) * r * .9, Math.max(.5, s), 0, TAU); ctx.fill(); } }
  };
  for (const q of P) if (q.back) { chair(q); person(q); }
  for (const q of P) if (!q.back && !q.low) { chair(q); person(q); }
  put(ctx, G('tb', VW, 130, 0, 0, () => { c.translate(0, -180); tableArt(VW); }), 0, 180);
  // 음식: 하나씩 차려진다
  const N = food * PLATES.length, drop = [];
  PLATES.forEach(([n, u, py, z], i) => { const q = clamp(N - i); if (q <= 0) return; const X = VW / 2 + u * VW, dy = -(1 - q) * (1 - q) * 60; ctx.globalAlpha = pa * Math.min(1, q * 2); if (DISH[n]) put(ctx, G('d' + n, 76, 46, 38, 26, DISH[n]), X, py + dy, z); else drawIcon(ctx, n, X, py - 6 + dy, z); ctx.globalAlpha = pa; if (n === 'stew' || n === 'd_janchi') drop.push([X, py - 14, q]); });
  for (const q of P) { const h1 = has(q.id), hot = h1 && food > .15; put(ctx, h1 ? G(hot ? 'rb1' : 'rb0', 34, 34, 17, 20, () => riceB(hot)) : G('ub', 34, 30, 17, 16, upBowl), q.bx, q.by, q.low ? 1.1 : .92); if (h1 && !q.low) { ctx.strokeStyle = '#7a3a34'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(q.bx + 14, q.by - 3); ctx.lineTo(q.bx + 23, q.by + 8); ctx.moveTo(q.bx + 17, q.by - 3); ctx.lineTo(q.bx + 26, q.by + 7); ctx.stroke(); } if (hot) drop.push([q.bx, q.by - 13, .55]); }
  for (const q of P) if (q.low) { chair(q); person(q); }
  // 김
  ctx.fillStyle = '#fffaf0'; for (const [X, Y, q] of drop) for (let i = 0; i < 4; i++) { const v = (t * .34 + i / 4 + X * .013) % 1; ctx.globalAlpha = pa * q * .3 * Math.sin(v * Math.PI); ctx.beginPath(); ctx.ellipse(X + Math.sin(v * 5 + i * 2 + X) * 5, Y - v * 34 * (.5 + q * .5), (3 + v * 7) * (.5 + q * .5), (5 + v * 8) * (.5 + q * .5), 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = pa;
  // 전등
  const sw = Math.sin(t * .9) * .022; ctx.save(); ctx.translate(VW / 2, 0); ctx.rotate(sw); drawGlow(ctx, 0, 42, 92, '#ffe08a', .85); put(ctx, G('lp', 84, 122, 42, 66, lampArt), 0, 0, .92); ctx.restore();
  ctx.restore();
}
