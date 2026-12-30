// 그림 견본. ?s=이름&z=배율&id=... 로 부분만 본다. 일반 빌드에는 들어가지 않는다.
import * as art from '../src/view/art.js';
const q = new URLSearchParams(location.search), sec = q.get('s') || 'all', z = +(q.get('z') || 1), T = +(q.get('t') || 1.3);
const W = innerWidth, H = innerHeight, k = document.getElementById('k'), D = devicePixelRatio || 1;
k.width = W * D; k.height = H * D; k.style.width = W + 'px'; k.style.height = H + 'px';
const g = k.getContext('2d'); g.scale(D, D);
const DAY = ['dodam', 'seul', 'bori', 'manbok', 'eungyeol', 'harin', 'maru', 'garam', 'sora'], NIGHT = DAY.slice(1).map((s) => 'n_' + s), ALL = [...DAY, ...NIGHT];
const MOODS = ['normal', 'smile', 'laugh', 'angry', 'sad', 'shock', 'shy', 'cry'], POSES = ['idle', 'walk', 'hold', 'down', 'cheer', 'sing', 'bell', 'hide'];
const text = (s, x, y) => { g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(s, x, y); };
const S = {
  people() { const cw = W / 9, set = q.get('n') ? NIGHT : DAY; g.fillStyle = q.get('n') ? '#26305a' : '#b08a78'; g.fillRect(0, 0, W, H); set.forEach((id, i) => POSES.forEach((p, j) => { g.save(); g.translate(cw * i + cw / 2, (j + 1) * H / 8 - 8); g.scale(z, z); art.drawPerson(g, id, 0, 0, { t: T + j * .1, dir: 1, moving: p === 'walk', pose: p === 'walk' ? 'idle' : p }); g.restore(); })); },
  port() { const ids = (q.get('id') || DAY.join()).split(','), n = MOODS.length; g.fillStyle = '#6b5470'; g.fillRect(0, 0, W, H); ids.forEach((id, i) => MOODS.forEach((m, j) => { art.drawPortrait(g, id, m, j * W / n, i * H / ids.length, W / n, H / ids.length, { t: 1.2 }); })); },
};
globalThis.G = { art, g, W, H, z, T, q, text, S, DAY, NIGHT, ALL };
try { await import('./gallery2.js'); } catch (e) { console.log(e); }
const err = [];
try { if (S[sec]) S[sec](); else Object.values(S)[0](); } catch (e) { err.push(e.stack); }
if (err.length) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, W, 200); g.fillStyle = '#c00'; g.font = '14px monospace'; err.join('\n').split('\n').forEach((l, i) => g.fillText(l, 8, 20 + i * 18)); }
document.title = err.length ? 'ERR' : 'ok';
