// 소리 창구. 계약: docs/CONTRACT.md. init 전이거나 AudioContext가 없으면 모든 호출이 조용히 지나간다.
//   score.js 악보 · synth.js 음색 · sfx.js 효과음 · engine.js 재생기
import { Engine } from './engine.js';
import { SONGS } from './score.js';
import { SFX } from './sfx.js';

let eng = null, awake = false, wokeAt = 0;
// init 전에 정한 음량, 세기, 곡은 기억해 두었다가 init 때 적용한다
const want = { master: 1, music: 1, sfx: 1, level: 0, track: null };
const safe = (fn) => (...a) => { try { return fn(...a); } catch (e) { if (typeof console !== 'undefined') console.warn('[audio]', e); } };
const unit = (v, d) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : d);

function wake() {
  awake = true;
  wokeAt = Date.now();
  const p = eng.ctx.state !== 'running' && eng.ctx.resume();
  if (p && p.catch) p.catch(() => {});
  eng.run();
}

export const audio = {
  /** 사용자 제스처 안에서 부른다. 여러 번 불러도 된다. */
  init: safe(() => {
    if (!eng) {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return;
      eng = new Engine(new AC({ latencyHint: 'interactive' }));
      eng.volumes(want);
      eng.setLevel(want.level);
      eng.warm(['tap', 'text', 'page', 'door', 'card'].map((n) => 's:' + n));
      if (want.track) eng.music(want.track);
      eng.warm(Object.keys(SFX).map((n) => 's:' + n));
    }
    wake();
  }),
  resume: safe(() => { if (eng) wake(); }),
  suspend: safe(() => {
    if (!eng) return;
    awake = false;
    eng.halt();
    const p = eng.ctx.suspend();
    if (p && p.catch) p.catch(() => {});
  }),
  play: safe((name, o) => {
    if (!eng || !awake) return;
    // 멈춘 동안 쌓인 소리가 깨어날 때 한꺼번에 나지 않게 버린다. 막 깨우는 중(0.4초)만 예외.
    if (eng.ctx.state !== 'running' && Date.now() - wokeAt > 400) return;
    eng.play(name, o || {});
  }),
  music: safe((track, o) => {
    if (track && !SONGS[track]) return;
    want.track = track || null;
    if (eng) eng.music(want.track, o || {});
  }),
  intensity: safe((v) => { want.level = unit(v, 0); if (eng) eng.setLevel(want.level); }),
  setVolumes: safe((v) => {
    for (const k of ['master', 'music', 'sfx']) want[k] = unit(v && v[k], want[k]);
    if (eng) eng.volumes(want);
  }),
  /** 디버그용 상태 */
  stats: () => (eng ? { state: eng.ctx.state, time: eng.ctx.currentTime, song: eng.song && eng.song.name, music: eng.musicVoices, sfx: eng.sfxVoices.size, fading: eng.fading.length, buffers: eng.bufs.size, beat: eng.song && eng.song.on ? (eng.ctx.currentTime - eng.song.t0) / eng.song.c.spb : 0 } : null),
};
