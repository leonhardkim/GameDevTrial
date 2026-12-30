// 효과음 조리법. 각 함수는 Float32Array(모노, SR)를 돌려준다.
// 손잡기(grab)=주제의 첫 두 음, 도착(safe)=뒤 두 음, 구출(rescue)=네 음 전부. 음악과 같은 D장조라 겹쳐도 어울린다.
import { SR, buf, ring, slide, noise, lowpass, highpass, mtof } from './synth.js';

const N = (b, m, t, a = .5, tau = .3) => { // 뮤직박스 음
  const f = mtof(m);
  ring(b, f, a, tau, t); ring(b, f * 2, a * .2, tau * .5, t); ring(b, f * 3.01, a * .09, tau * .25, t);
};
const G = (b, f, t, a, k = 1) => { // 종
  for (const [r, v, u] of [[.5, .5, 1.25], [1, 1, .95], [1.2, .2, .7], [1.5, .14, .5], [2, .6, .6], [2.52, .13, .3], [3, .18, .24], [4.1, .09, .12], [5.4, .05, .05]]) ring(b, f * r, a * v, u * k, t, .003);
};
const W = (b, f, t, a = .5) => { ring(b, f, a, .022, t, .001); ring(b, f * 1.52, a * .3, .012, t, .001); };
const thump = (b, t, a, f0 = 150, f1 = 60, d = .3) => slide(b, { t, d, f0, f1, a, tau: d / 3.5, atk: .002, curve: .4, h: [1, .22] });
const REED = [1, .6, .4, .22, .14, .08];

// lv: 상대 음량(dB). gap: 최소 간격(초). max: 동시 발음. vary: 음높이 흔들림. rev: 잔향. pri: 2면 가득 차도 울린다. duck: 음악을 낮추는 초
export const SFX = {
  hit: { lv: -3, gap: .045, max: 4, vary: .09, make() { const b = buf(.11); slide(b, { d: .1, f0: 330, f1: 150, a: .8, tau: .022, atk: .001 }); noise(b, { d: .05, f0: 1100, a: .5, tau: .01 }); return lowpass(b, 4000); } },
  crit: { lv: -1, gap: .07, max: 3, vary: .06, make() { const b = buf(.3); slide(b, { d: .12, f0: 420, f1: 140, a: .8, tau: .028, atk: .001 }); noise(b, { d: .05, f0: 1500, a: .5, tau: .012 }); ring(b, 1174, .3, .06); ring(b, 1903, .14, .035); return lowpass(b, 5000); } },
  kill: { lv: -4, gap: .05, max: 4, vary: .12, make() { const b = buf(.16); slide(b, { d: .09, f0: 260, f1: 620, a: .7, tau: .03, atk: .003 }); noise(b, { d: .15, f0: 900, f1: 400, q: .7, a: .4, tau: .04, seed: 2 }); return lowpass(b, 3500); } },
  bigkill: { lv: -3, gap: .12, max: 2, vary: .06, rev: .15, make() { const b = buf(.8); thump(b, 0, .9, 190, 55, .4); noise(b, { d: .45, f0: 900, f1: 220, q: .6, a: .7, tau: .11, seed: 3 }); [74, 78, 81].forEach((m, i) => N(b, m, .07 + i * .055, .16, .12)); return lowpass(b, 4500); } },
  hurt: { lv: -1, gap: .18, max: 2, vary: .04, pri: 1, make() { const b = buf(.36); thump(b, 0, .8, 170, 80, .2); slide(b, { t: .01, d: .3, f0: 392, f1: 233, a: .35, tau: .1, h: REED }); return lowpass(b, 2600); } },
  dash: { lv: -9, gap: .1, max: 2, vary: .06, make() { const b = buf(.3); noise(b, { d: .29, f0: 500, f1: 2300, q: 1.1, a: .8, env: 'swell' }); slide(b, { d: .16, f0: 240, f1: 420, a: .16, tau: .06 }); return lowpass(b, 4500); } },
  pick: { lv: -3, gap: .035, max: 5, vary: 0, make() { const b = buf(.34); N(b, 74, 0, .7, .09); return lowpass(b, 6000); } },
  xp: { lv: -10, gap: .05, max: 3, vary: .03, make() { const b = buf(.14); slide(b, { d: .12, f0: 620, f1: 880, a: .6, tau: .03, atk: .004, curve: .5 }); return b; } },
  level: { lv: -2, gap: .3, max: 1, rev: .3, pri: 1, duck: .35, make() { const b = buf(1.5); [69, 74, 76, 81].forEach((m, i) => N(b, m, i * .085, .5, .26)); [74, 78, 81, 86].forEach((m, i) => N(b, m, .36 + i * .012, .26, .34)); return lowpass(b, 5500); } },
  card: { lv: -8, gap: .05, max: 3, vary: .05, make() { const b = buf(.16); noise(b, { d: .1, f0: 1600, f1: 3000, q: .9, a: .5, env: 'swell' }); W(b, 620, .075, .5); return lowpass(b, 4500); } },
  fuse: {
    lv: 1, gap: .5, max: 1, rev: .4, pri: 2, duck: 1.3, make() { // 지글지글 → 끓어오름 → 뚜껑 여는 순간 네 음의 화음
      const b = buf(2.9);
      noise(b, { d: .62, f0: 2600, f1: 3400, q: .8, a: .3, env: 'swell', seed: 5 });
      for (let i = 0; i < 9; i++) slide(b, { t: .06 + i * .055, d: .06, f0: 260 + i * 42, f1: 380 + i * 62, a: .22, tau: .02 });
      slide(b, { t: .1, d: .5, f0: 146.8, f1: 293.7, a: .28, tau: 2, atk: .3, h: [1, .4, .2] });
      thump(b, .6, .9, 170, 58, .5); noise(b, { t: .6, d: .6, f0: 1200, f1: 400, q: .6, a: .35, tau: .16, seed: 7 });
      G(b, mtof(62), .6, .36, .8); [69, 74, 76, 83, 86].forEach((m, i) => N(b, m, .62 + i * .075, .34, .42));
      return lowpass(b, 5200);
    },
  },
  buy: { lv: -6, gap: .08, max: 2, vary: .02, rev: .12, make() { const b = buf(.6); W(b, 760, 0, .5); N(b, 83, .03, .4, .1); N(b, 88, .1, .45, .16); return lowpass(b, 5000); } },
  deny: { lv: -8, gap: .12, max: 1, make() { const b = buf(.3); slide(b, { d: .1, f0: 196, a: .5, tau: .05, h: REED }); slide(b, { t: .11, d: .17, f0: 165, f1: 155, a: .5, tau: .07, h: REED }); return lowpass(b, 1500, 2); } },
  tap: { lv: -3, gap: .04, max: 2, vary: .03, make() { const b = buf(.08); W(b, 840, 0, .7); return b; } },
  text: { lv: -13, gap: .045, max: 2, vary: .07, make() { const b = buf(.05); slide(b, { d: .045, f0: 520, f1: 470, a: .6, tau: .014, atk: .003, h: [1, .2] }); return b; } },
  grab: { lv: -2, gap: .15, max: 2, rev: .16, pri: 1, make() { const b = buf(.7); N(b, 69, 0, .5, .14); N(b, 74, .085, .6, .22); slide(b, { d: .12, f0: 180, f1: 260, a: .3, tau: .04 }); return lowpass(b, 4500); } },
  trip: { lv: -3, gap: .2, max: 2, vary: .04, pri: 1, make() { const b = buf(.5); slide(b, { d: .2, f0: 620, f1: 210, a: .4, tau: .16, vib: .04, vf: 18, h: [1, .3] }); thump(b, .19, .8, 170, 80, .22); W(b, 430, .2, .3); return lowpass(b, 3500); } },
  safe: { lv: -1, gap: .3, max: 2, rev: .25, pri: 1, duck: .4, make() { const b = buf(1.3); N(b, 76, 0, .5, .3); N(b, 71, .14, .5, .4); N(b, 74, .3, .4, .4); N(b, 66, .3, .25, .4); return lowpass(b, 4500); } },
  rescue: {
    lv: 1.5, gap: .8, max: 1, rev: .42, pri: 2, duck: 2.1, make() { // 종 네 음이 다 울리고, 처음으로 집(으뜸화음)에 닿는다
      const b = buf(4);
      [69, 74, 76, 71].forEach((m, i) => { G(b, mtof(m), i * .24, .34, .55); N(b, m + 12, i * .24, .14, .2); });
      [50, 62, 66, 69, 74, 78].forEach((m, i) => N(b, m, .98 + i * .03, .3, .75));
      slide(b, { t: .95, d: 1.9, f0: mtof(62), a: .1, tau: .9, atk: .12, h: REED }); slide(b, { t: .95, d: 1.9, f0: mtof(69), a: .08, tau: .9, atk: .12, h: REED });
      G(b, mtof(74), .98, .3, .8);
      return lowpass(b, 5000);
    },
  },
  bell: { lv: 0, gap: .22, max: 3, rev: .5, pri: 2, duck: .9, make() { const b = buf(4.6); G(b, 220, 0, .7, 1.25); ring(b, 220.9, .35, 1.1); noise(b, { d: .05, f0: 900, a: .25, tau: .012 }); return lowpass(b, 4000); } },
  crack: { lv: -1, gap: .2, max: 2, vary: .08, rev: .2, pri: 1, make() { const b = buf(.9); [0, .035, .06, .13, .16, .26, .41].forEach((t, i) => noise(b, { t, d: .1, f0: 1500 - i * 130, q: .8, a: .75 - i * .08, tau: .014 + i * .002, atk: .001, seed: i + 1 })); thump(b, .02, .7, 130, 48, .6); return lowpass(b, 4200); } },
  towerfall: {
    lv: 1.5, gap: 1, max: 1, rev: .35, pri: 2, duck: 2, make() {
      const b = buf(3.6);
      noise(b, { d: 3.2, f0: 420, f1: 110, q: .6, a: 1.1, atk: .25, tau: .95, seed: 3 });
      [0, .22, .41, .7, .82, 1.1, 1.5].forEach((t, i) => { thump(b, t, .75 - i * .06, 150 - i * 7, 45, .5); noise(b, { t, d: .2, f0: 900 - i * 70, q: .7, a: .5, tau: .03, seed: i + 9 }); });
      G(b, 196, .12, .3, .5); G(b, 174.6, .74, .26, .5); G(b, 146.8, 1.52, .4, .9);
      return lowpass(b, 3200);
    },
  },
  die: { lv: -1, gap: 1, max: 1, rev: .4, pri: 2, duck: 1.6, make() { const b = buf(2.6); thump(b, 0, .8, 140, 45, .7); [76, 74, 69, 65].forEach((m, i) => N(b, m, .12 + i * .26, .42 - i * .05, .4)); slide(b, { t: .1, d: 2, f0: 146.8, f1: 110, a: .2, tau: .8, atk: .2, h: [1, .4, .2] }); return lowpass(b, 2800); } },
  wake: { lv: -4, gap: 1, max: 1, rev: .5, pri: 1, make() { const b = buf(2.4); [64, 71, 76, 78, 85].forEach((m, i) => N(b, m, i * .15, .34, .5)); noise(b, { d: 1.5, f0: 700, f1: 2000, q: 1.4, a: .12, env: 'swell' }); return lowpass(b, 4500); } },
  dawn: { lv: -2, gap: 1, max: 1, rev: .4, pri: 1, duck: 1.2, make() { const b = buf(3.4); [62, 66, 69, 74].forEach((m, i) => slide(b, { t: i * .16, d: 3 - i * .16, f0: mtof(m), a: .13, tau: 1.5, atk: .5, h: [1, .35, .15] })); [81, 78, 83].forEach((m, i) => N(b, m, .6 + i * .22, .16, .4)); for (const t of [1.25, 1.4, 1.9]) slide(b, { t, d: .09, f0: 2300, f1: 1800, a: .06, tau: .05, atk: .015 }); return lowpass(b, 4000); } },
  boss: { lv: 1, gap: 1, max: 1, rev: .35, pri: 2, duck: 1.4, make() { const b = buf(2.8); [0, .42].forEach((t) => { thump(b, t, 1, 120, 42, .8); noise(b, { t, d: .3, f0: 400, q: .6, a: .5, tau: .06 }); }); for (const m of [38, 45, 46]) slide(b, { t: .42, d: 2.2, f0: mtof(m), f1: mtof(m) * .97, a: .26, tau: .9, atk: .06, h: [1, .8, .6, .4, .3, .2] }); return lowpass(b, 1900); } },
  roar: { lv: 1, gap: .6, max: 1, vary: .04, rev: .3, pri: 2, duck: .9, make() { const b = buf(1.9); slide(b, { d: 1.8, f0: 105, f1: 52, a: .5, tau: .75, atk: .12, vib: .16, vf: 27, h: [1, .8, .7, .5, .4, .3, .2] }); noise(b, { d: 1.8, f0: 700, f1: 240, q: 1.2, a: .9, atk: .15, tau: .6, seed: 4 }); return lowpass(b, 2200); } },
  bus: {
    lv: 0, gap: .8, max: 1, rev: .12, pri: 1, duck: .7, make() {
      const b = buf(1.7), H = [.8, 1, .7, .5, .3, .2];
      slide(b, { d: 1.65, f0: 62, f1: 88, a: .5, tau: 1, atk: .2, vib: .05, vf: 19, h: [1, .7, .5, .3, .2] });
      for (const [t, d] of [[.05, .13], [.24, .42]]) { slide(b, { t, d, f0: 349, a: .3, tau: 1, atk: .012, h: H }); slide(b, { t, d, f0: 440, a: .26, tau: 1, atk: .012, h: H }); }
      noise(b, { t: .2, d: 1.4, f0: 300, f1: 1300, q: .7, a: .45, env: 'swell' });
      return lowpass(b, 2600);
    },
  },
  net: { lv: -7, gap: .25, max: 2, vary: .05, rev: .1, make() { const b = buf(.7); noise(b, { d: .32, f0: 1800, f1: 600, q: 1, a: .7, env: 'swell' }); [.26, .32, .37, .45].forEach((t, i) => slide(b, { t, d: .09, f0: 300 + i * 60, f1: 560 + i * 60, a: .35, tau: .025 })); return lowpass(b, 4000); } },
  heal: { lv: -5, gap: .2, max: 2, rev: .25, make() { const b = buf(1); [74, 78, 81].forEach((m, i) => { slide(b, { t: i * .09, d: .5, f0: mtof(m), a: .3, tau: .15, atk: .02, h: [1, .12] }); }); return lowpass(b, 4000); } },
  ready: { lv: -5, gap: .3, max: 1, make() { const b = buf(.35); N(b, 81, 0, .35, .06); N(b, 86, .06, .4, .09); return lowpass(b, 5000); } },
  win: {
    lv: 1, gap: 1, max: 1, rev: .4, pri: 2, duck: 2.2, make() {
      const b = buf(3.8);
      [[69, 0], [74, .18], [76, .36], [78, .54], [81, .8]].forEach(([m, t]) => { N(b, m, t, .42, .4); slide(b, { t, d: m === 81 ? 1.6 : .2, f0: mtof(m), a: .14, tau: 1, atk: .02, h: REED }); });
      [50, 57, 62, 66, 69, 74].forEach((m, i) => N(b, m, .8 + i * .02, .28, .8)); thump(b, .8, .6, 140, 60, .4); G(b, mtof(74), .8, .22, .8);
      return lowpass(b, 5000);
    },
  },
  door: { lv: -6, gap: .3, max: 1, vary: .02, rev: .15, make() { const b = buf(1.1); noise(b, { d: .34, f0: 420, f1: 700, q: .8, a: .7, env: 'swell' }); [.05, .12, .19, .26].forEach((t) => W(b, 380, t, .2)); W(b, 300, .34, .6); [[93, .3], [90, .37], [93, .45], [88, .55]].forEach(([m, t]) => N(b, m, t, .16, .13)); return lowpass(b, 4500); } },
  page: { lv: -10, gap: .08, max: 2, vary: .06, make() { const b = buf(.28); noise(b, { d: .26, f0: 1200, f1: 2900, q: .7, a: .7, env: 'swell' }); noise(b, { t: .19, d: .07, f0: 1700, a: .3, tau: .012 }); return lowpass(b, 4500); } },
};

/** 조리법을 구워 음량을 맞춘다. 귀에 덜 들리는 저역을 덜어낸 신호의 가장 센 60ms RMS를 기준으로 한다. */
export function bake(name) {
  const S = SFX[name], b = highpass(S.make(), 25);
  const w = highpass(Float32Array.from(b), 260), W0 = Math.floor(SR * .06), hop = W0 >> 2;
  let best = 1e-9, peak = 1e-9;
  for (let i = 0; i < b.length; i += hop) {
    let e = 0;
    for (let k = i, n = Math.min(b.length, i + W0); k < n; k++) e += w[k] * w[k];
    best = Math.max(best, e / W0);
  }
  for (let i = 0; i < b.length; i++) peak = Math.max(peak, Math.abs(b[i]));
  const g = Math.min(.95 / peak, .16 * Math.pow(10, S.lv / 20) / Math.sqrt(best));
  const f = Math.floor(SR * .01);
  for (let i = 0; i < b.length; i++) b[i] *= g * Math.min(1, (b.length - 1 - i) / f);
  return b;
}
