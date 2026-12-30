// 사람 흉내를 내는 시뮬레이터. skill 0(서툼)~1(능숙). 화면 없이 처음부터 엔딩까지 돈다.
import { Sim } from '../game/src/core/sim.js'; import * as F from '../game/src/core/flow.js';
import { newProfile, rollCards, applyCard, buyTree, treeCost, buyWare, canBuyWare, wareCost, askState, acceptAsk, finishAsk, askOpen } from '../game/src/core/profile.js';
import { FRIENDS, TREE, WARES, ASKS, SLOTS, RESCUE, DISHES } from '../game/src/data/balance.js'; import { MARKET, TOWN } from '../game/src/data/world.js'; import { Rng } from '../game/src/core/rng.js';
const hyp = Math.hypot;
export function steer(S, tx, ty, skill, B) {
  const P = S.player; if ((B.think -= 1) <= 0) { B.think = Math.round(2 + (1 - skill) * 11);
    let ax = tx - P.x, ay = ty - P.y; const d = hyp(ax, ay) || 1, near = d < 30; ax /= d; ay /= d; if (near) { ax *= d / 30; ay *= d / 30; }
    let rx = 0, ry = 0, dang = 0; const R = 90 + 60 * skill;
    for (const f of S.foes) { if (f.F.still || f.asleep) continue; const dx = P.x - f.x, dy = P.y - f.y, q = hyp(dx, dy) - f.r; if (q < R) { const k = (1 - Math.max(0, q) / R) * (0.5 + f.dmg / 14); rx += dx / (q + f.r) * k; ry += dy / (q + f.r) * k; dang += k; } }
    for (const b of S.bolts) { const dx = P.x - b.x, dy = P.y - 14 - b.y, q = hyp(dx, dy); if (q < 100 && skill > 0.3) { const s = (b.vx * dy - b.vy * dx) > 0 ? 1 : -1; rx += -b.vy / 180 * s * skill; ry += b.vx / 180 * s * skill; } }
    for (const m of S.marks) { const dx = P.x - m.x, dy = P.y - m.y, q = hyp(dx, dy); if (q < m.r + 15) { rx += dx / (q + 1) * 3 * (0.3 + skill); ry += dy / (q + 1) * 3 * (0.3 + skill); } }
    const w = 0.55 + 0.75 * skill; let x = ax + rx * w, y = ay + ry * w;
    if (hyp(P.x - B.lx, P.y - B.ly) < 4 && d > 40) B.stuck = 7 + S.rng.int(5); B.lx = P.x; B.ly = P.y; if (B.stuck > 0) { B.stuck--; const s = B.side; [x, y] = [-y * s + x * 0.2, x * s + y * 0.2]; if (B.stuck === 0) B.side = -B.side; }
    const e = (1 - skill) * 0.5; x += S.rng.range(-e, e); y += S.rng.range(-e, e); const m = hyp(x, y); if (m > 1) { x /= m; y /= m; } S.input.mx = x; S.input.my = y; if (P.dashCd <= 0 && (dang > 2.2 && S.rng.next() < 0.3 + 0.6 * skill)) S.input.dash = true; }
}
const chooseCards = (p, S, rng, skill) => { while (p.run.pending > 0) { p.run.pending--; const c = rollCards(p, rng, SLOTS); const val = k => k.type === 'fuse' ? 100 : k.type === 'up' ? 20 + (DISHES[k.id] ? 8 : 0) + p.run.weapons.find(w => w.id === k.id).lv : k.type === 'new' ? (p.run.weapons.length < 3 ? 22 : 12) : ({ c_dmg: 16, c_haste: 15, c_area: 13, c_hp: 14, c_regen: 13, c_crit: 11, c_speed: 10, c_magnet: 9 })[k.id] || 0; const pick = rng.next() < 0.35 + 0.65 * skill ? c.sort((a, b) => val(b) - val(a))[0] : rng.pick(c); applyCard(p, pick); S.refresh(); } };
const W = { t_atk: 1, t_hp: 0.9, t_speed: 0.8, t_regen: 0.7, t_crit: 0.7, t_magnet: 0.6, t_hand: 0.6, t_dash: 0.5, t_greed: 0.8, t_night: 0.7, t_start: 0.9, t_reroll: 0.2 };
export function shop(p, rng, skill) { for (;;) { const o = Object.keys(TREE).filter(i => treeCost(p, i) <= p.rice).sort((a, b) => treeCost(p, a) / W[a] - treeCost(p, b) / W[b]); if (!o.length) break; buyTree(p, rng.next() < 0.3 + 0.7 * skill ? o[0] : rng.pick(o)); } }
const TOWNORDER = ['bori', 'garam', 'manbok', 'eungyeol', 'harin', 'maru', 'sora'];
export function playDusk(p, skill, rng, max = 1200) {
  const S = new Sim(p, 'dusk'), B = { think: 0, stuck: 0, side: 1, lx: 0, ly: 0 }; let goal = null, tries = {};
  while (!S.over && S.clock < max) {
    const P = S.player; let tx = TOWN.safe.x, ty = TOWN.safe.y - 60; const hpf = P.hp / P.maxHp;
    if (S.phase === 'maw') { const m = S.maw, a = Math.atan2(P.y - m.y, P.x - m.x) + 0.5; tx = m.x + Math.cos(a) * 270; ty = m.y + Math.sin(a) * 230; }
    else if (S.chain.length && (S.phase === 'descent' || S.chain.length >= (skill > 0.6 && hpf > 0.6 ? 2 : 1) || hpf < 0.5)) { }
    else { const live = TOWNORDER.map(i => S.people[i]).filter(q => !['safe', 'lost', 'enter', 'run', 'follow'].includes(q.state));
      if (live.length) { const s = q => hyp(q.x - P.x, q.y - P.y) / 170 + TOWNORDER.indexOf(q.id) * 14 - (q.state === 'down' || q.state === 'ready' ? 60 : 0) + (q.id === goal ? -12 : 0); live.sort((a, b) => s(a) - s(b)); goal = live[0].id; tx = live[0].x; ty = live[0].y + 24; if (RESCUE[goal].kind === 'hold' || RESCUE[goal].kind === 'clear') { tx += Math.cos(S.clock * 1.2) * 110; ty += 40 + Math.sin(S.clock * 1.2) * 90; } if (RESCUE[goal].kind === 'elite' && live[0].state === 'sing') { const f = S.foes.find(f => f.guard === goal); if (f) { const a = Math.atan2(P.y - f.y, P.x - f.x) + 0.4; tx = f.x + Math.cos(a) * 150; ty = f.y + Math.sin(a) * 150; } } if (RESCUE[goal].kind === 'break' && live[0].state === 'trapped') { ty += 40; } if (live[0].state === 'chase' && hyp(tx - P.x, ty - P.y) < 200 && P.dashCd <= 0) { P.face = Math.atan2(ty - P.y, tx - P.x); S.input.dash = true; } }
      else if (S.tower.alive) { if (S.chain.length === 0 && FRIENDS.every(i => p.live[i])) { tx = TOWN.tower.x; ty = TOWN.tower.y + 40; } }
      else { tx = 1200 + Math.cos(S.clock * 0.5) * 300; ty = 1650 + Math.sin(S.clock * 0.5) * 200; } }
    steer(S, tx, ty, skill, B); S.step(1 / 30); if (p.run.pending) chooseCards(p, S, rng, skill);
  }
  return S;
}
export function playNight(p, skill, rng) {
  shop(p, rng, skill); const S = new Sim(p, 'night'), B = { think: 0, stuck: 0, side: 1, lx: 0, ly: 0 }; let ring = 0;
  const visit = () => { let n = 0; for (const nid in ASKS) { if (askState(p, nid) === 'new' && askOpen(p, nid) && (nid !== 'n_seul' || p.loop > 3)) { acceptAsk(p, nid); n++; } if (askState(p, nid) === 'ready') { finishAsk(p, nid); n++; } } S.setupAsks(); if (rng.next() < 0.4 + skill * 0.5) for (const nid in WARES) if (canBuyWare(p, nid) === 'ok' && wareCost(p, nid) < p.rice * 0.35) buyWare(p, nid); shop(p, rng, skill); S.refresh(); S.shopT = (S.shopT || 0) + 20; };
  visit(); let back = false; const pow = () => S.stats.dmg * p.run.weapons.reduce((a, w) => a + w.lv * (DISHES[w.id] ? 2.6 : 1), 0);
  while (!S.over) {
    const P = S.player, C = MARKET.center, hpf = P.hp / P.maxHp; let tx, ty; ring = pow() > 34 ? 2 : pow() > 11 ? 1 : 0; if (S.t < 20) ring = Math.min(ring, 1);
    if (hpf < 0.35 - 0.1 * skill) back = true; if (hpf > 0.9) back = false; const ready = Object.keys(ASKS).some(n => askState(p, n) === 'ready');
    if (back || (ready && S.len - S.t > 20)) { tx = C.x; ty = C.y + 60; if (S.quiet && ready) visit(); }
    else { const it = S.items.filter(o => S.ringAt(o.x, o.y) <= ring).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0], el = S.foes.find(f => f.ask && pow() > ({ mothking: 20, golemking: 40, boss_moon: 60 })[f.kind]); if (el) { const a = Math.atan2(P.y - el.y, P.x - el.x) + 0.45; tx = el.x + Math.cos(a) * 170; ty = el.y + Math.sin(a) * 170; } else if (it) { tx = it.x; ty = it.y; } else { const r = [460, 770, 1050][ring], a = S.clock * 60 / r * 2.2; tx = C.x + Math.cos(a) * r; ty = C.y + Math.sin(a) * r; } const pk = S.picks.find(q => hyp(q.x - P.x, q.y - P.y) < 200); if (pk && !el && rng.next() < 0.7) { tx = pk.x; ty = pk.y; } }
    steer(S, tx, ty, skill, B); S.step(1 / 30); if (p.run.pending) chooseCards(p, S, rng, skill);
  }
  return S;
}
export function playAll(seed, skill, maxLoop = 40, log) {
  const p = newProfile(seed), rng = new Rng(seed * 17 + 5); p.phase = 'day'; let real = 0;
  while (p.loop < maxLoop) {
    F.toDusk(p); const S = playDusk(p, skill, rng); if (!S.over) S.end('dead'); const r = F.endDusk(p, S); real += S.clock; const d = { lv: p.run.level, w: p.run.weapons.map(w => w.id + w.lv).join(' ') };
    let N = null; if (!r.won) { F.toNight(p); N = playNight(p, skill, rng); F.endNight(p, N); real += N.clock; }
    log?.({ ...r, clock: S.clock, ...d, phase: S.phase, mawHp: S.maw ? S.maw.hp / S.maw.max : null, night: N && { why: N.over.why, clock: N.clock, lv: p.run.level, rice: N.gained, w: p.run.weapons.map(w => w.id + w.lv).join(' ') }, helped: Object.keys(p.helped).length, hp: S.player.maxHp, resc: Object.keys(p.rescued).length });
    if (r.won) return { won: true, loops: p.loop, real, p };
  }
  return { won: false, loops: p.loop, real, p };
}
if (process.argv[1]?.endsWith('bot.mjs') && process.argv[2] !== 'worker') {
  const n = +(process.argv[2] || 0); if (!n) playAll(+(process.argv[3] || 1), +(process.argv[4] || 0.6), 25, o => console.log(`#${o.loop} ${o.phase} t${o.t} 탑${o.tower} k${o.kills} hp${o.hp | 0} 새로[${o.saved.filter(x => 1).length}] 누적${o.resc} 도움${o.helped} maw${o.mawHp?.toFixed(2) ?? '-'} | ${o.w} || 밤 ${o.night?.why} ${o.night?.clock | 0}s lv${o.night?.lv} 쌀${o.night?.rice | 0} ${o.night?.w}`));
  else {
    // 실력 넷 x 시드 n개를 일꾼 프로세스로 나눠 돌린다
    const { fork } = await import('node:child_process'), os = await import('node:os'); const jobs = []; for (const sk of [0.15, 0.4, 0.65, 0.9]) for (let i = 1; i <= n; i++) jobs.push([sk, i]);
    const out = [], T0 = Date.now(); const run = () => new Promise(r => { const c = fork(process.argv[1], ['worker']); const next = () => { const j = jobs.shift(); if (j) c.send(j); else { c.kill(); r(); } }; c.on('message', m => { if (m !== 'up') { out.push(m); process.stderr.write(`${m.sk}/${m.i} ${m.won ? '완주' : '실패'} ${m.loops}회 ${(m.real / 60).toFixed(0)}분 ${((Date.now() - T0) / 1000).toFixed(0)}s\n`); } next(); }); });
    await Promise.all(Array.from({ length: Math.max(2, Math.min(10, os.cpus().length - 6)) }, run));
    for (const sk of [0.15, 0.4, 0.65, 0.9]) { const a = out.filter(o => o.sk === sk), L = a.filter(x => x.won).map(x => x.loops).sort((x, y) => x - y), m = v => v.sort((x, y) => x - y)[v.length >> 1];
      console.log(`실력 ${sk}: 완주 ${L.length}/${n} 회차 ${L[0]}~${L[L.length >> 1]}~${L.at(-1)} 전투 ${m(a.map(x => x.real / 60)).toFixed(0)}분 | 회차별 누적구출 ${Array.from({ length: 12 }, (_, i) => m(a.map(x => x.tr[i]?.resc ?? 8))).join(' ')} | 밤 레벨 ${Array.from({ length: 10 }, (_, i) => m(a.map(x => x.tr[i]?.nlv ?? 99))).join(' ')} | 밤 쌀 ${Array.from({ length: 10 }, (_, i) => m(a.map(x => x.tr[i]?.rice ?? 9999)) | 0).join(' ')} | 해질녘초 ${Array.from({ length: 10 }, (_, i) => m(a.map(x => x.tr[i]?.t ?? 0)) | 0).join(' ')}`); }
  }
}
if (process.argv[2] === 'worker') { process.on('message', ([sk, i]) => { const tr = [], r = playAll(i, sk, 18, o => tr.push({ resc: o.resc, nlv: o.night?.lv, rice: o.night?.rice, t: o.t, nd: o.night?.why })); process.send({ sk, i, won: r.won, loops: r.loops, real: r.real, tr }); }); process.send('up'); }
