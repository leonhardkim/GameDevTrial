// 재생기. AudioContext와 OfflineAudioContext(시험용) 양쪽에서 같은 길로 소리를 낸다.
import { compile } from './score.js';
import { SR, INST, makeZone, mtof, rng, zoneOf } from './synth.js';
import { SFX, bake } from './sfx.js';

const LOOK = .28, TICK = 70;             // 미리 예약하는 초, 확인 간격(ms)
const MAX_MUSIC = 40, MAX_SFX = 20;       // 동시 발음 상한 (한 발음 = 노드 2~4개)
const PICK = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; // 연달아 주울 때 오르는 5음 음계
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const num = (v, d) => (Number.isFinite(v) ? v : d);

export class Engine {
  constructor(ctx) {
    this.ctx = ctx;
    this.bufs = new Map();
    this.queue = [];
    this.pumping = 0;
    this.timer = 0;
    this.song = null;      // 지금 곡
    this.fading = [];      // 사라지는 곡
    this.linger = new Set(); // 갈아탈 곡이 준비되는 동안 계속 연주하는 곡
    this.level = 0;
    this.musicVoices = 0;
    this.sfxVoices = new Set();
    this.last = {};
    this.streak = 0;
    this.rand = rng(20240611);

    const g = (v, to) => { const n = ctx.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    // master → 컴프레서 → 부드러운 클리퍼(최대 0.97) → 출력
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(2049);
    for (let i = 0; i < curve.length; i++) {
      const x = (i / 1024 - 1) * 2, a = Math.abs(x), k = .7;
      curve[i] = Math.sign(x) * (a < k ? a : k + (.97 - k) * Math.tanh((a - k) / (.97 - k)));
    }
    shaper.curve = curve;
    shaper.connect(ctx.destination);
    const post = g(.5 * .62, shaper); // 0.5=클리퍼 입력 배율, 나머지는 컴프레서 자동 보정분 상쇄
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .2;
    comp.connect(post);
    this.comp = comp;
    this.master = g(1, comp);
    // 잔향은 하나. 1.3초짜리 어두운 임펄스
    const conv = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 1.3), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c), R = rng(77 + c);
      let y = 0;
      for (let i = 0; i < n; i++) {
        const u = i / n, k = .45 * (1 - u) + .06;
        y += k * (R() * 2 - 1 - y);
        d[i] = y * Math.pow(1 - u, 2.6) * Math.min(1, i / (ctx.sampleRate * .012));
      }
    }
    conv.buffer = ir;
    conv.connect(g(.9, this.master));
    this.revIn = g(1);
    this.revIn.channelCount = 1; this.revIn.channelCountMode = 'explicit';
    this.revIn.connect(conv);

    this.musicVol = g(1, this.master); this.musicRev = g(1, this.revIn);
    this.sfxVol = g(1, this.master); this.sfxRev = g(1, this.revIn);
    this.duck = g(1, this.musicVol);
  }

  // ── 표본 ──
  buffer(key) {
    let b = this.bufs.get(key);
    if (!b) {
      const [k, name, z] = key.split(':');
      const s = k === 's' ? { b: bake(name), f: 1 } : makeZone(name, +z);
      const ab = this.ctx.createBuffer(1, s.b.length, SR);
      ab.getChannelData(0).set(s.b);
      b = { ab, f: s.f, loop: !!s.loop };
      this.bufs.set(key, b);
    }
    return b;
  }

  songKeys(c) {
    const set = new Set();
    for (const e of c.events) { const i = c.song.ch[e.ch].inst; set.add(`i:${i}:${zoneOf(i, e.m)}`); }
    return [...set];
  }

  /** 표본을 조금씩 만들어 화면이 끊기지 않게 한다. front면 먼저. 다 되면 done */
  warm(keys, done, front) {
    const job = { keys: keys.filter((k) => !this.bufs.has(k)), done };
    if (front) this.queue.unshift(job); else this.queue.push(job);
    this.pump();
  }
  pump() {
    if (this.pumping || !this.queue.length) return;
    this.pumping = setTimeout(() => {
      this.pumping = 0;
      const t0 = Date.now();
      do {
        const j = this.queue[0];
        const k = j.keys.shift();
        if (k) this.buffer(k);
        if (!j.keys.length) { this.queue.shift(); if (j.done) j.done(); }
      } while (this.queue.length && Date.now() - t0 < 5);
      this.pump();
    }, 8);
  }

  // ── 음악 ──
  layer(C) { return C.lay ? clamp((this.level - C.lay[0]) / (C.lay[1] - C.lay[0]), 0, 1) : 1; }

  makeSong(name) {
    const c = compile(name);
    if (!c) return null;
    const ctx = this.ctx, s = { name, c, ch: {}, nodes: [], voices: new Set(), i: 0, t0: 0, on: false, end: 0 };
    const node = (n) => (s.nodes.push(n), n);
    s.out = node(ctx.createGain()); s.out.connect(this.duck);
    s.send = node(ctx.createGain()); s.send.connect(this.musicRev);
    s.out.gain.value = s.send.gain.value = 0;
    for (const [k, C] of Object.entries(c.song.ch)) {
      const l = this.layer(C), g = node(ctx.createGain()), r = node(ctx.createGain());
      g.gain.value = C.g * c.song.gain * l;
      r.gain.value = C.rev || 0;
      if (C.pan && ctx.createStereoPanner) { const p = node(ctx.createStereoPanner()); p.pan.value = C.pan; g.connect(p); p.connect(s.out); } else g.connect(s.out);
      g.connect(r); r.connect(s.send);
      s.ch[k] = { C, g, l };
    }
    return s;
  }

  startSong(s, fade, at, beat = 0) {
    s.on = true;
    s.t0 = at - beat * s.c.spb;
    s.i = 0;
    while (s.i < s.c.events.length && s.c.events[s.i].t < beat - 1e-6) s.i++;
    for (const n of [s.out, s.send]) {
      n.gain.cancelScheduledValues(0);
      n.gain.setValueAtTime(fade > .02 ? .0001 : 1, at);
      if (fade > .02) n.gain.linearRampToValueAtTime(1, at + fade);
    }
  }

  fadeSong(s, fade, at) {
    if (!s.on) { this.killSong(s); return; }
    for (const n of [s.out, s.send]) {
      const p = n.gain;
      if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(at); else { p.cancelScheduledValues(at); p.setValueAtTime(p.value, at); }
      p.linearRampToValueAtTime(0, at + Math.max(.03, fade));
    }
    s.end = at + Math.max(.03, fade);
    this.fading.push(s);
  }

  killSong(s) {
    s.dead = true;
    for (const v of s.voices) { try { v.stop(); } catch { /* 이미 끝남 */ } }
    for (const n of s.nodes) n.disconnect();
    s.nodes.length = 0;
  }

  music(name, { fade = 1.5 } = {}) {
    fade = clamp(num(fade, 1.5), 0, 20);
    const old = this.song;
    if ((old ? old.name : null) === (name || null)) return;
    const next = name ? this.makeSong(name) : null;
    if (name && !next) return; // 모르는 이름
    this.song = next;
    const now = this.ctx.currentTime;
    // 구조가 같은 곡끼리는 다음 마디에서 같은 자리로 갈아탄다
    if (next && old && old.on && old.c.song.sync && old.c.song.sync === next.c.song.sync) {
      this.linger.add(old);
      this.warm(this.songKeys(next.c), () => {
        this.linger.delete(old);
        if (this.song !== next) { this.fadeSong(old, .5, this.ctx.currentTime); return; }
        const { spb, song: { beats }, len } = old.c, t = this.ctx.currentTime + LOOK + .1;
        const bar = Math.ceil((t - old.t0) / (spb * beats)), at = old.t0 + bar * beats * spb;
        const f = Math.min(fade, spb); // 장조와 단조가 겹쳐 부딪히지 않게 한 박 안에
        this.startSong(next, f, at, (bar * beats) % len);
        this.fadeSong(old, f, at);
      }, true);
      return;
    }
    if (old) this.fadeSong(old, fade, now);
    if (next) {
      this.warm(this.songKeys(next.c), () => {
        if (this.song === next) this.startSong(next, old ? fade : Math.min(fade, .6), this.ctx.currentTime + .08);
      }, true);
    }
  }

  setLevel(v) {
    this.level = clamp(num(v, 0), 0, 1);
    const t = this.ctx.currentTime;
    for (const s of this.song ? [this.song, ...this.fading] : this.fading) {
      for (const k in s.ch) {
        const h = s.ch[k], l = this.layer(h.C);
        if (l === h.l) continue;
        h.l = l;
        h.g.gain.setTargetAtTime(h.C.g * s.c.song.gain * l, t, .5);
      }
    }
  }

  note(s, e, t) {
    const h = s.ch[e.ch], C = h.C, I = INST[C.inst];
    if (h.l < .02 || this.musicVoices >= MAX_MUSIC) return;
    const B = this.buffer(`i:${C.inst}:${zoneOf(C.inst, e.m)}`), ctx = this.ctx;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = B.ab;
    const rate = I.zones ? mtof(e.m) / B.f : .97 + this.rand() * .06;
    src.playbackRate.value = rate;
    const d = e.d * s.c.spb, v = e.v;
    let end;
    if (B.loop) {
      const a = Math.min(I.atk, d * .5), rel = I.rel;
      src.loop = true;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.setTargetAtTime(v * .82, t + a, .5);
      g.gain.setTargetAtTime(0, t + Math.max(a, d), rel / 3);
      end = t + Math.max(a, d) + rel * 1.7;
      src.start(t, this.rand() * .9);
    } else {
      g.gain.setValueAtTime(v, t);
      const full = B.ab.duration / rate;
      if (!I.ring && d < full) { g.gain.setTargetAtTime(0, t + d, I.rel / 2); end = Math.min(t + full, t + d + I.rel * 3); } else end = t + full;
      src.start(t);
    }
    src.stop(end);
    src.connect(g); g.connect(h.g);
    this.musicVoices++;
    s.voices.add(src);
    src.onended = () => { src.disconnect(); g.disconnect(); s.voices.delete(src); this.musicVoices--; };
  }

  schedule(s, now, horizon) {
    const c = s.c, E = c.events;
    const nx = s.t0 + E[s.i].t * c.spb;
    // 시계만 가고 우리가 멈춰 있었다면(탭 제한 등) 밀린 음을 쏟지 않고 그 자리부터 잇는다
    if (nx < now - .06) s.t0 += now + .04 - nx;
    for (;;) {
      const e = E[s.i], t = s.t0 + e.t * c.spb;
      if (t >= horizon || (s.end && t > s.end)) break;
      this.note(s, e, Math.max(t, now));
      if (++s.i >= E.length) {
        s.t0 += (c.len - c.loopAt) * c.spb;
        s.i = 0;
        while (E[s.i].t < c.loopAt - 1e-6) s.i++;
      }
    }
  }

  tick() {
    const now = this.ctx.currentTime;
    if (this.song && this.song.on) this.schedule(this.song, now, now + LOOK);
    for (const s of this.linger) this.schedule(s, now, now + LOOK);
    for (let i = this.fading.length - 1; i >= 0; i--) {
      const s = this.fading[i];
      if (now > s.end + .1) { this.fading.splice(i, 1); this.killSong(s); } else if (s.end > now) this.schedule(s, now, now + LOOK);
    }
  }
  run() { if (!this.timer) { this.timer = setInterval(() => this.tick(), TICK); this.tick(); } }
  halt() { clearInterval(this.timer); this.timer = 0; }

  // ── 효과음 ──
  play(name, { vol = 1, pitch = 1, pan = 0 } = {}, when) {
    const S = SFX[name];
    if (!S) return false;
    const ctx = this.ctx, now = when === undefined ? ctx.currentTime : when, L = this.last[name];
    if (L !== undefined && now - L < S.gap) return false;
    vol = clamp(num(vol, 1), 0, 2);
    if (vol < .01) return false;
    let same = null, n = 0, weak = null;
    for (const v of this.sfxVoices) {
      if (v.name === name) { n++; same = same || v; }
      if (!weak && v.pri < (S.pri || 0)) weak = v;
    }
    if (n >= S.max) { if (!S.pri) return false; this.cut(same); } else if (this.sfxVoices.size >= MAX_SFX) { if (!weak) return false; this.cut(weak); }
    let rate = clamp(num(pitch, 1), .25, 4);
    if (name === 'pick') {
      this.streak = L !== undefined && now - L < .7 ? this.streak + 1 : 0;
      const k = this.streak, top = PICK.length - 1;
      rate *= Math.pow(2, PICK[k <= top ? k : top - 2 + (k - top) % 3] / 12); // 꼭대기에서는 세 음을 맴돈다
      vol *= 1 - Math.min(k, top) * .035;
    }
    if (S.vary) rate *= 1 + (this.rand() * 2 - 1) * S.vary;
    this.last[name] = now;

    const src = ctx.createBufferSource(), g = ctx.createGain(), nodes = [src, g];
    src.buffer = this.buffer('s:' + name).ab;
    src.playbackRate.value = rate;
    g.gain.value = vol;
    src.connect(g);
    let out = g;
    pan = clamp(num(pan, 0), -1, 1) * .7;
    if (Math.abs(pan) > .03 && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); nodes.push(p); out = p; }
    out.connect(this.sfxVol);
    if (S.rev) { const r = ctx.createGain(); r.gain.value = S.rev; g.connect(r); r.connect(this.sfxRev); nodes.push(r); }
    const v = { name, src, g, pri: S.pri || 0 };
    this.sfxVoices.add(v);
    src.onended = () => { this.sfxVoices.delete(v); for (const x of nodes) x.disconnect(); };
    src.start(now);
    if (S.duck && vol > .3) {
      const p = this.duck.gain;
      p.cancelScheduledValues(now);
      p.setTargetAtTime(.5, now, .04);
      p.setTargetAtTime(1, now + S.duck, .45);
    }
    return true;
  }
  cut(v) {
    const t = this.ctx.currentTime;
    this.sfxVoices.delete(v);
    v.g.gain.setTargetAtTime(0, t, .012);
    try { v.src.stop(t + .07); } catch { /* 이미 끝남 */ }
  }

  volumes({ master, music, sfx }) {
    const t = this.ctx.currentTime, set = (n, v) => n.gain.setTargetAtTime(v * v, t, .03); // 제곱: 슬라이더가 귀에 고르게
    set(this.master, master);
    set(this.musicVol, music); set(this.musicRev, music);
    set(this.sfxVol, sfx); set(this.sfxRev, sfx);
  }
}
