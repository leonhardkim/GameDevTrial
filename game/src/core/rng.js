export class Rng {
  constructor(seed = 1) { this.s = (seed >>> 0) || 1; }
  next() { let t = (this.s = (this.s + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  range(a, b) { return a + (b - a) * this.next(); }
  int(n) { return Math.floor(this.next() * n); }
  pick(a) { return a[this.int(a.length)]; }
  weighted(m) { let sum = 0; for (const k in m) sum += m[k]; let v = this.next() * sum; for (const k in m) if ((v -= m[k]) <= 0) return k; return Object.keys(m)[0]; }
}
