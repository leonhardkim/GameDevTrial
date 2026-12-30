// 한 구간(산책/해질녘/밤)의 세계. DOM을 모르며 1/60초씩 step 한다.
//  S.mode 'stroll'|'dusk'|'night'   S.phase dusk에서 'raid'|'descent'|'maw'|'won'
//  S.player {x,y,face,dir,hp,maxHp,moving,dashT,dashCd,inv,hurtT}   S.input {mx,my,dash}
//  S.people {id:{id,x,y,dir,moving,state,wait,waitMax,prog,need,grip,downT}} state: idle wait ready follow down run enter safe lost bell sing chase trapped
//  S.foes S.shots S.bolts S.picks S.marks(예고 원) S.items(부탁 물건)   S.events: 이번 스텝의 사건 [{type,...}]
//  S.over null|{why:'dead'|'dawn'|'leave'|'won'}  : 단 한 번만 정해진다
import { PLAYER, FOES, FOE_CAP, DUSK, NIGHT, MAW, RESCUE, FRIENDS, EVERYONE, HELPED, DOWN_TIME, CHAIN_GAP, CHAIN_SLOW, SUPPORT, SUPPORT_SCALE, ASKS, GUARDS, xpNeed } from '../data/balance.js';
import { TOWN, MARKET } from '../data/world.js';
import { Rng } from './rng.js';
import { calcStats, waitOf, savedCount, allFriendsLive, askState } from './profile.js';
import { stepWeapons } from './weapons.js';

export const DT = 1 / 60;
const TAU = Math.PI * 2, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
let uid = 1;

export class Sim {
  constructor(p, mode, seed) {
    this.p = p; this.run = p.run; this.mode = mode; this.map = mode === 'night' ? MARKET : TOWN; this.rng = new Rng(seed ?? (p.seed * 7919 + p.loop * 104729 + (mode === 'night' ? 13 : 0)));
    this.t = mode === 'dusk' ? -DUSK.grace : 0; this.clock = 0; this.phase = mode === 'dusk' ? 'raid' : mode; this.over = null; this.events = []; this.view = { hw: 280, hh: 575 }; this.input = { mx: 0, my: 0, dash: false };
    this.foes = []; this.shots = []; this.bolts = []; this.picks = []; this.marks = []; this.items = []; this.spawnAcc = 0; this.kills = 0; this.gained = 0; this.savedNow = []; this.lostNow = [];
    if (mode !== 'night') p.live = {}; this.refresh();
    const s = this.map.start; this.player = { x: s.x, y: s.y, face: -Math.PI / 2, dir: 1, hp: this.stats.hp, maxHp: this.stats.hp, moving: false, dashT: 0, dashCd: 0, inv: 0, hurtT: 0, wind: 1 };
    this.trail = [{ x: s.x, y: s.y }]; this.chain = []; this.solid = this.map.props.filter(q => q.solid !== false).map(q => ({ x0: q.x - q.w / 2, x1: q.x + q.w / 2, y0: q.y - q.h, y1: q.y }));
    this.tower = { max: DUSK.towerBase, left: DUSK.towerBase, alive: true }; this.sup = {}; this.gnawT = 24; this.near = null; this.ride = null; this.maw = null; this.people = {};
    for (const id in this.map.people) this.addPerson(id);
    if (mode === 'night') { this.len = NIGHT.len + this.stats.nightLen; this.t = Math.min(p.nightT || 0, this.len - 5); this.setupAsks(); }
    if (mode === 'dusk') this.setupDusk();
  }
  ev(type, o) { this.events.push(o ? Object.assign(o, { type }) : { type }); }
  refresh() { this.stats = calcStats(this.p, this.mode === 'night' ? 'night' : 'town'); if (this.player) { const d = this.stats.hp - this.player.maxHp; this.player.maxHp = this.stats.hp; if (d > 0) this.player.hp += d; this.player.hp = Math.min(this.player.hp, this.player.maxHp); } if (this.mode === 'night') this.len = NIGHT.len + this.stats.nightLen; }
  addPerson(id) { const q = this.map.people[id]; this.people[id] = { id, x: q.x, y: q.y, hx: q.x, hy: q.y, dir: 1, moving: false, state: 'idle', prog: 0, need: 0, grip: 0, downT: 0, inv: 0 }; }
  setupDusk() {
    const p = this.p;
    for (const id of EVERYONE) {
      const q = this.people[id], R = RESCUE[id];
      if (id === 'seul') { q.state = 'bell'; continue; }
      if (p.rescued[id]) { q.state = 'run'; q.path = TOWN.roads[id].map(a => [...a]); q.delay = this.rng.range(0.2, 1.6); q.quick = 1; continue; }
      q.wait = q.waitMax = waitOf(p, id); q.need = R.need || 0; q.state = { chase: 'chase', break: 'trapped', elite: 'sing' }[R.kind] || 'wait';
      if (R.kind === 'chase') q.ci = 0;
      if (R.kind === 'break') { const f = this.spawn('rubble', q.x, q.y + 4); f.guard = id; }
      const g = GUARDS[id]; let n = 0; for (const k in g.pack) for (let i = 0; i < g.pack[k]; i++) { const a = n++ * 2.4, d = 70 + 15 * Math.sqrt(n) * 2.2, f = this.spawn(k, q.x + Math.cos(a) * d, q.y + 20 + Math.sin(a) * d * 0.8, g); f.asleep = true; f.pack = true; }
      if (R.kind === 'elite') { const f = this.spawn('earless', q.x + 90, q.y + 60); f.guard = id; f.hx = q.x; f.hy = q.y; f.asleep = true; }
    }
    this.updateTower();
  }
  updateTower() { const m = DUSK.towerBase + DUSK.towerPerFriend * FRIENDS.filter(i => this.p.rescued[i]).length + (this.p.helped.seul ? DUSK.towerHelped : 0); this.tower.left += m - this.tower.max; this.tower.max = m; }

  // ── 조회 도우미
  nearest(x, y, d, skip) { let b = null, bd = d * d; for (const f of this.foes) { if (f.dead || skip?.has(f.id) || f.kind === 'rubble' && bd < 130 * 130 && b) continue; const dx = f.x - x, dy = f.y - y, k = hyp(dx, dy) - f.r; const q = k > 0 ? k * k : 0; if (q < bd && !(f.kind === 'rubble' && q > 16900)) { bd = q; b = f; } } return b; }
  nearestN(x, y, d, n) { const a = []; for (const f of this.foes) { if (f.dead) continue; const k = hyp(f.x - x, f.y - y) - f.r; if (k < (f.kind === 'rubble' ? 130 : d)) a.push([k, f]); } a.sort((p, q) => p[0] - q[0]); return a.slice(0, n).map(v => v[1]); }
  inCircle(x, y, r, fn) { for (const f of this.foes) if (!f.dead) { const d = r + f.r, dx = f.x - x, dy = f.y - y; if (dx * dx + dy * dy < d * d) fn(f); } }
  inArc(x, y, a, half, r, fn) { this.inCircle(x, y, r, f => { let d = Math.atan2(f.y - y, f.x - x) - a; d = Math.abs(((d + Math.PI) % TAU + TAU) % TAU - Math.PI); if (d < half + f.r / Math.max(20, hyp(f.x - x, f.y - y))) fn(f); }); }
  inLine(x, y, a, len, h, fn) { const c = Math.cos(a), s = Math.sin(a); for (const f of this.foes) if (!f.dead) { const dx = f.x - x, dy = f.y - y, u = dx * c + dy * s, v = -dx * s + dy * c; if (u > -f.r && u < len + f.r && Math.abs(v) < h + f.r) fn(f); } }
  shot(o) { o.id = uid++; o.life = 0; if (!o.once && !o.tick) { /* 보여 주기만 */ } else o.hit = new Map(); this.shots.push(o); return o; }
  heal(v) { this.player.hp = Math.min(this.player.maxHp, this.player.hp + v); }

  // ── 적
  spawn(kind, x, y, m = {}) {
    const F = FOES[kind], hp = F.hp * (m.hp || 1), f = { id: uid++, kind, art: F.draw || kind, x, y, hp, max: hp, r: F.r, spd: F.spd * (F.elite ? 1 : this.rng.range(0.88, 1.12)), dmg: F.dmg * (m.dmg || 1), F, rice: F.rice * (m.rice || 1), xp: F.xp * (m.xp || 1), slowT: 0, stunT: 0, burnT: 0, burnD: 0, burnA: 0, hitT: 0, kx: 0, ky: 0, seed: this.rng.next(), dir: 1, atk: F.shoot ? this.rng.range(1, F.shoot) : 0, cd: 0 };
    this.foes.push(f); return f;
  }
  hurt(f, d, o = {}) {
    if (f.dead || d <= 0) return; const crit = !o.dot && this.rng.next() < this.stats.crit; if (crit) d *= this.stats.critMul;
    if (!o.dot && f.F.armor) d = Math.max(d * 0.25, d - f.F.armor); f.asleep = false; f.hp -= d; f.hitT = o.dot ? f.hitT : 0.1; const w = f.F.heavy ?? 1;
    if (o.push) { const a = Math.atan2(f.y - o.py, f.x - o.px); f.kx += Math.cos(a) * o.push * w; f.ky += Math.sin(a) * o.push * w; } else if (o.kx || o.ky) { f.kx += o.kx * w; f.ky += o.ky * w; }
    if (o.slow) f.slowT = Math.max(f.slowT, o.slow); if (o.stun && !f.F.still) f.stunT = Math.max(f.stunT, f.F.elite ? o.stun * 0.25 : o.stun); if (o.burn) { f.burnT = 2.4; f.burnD = Math.max(f.burnT > 0 ? f.burnD : 0, o.burn); }
    this.ev('hit', { x: f.x, y: f.y - f.r, d, crit, dot: !!o.dot }); if (f.hp <= 0) this.kill(f);
  }
  kill(f) {
    f.dead = true; if (f.kind === 'rubble') { this.ev('break', { x: f.x, y: f.y }); return; }
    this.kills++; this.p.kills++; this.ev('kill', { x: f.x, y: f.y, r: f.r, kind: f.kind, elite: !!f.F.elite });
    if (f.kind === 'maw') { this.phase = 'won'; this.foes.forEach(g => { if (g !== f && !g.dead) { g.dead = true; this.ev('kill', { x: g.x, y: g.y, r: g.r, kind: g.kind }); } }); this.bolts.length = 0; this.marks.length = 0; this.end('won'); return; }
    this.gainXp(f.xp); let n = f.rice; n = Math.floor(n) + (this.rng.next() < n % 1 ? 1 : 0);
    while (n > 0) { const v = n >= 5 ? 5 : 1; n -= v; if (this.picks.length > 160) { const q = this.picks[this.rng.int(this.picks.length)]; q.v += v; continue; } this.picks.push({ kind: v > 1 ? 'rice5' : 'rice', v, x: f.x + this.rng.range(-f.r, f.r), y: f.y + this.rng.range(-f.r, f.r) * 0.7, t: 0 }); }
    if (this.rng.next() < 0.006 || f.F.elite) this.picks.push({ kind: 'heart', v: 25, x: f.x, y: f.y, t: 0 });
    if (f.ask) { this.p.asks[f.ask] = 1; this.ev('askready', { id: f.ask, x: f.x, y: f.y }); }
    if (this.mode === 'dusk') for (const id of ['harin']) { const q = this.people[id]; if (q.state === 'wait' && hyp(f.x - q.x, f.y - q.y) < RESCUE[id].r && ++q.prog >= q.need) this.ready(q); }
  }
  gainXp(n) { const r = this.run; r.xp += n; while (r.xp >= xpNeed(r.level)) { r.xp -= xpNeed(r.level); r.level++; r.pending++; this.ev('level', { lv: r.level }); } }

  // ── 한 스텝
  step(dt = DT) {
    this.events.length = 0; if (this.over) return; this.clock += dt; this.p.time += dt;
    this.stepPlayer(dt); if (this.mode !== 'stroll') { this.stepFoes(dt); if (!this.quiet) stepWeapons(this, dt); else for (const s of this.shots) if (s.owner && !s.spiral) s.dead = true; this.stepShots(dt); this.stepBolts(dt); this.stepMarks(dt); this.stepPicks(dt); }
    if (this.over) return; this.stepPeople(dt); this.mode === 'dusk' ? this.stepDusk(dt) : this.mode === 'night' ? this.stepNight(dt) : 0; this.findNear();
    this.compact();
  }
  compact() { for (const k of ['foes', 'shots', 'bolts', 'picks', 'marks', 'items']) { const a = this[k]; let j = 0; for (let i = 0; i < a.length; i++) if (!a[i].dead) a[j++] = a[i]; a.length = j; } }
  end(why) { if (this.over) return false; this.over = { why }; this.p.rice = Math.floor(this.p.rice); this.ev('over', { why }); return true; }

  block(o, r) { // 건물 밖으로 밀어낸다
    const B = this.map.bounds; o.x = clamp(o.x, B.x0, B.x1); o.y = clamp(o.y, B.y0, B.y1);
    for (const s of this.solid) { if (o.x < s.x0 - r || o.x > s.x1 + r || o.y < s.y0 - r || o.y > s.y1 + r) continue; const l = o.x - s.x0 + r, q = s.x1 + r - o.x, u = o.y - s.y0 + r, d = s.y1 + r - o.y, m = Math.min(l, q, u, d); if (m === l) { o.x = s.x0 - r; o.wall = 1; } else if (m === q) { o.x = s.x1 + r; o.wall = 1; } else if (m === u) { o.y = s.y0 - r; o.wall = 2; } else { o.y = s.y1 + r; o.wall = 2; } }
  }
  pace() { let m = 1; for (const id of this.chain) m = Math.min(m, (this.p.helped[id] && RESCUE[id].paceHelped) || RESCUE[id].pace); return m * (1 - CHAIN_SLOW * this.chain.length); }
  stepPlayer(dt) {
    const P = this.player, I = this.input; P.inv = Math.max(0, P.inv - dt); P.hurtT = Math.max(0, P.hurtT - dt); P.dashCd = Math.max(0, P.dashCd - dt); this.heal(this.stats.regen * dt);
    if (this.ride) { I.dash = false; this.stepRide(dt); return; }
    let mx = I.mx, my = I.my; const m = hyp(mx, my); if (m > 1) { mx /= m; my /= m; } P.moving = m > 0.12; if (P.moving) { P.face = Math.atan2(my, mx); if (Math.abs(mx) > 0.15) P.dir = mx > 0 ? 1 : -1; } else mx = my = 0;
    if (I.dash) { I.dash = false; if (P.dashCd <= 0) { P.dashT = PLAYER.dashTime; P.dashCd = this.stats.dashCd; P.inv = Math.max(P.inv, 0.32); P.da = P.face; P.dhit = new Set(); this.ev('dash', { x: P.x, y: P.y }); } }
    if (P.dashT > 0) { P.dashT -= dt; P.x += Math.cos(P.da) * PLAYER.dashSpeed * dt; P.y += Math.sin(P.da) * PLAYER.dashSpeed * dt; if (this.p.live?.garam && this.mode === 'dusk') this.inCircle(P.x, P.y, 34, f => { if (!P.dhit.has(f.id)) { P.dhit.add(f.id); this.hurt(f, SUPPORT.garam.dmg * this.supMul(), { push: 200, px: P.x, py: P.y }); } }); }
    else { const v = this.stats.speed * this.pace() * (this.mode === 'stroll' ? 1.25 : 1); P.x += mx * v * dt; P.y += my * v * dt; }
    if (this.pullT > 0 && this.maw) { this.pullT -= dt; const a = Math.atan2(this.maw.y - P.y, this.maw.x - P.x); P.x += Math.cos(a) * 95 * dt; P.y += Math.sin(a) * 95 * dt; }
    this.block(P, PLAYER.r); this.addTrail();
  }
  addTrail() { const P = this.player, L = this.trail[0]; if (hyp(P.x - L.x, P.y - L.y) > 6) { this.trail.unshift({ x: P.x, y: P.y }); if (this.trail.length > 120) this.trail.pop(); } }
  supMul() { return 1 + (this.stats.atkPerm - 1) * SUPPORT_SCALE; }
  hitPlayer(d, x, y) {
    const P = this.player; if (P.inv > 0 || this.over || this.god) return false; d *= 1 - this.stats.guard; if (this.mode === 'dusk' && this.starve > 0) d *= 1 + this.starve * DUSK.starveRate;
    P.hp -= d; P.inv = PLAYER.contactCd; P.hurtT = 0.25; this.ev('phurt', { d, x: P.x, y: P.y });
    if (P.hp <= 0) { if (this.p.live?.harin && this.mode === 'dusk' && P.wind > 0) { P.wind = 0; P.hp = P.maxHp * 0.5; P.inv = 2; this.ev('wind', { x: P.x, y: P.y }); this.inCircle(P.x, P.y, 200, f => { f.stunT = 1; f.kx += (f.x - P.x) * 3 * (f.F.heavy ?? 1); f.ky += (f.y - P.y) * 3 * (f.F.heavy ?? 1); }); return true; } P.hp = 0; this.end('dead'); }
    return true;
  }
  stepFoes(dt) {
    const P = this.player, G = new Map(), C = 48; this.quiet = false; const mk = this.mode === 'night', cx = MARKET.center.x, cy = MARKET.center.y;
    if (mk && hyp(P.x - cx, P.y - cy) < NIGHT.safeR) this.quiet = true;
    for (const f of this.foes) { const k = (f.x / C | 0) * 4096 + (f.y / C | 0); const a = G.get(k); a ? a.push(f) : G.set(k, [f]); }
    for (const f of this.foes) {
      if (f.dead) continue; f.hitT = Math.max(0, f.hitT - dt); f.slowT -= dt; f.stunT -= dt; f.cd -= dt;
      if (f.burnT > 0) { f.burnT -= dt; f.burnA += dt; if (f.burnA >= 0.4) { f.burnA = 0; this.hurt(f, f.burnD * 0.4, { dot: true }); if (f.dead) continue; } }
      if (f.F.still) continue;
      let tx = P.x, ty = P.y, d = hyp(tx - f.x, ty - f.y); 
      if (this.chain.length && !this.ride && !f.F.elite) for (const id of this.chain) { const q = this.people[id], e = hyp(q.x - f.x, q.y - f.y); if (e < d * 0.75) { d = e; tx = q.x; ty = q.y; } }
      let v = f.spd * (f.slowT > 0 ? 0.5 : 1); if (f.stunT > 0) v = 0;
      if (f.pack && f.asleep) { if (d < 250) f.asleep = false; else continue; }
      if (f.F.leash || f.home) { const hx = f.hx, hy = f.hy, L = f.F.leash || 430; if (f.asleep) { if (d < L * 0.85) f.asleep = false; else v = 0; } else if (hyp(P.x - hx, P.y - hy) > L * 1.5) { tx = hx; ty = hy; d = hyp(tx - f.x, ty - f.y); if (d < 60) { f.asleep = true; f.hp = Math.min(f.max, f.hp + f.max * 0.1); } } }
      if (f.F.shoot && !f.F.elite && d < 250) v *= d < 170 ? -0.6 : 0;
      if (f.kind === 'maw') { v = d < 230 ? 0 : v; }
      else if (f.kind === 'mothking' || f.kind === 'boss_moon') { f.ch = (f.ch || 0) + dt; const c = f.ch % 5; if (c > 3.6 && c < 4.3) v *= 0.1; else if (c >= 4.3) v *= 3; }
      const a = Math.atan2(ty - f.y, tx - f.x); let vx = Math.cos(a) * v, vy = Math.sin(a) * v;
      if (f.wall) { const s = f.seed > 0.5 ? 1 : -1; if (f.wall === 1 && Math.abs(vx) > Math.abs(vy)) vy = v * (Math.abs(ty - f.y) > 40 ? Math.sign(ty - f.y) : s); else if (f.wall === 2 && Math.abs(vy) >= Math.abs(vx)) vx = v * (Math.abs(tx - f.x) > 90 ? Math.sign(tx - f.x) : s); f.wallT = (f.wallT || 0) + dt; if (f.wallT > 0.5) { f.wall = 0; f.wallT = 0; } }
      const gx = f.x / C | 0, gy = f.y / C | 0, cell = G.get(gx * 4096 + gy); if (cell && cell.length > 1) { let n = 0; for (const g of cell) { if (g === f || g.dead) continue; const dx = f.x - g.x, dy = f.y - g.y, q = dx * dx + dy * dy, s = (f.r + g.r) * 0.8; if (q < s * s && q > 0.01) { const l = Math.sqrt(q), k = (s - l) * 5 / l * (f.F.heavy ?? 1); vx += dx * k; vy += dy * k; } if (++n > 6) break; } }
      f.x += (vx + f.kx) * dt; f.y += (vy + f.ky) * dt; const dr = Math.exp(-7 * dt); f.kx *= dr; f.ky *= dr; if (Math.abs(vx) > 4) f.dir = vx > 0 ? 1 : -1; f.v = v;
      if (f.r < 60) { const w = f.wall; this.block(f, Math.min(f.r, 22)); if (f.wall !== w) f.wallT = 0; }
      if (mk) { const e = hyp(f.x - cx, f.y - cy); if (e < NIGHT.safeR + 16) { f.x = cx + (f.x - cx) / e * (NIGHT.safeR + 16); f.y = cy + (f.y - cy) / e * (NIGHT.safeR + 16); } }
      if (f.F.shoot && f.stunT <= 0 && !f.asleep && (f.atk -= dt) <= 0 && d < 420) { f.atk = f.F.shoot; const n = f.F.ring || 1; for (let i = 0; i < n; i++) { const b = n > 1 ? i / n * TAU + f.seed * 6 + this.clock : a; this.bolt(f.x, f.y - f.r * 0.5, b, n > 1 ? 130 : 175, f.dmg * (n > 1 ? 0.6 : 1), n > 1 ? 11 : 9); } this.ev('spit', { x: f.x, y: f.y }); }
      if (f.dmg > 0 && !f.asleep && f.cd <= 0 && f.stunT <= 0 && !this.quiet) {
        if (hyp(P.x - f.x, P.y - f.y) < f.r * 0.85 + PLAYER.r) { if (this.hitPlayer(f.dmg, f.x, f.y)) f.cd = 0.6; if (this.over) return; }
        if (!this.ride) for (const id of this.chain) { const q = this.people[id]; if (q.inv <= 0 && hyp(q.x - f.x, q.y - f.y) < f.r * 0.8 + 11) { this.bump(q); f.cd = 1; break; } }
      }
      if (!f.F.elite && d > 1000) { f.dead = true; }
    }
  }
  bolt(x, y, a, v, dmg, r) { if (this.bolts.length < 160) this.bolts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r, dmg, life: 0 }); }
  stepBolts(dt) { const P = this.player; for (const b of this.bolts) { b.x += b.vx * dt; b.y += b.vy * dt; if ((b.life += dt) > 4.5) b.dead = true; if (!b.dead && hyp(b.x - P.x, b.y - (P.y - 14)) < b.r + 11 && !this.quiet) { if (this.hitPlayer(b.dmg, b.x, b.y)) b.dead = true; if (this.over) return; } } }
  stepMarks(dt) { const P = this.player; for (const m of this.marks) { m.t += dt; if (m.t >= m.max) { m.dead = true; this.ev('slam', { x: m.x, y: m.y, r: m.r }); if (hyp(P.x - m.x, P.y - m.y) < m.r) this.hitPlayer(m.dmg, m.x, m.y); if (this.over) return; } } }
  stepShots(dt) {
    const P = this.player;
    for (const s of this.shots) {
      if (s.dead) continue; s.life += dt; if (s.life >= s.max) {
        s.dead = true; if (s.lob) { this.shot({ kind: 'potboom', x: s.tx, y: s.ty, a: 0, r: s.r, max: 0.35 }); this.inCircle(s.tx, s.ty, s.r, f => this.hurt(f, s.boom, { push: 120, px: s.tx, py: s.ty })); this.ev('boom', { x: s.tx, y: s.ty, r: s.r }); if (s.pool) this.shot({ ...s.pool, x: s.tx, y: s.ty, a: 0, max: 2.8, tick: 0.4, pierce: 1e9 }); } continue; }
      if (s.follow) { s.x = P.x; s.y = P.y - 13; }
      if (s.lob) { const k = s.life / s.max; s.x = s.sx + (s.tx - s.sx) * k; s.y = s.sy + (s.ty - s.sy) * k - Math.sin(k * Math.PI) * 90; continue; }
      if (s.spiral) { const q = s.spiral, k = s.life / s.max, a = q.a + q.v * s.life, r = q.r0 + (q.r1 - q.r0) * k; s.x = P.x + Math.cos(a) * r; s.y = P.y - 8 + Math.sin(a) * r; s.a = a; }
      if (s.vx !== undefined) { s.x += s.vx * dt; s.y += s.vy * dt; if (s.drag) { const k = Math.exp(-s.drag * dt); s.vx *= k; s.vy *= k; } }
      if (s.guard) for (const b of this.bolts) if (!b.dead && hyp(b.x - s.x, b.y - s.y) < s.r + b.r) { b.dead = true; this.ev('block', { x: b.x, y: b.y }); }
      if (s.turret) { if ((s.turret.cd -= dt) <= 0) { const f = this.nearest(s.x, s.y, s.turret.range); if (f) { s.turret.cd = s.turret.every; const a = Math.atan2(f.y - s.y, f.x - s.x); this.shot({ kind: 'rice', x: s.x, y: s.y - 12, a, vx: Math.cos(a) * 480, vy: Math.sin(a) * 480, r: 14, dmg: s.turret.dmg, pierce: 4, bounce: true, max: 1.6, once: true }); } } continue; }
      if (!s.hit) continue;
      for (const f of this.foes) {
        if (f.dead) continue; const dx = f.x - s.x, dy = f.y - f.r * 0.3 - s.y, q = s.r + f.r; if (dx * dx + dy * dy > q * q) continue; const h = s.hit.get(f.id); if (h !== undefined && (s.once || h > s.life)) continue;
        s.hit.set(f.id, s.life + (s.tick || 0)); this.hurt(f, s.dmg, { burn: s.burn, slow: s.slow, push: s.knock, px: P.x, py: P.y, kx: s.once ? s.vx * 0.12 : 0, ky: s.once ? s.vy * 0.12 : 0 }); s.onHit?.(f);
        if (--s.pierce < 0) { s.dead = true; break; }
        if (s.bounce) { const n = this.nearest(s.x, s.y, 270, s.hit); if (!n) { s.hit.clear(); s.hit.set(f.id, 1e9); } const g = n || f, a = n ? Math.atan2(g.y - s.y, g.x - s.x) : s.a + 2.4; s.a = a; s.vx = Math.cos(a) * 430; s.vy = Math.sin(a) * 430; break; }
      }
    }
  }
  stepPicks(dt) {
    const P = this.player, M = this.stats.magnet; for (const q of this.picks) { q.t += dt; const d = hyp(P.x - q.x, P.y - q.y); if (d < M || q.pull) { q.pull = true; const v = Math.min(900, 240 + q.t * 60 + (q.pv = (q.pv || 0) + 900 * dt)); if (d < v * dt + 14) { q.dead = true; if (q.kind === 'heart') { this.heal(q.v + this.stats.hp * 0.1); this.ev('heal', { x: P.x, y: P.y }); } else { const g = q.v * this.stats.greed; this.p.rice += g; this.p.riceTotal += g; this.gained += g; this.ev('pick', { v: g }); } } else { q.x += (P.x - q.x) / d * v * dt; q.y += (P.y - q.y) / d * v * dt; } } else if (q.t > 45) q.dead = true; }
  }

  // ── 사람
  ready(q) { if (q.state === 'safe') return; q.state = 'ready'; this.ev('ready', { id: q.id }); if (q.id === 'eungyeol') this.board(q); }
  grab(q) {
    const first = !q.touched; q.touched = true; q.state = 'follow'; q.grip = this.stats.grip + (this.p.helped[q.id] ? HELPED.grip : 0); q.inv = 1; if (!this.chain.includes(q.id)) this.chain.push(q.id); this.ev('grab', { id: q.id, first });
  }
  bump(q) { q.grip--; q.inv = 1.1; this.ev('bump', { id: q.id, left: q.grip }); if (q.grip <= 0) { q.state = 'down'; q.hidden = false; q.downT = q.downMax = DOWN_TIME + (this.p.helped[q.id] ? HELPED.down : 0); this.chain = this.chain.filter(i => i !== q.id); this.ev('trip', { id: q.id }); } }
  towerFall() { this.tower.alive = false; this.tower.left = 0; this.phase = 'raid'; this.fallT = this.t; this.p.bestTower = Math.max(this.p.bestTower, this.t); this.ev('towerfall'); }
  lose(q) { q.state = 'lost'; this.lostNow.push(q.id); if (q.id === 'seul') this.towerFall(); this.ev('lost', { id: q.id, x: q.x, y: q.y }); for (const f of this.foes) if (f.guard === q.id) { f.guard = null; if (f.kind === 'rubble') f.dead = true; } }
  arrive(q) {
    const id = q.id, first = !this.p.rescued[id]; q.state = 'enter'; this.p.rescued[id] = true; this.p.live[id] = true; this.savedNow.push(id); this.refresh(); this.updateTower(); this.ev('safe', { id, first });
    if (id === 'seul') this.startMaw();
  }
  walk(q, x, y, v, dt) { const d = hyp(x - q.x, y - q.y); if (d < v * dt + 1) { q.x = x; q.y = y; return true; } q.x += (x - q.x) / d * v * dt; q.y += (y - q.y) / d * v * dt; if (Math.abs(x - q.x) > 3) q.dir = x > q.x ? 1 : -1; q.moving = true; return false; }
  stepPeople(dt) {
    const P = this.player;
    if (this.mode !== 'dusk') { for (const id in this.people) { const q = this.people[id]; if (hyp(P.x - q.x, P.y - q.y) < 110) q.dir = P.x > q.x ? 1 : -1; } return; }
    const D = TOWN.door, dist = q => hyp(P.x - q.x, P.y - q.y), free = !this.ride;
    for (const id in this.people) {
      const q = this.people[id], R = RESCUE[id]; q.moving = false; q.inv -= dt;
      if (q.state === 'safe' || q.state === 'lost') continue;
      if (q.state === 'enter') { if (this.walk(q, D.x, D.y + 6, 170, dt)) q.state = 'safe'; continue; }
      if (q.state === 'run') { if ((q.delay -= dt) > 0) continue; const a = q.path[0]; if (this.walk(q, a[0], a[1], 205, dt)) { q.path.shift(); if (!q.path.length) this.arrive(q); } continue; }
      if (q.state === 'follow') continue;
      if (q.state === 'down') { if (dist(q) < 44 && free) { this.grab(q); continue; } if ((q.downT -= dt) <= 0) this.lose(q); continue; }
      if (id === 'seul') { this.stepSeul(q); continue; }
      if (this.t > 0) q.wait -= dt; if (q.wait <= 0) { this.lose(q); continue; }
      const d = dist(q), close = d < 230; if (close && !q.warned) { q.warned = true; this.ev('meetdusk', { id }); }
      if (q.state === 'ready') { if (d < 48 && free) this.grab(q); continue; }
      if (R.kind === 'reach') { if (d < 52 && free) this.grab(q); }
      else if (R.kind === 'chase') { const c = TOWN.circuit[q.ci]; if (this.walk(q, c[0], c[1], this.p.helped[id] ? R.speedHelped : R.speed, dt)) q.ci = (q.ci + 1) % 4; if (d < 44 && free) this.grab(q); }
      else if (R.kind === 'hold') { if (d < R.r) { q.prog += dt; q.wait += dt; if (q.prog >= q.need) this.ready(q); } }
      else if (R.kind === 'break') { if (!this.foes.some(f => f.guard === id && !f.dead)) this.ready(q); }
      else if (R.kind === 'elite') { if (!this.foes.some(f => f.guard === id && !f.dead)) this.ready(q); }
      else if (R.kind === 'clear' && close) q.wait += dt * 0.5;
    }
    let k = 0; for (const id of [...this.chain]) {
      const q = this.people[id]; if (this.ride) { q.x = P.x; q.y = P.y; q.hidden = true; continue; } q.hidden = false; k++;
      let need = CHAIN_GAP * k, i = 1; while (i < this.trail.length && need > 0) { need -= hyp(this.trail[i].x - this.trail[i - 1].x, this.trail[i].y - this.trail[i - 1].y); i++; } const T = this.trail[Math.min(i, this.trail.length) - 1], g = hyp(T.x - q.x, T.y - q.y);
      if (g > 3) this.walk(q, T.x, T.y, Math.max(210, g * 5), dt);
    }
    if (this.chain.length && hyp(P.x - TOWN.safe.x, P.y - TOWN.safe.y) < TOWN.safe.r) { const c = this.chain; this.chain = []; for (const id of c) { this.people[id].hidden = false; this.arrive(this.people[id]); } }
  }
  stepSeul(q) {
    const d = hyp(this.player.x - q.x, this.player.y - q.y); if (!this.tower.alive || d > 95 || this.ride) return;
    if (allFriendsLive(this.p)) { this.phase = 'descent'; this.gnawT = 5; this.ev('seulgo'); this.grab(q); } else if (!this.refused) { this.refused = true; this.ev('seulrefuse'); }
  }
  board(q) { if (!this.chain.includes(q.id)) this.chain.push(q.id); q.touched = true; q.state = 'follow'; q.grip = 9; this.ride = { i: 0, path: TOWN.busPath, v: 0, hit: new Set() }; this.ev('board', { id: q.id }); }
  stepRide(dt) {
    const P = this.player, R = this.ride; P.inv = 0.6; P.moving = false; R.v = Math.min(460, R.v + 380 * dt); const a = R.path[R.i], d = hyp(a[0] - P.x, a[1] - P.y); if (d < R.v * dt + 2) { P.x = a[0]; P.y = a[1]; if (++R.i >= R.path.length) { this.ride = null; this.trail = [{ x: P.x, y: P.y }]; this.ev('unboard'); return; } } else { P.x += (a[0] - P.x) / d * R.v * dt; P.y += (a[1] - P.y) / d * R.v * dt; }
    this.inCircle(P.x, P.y, 60, f => { if (!R.hit.has(f.id) && f.kind !== 'rubble') { R.hit.add(f.id); this.hurt(f, 400, { push: 420, px: P.x, py: P.y }); } });
  }

  // ── 해질녘 진행
  waveAt(t) { let w = DUSK.waves[0]; for (const v of DUSK.waves) if (t >= v.t) w = v; return w; }
  // 화면 테두리 바로 밖. view는 화면이 알려 주는 보이는 반너비/반높이
  edge() { const P = this.player, w = this.view.hw + 45, h = this.view.hh + 45; let x, y, i = 0; do { let u = this.rng.next() * (w + h) * 4; if (u < w * 2) { x = P.x - w + u; y = P.y - h; } else if ((u -= w * 2) < w * 2) { x = P.x - w + u; y = P.y + h; } else if ((u -= w * 2) < h * 2) { x = P.x - w; y = P.y - h + u; } else { x = P.x + w; y = P.y - h + u - h * 2; } } while (++i < 12 && (x < this.map.bounds.x0 || y < this.map.bounds.y0 || x > this.map.bounds.x1 || y > this.map.bounds.y1)); return [clamp(x, this.map.bounds.x0, this.map.bounds.x1), clamp(y, this.map.bounds.y0, this.map.bounds.y1)]; }
  stepDusk(dt) {
    this.t += dt; if (this.t < 0) return; const D = DUSK, t = this.t; if (!this.cracked) { this.cracked = true; this.ev('crack'); }
    if (this.tower.alive && this.phase === 'raid') { const b = this.tower.left; this.tower.left -= dt; if (b > 8 && this.tower.left <= 8) this.ev('towerlow'); if (t > this.p.bestTower + 3 && !this.held && this.p.bestTower > 0) { this.held = true; this.ev('towerhold'); } if (this.tower.left <= 0) { this.people.seul.state = 'lost'; this.lostNow.push('seul'); this.towerFall(); } }
    this.starve = this.tower.alive ? 0 : Math.max(0, t - this.fallT - D.starve);
    this.stepSupport(dt); if (this.phase === 'maw') { this.stepMaw(dt); return; }
    const w = this.waveAt(t), P = this.player, fallen = !this.tower.alive, north = 1 + D.north * clamp((2300 - P.y) / 2000, 0, 1), m = { hp: D.hp * (1 + D.hpPerMin * t / 60) * north * (fallen ? D.fallenHp : 1), dmg: D.dmg + D.dmgPerMin * t / 60 };
    this.spawnAcc += dt * w.rate * (fallen ? D.fallenRate : 1) * (this.phase === 'descent' ? 1.25 : 1); while (this.spawnAcc >= 1) { this.spawnAcc--; if (this.foes.length < FOE_CAP) { const [x, y] = this.edge(); this.spawn(this.rng.weighted(w.mix), x, y, m); } }
    if ((this.gnawT -= dt) <= 0 && t > 40) { this.gnawT = this.phase === 'descent' ? 9 : fallen ? D.gnawAfterFall : D.gnawEvery; const [x, y] = this.edge(); this.spawn('gnaw', x, y, { hp: m.hp * 0.8, dmg: m.dmg }); this.ev('elite', { x, y }); }
  }
  stepSupport(dt) {
    const L = this.p.live, P = this.player, tick = (id, fn) => { if (!L[id]) return; const s = this.sup; s[id] = (s[id] ?? SUPPORT[id].every * 0.4) - dt; if (s[id] <= 0 && this.foes.length) { s[id] = SUPPORT[id].every; fn(SUPPORT[id]); this.ev('support', { id }); } };
    tick('manbok', s => { const f = this.nearest(P.x, P.y, 420) || P; this.shot({ kind: 'net', x: f.x, y: f.y, a: 0, r: s.r, max: 1.2 }); this.inCircle(f.x, f.y, s.r, g => { g.stunT = Math.max(g.stunT, g.F.elite ? s.hold * 0.4 : s.hold); }); });
    tick('eungyeol', () => { const side = this.rng.next() < 0.5 ? -1 : 1; this.ev('buspass', { y: P.y, side }); this.busRun = { x: P.x - side * 620, y: P.y - 10, vx: side * 760, life: 0, hit: new Set() }; });
    tick('seul', s => { this.shot({ kind: 'bell', x: P.x, y: P.y, a: 0, r: 420, max: 0.7 }); this.inCircle(P.x, P.y, 420, g => { this.hurt(g, 90 * this.supMul(), { stun: s.stun }); }); this.heal(12); });
    const b = this.busRun; if (b) { b.x += b.vx * dt; b.life += dt; this.inCircle(b.x, b.y, 58, f => { if (!b.hit.has(f.id) && f.kind !== 'rubble') { b.hit.add(f.id); this.hurt(f, SUPPORT.eungyeol.dmg * this.supMul(), { push: 380, px: b.x - b.vx * 0.1, py: b.y }); } }); if (b.life > 1.7) this.busRun = null; }
  }
  startMaw() { this.phase = 'maw'; for (const f of this.foes) f.dead = true; this.bolts.length = 0; this.tower.alive = true; this.maw = this.spawn('maw', MAW.start.x, MAW.start.y); this.mt = { summon: 3, ring: 4, slam: 5, pull: 14 }; this.half = false; this.ev('maw'); }
  stepMaw(dt) {
    const B = this.maw, P = this.player, M = this.mt, rage = B.hp < B.max * 0.5; if (B.dead) return; if (rage && !this.half) { this.half = true; this.ev('mawhalf'); }
    if (B.stunT > 0) return; const k = dt * (rage ? 1.35 : 1);
    if ((M.summon -= k) <= 0) { M.summon = MAW.summon; for (let i = 0; i < (rage ? 12 : 8) && this.foes.length < 110; i++) { const a = this.rng.next() * TAU; this.spawn(this.rng.weighted({ crumb: 5, runner: 3, lump: 1, spitter: 1 }), B.x + Math.cos(a) * 170, B.y + Math.sin(a) * 130, { hp: 5, dmg: 1.6, rice: 0.3 }); } }
    if ((M.ring -= k) <= 0) { M.ring = MAW.ring; const n = MAW.ringN + (rage ? 6 : 0), o = this.rng.next(); for (let i = 0; i < n; i++) this.bolt(B.x, B.y - 60, (i + o) / n * TAU, 150, B.dmg * 0.55, 12); this.ev('spit', { x: B.x, y: B.y }); }
    if ((M.slam -= k) <= 0) { M.slam = MAW.slam; for (let i = 0; i < (rage ? 6 : 4); i++) this.marks.push({ x: P.x + (i ? this.rng.range(-240, 240) : 0), y: P.y + (i ? this.rng.range(-200, 200) : 0), r: 84, t: -i * 0.12, max: 1.15, dmg: MAW.slamDmg }); }
    if ((M.pull -= k) <= 0) { M.pull = MAW.pull; this.pullT = 2.6; this.ev('pull', { x: B.x, y: B.y }); }
  }

  // ── 밤 진행
  ringAt(x, y) { const d = hyp(x - MARKET.center.x, y - MARKET.center.y); let r = -1; NIGHT.rings.forEach((q, i) => { if (d >= q.r) r = i; }); return r; }
  setupAsks() {
    this.items = []; for (const nid in ASKS) {
      if (askState(this.p, nid) !== 'going') continue; const A = ASKS[nid], R = new Rng(this.p.seed * 31 + nid.length * 977 + nid.charCodeAt(2) * 131 + nid.charCodeAt(3)), C = MARKET.center;
      if (this.foes.some(f => f.ask === nid)) continue;
      if (A.kind === 'elite') { const a = R.next() * TAU, x = C.x + Math.cos(a) * A.at, y = C.y + Math.sin(a) * A.at, f = this.spawn(A.foe, x, y); f.ask = nid; f.home = true; f.asleep = true; f.hx = x; f.hy = y; continue; }
      const off = R.next() * TAU; for (let i = 0; i < A.n; i++) { const a = off + (i + R.range(-0.25, 0.25)) / A.n * TAU, d = R.range(...A.ring); if (i < this.p.asks[nid]) continue; const o = { ask: nid, kind: A.item, x: C.x + Math.cos(a) * d, y: C.y + Math.sin(a) * d }; this.block(o, 26); this.items.push(o); }
    }
  }
  stepNight(dt) {
    const P = this.player; this.t += dt * (this.quiet ? NIGHT.townSlow : 1); this.p.nightT = this.t; if (this.quiet) this.heal(this.stats.hp * 0.06 * dt);
    for (const o of this.items) if (!o.dead && hyp(P.x - o.x, P.y - o.y) < 42) { o.dead = true; const n = ++this.p.asks[o.ask]; this.ev('item', { id: o.ask, x: o.x, y: o.y, n, of: ASKS[o.ask].n }); if (n >= ASKS[o.ask].n) this.ev('askready', { id: o.ask, x: o.x, y: o.y }); }
    if (this.t >= this.len) { this.end('dawn'); return; } if (this.len - this.t < 15 && !this.dawnWarn) { this.dawnWarn = true; this.ev('dawnsoon'); }
    if (this.quiet) return; const i = Math.max(0, this.ringAt(P.x, P.y)), R = NIGHT.rings[i], m = 1 + NIGHT.hpPerMin * this.t / 60; this.spawnAcc += dt * R.rate;
    while (this.spawnAcc >= 1) { this.spawnAcc--; if (this.foes.length >= FOE_CAP) break; const [x, y] = this.edge(), j = this.ringAt(x, y); if (j < 0) continue; const Q = NIGHT.rings[j]; this.spawn(this.rng.weighted(Q.mix), x, y, { hp: Q.hp * m, dmg: Q.dmg, rice: Q.rice, xp: Q.xp }); }
  }
  findNear() { this.near = null; if (this.mode === 'dusk') return; let b = 74; for (const id in this.people) { const q = this.people[id], d = hyp(this.player.x - q.x, this.player.y - q.y); if (d < b) { b = d; this.near = id; } } }
}
export { savedCount };
