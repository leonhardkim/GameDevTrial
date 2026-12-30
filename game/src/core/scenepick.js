// 장면 고르기: 조건이 맞고 아직 안 본 것 중 pri가 가장 큰 것
import { savedCount } from './profile.js';
const arr = v => v === undefined ? [] : Array.isArray(v) ? v : [v];
export function whenOk(p, w) {
  if (!w) return true; const inR = (v, r) => v >= (r[0] ?? -Infinity) && v <= (r[1] ?? Infinity);
  if (w.runs && !inR(p.falls, w.runs)) return false; if (w.saved && !inR(savedCount(p), w.saved)) return false;
  return arr(w.rescued).every(i => p.rescued[i]) && arr(w.notRescued).every(i => !p.rescued[i]) && arr(w.helped).every(i => p.helped[i]) && arr(w.notHelped).every(i => !p.helped[i])
    && Object.entries(w.flag || {}).every(([k, v]) => p.flags[k] === v) && arr(w.seen).every(i => p.seen[i]);
}
export function pickScene(scenes, p, trigger) {
  let best = null; for (const s of scenes) if (s.trigger === trigger && !p.seen[s.id] && whenOk(p, s.when) && (!best || (s.pri || 0) > (best.pri || 0))) best = s; return best;
}
