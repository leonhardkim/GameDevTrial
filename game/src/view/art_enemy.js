// 빈 것들. 몸 반지름 50 공간에서 그려 r에 맞춰 굽는다. 바닥은 y=+34.
import { c, L, setL, O, F, S, E, R, P2, poly, line, limbs, clip, dk, lt, mix, rgba, TAU, Cache, bake, RES, mk, pen, flood, ATLAS, stamp } from './art_util.js';

const INK = '#2a0f38', VOID = '#16061f';
// 접시 같은 눈
function plate(x, y, r, px = 0, py = 0, o = {}) {
  F(E(x, y, r + 3.2), INK); F(E(x, y, r), o.c || '#fff8ea'); S(E(x, y, r * .72), o.ring || '#8fb4e0', Math.max(1.6, r * .13));
  F(E(x + px * r * .4, y + py * r * .4, r * (o.p || .3)), INK); F(E(x + px * r * .4 - r * .1, y + py * r * .4 - r * .12, r * .09), '#fff');
  S(`M${x - r * .8},${y - r * .35} C${x - r * .6},${y - r * .8} ${x - r * .2},${y - r * .92} ${x},${y - r * .9}`, '#ffffff', r * .1);
  if (o.lid) { clip(E(x, y, r + 1), () => F(R(x - r * 2, y - r * 2, r * 4, r * (1 + o.lid)), o.lidc)); S(`M${x - r},${y - r + r * o.lid} L${x + r},${y - r + r * o.lid}`, INK, 3.4); }
}
// 텅 빈 입: 안으로 갈수록 어둡다
function maw(p, x, y, rx, ry, teeth, o = {}) {
  p = P2(p); F(p, o.lip || '#ff8f86'); S(p, INK, L * 1.3);
  c.save(); c.clip(p);
  F(E(x, y + ry * .06, rx * .93, ry * .92), '#6a1f4e'); F(E(x, y + ry * .1, rx * .74, ry * .74), '#3d1038'); F(E(x, y + ry * .14, rx * .5, ry * .5), VOID);
  if (teeth) for (let i = 0; i < teeth; i++) { const u = (i + .5) / teeth * 2 - 1, h = ry * .34 * (.7 + .5 * ((i * 7) % 3) / 2), w = rx / teeth * .92, X = x + u * rx * .92, q = Math.sqrt(Math.max(0, 1 - u * u * .9)); const top = y - ry * q * .98, bot = y + ry * q; const T1 = poly([X - w, top - 4, X + w, top - 4, X, top + h]); F(T1, '#fff3dc'); S(T1, INK, 2); if (!o.top) { const T2 = poly([X - w, bot + 4, X + w, bot + 4, X, bot - h * .8]); F(T2, '#f3dcc8'); S(T2, INK, 2); } }
  c.restore(); S(p, INK, L);
}
function body(p, col, d = 10, o = {}) { O(p, col, d, { ol: INK, sh: mix(col, '#1e0a34', .42), hi: mix(col, '#ffc9b0', .4), ...o }); }
function foot(x, y, col) { body(`M${x - 8},${y} C${x - 9},${y - 11} ${x + 8},${y - 11} ${x + 9},${y}Z`, col, 3); }
const hash = (i) => ((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1;

const K = {
  crumb: { n: 6, fps: 10, rim: '#ffc2a0', draw(a, f) {
    const hop = Math.max(0, Math.sin(a)) * 11, q = Math.sin(a) * 4, col = '#8d4a9e';
    foot(-15 + Math.cos(a) * 3, 34, dk(col, .3)); foot(16 - Math.cos(a) * 3, 34, dk(col, .3));
    c.translate(0, -hop + 4); c.scale(1 - q * .012, 1 + q * .016);
    body('M-40,2 C-44,-26 -26,-38 -12,-44 C-4,-52 -2,-62 8,-68 C10,-58 14,-50 22,-42 C38,-34 46,-18 41,4 C38,26 -36,26 -40,2Z', col, 9);
    maw('M-25,2 C-27,-14 33,-14 31,2 C29,24 -22,24 -25,2Z', 3, 4, 28, 16, 3, { top: 1 });
    plate(-12, -22, 12.5, .5, .1); plate(18, -23, 14.5, .4, .1);
  } },
  runner: { n: 6, fps: 16, rim: '#ffd08a', draw(a) {
    const col = '#c2416a', q = Math.sin(a);
    for (const [x, p] of [[-24, 0], [22, Math.PI], [-12, Math.PI], [32, 0]]) { const s = Math.sin(a + p); limbs([[x * .8, 6, x + s * 20 - 4, 32 - Math.max(0, Math.cos(a + p)) * 13, 8, x * .8 + s * 6 + 9, 20]], dk(col, .35), 4, INK); }
    c.translate(0, q * 2.4);
    body('M-74,-20 C-60,-22 -52,-30 -36,-32 C-10,-46 30,-44 50,-22 C62,-8 56,14 36,16 C10,22 -28,20 -42,4 C-52,-6 -62,-10 -74,-20Z', col, 9);
    S('M-30,-22 L-44,-15 M-14,-28 L-28,-19', lt(col, .4), 4);
    maw('M8,-2 C22,-12 48,-14 58,-6 C60,12 40,20 22,16 C12,14 8,6 8,-2Z', 34, 4, 26, 14, 4);
    plate(14, -24, 13.5, .8, .1);
    plate(37, -26, 11, .8, .1);
  } },
  lump: { n: 6, fps: 5, rim: '#ffb0b8', draw(a) {
    const col = '#6a4bb0', q = Math.sin(a);
    foot(-26, 36, dk(col, .35)); foot(26, 36, dk(col, .35));
    c.scale(1 + q * .025, 1 - q * .03);
    body(`M-54,14 C-62,-22 -42,-34 -34,-50 C-24,-70 22,-72 34,-48 C42,-34 64,-20 55,16 C50,40 -48,42 -54,14Z`, col, 13);
    for (const s of [-1, 1]) limbs([[s * 50, -8, s * (60 + q * 2), 16, 13, s * 66, 2]], dk(col, .16), 4, INK);
    maw('M-38,0 C-40,-24 40,-24 38,0 C36,32 -34,34 -38,0Z', 0, 5, 38, 24, 5);
    plate(-15, -40, 12, .2, .3, { lid: .5, lidc: mix(col, '#ffc9b0', .2) }); plate(17, -41, 13, .2, .3, { lid: .5, lidc: mix(col, '#ffc9b0', .2) });
    F(E(-30, -12, 4), lt(col, .3)); F(E(36, -22, 5), lt(col, .3)); F(E(28, -30, 2.6), lt(col, .3));
  } },
  spitter: { n: 6, fps: 7, rim: '#d8ff9a', draw(a) { // 뱉는 주전자
    const col = '#d99a3c', q = Math.sin(a), st = { sh: '#8f4a4a', hi: '#ffe6a0' };
    for (const x of [-22, 0, 22]) limbs([[x, 18, x * 1.1 + Math.sin(a + x) * 4, 33, 8]], '#5a2f4e', 4, INK);
    // 손잡이
    S('M-34,-30 C-40,-74 34,-78 32,-34', INK, 15); S('M-34,-30 C-40,-74 34,-78 32,-34', '#7a3f58', 7.5);
    // 주둥이
    body(`M26,8 C44,8 44,-14 ${54 + q * 2},-26 L${70 + q * 2},-20 C62,-4 58,22 28,24Z`, col, 6, st);
    c.save(); c.translate(63 + q * 2, -25); c.rotate(.42); F(E(0, 0, 13, 8), INK); F(E(0, 0, 10, 5.6), '#ff8f86'); F(E(0, .6, 7, 3.6), VOID); c.restore();
    F(E(70 + q * 2, -10 + q * 3, 4, 6), '#d8ff7a'); S(E(70 + q * 2, -10 + q * 3, 4, 6), INK, 2.4);
    body('M-46,0 C-46,-26 -28,-36 -4,-36 C22,-36 40,-24 40,0 C40,20 28,28 -4,28 C-34,28 -46,20 -46,0Z', col, 11, st);
    body('M-28,-32 C-26,-44 20,-44 22,-32 C8,-28 -14,-28 -28,-32Z', lt(col, .15), 3, st); body(E(-3, -44, 6, 5), '#7a3f58', 2);
    S('M-38,14 C-20,22 16,22 32,13', '#a8683a', 2.6); F(E(-32, -14, 4, 7, .5), '#fff0b8');
    maw(`M-14,8 C-12,4 16,4 18,8 C16,${16 + q} -12,${16 + q} -14,8Z`, 2, 10, 16, 6, 0);
    plate(-12, -11, 13, .7, .1); plate(17, -12, 11.5, .7, .1);
  } },
  shell: { n: 6, fps: 6, rim: '#ffe6b8', draw(a) {
    const col = '#a04a58', q = Math.sin(a), Bc = '#e9e4ee';
    for (const x of [-32, -11, 11, 32]) limbs([[x, 10, x + Math.sin(a + x) * 6, 33, 9]], dk(col, .3), 4, INK);
    body('M-50,-8 C-50,24 50,24 50,-8Z', col, 6);
    maw('M-22,2 C-20,-6 22,-6 24,2 C22,20 -20,20 -22,2Z', 1, 7, 23, 11, 4, { top: 1 });
    c.translate(0, q * 2 - 2);
    plate(-22, -7, 11, .3, .3); plate(24, -7, 11, .3, .3);
    // 엎어진 밥그릇
    body('M-58,-14 C-56,-50 -36,-66 -20,-68 L20,-68 C36,-66 56,-50 58,-14 C30,-20 -30,-20 -58,-14Z', Bc, 13, { sh: '#a79ac4', hi: '#ffffff' });
    body('M-22,-67 L-18,-78 L18,-78 L22,-67Z', Bc, 5, { sh: '#a79ac4' });
    S('M-55,-26 C-28,-33 28,-33 55,-26', '#4a78c0', 5); S('M-50,-37 C-26,-43 26,-43 50,-37', '#4a78c0', 2.2);
    S('M24,-64 L16,-50 L27,-42 L20,-32', INK, 2.8);
    F(E(-24, -52, 7, 3.4, -.5), 'rgba(255,255,255,.95)');
  } },
  wisp: { n: 6, fps: 7, rim: '#d5fbff', float: 1, draw(a) {
    const col = '#3f9fc0', q = Math.sin(a), w = Math.cos(a) * 5;
    c.translate(0, q * 4 - 6);
    body(`M-38,-4 C-40,-34 -20,-42 -8,-52 C${-2 + w},-62 ${4 + w},-70 ${2 + w},-78 C${18 + w},-68 22,-52 28,-42 C44,-26 42,-8 38,4 C36,18 ${34 - w},24 ${36 - w},36 C26,32 22,26 14,24 C10,32 ${4 + w},36 ${w},44 C-6,34 -8,28 -14,24 C-22,26 ${-28 - w},34 ${-36 - w},34 C-32,22 -37,12 -38,-4Z`, col, 10, { sh: '#22588e', hi: '#b8f6f6' });
    F(E(0, -10, 24, 22), 'rgba(220,255,250,.28)');
    maw('M-13,2 C-13,-8 15,-8 15,2 C15,20 -13,20 -13,2Z', 1, 5, 14, 13, 0, { lip: '#8ff0e8' });
    plate(-15, -20, 11.5, .3, .1, { ring: '#5fc0d8' }); plate(16, -21, 13, .3, .1, { ring: '#5fc0d8' });
  } },
  moth: { n: 6, fps: 18, rim: '#e8d8ff', float: 1, draw(a) {
    const q = Math.sin(a), col = '#7a5fc8', W = .8 + q * .22;
    for (const s of [-1, 1]) { c.save(); c.translate(s * 6, -14); c.scale(s * W, 1); c.rotate(-.1 + q * .12);
      body('M0,8 C16,14 44,20 54,40 C40,52 14,42 2,22Z', dk(col, .2), 7);
      body('M0,-4 C10,-40 46,-56 76,-46 C80,-18 58,10 30,16 C14,18 4,10 0,-4Z', col, 9);
      F(E(46, -20, 17), INK); F(E(46, -20, 14.5), '#fff3c8'); S(E(46, -20, 10), '#ff9a6a', 2.6); F(E(47, -19, 5), INK); c.restore(); }
    body('M-13,-24 C-14,-44 14,-44 13,-24 C18,0 10,26 0,32 C-10,26 -18,0 -13,-24Z', '#d9c6ee', 6);
    S('M-11,6 L11,6 M-9,15 L9,15', dk('#d9c6ee', .4), 3);
    S('M-6,-38 C-10,-54 -18,-60 -28,-60 M6,-38 C10,-54 18,-60 28,-60', INK, 6); S('M-6,-38 C-10,-54 -18,-60 -28,-60 M6,-38 C10,-54 18,-60 28,-60', '#ffe3a0', 2.6);
    maw('M-9,-10 C-9,-18 9,-18 9,-10 C9,2 -9,2 -9,-10Z', 0, -8, 9, 8, 0); F(E(-6, -26, 4.6), INK); F(E(6, -26, 4.6), INK); F(E(-7, -27, 1.6), '#fff'); F(E(5, -27, 1.6), '#fff');
  } },
  golem: { n: 6, fps: 5, rim: '#bff5e8', draw(a) {
    const q = Math.sin(a), col = '#6f86a6', m = '#58b08a';
    body(poly([-34, 34, -36, 10, -10, 8, -8, 34]), dk(col, .25), 6); body(poly([34, 34, 36, 10, 10, 8, 8, 34]), dk(col, .25), 6);
    c.translate(0, q * 2);
    for (const s of [-1, 1]) body(poly([s * 40, -26, s * 64, -20, s * (72 + q * 2), 12, s * 60, 28, s * 44, 22, s * 40, 0]), dk(col, .1), 8);
    body(poly([-46, 14, -54, -24, -30, -50, 28, -52, 54, -26, 48, 16, 20, 24, -22, 24]), col, 13);
    body(poly([-26, -46, -20, -72, 8, -78, 30, -66, 28, -46, 4, -42]), lt(col, .1), 8);
    F('M-24,-50 C-26,-74 0,-84 14,-79 C28,-76 32,-62 28,-58 C18,-66 10,-60 4,-66 C-4,-60 -14,-62 -24,-50Z', m); S('M-24,-52 C-26,-74 0,-84 14,-79 C28,-76 32,-62 28,-58 C18,-66 10,-60 4,-66 C-4,-60 -14,-62 -24,-52Z', INK, 3.4);
    F('M-53,-24 L-30,-50 L-14,-51 C-22,-40 -34,-40 -36,-28 C-42,-22 -48,-26 -53,-24Z', m);
    maw(poly([-30, -14, -14, -24, 4, -18, 20, -25, 34, -12, 28, 10, 8, 16, -20, 12]), 2, -4, 33, 20, 4);
    S('M44,-30 L34,-24 L40,-16 M-44,2 L-38,8 L-40,16', INK, 3);
    plate(-8, -58, 10, .3, .2, { ring: '#5fc0a8' }); plate(15, -59, 11, .3, .2, { ring: '#5fc0a8' });
  } },
  gnaw: { n: 6, fps: 11, rim: '#ffa07a', draw(a) {
    const q = Math.sin(a), col = '#7c2a4e', op = 6 + (q + 1) * 7;
    for (const [x, p] of [[-34, 0], [-14, Math.PI], [14, 0], [34, Math.PI]]) limbs([[x, 10, x + Math.sin(a + p) * 12, 34 - Math.max(0, Math.cos(a + p)) * 9, 11, x + 7, 22]], dk(col, .35), 4, INK);
    // 아래턱
    body(`M-36,-2 C-20,${18 + op} 30,${22 + op} 66,${2 + op} L62,${-14 + op} L-20,-10Z`, dk(col, .12), 7);
    F(`M-20,-20 L62,-26 L64,${-6 + op} C30,${12 + op} -10,${8 + op} -24,-4Z`, VOID);
    for (let i = 0; i < 6; i++) { const x = -6 + i * 12.5, y = -4 + op - Math.abs(i - 3) * 1.4 + 6; const t = poly([x - 6, y + 4, x + 6, y + 4, x + 1, y - 15]); F(t, '#f6e4cc'); S(t, INK, 2.4); }
    // 위 머리
    body('M-62,-8 C-66,-40 -44,-64 -10,-66 C28,-70 66,-52 72,-26 C70,-18 62,-16 54,-18 L-18,-12 C-30,10 -58,12 -62,-8Z', col, 13);
    for (let i = 0; i < 7; i++) { const x = -10 + i * 12, y = -17 - i * .8; const t = poly([x - 6, y - 3, x + 6, y - 3, x + 1, y + 17]); F(t, '#fff3dc'); S(t, INK, 2.4); }
    for (let i = 0; i < 5; i++) { const x = -52 + i * 15, y = -40 - Math.sin(i / 4 * 3) * 23; const t = poly([x - 8, y + 9, x + 8, y + 5, x - 8, y - 16]); body(t, '#ff8a5a', 3); }
    plate(8, -44, 14, .8, .3, { p: .24 }); plate(38, -44, 11.5, .8, .3, { p: .24 });
    S('M-8,-62 L22,-54 M30,-56 L52,-58', INK, 6);
    // 물고 있는 의자 다리
    c.save(); c.translate(52, -2 + op * .4); c.rotate(.5); body(R(-7, -10, 14, 48, 3), '#d9a05a', 4); body(R(-22, 26, 34, 9, 3), '#d9a05a', 3); c.restore();
  } },
  earless: { n: 6, fps: 5, rim: '#ffd0f0', big: 1, draw(a) {
    const q = Math.sin(a), col = '#5b3a86', sk = '#cdb2dc';
    // 긴 옷자락
    body(`M-20,-20 C-34,0 ${-46 - q * 3},24 ${-50 - q * 3},38 C-36,32 -30,42 -18,36 C-8,42 6,34 16,40 C26,34 36,42 ${50 + q * 3},36 C${44 + q * 3},18 30,-2 20,-20Z`, col, 9);
    for (const x of [-22, 2, 24]) S(`M${x * .5},-8 C${x * .8},8 ${x},20 ${x * 1.2},32`, dk(col, .4), 2.4);
    body('M-22,-14 C-24,-30 24,-30 22,-14 L26,2 L-26,2Z', lt(col, .08), 5);
    // 머리: 귀가 없다. 꿰맨 자국
    c.translate(0, q * 1.6); c.rotate(q * .05);
    body('M-28,-52 C-32,-88 32,-88 28,-52 C28,-34 16,-20 0,-19 C-16,-20 -28,-34 -28,-52Z', sk, 9);
    for (const s of [-1, 1]) { S(`M${s * 27},-62 L${s * 25},-42`, INK, 2.6); for (let i = 0; i < 4; i++) line(s * 30, -60 + i * 5.4, s * 21, -59 + i * 5.4, INK, 2); }
    F('M-29,-60 C-30,-90 30,-90 29,-60 C18,-76 -18,-76 -29,-60Z', '#33204e'); S('M-29,-60 C-30,-90 30,-90 29,-60 C18,-76 -18,-76 -29,-60Z', INK, 3);
    body('M-5,-80 C-12,-98 12,-98 5,-80Z', '#33204e', 3);
    maw(`M-10,-34 C-10,${-43 - q} 10,${-43 - q} 10,-34 C10,${-21 + q} -10,${-21 + q} -10,-34Z`, 0, -33, 10, 10, 0);
    plate(-12, -53, 8.6, 0, .2); plate(12, -53, 8.6, 0, .2);
    // 귀가 있던 자리에 갖다 댄 긴 손
    for (const s of [-1, 1]) { limbs([[s * 22, -12, s * 37, -46, 7, s * 58, -20]], col, 3.4, INK); limbs([[s * 37, -46, s * 34, -62, 3.6], [s * 38, -46, s * 40, -64, 3.6], [s * 39, -45, s * 46, -61, 3.6], [s * 38, -44, s * 49, -53, 3.4]], sk, 2.6, INK); F(E(s * 38, -46, 5), sk); }
  } },
  boss_moon: { n: 6, fps: 4, rim: '#fff3b8', big: 1, float: 1, draw(a) {
    const q = Math.sin(a), col = '#ecd58a';
    c.translate(0, -12 + q * 2.4);
    // 달을 갉아 먹고 달이 되어 버린 것
    for (let i = 0; i < 5; i++) { const u = -30 + i * 15; limbs([[u, 34, u + Math.sin(a + i) * 7, 60 - Math.abs(i - 2) * 5, 8 - Math.abs(i - 2), u - Math.sin(a + i) * 8, 48]], '#4a4a92', 3, INK); }
    body('M-10,-56 C-46,-54 -62,-20 -54,8 C-46,40 -10,52 18,44 C42,38 58,16 56,-10 C46,-4 38,-8 36,-16 C28,-14 24,-22 28,-29 C20,-32 20,-42 26,-48 C16,-54 4,-57 -10,-56Z', col, 13, { sh: '#b08aa8', hi: '#fffbe0' });
    for (const [x, y, r] of [[-38, -14, 7], [-32, 22, 5], [22, 32, 6], [-14, -44, 4.6], [40, 12, 4.4]]) { F(E(x, y, r), '#c9a878'); S(`M${x - r},${y} A${r},${r} 0 0 1 ${x + r * .6},${y - r * .8}`, '#8f6a80', 2); }
    S('M-20,-54 L-14,-40 L-24,-32 L-17,-22 M44,20 L34,16 L30,24', INK, 2.8);
    maw(`M-36,6 C-22,${-2 - q} 22,${-6 - q} 38,2 C34,${30 + q * 2} -26,${38 + q * 2} -36,6Z`, 1, 13, 37, 19, 7);
    plate(-15, -19, 12.5, .5, .3, { ring: '#c8a040', p: .24 }); plate(13, -20, 11, .5, .3, { ring: '#c8a040', p: .24 });
    S('M-28,-36 L-8,-31 M6,-32 L22,-37', INK, 5);
    c.save(); c.globalAlpha = .9; for (const [x, y, z, v] of [[50, -40, 1.25, .3], [64, -24, .8, 1.9], [40, -56, .62, 4]]) { c.save(); c.translate(x + Math.cos(a + v) * 1.6, y + Math.sin(a + v) * 2.6); c.rotate(v + q * .1); c.scale(z, z); body(poly([-8, -4, 0, -9, 9, -2, 5, 8, -5, 6]), '#fff0b8', 3, { lw: 2.4 }); c.restore(); } c.restore();
  } },
  maw: { n: 4, fps: 4, rim: '#ff9a6a', big: 1, res: .62, draw(a, f, hp) {
    const q = Math.sin(a), N = 26, col = '#7d2348';
    // 찢어진 하늘 가장자리
    const ring = (r, j, sd) => { const p = []; for (let i = 0; i < N; i++) { const u = i / N * TAU, k = r * (i % 2 ? 1.02 : .9) + (hash(i + sd) - .5) * j * 1.7 + Math.sin(u * 3 + a) * 1.4; p.push(Math.cos(u) * k, Math.sin(u) * k * .94 - 6); } return poly(p); };
    body(ring(60, 9, 1), '#ff8a5a', 5, { hi: '#ffd59a', sh: '#d84a5a' });
    body(ring(53, 7, 7), col, 8, { sh: '#4a1240' });
    F(E(0, -6, 41, 38.5), INK); F(E(0, -5, 38.5, 36), '#c23a5a'); F(E(0, -3, 34 + q * .5, 31), '#7a1c48'); F(E(1, -1, 27 - q * .6, 24), '#430f38'); F(E(1, 1, 18, 15.5 + q * .6), VOID);
    // 목구멍 속의 등불 하나: 먹힌 저녁
    F(E(1, 2, 3.4), '#ffcf6a'); F(E(1, 2, 1.6), '#fff6d0');
    // 혀
    const tg = `M-13,30 C-15,14 -9,${7 + q} ${-1 + q * 2},${8 + q} C9,${7 + q} 15,14 14,30Z`; body(tg, '#ff7a86', 3); S(`M0,${12 + q} L1,27`, '#b83a5a', 1.8);
    for (let i = 0; i < 18; i++) { const u = (i + .5) / 18 * TAU, r0 = 40.5, h = 9 + hash(i + 3) * 7 + (i % 3 === 0 ? 3 : 0) + q, du = .125; const t = poly([Math.cos(u - du) * r0, Math.sin(u - du) * r0 * .94 - 6, Math.cos(u + du) * r0, Math.sin(u + du) * r0 * .94 - 6, Math.cos(u) * (r0 - h), Math.sin(u) * (r0 - h) * .94 - 6]); F(t, i % 5 === 2 ? '#e8c9a8' : '#fff3dc'); S(t, INK, 1.5); }
    // 가장자리 눈접시
    const es = [[-.62, 7.6], [-1.12, 5.4], [-2.5, 7.8], [-2.02, 5.2], [.32, 5], [2.86, 5.2], [.98, 6], [2.2, 5]];
    es.forEach(([u, r], i) => plate(Math.cos(u) * 48.5, Math.sin(u) * 46 - 6, r, -Math.cos(u) * .9, -Math.sin(u) * .9 + .3, { p: .26, lid: hp < 2 && i % 2 ? .6 : 0, lidc: col }));
    // 먹다 만 의자
    c.save(); c.translate(-23, 19); c.rotate(-.5 + q * .05); setL(1); c.scale(1.25, 1.25); body(R(-6, -13, 3, 24, 1), '#d9a05a', 1); body(R(-5, -2, 13, 3.4, 1), '#d9a05a', 1); body(R(5, 0, 3, 11, 1), '#d9a05a', 1); body(R(-6, -13, 3, 13, 1), '#d9a05a', 1); setL(2); c.restore();
    if (hp < 3) S('M-52,-30 L-42,-24 L-46,-14 L-34,-12 M50,10 L40,14 L44,22 L34,26', '#fff0b0', 2);
    if (hp < 2) S('M-10,-62 L-6,-50 L-14,-44 L-7,-36 M22,44 L18,34 L26,30 M-48,18 L-38,16 L-36,24', '#fff0b0', 2.4);
  } },
  rubble: { n: 1, fps: 1, rim: '#ffd9a0', draw() {
    const w = '#b98350'; for (const [x, y, r, l] of [[-10, 18, .2, 96], [12, 6, -.35, 92], [0, -6, .5, 84], [-8, -20, -.15, 80], [8, -34, .28, 62]]) { c.save(); c.translate(x, y); c.rotate(r); body(R(-l / 2, -8, l, 16, 3), w, 5, { sh: dk(w, .35) }); line(-l / 2 + 8, -1, l / 2 - 14, -2, dk(w, .35), 2); F(E(l / 2 - 5, 0, 3.6, 6), lt(w, .4)); c.restore(); }
    body(poly([-52, 34, -44, 14, -26, 20, -22, 36]), '#9a8a9a', 5); body(poly([26, 36, 30, 16, 48, 18, 54, 36]), '#9a8a9a', 5);
  } },
};
const cache = new Cache(7e6), flat = new Cache(3e6); // 큰 놈만. 작은 적은 ATLAS에 모은다
const BX = { w: 190, h: 170, ox: 95, oy: 102 };
const REF = { crumb: 14, runner: 13, lump: 26, spitter: 18, shell: 23, wisp: 14, moth: 15, golem: 30, gnaw: 38, earless: 54, boss_moon: 60, maw: 150, rubble: 46 };
const boxOf = (kind) => (kind === 'maw' ? { w: 146, h: 140, ox: 73, oy: 74 } : BX);
function spr(kind, f, dir, hp) {
  return (K[kind].big ? cache : ATLAS).get('e' + kind + f + (dir < 0 ? 'L' : 'R') + (kind === 'maw' ? hp : ''), () => {
    const k = K[kind], R0 = REF[kind], res = R0 / 50 * Math.min(2.3, RES()) * (k.res || (R0 < 20 ? 1.15 : 1));
    return bake({ ...boxOf(kind), res, lw: kind === 'maw' ? 2 : 4.2, draw: () => { if (dir < 0) c.scale(-1, 1); k.draw(f / k.n * TAU, f, hp); }, rim: [kind === 'maw' ? 1.2 : R0 < 20 ? 4.4 : R0 < 40 ? 3.2 : 1.8, k.rim], shadow: k.float ? [0, 38, 26, 7, .28] : kind === 'maw' ? null : [0, 34, 48, 11, .36] });
  });
}
// 한 가지 색 판(번쩍임, 느려짐): 절반 해상도면 충분하다
function sil(kind, f, dir, hp, col) {
  return (K[kind].big ? flat : ATLAS).get('f' + kind + f + (dir < 0 ? 'L' : 'R') + col, () => {
    const s = spr(kind, f, dir, hp), sw = s.sw || s.c.width, sh = s.sh || s.c.height, n = mk(sw * .6, sh * .6), g = pen(n);
    g.drawImage(s.c, s.sx || 0, s.sy || 0, sw, sh, 0, 0, n.width, n.height);
    flood(n, col, 'source-in');
    return { c: n, w: s.w, h: s.h, ox: s.ox, oy: s.oy };
  });
}
export function flameSprite(f) {
  return ATLAS.get('flame' + f, () => bake({ w: 30, h: 36, ox: 15, oy: 32, lw: 1.6, draw() {
    const w = Math.sin(f / 4 * TAU) * 3, v = Math.cos(f / 4 * TAU) * 2;
    O(`M-10,-6 C-12,-15 -5,-17 ${-4 + w},-27 C2,-22 4,-19 5,-15 C7,-17 ${7 + v},-20 ${8 + v},-21 C12,-13 12,-4 7,0 C2,3 -7,3 -10,-6Z`, '#ff6a34', 0, { ol: '#a82a2a', lw: 1.6 }); F(`M-5,-4 C-6,-10 -1,-11 ${w * .5},-18 C4,-13 7,-7 4,-1 C1,1 -4,1 -5,-4Z`, '#ffb03a'); F(E(0, -3, 2.6, 3.6), '#fff0a8');
  } }));
}
export function drawEnemy(ctx, kind, x, y, r, o = {}) {
  if (kind === 'mothking') kind = 'moth'; else if (kind === 'golemking') kind = 'golem';
  const k = K[kind];
  if (!k) { const fs = ctx.fillStyle; ctx.fillStyle = 'rgba(120,80,140,.7)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = fs; return; }
  const t = o.t || 0, sd = o.seed || 0, dir = o.dir < 0 ? -1 : 1, f = Math.floor(t * k.fps * (o.slow ? .5 : 1) + sd * 60) % k.n, F0 = f < 0 ? 0 : f;
  const hp = kind === 'maw' ? (o.hp == null || o.hp > .66 ? 3 : o.hp > .33 ? 2 : 1) : 0;
  const b = boxOf(kind), s = spr(kind, F0, dir, hp), q = r / 50 * (kind === 'maw' ? 1 : 1 + (sd - .5) * .1);
  const X = x - b.ox * q, Y = y - b.oy * q, W = b.w * q, H = b.h * q;
  const dr = k.big ? (q2) => ctx.drawImage(q2.c, X, Y, W, H) : (q2) => stamp(ctx, q2, X, Y, W, H);
  dr(s);
  if (o.slow || o.hit > 0) {
    const pa = ctx.globalAlpha;
    if (o.slow) { ctx.globalAlpha = pa * .42; dr(sil(kind, F0, dir, hp, '#7fd8ff')); }
    if (o.hit > 0) { ctx.globalAlpha = pa * Math.min(1, o.hit) * .92; dr(sil(kind, F0, dir, hp, '#fffaf0')); }
    ctx.globalAlpha = pa;
  }
  if (o.burn) { const fs = flameSprite(((t * 12 + sd * 9) | 0) & 3), z = Math.min(2.4, .5 + r / 34); stamp(ctx, fs, x - 15 * z + r * .2, y - 32 * z - r * .1, 30 * z, 36 * z); }
}
export const ENEMY_KINDS = Object.keys(K);
/** 미리 굽기 일감: 적 종류들의 모든 프레임 */
export function* warmEnemies(kinds) { for (const k0 of kinds) { const k = k0 === 'mothking' ? 'moth' : k0 === 'golemking' ? 'golem' : k0; if (!K[k]) continue; for (let f = 0; f < K[k].n; f++) for (const d of [1, -1]) { spr(k, f, d, k === 'maw' ? 3 : 0); yield; sil(k, f, d, k === 'maw' ? 3 : 0, '#fffaf0'); yield; } } }
