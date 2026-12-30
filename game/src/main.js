import { Sim, DT } from './core/sim.js'; import * as F from './core/flow.js'; import * as P from './core/profile.js'; import { SaveStore } from './core/save.js'; import { pickScene } from './core/scenepick.js'; import { Rng } from './core/rng.js';
import { SCENES, BARKS, NAMES } from './data/scenes.js'; import { EVERYONE, FRIENDS, SLOTS, SUPPORT, ASKS, DISHES, WARES, GRIT } from './data/balance.js';
import * as Art from './view/art.js'; import { View, short } from './view/render.js'; import { Input } from './view/input.js'; import * as UI from './view/ui.js'; import { audio } from './audio/audio.js';
const { el, btn, icon, $ } = UI, H = window.AndroidHost;

// ── 저장과 설정
const io = H ? { load: k => H.load(k), save: (k, t) => H.save(k, t) } : { load: k => localStorage.getItem('dinner_' + k), save: (k, t) => { localStorage.setItem('dinner_' + k, t); return true; } };
const store = new SaveStore(io), DEF = { master: 0.8, music: 0.7, sfx: 0.8, textSpeed: 2, font: 1, auto: false, numbers: true, shake: true, flash: true, haptic: true, lite: false };
let S = { ...DEF }; try { const o = JSON.parse(io.load('settings') || '{}'); for (const k in DEF) if (typeof o[k] === typeof DEF[k] && (typeof o[k] !== 'number' || Number.isFinite(o[k]))) S[k] = o[k]; } catch { }
const saveSettings = () => { document.documentElement.style.setProperty('--fs', 16 * S.font + 'px'); audio.setVolumes(S); try { io.save('settings', JSON.stringify(S)); } catch { } };
let saveBad = false; const save = () => { if (G.p) { const ok = store.save(G.p); if (!ok && !saveBad) UI.toast('저장하지 못했어요. 저장 공간을 확인해 주세요', 4000); saveBad = !ok; } };
const buzz = k => { if (S.haptic) try { H ? H.haptic(k) : navigator.vibrate?.({ light: 8, medium: 22, heavy: 45 }[k] || 10); } catch { } };

export const G = { p: null, sim: null, view: null, paused: 0, speed: 1, S, save, io, store };
class Quit extends Error { } let token = 0;
const view = G.view = new View($('#world'), S), input = G.input = new Input($('#world'), $('#stick')), hud = $('#hud');
addEventListener('resize', () => view.resize()); addEventListener('contextmenu', e => e.preventDefault());

// ── 한 판 돌리기
let runEnd = null, hidden = false, last = performance.now(), acc = 0, slow = 0, lastPick = 0;
function frame(now) {
  requestAnimationFrame(frame); const real = (now - last) / 1000; let dt = Math.min(0.1, real); last = now; if (hidden) return; if (real < 1) adapt(real); const sim = G.sim; if (warming && (G.scene2d || G.paused)) warming = !Art.warmStep(5); if (G.scene2d) { G.scene2d(dt); return; } if (!sim) return;
  input.enable(!G.paused && !!runEnd); const I = input.poll();
  if (!G.paused && runEnd) {
    acc += dt * G.speed * (slow > 0 ? 0.35 : 1); slow -= dt; sim.input.mx = I.mx; sim.input.my = I.my; if (I.dash) sim.input.dash = true; if (I.ok) G.onOk?.(); let n = 0;
    while (acc >= DT && n++ < 6 * G.speed && !G.paused) { acc -= DT; sim.step(); if (sim.events.length) { view.react(sim.events); for (const e of [...sim.events]) onEvent(e, sim); } if (sim.over) { const f = runEnd; runEnd = null; f(sim.over); break; } } if (n >= 6 * G.speed) acc = 0;
  }
  view.update(dt, G.paused); view.draw(); hudTick(sim, dt);
}
// 느린 기기는 해상도를 두 단계까지 낮춘다. 프레임 수가 아니라 느렸던 시간으로 잰다
let slowFor = 0; function adapt(real) { if ((view.lowres || 1) <= 0.55) return; slowFor = Math.max(0, slowFor + (real > 1 / 36 ? real : -real)); if (slowFor > 3) { slowFor = 0; view.lowres = view.lowres ? 0.55 : 0.75; view.resize(); } }
let warming = true; Art.warm({ people: ['dodam', ...EVERYONE], enemies: ['crumb', 'runner', 'lump', 'spitter', 'wisp', 'moth', 'shell', 'golem', 'gnaw'] });   // 표지와 대화 동안 그림을 미리 구워 전투 중 끊김을 막는다
const guard = t => { if (t !== token) throw new Quit(); };
async function runSim(sim) { const t = token; G.sim = sim; view.attach(sim); buildHud(sim); acc = 0; last = performance.now(); const o = await new Promise(r => { runEnd = r; }); guard(t); return o; }
const endRun = v => { const f = runEnd; runEnd = null; f?.(v); };
async function scene(trigger, hooks) { const s = pickScene(SCENES, G.p, trigger); if (!s) return false; const t = token; G.paused++; try { await UI.talk(s, G.p, S, { saveSettings, ...hooks }); } finally { G.paused = Math.max(0, G.paused - 1); } guard(t); return true; }
// 진행 중에 끼어드는 일(장면, 레벨업)은 차례로
let chain = Promise.resolve(); const during = f => { const t = token; G.paused++; chain = chain.then(async () => { if (t === token) await f(); }).catch(e => { if (!(e instanceof Quit)) console.error(e); }).finally(() => { if (t === token) G.paused = Math.max(0, G.paused - 1); }); return chain; };
const has = tr => !!pickScene(SCENES, G.p, tr); const cut = (tr, h) => has(tr) ? during(() => scene(tr, h)) : null;

function onEvent(e, sim) {
  const pan = e.x !== undefined ? Math.max(-0.8, Math.min(0.8, (e.x - sim.player.x) / 500)) : 0, p = G.p;
  switch (e.type) {
    case 'hit': if (!e.dot) audio.play(e.crit ? 'crit' : 'hit', { vol: 0.6, pan }); break;
    case 'kill': audio.play(e.elite ? 'bigkill' : 'kill', { pan }); if (e.elite) { buzz('medium'); slow = Math.max(slow, 0.18); } break;
    case 'phurt': audio.play('hurt'); buzz('medium'); break; case 'dash': audio.play('dash'); break; case 'pick': audio.play('pick'); break; case 'heal': case 'wind': audio.play('heal'); if (e.type === 'wind') UI.toast('하린이 붙잡아 일으켰다'); break;
    case 'level': audio.play('level'); during(async () => { if (p.run.pending > 0) { await UI.levelUp(p, sim.rng, SLOTS); sim.refresh(); weapons(sim); } }); break;
    case 'grab': audio.play('grab'); buzz('light'); if (sim.mode === 'dusk' && e.first && e.id !== 'seul') cut('rescue_start:' + e.id); break;
    case 'bump': case 'trip': audio.play('trip'); buzz('medium'); break; case 'lost': audio.play('die', { vol: 0.4 }); UI.toast(`${NAMES[e.id]}, 놓쳤다`); break;
    case 'safe': if (e.first) { (G.newly ||= []).push(e.id); audio.play('rescue'); buzz('heavy'); save(); if (e.id !== 'seul') { UI.toast(`${NAMES[e.id]} 자리가 찼다 · ${SUPPORT[e.id].name}`, 3200); cut('rescue_done:' + e.id); } } else { audio.play('safe', { vol: 0.7 }); cut('first_run_to_shelter'); } audio.music(P.savedCount(p) >= 4 && sim.phase === 'raid' ? 'dusk2' : sim.phase === 'maw' ? 'maw' : duskSong()); break;
    case 'ready': audio.play('ready'); break; case 'board': audio.play('bus'); cut('rescue_start:eungyeol'); break; case 'buspass': audio.play('bus', { vol: 0.7 }); break; case 'support': if (e.id === 'manbok') audio.play('net'); if (e.id === 'seul') audio.play('bell'); break;
    case 'boom': case 'slam': audio.play('boss', { vol: 0.35, pan }); break; case 'spit': audio.play('net', { vol: 0.25 }); break; case 'break': audio.play('bigkill'); break;
    case 'crack': audio.play('crack'); audio.music(P.savedCount(p) >= 4 ? 'dusk2' : 'dusk'); break;
    case 'towerlow': UI.toast('종탑이 흔들린다'); audio.play('bell', { pitch: 0.94 }); break; case 'towerfall': audio.play('towerfall'); buzz('heavy'); audio.intensity(1); cut('seul_fall'); break; case 'towerhold': cut('tower_hold'); break;
    case 'elite': audio.play('roar', { vol: 0.6 }); break;
    case 'seulrefuse': cut('seul_refuse'); break; case 'seulgo': cut('seul_go', { line: t => { if (t.includes('줄을 놓았다')) audio.play('bell'); } }); break;
    case 'maw': audio.play('boss'); audio.music('maw'); audio.intensity(0.6); cut('maw'); break; case 'mawhalf': audio.intensity(1); cut('maw_half'); break; case 'pull': audio.play('roar'); break;
    case 'item': audio.play('xp', { pitch: 1 + e.n * 0.08 }); UI.toast(`${ASKS[e.id].label} ${e.n} / ${e.of}`); save(); break; case 'askready': audio.play('ready'); UI.toast(`${NAMES[e.id]}에게 돌아가자`, 3000); save(); break;
    case 'dawnsoon': UI.toast('달이 진다'); audio.play('dawn', { vol: 0.6 }); break;
    case 'over': if (e.why === 'dead') { audio.play('die'); buzz('heavy'); } break;
  }
}
const duskSong = () => P.savedCount(G.p) >= 4 ? 'dusk2' : 'dusk';

// ── HUD
let HU = {};
function buildHud(sim) {
  hud.replaceChildren(); HU = { sim, t: 0 }; const top = el('div', 'top'), g = el('div', 'gauge'), row = el('div', 'row'); top.append(g); g.append(row);
  if (sim.mode === 'dusk') { row.append(icon('bell', 28)); HU.m = el('div', 'meter bell'); HU.mi = el('i'); HU.m.append(HU.mi); HU.n = el('span', 'num'); row.append(HU.m, HU.n); }
  if (sim.mode === 'night') { row.append(icon('moon', 28)); HU.m = el('div', 'meter moon'); HU.mi = el('i'); HU.m.append(HU.mi); HU.n = el('span', 'num'); row.append(HU.m, HU.n); }
  if (sim.mode !== 'stroll') { const x = el('div', 'meter xp'); HU.x = el('i'); x.append(HU.x); g.append(x); }
  if (sim.mode !== 'night') { const s = el('div', 'seats'); HU.s = {}; for (const id of EVERYONE) { const q = el('div', 'seat'); q.append(UI.face(id, 34)); s.append(q); HU.s[id] = q; } g.append(s); } else { const r = el('div', 'rice num'); r.append(icon('rice', 24)); HU.r = el('span'); r.append(HU.r); r.style.marginTop = '6px'; g.append(r); }
  const pb = el('button', 'sq'); pb.append(icon('pause', 28)); pb.setAttribute('aria-label', '멈춤'); pb.onclick = () => pauseGame(); top.append(pb); hud.append(top);
  if (sim.mode !== 'stroll') { HU.w = el('div', 'weps'); hud.append(HU.w); weapons(sim); const d = HU.d = el('button'); d.id = 'dash'; d.setAttribute('aria-label', '대시'); d.append(icon('dash', 52)); d.addEventListener('pointerdown', e => { e.preventDefault(); input.dash = true; }); hud.append(d); }
  const tk = HU.k = el('button'); tk.id = 'talk'; tk.onclick = () => G.onOk?.(); hud.append(tk); if (sim.mode === 'stroll' && !G.p.flags.moved) { HU.h = el('div', 'hint', '<i></i>'); hud.append(HU.h); }
}
function weapons(sim) { if (!HU.w) return; HU.w.replaceChildren(); for (const w of sim.run.weapons) { const q = el('div', 'wep' + (DISHES[w.id] ? ' dish' : ''), ''); q.append(icon(w.id, 32), el('b', '', w.lv)); HU.w.append(q); } }
function hudTick(sim, dt) {
  if (HU.sim !== sim || (HU.t -= dt) > 0) return; HU.t = 0.1; const p = G.p;
  if (HU.h && input.used) { HU.h.remove(); HU.h = null; p.flags.moved = true; }
  if (sim.mode === 'dusk') { if (sim.phase === 'maw' && sim.maw) { HU.m.className = 'meter boss'; HU.mi.style.transform = `scaleX(${Math.max(0, sim.maw.hp / sim.maw.max)})`; HU.n.textContent = short(Math.max(0, sim.maw.hp)); } else { const k = sim.tower.alive ? sim.tower.left / sim.tower.max : 0; HU.m.classList.toggle('low', k < 0.3); HU.mi.style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; HU.n.textContent = sim.phase === 'descent' ? '내려가자' : sim.tower.alive ? Math.ceil(sim.tower.left) : '무너졌다'; }
    for (const id in HU.s) { const q = sim.people[id].state; HU.s[id].className = 'seat ' + (p.live?.[id] ? 'safe' : q === 'lost' ? 'lost' : q === 'follow' ? 'hold live' : 'live'); } if (!sim.tower.alive) audio.intensity(1); else audio.intensity(Math.min(1, 0.25 + sim.foes.length / 120)); }
  else if (sim.mode === 'night') { const k = 1 - sim.t / sim.len, s = Math.max(0, Math.ceil(sim.len - sim.t)); HU.mi.style.transform = `scaleX(${k})`; HU.n.textContent = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; HU.r.textContent = short(p.rice); const q = sim.quiet; if (q !== HU.q) { HU.q = q; audio.music(q ? 'market' : 'night'); } audio.intensity(Math.min(1, 0.2 + sim.foes.length / 110)); }
  else for (const id in HU.s) HU.s[id].className = 'seat ' + (p.invited[id] ? 'live' : '');
  if (HU.x) HU.x.style.transform = `scaleX(${Math.min(1, sim.run.xp / xpNeed_(sim.run.level))})`; HU.d?.classList.toggle('cd', sim.player.dashCd > 0);
  const n = sim.near, show = n && !G.paused && G.canTalk?.(n); HU.k.classList.toggle('on', !!show); if (show && HU.kn !== n) { HU.kn = n; HU.k.replaceChildren(UI.face(n, 36), el('span', '', '말 걸기')); HU.k.firstChild.style.borderRadius = '50%'; } if (!show) HU.kn = null;
}
import { xpNeed as xpNeed_ } from './data/balance.js';

// ── 멈춤, 뒤로가기, 수명 주기
let pausing = false;
async function pauseGame() { if (pausing || !G.sim || !runEnd || UI.root.children.length) return; pausing = true; G.paused++; audio.play('page'); const t = token; const m = G.sim.mode; const r = await UI.pause(S, saveSettings, { run: m === 'stroll' ? null : G.p.run, quitText: m === 'dusk' ? '이번에 구한 사람이 있으면 이 저녁은 여기서 끝나고, 없으면 처음부터 다시 시작해요.' : '여기까지 저장해 둘게요.' }); pausing = false; if (t !== token) return; G.paused = Math.max(0, G.paused - 1); if (r === 'quit') { save(); title(); } }
function back() { const h = UI.backs.at(-1); if (h) { h(); return true; } if (G.sim && runEnd) { pauseGame(); return true; } return !!G.sim; }
window.__onHostBack = back; addEventListener('keydown', e => { if (e.code === 'Escape' || (e.code === 'KeyP' && G.sim)) back(); });
const sleep = () => { if (hidden) return; hidden = true; input.reset(); audio.suspend(); save(); if (G.sim && runEnd && !G.paused) pauseGame(); }, wake = () => { hidden = false; last = performance.now(); audio.resume(); };
window.__onHostPause = sleep; window.__onHostResume = wake; document.addEventListener('visibilitychange', () => document.hidden ? sleep() : wake());
const unlock = () => { audio.init(); audio.setVolumes(S); audio.resume(); }; addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);

// ── 진행
async function main() {
  const t = ++token; chain = Promise.resolve(); G.paused = 0; const p = G.p; let prevNight = false;
  try {
    for (;;) {
      guard(t); save();
      if (p.phase === 'intro') await intro(); else if (p.phase === 'stroll') await stroll(); else if (p.phase === 'day') await day(prevNight); else if (p.phase === 'result') await result(); else if (p.phase === 'night') { await night(); prevNight = true; } else if (p.phase === 'ended') { await ending(); return title(); } else p.phase = 'day';
    }
  } catch (e) { if (!(e instanceof Quit)) { console.error(e); if (t === token) { UI.toast('문제가 생겨 처음 화면으로 돌아왔어요', 4000); title(); } } }
}
G.main = main;
const still = sim => { G.scene2d = null; G.sim = sim; view.attach(sim); hud.replaceChildren(); HU = {}; runEnd = null; };
async function intro() { const s = new Sim(G.p, 'stroll'); s.people.seul.x = 1262; s.people.seul.y = 2452; s.people.seul.dir = -1; still(s); audio.music('afternoon'); await UI.fade(false); await scene('intro'); F.toStroll(G.p); await UI.fade(true, 350); }
async function stroll() {
  const p = G.p; if (!F.invitesLeft(p).length) return dusk(true); const s = new Sim(p, 'stroll'); s.canInvite = id => F.canInvite(p, id); audio.music('afternoon'); audio.intensity(0.4); UI.fade(false);
  G.canTalk = id => F.canInvite(p, id); let busy = false; const say = id => { if (busy || !F.canInvite(p, id)) return; busy = true; audio.play('tap'); during(async () => { await scene('deliver:' + id); p.invited[id] = true; audio.play('ready'); buzz('light'); save(); busy = false; if (!F.invitesLeft(p).length) endRun('all'); else if (F.canInvite(p, 'seul')) UI.toast('이제 종탑의 윤슬만 남았다', 3000); }); }; G.onOk = () => s.near && say(s.near);
  G.watch = setInterval(() => { const n = s.near; if (G.sim !== s) return clearInterval(G.watch); if (n && !G.paused && Math.hypot(s.people[n].x - s.player.x, s.people[n].y - s.player.y) < 50) { if (F.canInvite(p, n)) say(n); else if (n === 'seul' && !p.invited.seul && !view.bubbles.seul) view.bubble('seul', '나는 맨 마지막에!'); } }, 200);
  await runSim(s); clearInterval(G.watch); G.canTalk = G.onOk = null; hud.replaceChildren(); HU = {}; const t = token; await UI.fade(true); guard(t); await dusk(true);
}
async function day(fromNight) {
  const p = G.p, s = new Sim(p, 'stroll'); s.people.seul.x = 1262; s.people.seul.y = 2452; s.people.seul.dir = -1; const s2 = pickScene(SCENES, p, 'day'); const who = s2?.lines.flatMap(l => Array.isArray(l) ? [l[0]] : []).find(x => x !== 'dodam' && x !== 'narr' && x !== 'seul'); if (who && s.people[who]) { s.people[who].x = 1136; s.people[who].y = 2456; s.people[who].dir = 1; if (!s2.lines.some(l => l[0] === 'seul')) s.people.seul.y = 285; } for (const id of EVERYONE) p.invited[id] = true; still(s); audio.music('afternoon'); audio.intensity(0.2); await UI.fade(false);
  await scene('day'); if (p.rice >= Math.min(...Object.keys(P_TREE).map(i => P.treeCost(p, i)))) await pane(() => UI.treePanel(p)); save(); await dusk(false);
}
import { TREE as P_TREE } from './data/balance.js';
const pane = async f => { const t = token; G.paused++; try { return await f(); } finally { if (t === token) G.paused = Math.max(0, G.paused - 1); guard(t); } };
async function dusk(first) {
  const p = G.p; G.canTalk = G.onOk = null; if (has('dusk')) { const s0 = new Sim(p, 'stroll'); for (const id in s0.people) s0.people[id].y = -900; still(s0); audio.music(null); await UI.fade(false); await scene('dusk'); audio.play('bell'); }
  F.toDusk(p); save(); const s = new Sim(p, 'dusk'); if (first) { s.t = -0.4; } audio.music(null, { fade: 1 }); UI.fade(false); if (has('crack')) { still(s); await scene('crack', { line: (t, id) => { if (/갈라|찢|벌어|열/.test(t)) { audio.play('crack'); view.bang(14); view.crack = 1; } } }); }
  const o = await runSim(s); await chain; guard(token); hud.replaceChildren(); HU = {}; await UI.wait(o.why === 'won' ? 1600 : 900); const r = F.endDusk(p, s); save(); G.last = r;
  if (o.why === 'won') { audio.play('win'); audio.music(null, { fade: 3 }); await scene('maw_dead'); } else { audio.music('sad'); if (!await scene('death1')) await scene('death'); } await UI.fade(true, 700);
}
// 식탁이 보이는 배경
function tableView(seated, o = {}) { const c = view.ctx; let t = 0; G.tv = { seated, just: null, food: 0, ...o }; G.scene2d = dt => { t += dt; c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); Art.drawSky(c, view.W, view.H, { t, mood: G.tv.mood || 'night', crack: 0 }); const w = Math.min(view.W * 0.98, view.H * 1.5, 1000), h = Math.min(view.H * 0.5, w * 0.62); Art.drawTable(c, view.W / 2 - w / 2, view.H * (G.tv.y ?? 0.16), w, h, { t, ...G.tv }); }; }
async function result() {
  const p = G.p, r = G.last || p.hist.at(-1) || { saved: [], kills: 0, rice: 0, tower: 0 }, prev = p.hist.at(-2); hud.replaceChildren(); const old = EVERYONE.filter(i => p.rescued[i] && i !== 'seul'), fresh = G.last ? (G.newly || []).filter(i => i !== 'seul') : [], set = new Set(old.filter(i => !fresh.includes(i))); tableView(set); await UI.fade(false); if (p.flags.cut) { delete p.flags.cut; audio.music('sad'); if (!await scene('death1')) await scene('death'); save(); }
  const t = token; for (const id of fresh) { await UI.wait(450); guard(t); G.tv.seated.add(id); G.tv.just = id; audio.play('safe'); await UI.wait(500); guard(t); }
  const b = el('div', 'over'), n = 8 - old.length; b.append(el('h2', '', n === 1 ? '빈 의자 하나' : `빈 의자 ${['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟'][n]}`)); const q = el('div', 'stats'), stat = (ic, v, more) => { const d = el('div', 'stat'); d.append(icon(ic, 28), el('span', '', v), more ? el('em', '', more) : ''); q.append(d); }; const up = (a, z) => prev && z !== undefined && a > z ? `+${a - z}` : ''; stat('bell', `종탑 ${r.tower}초`, up(r.tower, prev?.tower)); stat('ladle', `물리침 ${short(r.kills)}`, up(r.kills, prev?.kills)); stat('chair', `자리 ${old.length} / 8`, fresh.length ? `+${fresh.length}` : ''); b.append(q); if (r.grit && p.grit <= GRIT.max) b.append(el('p', '', `빈손으로 돌아온 만큼 단단해졌다 · 공격 +${GRIT.dmg * 100 | 0}% · 체력 +${GRIT.hp}`)); G.last = null; G.newly = null;
  await new Promise(z => { b.append(btn('눈을 뜬다', 'hot', z)); UI.root.append(b); UI.backs.push(() => { }); }); guard(t); UI.clear(); audio.play('tap'); await UI.fade(true); F.toNight(p); save(); G.scene2d = null;
}
const cheap = p => Object.keys(P_TREE).some(i => P.treeCost(p, i) <= p.rice);
async function night() {
  const p = G.p, s = new Sim(p, 'night'); G.scene2d = null; audio.play('wake'); audio.music('market'); if (has('night1')) { still(s); await UI.fade(false); await scene('night1'); } else UI.fade(false);
  s.askMark = id => { const a = P.askState(p, id); return a === 'ready' ? 'check' : a === 'new' && P.askOpen(p, id) ? 'warn' : id === 'n_seul' && cheap(p) ? 'star' : null; }; const upd = () => { s.refresh(); weapons(s); save(); };
  const talk = id => during(async () => {
    audio.play('tap'); if (!p.met[id]) { p.met[id] = true; await scene('meet:' + id); } const a = P.askState(p, id); if (a === 'new' && P.askOpen(p, id)) { await scene('ask:' + id); P.acceptAsk(p, id); s.setupAsks(); UI.toast(`부탁: ${ASKS[id].label}`); } else if (a === 'ready') { await scene('done:' + id); const r = P.finishAsk(p, id); audio.play('rescue'); UI.toast(`별쌀 +${r} · 여울목의 ${NAMES[id.slice(2)]}, 이제 더 오래 버틴다`, 3600); upd(); } else await scene('chat:' + id); save();
    const r = await UI.stall(p, id, upd, () => UI.treePanel(p, upd)); upd(); if (r === 'leave') s.end('leave');
  }); G.canTalk = () => true; G.onOk = () => { if (s.near && !G.paused) talk(s.near); };
  const at = setInterval(() => { if (G.sim !== s) clearInterval(at); else if (!G.paused) save(); }, 12000); for (let i = p.run.pending; i > 0; i--) during(async () => { if (p.run.pending > 0) { await UI.levelUp(p, s.rng, SLOTS); upd(); } }); const o = await runSim(s); clearInterval(at); await chain; G.canTalk = G.onOk = null; hud.replaceChildren(); HU = {}; await UI.wait(600); F.endNight(p, s); save(); audio.play('dawn'); audio.music(null); await scene('dawn'); await UI.fade(true, 700);
}
async function ending() {
  const p = G.p; hud.replaceChildren(); const t = token; tableView(new Set(EVERYONE), { food: 0.4, mood: 'dusk', y: 0.1 }); audio.music(null); await UI.fade(false, 1200); guard(t);
  if (!p.seen.ending) { await scene('ending_menu'); await scene('ending', { line: x => { G.tv.food = Math.min(1, G.tv.food + 0.05); if (x.includes('지직')) audio.music('dinner', { fade: 0.2 }); } }); } else audio.music('dinner'); G.tv.food = 1; save();
  for (const id of EVERYONE) { const s = pickScene(SCENES, p, 'epilogue:' + id); if (!s) continue; p.seen[s.id] = true; await card(s.lines.map(l => (l[0] === 'narr' ? '' : `<b>${NAMES[l[0]]}</b> `) + l[2]).join('<br>'), id, t); }
  const m = Math.round(p.time / 60); await card(`${p.loop}번째 저녁에 아홉 명이 모였다.<br><small>싸운 시간 ${m}분 · 물리친 허기 ${short(p.kills)}</small>`, null, t); await card('오늘 저녁은 아홉 명', null, t, true); p.flags.credits = true; save(); await UI.fade(true, 900); G.scene2d = null;
}
function card(html, id, t, last) { return new Promise((r, j) => { const c = el('div', 'credit'); if (id) { const f = UI.face(id, 72, 'smile'); f.style.cssText += ';margin:0 auto 8px;border-radius:50%;border:3px solid #fbeed2'; c.append(f); } c.append(el('div', '', html)); if (last) c.style.fontSize = '34px'; const w = el('div'); w.style.cssText = 'position:absolute;inset:0'; w.append(c); UI.root.append(w); let d = false; const go = () => { if (d) return; d = true; w.remove(); t === token ? r() : j(new Quit()); }; setTimeout(() => { w.onclick = go; }, 400); setTimeout(go, last ? 6000 : 5200); }); }

// ── 표지
async function title() {
  token++; runEnd = null; G.sim = null; G.paused = 0; pausing = false; G.canTalk = G.onOk = null; UI.clear(); hud.replaceChildren(); HU = {}; UI.fade(false); audio.music('title'); audio.intensity(0.3); const p = store.load(), warn = store.warn; store.warn = null; const seat = new Set(EVERYONE.filter(i => p?.rescued[i] && (i !== 'seul' || p.cleared)));
  tableView(seat, { mood: 'dusk', y: 0.36, food: p?.cleared ? 1 : 0.15 }); const b = el('div', 'title'), h = el('div', '', '<h1>오늘 저녁은<br>아홉 명</h1><p>저녁 종은 다 모일 때까지 친다</p>'), m = el('div', 'menu'); b.append(h, m); UI.root.append(b); let going = false; const start = async f => { if (going) return; going = true; b.style.pointerEvents = 'none'; unlock(); audio.play('door'); await UI.fade(true); UI.clear(); G.scene2d = null; f(); main(); };
  if (p) m.append(btn(p.phase === 'ended' && p.flags.credits ? '그 저녁으로 한 번 더' : '이어하기', 'hot', () => start(() => { G.p = F.resume(p); G.last = G.newly = null; if (G.p.phase === 'ended' && G.p.flags.credits) F.again(G.p); })));
  m.append(btn('처음부터', p ? '' : 'hot', async () => { if (p && !await UI.modal('처음부터 시작할까요?', '지금 기록은 따로 한 벌 남겨 두고 새로 시작해요.', [{ t: '그만두기', v: 0 }, { t: '새로 시작', v: 1, cls: 'hot' }])) return; if (p) try { io.save('prev', io.load('slot_a') || ''); io.save('prev_b', io.load('slot_b') || ''); } catch { } start(() => { G.last = G.newly = null; G.p = P.newProfile(1 + Math.floor(Math.random() * 1e9)); }); }));
  m.append(btn('설정', '', () => UI.settings(S, saveSettings))); if (warn) UI.toast(warn === 'recovered' ? '마지막 저장이 깨져서 바로 앞 저장으로 되살렸어요' : '저장이 깨져 읽지 못했어요. 원본은 지우지 않고 남겨 뒀어요', 5000);
}
G.title = title; saveSettings(); requestAnimationFrame(frame); title(); import('../debug/debug.js').then(m => m.install(G, { Sim, F, P, UI, SCENES })).catch(() => { });
