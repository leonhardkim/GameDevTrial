// 음색 합성. 표본을 순수 JS로 계산해 두고 재생은 노드 두 개(BufferSource+Gain)로 끝낸다.
// 휴대폰에서 음 하나마다 오실레이터와 필터를 여러 개 만드는 것보다 훨씬 싸다. 외부 파일은 없다.
export const SR = 32000;
const TAU = Math.PI * 2;
const TAB = 8192, SIN = new Float32Array(TAB);
for (let i = 0; i < TAB; i++) SIN[i] = Math.sin(TAU * i / TAB);
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const buf = (sec) => new Float32Array(Math.ceil(sec * SR));

/** 지수 감쇠 사인. sin 호출 없이 점화식으로 계산한다. tau=1/e 로 줄어드는 초. */
export function ring(b, f, a, tau, t0 = 0, atk = .002) {
  if (f > SR * .42) return;
  const r = Math.exp(-1 / (tau * SR)), w = TAU * f / SR, c = 2 * r * Math.cos(w), r2 = r * r;
  let y1 = 0, y2 = -Math.sin(w) / r * a;
  const n0 = Math.floor(t0 * SR), n = Math.min(b.length, n0 + Math.ceil(tau * 7 * SR)), A = Math.max(1, atk * SR);
  for (let i = n0, k = 0; i < n; i++, k++) {
    const y = c * y1 - r2 * y2;
    y2 = y1; y1 = y;
    b[i] += k < A ? y * k / A : y;
  }
}

/** 음높이가 미끄러지는 음. h=배음 세기 목록 */
export function slide(b, { t = 0, d = .2, f0, f1 = f0, a = .5, atk = .004, tau = d / 4, h = [1], curve = 1, vib = 0, vf = 6 }) {
  // 음높이와 음량은 16표본마다 계산하고 그 사이는 잇는다. 사인은 표에서 읽는다.
  const n0 = Math.floor(t * SR), n = Math.min(b.length - n0, Math.floor(d * SR)), K = 16;
  const env = (i) => { const s = i / SR; return a * Math.min(1, s / atk) * Math.exp(-s / tau) * Math.max(0, Math.min(1, (n - i) / (SR * .008))); };
  let ph = 0, e0 = env(0);
  for (let i = 0; i < n; i += K) {
    const f = f0 * Math.pow(f1 / f0, Math.pow(i / n, curve)) * (1 + vib * Math.sin(TAU * vf * i / SR));
    const inc = f * TAB / SR, e1 = env(i + K), de = (e1 - e0) / K;
    for (let j = i, m = Math.min(n, i + K); j < m; j++) {
      ph += inc; e0 += de;
      let v = 0;
      for (let k = 0; k < h.length; k++) if (h[k]) v += h[k] * SIN[(ph * (k + 1)) & (TAB - 1)];
      b[n0 + j] += v * e0;
    }
    e0 = e1;
  }
}

/** 대역 잡음(상태변수 필터). f0→f1 로 중심이 움직인다. env: 'dec' | 'swell' */
export function noise(b, { t = 0, d = .2, f0 = 1000, f1 = f0, q = 1, a = .5, atk = .003, tau = d / 4, env = 'dec', mode = 'bp', seed = 1 }) {
  const R = rng(seed), n0 = Math.floor(t * SR), n = Math.min(b.length - n0, Math.floor(d * SR));
  let lo = 0, bp = 0;
  for (let i = 0; i < n; i++) {
    const s = i / SR, u = i / n;
    const g = 2 * Math.sin(Math.PI * Math.min(.16, f0 * Math.pow(f1 / f0, u) / SR));
    const hp = R() * 2 - 1 - lo - bp / q;
    bp += g * hp; lo += g * bp;
    const e = env === 'swell' ? Math.sin(Math.PI * u) ** 2 : Math.min(1, s / atk) * Math.exp(-s / tau);
    b[n0 + i] += (mode === 'lp' ? lo : bp / Math.sqrt(q)) * a * e * Math.min(1, (n - i) / (SR * .008));
  }
}

/** 한 극 저역 통과 */
export function lowpass(b, f, passes = 1) {
  const k = 1 - Math.exp(-TAU * f / SR);
  for (let p = 0; p < passes; p++) { let y = 0; for (let i = 0; i < b.length; i++) b[i] = (y += k * (b[i] - y)); }
  return b;
}
export function highpass(b, f) {
  const k = 1 - Math.exp(-TAU * f / SR);
  let y = 0;
  for (let i = 0; i < b.length; i++) { y += k * (b[i] - y); b[i] -= y; }
  return b;
}
/** 끝을 0으로, 최대를 peak로 */
export function finish(b, peak = 1) {
  const f = Math.min(b.length, Math.floor(SR * .02));
  for (let i = 0; i < f; i++) b[b.length - 1 - i] *= i / f;
  let m = 0;
  for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i]));
  if (m > 0) for (let i = 0; i < b.length; i++) b[i] *= peak / m;
  return b;
}

/** 줄 뜯는 소리(Karplus-Strong) */
export function string(f, dur, damp, bright, seed = 3) {
  const N = Math.max(4, Math.round(SR / f + .5)), R = rng(seed), d = new Float64Array(N), b = buf(dur);
  let y = 0, mean = 0;
  for (let i = 0; i < N; i++) { y += bright * (R() * 2 - 1 - y); d[i] = y; mean += y / N; }
  for (let i = 0; i < N; i++) d[i] -= mean;
  const real = SR / (N - .5), g = Math.exp(-1 / (damp * real));
  for (let i = 0, p = 0; i < b.length; i++) {
    const q = p + 1 === N ? 0 : p + 1, v = d[p];
    b[i] = v; d[p] = g * .5 * (v + d[q]); p = q;
  }
  return { b, f: real };
}

/** 이음매 없는 1초 고리. 모든 부분음이 정수 Hz라 끝과 시작이 정확히 맞는다. */
function loop(f, reeds, harm, top, vib = 0, vf = 5) {
  const b = new Float32Array(SR), F = Math.round(f);
  let k = 0;
  for (const [det, amp] of reeds) {
    for (let h = 1; h <= harm.length; h++) {
      const fr = (F + det) * h, a = harm[h - 1] * amp / Math.sqrt(1 + (fr / top) ** 4);
      if (fr > 9000 || a < .002) continue;
      const w = TAU * fr / SR, ph = (k++ * 2.399) % TAU;
      if (vib) for (let i = 0; i < SR; i++) b[i] += a * Math.sin(w * i + ph + h * vib * Math.sin(TAU * vf * i / SR));
      else {
        const c = 2 * Math.cos(w);
        let y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w);
        for (let i = 0; i < SR; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; b[i] += a * y; }
      }
    }
  }
  let e = 0;
  for (let i = 0; i < SR; i++) e += b[i] * b[i];
  e = .32 / Math.sqrt(e / SR);
  for (let i = 0; i < SR; i++) b[i] *= e;
  return { b, f: F + reeds.reduce((s, r) => s + r[0] * r[1], 0) / reeds.reduce((s, r) => s + r[1], 0), loop: true };
}

const Z = (a, b, s) => { const r = []; for (let m = a; m <= b; m += s) r.push(m); return r; };
const one = (fn) => () => ({ b: fn(), f: 1 });

// ring: 음 길이와 상관없이 끝까지 울린다. rel: 음을 놓을 때 줄어드는 초. atk: 고리 음색의 시작.
export const INST = {
  mbox: {
    zones: Z(57, 93, 6), ring: true, make(f) {
      const b = buf(1.7), k = Math.min(1.2, Math.pow(440 / f, .5));
      ring(b, f, 1, .5 * k); ring(b, f * 2.003, .16, .26 * k); ring(b, f * 3.01, .09, .12 * k); ring(b, f * 5.42, .045, .035);
      noise(b, { d: .012, f0: 2200, a: .1, tau: .003 });
      return { b: finish(lowpass(b, 6000), .9), f };
    },
  },
  chime: {
    zones: Z(57, 81, 6), ring: true, make(f) {
      const b = buf(3.2);
      for (const [r, a, t] of [[.5, .3, 1.3], [1, 1, .95], [1.5, .07, .6], [2, .42, .6], [3, .13, .3], [4.07, .06, .14], [5.3, .03, .07]]) ring(b, f * r, a, t, 0, .003);
      return { b: finish(lowpass(b, 5000), .9), f };
    },
  },
  pluck: {
    zones: Z(48, 90, 6), rel: .12, make(f) {
      const s = string(f, 1.3, .55 * Math.pow(330 / f, .35), .45);
      lowpass(s.b, 4200); highpass(s.b, 90); finish(s.b, .85);
      return s;
    },
  },
  pizz: {
    zones: Z(55, 91, 6), rel: .07, make(f) {
      const s = string(f, .7, .17, .38, 9);
      ring(s.b, s.f, .35, .11, 0, .003);
      noise(s.b, { d: .02, f0: 900, a: .14, tau: .005 });
      lowpass(s.b, 4000); finish(s.b, .85);
      return s;
    },
  },
  bass: {
    zones: Z(33, 57, 6), rel: .07, make(f) {
      const b = buf(1.8);
      ring(b, f, 1, .7, 0, .008); ring(b, f * 2, .5, .42, 0, .006); ring(b, f * 3, .22, .24, 0, .005); ring(b, f * 4, .09, .12);
      noise(b, { d: .03, f0: 500, a: .1, tau: .008 });
      return { b: finish(lowpass(b, 1800), .9), f };
    },
  },
  stac: {
    zones: Z(48, 84, 6), rel: .05, make(f) {
      const b = buf(.5);
      for (let h = 1; h < 12 && f * h < 6000; h++) ring(b, f * h * (1 + (h % 2) * .0006), 1 / h, .13 / Math.pow(h, .55), 0, .008);
      return { b: finish(lowpass(b, 3000), .8), f };
    },
  },
  acc: { zones: Z(50, 86, 6), atk: .035, rel: .09, make: (f) => loop(f, [[0, 1], [2, .6]], [1, .62, .5, .28, .22, .13, .1, .06, .05, .03], 2300) },
  pad: { zones: Z(48, 78, 6), atk: .28, rel: .45, make: (f) => loop(f, [[0, 1], [1, .7], [-1, .7]], [1, .42, .2, .1, .05, .03], 1100) },
  horn: { zones: Z(44, 86, 6), atk: .055, rel: .13, make: (f) => loop(f, [[0, 1]], [1, .7, .5, .3, .17, .09, .04], 1500, .12, 5) },
  flute: { zones: Z(55, 91, 6), atk: .07, rel: .16, make: (f) => loop(f, [[0, 1]], [1, .17, .09, .02], 3000, .22, 5) },

  wbhi: { ring: true, make: one(() => { const b = buf(.12); ring(b, 1180, 1, .018, 0, .001); ring(b, 1790, .3, .01); return finish(b, .8); }) },
  wblo: { ring: true, make: one(() => { const b = buf(.16); ring(b, 690, 1, .026, 0, .001); ring(b, 1060, .3, .014); return finish(b, .8); }) },
  shak: { ring: true, make: one(() => { const b = buf(.09); noise(b, { d: .085, f0: 4300, q: 1.2, a: 1, atk: .014, tau: .018, seed: 5 }); return finish(lowpass(b, 6500), .7); }) },
  brush: { ring: true, make: one(() => { const b = buf(.22); noise(b, { d: .21, f0: 2400, f1: 1500, q: .7, a: 1, atk: .012, tau: .05, seed: 8 }); return finish(lowpass(b, 4500), .7); }) },
  kung: { ring: true, make: one(() => { const b = buf(.4); slide(b, { d: .38, f0: 150, f1: 78, curve: .35, tau: .09, atk: .002, h: [1, .25] }); noise(b, { d: .03, f0: 600, a: .25, tau: .008, seed: 4 }); return finish(b, .9); }) },
  deok: { ring: true, make: one(() => { const b = buf(.18); ring(b, 410, .7, .03); ring(b, 655, .35, .018); noise(b, { d: .1, f0: 1900, q: .8, a: .6, tau: .018, seed: 6 }); return finish(lowpass(b, 5000), .8); }) },
  taiko: { ring: true, make: one(() => { const b = buf(.8); slide(b, { d: .78, f0: 118, f1: 62, curve: .3, tau: .19, atk: .003, h: [1, .3, .1] }); ring(b, 178, .2, .08); noise(b, { d: .06, f0: 380, a: .35, tau: .015, seed: 2 }); return finish(b, .95); }) },
};

/** 가장 가까운 표본 구역 번호 */
export function zoneOf(inst, m) {
  const z = INST[inst].zones;
  if (!z) return 0;
  let b = 0;
  for (let i = 1; i < z.length; i++) if (Math.abs(z[i] - m) < Math.abs(z[b] - m)) b = i;
  return b;
}
export function makeZone(inst, i) {
  const I = INST[inst];
  return I.make(I.zones ? mtof(I.zones[i]) : 1);
}
