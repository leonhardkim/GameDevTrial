// 구간 전환. 저장 가능한 지점은 p.phase 하나로 정해지고, 전환 함수는 두 번 불러도 한 번만 일어난다.
import { beginRunForNight } from './profile.js';
import { FRIENDS, EVERYONE } from '../data/balance.js';
export function toStroll(p) { if (p.phase !== 'intro') return false; p.phase = 'stroll'; return true; }
export const invitesLeft = p => EVERYONE.filter(id => !p.invited[id]);
export const canInvite = (p, id) => !p.invited[id] && (id !== 'seul' || FRIENDS.every(f => p.invited[f]));
export function toDusk(p) { if (p.phase !== 'stroll' && p.phase !== 'day') return false; p.phase = 'dusk'; p.loop++; p.runStart = structuredClone(p.run); return true; }
// 해질녘이 끝남: 결과를 기록하고 결과 화면으로
export function endDusk(p, sim) {
  if (p.phase !== 'dusk' || !sim.over) return null; const won = sim.over.why === 'won';
  const r = { loop: p.loop, t: Math.round(sim.t), kills: sim.kills, rice: Math.round(sim.gained), saved: [...sim.savedNow], tower: Math.round(sim.fallT ?? sim.t), won };
  p.hist.push(r); if (won) { p.cleared = true; p.phase = 'ended'; } else { p.phase = 'result'; p.falls++; } p.live = {}; p.runStart = null; return r;
}
export function toNight(p) { if (p.phase !== 'result') return false; beginRunForNight(p); p.nightT = 0; p.phase = 'night'; return true; }
export function endNight(p, sim) { if (p.phase !== 'night' || !sim.over) return null; p.phase = 'day'; p.nightT = 0; const r = { why: sim.over.why, kills: sim.kills, rice: Math.round(sim.gained) }; return r; }
// 엔딩 뒤 다시 하기: 성장은 두고 저녁만 되돌린다
export function again(p) { if (p.phase !== 'ended') return false; p.phase = 'result'; return true; }
// 앱이 도중에 꺼졌다 켜졌을 때: 해질녘은 그 저녁의 시작부터(구한 기록은 남는다), 밤은 지나간 시간부터 잇는다
export function resume(p) { if (p.phase === 'dusk') { p.phase = p.loop <= 1 ? 'stroll' : 'day'; p.loop = Math.max(0, p.loop - 1); if (p.runStart) p.run = p.runStart; p.runStart = null; } return p; }
