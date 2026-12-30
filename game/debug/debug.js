// 개발용. 일반 APK에는 이 폴더가 들어가지 않는다. 저장 칸도 따로 쓴다.
import { EVERYONE, TREE, FRIENDS } from '../src/data/balance.js';
export function install(G, M) {
  G.store.name = 'debugslot'; G.debug = true; window.G = G; window.M = M;
  const { el, btn, root } = M.UI;
  const preset = { '첫날': p => { }, '첫 해질녘': p => { p.phase = 'stroll'; EVERYONE.forEach(i => p.invited[i] = true); }, '첫 밤': p => { p.phase = 'result'; p.loop = p.falls = 1; }, '넷 구함': p => mid(p, 4), '일곱 구함': p => mid(p, 7), '큰 입 직전': p => { mid(p, 7); for (const t in TREE) p.tree[t] = TREE[t].max >> 1; p.run.weapons = [{ id: 'd_gukbap', lv: 3 }, { id: 'd_janchi', lv: 3 }, { id: 'd_fire', lv: 2 }]; }, '엔딩': p => { mid(p, 7); p.rescued.seul = true; p.cleared = true; p.phase = 'ended'; p.flags = { carrot: 'star', soup: 'red', fish: 'grill' }; } };
  const mid = (p, n) => { p.phase = 'day'; p.loop = p.falls = n + 1; EVERYONE.forEach(i => p.invited[i] = true); FRIENDS.slice(0, n).forEach(i => p.rescued[i] = true); p.rice = 300 * n; for (const t in TREE) p.tree[t] = Math.min(TREE[t].max, n >> 1); p.run.weapons = [{ id: 'ladle', lv: 4 }, { id: 'pot', lv: 3 }, { id: 'bell', lv: 2 }]; };
  G.jump = async (name, seed = 7) => { M.UI.clear(); G.scene2d = null; const p = M.P.newProfile(seed); preset[name](p); G.p = p; G.main(); }; G.presets = Object.keys(preset);
  const b = el('button', 'sq', 'D'); b.style.cssText = 'position:fixed;left:6px;top:45%;z-index:9;color:#fff'; document.body.append(b);
  b.onclick = () => { const s = el('div', 'scrim'), p = el('div', 'panel', '<h2>개발 도구</h2>'), f = el('div', 'foot'), S = () => G.sim; s.append(p); root.append(s); const B = (t, fn) => f.append(btn(t, 'small', () => { fn(); s.remove(); }));
    for (const n of G.presets) B(n, () => G.jump(n)); B('무적', () => { if (S()) S().god = !S().god; }); B('쓰러지기', () => S()?.end('dead')); B('달 지기', () => S()?.end('dawn')); B('승리', () => S()?.end('won')); for (const v of [1, 3, 8]) B('x' + v, () => G.speed = v); B('별쌀 +5000', () => { if (G.p) G.p.rice += 5000; }); B('레벨 +1', () => S()?.gainXp(9999)); B('전원 구출', () => FRIENDS.forEach(i => { const q = S()?.people[i]; if (q && !G.p.live[i]) S().arrive(q); })); B('큰 입', () => S()?.startMaw()); B('저장 손상', () => { G.io.save('debugslot_a', 'x|broken'); G.io.save('debugslot_b', 'x|broken'); }); B('상태 덤프', () => console.log(JSON.stringify(G.p))); B('닫기', () => { }); p.append(f); };
  G.title();
}
