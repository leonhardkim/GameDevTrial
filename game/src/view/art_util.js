// 그림 공용 도구. 굽는 동안 쓰는 현재 붓(c)과 선 두께(L)를 모듈 변수로 둔다(굽기는 항상 동기).
export const TAU = Math.PI * 2;
export const OUT = '#3d2236';
export let c = null;
export let L = 2;
export function withPen(ctx, lw, fn) {
  const pc = c, pl = L;
  c = ctx; L = lw;
  ctx.save();
  try { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; return fn(ctx); } finally { ctx.restore(); c = pc; L = pl; }
}
export function setL(v) { const p = L; L = v; return p; }

// ── 색 ──
const hexCache = new Map();
function rgb(h) {
  let v = hexCache.get(h);
  if (!v) {
    let s = h.slice(1);
    if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
    const n = parseInt(s, 16);
    v = [n >> 16 & 255, n >> 8 & 255, n & 255];
    hexCache.set(h, v);
  }
  return v;
}
const h2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
export function mix(a, b, t) {
  const A = rgb(a), B = rgb(b);
  return '#' + h2(A[0] + (B[0] - A[0]) * t) + h2(A[1] + (B[1] - A[1]) * t) + h2(A[2] + (B[2] - A[2]) * t);
}
export const dk = (a, t = 0.28) => mix(a, '#40164e', t);
export const lt = (a, t = 0.3) => mix(a, '#fff3d6', t);
export function rgba(a, al) { const A = rgb(a); return `rgba(${A[0]},${A[1]},${A[2]},${al})`; }

// ── 난수(고정 씨앗) ──
export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export function hash(x, y, k = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(k | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// ── 경로 ──
export const P2 = (d) => (typeof d === 'string' ? new Path2D(d) : d);
export function E(x, y, rx, ry = rx, rot = 0) { const p = new Path2D(); p.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); return p; }
export function R(x, y, w, h, r = 0) {
  const p = new Path2D(); r = Math.max(0, Math.min(r, w / 2, h / 2));
  p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath();
  return p;
}
export function poly(pts, close = true) { const p = new Path2D(); for (let i = 0; i < pts.length; i += 2) i ? p.lineTo(pts[i], pts[i + 1]) : p.moveTo(pts[0], pts[1]); if (close) p.closePath(); return p; }
export function F(p, col) { c.fillStyle = col; c.fill(P2(p)); }
export function S(p, col = OUT, lw = L) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(P2(p)); }
export function line(x1, y1, x2, y2, col = OUT, lw = L) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
export function clip(p, fn) { c.save(); c.clip(P2(p)); fn(); c.restore(); }
function outside(p, dx, dy) { const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy])); return q; }
/** 종이 조각 하나: 바탕 + 오른쪽 아래 그늘 + 왼쪽 위 빛 + 외곽선. d=그늘 폭 */
export function O(p, col, d = 0, o = {}) {
  p = P2(p);
  F(p, col);
  if (d || o.in) {
    c.save(); c.clip(p);
    if (d) {
      c.fillStyle = o.sh || dk(col, 0.26); c.fill(outside(p, -d, -d * 0.8), 'evenodd');
      if (o.hi !== 0) { c.fillStyle = o.hi || lt(col, 0.28); c.fill(outside(p, d * 0.45, d * 0.45), 'evenodd'); }
    }
    if (o.in) o.in();
    c.restore();
  }
  if (o.lw !== 0) S(p, o.ol || OUT, o.lw || L);
}
/** 둥근 막대들의 합집합(팔다리, 손가락): 외곽선이 이어져 보인다. list=[x1,y1,x2,y2,w,(cx,cy)] */
export function limbs(list, col, ol = L, olc = OUT) {
  const go = (st, add) => {
    c.strokeStyle = st;
    for (const a of list) {
      c.lineWidth = a[4] + add; c.beginPath(); c.moveTo(a[0], a[1]);
      if (a.length > 5) c.quadraticCurveTo(a[5], a[6], a[2], a[3]); else c.lineTo(a[2] + 0.01, a[3]);
      c.stroke();
    }
  };
  go(olc, ol * 2); go(col, 0);
}

// ── 오프스크린 ──
export const DPR = () => (typeof devicePixelRatio === 'number' && devicePixelRatio > 0 ? devicePixelRatio : 1);
export const RES = () => (DPR() >= 2.5 ? 3 : 2);
// 굽는 캔버스는 CPU로 그린다(willReadFrequently): 작은 조각 수백 개는 이쪽이 몇 배 빠르고, 다 구운 뒤에는 텍스처 한 장으로 올라간다
export const pen = (k) => k.getContext('2d', { willReadFrequently: true });
export function mk(w, h) { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); return k; }
export function flood(k, col, op = 'source-atop') { const g = pen(k); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = op; g.fillStyle = col; g.fillRect(0, 0, k.width, k.height); g.restore(); return k; }
function copy(k) { const n = mk(k.width, k.height); pen(n).drawImage(k, 0, 0); return n; }

/** 다 구운 CPU 캔버스를 그리기용 캔버스로 옮긴다(매번 다시 올리지 않도록 한 번만) */
export function upload(k, to) { const n = to || mk(k.width, k.height), g = n.getContext('2d'); g.clearRect(0, 0, n.width, n.height); g.drawImage(k, 0, 0); if (!to) k.width = k.height = 0; return n; }
/** 용량 제한이 있는 캐시(화소 수 기준 LRU) */
export class Cache {
  constructor(maxPx) { this.max = maxPx; this.px = 0; this.m = new Map(); }
  get(k, make) {
    let v = this.m.get(k);
    if (v) { if (this.px > this.max * 0.6) { this.m.delete(k); this.m.set(k, v); } return v; }
    v = make(); v.c = upload(v.c); this.m.set(k, v); this.px += v.c.width * v.c.height;
    if (this.px > this.max) for (const [kk, o] of this.m) {
      if (this.px <= this.max || kk === k) break;
      this.m.delete(kk); this.px -= o.c.width * o.c.height; o.c.width = o.c.height = 0;
    }
    return v;
  }
}
/**
 * 굽기. o={w,h,ox,oy(기준점), res, lw, draw, rim:[폭,색], tint, white, shadow:[x,y,rx,ry,alpha]}
 * 결과 {c,w,h,ox,oy}: 월드 단위
 */
export function bake(o) {
  const res = o.res || RES();
  let k = mk(o.w * res, o.h * res);
  const g = pen(k);
  g.scale(res, res); g.translate(o.ox, o.oy);
  withPen(g, o.lw || 1.4, o.draw);
  if (o.tint) flood(k, o.tint);
  if (o.post) { withPen(g, o.lw || 1.4, o.post); }
  if (o.white) flood(k, o.white === true ? '#fffaf0' : o.white);
  if (o.rim || o.shadow) {
    const n = mk(k.width, k.height), q = pen(n);
    if (o.shadow) { const s = o.shadow; q.save(); q.scale(res, res); q.translate(o.ox, o.oy); q.fillStyle = `rgba(38,16,52,${s[4] || 0.32})`; q.beginPath(); q.ellipse(s[0], s[1], s[2], s[3], 0, 0, TAU); q.fill(); q.restore(); }
    if (o.rim) {
      const sil = flood(copy(k), o.rim[1], 'source-in'), rr = o.rim[0] * res, N = rr > 5 ? 20 : 12;
      for (let i = 0; i < N; i++) q.drawImage(sil, Math.cos(i / N * TAU) * rr, Math.sin(i / N * TAU) * rr);
      sil.width = 0;
    }
    q.drawImage(k, 0, 0); k.width = 0; k = n;
  }
  return { c: k, w: k.width / res, h: k.height / res, ox: o.ox, oy: o.oy };
}
export function put(ctx, s, x, y, k = 1, kx = k) { ctx.drawImage(s.c, x - s.ox * kx, y - s.oy * k, s.w * kx, s.h * k); }
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const now = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);
/**
 * 큰 종이 몇 장(2048)에 작은 그림을 모아 둔다. drawImage의 원본이 같으면 GPU가 한 번에 묶어 그려
 * 적 수백 마리가 열 배쯤 빨라진다. 자리가 없으면 가장 오래된 장을 통째로 비우고 다시 쓴다.
 */
export class Atlas {
  constructor(pages = 2, size = 2048) { this.n = pages; this.size = size; this.pages = []; this.m = new Map(); this.cur = null; }
  get(key, make) {
    const v = this.m.get(key); if (v) return v;
    const s = make(), w = s.c.width, h = s.c.height, p = this.room(w + 2, h + 2), r = { c: p.c, sx: p.x + 1, sy: p.y + 1, sw: w, sh: h, w: s.w, h: s.h, ox: s.ox, oy: s.oy };
    p.g.drawImage(s.c, r.sx, r.sy); p.x += w + 2; p.row = Math.max(p.row, h + 2); p.keys.push(key); s.c.width = s.c.height = 0; this.m.set(key, r); return r;
  }
  fit(p, w, h) { if (p.x + w > this.size) { if (p.y + p.row + h > this.size) return false; p.x = 0; p.y += p.row; p.row = 0; } return p.y + h <= this.size; }
  room(w, h) {
    if (this.cur && this.fit(this.cur, w, h)) return this.cur;
    let p; if (this.pages.length < this.n) { const c0 = mk(this.size, this.size); p = { c: c0, g: c0.getContext('2d') }; } else { p = this.pages.shift(); for (const k of p.keys) this.m.delete(k); p.g.clearRect(0, 0, this.size, this.size); }
    p.x = p.y = p.row = 0; p.keys = []; this.pages.push(p); return (this.cur = p);
  }
}
export const ATLAS = new Atlas(2);
export function stamp(ctx, s, x, y, w, h) { ctx.drawImage(s.c, s.sx, s.sy, s.sw, s.sh, x, y, w, h); }
