// 구간 전환. 저장 가능한 지점은 p.phase 하나로 정해지고, 전환 함수는 두 번 불러도 한 번만 일어난다.
import { beginRunForNight, savedCount } from './profile.js';
import { FRIENDS, EVERYONE } from '../data/balance.js';
export function toStroll(p) { if (p.phase !== 'intro') return false; p.phase = 'stroll'; return true; }
export const invitesLeft = p => EVERYONE.filter(id => !p.invited[id]);
export const canInvite = (p, id) => !p.invited[id] && (id !== 'seul' || FRIENDS.every(f => p.invited[f]));
export function toDusk(p) { if (p.phase !== 'stroll' && p.phase !== 'day') return false; p.phase = 'dusk'; p.loop++; p.runStart = structuredClone(p.run); p.duskStart = { saved: savedCount(p), rice: p.rice, riceTotal: p.riceTotal }; return true; }
// 해질녘이 끝남: 결과를 기록하고 결과 화면으로
export function endDusk(p, sim) {
  if (p.phase !== 'dusk' || !sim.over) return null; const won = sim.over.why === 'won';
  const r = { loop: p.loop, t: Math.round(sim.t), kills: sim.kills, rice: Math.round(sim.gained), saved: [...sim.savedNow], tower: Math.round(sim.fallT ?? sim.t), won };
  p.hist.push(r); if (won) { p.cleared = true; p.phase = 'ended'; } else { p.phase = 'result'; p.falls++; if (p.loop > 1 && p.duskStart && savedCount(p) === p.duskStart.saved) { p.grit++; r.grit = true; } } p.live = {}; p.runStart = p.duskStart = null; return r;
}
export function toNight(p) { if (p.phase !== 'result') return false; beginRunForNight(p); p.nightT = 0; p.phase = 'night'; return true; }
export function endNight(p, sim) { if (p.phase !== 'night' || !sim.over) return null; p.phase = 'day'; p.nightT = 0; const r = { why: sim.over.why, kills: sim.kills, rice: Math.round(sim.gained) }; return r; }
// 엔딩 뒤 다시 하기: 성장은 두고 저녁만 되돌린다
export function again(p) { if (p.phase !== 'ended') return false; p.phase = 'result'; p.flags.credits = false; return true; }
// 앱이 도중에 꺼졌다 켜졌을 때. 밤은 지나간 시간부터 잇는다.
// 해질녘: 새로 구한 사람이 있으면 그 저녁은 거기서 끝난 것으로 치고(구한 기록과 별쌀은 남는다), 없으면 그 저녁의 시작으로 되돌린다.
export function resume(p) {
  if (p.phase !== 'dusk') return p; const s = p.duskStart;
  if (s && savedCount(p) > s.saved) { p.hist.push({ loop: p.loop, t: 0, kills: 0, rice: Math.max(0, Math.round(p.rice - s.rice)), saved: [], tower: 0, won: false }); p.falls++; p.phase = 'result'; p.flags.cut = true; }
  else { p.phase = p.loop <= 1 ? 'stroll' : 'day'; p.loop = Math.max(0, p.loop - 1); if (p.runStart) p.run = p.runStart; if (s) { p.rice = s.rice; p.riceTotal = s.riceTotal; } }
  p.live = {}; p.runStart = p.duskStart = null; return p;
}
