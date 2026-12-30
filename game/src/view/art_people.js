// 사람: 전신(구운 프레임)과 초상.
import { c, L, setL, withPen, O, F, S, E, R, P2, poly, line, limbs, clip, dk, lt, mix, rgba, OUT, TAU, Cache, bake, put, clamp, RES } from './art_util.js';
import { head, backHair, MOODS } from './art_heads.js';

const face = (o) => ({ shape: 'round', skin: '#ffd9b8', iris: '#8a4a34', brow: '#4a2a34', ...o });
// 수염
const beardOld = (m) => {
  const w = '#f3ece4';
  const d = m === 'laugh' || m === 'cry' || m === 'shock' ? 8 : 0;
  O(`M-36,34 C-40,${54 + d} -20,${74 + d} 0,${76 + d} C20,${74 + d} 40,${54 + d} 36,34 C30,${44 + d} 18,${50 + d} 0,${50 + d} C-18,${50 + d} -30,${44 + d} -36,34Z`, w, 6, { sh: '#c9b9c4' });
  O('M0,23 C-10,20 -28,24 -34,37 C-24,35 -10,36 0,31 C10,36 24,35 34,37 C28,24 10,20 0,23Z', w, 4, { sh: '#cfbfca' });
};
const beardSmith = (m) => {
  const w = '#5b3440', d = m === 'laugh' || m === 'cry' || m === 'shock' ? 8 : 0;
  O(`M-50,8 C-58,50 -34,${88 + d} 0,${96 + d} C34,${88 + d} 58,50 50,8 C46,24 34,30 26,28 C24,${50 + d} -24,${50 + d} -26,28 C-34,30 -46,24 -50,8Z`, w, 8);
  O('M0,21 C-8,19 -24,20 -30,31 C-20,31 -8,32 0,27 C8,32 20,31 30,31 C24,20 8,19 0,21Z', w, 3);
  S(`M-14,${60 + d} C-14,70 -8,80 -4,86 M14,${60 + d} C14,70 10,78 6,84`, dk(w, .4), 2.4);
};

export const PEOPLE = {
  dodam: { key: 'dodam', hair: { hair: '#8a4a34' }, face: face({ iris: '#b8622e', brow: '#5e2f2a', shape: 'round', freckle: false }), top: '#fff0d8', sleeve: '#fff0d8', night: false,
    b: { s: 1, sw: 7.6, tw: 8, th: 14, leg: 8.5, pants: '#5a5a7c', shoe: '#8a4a3a' } },
  seul: { key: 'seul', hair: { hair: '#2f4a5e' }, face: face({ iris: '#2f8f8a', brow: '#24384a', skin: '#fbcfa6', gap: false }), top: '#fff', sleeve: '#f6f1e4', night: false,
    b: { s: 1.06, sw: 7.4, tw: 7.4, th: 14, leg: 10.5, pants: '#4a78b0', shoe: '#7a4a3a' } },
  n_seul: { key: 'n_seul', hair: { hair: '#c7cdf0' }, face: face({ iris: '#6a8fe0', brow: '#7f86b8', skin: '#fbd9c4', eop: .86, lash: true }), top: '#5b62a8', sleeve: '#6d76be', night: true,
    b: { s: 1.08, sw: 7.2, tw: 10.5, th: 15, leg: 9, pants: '#4a5090', shoe: '#e8d9a0', robe: '#5b62a8' } },
  bori: { key: 'bori', hair: { hair: '#c2603a', leaf: true, tie: '#ffd23f' }, face: face({ shape: 'child', iris: '#4f8f3a', brow: '#8a3f2a', skin: '#ffdcb8', freckle: true, gap: true, ey: 3, my: 30, erx: 12, ery: 14.5, ex: 22, bl: 9 }), top: '#5fae5a', sleeve: '#5fae5a', night: false,
    b: { s: .74, sw: 7.2, tw: 8.6, th: 11.5, leg: 7, pants: '#c98a4a', shoe: '#ffc93c', hs: 1.16 } },
  n_bori: { key: 'n_bori', hair: { hair: '#a8583e', hood: '#3f4a92' }, face: face({ shape: 'child', iris: '#e8963a', brow: '#6e3830', skin: '#ffdcc0', ey: 3, my: 30, erx: 12, ery: 14, ex: 21, eop: .8, bl: 9, freckle: true }), top: '#3f4a92', sleeve: '#4d59a8', night: true,
    b: { s: .76, sw: 7, tw: 10, th: 12, leg: 6.5, pants: '#333a70', shoe: '#8a5a44', hs: 1.16, robe: '#3f4a92' } },
  manbok: { key: 'manbok', hair: { hair: '#eee4dc', hat: '#7f8a5a' }, earX: 46, face: face({ shape: 'old', iris: '#5a4a3a', brow: '#efe6de', skin: '#dd9d76', nose: 'big', bushy: true, bw: 7, wrinkle: true, squint: true, beard: beardOld, my: 41, erx: 9.5, ery: 10.5 }), top: '#e9e2cf', sleeve: '#e9e2cf', night: false,
    b: { s: .94, sw: 7.4, tw: 8.4, th: 12, leg: 7, pants: '#5a5468', shoe: '#3f4a5a', bent: true } },
  n_manbok: { key: 'n_manbok', hair: { hair: '#2e2440' }, face: face({ shape: 'square', iris: '#4a6a8a', brow: '#2a2038', skin: '#d8966e', nose: 'big', bushy: true, bw: 6.5, erx: 10.5, ery: 11.5, my: 34 }), top: '#2f7f96', sleeve: '#d8966e', night: true,
    b: { s: 1.12, sw: 8.4, tw: 7.4, th: 15, leg: 11, pants: '#e6dfd0', shoe: '#a07a54', bare: true } },
  eungyeol: { key: 'eungyeol', hair: { hair: '#3a3040' }, earX: 43, face: face({ shape: 'long', iris: '#4a5a8a', brow: '#332a3c', skin: '#fcd6b6', glasses: 'neat', ex: 20, erx: 10, ery: 11, my: 34, sb: .12 }), top: '#2f4a7c', sleeve: '#2f4a7c', night: false, glove: '#ffffff',
    b: { s: 1.1, sw: 7.4, tw: 7, th: 15.5, leg: 11, pants: '#27375c', shoe: '#2a2030' } },
  n_eungyeol: { key: 'n_eungyeol', hair: { hair: '#4a3c58' }, earX: 43, face: face({ shape: 'long', iris: '#6f8a5a', brow: '#3c3048', skin: '#f6cdb0', glasses: 'crooked', ex: 20, erx: 10, ery: 11, eop: .74, tilt: -.2, my: 34, bup: 3 }), top: '#6d9a5e', sleeve: '#c9b68e', night: true,
    b: { s: 1.06, sw: 8, tw: 10.5, th: 15, leg: 9, pants: '#6a5a5a', shoe: '#b08a5a', robe: '#6d9a5e' } },
  harin: { key: 'harin', hair: { hair: '#7d5a8c', pin: true }, face: face({ iris: '#7a5ab8', brow: '#543a64', skin: '#ffe3d2', lash: true, my: 31, tilt: -.05 }), top: '#fffdf6', sleeve: '#fffdf6', night: false,
    b: { s: 1.04, sw: 7, tw: 9, th: 15, leg: 10, pants: '#6a5a88', shoe: '#ffffff', robe: '#fffdf6', robeShort: true } },
  n_harin: { key: 'n_harin', hair: { hair: '#8c6aa6' }, face: face({ iris: '#8fd04a', brow: '#543a6e', skin: '#f6e0e0', lash: true, my: 31, tilt: .14, eop: .84, shadow: 'rgba(130,70,190,.6)', smirk: true, lip: '#a04a9a' }), top: '#54397e', sleeve: '#6a4a9a', night: true,
    b: { s: 1.06, sw: 7.2, tw: 10.5, th: 15, leg: 9, pants: '#3c2a5a', shoe: '#2c2040', robe: '#54397e' } },
  maru: { key: 'maru', hair: { hair: '#5a3a3c' }, earX: 51, face: face({ shape: 'square', iris: '#6a4a34', brow: '#472a30', skin: '#e8a87e', nose: 'wide', bushy: true, bw: 7.5, stubble: true, erx: 9.5, ery: 11, my: 34, bl: 13, sb: -.1 }), top: '#d2453a', sleeve: '#d2453a', night: false,
    b: { s: 1.3, sw: 12.5, tw: 10.5, th: 17, leg: 8.5, pants: '#6a6a5a', shoe: '#a0703c', hs: .82, arm: 6.4 } },
  n_maru: { key: 'n_maru', hair: { hair: '#5a3a44' }, earX: 51, face: face({ shape: 'square', iris: '#8a5a3a', brow: '#472a34', skin: '#e2a07c', nose: 'wide', bushy: true, bw: 8.5, beard: beardSmith, erx: 9.5, ery: 11, my: 35, bl: 13, sb: .25 }), top: '#8a5a44', sleeve: '#e2a07c', night: true,
    b: { s: .5, sw: 9.6, tw: 9.6, th: 12, leg: 5.5, pants: '#4a4660', shoe: '#5a3c3c', hs: 1.12, arm: 6 } },
  garam: { key: 'garam', hair: { hair: '#3c3036' }, face: face({ iris: '#c8642a', brow: '#33262e', skin: '#f2b88a', tilt: .08, my: 30 }), top: '#e84f3a', sleeve: '#e84f3a', night: false,
    b: { s: 1.02, sw: 7, tw: 6.8, th: 13, leg: 12, pants: '#e84f3a', shoe: '#ffffff', wrap: true } },
  n_garam: { key: 'n_garam', hair: { hair: '#463a52' }, face: face({ iris: '#5aa8b8', brow: '#3a3048', skin: '#eeb492', eop: .84, tilt: -.12, my: 30 }), top: '#3f7f9c', sleeve: '#3f7f9c', night: true,
    b: { s: 1, sw: 7.4, tw: 8.4, th: 13, leg: 10, pants: '#d9d2e6', shoe: '#8a5a50', sit: true } },
  sora: { key: 'sora', hair: { hair: '#a8325e', rose: true }, face: face({ iris: '#9a3a6a', brow: '#6a2444', skin: '#ffd8bc', lash: true, lip: '#e0304e', shadow: 'rgba(120,110,230,.7)', laughline: true, my: 32, bup: 2,
      after(m, md) { F(E(20, 28, 2.6), '#4a2038'); } }), top: '#c03ab0', sleeve: '#ffd8bc', night: false,
    b: { s: 1.06, sw: 7.2, tw: 9.5, th: 15, leg: 9, pants: '#8a2a80', shoe: '#ffd23f', robe: '#c93f9a', bare: true, sparkle: true } },
  n_sora: { key: 'n_sora', hair: { hair: '#5f5cae' }, face: face({ iris: '#7a7ae0', brow: '#3f3a78', skin: '#f8dcd6', lash: true, lip: '#8a6ab8', shadow: 'rgba(80,120,220,.7)', eop: .82, tilt: -.12, laughline: true, my: 32, bup: 1,
      after() { F(E(20, 28, 2.6), '#4a2038'); } }), top: '#2f3266', sleeve: '#2f3266', night: true,
    b: { s: 1.08, sw: 7.2, tw: 10, th: 15, leg: 9, pants: '#262a55', shoe: '#9aa8e8', robe: '#2f3266' } },
};
const NIGHT_TINT = 'rgba(66,78,190,.15)';

// ─────────────────────────── 소품 (손 중심 0,0) k=크기 ───────────────────────────
const PROPS = {
  ladle() { limbs([[0, 6, 0, -22, 2.6]], '#b9c4d2'); O('M-7,-24 C-7,-14 7,-14 7,-24Z', '#dfe8f0', 2.4); F(E(0, -24, 7, 2.2), '#f6a54a'); S(E(0, -24, 7, 2.2)); },
  mic() { limbs([[0, 5, 0, -5, 3.4]], '#4a3a5a'); O(E(0, -9, 4.6), '#dfe3f2', 2); },
  radio() { O(R(-7, -5, 14, 11, 2), '#c8553a', 2.4); F(E(-2.5, .5, 3), '#5a2a34'); F(R(2.5, -2.5, 3, 5), '#ffe3a0'); line(5, -5, 9, -12, OUT, 1.3); },
  lantern() { line(0, 0, 0, 5, OUT, 1.4); O(E(0, 12, 6.6, 7.4), '#ffb347', 2.6, { sh: '#f0703a', hi: '#ffe9a0' }); O(R(-3.4, 3.6, 6.8, 2.6, 1), '#6a3a4a'); O(R(-3.4, 17.6, 6.8, 2.4, 1), '#6a3a4a'); },
  oar() { limbs([[0, 14, 0, -26, 2.6]], '#b98a5a'); O('M-4,-26 C-6,-38 -4,-46 0,-47 C4,-46 6,-38 4,-26Z', '#d9ad74', 2.4); },
  hammer() { limbs([[0, 6, 0, -14, 2.8]], '#b98a5a'); O(R(-7, -21, 14, 8, 1.6), '#9aa4b8', 2.6); },
  bighammer() { limbs([[0, 10, 0, -22, 3.6]], '#a87a4e'); O(R(-14, -36, 28, 16, 2.6), '#aab4cc', 4); },
  letter() { O(R(-8, -10, 16, 11, 1), '#fff8e6', 1.6); S('M-8,-10 L0,-3.4 L8,-10', OUT, 1.1); F(E(0, -4, 2), '#e8593c'); },
  potion() { O('M-2.4,-13 L-2.4,-7 C-8,-4 -8,5 0,5 C8,5 8,-4 2.4,-7 L2.4,-13Z', '#a8f07a', 2.6, { sh: '#4aa86a' }); O(R(-3, -16, 6, 3.6, 1), '#b98a5a'); },
  watch() {},
  wrench() { limbs([[0, 7, 0, -11, 3]], '#aab6c6'); S('M-4.6,-18 C-6,-12 6,-12 4.6,-18', OUT, 5.4); S('M-4.6,-18 C-6,-12 6,-12 4.6,-18', '#cdd8e4', 3); },
  clip() { O(R(-7, -10, 14, 17, 1.6), '#b98a5a', 2); F(R(-5, -7, 10, 12), '#fff8ea'); line(-3, -4, 3, -4, '#8a9ac0', 1); line(-3, -1, 3, -1, '#8a9ac0', 1); O(R(-3, -12, 6, 3, 1), '#cdd8e4'); },
  moonball() { O(E(0, -12, 8.5), '#ffeeb0', 3, { sh: '#e8b868' }); F(E(-2, -14, 2), '#efcf86'); F(E(3, -10, 1.5), '#efcf86'); line(0, -3, 0, 0, '#ffeeb0', 1); },
  haegeum() { limbs([[0, 14, 0, -26, 2]], '#8a4a3a'); O(E(0, 15, 6.5, 5.5), '#c8784a', 2.6); line(-1.2, 12, -1.2, -24, '#f6ecd0', .8); limbs([[-2, -22, -7, -23, 1.6], [-2, -17, -7, -18, 1.6]], '#8a4a3a', 1); },
  carrot() { O('M-4,-2 C-4,-8 4,-8 4,-2 L0,14Z', '#ff8a3c', 2); line(0, -7, -4, -13, '#5a9a4a', 2.4); line(0, -7, 3, -14, '#5a9a4a', 2.4); },
};
const HOLDS = { dodam: 'ladle', sora: 'mic', manbok: 'radio', n_bori: 'lantern', n_manbok: 'oar', maru: 'hammer', n_maru: 'bighammer', n_garam: 'letter', n_harin: 'potion', seul: 'wrench', harin: 'clip', n_seul: 'moonball', n_sora: 'haegeum' };

// ─────────────────────────── 전신 ───────────────────────────
// 옷 무늬: (0,0)=엉덩이 가운데, 위가 -th
const wearBack = {
  n_eungyeol(b) { O('M-6,-22 C-20,-22 -23,-6 -17,2 C-10,5 -3,3 -2,0 L-2,-20Z', '#5f7a4a', 4); S('M-18,-10 L-9,-13 L-4,-6 M-9,-13 L-9,-21 M-16,0 L-11,-4 L-4,-6', '#3c5038', 1.3); },
  manbok() {},
  n_garam(b) {},
  n_seul(b, sway) { O(`M-7,-14 C-15,-2 ${-16 - sway},6 ${-15 - sway},9 L-4,7Z`, '#444b8c', 3); },
  garam() {},
};
const wear = {
  dodam(b) { F(R(-9, -b.th - 1, 18, 5), '#f3dcb8'); const a = 'M-5,-13 L5,-13 L8.5,-6 L9.5,5 L-9.5,5 L-8.5,-6Z'; F(a, '#ee6a3a'); S(a, OUT, 1); F(R(-4, -4, 8, 5, 1.4), '#c94a30'); line(-5, -13, -6, -16, '#c94a30', 1.8); line(5, -13, 6, -16, '#c94a30', 1.8); },
  seul(b) { for (let i = 0; i < 4; i++) F(R(-10, -b.th + 1 + i * 4, 20, 1.9), '#5bbcc0'); F(R(-5, -9.5, 10, 13, 1.5), '#4a78b0'); S(R(-5, -9.5, 10, 13, 1.5), OUT, 1); line(-4.4, -9, -5.6, -15, '#4a78b0', 2.4); line(4.4, -9, 5.6, -15, '#4a78b0', 2.4); F(R(-10, -2.8, 20, 6), '#4a78b0'); F(R(-10, -3, 20, 3), '#8a5434'); F(R(-1.6, -3.3, 3.6, 3.6), '#ffd166'); F(E(-4.2, -8.6, 1.1), '#ffd166'); F(E(4.2, -8.6, 1.1), '#ffd166'); },
  bori(b) { line(0, -b.th, 0, 2, dk('#5fae5a', .35), 1.2); F('M-8,0 L8,0 L8,-3 L-8,-3Z', '#4b9148'); F(R(-5.6, -5, 4, 3.6, 1), '#4b9148'); F(R(1.8, -5, 4, 3.6, 1), '#4b9148'); line(-2, -b.th + 2, -2, -7, '#fff3d6', 1); line(2, -b.th + 2, 2, -6, '#fff3d6', 1); },
  n_bori(b) { F('M-12,2 L12,2 L12,5 L-12,5Z', '#ffcf6a'); for (const [x, y] of [[-5, -4], [4, -1], [-1, 0], [6, -6]]) F(E(x, y, .9), '#ffe9a0'); O(E(0, -b.th + 3, 2), '#ffb347', 0, { lw: .8 }); },
  manbok(b) { F('M-10,-16 L-2.4,-16 L-1.4,4 L-10,4Z', '#3f7f8f'); F('M10,-16 L2.4,-16 L1.6,4 L10,4Z', '#3f7f8f'); F(R(-7, -6, 4, 4, .6), '#2f6272'); F(R(3.4, -6, 4, 4, .6), '#2f6272'); F(R(3.4, -11.4, 4, 3.4, .6), '#ffc93c'); },
  n_manbok(b) { F('M-3,-17 L0,-9 L3,-17Z', '#d8966e'); line(-3, -17, 0, -9, '#f4efe2', 1.4); line(3, -17, 0, -9, '#f4efe2', 1.4); F(R(-9, -3.4, 18, 3.6), '#f4d06a'); },
  eungyeol(b) { F('M-3.4,-17 L0,-8 L3.4,-17Z', '#fff'); F(poly([-1.1, -15, 1.1, -15, 1.6, -9, 0, -7.6, -1.6, -9]), '#e0503c'); line(0, -8, 0, 4, dk('#2f4a7c', .4), 1); for (const y of [-6, -2]) { F(E(-2, y, .9), '#ffd166'); F(E(2, y, .9), '#ffd166'); } F(R(3, -11, 3.4, 1.6), '#ffd166'); },
  n_eungyeol(b) { F('M-4,-17 L0,-6 L4,-17Z', '#efe3c4'); F(R(-12, -1, 24, 2.4), '#b98a5a'); F(R(3, 0, 5, 5, 1), '#8a5a44'); line(-7, 6, -6, 2, '#4f7a48', 1.2); line(7, 7, 6, 3, '#4f7a48', 1.2); },
  harin(b) { F('M-3.6,-17 L-2.6,7 L2.6,7 L3.6,-17Z', '#9ad0c8'); line(-3.4, -16, -2.4, 7, OUT, .9); line(3.4, -16, 2.4, 7, OUT, .9); S('M-4,-16 C-4,-9 1,-8 1,-5', '#4a5a7a', 1.5); F(E(1, -4.4, 1.8), '#dfe8f0'); S(E(1, -4.4, 1.8), OUT, .8); F(R(-8, -3, 4, 4, .6), '#e6dcd6'); F(R(4.4, -10, 3, 3), '#ff6b5a'); },
  n_harin(b) { F('M-2.6,-17 L-4,8 L4,8 L2.6,-17Z', '#7a5ab0'); F(R(-12, -4, 24, 2.6), '#8a5a44'); for (const [x, k] of [[-6, '#8fd66a'], [-2, '#ff8ab0'], [2, '#7ad0f0'], [6, '#ffd166']]) O(R(x - 1.3, -4, 2.8, 4.6, 1), k, 0, { lw: .8 }); },
  maru(b) { for (let i = -3; i <= 3; i++) line(i * 4, -20, i * 4, 4, 'rgba(90,16,40,.45)', 1.5); for (let i = 0; i < 5; i++) line(-14, -16 + i * 4, 14, -16 + i * 4, 'rgba(90,16,40,.45)', 1.5); for (let i = 0; i < 4; i++) line(-14, -14 + i * 4, 14, -14 + i * 4, 'rgba(255,210,120,.5)', .7); F(R(-14, -3, 28, 3.4), '#8a5434'); F(R(5, -3, 6, 7, 1), '#a86a3c'); F(R(-2, -3.2, 4, 3.8), '#ffd166'); },
  n_maru(b) { F('M-7,-10 L7,-10 L9,6 L-9,6Z', '#6a4034'); S('M-7,-10 L7,-10 L9,6 L-9,6Z', OUT, 1); F(R(-10, -3, 20, 2.6), '#3c2a34'); F(R(-2, -3.4, 4, 3.6), '#c8d0e0'); },
  garam(b) { line(0, -14, 0, 3, '#fff', 1.4); F('M-3,-14 L0,-9 L3,-14Z', '#fff'); F(R(-9, -1.4, 18, 2), '#fff'); F(R(2.4, -9, 3.6, 3.4), '#ffd23f'); },
  n_garam(b) { line(-6, -14, 7, -1, '#8a5a44', 2.2); F(R(-9, -2, 18, 2), '#2f6076'); F(E(3, -6, 1.6), '#ffd166'); },
  sora(b) { F('M-4,-16 L0,-10.6 L4,-16Z', '#ffd8bc'); F(R(-9, -5.4, 18, 2.4), '#ffd23f'); const k = ['#ffe9ff', '#ffb3ec', '#fff3a8']; for (let i = 0; i < 26; i++) F(E(((i * 37) % 23) - 11, -12 + ((i * 53) % 25), .85), k[i % 3]); },
  n_sora(b) { F('M-12,3 L12,3 L12,5 L-12,5Z', '#9aa8e8'); for (let i = 0; i < 9; i++) F(E(((i * 37) % 19) - 9, -8 + ((i * 53) % 14), .6), '#b9c6ff'); },
  n_seul(b) { F('M-3,-17 L-4.6,9 L4.6,9 L3,-17Z', '#dfe3ff'); F(R(-12, -4, 24, 2.4), '#ffe9a0'); F('M-12,5 L12,5 L12,8 L-12,8Z', '#ffe9a0'); },
};
const wearOver = {
  dodam() { limbs([[-5, 0, 5, 0, 2.6]], '#4fa8a0', 1); },
  maru() { limbs([[-7, 0, 7, 0, 3.6]], '#fdf3dc', 1.1); limbs([[6, 0, 7, 8, 3.4]], '#fdf3dc', 1.1); },
  n_sora() { limbs([[-6, 0, 6, 0, 5]], '#c5cdf6', 1.1); limbs([[-4, 2, -7, 12, 3.6]], '#c5cdf6', 1.1); S('M0,-1.4 L3,1.6 M3,-1.4 L0,1.6', '#e8506a', 1.2); },
  n_bori() {}, n_harin() { limbs([[-6, 0, 6, 0, 3.4]], '#8fd66a', 1.1); },
  n_seul() { O(E(0, 1, 2.2), '#ffe9a0', 1, { lw: 1 }); },
  seul() { limbs([[-4, 0, 4, 0, 2]], '#ff7a4a', 1); },
};
const NF = { walk: 8, idle: 4, hold: 4, down: 4, cheer: 4, sing: 4, bell: 6, hide: 4 };

function legs(p, b, ph, moving, pose) {
  const hip = Math.min(b.tw * .48, 5), lw = b.arm ? 6.4 : 5, hy = -b.leg - 1;
  const one = (s, a) => {
    let fx = s * hip, fy = -1.6;
    if (moving) { fx = s * 1.6 + Math.sin(a) * (4 + b.leg * .22); fy = -1.6 - Math.max(0, Math.cos(a)) * 3.6; }
    limbs([[s * hip * .8, hy, fx, fy, lw, (s * hip + fx) / 2 + 1.2, (hy + fy) / 2]], s < 0 ? dk(b.pants, .2) : b.pants, 1.2);
    if (p.key === 'garam') line(s * hip * .8 + 1.4, hy, fx + 1.4, fy - 2, '#fff', 1.1);
    if (b.wrap && s > 0) { limbs([[fx - .5, fy - 3.6, fx, fy - 1, 4.8]], '#fffaf0', 1); line(fx - 2.4, fy - 3.4, fx + 2.4, fy - 1.8, '#d9a8a0', .8); }
    O(`M${fx - 3},${fy + 2.4} C${fx - 4},${fy - 2.4} ${fx + 1.6},${fy - 3} ${fx + 3.2},${fy - 1} C${fx + 6.4},${fy - .4} ${fx + 6.4},${fy + 2.4} ${fx + 5},${fy + 2.4}Z`, b.shoe, 1.4);
    if (p.key === 'bori') limbs([[fx - .2, fy - 3.4, fx + .1, fy - 1.4, 5.2]], b.shoe, 1);
  };
  one(-1, ph + Math.PI); one(1, ph);
}
function sleeveArm(p, x0, y0, x1, y1, bend, back) {
  const b = p.b, w = b.arm || 4.6, col = back ? dk(p.sleeve, .2) : p.sleeve, mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2 + Math.abs(bend) * .4;
  const sk = p.glove || p.face.skin;
  if (b.bare && p.key !== 'sora') limbs([[x0, y0, x1, y1, w, mx, my]], back ? dk(sk, .15) : sk, 1.15);
  else if (p.key === 'sora') { limbs([[x0, y0, x1, y1, w - .4, mx, my]], back ? dk(sk, .12) : sk, 1.15); O(E(x0, y0, 3.8, 3.4), back ? '#a03090' : '#e060c0', 1.4, { lw: 1.1 }); }
  else if (p.key === 'dodam') { limbs([[x0, y0, x1, y1, w - .8, mx, my]], back ? dk(sk, .15) : sk, 1.15); const ex = x0 * .25 + mx * .5 + x1 * .25, ey = y0 * .25 + my * .5 + y1 * .25; limbs([[x0, y0, ex, ey, w + .4]], col, 1.15); }
  else limbs([[x0, y0, x1, y1, w, mx, my]], col, 1.15);
  if (p.key === 'garam') { S(`M${x0},${y0} Q${mx},${my} ${x1},${y1}`, '#fff', 1); }
  O(E(x1, y1, w * .56 + .3), back ? dk(sk, .12) : sk, 1, { lw: 1.15 });
}
function figure(id, pose, moving, f, n) {
  const p = PEOPLE[id], b = p.b, ph = f / n * TAU, sn = Math.sin(ph), th = b.th;
  c.scale(b.s, b.s); setL(1.3 / Math.sqrt(b.s));
  let bob = 0, lean = 0, leg = b.leg, sit = b.sit && !moving && pose !== 'down' && pose !== 'cheer', crouch = 0, faceK = 'normal', tilt = 0;
  if (moving) { bob = Math.abs(Math.cos(ph)) * -1.8; lean = p.key === 'garam' ? .2 : .07; tilt = sn * .04; if (b.sit) bob = -Math.abs(sn) * 5; }
  else bob = -(.5 + .5 * sn) * .7;
  if (pose === 'cheer') { bob = -Math.abs(sn) * 5; faceK = 'happy'; }
  if (pose === 'sing') { faceK = 'sing'; tilt = -.1 + sn * .06; bob = -Math.abs(sn) * 1; }
  if (pose === 'bell') { bob = sn * 1.6; faceK = 'normal'; }
  if (pose === 'hold') faceK = 'normal';
  if (pose === 'hide') { crouch = 1; faceK = 'fear'; c.translate(f % 2 ? .5 : -.5, 0); }
  if (pose === 'down') {
    faceK = 'x';
    c.translate(26, -5.6); c.rotate(-1.42 + sn * .02); bob = 0;
  }
  const bent = b.bent && pose !== 'down';
  if (sit) {
    // 우편 자루에 앉아 묶인 다리를 앞으로
    O('M-14,0 C-17,-10 -10,-14 0,-13 C10,-14 14,-9 12,0Z', '#b98f66', 4); S('M-8,-12 C-6,-8 -6,-4 -7,-1 M4,-12 C3,-8 4,-4 5,-1', '#8a6248', 1.1);
    limbs([[2, -13, 17, -4, 5.4, 11, -15]], dk(b.pants, .18), 1.2); limbs([[4, -12, 18, -3, 5.4, 13, -13]], b.pants, 1.2);
    O('M16,-6 C20,-9 23,-6 22,-1 C22,1 16,1 15,-1Z', b.shoe, 1.6);
    limbs([[10.4, -11.8, 13, -5.4, 2]], '#ff7a5a', 1); limbs([[13.4, -9, 16.4, -3.6, 2]], '#ff7a5a', 1); F(E(12.4, -12, 2), '#ff7a5a'); S(E(12.4, -12, 2), OUT, 1);
    leg = 11;
  } else if (crouch) {
    leg = 4; limbs([[-4, -5, -8, -1.8, 5, -9, -6]], dk(b.pants, .2), 1.2); limbs([[4, -5, 6, -1.8, 5, 10, -7]], b.pants, 1.2);
    O(E(-7, -1.2, 4.2, 2.2), b.shoe, 1); O(E(8, -1.2, 4.2, 2.2), b.shoe, 1);
  } else if (b.sit && moving) { // 묶인 채 깡충
    limbs([[-1.4, -b.leg - 1 + bob, -1.4, -1.8 + bob, 5]], dk(b.pants, .2), 1.2); limbs([[1.6, -b.leg - 1 + bob, 1.6, -1.8 + bob, 5]], b.pants, 1.2); limbs([[-3, -5 + bob, 4, -5 + bob, 2]], '#ff7a5a', 1); O(E(2, -1.4 + bob, 5, 2.4), b.shoe, 1);
  } else { c.save(); if (pose === 'cheer') c.translate(0, bob); legs(p, b, ph, moving, pose); c.restore(); }

  c.save(); c.translate(0, -leg + bob);
  if (bent) c.rotate(.34); else if (crouch) c.rotate(.2); else c.rotate(lean);
  const sx = b.sw - 1.4, sy = -th + 3.4, W = (moving ? sn : 0);
  // 팔 목표점
  let A = [-(b.sw + 1.4) + (moving ? -W * 5 : 0), -1 + (moving ? -Math.abs(W) * 2 : 0)], B = [b.sw + 1.4 + (moving ? W * 5 : 0), -1 + (moving ? -Math.abs(W) * 2 : 0)], ba = -2, bb = 2;
  let item = HOLDS[p.key], ia = .25, itemOnBack = false;
  if (item && pose === 'idle' && !moving) { B = [b.sw + 3.2, p.key === 'n_bori' ? -11 : p.key === 'n_sora' ? -10 : -4]; if (p.key === 'n_bori') ia = 0; }
  if (moving && item) B = [b.sw + 3 + W * 2, (p.key === 'n_bori' ? -11 : p.key === 'n_sora' ? -10 : -4) - Math.abs(W)];
  if (pose === 'hold') { if (id === 'dodam') { A = [-15, -6 + W]; ba = 0; } else { A = [-(b.sw + 1), -1]; B = [15, -6 + W]; bb = 0; item = null; } }
  if (pose === 'down') { A = [-b.sw - 5, -8]; B = [b.sw + 5, -10]; item = null; }
  if (pose === 'cheer') { const wd = p.key === 'sora' || p.key === 'n_sora' ? 11 : 6; A = [-(b.sw + wd), -th - 13 - sn]; B = [b.sw + wd, -th - 13 + sn]; ba = -5; bb = 5; }
  if (pose === 'sing') { B = [b.sw + 5, -th + 7]; bb = 3; ia = -1.05; item = 'mic'; A = [-(b.sw + 8), -th - 1 - sn * 2]; ba = -1; }
  if (pose === 'bell') { A = [b.sw + 6.6, -th - 17 + sn * 5]; B = [b.sw + 7, -th - 11 + sn * 5]; ba = 1; bb = 4; item = null; }
  if (pose === 'hide') { A = [-(b.sw + .6), -th - 15.5]; B = [b.sw + 2.6, -th - 15]; ba = -9; bb = 9; item = null; }
  if (sit && pose === 'idle') { B = [b.sw + 3, -7]; A = [2, -6]; }
  if (wearBack[p.key]) wearBack[p.key](b, moving ? 2 + sn * 2 : sn);
  const hs = .205 * (b.hs || 1);
  const headAt = () => { c.translate(bent ? 4.5 : crouch ? 2 : .8, -th - 7.2 * (b.hs || 1) + (crouch ? 2 : 0)); c.rotate(tilt - (bent ? .34 : crouch ? .1 : lean * .6)); c.scale(hs, hs); return setL(6.2 / Math.sqrt(b.s)); };
  c.save(); { const o = headAt(); backHair(p); setL(o); } c.restore();
  const armBack = () => sleeveArm(p, -sx, sy, A[0], A[1], ba, true);
  armBack();
  // 몸통
  const robe = b.robe && !crouch && !sit, by = robe ? (b.robeShort ? 6 : leg - 3.5) : 1.6, tw = b.tw + (robe && moving ? Math.abs(sn) * 1 : 0);
  const T = bent
    ? `M-5,${-th} C-14,${-th - 1} -13,-4 ${-tw},${by} L${tw - .6},${by} C${tw},-6 9,${-th} 4,${-th}Z`
    : `M-4,${-th - .5} C${-b.sw + 1},${-th} ${-b.sw},${-th + 2} ${-b.sw},${-th + 5} L${-tw},${by - 1} C${-tw},${by + 1} ${tw},${by + 1} ${tw},${by - 1} L${b.sw},${-th + 5} C${b.sw},${-th + 2} ${b.sw - 1},${-th} 4,${-th - .5}Z`;
  O(T, robe ? b.robe : p.top, 3, { in: () => { wear[p.key] && wear[p.key](b); } });
  clip(T, () => { F(`M${tw * .45},${-th} L30,${-th} L30,30 L${tw * .3},30 C${tw * .7},0 ${tw * .7},-8 ${tw * .45},${-th}Z`, 'rgba(80,20,80,.17)'); });
  S(T);
  c.save(); c.translate(0, -th + 1.4); if (wearOver[p.key]) wearOver[p.key](); c.restore();
  const front = () => {
    if (item && PROPS[item]) { c.save(); c.translate(B[0], B[1]); c.rotate(ia + (moving ? sn * .12 : 0)); const o = setL(1.15); PROPS[item](); setL(o); c.restore(); }
    sleeveArm(p, sx, sy, B[0], B[1], bb, false);
  };
  const frontLast = pose === 'sing' || pose === 'bell';
  if (!frontLast) front();
  // 머리
  c.save(); const old = headAt();
  head(p, { small: faceK, noBack: true });
  setL(old); c.restore();
  if (frontLast) front();
  if (pose === 'hide') { const sk = p.glove || p.face.skin; for (const q of [A, B]) O(E(q[0] * .8, q[1], 3.2), sk, 1, { lw: 1.15 }); }
  c.restore();
  if (pose === 'sing') for (let i = 0; i < 2; i++) { const q = (f / n + i * .5) % 1, x = 15 + q * 9 + i * 3, y = -34 - q * 12; c.globalAlpha = 1 - q * .7; limbs([[x + 1.6, y, x + 1.6, y - 6, 1]], '#fff3c0', .7); O(E(x, y, 2, 1.6), i ? '#ff9ad0' : '#ffd23f', 0, { lw: .9 }); c.globalAlpha = 1; }
}
const sprites = new Cache(9e6);
const BOX = {};
function boxOf(b) { const k = b.s * 1; return { w: 84 * k + 8, h: 74 * k + 10, ox: 42 * k + 4, oy: 66 * k + 5 }; }
function frame(id, pose, moving, f, n) {
  return sprites.get(id + pose + (moving ? 'm' : '') + f + '/' + RES(), () => {
    const p = PEOPLE[id], b = p.b, x = BOX[id] || (BOX[id] = boxOf(b));
    const up = pose === 'cheer' ? 26 * b.s : 0, dn = pose === 'down' ? 8 * b.s : 0; // 치켜든 물건과 쓰러진 팔이 잘리지 않게
    return bake({ ...x, h: x.h + up + dn, oy: x.oy + up, lw: 1.3, res: RES() * (b.s < .6 ? 1.4 : 1), draw: () => figure(id, pose, moving, f, n), tint: p.night ? NIGHT_TINT : null, rim: [.8, p.night ? '#cfe0ff' : '#fff0d2'],
      shadow: pose === 'down' ? [0, -.5, 24 * b.s, 5.5 * b.s] : [0, -.5, (b.sw + 5) * b.s, 4.2 * b.s] });
  });
}
export function drawPerson(ctx, id, x, y, o = {}) {
  const p = PEOPLE[id], t = o.t || 0;
  if (!p) { if (id !== 'narr') { ctx.save(); ctx.globalAlpha *= .5; ctx.fillStyle = '#8a7a9a'; ctx.beginPath(); ctx.ellipse(x, y - 14, 8, 14, 0, 0, TAU); ctx.fill(); ctx.restore(); } return; }
  let pose = NF[o.pose] ? o.pose : 'idle', moving = !!o.moving && (pose === 'idle' || pose === 'hold');
  const n = moving ? NF.walk : NF[pose];
  const rate = moving ? (p.key === 'garam' ? 15 : p.key === 'manbok' ? 9 : 12) : pose === 'cheer' ? 9 : pose === 'bell' ? 7 : pose === 'hide' ? 11 : 4;
  const f = ((Math.floor(t * rate) % n) + n) % n;
  const s = frame(id, pose, moving, f, n), k = o.scale || 1, pa = ctx.globalAlpha;
  if (o.alpha != null && o.alpha < 1) ctx.globalAlpha = pa * clamp(o.alpha);
  if (o.dir === -1) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); put(ctx, s, 0, 0, k); ctx.restore(); } else put(ctx, s, x, y, k);
  if (pose === 'down') { // 빙빙 도는 별
    const fs = ctx.fillStyle; ctx.fillStyle = '#ffe27a';
    for (let i = 0; i < 3; i++) { const a = t * 4 + i * TAU / 3, hx = x + (-14 * (o.dir === -1 ? -1 : 1) + Math.cos(a) * 9) * k * p.b.s, hy = y + (-21 + Math.sin(a) * 3) * k * p.b.s; ctx.beginPath(); ctx.arc(hx, hy, 1.7 * k, 0, TAU); ctx.fill(); }
    ctx.fillStyle = fs;
  }
  ctx.globalAlpha = pa;
}

// ─────────────────────────── 초상 ───────────────────────────
// 초상 공간 300x340. 머리 중심 (150, hy)
const Q = {
  dodam: { sw: 80, hy: 142, k: 1.16 }, seul: { sw: 80, hy: 142, k: 1.13 }, n_seul: { sw: 80, hy: 150, k: 1.1 },
  bori: { sw: 60, hy: 176, k: 1.12, drop: 34 }, n_bori: { sw: 66, hy: 182, k: 1.1, drop: 34 },
  manbok: { sw: 82, hy: 158, k: 1.1, drop: 18 }, n_manbok: { sw: 98, hy: 142, k: 1.1 },
  eungyeol: { sw: 86, hy: 138, k: 1.14, drop: -4 }, n_eungyeol: { sw: 90, hy: 150, k: 1.1, drop: 4 },
  harin: { sw: 76, hy: 138, k: 1.14 }, n_harin: { sw: 80, hy: 160, k: 1.06, drop: 12 },
  maru: { sw: 128, hy: 128, k: 1.22, drop: 0 }, n_maru: { sw: 92, hy: 168, k: 1.08, drop: 26 },
  garam: { sw: 78, hy: 144, k: 1.13 }, n_garam: { sw: 78, hy: 152, k: 1.12, drop: 6 },
  sora: { sw: 76, hy: 146, k: 1.06 }, n_sora: { sw: 78, hy: 150, k: 1.05, drop: 4 },
};
const torsoPath = (sw, y) => `M128,${y - 16} C126,${y} ${150 - sw * .55},${y + 2} ${150 - sw * .86},${y + 12} C${150 - sw - 6},${y + 22} ${150 - sw - 10},${y + 60} ${150 - sw - 14},360 L${150 + sw + 14},360 C${150 + sw + 10},${y + 60} ${150 + sw + 6},${y + 22} ${150 + sw * .86},${y + 12} C${150 + sw * .55},${y + 2} 174,${y} 172,${y - 16}Z`;
// 초상 옷. (0,0)=목 아래 가운데, y 아래로. 몸통 안으로 잘린다.
const cloth = {
  dodam() { F('M-28,-20 L0,22 L28,-20 L40,-8 L10,34 L-10,34 L-40,-8Z', '#f2d7ae'); S('M-28,-16 L-2,24 M28,-16 L2,24', OUT, 2.6); O('M-44,52 L44,52 L64,170 L-64,170Z', '#ee6a3a', 9); S('M-42,54 L-54,-10 M42,54 L54,-10', OUT, 13); S('M-42,54 L-54,-10 M42,54 L54,-10', '#d2512e', 8.5); O(R(-30, 92, 60, 50, 8), '#d9562f', 5); F(E(0, 72, 9, 7), '#ffe3b0'); S('M-9,71 L9,71 M-6,66 C-6,60 -2,60 -2,66 M3,66 C3,60 7,60 7,66', '#c94a30', 2); },
  seul() { for (let i = 0; i < 9; i++) F(R(-120, -6 + i * 18, 240, 8.5), '#5bbcc0'); O('M-40,42 L40,42 L46,170 L-46,170Z', '#4a78b0', 8); S('M-36,46 L-52,-14 M36,46 L52,-14', OUT, 16.5); S('M-36,46 L-52,-14 M36,46 L52,-14', '#5a8ac4', 11.5); for (const s of [-1, 1]) O(E(s * 34, 52, 6.5), '#ffd166', 2, { lw: 2.4 }); O(R(-24, 74, 48, 36, 5), '#5a8ac4', 5); S('M-22,84 L22,84', '#c9dcf0', 1.8); line(12, 78, 12, 66, '#cdd8e4', 5); F('M-120,128 L120,128 L120,150 L-120,150Z', '#8a5434'); },
  n_seul() { O('M-22,-24 L22,-24 L32,170 L-32,170Z', '#dfe3ff', 6); S('M-26,-20 C-40,30 -44,90 -40,160 M26,-20 C40,30 44,90 40,160', '#ffe9a0', 5); for (const [x, y] of [[-70, 60], [-58, 110], [74, 50], [62, 100], [-90, 100], [92, 96]]) star(x, y, 4.5, '#ffe9a0'); O(E(0, 26, 12), '#ffe9a0', 4, { sh: '#e8b860' }); F(E(5, 22, 9), '#dfe3ff'); },
  bori() { F('M-60,-20 C-50,10 50,10 60,-20 L60,4 C30,26 -30,26 -60,4Z', '#4b9148'); S('M-60,4 C-30,26 30,26 60,4', OUT, 2.6); S('M0,20 L0,170', OUT, 3); S('M-12,18 L-14,58 M12,18 L14,52', '#fff3d6', 5); F(E(-14, 60, 5), '#fff3d6'); F(E(14, 54, 5), '#fff3d6'); O('M-50,100 L-16,94 L-12,170 L-56,170Z', '#4b9148', 4); O('M50,100 L16,94 L12,170 L56,170Z', '#4b9148', 4); },
  n_bori() { S('M0,10 L0,170', OUT, 3); for (const [x, y] of [[-40, 50], [-24, 90], [36, 60], [26, 104], [-54, 104], [56, 100]]) star(x, y, 5, '#ffe08a'); O(E(0, 10, 10), '#ffb347', 4); },
  manbok() { S('M0,0 L0,170', dk('#e9e2cf', .4), 2.6); for (const y of [40, 74, 108]) F(E(0, y, 4), '#b9a88a'); for (const s of [-1, 1]) { O(`M${s * 24},-20 L${s * 30},170 L${s * 140},170 L${s * 140},-20Z`, '#3f7f8f', 6); O(R(s * 64 - 24, 70, 48, 40, 5), '#35707f', 5); S(`M${s * 64 - 24},82 L${s * 64 + 24},82`, OUT, 2.4); } O(R(44, 28, 30, 24, 3), '#ffc93c', 3); S('M66,52 C74,62 60,68 66,76', '#dfe8f0', 3.4); },
  n_manbok() { F('M-34,-26 L0,56 L34,-26Z', '#d8966e'); S('M0,20 L0,50', dk('#d8966e', .4), 2.6); S('M-36,-22 L0,58 L36,-22', OUT, 13); S('M-36,-22 L0,58 L36,-22', '#f4efe2', 8); S('M0,58 L0,170', OUT, 3); F('M-140,122 L140,122 L140,150 L-140,150Z', '#f4d06a'); },
  eungyeol() { F('M-28,-24 L0,58 L28,-24Z', '#fffdf6'); O('M-8,0 L8,0 L6,12 L11,44 L0,56 L-11,44 L-6,12Z', '#e0503c', 4); O('M-28,-26 L-2,8 L-22,26 L-40,-10Z', '#fff', 3); O('M28,-26 L2,8 L22,26 L40,-10Z', '#fff', 3); O('M-34,-16 L0,64 L0,72 L-34,40 L-52,34 L-50,-6Z', '#3a5890', 4); O('M34,-16 L0,64 L0,72 L34,40 L52,34 L50,-6Z', '#3a5890', 4); S('M0,70 L0,170', OUT, 3); for (const y of [92, 122]) { O(E(-14, y, 5.5), '#ffd166', 2, { lw: 2 }); O(E(14, y, 5.5), '#ffd166', 2, { lw: 2 }); } O(R(48, 52, 34, 12, 3), '#ffd166', 3); for (const s of [-1, 1]) S(`M${s * 70},10 L${s * 92},18`, '#ffd166', 5); },
  n_eungyeol() { F('M-30,-26 L0,64 L30,-26Z', '#efe3c4'); O('M-60,-26 L-24,-20 L8,80 L30,170 L-150,170Z', '#6d9a5e', 8); O('M60,-26 L26,-20 L-6,84 L-20,170 L150,170Z', '#7dac6a', 8); for (const [x, y] of [[56, 60], [78, 110], [30, 124], [-60, 80], [-84, 126]]) S(`M${x},${y - 12} L${x + 11},${y - 5} L${x + 11},${y + 7} L${x},${y + 14} L${x - 11},${y + 7} L${x - 11},${y - 5}Z`, '#4c7448', 3); },
  harin() { F('M-34,-26 L0,170 L34,-26Z', '#9ad0c8'); S('M-20,-16 L0,14 L20,-16', dk('#9ad0c8', .45), 3); O('M-34,-26 L-10,90 L-14,170 L-140,170 L-140,-26Z', '#fffdf6', 8, { sh: '#d3c6da', hi: '#fff' }); O('M34,-26 L10,90 L14,170 L140,170 L140,-26Z', '#fffdf6', 8, { sh: '#d3c6da', hi: '#fff' }); O('M-34,-26 L-14,64 L-46,40 L-38,26 L-54,18Z', '#f3e9ee', 3); O('M34,-26 L14,64 L46,40 L38,26 L54,18Z', '#f3e9ee', 3); S('M-40,-18 C-44,40 -24,60 -14,78 M40,-18 C44,30 30,48 26,60', OUT, 8.5); S('M-40,-18 C-44,40 -24,60 -14,78 M40,-18 C44,30 30,48 26,60', '#4a5a7a', 5); O(E(-12, 84, 10), '#dfe8f0', 4); O(R(48, 80, 40, 40, 3), '#f7eef2', 4); O(R(56, 72, 7, 22, 3), '#5b8ad0', 1.6, { lw: 2 }); O(R(68, 72, 7, 22, 3), '#e8593c', 1.6, { lw: 2 }); },
  n_harin() { O('M-24,-26 L24,-26 L30,170 L-30,170Z', '#7a5ab0', 5); for (let i = 0; i < 5; i++) S(`M-12,${10 + i * 24} L12,${22 + i * 24} M12,${10 + i * 24} L-12,${22 + i * 24}`, '#c8a0e8', 2.6); S('M-90,24 L70,150', OUT, 19); S('M-90,24 L70,150', '#8a5a44', 14); const K = ['#8fd66a', '#ff8ab0', '#7ad0f0', '#ffd166']; for (let i = 0; i < 4; i++) { const x = -66 + i * 32, y = 42 + i * 25; c.save(); c.translate(x, y); c.rotate(.5); O(R(-7, -13, 14, 30, 6), K[i], 4); O(R(-5, -19, 10, 8, 2), '#c79a68', 0, { lw: 2.2 }); c.restore(); } },
  maru() { for (let i = -7; i <= 7; i++) F(R(i * 24 - 5, -30, 10, 220), 'rgba(96,12,40,.38)'); for (let i = 0; i < 8; i++) { F(R(-160, -14 + i * 24, 320, 10), 'rgba(96,12,40,.38)'); F(R(-160, -4 + i * 24, 320, 2.4), 'rgba(255,214,130,.6)'); } for (let i = -7; i <= 7; i++) F(R(i * 24 + 6, -30, 2.4, 220), 'rgba(255,214,130,.45)'); F('M-24,-26 L0,40 L24,-26Z', '#fff6e6'); S('M0,40 L0,170', OUT, 3); for (const y of [62, 96, 130]) F(E(7, y, 4.4), '#fff0c8'); O(R(64, 66, 44, 40, 4), '#c23c36', 5); },
  n_maru() { F(R(-140, -30, 280, 220), '#e2a07c'); O('M-52,34 L52,34 L74,170 L-74,170Z', '#6a4034', 8); S('M-50,38 L-66,-20 M50,38 L66,-20', OUT, 14); S('M-50,38 L-66,-20 M50,38 L66,-20', '#7f5040', 9); for (const s of [-1, 1]) O(E(s * 44, 46, 7), '#c8d0e0', 3, { lw: 2.4 }); S('M-34,100 L-10,96 L-14,116', '#4c2c28', 3); },
  garam() { F('M-26,-26 L0,34 L26,-26Z', '#fff'); O('M-36,-26 L-26,-30 L0,30 L-10,44 L-44,-6Z', '#c93e30', 3); O('M36,-26 L26,-30 L0,30 L10,44 L44,-6Z', '#c93e30', 3); S('M0,32 L0,170', OUT, 8); S('M0,32 L0,170', '#ffe3a0', 3.6); for (const s of [-1, 1]) S(`M${s * 60},-6 C${s * 82},14 ${s * 86},80 ${s * 88},170 M${s * 50},-4 C${s * 72},18 ${s * 75},80 ${s * 77},170`, '#fff', 4.6); O(E(-40, 62, 15), '#ffd23f', 4); S('M-46,62 L-41,67 L-33,56', '#c8432e', 3.6); },
  n_garam() { O('M-30,-26 L0,20 L30,-26 L44,-10 L6,44 L-6,44 L-44,-10Z', '#2f6076', 4); S('M0,44 L0,170', OUT, 3); S('M-80,-6 L70,160', OUT, 20); S('M-80,-6 L70,160', '#a06a4c', 15); S('M-76,-6 L74,160', '#c48c66', 2.4); O(E(-22, 58, 11), '#ffd166', 4); O(E(0, 32, 5), '#ffd166', 0, { lw: 2.2 }); },
  sora() { F('M-80,-40 L80,-40 L80,10 L44,30 L0,52 L-44,30 L-80,10Z', '#ffd8bc'); S('M-18,2 C-10,8 -6,8 -2,6 M18,2 C10,8 6,8 2,6', dk('#ffd8bc', .4), 2.6); S('M-90,6 L-44,30 C-24,34 -10,42 0,52 C10,42 24,34 44,30 L90,6', OUT, 3); const K = ['#ffe9ff', '#ff9ae2', '#fff3a8', '#e05cc8']; for (let i = 0; i < 90; i++) { const x = ((i * 71) % 197) - 98, y = 34 + ((i * 89) % 127), lim = Math.abs(x) < 46 ? 52 - Math.abs(x) * .5 : 40 - Math.abs(x) * .2; if (y > lim + 6) { if (i % 7 === 0) star(x, y, 6, '#fff'); else F(poly([x, y - 4, x + 3, y, x, y + 4, x - 3, y]), K[i % 4]); } } for (let i = -4; i <= 4; i++) O(E(i * 9, 12 - Math.abs(i) * 3.6 + 6, 5), '#fff6e6', 1.6, { lw: 1.8 }); },
  n_sora() { for (let i = 0; i < 34; i++) F(E(((i * 71) % 197) - 98, 40 + ((i * 89) % 121), 1.8), '#aab8ff'); S('M-60,170 C-30,110 30,110 60,170', '#9aa8e8', 4); },
};
function star(x, y, r, col) { const a = []; for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, k = i % 2 ? r * .36 : r; a.push(x + Math.sin(q) * k, y - Math.cos(q) * k); } F(poly(a), col); }
const clothOver = {
  dodam() { O('M-34,-20 C-16,2 16,2 34,-20 C38,-8 30,8 12,14 L4,34 L-6,16 C-26,12 -38,-6 -34,-20Z', '#4fa8a0', 5); },
  seul() { O('M-32,-18 C-14,0 14,0 32,-18 C34,-6 20,8 0,8 C-20,8 -34,-6 -32,-18Z', '#ff7a4a', 4); },
  maru() { O('M-52,-22 C-20,8 20,8 52,-22 C62,-10 58,4 46,12 L56,92 L28,96 L22,18 C-6,24 -40,18 -56,2 C-62,-6 -60,-16 -52,-22Z', '#fff6e0', 7, { sh: '#dcc4b8' }); S('M30,82 L54,79', '#e8593c', 4); },
  n_sora() { O('M-50,-34 C-20,-8 20,-8 50,-34 C62,-14 56,10 34,18 L18,20 L34,106 L4,112 L-8,20 C-40,22 -62,0 -50,-34Z', '#c5cdf6', 8, { sh: '#8f98d4' }); S('M-6,-6 L10,10 M10,-6 L-6,10', '#e8506a', 5); S('M-42,-14 C-20,4 20,4 42,-14', '#8f98d4', 2.4); },
  n_harin() { O('M-44,-26 C-16,0 16,0 44,-26 C52,-8 34,12 0,14 C-34,12 -52,-8 -44,-26Z', '#8fd66a', 6, { sh: '#4f9a62' }); },
  n_eungyeol() { O('M-52,-22 C-20,6 20,6 52,-22 C62,-6 40,16 0,18 C-40,16 -62,-6 -52,-22Z', '#e0c48a', 6); },
};
// 손
const HAND = {
  open(sk) { limbs([[0, 0, -15, -26, 10], [0, 0, -5.5, -33, 10], [0, 0, 5.5, -32, 10], [0, 0, 15, -25, 10], [0, 4, 24, -6, 10.5]], sk, L); O(E(0, 0, 18, 17), sk, 0, { lw: .01 }); F(E(0, 0, 17.5, 17), sk); S('M-8,4 C-2,0 6,2 9,8', dk(sk, .3), 2.2); },
  fist(sk) { O(R(-18, -20, 36, 34, 13), sk, 5, { sh: dk(sk, .2) }); S('M-8,-18 L-8,-5 M1,-19 L1,-5 M10,-18 L10,-6', dk(sk, .5), 2.6); limbs([[-15, 4, 7, 2, 10]], sk, 2.6); },
  point(sk) { limbs([[8, -4, 4, -40, 11]], sk, L); HAND.fist(sk); },
  flat(sk) { limbs([[0, 0, 34, -10, 10], [0, 2, 38, 0, 10], [0, 5, 35, 10, 10], [0, 0, 14, -22, 10]], sk, L); F(E(2, 2, 17, 15), sk); },
};
const HOLDP = { bighammer: [2.1, 0, -4, 292], oar: [2.9, 0, 0, 288], ladle: [3.1, 0, 0, 290], mic: [4.4, -4, -8, 288], radio: [4.6, -34, -14, 312], lantern: [4, 4, -30, 262], letter: [4.4, -14, -12, 306], potion: [4, -24, -8, 306], clip: [4.6, -26, -14, 314], hammer: [3.4, 0, 0, 292], wrench: [3.4, -4, -2, 292], moonball: [3, -10, -4, 296], haegeum: [3.2, -40, -6, 312] };
function arm(p, x0, y0, x1, y1, rot, kind, propName, pk = 2.6, pdy = 0) {
  const sk = p.glove || p.face.skin, bare = p.b.bare || p.key === 'n_maru', w = p.b.arm ? 52 : 40, dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n, nx = -uy, ny = ux;
  const w0 = w * .62, w1 = w * .4, ex = x1 - ux * 12, ey = y1 - uy * 12;
  const prop = () => { c.save(); c.translate(x1, y1 - 2 + pdy); c.rotate(.12); c.scale(pk, pk); const o = setL(L / pk); PROPS[propName](); setL(o); c.restore(); };
  if (propName && propName !== 'lantern') prop();
  const cufX = ex - ux * 20, cufY = ey - uy * 20, sl = p.key === 'dodam' ? .45 : 1;
  const seg = (ax, ay, aw, bx, by, bw, col) => O(poly([ax + nx * aw, ay + ny * aw, bx + nx * bw, by + ny * bw, bx - nx * bw, by - ny * bw, ax - nx * aw, ay - ny * aw]), col, 5);
  // 손목
  seg(x0, y0, w0 * .8, ex + ux * 6, ey + uy * 6, w1 * .74, p.face.skin);
  if (!bare) { const tx = x0 + (cufX - x0) * sl + ux * 10 * sl, ty = y0 + (cufY - y0) * sl + uy * 10 * sl; seg(x0, y0, w0 * 1.06, tx, ty, w1 * 1.12, p.sleeve); if (p.key === 'seul') for (let i = 1; i < 8; i++) { const a = i / 8, X = x0 + (tx - x0) * a, Y = y0 + (ty - y0) * a, r = (w0 * 1.06 + (w1 * 1.12 - w0 * 1.06) * a) - 2.4; line(X + nx * r, Y + ny * r, X - nx * r, Y - ny * r, '#5bbcc0', 7); } const q = 6; seg(tx - ux * q, ty - uy * q, w1 * 1.22, tx + ux * q, ty + uy * q, w1 * 1.22, p.key === 'garam' ? '#fff' : p.key === 'eungyeol' ? '#ffd166' : lt(p.sleeve, .25)); }
  if (p.key === 'eungyeol' && kind !== 'x') { const kx = ex - ux * 2, ky = ey - uy * 2; O(E(kx, ky, 11), '#fff8e0', 3, { lw: 3 }); S(`M${kx},${ky - 6} L${kx},${ky} L${kx + 4},${ky + 3}`, OUT, 2.2); }
  c.save(); c.translate(x1, y1); c.rotate(rot); if (rot && x1 < 150 && kind !== 'point') c.scale(-1, 1); if (p.b.arm) c.scale(1.18, 1.18); HAND[kind](sk); c.restore();
  if (propName === 'lantern') prop();
}
/** 사람×표정 손짓. 머리 뒤(back)에 갈 것과 앞에 갈 것 */
function gesture(p, mood, q) {
  const wide = q.sw, L0 = 150 - wide * .86, R0 = 150 + wide * .86, hy = q.hy, B = 352;
  const item = HOLDS[p.key];
  switch (mood) {
    case 'normal': if (item) { const [pk, dy, hx, hyy] = HOLDP[item] || [2.9, 0, -8, 288]; arm(p, R0 + 6, B, R0 + hx, hyy, .05, 'fist', item, pk, dy); } else if (p.key === 'eungyeol') arm(p, R0 + 14, B, 178, 288, -1.3, 'fist'); break;
    case 'smile': arm(p, R0 + 10, B, R0 + 8, hy + 104, .24, 'open'); break;
    case 'laugh': arm(p, L0 - 10, B, L0 - 4, hy + 100, -.2, 'fist'); arm(p, R0 + 10, B, 178, hy + 146, -.5, 'flat'); break;
    case 'angry': if (p.key === 'manbok' || p.key === 'n_maru' || p.key === 'eungyeol') arm(p, R0 + 10, B, R0 + 4, hy + 92, .14, 'point'); else { arm(p, L0 - 14, B, L0 + 24, hy + 138, .16, 'fist'); arm(p, R0 + 14, B, R0 - 24, hy + 138, -.16, 'fist'); } break;
    case 'sad': arm(p, R0 + 10, B, 168, hy + 142, Math.PI - .15, 'flat'); break;
    case 'shock': arm(p, L0 - 10, B, 150 - 62 * q.k - 14, hy + 74, -.12, 'open'); arm(p, R0 + 10, B, 150 + 62 * q.k + 14, hy + 74, .12, 'open'); break;
    case 'shy': arm(p, R0 + 6, B, 150 + 46 * q.k, hy + 74, -.35, 'point'); break;
    case 'cry': arm(p, L0 - 6, B, 150 - 52 * q.k, hy + 40, .5, 'fist'); break;
  }
}
function bust(id, mood, blink) {
  const p = PEOPLE[id], q = Q[id], m = MOODS[mood] || MOODS.normal, k = q.k, ny = 222 + (q.drop || 0) + (p.key === 'maru' ? -6 : 0);
  const hy = q.hy + m.dy;
  setL(4);
  // 뒤 머리
  const headT = () => { c.translate(150 + (p.b.bent ? 6 : 0), hy + 20); c.rotate(m.rot); c.translate(0, -20); c.scale(k, k); };
  c.save(); headT(); const o = setL(4 / k); backHair(p); setL(o); c.restore();
  if (p.key === 'n_eungyeol') { O(E(150, 300, 142, 104), '#5f7a4a', 14); S('M150,196 L110,230 L60,226 M190,230 L240,226 M30,250 L60,226 M270,250 L240,226 M20,300 L54,290 M280,300 L246,290', '#3c5038', 4); }
  if (p.key === 'garam' || p.key === 'n_manbok') { /* 목이 길다 */ }
  // 목
  O(R(150 - (p.b.arm ? 34 : 21), ny - 46, p.b.arm ? 68 : 42, 62, 10), mix(p.face.skin, '#b8506a', .2), 0);
  const T = torsoPath(q.sw, ny);
  O(T, p.top === '#fff' ? '#fffaf0' : p.top, 0, { in() { c.save(); c.translate(150, ny); const oo = setL(3.2); cloth[p.key](); setL(oo); c.restore(); } });
  clip(T, () => { // 어깨 그늘, 머리 그림자, 팔 접힘
    F(`M${150 + q.sw * .5},${ny} L330,${ny - 10} L330,370 L${150 + q.sw * .62},370 C${150 + q.sw * .8},320 ${150 + q.sw * .84},270 ${150 + q.sw * .5},${ny}Z`, 'rgba(84,24,90,.17)');
    F(E(154, ny - 26, 62 * k, 44), 'rgba(84,24,90,.22)');
    S(`M${150 - q.sw * .72},${ny + 66} C${150 - q.sw * .78},${ny + 100} ${150 - q.sw * .78},320 ${150 - q.sw * .76},360 M${150 + q.sw * .72},${ny + 66} C${150 + q.sw * .78},${ny + 100} ${150 + q.sw * .78},320 ${150 + q.sw * .76},360`, rgba(OUT, .75), 3);
  });
  S(T);
  c.save(); c.translate(150, ny); if (clothOver[p.key]) clothOver[p.key](); c.restore();
  c.save(); headT(); const o2 = setL(4 / k); head(p, { mood, blink, noBack: true }); setL(o2); c.restore();
  gesture(p, mood, q);
}
const LIT = 'rgba(255,240,214,.95)';
const portraits = new Cache(7e6);
function portrait(id, mood, blink, px, dim) {
  const bk = Math.min(5, Math.max(1, Math.ceil(px / 130))); // 크기 단계
  const res = bk * 130 / 340;
  return portraits.get(id + mood + (blink ? 'b' : '') + (dim ? 'd' : '') + bk, () => {
    const p = PEOPLE[id];
    return bake({ w: 356, h: 362, ox: 28, oy: 18, res, lw: 4, draw: () => bust(id, mood, blink), tint: dim ? (p.night ? 'rgba(20,18,62,.55)' : 'rgba(44,18,62,.52)') : p.night ? NIGHT_TINT : null, rim: [4.5, dim ? '#7f6c8c' : p.night ? '#dbe6ff' : '#fff3da'] });
  });
}
export function drawPortrait(ctx, id, mood, x, y, w, h, o = {}) {
  if (!PEOPLE[id]) return;
  if (!MOODS[mood] || mood === 'sleep') mood = 'normal';
  const live = o.t != null, t = live ? o.t : 0, k = Math.min(w / 320, h / 340);
  const m = MOODS[mood], seed = id.length * 1.7 + id.charCodeAt(id.length - 1);
  const blink = live && !m.eye && mood !== 'shock' && !o.dim && ((t + seed) % 3.7) < .13;
  let sc = 1; try { const T = ctx.getTransform(); sc = Math.hypot(T.a, T.b) || 1; } catch (e) { /* 오래된 엔진 */ }
  const s = portrait(id, mood, blink, k * 340 * sc, !!o.dim);
  const breathe = 1 + Math.sin(t * 2 + seed) * .006;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  if (o.flip) ctx.scale(-1, 1);
  if (live && (mood === 'cry' || mood === 'laugh')) ctx.translate(0, Math.abs(Math.sin(t * (mood === 'cry' ? 5 : 8))) * 2.4 * k);
  if (live && mood === 'angry') ctx.translate(Math.sin(t * 34) * .7 * k, 0);
  ctx.scale(k, k * breathe);
  // 바닥에 맞춰 340에서 자른다
  ctx.drawImage(s.c, 0, 0, s.c.width, s.c.height * (358 / 362), -178, -358 + 0, 356, 358);
  ctx.restore();
}
/** 식탁용 */
/** 미리 굽기 일감: 사람들의 걷기와 서기 */
export function* warmPeople(ids) { for (const id of ids) if (PEOPLE[id]) { for (let f = 0; f < NF.idle; f++) { frame(id, 'idle', false, f, NF.idle); yield; } for (let f = 0; f < NF.walk; f++) { frame(id, 'idle', true, f, NF.walk); yield; } } }
