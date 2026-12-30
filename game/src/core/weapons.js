// 조리도구와 요리의 실제 동작. sim은 core/sim.js의 세계.
import { WEAPONS, DISHES, LV_DMG } from '../data/balance.js';
const TAU = Math.PI * 2;
export const wdata = id => WEAPONS[id] || DISHES[id];
export const wdmg = (S, w) => wdata(w.id).dmg * (1 + LV_DMG * (w.lv - 1)) * S.stats.dmg;

const FIRE = {
  ladle(S, w, P, A) {
    const t = S.nearest(P.x, P.y, 190 * A), a = t ? Math.atan2(t.y - P.y, t.x - P.x) : P.face, R = (84 + 7 * w.lv) * A;
    const swing = b => { S.shot({ kind: 'ladle', x: P.x, y: P.y - 14, a: b, r: R, max: 0.2, follow: true }); S.inArc(P.x, P.y, b, 1.15, R, f => S.hurt(f, wdmg(S, w), { kx: Math.cos(b) * 150, ky: Math.sin(b) * 150 })); };
    swing(a); if (w.lv >= 4) swing(a + Math.PI);
  },
  chop(S, w, P) {
    const ts = S.nearestN(P.x, P.y, 430, 1 + (w.lv >= 3) + (w.lv >= 5)); if (!ts.length) return false;
    for (const t of ts) { const a = Math.atan2(t.y - P.y, t.x - P.x); for (const o of [-9, 9]) S.shot({ kind: 'chop', x: P.x - Math.sin(a) * o, y: P.y - 16 + Math.cos(a) * o, a, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, r: 11, dmg: wdmg(S, w), pierce: 1 + w.lv, max: 0.8, once: true }); }
  },
  chili(S, w, P, A) {
    const t = S.nearest(P.x, P.y, 260), a = t ? Math.atan2(t.y - P.y, t.x - P.x) : P.face, n = 4 + w.lv;
    for (let i = 0; i < n; i++) { const b = a + (i / (n - 1) - 0.5) * 1.1, v = S.rng.range(170, 290); S.shot({ kind: 'chili', x: P.x, y: P.y - 14, a: b, vx: Math.cos(b) * v, vy: Math.sin(b) * v, drag: 2.6, r: 26 * A, dmg: wdmg(S, w), tick: 0.3, max: 1.1, burn: wdmg(S, w) * 0.8, pierce: 1e9 }); }
  },
  pot(S, w, P, A) {
    const n = 1 + (w.lv >= 3) + (w.lv >= 5), ts = S.nearestN(P.x, P.y, 390, 10); if (!ts.length) return false;
    for (let i = 0; i < n; i++) { const t = S.rng.pick(ts); S.shot({ kind: 'pot', x: P.x, y: P.y - 20, tx: t.x, ty: t.y, sx: P.x, sy: P.y, max: 0.55, lob: true, r: (62 + 6 * w.lv) * A, boom: wdmg(S, w) }); }
  },
  noodle(S, w, P, A) {
    const L = (170 + 18 * w.lv) * A, H = 34 * A;
    for (const d of w.lv >= 3 ? [0, Math.PI, Math.PI / 2, -Math.PI / 2] : [0, Math.PI]) {
      S.shot({ kind: 'noodle', x: P.x, y: P.y - 12, a: d, r: L, max: 0.26, follow: true });
      S.inLine(P.x, P.y, d, L, H, f => S.hurt(f, wdmg(S, w), { slow: 1.4, kx: Math.cos(d) * 60, ky: Math.sin(d) * 60 }));
    }
  },
  rice(S, w, P) {
    const ts = S.nearestN(P.x, P.y, 400, 1 + (w.lv >= 4)); if (!ts.length) return false;
    for (const t of ts) { const a = Math.atan2(t.y - P.y, t.x - P.x); S.shot({ kind: 'rice', x: P.x, y: P.y - 14, a, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, r: 14, dmg: wdmg(S, w), pierce: 3 + w.lv * 2, bounce: true, max: 2.4, once: true }); }
  },
  bell(S, w, P, A) {
    const R = (105 + 16 * w.lv) * A; S.shot({ kind: 'bell', x: P.x, y: P.y - 10, a: 0, r: R, max: 0.4, follow: true });
    S.inCircle(P.x, P.y, R, f => S.hurt(f, wdmg(S, w), { stun: 0.45 + 0.07 * w.lv, push: 110, px: P.x, py: P.y }));
  },
  d_fire(S, w, P, A) { for (let i = 0; i < 3 + w.lv; i++) S.shot({ kind: 'd_fire', owner: w.id, spiral: { a: i / (3 + w.lv) * TAU, v: 4.6, r0: 40, r1: (150 + 25 * w.lv) * A }, x: P.x, y: P.y, a: 0, r: 30 * A, dmg: wdmg(S, w), tick: 0.28, burn: wdmg(S, w), max: 1.7, pierce: 1e9 }); },
  d_bibim(S, w, P) {
    const t = S.nearest(P.x, P.y, 460); if (!t) return false; const a = Math.atan2(t.y - P.y, t.x - P.x), n = 5 + w.lv * 2;
    for (let i = 0; i < n; i++) { const b = a + (i / (n - 1) - 0.5) * (0.9 + 0.12 * w.lv); S.shot({ kind: 'd_bibim', x: P.x, y: P.y - 14, a: b, vx: Math.cos(b) * 680, vy: Math.sin(b) * 680, r: 13, dmg: wdmg(S, w), slow: 0.8, pierce: 5, max: 0.75, once: true }); }
  },
  d_yuk(S, w, P, A) {
    const ts = S.nearestN(P.x, P.y, 400, 14); if (!ts.length) return false;
    for (let i = 0; i < 1 + w.lv; i++) { const t = S.rng.pick(ts); S.shot({ kind: 'pot', x: P.x, y: P.y, sx: P.x, sy: P.y, tx: t.x, ty: t.y, max: 0.5, lob: true, r: 74 * A, boom: wdmg(S, w) * 2, pool: { kind: 'd_yuk', r: 74 * A, dmg: wdmg(S, w), burn: wdmg(S, w) * 0.8 } }); }
  },
  d_gimbap(S, w, P, A) {
    const t = S.nearest(P.x, P.y, 460), a = t ? Math.atan2(t.y - P.y, t.x - P.x) : P.face;
    for (let i = 0; i < w.lv; i++) { const b = a + i * TAU / w.lv; S.shot({ kind: 'd_gimbap', x: P.x, y: P.y, a: b, vx: Math.cos(b) * 300, vy: Math.sin(b) * 300, r: 44 * A, dmg: wdmg(S, w), tick: 0.35, knock: 240, pierce: 1e9, max: 2.1 }); }
  },
  d_gukbap(S, w, P, A) {
    const t = S.nearest(P.x, P.y, 260), x = t ? t.x : P.x, y = t ? t.y : P.y, R = (120 + 18 * w.lv) * A; let n = 0;
    S.shot({ kind: 'd_gukbap', x, y, a: 0, r: R, max: 0.45 }); S.inCircle(x, y, R, f => { S.hurt(f, wdmg(S, w), { push: 160, px: x, py: y, stun: 0.25 }); n++; });
    S.heal(Math.min(n * 0.5, 3 + 2 * w.lv)); S.ev('boom', { x, y, r: R });
  },
  d_janchi(S, w, P) {
    let c = S.nearest(P.x, P.y, 380); if (!c) return false; const hit = new Set(); let px = P.x, py = P.y - 14;
    for (let i = 0; i < 6 + w.lv * 4 && c; i++) {
      const d = Math.hypot(c.x - px, c.y - py); S.shot({ kind: 'd_janchi', x: px, y: py, a: Math.atan2(c.y - py, c.x - px), r: d, max: 0.24 });
      hit.add(c.id); px = c.x; py = c.y; S.hurt(c, wdmg(S, w) * Math.pow(0.95, i), { stun: 0.3 }); c = S.nearest(px, py, 210, hit);
    }
  },
  d_dosirak(S, w, P, A) { S.shot({ kind: 'd_dosirak', x: P.x, y: P.y, a: 0, r: 24, max: 7 + w.lv, turret: { cd: 0, every: 0.42 - 0.06 * w.lv, dmg: wdmg(S, w), range: 330 * A } }); },
};

function orbit(S, w, P, A, dt, gong) {
  const n = gong ? 2 + w.lv : 1 + Math.ceil(w.lv / 1.5), R = (gong ? 98 : 78) * A; w.ang = (w.ang || 0) + dt * (gong ? 3.1 : 3.4) * Math.min(1.8, S.stats.haste);
  let mine = S.shots.filter(s => s.owner === w.id);
  while (mine.length < n) { const s = S.shot({ kind: w.id, owner: w.id, x: P.x, y: P.y, r: (gong ? 24 : 18) * Math.sqrt(A), max: 1e9, tick: 0.45, pierce: 1e9, knock: 170, guard: true }); mine.push(s); }
  mine.forEach((s, i) => {
    if (i >= n) { s.dead = true; return; } const a = w.ang + i / n * TAU; s.x = P.x + Math.cos(a) * R; s.y = P.y - 10 + Math.sin(a) * R; s.a = a; s.dmg = wdmg(S, w);
    if (gong) s.onHit = f => { if ((w.gcd || 0) > 0) return; w.gcd = 0.3; const r = 78 * A; S.shot({ kind: 'bell', x: f.x, y: f.y, a: 0, r, max: 0.3 }); S.inCircle(f.x, f.y, r, g => g !== f && S.hurt(g, wdmg(S, w) * 0.8, { stun: 0.3 })); };
  }); if (w.gcd > 0) w.gcd -= dt;
}
export function stepWeapons(S, dt) {
  const P = S.player, A = S.stats.area;
  for (const s of S.shots) if (s.owner && !s.spiral && !S.run.weapons.some(w => w.id === s.owner)) s.dead = true;
  for (const w of S.run.weapons) {
    if (w.id === 'lid' || w.id === 'd_gong') { orbit(S, w, P, A, dt, w.id === 'd_gong'); continue; }
    w.cd = (w.cd ?? 0.3) - dt; if (w.cd > 0) continue;
    if (!S.foes.length) { w.cd = 0.1; continue; }
    const r = FIRE[w.id](S, w, P, A); w.cd = r === false ? 0.15 : wdata(w.id).cd / S.stats.haste; if (r !== false) S.ev('fire', { id: w.id });
  }
}
