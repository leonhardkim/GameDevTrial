// 사람 흉내를 내는 시뮬레이터. skill 0(서툼)~1(능숙). 화면 없이 처음부터 엔딩까지 돈다.
import { Sim } from '../game/src/core/sim.js'; import * as F from '../game/src/core/flow.js';
import { newProfile, rollCards, applyCard, buyTree, treeCost, buyWare, canBuyWare, wareCost, askState, acceptAsk, finishAsk, askOpen } from '../game/src/core/profile.js';
import { FRIENDS, TREE, WARES, ASKS, SLOTS, RESCUE, DISHES } from '../game/src/data/balance.js'; import { MARKET, TOWN } from '../game/src/data/world.js'; import { steer, newBrain, duskGoal, nightGoal } from '../game/debug/brain.js'; import { Rng } from '../game/src/core/rng.js';
const chooseCards = (p, S, rng, skill) => { while (p.run.pending > 0) { p.run.pending--; const c = rollCards(p, rng, SLOTS); const val = k => k.type === 'fuse' ? 100 : k.type === 'up' ? 20 + (DISHES[k.id] ? 8 : 0) + p.run.weapons.find(w => w.id === k.id).lv : k.type === 'new' ? (p.run.weapons.length < 3 ? 22 : 12) : ({ c_dmg: 16, c_haste: 15, c_area: 13, c_hp: 14, c_regen: 13, c_crit: 11, c_speed: 10, c_magnet: 9 })[k.id] || 0; const pick = !process.env.BOT_RANDOM && rng.next() < 0.35 + 0.65 * skill ? c.sort((a, b) => val(b) - val(a))[0] : rng.pick(c); applyCard(p, pick); S.refresh(); } };
const W = { t_atk: 1, t_hp: 0.9, t_speed: 0.8, t_regen: 0.7, t_crit: 0.7, t_magnet: 0.6, t_hand: 0.6, t_dash: 0.5, t_greed: 0.8, t_night: 0.7, t_start: 0.9, t_reroll: 0.2 };
export function shop(p, rng, skill) { for (;;) { const o = Object.keys(TREE).filter(i => treeCost(p, i) <= p.rice).sort((a, b) => treeCost(p, a) / W[a] - treeCost(p, b) / W[b]); if (!o.length) break; buyTree(p, !process.env.BOT_RANDOM && rng.next() < 0.3 + 0.7 * skill ? o[0] : rng.pick(o)); } }
export function playDusk(p, skill, rng, max = 1200) {
  const S = new Sim(p, 'dusk'), B = newBrain();
  while (!S.over && S.clock < max) {
    const [tx, ty] = duskGoal(S, p, skill, B);
    steer(S, tx, ty, skill, B); S.step(1 / 30); if (p.run.pending) chooseCards(p, S, rng, skill);
  }
  return S;
}
export function playNight(p, skill, rng) {
  shop(p, rng, skill); const S = new Sim(p, 'night'), B = newBrain();
  const visit = () => { let n = 0; for (const nid in ASKS) { if (askState(p, nid) === 'new' && askOpen(p, nid) && (nid !== 'n_seul' || p.loop > 3)) { acceptAsk(p, nid); n++; } if (askState(p, nid) === 'ready') { finishAsk(p, nid); n++; } } S.setupAsks(); if (rng.next() < 0.4 + skill * 0.5) for (const nid in WARES) if (canBuyWare(p, nid) === 'ok' && wareCost(p, nid) < p.rice * 0.35) buyWare(p, nid); shop(p, rng, skill); S.refresh(); S.shopT = (S.shopT || 0) + 20; };
  B.visit = visit; visit();
  while (!S.over) {
    const [tx, ty] = nightGoal(S, p, skill, B);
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
    const { fork } = await import('node:child_process'), os = await import('node:os'); const jobs = []; for (const sk of (process.env.BOT_SKILLS || '0.15,0.4,0.65,0.9').split(',').map(Number)) for (let i = 1; i <= n; i++) jobs.push([sk, i]);
    const out = [], T0 = Date.now(); const run = () => new Promise(r => { const c = fork(process.argv[1], ['worker']); const next = () => { const j = jobs.shift(); if (j) c.send(j); else { c.kill(); r(); } }; c.on('message', m => { if (m !== 'up') { out.push(m); process.stderr.write(`${m.sk}/${m.i} ${m.won ? '완주' : '실패'} ${m.loops}회 ${(m.real / 60).toFixed(0)}분 ${((Date.now() - T0) / 1000).toFixed(0)}s\n`); } next(); }); });
    await Promise.all(Array.from({ length: Math.max(2, Math.min(10, os.cpus().length - 6)) }, run));
    for (const sk of [...new Set(out.map(o => o.sk))].sort()) { const a = out.filter(o => o.sk === sk), L = a.filter(x => x.won).map(x => x.loops).sort((x, y) => x - y), m = v => v.sort((x, y) => x - y)[v.length >> 1];
      console.log(`실력 ${sk}: 완주 ${L.length}/${n} 회차 ${L[0]}~${L[L.length >> 1]}~${L.at(-1)} 전투 ${m(a.map(x => x.real / 60)).toFixed(0)}분 | 회차별 누적구출 ${Array.from({ length: 12 }, (_, i) => m(a.map(x => x.tr[i]?.resc ?? 8))).join(' ')} | 밤 레벨 ${Array.from({ length: 10 }, (_, i) => m(a.map(x => x.tr[i]?.nlv ?? 99))).join(' ')} | 밤 쌀 ${Array.from({ length: 10 }, (_, i) => m(a.map(x => x.tr[i]?.rice ?? 9999)) | 0).join(' ')} | 해질녘초 ${Array.from({ length: 10 }, (_, i) => m(a.map(x => x.tr[i]?.t ?? 0)) | 0).join(' ')}`); }
  }
}
if (process.argv[2] === 'worker') { process.on('message', ([sk, i]) => { const tr = [], r = playAll(i, sk, 18, o => tr.push({ resc: o.resc, nlv: o.night?.lv, rice: o.night?.rice, t: o.t, nd: o.night?.why })); process.send({ sk, i, won: r.won, loops: r.loops, real: r.real, tr }); }); process.send('up'); }
