// 세계 그리기: 카메라, 정렬, 입자, 숫자. 규칙은 건드리지 않는다.
import * as Art from './art.js';
import { FRIENDS, EVERYONE, ASKS, RESCUE } from '../data/balance.js';
import { BARKS } from '../data/scenes.js';
const TAU = Math.PI * 2, hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const INK = '#2b1a2e', CREAM = '#fff3d6';

export class View {
  constructor(canvas, settings) { this.cv = canvas; this.ctx = canvas.getContext('2d', { alpha: false }); this.set = settings; this.cam = { x: 0, y: 0 }; this.parts = []; this.nums = []; this.bubbles = {}; this.shake = 0; this.flash = 0; this.t = 0; this.zoom = 1; this.crack = 0; this.chips = {}; this.resize(); }
  resize() {
    const W = innerWidth, H = innerHeight, d = Math.min(devicePixelRatio || 1, 2) * (this.lowres || 1); this.W = W; this.H = H; this.dpr = d; this.cv.width = Math.round(W * d); this.cv.height = Math.round(H * d);
    this.scale = clamp(Math.sqrt(W * H / (505 * 1050)), 0.45, 2.4); this.hw = W / this.scale / 2; this.hh = H / this.scale / 2;
    const cs = getComputedStyle(document.documentElement), px = n => parseFloat(cs.getPropertyValue(n)) || 0; this.safe = { t: px('--sat'), b: px('--sab'), l: px('--sal'), r: px('--sar') };
  }
  attach(sim) { this.sim = sim; sim.view = { hw: this.hw, hh: this.hh }; this.cam.x = sim.player.x; this.cam.y = sim.player.y; this.parts.length = 0; this.nums.length = 0; this.bubbles = {}; this.shown = {}; this.barkT = 3; }
  chip(id) { let c = this.chips[id]; if (!c) { c = this.chips[id] = document.createElement('canvas'); c.width = c.height = 112; const g = c.getContext('2d'); g.save(); g.beginPath(); g.arc(56, 56, 54, 0, TAU); g.clip(); g.fillStyle = id.startsWith('n_') ? '#3b4f74' : '#f3b375'; g.fillRect(0, 0, 112, 112); try { Art.drawPortrait(g, id, 'normal', 0, 4, 112, 126, {}); } catch (e) { console.error(e); } g.restore(); } return c; }
  bubble(id, text, dur = 2.4) { if (text) this.bubbles[id] = { text, t: dur }; }
  bark(id, kind) { const a = BARKS[id]?.[kind]; if (a?.length) this.bubble(id, a[Math.floor(Math.random() * a.length)]); }
  part(x, y, n, o) { if (this.set.lite) n = Math.ceil(n / 2); for (let i = 0; i < n && this.parts.length < 260; i++) { const a = Math.random() * TAU, v = (o.v || 90) * (0.4 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g ?? 160, r: (o.r || 4) * (0.6 + Math.random() * 0.8), life: 0, max: (o.life || 0.5) * (0.7 + Math.random() * 0.6), c: Array.isArray(o.c) ? o.c[Math.floor(Math.random() * o.c.length)] : o.c }); } }
  num(x, y, text, c, big) { if (this.nums.length > 46) this.nums.shift(); this.nums.push({ x: x + (Math.random() - 0.5) * 18, y, text, c, s: big ? 24 : 15, t: 0 }); }
  bang(v) { if (this.set.shake) this.shake = Math.min(14, this.shake + v); }
  // 사건 → 눈에 보이는 반응
  react(events) {
    for (const e of events) switch (e.type) {
      case 'hit': if (this.set.numbers && !(e.dot && this.nums.length > 20)) this.num(e.x, e.y, short(e.d), e.crit ? '#ffd23e' : e.dot ? '#ff9a5a' : '#fff', e.crit); break;
      case 'kill': this.part(e.x, e.y - e.r * 0.5, e.elite ? 40 : 6, { c: ['#5b3f7a', '#8d6bb0', '#ffe9b8'], v: e.elite ? 240 : 100, r: e.elite ? 7 : 4 }); if (e.elite) this.bang(9); break;
      case 'boom': this.bang(2.5); this.part(e.x, e.y, 7, { c: ['#ffb04a', '#fff0c4', '#e8643c'], v: 150 }); break;
      case 'slam': this.bang(6); this.part(e.x, e.y, 14, { c: ['#c9405a', '#5b2a4a'], v: 180 }); break;
      case 'phurt': this.bang(5); this.num(e.x, e.y - 50, '-' + short(e.d), '#ff5a5a', true); if (this.set.flash) this.flash = 0.35; if (!this.bubbles.dodam && this.t > (this.ouch || 0)) { this.ouch = this.t + 9; this.bark('dodam', this.sim.player.hp < this.sim.player.maxHp * 0.35 ? 'low' : 'hurt'); } break;
      case 'heal': this.part(e.x, e.y - 20, 12, { c: ['#9be38c', '#eaffd8'], up: 80, g: -40 }); break;
      case 'wind': this.part(e.x, e.y - 20, 40, { c: ['#fff', '#9be38c'], v: 260 }); this.bark('harin', 'support'); this.bang(8); break;
      case 'grab': this.part((this.sim.people[e.id].x + this.sim.player.x) / 2, this.sim.player.y - 26, 10, { c: ['#ff8fa3', '#ffe1c7'], up: 60, g: -20 }); this.bark(e.id, 'follow'); break;
      case 'bump': { const q = this.sim.people[e.id]; this.part(q.x, q.y - 20, 6, { c: '#ffd9d9' }); break; }
      case 'trip': this.bark(e.id, 'down'); break;
      case 'meetdusk': this.bark(e.id, this.need(e.id) ? 'need' : 'help'); break;
      case 'safe': { const q = this.sim.people[e.id]; this.part(q.x, q.y - 30, e.first ? 60 : 16, { c: ['#ffd23e', '#ff8f5a', '#fff', '#8fe0d0'], v: 260, up: 90, life: 1 }); this.bark(e.id, 'safe'); break; }
      case 'lost': this.part(e.x, e.y - 20, 30, { c: ['#2b1a2e', '#5b3f7a'], v: 120, life: 1 }); break;
      case 'break': this.part(e.x, e.y - 10, 26, { c: ['#a9743f', '#7a4d2b', '#d9a765'], v: 220 }); this.bang(6); break;
      case 'item': case 'askready': this.part(e.x, e.y - 14, 22, { c: ['#bff3ff', '#fff6c9'], v: 150, g: -30, life: 0.8 }); break;
      case 'support': this.bark(e.id, 'support'); break;
      case 'towerfall': this.bang(14); if (this.set.flash) this.flash = 0.6; break;
      case 'crack': this.bang(12); break;
      case 'level': this.part(this.sim.player.x, this.sim.player.y - 20, 24, { c: ['#fff6c9', '#ffd23e'], v: 170, up: 60 }); if (Math.random() < 0.3) this.bark('dodam', 'level'); break;
    }
  }
  need(id) { const k = RESCUE[id]?.kind; return k && !['reach', 'final'].includes(k); }
  update(dt, paused) {
    this.t += dt; const S = this.sim; if (!S) return; const P = S.player; if (this.set.shake) this.shake *= Math.exp(-7 * dt); else this.shake = 0; this.flash = Math.max(0, this.flash - dt * 1.6);
    const k = 1 - Math.exp(-7 * dt), B = S.map; let tx = P.x, ty = P.y - 20; tx = this.hw * 2 > B.w ? B.w / 2 : clamp(tx, this.hw, B.w - this.hw); const low = document.querySelector('.talkbox') ? this.hh * 0.3 : 0; ty += low; ty = this.hh * 2 > B.h ? B.h / 2 : clamp(ty, this.hh - 60, B.h - this.hh + 60 + low); this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k; S.view.hw = this.hw; S.view.hh = this.hh;
    if (paused) return;
    for (const q of this.parts) { q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; } this.parts = this.parts.filter(q => q.life < q.max); for (const n of this.nums) n.t += dt; this.nums = this.nums.filter(n => n.t < 0.7);
    for (const i in this.bubbles) if ((this.bubbles[i].t -= dt) <= 0) delete this.bubbles[i];
    if (S.mode === 'dusk' && S.t > 0 && (this.barkT -= dt) <= 0) { this.barkT = 2.6; const a = FRIENDS.map(i => S.people[i]).filter(q => hyp(q.x - P.x, q.y - P.y) < 420 && !['safe', 'lost', 'enter'].includes(q.state)); const q = a[Math.floor(Math.random() * a.length)]; if (q && !this.bubbles[q.id]) this.bark(q.id, q.state === 'run' ? 'run' : q.state === 'follow' ? 'follow' : q.state === 'down' ? 'down' : this.need(q.id) && q.state !== 'ready' && Math.random() < 0.6 ? 'need' : 'help'); }
    if (S.mode === 'night' && S.quiet && (this.barkT -= dt) <= 0) { this.barkT = 3.2; const a = Object.values(S.people).filter(q => hyp(q.x - P.x, q.y - P.y) < 260 && !this.bubbles[q.id]), q = a[Math.floor(Math.random() * a.length)]; if (q) this.bark(q.id, S.p.helped[q.id.slice(2)] ? 'follow' : 'help'); }
    this.crack += ((S.mode === 'dusk' && S.t > 0 ? 1 : 0) - this.crack) * dt * 0.8;
  }
  pose(q, S) { return { follow: 'hold', down: 'down', bell: 'bell', sing: 'sing', ready: 'cheer', trapped: 'down' }[q.state] || (S.mode === 'stroll' && q.id === 'bori' ? 'hide' : S.mode === 'dusk' && q.id === 'bori' && q.state === 'wait' ? 'hide' : 'idle'); }
  draw() {
    const S = this.sim, c = this.ctx, d = this.dpr; if (!S) return; const sc = this.scale * d, sh = this.shake, ox = this.cam.x + (Math.random() - 0.5) * sh, oy = this.cam.y + (Math.random() - 0.5) * sh, V = { x: ox - this.hw, y: oy - this.hh, w: this.hw * 2, h: this.hh * 2 }, t = this.t;
    const mood = S.mode === 'night' ? 'night' : S.mode === 'stroll' ? 'noon' : S.tower.alive ? 'dusk' : 'ruin';
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = mood === 'night' ? '#16203a' : '#6b4a5a'; c.fillRect(0, 0, this.cv.width, this.cv.height); c.setTransform(sc, 0, 0, sc, -V.x * sc, -V.y * sc);
    Art.drawGround(c, S.map.id, V, { t, mood });
    if (S.mode === 'dusk') this.zone(c, S, t); if (S.mode === 'night') { c.strokeStyle = 'rgba(255,220,150,.35)'; c.lineWidth = 3; c.setLineDash([10, 12]); c.beginPath(); c.arc(1300, 1300, 300, 0, TAU); c.stroke(); c.setLineDash([]); }
    for (const s of S.shots) if (s.kind === 'd_yuk' || s.kind === 'net' || s.kind === 'potboom') Art.drawShot(c, s.kind, s.x, s.y, { t, a: s.a || 0, r: s.r, life: s.life / s.max });
    for (const m of S.marks) if (m.t > 0) { const k = m.t / m.max; c.fillStyle = 'rgba(200,40,70,.22)'; c.strokeStyle = 'rgba(255,90,110,.9)'; c.lineWidth = 3; c.beginPath(); c.ellipse(m.x, m.y, m.r, m.r * 0.8, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,70,90,.4)'; c.beginPath(); c.ellipse(m.x, m.y, m.r * k, m.r * 0.8 * k, 0, 0, TAU); c.fill(); }
    for (const p of S.picks) if (inV(V, p.x, p.y, 20)) Art.drawPickup(c, p.kind, p.x, p.y, t + p.x);
    for (const o of S.items) if (inV(V, o.x, o.y, 60)) { c.fillStyle = `rgba(190,240,255,${0.16 + 0.1 * Math.sin(t * 3)})`; c.beginPath(); c.arc(o.x, o.y - 14, 34, 0, TAU); c.fill(); Art.drawIcon(c, o.kind, o.x, o.y - 16 + Math.sin(t * 2.4) * 4, 40); }
    // 세로 순서대로
    const L = [], hide = S.phase === 'maw' || S.phase === 'won'; for (const p of S.map.props) if (!(hide && ['tree', 'sign', 'bench', 'lamp'].includes(p.type) && p.y > 1900 && p.y < 2300 && Math.abs(p.x - 1200) < 420) && p.x + 260 > V.x && p.x - 260 < V.x + V.w && p.y + 40 > V.y && p.y - 420 < V.y + V.h) L.push([p.y, 0, p]);
    for (const f of S.foes) if (inV(V, f.x, f.y, f.r * 2 + 30)) L.push([f.y + (f.kind === 'maw' ? 40 : 0), 1, f]);
    for (const id in S.people) { const q = S.people[id]; if (q.state !== 'safe' && !q.hidden && !(q.state === 'lost') && inV(V, q.x, q.y, 80)) L.push([q.y, 2, q]); }
    L.push([S.player.y, 3, S.player]); if (S.busRun) L.push([S.busRun.y + 20, 4, S.busRun]); L.sort((a, b) => a[0] - b[0]);
    for (const [, k, o] of L) {
      if (k === 0) { const covers = S.player.y < o.y - o.h && S.player.y > o.y - 210 && Math.abs(S.player.x - o.x) < o.w / 2 + 20 && o.w > 60; if (covers) c.globalAlpha = 0.55; if (o.type === 'tower' && S.mode === 'dusk' && !S.tower.alive) Art.drawProp(c, { ...o, type: 'rubble', w: 150 }, { t, mood }); else Art.drawProp(c, o, { t, mood }); c.globalAlpha = 1; }
      else if (k === 1) { if (o.kind === 'rubble') { Art.drawProp(c, { type: 'rubble', x: o.x, y: o.y + 14, w: 90, h: 30 }, { t, mood }); this.bar(c, o.x, o.y - 62, 70, o.hp / o.max, '#e8b04a'); } else { c.globalAlpha = o.asleep ? 0.8 : 1; Art.drawEnemy(c, o.art, o.x, o.y, o.r, { t: t + o.seed * 9, hit: o.hitT > 0 ? (o.kind === 'maw' ? 0.14 : o.F.elite ? 0.4 : 1) : 0, dir: o.dir, seed: o.seed, hp: o.hp / o.max, slow: o.slowT > 0 || o.stunT > 0, burn: o.burnT > 0 }); c.globalAlpha = 1; if (o.F.elite && o.kind !== 'maw') this.bar(c, o.x, o.y - o.r * 2 - 14, o.r * 2.2, o.hp / o.max, '#e0405a'); if (o.asleep && o.F.elite) txt(c, 'z', o.x + o.r * 0.6, o.y - o.r * 2 - 20 + Math.sin(t * 2) * 4, 22, '#fff'); } }
      else if (k === 2) this.person(c, S, o, t);
      else if (k === 3) this.hero(c, S, t);
      else Art.drawShot(c, 'bus', o.x, o.y, { t, a: o.vx > 0 ? 0 : Math.PI, r: 60, life: 0.5 });
    }
    for (const s of S.shots) if (!['d_yuk', 'net', 'potboom'].includes(s.kind)) Art.drawShot(c, s.kind, s.x, s.y, { t, a: s.a || 0, r: s.r, life: s.max > 1e6 ? 0.5 : s.life / s.max });
    for (const b of S.bolts) Art.drawShot(c, 'spit', b.x, b.y, { t, a: Math.atan2(b.vy, b.vx), r: b.r, life: 0.4 });
    for (const p of this.parts) { c.globalAlpha = 1 - p.life / p.max; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill(); } c.globalAlpha = 1;
    for (const n of this.nums) { const k = n.t / 0.7; c.globalAlpha = 1 - k * k; txt(c, n.text, n.x, n.y - 34 * k, n.s * (1 + 0.5 * Math.max(0, 0.2 - k) * 5), n.c); } c.globalAlpha = 1;
    for (const id in this.bubbles) { const q = id === 'dodam' ? S.player : S.people[id]; if (q && !q.hidden && (q.state !== 'safe' || this.bubbles[id].t > 1) && inV(V, q.x, q.y, 60)) this.say(c, q.x, q.y - (id === 'maru' ? 82 : 66), this.bubbles[id].text); }
    if (S.pullT > 0 && S.maw) { c.strokeStyle = 'rgba(255,220,240,.25)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t, r = 420 - (t * 260 + i * 60) % 360; c.beginPath(); c.moveTo(S.maw.x + Math.cos(a) * r, S.maw.y + Math.sin(a) * r); c.lineTo(S.maw.x + Math.cos(a + 0.1) * (r - 50), S.maw.y + Math.sin(a + 0.1) * (r - 50)); c.stroke(); } }
    // 화면 고정
    c.setTransform(d, 0, 0, d, 0, 0); if (S.mode === 'dusk' && S.t > 0) this.vignette(c, S.tower.alive ? 0.10 : 0.26); const hp = S.player.hp / S.player.maxHp; if (S.mode !== 'stroll' && hp < 0.3) this.vignette(c, 0.3 + (this.set.flash ? 0.15 * Math.sin(t * 6) : 0), 'r'); if (this.flash > 0) { c.fillStyle = `rgba(255,120,90,${this.flash * 0.5})`; c.fillRect(0, 0, this.W, this.H); }
    this.arrows(c, S, V, t);
  }
  vignette(c, a, k = 'p') { const key = 'v' + k + this.W + this.H; if (this.vk?.[k] !== key) { (this.vk ||= {})[k] = key; const g = c.createRadialGradient(this.W / 2, this.H / 2, Math.min(this.W, this.H) * 0.35, this.W / 2, this.H / 2, Math.max(this.W, this.H) * 0.7); const col = k === 'r' ? '210,30,40' : '90,15,50'; g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},1)`); (this.vg ||= {})[k] = g; } c.globalAlpha = clamp(a, 0, 1); c.fillStyle = this.vg[k]; c.fillRect(0, 0, this.W, this.H); c.globalAlpha = 1; }
  bar(c, x, y, w, k, col) { c.fillStyle = 'rgba(30,15,35,.75)'; c.fillRect(x - w / 2 - 2, y - 2, w + 4, 9); c.fillStyle = col; c.fillRect(x - w / 2, y, w * clamp(k, 0, 1), 5); }
  zone(c, S, t) { const n = S.chain.length, q = 0.16 + (n ? 0.14 + 0.1 * Math.sin(t * 5) : 0); c.fillStyle = `rgba(255,214,120,${q})`; c.strokeStyle = `rgba(255,232,170,${0.4 + (n ? 0.4 : 0)})`; c.lineWidth = 4; c.setLineDash([16, 12]); c.lineDashOffset = -t * 20; c.beginPath(); c.arc(1200, 2350, 205, 0, TAU); c.fill(); c.stroke(); c.setLineDash([]);
    if (S.p.live?.maru) for (const x of [1060, 1140, 1260, 1340]) Art.drawProp(c, { type: 'barricade', x, y: 2190, w: 70, h: 14 }, { t, mood: 'dusk' });
    const e = S.people.eungyeol; if (e.state === 'wait') this.ringZone(c, e.x, e.y, RESCUE.eungyeol.r, e.prog / e.need, '#7fd0c7'); const h = S.people.harin; if (h.state === 'wait') this.ringZone(c, h.x, h.y, RESCUE.harin.r, h.prog / h.need, '#ff9fb0'); }
  ringZone(c, x, y, r, k, col) { c.strokeStyle = col; c.globalAlpha = 0.35; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.globalAlpha = 0.95; c.lineWidth = 8; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k, 0, 1)); c.stroke(); c.globalAlpha = 1; }
  person(c, S, q, t) {
    Art.drawPerson(c, q.id, q.x, q.y, { dir: q.dir, t: t + q.x, moving: q.moving, pose: this.pose(q, S), scale: 1, alpha: 1 });
    if (S.mode === 'dusk') { if (q.wait > 0 && ['wait', 'chase', 'trapped', 'sing', 'ready'].includes(q.state)) this.clock(c, q.x, q.y - 84, q.wait / q.waitMax); if (q.state === 'down') this.clock(c, q.x, q.y - 60, q.downT / q.downMax, '#ff6a6a'); if (q.state === 'follow') for (let i = 0; i < q.grip; i++) Art.drawIcon(c, 'heart', q.x + (i - (q.grip - 1) / 2) * 11, q.y - 64, 11); }
    else if (S.mode === 'stroll') { if (!S.p.invited[q.id]) Art.drawIcon(c, S.canInvite?.(q.id) ? 'warn' : 'lock', q.x, q.y - 76 + Math.sin(t * 3) * 4, 26); else Art.drawIcon(c, 'check', q.x, q.y - 72, 20); }
    else { const st = S.askMark?.(q.id); if (st) Art.drawIcon(c, st, q.x, q.y - 76 + Math.sin(t * 3) * 4, 26); }
  }
  clock(c, x, y, k, col) { c.fillStyle = 'rgba(30,15,35,.7)'; c.beginPath(); c.arc(x, y, 13, 0, TAU); c.fill(); c.fillStyle = col || (k > 0.5 ? '#9be38c' : k > 0.25 ? '#ffc44a' : '#ff5a5a'); c.beginPath(); c.moveTo(x, y); c.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k, 0, 1)); c.fill(); }
  hero(c, S, t) {
    const P = S.player; if (S.ride) { Art.drawShot(c, 'bus', P.x, P.y, { t, a: Math.PI / 2, r: 64, life: 0.5 }); return; } if (S.chain.length) { c.strokeStyle = '#f2c79b'; c.lineWidth = 5; c.lineCap = 'round'; let a = P; for (const id of S.chain) { const b = S.people[id]; if (hyp(a.x - b.x, a.y - b.y) < 130) { c.beginPath(); c.moveTo(a.x, a.y - 18); c.lineTo(b.x, b.y - 18); c.stroke(); } a = b; } }
    const blink = P.inv > 0 && P.dashT <= 0 && P.hurtT <= 0 && Math.sin(t * 40) > 0.3 && S.mode !== 'stroll'; if (P.dashT > 0) for (let i = 1; i < 4; i++) Art.drawPerson(c, 'dodam', P.x - Math.cos(P.da) * i * 22, P.y - Math.sin(P.da) * i * 22, { dir: P.dir, t, moving: true, pose: 'idle', scale: 1, alpha: 0.4 - i * 0.1 });
    Art.drawPerson(c, 'dodam', P.x, P.y, { dir: P.dir, t, moving: P.moving, pose: S.chain.length ? 'hold' : S.over?.why === 'dead' ? 'down' : 'idle', scale: 1, alpha: blink ? 0.6 : 1 });
    if (S.mode !== 'stroll') { this.bar(c, P.x, P.y + 7, 46, P.hp / P.maxHp, P.hp / P.maxHp > 0.35 ? '#8fdc7c' : '#ff5a5a'); if (P.dashCd > 0) this.bar(c, P.x, P.y + 15, 30, 1 - P.dashCd / S.stats.dashCd, '#8fd6e8'); }
  }
  say(c, x, y, text) { const s = 15 * (this.set.font || 1); c.font = `700 ${s}px ${FONT}`; const w = c.measureText(text).width + 18, h = s + 13; c.fillStyle = CREAM; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 9); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 6, y - 1); c.lineTo(x, y + 8); c.lineTo(x + 6, y - 1); c.fillStyle = CREAM; c.fill(); c.stroke(); c.fillRect(x - 5, y - 4, 10, 4); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y - h / 2 + 1); }
  // 화면 밖 목표를 테두리에 얼굴로
  arrows(c, S, V, t) {
    const A = []; if (S.mode === 'dusk' && S.phase !== 'maw' && S.t > -3) { if (S.chain.length) A.push({ x: 1200, y: 2300, icon: 'home', hot: true }); for (const id of EVERYONE) { const q = S.people[id]; if (['safe', 'lost', 'enter', 'run', 'follow'].includes(q.state)) continue; A.push({ x: q.x, y: q.y - 24, id, k: id === 'seul' ? S.tower.left / S.tower.max : q.state === 'down' ? q.downT / q.downMax : q.wait / q.waitMax, hot: q.state === 'ready' || q.state === 'down' }); } }
    else if (S.mode === 'stroll') { for (const id of EVERYONE) if (S.canInvite?.(id)) A.push({ x: S.people[id].x, y: S.people[id].y - 24, id, k: 1 }); }
    else if (S.mode === 'night') { for (const o of S.items) A.push({ x: o.x, y: o.y, icon: o.kind }); for (const f of S.foes) if (f.ask) A.push({ x: f.x, y: f.y, icon: ASKS[f.ask].item, hot: true }); for (const id in S.people) if (S.askMark?.(id) === 'check') A.push({ x: S.people[id].x, y: S.people[id].y, id, k: 1, hot: true }); if (!S.quiet) A.push({ x: 1300, y: 1300, icon: 'home' }); }
    const s = this.scale, m = 34, T = this.safe.t + 118, Bm = this.H - this.safe.b - 40; const used = [];
    for (const o of A) { const sx = (o.x - V.x) * s, sy = (o.y - V.y) * s; if (sx > 10 && sx < this.W - 10 && sy > T - 40 && sy < Bm + 20) continue; const cx = this.W / 2, cy = this.H / 2, dx = sx - cx, dy = sy - cy, k = Math.min(Math.abs((dx > 0 ? this.W - m - this.safe.r - cx : cx - m - this.safe.l) / (dx || 1e-6)), Math.abs((dy > 0 ? Bm - cy : cy - T) / (dy || 1e-6))); let x = cx + dx * k, y = cy + dy * k; for (const u of used) if (hyp(u[0] - x, u[1] - y) < 36) { if (Math.abs(dx * k) > Math.abs(cx - m) - 4) y += y > cy ? -38 : 38; else x += x > cx ? -38 : 38; } used.push([x, y]);
      const a = Math.atan2(dy, dx), R = 17 + (o.hot ? 2.5 * Math.sin(t * 7) : 0); c.globalAlpha = 0.94; c.fillStyle = o.hot ? '#ffd23e' : CREAM; c.beginPath(); c.moveTo(x + Math.cos(a) * (R + 11), y + Math.sin(a) * (R + 11)); c.lineTo(x + Math.cos(a + 0.55) * (R + 1), y + Math.sin(a + 0.55) * (R + 1)); c.lineTo(x + Math.cos(a - 0.55) * (R + 1), y + Math.sin(a - 0.55) * (R + 1)); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, y, R + 3, 0, TAU); c.fill();
      if (o.id) c.drawImage(this.chip(o.id), x - R, y - R, R * 2, R * 2); else { c.fillStyle = '#51406b'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); Art.drawIcon(c, o.icon, x, y, R * 1.5); } if (o.k !== undefined && o.k < 1) { c.strokeStyle = o.k > 0.5 ? '#9be38c' : o.k > 0.25 ? '#ffc44a' : '#ff5a5a'; c.lineWidth = 3.5; c.beginPath(); c.arc(x, y, R + 2, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(o.k, 0, 1)); c.stroke(); } c.globalAlpha = 1; }
  }
}
export const FONT = '"Pretendard","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
const inV = (V, x, y, m) => x > V.x - m && x < V.x + V.w + m && y > V.y - m && y < V.y + V.h + m;
function txt(c, s, x, y, size, col) { c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = size * 0.22; c.lineJoin = 'round'; c.strokeStyle = 'rgba(35,18,40,.85)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
export function short(v) { if (!Number.isFinite(v)) return '0'; v = Math.round(v); if (v < 10000) return String(v); const U = ['만', '억', '조', '경']; let i = -1; while (v >= 10000 && i < 3) { v /= 10000; i++; } return (v < 100 ? v.toFixed(1).replace(/\.0$/, '') : Math.round(v)) + U[i]; }
