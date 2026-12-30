// 사람 흉내: 어디로 갈지와 어떻게 피할지. 시뮬레이터(tools/bot.mjs)와 화면 자동 플레이(autoplay.js)가 함께 쓴다.
import { askState } from '../src/core/profile.js'; import { FRIENDS, ASKS, RESCUE, DISHES } from '../src/data/balance.js'; import { MARKET, TOWN } from '../src/data/world.js';
const hyp = Math.hypot;
export function steer(S, tx, ty, skill, B) {
  const P = S.player; if ((B.think -= 1) <= 0) { B.think = Math.round(2 + (1 - skill) * 11);
    let ax = tx - P.x, ay = ty - P.y; const d = hyp(ax, ay) || 1, near = d < 30; ax /= d; ay /= d; if (near) { ax *= d / 30; ay *= d / 30; }
    let rx = 0, ry = 0, dang = 0; const R = 95 + 25 * skill;
    for (const f of S.foes) { if (f.F.still || f.asleep) continue; const dx = P.x - f.x, dy = P.y - f.y, q = hyp(dx, dy) - f.r; if (q < R) { const k = (1 - Math.max(0, q) / R) * (0.5 + f.dmg / 14); rx += dx / (q + f.r) * k; ry += dy / (q + f.r) * k; dang += k; } }
    for (const b of S.bolts) { const dx = P.x - b.x, dy = P.y - 14 - b.y, q = hyp(dx, dy); if (q < 100 && skill > 0.3) { const s = (b.vx * dy - b.vy * dx) > 0 ? 1 : -1; rx += -b.vy / 180 * s * skill; ry += b.vx / 180 * s * skill; } }
    for (const m of S.marks) { const dx = P.x - m.x, dy = P.y - m.y, q = hyp(dx, dy); if (q < m.r + 15) { rx += dx / (q + 1) * 3 * (0.3 + skill); ry += dy / (q + 1) * 3 * (0.3 + skill); } }
    const w = 0.8 + 0.15 * skill; let x = ax + rx * w, y = ay + ry * w;
    if (hyp(P.x - B.lx, P.y - B.ly) < 4 && d > 40) B.stuck = 7 + S.rng.int(5); B.lx = P.x; B.ly = P.y; if (B.stuck > 0) { B.stuck--; const s = B.side; [x, y] = [-y * s + x * 0.2, x * s + y * 0.2]; if (B.stuck === 0) B.side = -B.side; }
    const e = (1 - skill) * 0.5; x += S.rng.range(-e, e); y += S.rng.range(-e, e); const m = hyp(x, y); if (m > 1) { x /= m; y /= m; } S.input.mx = x; S.input.my = y; if (P.dashCd <= 0 && (dang > 2.2 && S.rng.next() < 0.3 + 0.6 * skill)) S.input.dash = true; }
}
const TOWNORDER = ['bori', 'garam', 'manbok', 'eungyeol', 'harin', 'maru', 'sora'];
export const newBrain = () => ({ think: 0, stuck: 0, side: 1, lx: 0, ly: 0, goal: null, back: false, ring: 0 });
export function duskGoal(S, p, skill, B) {
    const P = S.player; let tx = TOWN.safe.x, ty = TOWN.safe.y - 60; const hpf = P.hp / P.maxHp;
    if (S.phase === 'maw') { const m = S.maw, a = Math.atan2(P.y - m.y, P.x - m.x) + 0.5; tx = m.x + Math.cos(a) * 270; ty = m.y + Math.sin(a) * 230; }
    else if (S.chain.length && (S.phase === 'descent' || S.chain.length >= (skill > 0.6 && hpf > 0.6 ? 2 : 1) || hpf < 0.5)) { }
    else { const live = TOWNORDER.map(i => S.people[i]).filter(q => !['safe', 'lost', 'enter', 'run', 'follow'].includes(q.state));
      if (live.length) { const s = q => hyp(q.x - P.x, q.y - P.y) / 170 + TOWNORDER.indexOf(q.id) * 14 - (q.state === 'down' || q.state === 'ready' ? 60 : 0) + (q.id === B.goal ? -12 : 0); live.sort((a, b) => s(a) - s(b)); B.goal = live[0].id; tx = live[0].x; ty = live[0].y + 24; if (RESCUE[B.goal].kind === 'hold' || RESCUE[B.goal].kind === 'clear') { tx += Math.cos(S.clock * 1.2) * 110; ty += 40 + Math.sin(S.clock * 1.2) * 90; } if (RESCUE[B.goal].kind === 'elite' && live[0].state === 'sing') { const f = S.foes.find(f => f.guard === B.goal); if (f) { const a = Math.atan2(P.y - f.y, P.x - f.x) + 0.4; tx = f.x + Math.cos(a) * 150; ty = f.y + Math.sin(a) * 150; } } if (RESCUE[B.goal].kind === 'break' && live[0].state === 'trapped') { ty += 40; } if (live[0].state === 'chase' && hyp(tx - P.x, ty - P.y) < 200 && P.dashCd <= 0) { P.face = Math.atan2(ty - P.y, tx - P.x); S.input.dash = true; } }
      else if (S.tower.alive) { if (S.chain.length === 0 && FRIENDS.every(i => p.live[i])) { tx = TOWN.tower.x; ty = TOWN.tower.y + 40; } }
      else { tx = 1200 + Math.cos(S.clock * 0.5) * 300; ty = 1650 + Math.sin(S.clock * 0.5) * 200; } }
  return [tx, ty];
}
export function nightGoal(S, p, skill, B) {
    const pow = () => S.stats.dmg * p.run.weapons.reduce((a, w) => a + w.lv * (DISHES[w.id] ? 2.6 : 1), 0);
    const P = S.player, C = MARKET.center, hpf = P.hp / P.maxHp; let tx, ty; B.ring = pow() > 34 ? 2 : pow() > 11 ? 1 : 0; if (S.t < 20) B.ring = Math.min(B.ring, 1);
    if (hpf < 0.35 - 0.1 * skill) B.back = true; if (hpf > 0.9) B.back = false; const ready = Object.keys(ASKS).some(n => askState(p, n) === 'ready');
    if (B.back || (ready && S.len - S.t > 20)) { tx = C.x; ty = C.y + 60; if (S.quiet && ready) B.visit?.(); }
    else { const it = S.items.filter(o => S.ringAt(o.x, o.y) <= B.ring).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0], el = S.foes.find(f => f.ask && pow() > ({ mothking: 20, golemking: 40, boss_moon: 60 })[f.kind]); if (el) { const a = Math.atan2(P.y - el.y, P.x - el.x) + 0.45; tx = el.x + Math.cos(a) * 170; ty = el.y + Math.sin(a) * 170; } else if (it) { tx = it.x; ty = it.y; } else { const r = [460, 770, 1050][B.ring], a = S.clock * 60 / r * 2.2; tx = C.x + Math.cos(a) * r; ty = C.y + Math.sin(a) * r; } const pk = S.picks.find(q => hyp(q.x - P.x, q.y - P.y) < 200); if (pk && !el && S.rng.next() < 0.7) { tx = pk.x; ty = pk.y; } }
  return [tx, ty];
}
