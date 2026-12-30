// 두 칸 번갈아 쓰기. 체크섬은 손상 감지용이며 조작 방지책이 아니다.
import { newProfile, newRun, VERSION } from './profile.js';
import { TREE, WEAPONS, DISHES, CARDS, WARES, ASKS, EVERYONE, SLOTS } from '../data/balance.js';
import { maxLv } from './profile.js';
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }
export const encode = (p, n) => { const body = JSON.stringify({ n, p: { ...p, live: undefined } }); return hash(body) + '|' + body; };
export function decode(t) {
  if (!t) return null; const i = t.indexOf('|'); if (i < 1 || hash(t.slice(i + 1)) !== t.slice(0, i)) return { bad: true };
  try { const o = JSON.parse(t.slice(i + 1)); return { n: o.n | 0, p: sanitize(o.p) }; } catch { return { bad: true }; }
}
const num = (v, lo, hi, d = 0) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
const bools = (o, ids) => Object.fromEntries(ids.filter(i => o?.[i] === true).map(i => [i, true]));
export function sanitize(o) {
  const p = newProfile(num(o.seed, 1, 2 ** 32, 1)); if (num(o.v, 0, 99) > VERSION) throw new Error('newer');
  p.phase = ['intro', 'stroll', 'day', 'dusk', 'result', 'night', 'ended'].includes(o.phase) ? o.phase : 'day';
  for (const k of ['loop', 'rice', 'riceTotal', 'time', 'kills', 'bestTower', 'falls', 'nightT', 'grit']) p[k] = num(o[k], 0, 1e12); p.loop = Math.floor(p.loop); p.rice = Math.floor(p.rice);
  for (const id in TREE) { const l = Math.floor(num(o.tree?.[id], 0, TREE[id].max)); if (l) p.tree[id] = l; }
  p.recipes = bools(o.recipes, Object.keys(DISHES)); p.rescued = bools(o.rescued, EVERYONE); p.helped = bools(o.helped, EVERYONE); p.invited = bools(o.invited, EVERYONE); p.met = bools(o.met, Object.keys(ASKS));
  for (const id in ASKS) if (Number.isFinite(o.asks?.[id])) p.asks[id] = Math.floor(num(o.asks[id], 0, ASKS[id].n || 1));
  for (const k in o.seen || {}) if (o.seen[k] === true) p.seen[k] = true;
  for (const k in o.flags || {}) if (['string', 'number', 'boolean'].includes(typeof o.flags[k])) p.flags[k] = o.flags[k];
  p.cleared = o.cleared === true; p.hist = Array.isArray(o.hist) ? o.hist.slice(-60) : [];
  p.run = cleanRun(o.run); p.runStart = o.runStart ? cleanRun(o.runStart) : null;
  if (o.duskStart) p.duskStart = { saved: Math.floor(num(o.duskStart.saved, 0, 8)), rice: Math.floor(num(o.duskStart.rice, 0, 1e12)), riceTotal: num(o.duskStart.riceTotal, 0, 1e12) };
  return p;
}
function cleanRun(o) {
  const r = newRun(), q = o || {}; const ws = (Array.isArray(q.weapons) ? q.weapons : []).filter((w, i, a) => (WEAPONS[w?.id] || DISHES[w?.id]) && a.findIndex(z => z?.id === w.id) === i).slice(0, SLOTS).map(w => ({ id: w.id, lv: Math.floor(num(w.lv, 1, maxLv(w.id), 1)) }));
  if (ws.length) r.weapons = ws; for (const id in CARDS) { const n = Math.floor(num(q.cards?.[id], 0, CARDS[id].max)); if (n) r.cards[id] = n; }
  for (const id in WARES) if (q.wares?.[id]) r.wares[id] = { n: num(q.wares[id].n, 0, WARES[id].stock), v: num(q.wares[id].v, 0, WARES[id].best) };
  r.level = Math.floor(num(q.level, 1, 999, 1)); r.xp = num(q.xp, 0, 1e9); r.pending = Math.floor(num(q.pending, 0, 99)); r.rerolls = Math.floor(num(q.rerolls, 0, 9));
  return r;
}
export class SaveStore {
  constructor(io, name = 'slot') { this.io = io; this.name = name; this.n = 0; this.warn = null; }
  load() {
    const raw = ['a', 'b'].map(k => { try { return this.io.load(this.name + '_' + k) || ''; } catch { return ''; } }), d = raw.map(decode);
    const ok = d.filter(x => x && !x.bad).sort((a, b) => b.n - a.n)[0];
    if (d.some(x => x?.bad)) { this.warn = ok ? 'recovered' : 'broken'; raw.forEach((t, i) => { if (d[i]?.bad) try { this.io.save(this.name + '_bad_' + 'ab'[i], t); } catch {} }); }
    if (!ok) return null; this.n = ok.n; return ok.p;
  }
  save(p) { this.n++; try { return this.io.save(this.name + '_' + (this.n % 2 ? 'a' : 'b'), encode(p, this.n)) !== false; } catch { return false; } }
}
