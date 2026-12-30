// 무기 투사체, 줍는 것, 아이콘. 그림은 100x100 공간(중심 0,0, 반지름 약 42)에서 한 번만 정의한다.
import { c, L, setL, withPen, O, F, S, E, R, P2, poly, line, limbs, clip, dk, lt, mix, rgba, OUT, TAU, Cache, bake, put, clamp, RES, rng, ATLAS, stamp } from './art_util.js';
import { flameSprite } from './art_enemy.js';

const CR = '#fff1d2', ST = '#dfe8f2', STd = '#8f9dc0', WD = '#b98350', RED = '#e8513a', GD = '#ffcb45';
const star5 = (x, y, r, n = 5, k = .46, rot = 0) => { const a = []; for (let i = 0; i < n * 2; i++) { const q = rot + i / (n * 2) * TAU, z = i % 2 ? r * k : r; a.push(x + Math.sin(q) * z, y - Math.cos(q) * z); } return poly(a); };
const heart = (x, y, s) => P2(`M${x},${y + 30 * s} C${x - 46 * s},${y - 2 * s} ${x - 34 * s},${y - 34 * s} ${x - 14 * s},${y - 30 * s} C${x - 5 * s},${y - 28 * s} ${x},${y - 20 * s} ${x},${y - 16 * s} C${x},${y - 20 * s} ${x + 5 * s},${y - 28 * s} ${x + 14 * s},${y - 30 * s} C${x + 34 * s},${y - 34 * s} ${x + 46 * s},${y - 2 * s} ${x},${y + 30 * s}Z`);
const rot = (x, y, a, fn, k = 1) => { c.save(); c.translate(x, y); c.rotate(a); if (k !== 1) { c.scale(k, k); const o = setL(L / Math.sqrt(k)); fn(); setL(o); } else fn(); c.restore(); };
const steam = (x, y, h = 20) => { for (const d of [-13, 0, 13]) { const p = `M${x + d},${y} C${x + d - 7},${y - h * .35} ${x + d + 7},${y - h * .6} ${x + d},${y - h}`; S(p, OUT, 9); } for (const d of [-13, 0, 13]) S(`M${x + d},${y} C${x + d - 7},${y - h * .35} ${x + d + 7},${y - h * .6} ${x + d},${y - h}`, '#fffaf0', 4.4); };
const bowl = (y, col, band, w = 40, fill) => { // y=그릇 입구 높이
  O(`M${-w},${y} C${-w + 2},${y + 34} ${-w * .5},${y + 42} ${-w * .4},${y + 43} L${w * .4},${y + 43} C${w * .5},${y + 42} ${w - 2},${y + 34} ${w},${y}Z`, col, 8);
  if (band) clip(`M${-w},${y} C${-w + 2},${y + 34} ${-w * .5},${y + 42} ${-w * .4},${y + 43} L${w * .4},${y + 43} C${w * .5},${y + 42} ${w - 2},${y + 34} ${w},${y}Z`, () => S(`M${-w},${y + 15} C${-w * .4},${y + 21} ${w * .4},${y + 21} ${w},${y + 15}`, band, 6));
  S(`M${-w},${y} C${-w + 2},${y + 34} ${-w * .5},${y + 42} ${-w * .4},${y + 43} L${w * .4},${y + 43} C${w * .5},${y + 42} ${w - 2},${y + 34} ${w},${y}Z`);
  O(E(0, y, w, w * .27), fill || '#fffaf0', 0);
};
const riceDots = (pts) => { for (const [x, y, a] of pts) { F(E(x, y, 4.4, 2.5, a), '#fff'); S(E(x, y, 4.4, 2.5, a), '#cdb9b2', 1.3); } };
const chopstick = (len = 84, col = '#c0703c', tip = '#8a3f34') => { O(poly([-len / 2, -4.6, len / 2, -2, len / 2 + 3, 0, len / 2, 2, -len / 2, 4.6]), col, 2.4); F(poly([-len / 2 + 2, -4, -len / 2 + 18, -3.6, -len / 2 + 18, 3.6, -len / 2 + 2, 4]), RED); line(-len / 2 + 22, -3.4, -len / 2 + 22, 3.4, GD, 2.6); };
const noodles = (col = '#ffe6a6', y = 0, w = 32) => { O(`M${-w},${y} C${-w},${y - 20} ${w},${y - 20} ${w},${y} C${w * .6},${y + 9} ${-w * .6},${y + 9} ${-w},${y}Z`, col, 0); for (let i = -2; i <= 2; i++) S(`M${i * w * .34 - 6},${y + 4} C${i * w * .34 - 8},${y - 8} ${i * w * .34 + 8},${y - 13} ${i * w * .34 + 7},${y + 2}`, dk(col, .3), 2.2); };
const pep = () => { O('M-8,-20 C8,-30 24,-14 20,6 C16,28 -6,40 -34,40 C-14,32 -14,14 -16,0 C-18,-10 -16,-16 -8,-20Z', RED, 8); O('M-12,-18 C-6,-30 12,-30 16,-18 C10,-20 8,-14 2,-16 C-4,-13 -8,-20 -12,-18Z', '#6fae4a', 3); S('M4,-26 C4,-36 10,-42 18,-42', OUT, 11); S('M4,-26 C4,-36 10,-42 18,-42', '#6fae4a', 5.6); S('M-4,-8 C-6,4 -6,14 -12,24', '#ffb09a', 4); };
const potB = (soup = '#f0a050') => { O(R(-50, -8, 16, 11, 4), '#6b3f3c', 3); O(R(34, -8, 16, 11, 4), '#6b3f3c', 3); O('M-40,-14 C-44,20 -30,38 -20,38 L20,38 C30,38 44,20 40,-14Z', '#7a4a44', 10, { hi: '#b87a60' }); O(E(0, -14, 40, 12), '#5a3436', 0); F(E(0, -13, 33, 8.5), soup); };
const gong = () => { O(E(0, 0, 40), '#e8a83c', 8, { sh: '#a8603a', hi: '#fff0a0' }); S(E(0, 0, 30), '#b8703a', 3); O(E(0, 0, 13), '#ffd873', 4, { sh: '#d08a3a' }); for (let i = 0; i < 6; i++) S(`M${Math.cos(i) * 21},${Math.sin(i) * 21} A21,21 0 0 1 ${Math.cos(i + .4) * 21},${Math.sin(i + .4) * 21}`, '#fff3b8', 2.4); };
const lid = () => { O(E(0, 0, 41), '#cdd8e8', 8, { sh: '#8492b8', hi: '#ffffff' }); S(E(0, 0, 31), '#9aa8c8', 3); S('M-24,-14 C-18,-24 -8,-28 2,-28', '#fff', 5); O(E(0, 0, 11), '#4a3a50', 3, { hi: '#a08aa8' }); };
const riceball = () => { O('M0,-40 C14,-40 38,8 40,20 C42,36 30,38 0,38 C-30,38 -42,36 -40,20 C-38,8 -14,-40 0,-40Z', '#fffdf6', 9, { sh: '#d8c8d0' }); O('M-17,8 L17,8 L20,38 L-20,38Z', '#2f4a44', 5); riceDots([[-8, -16, .4], [10, -6, -.5], [-22, 14, .9], [24, 10, 1.9], [3, -28, 0]]); };
const box = (face = true) => { O(R(-42, -24, 84, 58, 11), '#e2553c', 9); O(R(-35, -30, 70, 42, 8), '#7a2f3c', 0); F(R(-31, -26, 36, 34, 4), '#fffdf6'); riceDots([[-24, -18, .3], [-12, -10, .9], [-22, -2, 0], [-6, -20, 1.2]]); F(E(-13, -9, 5), RED); O(R(9, -26, 22, 15, 3), '#ffd35a', 3, { lw: 2.6 }); O(E(15, 0, 6.5), '#8fc25a', 2, { lw: 2.6 }); O(E(27, 0, 6.5), '#ff9a5a', 2, { lw: 2.6 }); if (face) { F(E(-13, 22, 3.6, 4.6), OUT); F(E(13, 22, 3.6, 4.6), OUT); S('M-5,24 C-2,28 2,28 5,24', OUT, 3); F(E(-22, 25, 4.5, 3), '#ff9a8a'); F(E(22, 25, 4.5, 3), '#ff9a8a'); } };
const gimbapFace = (r = 40) => { O(E(0, 0, r), '#24403c', 5, { hi: '#5a8a78' }); F(E(0, 0, r * .84), '#fffdf6'); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, k = r * .69; F(E(Math.cos(a) * k, Math.sin(a) * k, r * .1, r * .06, a), i % 2 ? '#e8dcd8' : '#fff'); } const k = r * .27; O(R(-k * 1.6, -k * 1.5, k * 1.5, k * 1.5, 3), '#ffd35a', 0, { lw: 2.6 }); O(R(.1 * k, -k * 1.5, k * 1.5, k * 1.4, 3), '#ff8a4a', 0, { lw: 2.6 }); O(R(-k * 1.6, .1 * k, k * 1.4, k * 1.4, 3), '#7ab84f', 0, { lw: 2.6 }); O(R(0, .05 * k, k * 1.6, k * 1.5, 3), '#f28a94', 0, { lw: 2.6 }); };
const bellShape = (col = GD) => { limbs([[0, -40, 0, -32, 9]], '#a8603a'); O(E(0, 32, 9), '#a8603a', 3); O('M0,-34 C20,-34 26,-18 27,0 C28,14 34,20 40,28 L-40,28 C-34,20 -28,14 -27,0 C-26,-18 -20,-34 0,-34Z', col, 9, { sh: '#d0803a', hi: '#fff3b0' }); S('M-32,18 C-10,23 10,23 32,18', '#b8683a', 3.4); };
const shoe = (col = '#ff7a4a') => { O('M-40,20 C-42,0 -38,-20 -30,-22 L-8,-22 C-6,-8 6,-4 20,2 C36,6 42,14 41,26 L-40,26Z', col, 7); O(R(-42, 22, 85, 12, 5), CR, 3); S('M-4,-12 L-14,-5 M5,-4 L-4,4', '#fff', 5); };
const moonS = (r = 38) => O(`M${r * .3},${-r} C${-r * .9},${-r * .9} ${-r * 1.2},${r * .5} ${-r * .3},${r * .9} C${r * .3},${r * 1.15} ${r * .9},${r * .7} ${r},${r * .3} C${r * .1},${r * .6} ${-r * .5},${-r * .3} ${r * .3},${-r}Z`, '#ffe9a0', 7, { sh: '#e8a860', hi: '#fffbe0' });
const fistUp = (sk = '#ffd3a8') => { O('M-20,40 L-16,8 L18,8 L22,40Z', '#fff0d8', 5); O(R(-26, -30, 52, 42, 15), sk, 7); S('M-11,-28 L-11,-8 M2,-29 L2,-8 M14,-27 L14,-9', OUT, 3.4); limbs([[-20, 4, 10, 1, 13]], sk, 3.6); };
const spark = (x, y, r, col = '#fff3b0') => O(star5(x, y, r, 4, .32), col, 0, { lw: 3 });
const note = (col) => { limbs([[-10, 26, -10, -24, 7], [24, 16, 24, -34, 7]], col); O(poly([-14, -20, 28, -36, 28, -20, -14, -4]), col, 3); O(E(-19, 26, 13, 10, -.3), col, 4); O(E(15, 17, 13, 10, -.3), col, 4); };
const arrowsLoop = (col) => { for (const s of [0, Math.PI]) rot(0, 0, s, () => { S('M-30,-6 A31,31 0 0 1 22,-22', OUT, 17); S('M-30,-6 A31,31 0 0 1 22,-22', col, 9.5); O(poly([12, -38, 38, -20, 12, -4]), col, 0); }); };
const glyph = (d, col = CR, dd = 6) => O(d, col, dd);

export const ICON = {
  ladle() { rot(0, 0, .6, () => { limbs([[0, 38, 0, -8, 8]], ST); O('M-24,-22 C-24,6 24,6 24,-22Z', ST, 7, { sh: STd }); O(E(0, -22, 24, 9), '#f6a54a', 0); F(E(-6, -23, 6, 3), '#8fc25a'); F(E(8, -21, 5, 2.6), RED); }); },
  chop() { rot(-5, 0, -.95, () => chopstick(86)); rot(8, 3, -.68, () => chopstick(86)); },
  lid, chili() { rot(4, 0, 0, pep); for (const [x, y, r] of [[28, 24, 5], [34, 8, 3.6], [16, 36, 4], [36, 34, 3.4]]) O(E(x, y, r), '#ff8a4a', 0, { lw: 2.6 }); },
  pot() { potB(); O(E(-10, -15, 8, 5), '#fff', 0, { lw: 2.6 }); O(E(10, -13, 7, 4), '#8fc25a', 0, { lw: 2.6 }); steam(0, -22, 20); },
  noodle() { bowl(-2, '#f4f0fa', '#4a78c0', 40, '#ffd98a'); noodles('#ffe6a6', -2, 32); for (const x of [2, 9, 16]) S(`M${x},-8 L${x + 3},-34`, '#ffe6a6', 4.6); rot(12, -34, -.35, () => chopstick(66)); },
  rice: riceball, bell: () => bellShape(),
  d_fire() { O('M-44,8 C-40,34 24,34 28,8Z', '#4a4460', 7); O(E(-8, 8, 36, 9), '#6a6484', 0); limbs([[28, 12, 46, 4, 8]], WD); O('M-34,6 C-42,-14 -26,-20 -26,-36 C-14,-32 -12,-24 -10,-18 C-8,-30 -2,-40 8,-44 C6,-30 20,-24 22,-10 C24,0 20,6 16,8 C0,12 -22,12 -34,6Z', '#ff7a34', 6); F('M-22,5 C-26,-8 -14,-10 -12,-20 C-4,-14 0,-10 0,-18 C10,-10 12,0 6,6 C-4,9 -14,9 -22,5Z', '#ffcf45'); O(E(-20, 4, 6, 4), '#8fc25a', 0, { lw: 2.4 }); O(E(4, 5, 7, 4), '#ff9a8a', 0, { lw: 2.4 }); },
  d_bibim() { bowl(0, '#f4f0fa', '#e8513a', 41, '#c8402c'); noodles('#ff8a4a', 0, 33); O(E(-14, -9, 9, 7), '#fff', 2, { lw: 3 }); F(E(-13, -9, 4, 3.4), GD); O(R(4, -14, 20, 6, 2), '#7ab84f', 0, { lw: 2.6 }); for (let i = 0; i < 3; i++) rot(-4 + i * 14, -28, -1.75 + i * .34, () => chopstick(46)); },
  d_gong() { limbs([[-38, 40, -38, -40, 7], [38, 40, 38, -40, 7], [-46, -38, 46, -38, 9]], RED); rot(0, 4, 0, gong, .74); },
  d_yuk() { potB('#e23a24'); for (const [x, y, r] of [[-16, -15, 6], [4, -11, 5], [18, -16, 5]]) O(E(x, y, r, r * .7), '#ff9a5a', 0, { lw: 2.4 }); S('M-26,-12 L-10,-9 M6,-18 L22,-10', '#7ab84f', 4); O('M-22,-24 C-26,-34 -16,-38 -16,-46 C-6,-40 -4,-32 -8,-24Z', '#ff7a34', 3); O('M6,-24 C2,-34 12,-38 12,-46 C22,-40 24,-32 20,-24Z', '#ff7a34', 3); },
  d_gimbap() { rot(0, 0, -.45, () => { O(R(-44, -24, 74, 48, 22), '#24403c', 9, { hi: '#5a8a78' }); line(-30, -12, 8, -12, 'rgba(255,255,255,.35)', 4); rot(22, 0, 0, () => gimbapFace(26)); }); },
  d_gukbap() { bowl(-6, '#5a4a6a', '#ffcb45', 44, '#f0dcb8'); O(E(-4, -9, 22, 9), '#fffdf6', 0, { lw: 3 }); riceDots([[-14, -9, .2], [-2, -12, .8], [8, -8, 0]]); O(E(24, -5, 9, 4), '#b8705a', 0, { lw: 2.6 }); F(E(-26, -4, 5, 2.6), '#7ab84f'); F(E(10, 0, 5, 2.4), '#7ab84f'); steam(0, -20, 24); },
  d_janchi() { bowl(-2, '#f4f0fa', '#ffcb45', 41, '#ffe3a0'); noodles('#fff3cc', -2, 34); O(R(-24, -14, 15, 6, 2), GD, 0, { lw: 2.6 }); O(R(-6, -17, 15, 6, 2), '#5a8a4a', 0, { lw: 2.6 }); O(R(12, -13, 15, 6, 2), RED, 0, { lw: 2.6 }); rot(26, -30, .3, () => bellShape(), .44); rot(-18, -32, -.2, () => note('#ff9ad0'), .34); },
  d_dosirak: () => box(true),
  // 카드
  c_dmg() { rot(-4, 6, 0, () => fistUp()); spark(30, -28, 16); spark(-34, -26, 9); },
  c_haste() { for (let i = 0; i < 3; i++) limbs([[-44, -18 + i * 18, -22 - i * 4, -18 + i * 18, 6]], '#8fe0f0', 3.4); rot(10, 0, .4, () => fistUp(), .8); },
  c_area() { S(E(0, 0, 38), OUT, 13); c.setLineDash([16, 9]); S(E(0, 0, 38), '#ffb347', 6); c.setLineDash([]); for (let i = 0; i < 4; i++) rot(0, 0, i * TAU / 4 + TAU / 8, () => O(poly([0, -34, 13, -17, 5, -17, 5, -5, -5, -5, -5, -17, -13, -17]), '#ffe27a', 0, { lw: 3.6 })); },
  c_hp() { bowl(2, '#6fa8dc', '#fff', 38); O('M-32,2 C-36,-34 36,-34 32,2 C16,10 -16,10 -32,2Z', '#fffdf6', 6, { sh: '#d8c8d0' }); O(heart(2, -10, .46), RED, 3); },
  c_speed() { rot(5, 0, -.12, () => shoe('#ff7a4a')); for (let i = 0; i < 3; i++) limbs([[-46, -34 + i * 11, -26 + i * 5, -34 + i * 11, 5]], '#8fe0f0', 3); },
  c_magnet() { O('M-34,-26 L-34,2 C-34,48 34,48 34,2 L34,-26 L14,-26 L14,2 C14,20 -14,20 -14,2 L-14,-26Z', RED, 7); O(R(-35, -30, 22, 16, 2), ST, 3); O(R(13, -30, 22, 16, 2), ST, 3); rot(0, -26, 0, () => riceGrain(), .34); },
  c_regen() { bowl(4, '#ffb0a0', '#fff', 36, '#ffd9a0'); steam(0, -4, 34); O(poly([20, 18, 30, 18, 30, 8, 40, 8, 40, 18, 50, 18, 50, 28, 40, 28, 40, 38, 30, 38, 30, 28, 20, 28]), '#7fd67a', 3); },
  c_crit() { O('M-44,4 C-24,-28 24,-28 44,4 C24,30 -24,30 -44,4Z', '#fffdf6', 6); O(E(0, 2, 17), '#5aa8d8', 4); F(E(0, 2, 8), OUT); F(E(-6, -5, 4.6), '#fff'); spark(30, -26, 17, GD); },
  // 몸에 밴 것
  t_hp() { bowl(4, RED, '#ffd35a', 38); O('M-33,4 C-40,-46 40,-46 33,4 C16,12 -16,12 -33,4Z', '#fffdf6', 7, { sh: '#d8c8d0' }); riceDots([[-12, -20, .4], [8, -26, -.4], [18, -8, .8], [-20, -4, 1.4], [0, -8, 0]]); },
  t_atk() { rot(4, 4, .42, () => { O('M-17,46 L-14,8 L16,8 L19,46Z', '#ffc79a', 5); O(R(-20, 16, 40, 15, 5), RED, 4); line(-18, 23.5, 18, 23.5, '#ffe3b0', 3.4); O(R(-26, -30, 52, 42, 15), '#ffc79a', 7); S('M-11,-28 L-11,-8 M2,-29 L2,-8 M14,-27 L14,-9', OUT, 3.4); limbs([[-20, 4, 10, 1, 13]], '#ffc79a', 3.6); }); for (const a of [-1.1, -.35]) limbs([[-20 + Math.sin(a) * 16, -14 - Math.cos(a) * 14, -20 + Math.sin(a) * 28, -14 - Math.cos(a) * 26, 5]], GD, 3.4); },
  t_speed() { limbs([[-26, -6, -44, -30, 9, -40, -14], [-20, -8, -30, -38, 9, -30, -22], [-14, -10, -15, -38, 8, -19, -24]], '#fffdf6', 3.6); rot(4, 8, 0, () => shoe('#5aa8d8')); },
  t_regen() { O(heart(0, 0, 1.18), '#ff8a94', 9); rot(0, 0, -.6, () => { O(R(-34, -10, 68, 20, 9), '#f6d3a4', 4); F(R(-10, -8, 20, 16, 2), '#fff3dc'); for (const [x, y] of [[-4, -3], [4, -3], [-4, 4], [4, 4]]) F(E(x, y, 1.7), '#b98a6a'); }); },
  t_magnet() { S('M-28,0 C-26,-46 26,-46 28,0', OUT, 13); S('M-28,0 C-26,-46 26,-46 28,0', WD, 6.5); for (const [x, y] of [[-18, -6], [0, -12], [18, -6]]) rot(x, y, .3 * x / 18, () => riceGrain(), .4); O('M-42,-2 L42,-2 L32,38 L-32,38Z', '#d9a05a', 8); for (let i = 0; i < 3; i++) S(`M${-38 + i * 3},${9 + i * 10} L${38 - i * 3},${9 + i * 10}`, '#9a6238', 3); for (const x of [-20, 0, 20]) S(`M${x},0 L${x * .8},37`, '#9a6238', 3); },
  t_night() { moonS(38); rot(14, -8, 0, () => { O('M-24,0 C-12,-16 12,-16 24,0 C12,14 -12,14 -24,0Z', '#fffdf6', 3); F(E(0, 0, 8), '#4a5ab0'); F(E(0, 0, 3.6), OUT); }); spark(32, -34, 10); },
  t_start() { rot(-4, -4, -.75, () => { limbs([[0, 40, 0, -10, 7]], ST); O('M-18,-20 C-18,2 18,2 18,-20Z', ST, 6, { sh: STd }); O(E(0, -20, 18, 6.6), '#f6a54a', 0); }); rot(6, -4, -2.1, () => chopstick(84)); O(R(-20, 6, 40, 15, 6), '#4fa8a0', 4); O(poly([4, 14, 28, 34, 10, 40, 0, 20]), '#4fa8a0', 3); },
  t_crit() { rot(0, 0, .75, () => { O('M-9,-44 L9,-34 L9,10 L-9,10Z', '#eef4fa', 5, { sh: STd }); O(R(-8, 10, 16, 32, 5), '#7a4a44', 4); F(E(0, 19, 2.4), GD); F(E(0, 31, 2.4), GD); }); spark(-22, -24, 14, GD); },
  t_dash() { for (const [x, k] of [[-22, '#ffb347'], [4, '#ff7a4a']]) O(poly([x - 16, -32, x + 6, -32, x + 32, 0, x + 6, 32, x - 16, 32, x + 8, 0]), k, 5); },
  t_hand() { O('M-48,-12 L-26,-18 L-20,20 L-48,20Z', RED, 5); O('M48,-12 L26,-18 L20,20 L48,20Z', '#5aa8d8', 5); O('M-26,-14 C-12,-22 8,-18 24,-8 L26,16 C12,26 -8,22 -24,16Z', '#ffd3a8', 6); limbs([[24, -10, -4, -4, 13, 8, -16]], '#eeb088', 3.8); S('M-6,20 C-4,14 -2,12 2,10 M6,20 C8,15 10,13 13,12', OUT, 3.2); O(heart(0, -34, .4), '#ff7a8a', 2); },
  t_greed() { O('M-20,-24 C-46,0 -44,38 -26,38 L26,38 C44,38 46,0 20,-24Z', '#e8cf9a', 9); O('M-22,-24 C-28,-38 -14,-40 0,-34 C14,-40 28,-38 22,-24Z', '#e8cf9a', 4); limbs([[-20, -24, 20, -24, 5]], RED, 3); rot(-2, 10, .3, () => riceGrain(), .55); O(poly([22, -14, 31, -14, 31, -23, 40, -23, 40, -14, 49, -14, 49, -5, 40, -5, 40, 4, 31, 4, 31, -5, 22, -5]), '#7fd67a', 3); },
  t_reroll() { arrowsLoop('#8fd6c8'); O(R(-13, -13, 26, 26, 6), '#fffdf6', 4); F(E(-5, -5, 3), RED); F(E(5, 5, 3), OUT); F(E(5, -5, 3), OUT); F(E(-5, 5, 3), OUT); },
  // 장터 물건
  w_lamp() { line(0, -46, 0, -34, OUT, 5); O(E(0, 0, 32, 29), '#ff9a3c', 9, { sh: '#d84a3a', hi: '#ffe38a' }); F(E(0, 2, 15, 17), '#ffe9a0'); S('M-14,-26 C-22,-10 -22,10 -14,26 M14,-26 C22,-10 22,10 14,26', '#c2502e', 3); O(R(-15, -35, 30, 9, 3), '#5a3450', 3); O(R(-15, 26, 30, 8, 3), '#5a3450', 3); limbs([[0, 36, 0, 45, 5]], RED, 3); },
  w_boat() { limbs([[-6, 4, -6, -40, 5]], WD); O('M0,-40 C22,-32 30,-16 30,-2 L0,-2Z', '#fff0d8', 6); O('M-46,6 L46,6 C40,28 28,32 20,32 L-22,32 C-34,30 -42,20 -46,6Z', '#c8643c', 7); S('M-42,15 L42,15', '#ffd9a0', 4); S('M-46,40 C-34,32 -24,46 -10,40 C2,34 14,46 26,40 C34,36 40,40 46,40', OUT, 10); S('M-46,40 C-34,32 -24,46 -10,40 C2,34 14,46 26,40 C34,36 40,40 46,40', '#7ad0e8', 5); },
  w_cart() { O('M-30,-2 C-28,-40 28,-44 34,-2Z', '#7fae5a', 8); for (const [x, y] of [[-10, -18], [12, -20], [2, -8]]) S(star5(x, y, 8, 6, .87), '#4c7448', 3); O(R(-38, -4, 78, 14, 4), WD, 4); for (const x of [-20, 22]) { O(E(x, 22, 16), '#8a5a44', 4); F(E(x, 22, 9), '#e8cf9a'); S(`M${x - 9},22 L${x + 9},22 M${x},13 L${x},31`, '#8a5a44', 3); F(E(x, 22, 3), OUT); } limbs([[40, 2, 48, -8, 5]], WD); },
  w_potion() { O('M-9,-26 L-9,-10 C-34,2 -36,38 0,38 C36,38 34,2 9,-10 L9,-26Z', '#dff6e8', 6); clip('M-9,-26 L-9,-10 C-34,2 -36,38 0,38 C36,38 34,2 9,-10 L9,-26Z', () => { F('M-40,10 C-20,4 10,18 40,8 L40,50 L-40,50Z', '#8fd65a'); F(E(-8, 24, 5), '#d8ffa0'); F(E(9, 20, 3.4), '#d8ffa0'); }); S('M-9,-26 L-9,-10 C-34,2 -36,38 0,38 C36,38 34,2 9,-10 L9,-26Z'); O(R(-12, -40, 24, 15, 4), WD, 4); O(heart(2, 24, .32), '#fff', 0, { lw: 2.6 }); },
  w_anvil() { O('M-46,-14 L36,-18 C40,-14 44,-12 48,-10 C44,2 26,6 16,8 L18,22 L30,34 L-28,34 L-16,22 L-14,8 C-30,6 -42,-2 -46,-14Z', '#8a96b4', 8, { sh: '#4f5880', hi: '#dfe8f6' }); rot(8, -30, .5, () => { limbs([[0, 22, 0, 0, 6]], WD); O(R(-17, -13, 34, 16, 3), '#aab6cc', 4); }); spark(-26, -28, 11, GD); },
  w_letter() { rot(0, 2, -.1, () => { O(R(-40, -26, 80, 54, 5), '#fff6e2', 7, { sh: '#dcc4b8' }); S('M-38,-23 L0,8 L38,-23', OUT, 4); S('M-38,26 L-12,2 M38,26 L12,2', rgba(OUT, .5), 3); O(E(0, 8, 11), RED, 3); F(heart(0, 8, .16), '#ffd9c8'); }); },
  w_tune() { note('#ff8ac0'); spark(-32, -28, 10); },
  w_moon() { moonS(40); spark(20, -14, 13); spark(34, 6, 7); },
  // 화면
  pause() { O(R(-28, -32, 20, 64, 7), CR, 6); O(R(8, -32, 20, 64, 7), CR, 6); },
  play() { glyph('M-22,-32 C-22,-38 -16,-40 -11,-37 L31,-6 C36,-3 36,3 31,6 L-11,37 C-16,40 -22,38 -22,32Z'); },
  gear() { const p = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; for (const [d, r] of [[-.24, 30], [-.16, 42], [.16, 42], [.24, 30]]) p.push(Math.cos(a + d) * r, Math.sin(a + d) * r); } O(poly(p), CR, 7); O(E(0, 0, 13), '#6a4a70', 0); },
  back() { glyph('M-38,0 L-6,-32 L-6,-13 L34,-13 L34,13 L-6,13 L-6,32Z'); },
  lock() { S('M-17,-4 L-17,-16 C-17,-42 17,-42 17,-16 L17,-4', OUT, 17); S('M-17,-4 L-17,-16 C-17,-42 17,-42 17,-16 L17,-4', ST, 8.5); O(R(-30, -8, 60, 46, 9), GD, 8, { sh: '#d08a3a' }); F(E(0, 11, 6.5), OUT); F(R(-3, 12, 6, 15, 2), OUT); },
  heart() { O(heart(0, 2, 1.28), '#ff5d5d', 9, { hi: '#ffc0b0' }); F(E(-20, -14, 7, 5, -.6), '#ffe3da'); },
  rice() { riceball(); },
  skip() { for (const x of [-32, 0]) glyph(`M${x},-28 L${x + 30},0 L${x},28Z`); O(R(30, -28, 11, 56, 4), CR, 3); },
  auto() { arrowsLoop(CR); O('M-8,-14 L15,0 L-8,14Z', GD, 0); },
  log() { O(R(-32, -38, 64, 76, 8), CR, 7); for (let i = 0; i < 4; i++) limbs([[-19, -22 + i * 15, i === 3 ? 4 : 19, -22 + i * 15, 4]], '#b98a7a', 0); O(R(-38, -26, 12, 9, 4), GD, 0, { lw: 3 }); O(R(-38, 16, 12, 9, 4), GD, 0, { lw: 3 }); },
  sound() { glyph('M-40,-13 L-22,-13 L2,-34 L2,34 L-22,13 L-40,13Z'); for (const r of [16, 30]) { const p = `M${8 + r * .3},${-r} A${r * 1.1},${r * 1.1} 0 0 1 ${8 + r * .3},${r}`; S(p, OUT, 13); S(p, CR, 6.5); } },
  music() { note(CR); },
  vibrate() { O(R(-18, -36, 36, 72, 8), CR, 6); F(R(-11, -27, 22, 44, 3), '#6a8ab8'); F(E(0, 26, 3.6), OUT); for (const s of [-1, 1]) for (const x of [28, 40]) limbs([[s * x, -12 + (x - 28), s * x, 12 - (x - 28), 5]], CR, 3); },
  dash() { rot(6, 2, -.12, () => shoe('#5fc8b8')); for (let i = 0; i < 3; i++) limbs([[-46, -36 + i * 12, -22 + i * 4, -36 + i * 12, 5.4]], CR, 3); },
  table() { for (const x of [-30, 30]) limbs([[x, 4, x * 1.12, 38, 8]], dk(WD, .2)); O(E(0, 0, 46, 16), WD, 6); O(E(-20, -4, 11, 5), '#fffdf6', 0, { lw: 3 }); O(E(20, -4, 11, 5), '#fffdf6', 0, { lw: 3 }); O('M-13,-6 C-13,8 13,8 13,-6Z', '#7a4a44', 3); O(E(0, -7, 13, 5), '#f0803a', 0, { lw: 3 }); rot(0, -14, 0, () => steam(0, 0, 24), .8); },
  moon() { moonS(40); }, star() { O(star5(0, 3, 42, 5, .5), GD, 8, { sh: '#ef8f3a' }); },
  chair() { limbs([[-22, 4, -26, 40, 8], [22, 4, 26, 40, 8], [-20, 2, -24, -38, 8], [20, 2, 24, -38, 8]], WD); O(R(-26, -36, 52, 12, 4), WD, 4); O(R(-23, -17, 46, 9, 4), WD, 3); O('M-30,0 L30,0 L34,14 L-34,14Z', RED, 5); },
  home() { O(R(-28, -8, 56, 46, 4), CR, 7); O('M-44,-4 L0,-42 L44,-4 C36,2 32,0 28,-2 L-28,-2 C-32,0 -36,2 -44,-4Z', RED, 7); O(R(-9, 10, 18, 28, 3), WD, 3); },
  warn() { O('M-7,-37 C-4,-43 4,-43 7,-37 L42,27 C45,33 41,38 35,38 L-35,38 C-41,38 -45,33 -42,27Z', GD, 8, { sh: '#ef8f3a' }); limbs([[0, -16, 0, 10, 9]], OUT, 0); F(E(0, 25, 5.6), OUT); },
  check() { S('M-30,2 L-9,24 L32,-24', OUT, 23); S('M-30,2 L-9,24 L32,-24', '#8fe07a', 14); S('M-28,0 L-9,19 L29,-25', '#d8ffc0', 3.6); },
  question() { S('M-20,-16 C-20,-44 22,-44 22,-16 C22,2 0,0 0,16', OUT, 22); O(E(0, 35, 8), CR, 0); S('M-20,-16 C-20,-44 22,-44 22,-16 C22,2 0,0 0,16', CR, 13); },
  net() { netArt(38, 3); }, bus() { rot(0, 2, 0, () => busSide(), .62); },
};
ICON.item = ICON.star;
function riceGrain() { O('M0,-34 C24,-24 26,14 6,36 C-22,30 -28,-10 0,-34Z', '#fffdf6', 9, { sh: '#f0c890' }); S('M-10,-8 C-10,6 -6,16 -2,22', '#fff', 5); }
function netArt(r, w) {
  const col = '#ffe9b8'; S(E(0, 0, r), OUT, w * 2.4 + 2);
  const web = (st, lw) => clip(E(0, 0, r), () => { const g = r / 3.2; for (let i = -7; i <= 7; i++) { S(`M${i * g - r},${-r} Q${i * g + g * .3},0 ${i * g + r},${r}`, st, lw); S(`M${i * g + r},${-r} Q${i * g - g * .3},0 ${i * g - r},${r}`, st, lw); } });
  web(OUT, w * 1.9); web(col, w * .8); S(E(0, 0, r), col, w);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; O(E(Math.cos(a) * r, Math.sin(a) * r, w * 1.7), '#ff7a4a', 0, { lw: w * .6 }); }
}
function wheel(x, y, r) { O(E(x, y, r), '#3a3048', 3); F(E(x, y, r * .5), '#cdd8e4'); F(E(x, y, r * .2), OUT); }
export function busSide() { // 오른쪽을 본다. 폭 150
  O('M-74,-42 C-74,-52 -68,-56 -60,-56 L56,-56 C68,-56 73,-46 75,-28 L78,2 C79,12 74,16 66,16 L-66,16 C-72,16 -75,12 -75,4Z', '#f2b93c', 10, { sh: '#cc6a3c', hi: '#fff0a8' });
  F('M-75,-6 L77.4,-6 L78.4,4 L-75,4Z', '#3f7fa8'); F('M-75,-9.5 L77,-9.5 L77.2,-7 L-75,-7Z', '#fff6dc');
  O(R(-62, -47, 102, 26, 5), '#2f4668', 0); for (let i = 0; i < 4; i++) { O(R(-60 + i * 25.5, -45, 22, 22, 3), '#ffe9a8', 3, { lw: 2.6, sh: '#ffbf6a' }); }
  O('M46,-47 L58,-47 C64,-44 66,-34 67,-22 L46,-22Z', '#bfe6f4', 4); O(R(20, -44, 20, 56, 3), '#d99a34', 0, { lw: 3 }); F(R(23, -40, 14, 26, 2), '#ffe9a8'); line(30, -44, 30, 12, OUT, 2.4);
  O(E(75, -1, 4.6, 6), '#fffbe0', 0, { lw: 3 }); O(R(-78, 9, 160, 9, 4), '#5a4a6a', 3); wheel(-42, 18, 14); wheel(48, 18, 14);
}
function busFront() {
  O(R(-46, 12, 18, 16, 4), '#3a3048', 0); O(R(28, 12, 18, 16, 4), '#3a3048', 0);
  O('M-46,-70 C-46,-80 -40,-84 -30,-84 L30,-84 C40,-84 46,-80 46,-70 L50,14 C50,18 47,20 44,20 L-44,20 C-47,20 -50,18 -50,14Z', '#f2b93c', 10, { sh: '#cc6a3c', hi: '#fff0a8' });
  O(R(-28, -80, 56, 12, 4), '#2f3350', 0); for (let i = 0; i < 6; i++) F(E(-20 + i * 8, -74, 2.4), '#ffb347');
  O('M-40,-64 L40,-64 L43,-24 L-43,-24Z', '#bfe6f4', 6); line(0, -64, 0, -24, OUT, 3); S('M-34,-30 L-18,-46 M8,-30 L24,-46', '#5a4a6a', 3); F('M-34,-60 L-20,-60 L-30,-34 L-38,-34Z', 'rgba(255,255,255,.6)');
  F(R(-48, -16, 96, 10), '#3f7fa8'); O(E(-33, 2, 9), '#fffbe0', 0); O(E(33, 2, 9), '#fffbe0', 0); O(R(-17, -4, 34, 13, 3), '#fff6dc', 0, { lw: 3 }); O(R(-52, 11, 104, 9, 4), '#5a4a6a', 3);
}
// ── 아이콘 그리기 ──
const icons = new Cache(5e6);
export function drawIcon(ctx, name, x, y, s) {
  let sc = 1; try { const T = ctx.getTransform(); sc = Math.hypot(T.a, T.b) || 1; } catch (e) { /* 옛 엔진 */ }
  const px = s * sc, bk = px <= 28 ? 28 : px <= 48 ? 48 : px <= 80 ? 80 : px <= 130 ? 130 : px <= 200 ? 200 : 320;
  const q = icons.get(name + bk, () => bake({ w: 116, h: 116, ox: 58, oy: 58, res: bk / 100, lw: bk <= 28 ? 7 : bk <= 48 ? 6 : 4.8, draw: ICON[name] || (() => { O(E(0, 0, 12), '#b9a8b8', 4); }), rim: bk > 48 ? [2.4, '#fff3da'] : null }));
  const k = s / 100; ctx.drawImage(q.c, x - 58 * k, y - 58 * k, 116 * k, 116 * k);
}

// ── 투사체 ──
const sp = new Cache(8e6);
const G = (name, r, draw, o = {}) => ATLAS.get('s' + name, () => bake({ w: 124, h: 124, ox: 62, oy: 62, res: r / 42 * RES() * 1.1, lw: Math.max(4, 58 / r), draw, rim: [Math.max(2.5, 40 / r), '#fff3da'], ...o }));
function blit(ctx, s, x, y, a, k, ky = k) { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); ctx.scale(k, ky); s.sw ? stamp(ctx, s, -s.ox, -s.oy, s.w, s.h) : ctx.drawImage(s.c, -s.ox, -s.oy, s.w, s.h); ctx.restore(); }
const PUFF = (i) => G('puff' + i, 26, () => { const r = rng(i + 5); for (const [k, col] of [[1, '#c83224'], [.8, '#f05a34'], [.5, '#ff9a5a']]) for (let j = 0; j < 7; j++) { const a = j / 7 * TAU + i, d = 22 * k * (.7 + r() * .4); F(E(Math.cos(a) * d - (1 - k) * 8, Math.sin(a) * d - (1 - k) * 10, 17 * k), col); } for (let j = 0; j < 9; j++) F(E((r() - .5) * 60, (r() - .5) * 60, 2.6), '#ffd08a'); }, { rim: null });
const BOOM = () => sp.get('boom' + RES(), () => bake({ w: 124, h: 124, ox: 62, oy: 62, res: 2.2, lw: 2.4, draw() { O(star5(0, 0, 58, 12, .72), '#ff8a3c', 0, { ol: '#c23a2c' }); F(star5(0, 0, 47, 11, .7, .2), '#ffc845'); F(star5(0, 0, 32, 9, .68, .1), '#fff3b8'); for (let i = 0; i < 7; i++) rot(Math.cos(i * .9) * 44, Math.sin(i * .9) * 44, i, () => O(poly([-5, -4, 6, -2, 2, 6]), '#8a5048', 0, { lw: 1.6 })); } }));
const YUK = (f) => sp.get('yuk' + f + RES(), () => bake({ w: 124, h: 124, ox: 62, oy: 62, res: 74 / 58 * RES() * .75, lw: 1.8, draw() { const p = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = 52 + Math.sin(i * 2.4) * 4 + Math.sin(i * 1.3 + 1) * 3; p.push(Math.cos(a) * r, Math.sin(a) * r); } O(poly(p), '#d8321f', 4, { ol: '#7a1a2a', hi: '#ff9a5a', sh: '#9c1f28' }); const r = rng(9); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * 36; rot(Math.cos(a) * d, Math.sin(a) * d, r() * 6, () => (i % 3 ? limbs([[-6, 0, 6, 1, 3.4, 0, -4]], '#8fc25a', 0) : F(R(-5, -3, 10, 6, 2), '#a8543c'))); } for (let i = 0; i < 9; i++) { const a = r() * TAU, d = 10 + r() * 34, q = (f / 4 + r()) % 1, z = 2 + q * 7; if (q < .85) { F(E(Math.cos(a) * d, Math.sin(a) * d, z), '#ff7a3c'); S(E(Math.cos(a) * d, Math.sin(a) * d, z), '#ffd08a', 1.6); F(E(Math.cos(a) * d - z * .3, Math.sin(a) * d - z * .3, z * .25), '#fff'); } } } }));
const NET = () => sp.get('net' + RES(), () => bake({ w: 124, h: 124, ox: 62, oy: 62, res: 3, lw: 1.4, draw: () => netArt(55, 1.5) }));
const SPIT = () => G('spit', 9, () => { O('M-44,0 C-26,-10 -14,-32 10,-32 C46,-30 46,30 10,32 C-14,32 -26,10 -44,0Z', '#ff5a8a', 9, { ol: '#5a0f38', hi: '#ffd0e0', sh: '#b8285e' }); F(E(12, -6, 12, 11), '#ffe3ee'); }, { rim: [6, '#fff0b0'] });
function ring(ctx, x, y, r, w, col, a) { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, Math.max(.1, r), 0, TAU); ctx.stroke(); }
const eo = (k) => 1 - (1 - k) * (1 - k) * (1 - k);
const wave = (ctx, len, amp, ph, n = 8) => { ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 1; i <= n; i++) { const u = i / n; ctx.lineTo(len * u, Math.sin(u * 7 + ph) * amp * Math.sin(u * Math.PI * .9 + .2)); } };
const SH = {
  ladle(ctx, x, y, o, r, a, k) {
    const e = eo(k), a1 = a - 1.25 + 2.5 * e, a0 = a - 1.25 + 2.5 * Math.max(0, e - .72), al = k > .6 ? (1 - k) / .4 : 1;
    ctx.globalAlpha *= al;
    for (const [R1, w, col] of [[r, .34, 'rgba(255,176,72,.55)'], [r * .98, .2, 'rgba(255,240,190,.9)'], [r * .97, .07, '#ffffff']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, R1, a0, a1); ctx.arc(x - Math.cos(a) * r * w * .4, y - Math.sin(a) * r * w * .4, R1 * (1 - w), a1, a0, true); ctx.closePath(); ctx.fill(); }
    blit(ctx, G('ladleS', 30, () => { limbs([[0, 58, 0, -20, 8]], ST); O('M-22,-34 C-22,-8 22,-8 22,-34Z', ST, 7, { sh: STd }); O(E(0, -34, 22, 8), '#f6a54a', 0); }), x + Math.cos(a1) * r * .62, y + Math.sin(a1) * r * .62, a1 + Math.PI / 2, r / 118);
  },
  chop(ctx, x, y, o, r, a) { const s = G('chop1', 26, () => { chopstick(100); }); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(255,236,190,.5)'; ctx.beginPath(); ctx.moveTo(-16, -3.4); ctx.lineTo(-58, 0); ctx.lineTo(-16, 3.4); ctx.fill(); ctx.scale(.52, .62); stamp(ctx, s, -62, -62, 124, 124); ctx.restore(); },
  lid(ctx, x, y, o, r) { blit(ctx, G('lid', 18, lid), x, y, (o.t || 0) * 9, r / 40); },
  chili(ctx, x, y, o, r, a, k) { ctx.globalAlpha *= (k > .5 ? (1 - k) * 2 : 1) * .88; blit(ctx, PUFF(((x * 7 + y * 3) | 0) & 1), x, y, a + k * 1.4, r / 40 * (.5 + eo(k) * .75)); },
  pot(ctx, x, y, o) { blit(ctx, G('pot', 16, () => { potB(); }), x, y, (o.t || 0) * 11, .42); },
  potboom(ctx, x, y, o, r, a, k) { ctx.globalAlpha *= k < .45 ? 1 : (1 - k) / .55; blit(ctx, BOOM(), x, y, k * .5, r / 58 * (.35 + .7 * eo(k))); ring(ctx, x, y, r * (.4 + .65 * eo(k)), 7 * (1 - k) + 1, '#fff3c8', ctx.globalAlpha); },
  noodle(ctx, x, y, o, r, a, k) {
    const e = eo(Math.min(1, k * 1.8)), al = k > .65 ? (1 - k) / .35 : 1; ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [d, w] of [[-6, 15], [6, 15], [0, 15]]) { ctx.save(); ctx.translate(0, d); wave(ctx, r * e, 15 * (1 - k * .5), k * 9 + d * .1, 9); ctx.strokeStyle = '#7a3a38'; ctx.lineWidth = w * .72; ctx.stroke(); ctx.strokeStyle = '#ffdf96'; ctx.lineWidth = w * .42; ctx.stroke(); ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.arc(r * e, 0, 11 * (1 - k) + 2, 0, TAU); ctx.fill(); ctx.restore();
  },
  rice(ctx, x, y, o, r) { blit(ctx, G('rice', 14, riceball), x, y, (o.t || 0) * 13, r / 36); },
  bell(ctx, x, y, o, r, a, k) { const e = eo(k), p = ctx.globalAlpha; ctx.fillStyle = 'rgba(255,214,110,.16)'; ctx.globalAlpha = p * (1 - k); ctx.beginPath(); ctx.arc(x, y, r * e, 0, TAU); ctx.fill(); ring(ctx, x, y, r * e, 11 * (1 - k) + 2, '#ffc13c', p * (1 - k * .8)); ring(ctx, x, y, r * e, 4 * (1 - k) + 1, '#fffbe0', p * (1 - k * .7)); ring(ctx, x, y, r * e * .72, 5 * (1 - k) + .6, '#ffe08a', p * (1 - k) * .8); },
  d_fire(ctx, x, y, o, r, a, k) { const t = o.t || 0, f = (t * 14 + x) | 0, z = r / 15 * (k > .8 ? (1 - k) * 4 + .2 : 1); ctx.globalAlpha *= .5; ctx.fillStyle = '#ff8a3c'; ctx.beginPath(); ctx.arc(x, y, r * .8, 0, TAU); ctx.fill(); ctx.globalAlpha *= 2; const s = flameSprite(f & 3); stamp(ctx, s, x - 15 * z, y - 23 * z, 30 * z, 36 * z); },
  d_bibim(ctx, x, y, o, r, a) { const s = G('bib', 26, () => { chopstick(100, '#e0683a'); }), t = o.t || 0; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(-20, d * 12, -44, d * 5 + Math.sin(t * 30) * 5); ctx.strokeStyle = '#8a1f28'; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = '#ff8a4a'; ctx.lineWidth = 3; ctx.stroke(); } ctx.scale(.54, .7); stamp(ctx, s, -62, -62, 124, 124); ctx.restore(); },
  d_gong(ctx, x, y, o, r) { ctx.fillStyle = 'rgba(255,206,90,.25)'; ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, TAU); ctx.fill(); blit(ctx, G('gong', 24, gong), x, y, Math.sin((o.t || 0) * 20) * .3, r / 40); },
  d_yuk(ctx, x, y, o, r, a, k) { ctx.globalAlpha *= k < .08 ? k / .08 : k > .8 ? (1 - k) * 5 : 1; const g = k < .1 ? eo(k * 10) : 1; blit(ctx, YUK(((o.t || 0) * 7 | 0) & 3), x, y, 0, r / 54 * g, r / 54 * g * .82); },
  d_gimbap(ctx, x, y, o, r, a) { const roll = (o.t || 0) * 8 * (Math.cos(a) < 0 ? -1 : 1); ctx.fillStyle = 'rgba(38,16,52,.3)'; ctx.beginPath(); ctx.ellipse(x, y + r * .9, r * .95, r * .26, 0, 0, TAU); ctx.fill(); for (let i = 1; i < 3; i++) { ctx.globalAlpha *= .4; blit(ctx, G('gim', 44, () => gimbapFace(42)), x - Math.cos(a) * i * r * .4, y - Math.sin(a) * i * r * .4, roll - i * .4, r / 42); ctx.globalAlpha /= .4; } blit(ctx, G('gim', 44, () => gimbapFace(42)), x, y, roll, r / 42); },
  d_gukbap(ctx, x, y, o, r, a, k) {
    const p = ctx.globalAlpha, e = eo(k), hit = .28;
    if (k > hit) { const q = (k - hit) / (1 - hit), z = eo(q); ctx.fillStyle = 'rgba(255,226,170,.45)'; ctx.globalAlpha = p * (1 - q); ctx.beginPath(); ctx.arc(x, y, r * z, 0, TAU); ctx.fill(); ring(ctx, x, y, r * z, 16 * (1 - q) + 2, '#fff3cf', p * (1 - q * .8)); ring(ctx, x, y, r * z * .8, 7 * (1 - q) + 1, '#f0a050', p * (1 - q)); ctx.globalAlpha = p * (1 - q); ctx.fillStyle = '#ffedc4'; for (let i = 0; i < 12; i++) { const b = i / 12 * TAU + .2; ctx.beginPath(); ctx.arc(x + Math.cos(b) * r * z * .9, y + Math.sin(b) * r * z * .9 - Math.sin(q * Math.PI) * 26, 6 * (1 - q) + 1.5, 0, TAU); ctx.fill(); } }
    ctx.globalAlpha = p * (k > .75 ? (1 - k) * 4 : 1); const d = k < hit ? 1 - k / hit : 0, sq = k < hit ? 1 : 1 - Math.sin((k - hit) * 9) * .12 * (1 - k); blit(ctx, G('guk', 46, ICON.d_gukbap), x, y - 16 - d * d * 150, 0, r / 105 / sq, r / 105 * sq); ctx.globalAlpha = p;
  },
  d_janchi(ctx, x, y, o, r, a, k) { ctx.save(); ctx.globalAlpha *= 1 - k * k; ctx.translate(x, y); ctx.rotate(a); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const d of [0, 2.1]) { wave(ctx, r, 13 * (1 - k * .4), d + k * 12, 8); ctx.strokeStyle = '#8a4a3a'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#fff0b8'; ctx.lineWidth = 5; ctx.stroke(); } ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(r, 0, 13 * (1 - k) + 2, 0, TAU); ctx.fill(); ctx.restore(); },
  d_dosirak(ctx, x, y, o, r, a, k) { const t = o.t || 0, b = Math.abs(Math.sin(t * 7)); ctx.fillStyle = 'rgba(38,16,52,.32)'; ctx.beginPath(); ctx.ellipse(x, y + r * .8, r * 1.1, r * .32, 0, 0, TAU); ctx.fill(); if (k > .85) ctx.globalAlpha *= .5 + .5 * Math.sin(t * 24); blit(ctx, G('dosi', 26, () => box(true)), x, y - b * 5, Math.sin(t * 7) * .06, r / 36 * (1 + b * .03), r / 36 * (1 - b * .04) * Math.min(1, k * 30 + .2)); },
  spit(ctx, x, y, o, r, a) { blit(ctx, SPIT(), x, y, a, Math.max(6, r) / 30); },
  bus(ctx, x, y, o, r, a) {
    const t = o.t || 0, front = Math.abs(Math.sin(a)) > .75, bob = Math.sin(t * 26) * 1.2, k = r / 62; ctx.fillStyle = 'rgba(38,16,52,.34)'; ctx.beginPath(); ctx.ellipse(x, y + 26 * k, (front ? 56 : 86) * k, 13 * k, 0, 0, TAU); ctx.fill();
    if (front) { const s = sp.get('busF' + RES(), () => bake({ w: 116, h: 126, ox: 58, oy: 92, res: RES(), lw: 3, draw: busFront, rim: [2, '#fff3da'] })); put(ctx, s, x, y + bob, k); } else {
      const s = sp.get('busS' + RES(), () => bake({ w: 176, h: 106, ox: 86, oy: 66, res: RES(), lw: 3, draw: busSide, rim: [2, '#fff3da'] })), d = Math.cos(a) < 0 ? -1 : 1; ctx.save(); ctx.translate(x, y + bob); ctx.scale(k * d, k); ctx.fillStyle = 'rgba(255,240,180,.28)'; ctx.beginPath(); ctx.moveTo(78, -6); ctx.lineTo(190, -26); ctx.lineTo(190, 34); ctx.lineTo(78, 6); ctx.fill(); ctx.drawImage(s.c, -86, -66, 176, 106); ctx.fillStyle = 'rgba(255,248,220,.55)'; for (let i = 0; i < 3; i++) { const q = (t * 2.4 + i / 3) % 1; ctx.beginPath(); ctx.arc(-84 - q * 60, 12 - q * 8, 5 + q * 11, 0, TAU); ctx.globalAlpha *= 1; ctx.fill(); } ctx.restore();
    }
  },
  net(ctx, x, y, o, r, a, k) { ctx.globalAlpha *= k > .7 ? (1 - k) / .3 : 1; const e = k < .2 ? eo(k * 5) : 1, d = k < .2 ? (1 - e) * 70 : 0; blit(ctx, NET(), x, y - d, .2 + (1 - e) * 2, r / 55 * (.25 + .75 * e), r / 55 * (.25 + .75 * e) * .86); },
  shock(ctx, x, y, o, r, a, k) { const e = eo(k), p = ctx.globalAlpha; ring(ctx, x, y, r * e, 13 * (1 - k) + 2, '#7a1240', p * (1 - k)); ring(ctx, x, y, r * e, 7 * (1 - k) + 1, '#ff6a7a', p * (1 - k * .8)); ring(ctx, x, y, r * e * .97, 2.4, '#ffe3c8', p * (1 - k * .8)); },
};
const DEF = { ladle: 90, noodle: 170, bell: 110, potboom: 66, d_yuk: 74, d_gukbap: 130, d_janchi: 120, d_gimbap: 44, bus: 60, net: 200, shock: 120, chili: 26, d_fire: 30, d_gong: 24, d_dosirak: 24, spit: 9 };
export function drawShot(ctx, kind, x, y, o = {}) {
  const f = SH[kind], pa = ctx.globalAlpha, lw = ctx.lineWidth, ss = ctx.strokeStyle, fs = ctx.fillStyle;
  if (!f) { ctx.fillStyle = 'rgba(255,230,180,.7)'; ctx.beginPath(); ctx.arc(x, y, Math.min(20, o.r || 6), 0, TAU); ctx.fill(); ctx.fillStyle = fs; return; }
  f(ctx, x, y, o, o.r || DEF[kind] || 14, o.a || 0, clamp(o.life == null ? .3 : o.life));
  ctx.globalAlpha = pa; ctx.lineWidth = lw; ctx.strokeStyle = ss; ctx.fillStyle = fs;
}
// ── 줍는 것 ──
const PK = {
  rice: [7, () => riceGrain()], rice5: [11, () => { rot(-20, 6, -.35, riceGrain, .72); rot(20, 8, .4, riceGrain, .72); rot(0, -10, .05, riceGrain, .86); spark(30, -28, 12, GD); }],
  xp: [6.4, () => { O(poly([0, -40, 28, 0, 0, 40, -28, 0]), '#5fe0d0', 10, { sh: '#2a8fb0', hi: '#e0fff6' }); F(poly([-4, -24, 8, -6, -10, 2]), '#fff'); }],
  heart: [12, () => ICON.heart()], item: [14, () => { O(R(-32, -14, 64, 46, 6), '#c8643c', 8); O(R(-37, -28, 74, 18, 5), '#e8834a', 5); F(R(-7, -27, 14, 58), GD); S(R(-7, -27, 14, 58), OUT, 3); O(E(-13, -35, 12, 8, .4), GD, 3); O(E(13, -35, 12, 8, -.4), GD, 3); }],
};
export function drawPickup(ctx, kind, x, y, t = 0) {
  const p = PK[kind] || PK.item, s = G('pk' + kind, p[0], p[1], { rim: [Math.min(9, 60 / p[0]), kind === 'xp' ? '#d8fff4' : '#ffd766'], lw: Math.min(7, 50 / p[0]) }), k = p[0] / 40;
  const b = Math.sin(t * 4) * 2;
  const fs = ctx.fillStyle; ctx.fillStyle = 'rgba(38,16,52,.3)'; ctx.beginPath(); ctx.ellipse(x, y + p[0] * .9, p[0] * .8, p[0] * .3, 0, 0, TAU); ctx.fill(); ctx.fillStyle = fs;
  stamp(ctx, s, x - 62 * k, y - 62 * k - 2 - b, 124 * k, 124 * k);
}
