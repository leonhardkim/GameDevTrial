// DOM 화면들. 각 함수는 사용자가 닫을 때 끝나는 Promise를 돌려준다.
import * as Art from './art.js';
import { audio } from '../audio/audio.js';
import { NAMES } from '../data/scenes.js';
import { TREE, WEAPONS, DISHES, CARDS, WARES, ASKS, EVERYONE, SUPPORT } from '../data/balance.js';
import * as P from '../core/profile.js';
import { short } from './render.js';

const $ = s => document.querySelector(s); export const root = $('#ui');
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const btn = (html, cls, fn) => { const b = el('button', 'btn ' + (cls || ''), html); b.type = 'button'; b.onclick = e => { e.stopPropagation(); if (!b.disabled) fn(e); }; return b; };
export function cv(w, h, draw, cls = 'ic') { const c = el('canvas', cls), d = Math.min(devicePixelRatio || 1, 2); c.width = w * d; c.height = h * d; c.style.width = w + 'px'; c.style.height = h + 'px'; const g = c.getContext('2d'); g.scale(d, d); try { draw(g, w, h); } catch (e) { console.error(e); } return c; }
export const icon = (n, s = 28) => cv(s, s, g => Art.drawIcon(g, n, s / 2, s / 2, s));
export const face = (id, s = 34, mood = 'normal') => cv(s, s, g => { g.fillStyle = id.startsWith('n_') ? '#3b4f74' : '#f3b375'; g.fillRect(0, 0, s, s); Art.drawPortrait(g, id, mood, 0, s * 0.04, s, s * 1.12, {}); });
export const wait = ms => new Promise(r => setTimeout(r, ms));
let toastT; export function toast(t, ms = 2200) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
export async function fade(on, ms = 500) { const f = $('#fade'); f.style.transitionDuration = ms + 'ms'; f.classList.toggle('on', on); await wait(ms); }
export const backs = [];   // 뒤로가기 처리기. 맨 위가 먼저.
function open(node, onBack) { root.append(node); const h = onBack || (() => {}); backs.push(h); return () => { node.remove(); const i = backs.indexOf(h); if (i >= 0) backs.splice(i, 1); }; }
export function clear() { root.replaceChildren(); backs.length = 0; }

// ── 대화
export const log = [];
export function talk(scene, p, S, hooks = {}) {
  return new Promise(done => {
    const box = el('div', 'talkbox'), por = { l: el('div', 'por l'), r: el('div', 'por r') }, say = el('div', 'say'), who = el('div', 'who'), body = el('div'), more = el('div', 'more'), tools = el('div', 'tools'), choice = el('div', 'choices'); say.append(who, body, more); box.append(el('div', 'shade'), por.l, por.r, say, tools);
    let Q = [...scene.lines], cur = null, i = 0, timer = 0, autoT = 0, left = 'dodam', right = null, moods = {}, full = '', choosing = false, dead = false, reading = false, opened = performance.now();
    const cast = Q.flatMap(l => Array.isArray(l) ? [l[0]] : []).filter(x => x !== 'narr'); const firstOther = cast.find(x => x !== 'dodam'); right = firstOther || null; if (!cast.includes('dodam')) left = cast.find(x => x !== right) || null;
    const paint = (side, id, on) => { const d = por[side]; d.replaceChildren(); if (!id) return; const r = d.getBoundingClientRect(), w = r.width || 200, h = r.height || 240; d.append(cv(w, h, g => Art.drawPortrait(g, id, moods[id] || 'normal', 0, 0, w, h, { flip: side === 'l' }))); d.classList.toggle('off', !on); };
    const finish = () => { if (dead) return; dead = true; clearInterval(timer); clearTimeout(autoT); close(); p.seen[scene.id] = true; done(); };
    const type = () => { clearInterval(timer); const sp = [0, 38, 22, 0][S.textSpeed ?? 2]; if (!sp) { i = full.length; body.textContent = full; ready(); return; } i = 0; timer = setInterval(() => { i++; body.textContent = full.slice(0, i); if (i % 3 === 1) audio.play('text', { vol: 0.5, pitch: cur[0] === 'narr' ? 0.8 : 0.9 + (cur[0].charCodeAt(cur[0].length - 1) % 7) / 14 }); if (i >= full.length) ready(); }, sp); };
    const ready = () => { clearInterval(timer); more.style.visibility = 'visible'; if (S.auto && !reading) autoT = setTimeout(next, 900 + full.length * 55); };
    const next = () => {
      clearTimeout(autoT); if (choosing || dead) return; const l = Q.shift(); if (!l) return finish();
      if (!Array.isArray(l)) return ask(l); cur = l; const [id, mood, text] = l; full = text; moods[id] = mood; log.push([id, text]); if (log.length > 80) log.shift(); hooks.line?.(text, id);
      say.classList.toggle('narr', id === 'narr'); who.style.display = id === 'narr' ? 'none' : ''; if (id !== 'narr') { let side = id === left ? 'l' : 'r'; if (id !== left && id !== right) right = id; who.textContent = NAMES[id] || ''; who.className = 'who ' + side + (id.startsWith('n_') ? ' night' : ''); paint('l', left, side === 'l'); paint('r', right, side === 'r'); } else { paint('l', left, false); paint('r', right, false); }
      more.style.visibility = 'hidden'; type();
    };
    const ask = c => { choosing = true; more.style.visibility = 'hidden'; const armed = performance.now() + 350; box.append(choice); c.choice.forEach(o => choice.append(btn(o.t, '', () => { if (performance.now() < armed) return; audio.play('tap'); Object.assign(p.flags, o.set || {}); choosing = false; choice.replaceChildren(); choice.remove(); Q = [...(o.lines || []), ...Q]; log.push(['dodam', '▸ ' + o.t]); next(); }))); };
    const tap = () => { if (performance.now() - opened < 180) return; if (choosing) return; if (i < full.length) { i = full.length; body.textContent = full; ready(); } else next(); };
    const skip = () => { for (const l of Q) if (!Array.isArray(l) && l.choice) { const o = l.choice[0]; for (const k in o.set || {}) p.flags[k] ??= o.set[k]; } if (choosing && !dead) { /* 고르는 중이면 첫 갈래를 기본값으로 */ const o = pendingChoice(scene); for (const k in o?.set || {}) p.flags[k] ??= o.set[k]; } finish(); };
    const sk = el('button', 'sq'); sk.append(icon('skip', 28)); sk.setAttribute('aria-label', '이 장면 건너뛰기'); sk.onclick = e => { e.stopPropagation(); audio.play('tap'); skip(); };
    const au = el('button', 'sq'); au.append(icon('auto', 28)); au.setAttribute('aria-label', '자동 진행'); const mark = () => { au.style.background = S.auto ? '#d9522e' : ''; }; mark(); au.onclick = e => { e.stopPropagation(); S.auto = !S.auto; mark(); hooks.saveSettings?.(); clearTimeout(autoT); if (S.auto && i >= full.length && !choosing) autoT = setTimeout(next, 700); };
    const lg = el('button', 'sq'); lg.append(icon('log', 28)); lg.setAttribute('aria-label', '지난 대사'); lg.onclick = e => { e.stopPropagation(); clearTimeout(autoT); reading = true; showLog(() => { reading = false; if (S.auto && i >= full.length && !choosing && !dead) autoT = setTimeout(next, 900); }); }; tools.append(lg, au, sk);
    box.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; tap(); }); const key = e => { if (['Enter', 'Space', 'KeyE'].includes(e.code) && !e.repeat && !document.querySelector('.scrim')) { e.preventDefault(); tap(); } }; addEventListener('keydown', key);
    const c0 = open(box, () => { }), close = () => { removeEventListener('keydown', key); c0(); }; box._abort = () => { dead = true; clearInterval(timer); clearTimeout(autoT); close(); }; next();
  });
}
const pendingChoice = s => s.lines.find(l => !Array.isArray(l))?.choice[0];
function showLog(closed) { const s = el('div', 'scrim'), p = el('div', 'panel', '<h2>지난 대사</h2>'); for (const [id, t] of log) p.append(el('p', '', `<b>${NAMES[id] || ''}</b> ${t}`)); const f = el('div', 'foot'); s.append(p); const c = open(s, () => end()), end = () => { c(); closed?.(); }; f.append(btn('닫기', '', end)); p.append(f); p.scrollTop = 1e6; }

// ── 공통 창
export function modal(title, text, opts) { return new Promise(r => { const s = el('div', 'scrim'), p = el('div', 'panel', `<h2>${title}</h2><p>${text}</p>`), f = el('div', 'foot'); s.append(p); const c = open(s, () => { c(); r(null); }); for (const o of opts) f.append(btn(o.t, o.cls, () => { audio.play('tap'); c(); r(o.v); })); p.append(f); p.style.maxWidth = '460px'; }); }

export function settings(S, save) {
  return new Promise(r => {
    const s = el('div', 'scrim'), p = el('div', 'panel', '<h2>설정</h2>'), g = el('div', 'set'); s.append(p); p.append(g); const done = () => { c(); save(); r(); }, c = open(s, done);
    const vol = (k, t) => { const l = el('label', '', `<span>${t}</span>`), i = el('input'); i.type = 'range'; i.min = 0; i.max = 100; i.value = S[k] * 100; i.oninput = () => { S[k] = i.value / 100; save(); }; i.onchange = () => audio.play('tap'); l.append(i); g.append(l); };
    const sw = (k, t) => { const l = el('label', '', `<span>${t}</span>`), b = el('button', 'sw' + (S[k] ? ' on' : '')); b.setAttribute('role', 'switch'); b.setAttribute('aria-label', t); b.setAttribute('aria-checked', !!S[k]); b.onclick = e => { e.preventDefault(); S[k] = !S[k]; b.classList.toggle('on', S[k]); b.setAttribute('aria-checked', S[k]); save(); audio.play('tap'); }; l.append(b); g.append(l); };
    const seg = (k, t, o) => { const l = el('div', '', ''), w = el('label', '', `<span>${t}</span>`), b = el('div', 'seg'); for (const [v, n] of o) { const q = el('button', S[k] === v ? 'on' : '', n); q.onclick = e => { e.preventDefault(); S[k] = v; for (const x of b.children) x.classList.toggle('on', x === q); save(); audio.play('tap'); }; b.append(q); } w.append(b); g.append(w); };
    vol('master', '전체 소리'); vol('music', '음악'); vol('sfx', '효과음'); seg('textSpeed', '글자 속도', [[1, '천천히'], [2, '보통'], [3, '한번에']]); seg('font', '글자 크기', [[0.9, '작게'], [1, '보통'], [1.2, '크게']]);
    sw('auto', '대화 자동 진행'); sw('numbers', '피해 숫자'); sw('shake', '화면 흔들림'); sw('flash', '번쩍임'); sw('haptic', '진동'); sw('lite', '효과 줄이기'); const f = el('div', 'foot'); f.append(btn('닫기', 'hot', done)); p.append(f);
  });
}
export function pause(S, save, ctx) {
  return new Promise(r => { const s = el('div', 'scrim'), p = el('div', 'panel', `<h2>잠깐 멈춤</h2>`), f = el('div', 'menu'); f.style.margin = '6px auto'; s.append(p); p.style.maxWidth = '460px'; const end = v => { c(); r(v); }, c = open(s, () => end('go'));
    if (ctx.run) { const w = el('div', 'stats'); w.style.margin = '0 0 14px'; for (const x of ctx.run.weapons) { const q = el('div', 'stat'); q.style.color = '#fff3d6'; q.append(icon(x.id, 30), el('span', '', `${(WEAPONS[x.id] || DISHES[x.id]).name} ${x.lv}`)); w.append(q); } p.append(w); }
    f.append(btn('계속하기', 'hot', () => end('go')), btn('설정', '', async () => { await settings(S, save); }), btn('처음 화면으로', '', async () => { if (await modal('처음 화면으로 갈까요?', ctx.quitText, [{ t: '계속하기', v: 0 }, { t: '나가기', v: 1, cls: 'hot' }])) end('quit'); })); p.append(f); });
}

// ── 레벨업
const cardInfo = (p, c) => { if (c.type === 'rice') return { name: '별쌀 한 줌', desc: '별쌀 +15', ic: 'rice' }; if (c.type === 'card') { const n = p.run.cards[c.id] || 0; return { name: CARDS[c.id].name, desc: CARDS[c.id].desc, ic: c.id, lv: n, max: CARDS[c.id].max }; } if (c.type === 'fuse') { const d = DISHES[c.id], k = p.recipes[c.id]; return { name: k ? d.name : '???', desc: k ? d.desc : '둘을 합치면 무엇이 될까', mix: d.from, ic: k ? c.id : 'question' }; } const d = WEAPONS[c.id] || DISHES[c.id], w = p.run.weapons.find(w => w.id === c.id); return { name: d.name, desc: c.type === 'new' ? d.desc : '더 세게, 더 많이', ic: c.id, lv: w?.lv || 0, max: P.maxLv(c.id) }; };
export function levelUp(p, rng, slots) {
  return new Promise(r => {
    const s = el('div', 'scrim'), wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;justify-items:center;width:100%'; s.append(wrap); const c = open(s), t0 = performance.now(); let used = false;
    const deal = () => { wrap.replaceChildren(); const cs = P.rollCards(p, rng, slots), g = el('div', 'cards'); if (cs.some(x => x.type === 'fuse')) audio.play('ready');
      cs.forEach((k, i) => { const f = cardInfo(p, k), b = el('button', 'card' + (k.type === 'fuse' ? ' fuse' : '')); if (f.mix) { const m = el('div', 'mix'); f.mix.forEach(x => m.append(icon(x, 44))); b.append(m); } else b.append(icon(f.ic, 58)); b.append(el('b', '', f.name), el('small', '', f.desc)); if (f.max) { const q = el('div', 'pips'); for (let j = 0; j < f.max; j++) q.append(el('i', j < f.lv ? 'on' : j === f.lv ? 'next' : '')); b.append(q); }
        b.onclick = async () => { if (used || performance.now() - t0 < 380) return; used = true; const x = P.applyCard(p, k); p.run.pending = Math.max(0, p.run.pending - 1); if (k.type === 'fuse') { audio.play('fuse'); await reveal(k.id, x === 'discover'); } else audio.play('card'); c(); removeEventListener('keydown', key); r(k); }; g.append(b); });
      const top = el('div', 'purse', '한 단계 올랐다'); top.style.color = '#fff3d6'; wrap.append(top, g); if (p.run.rerolls > 0) wrap.append(btn(`다시 뽑기 ${p.run.rerolls}`, 'small', () => { if (used) return; p.run.rerolls--; audio.play('page'); deal(); })); };
    const reveal = (id, first) => new Promise(q => { wrap.replaceChildren(); const b = el('div', 'card fuse'); b.style.cssText = 'display:grid;grid-template-columns:1fr;justify-items:center;text-align:center;width:min(80vw,320px);padding:26px'; b.append(icon(id, 120), el('small', '', first ? '새 요리를 알아냈다' : '완성'), el('b', '', DISHES[id].name), el('small', '', DISHES[id].desc)); wrap.append(b); setTimeout(() => { s.onclick = q; }, 350); setTimeout(q, 2600); });
    const key = e => { const i = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code]; if (i !== undefined) wrap.querySelectorAll('.card')[i]?.click(); }; addEventListener('keydown', key); deal();
  });
}

// ── 영구 성장
export function treePanel(p, after) {
  return new Promise(r => {
    const s = el('div', 'scrim'), q = el('div', 'panel'); s.append(q); const end = () => { c(); r(); }, c = open(s, end);
    const draw = () => { const y = q.scrollTop; q.replaceChildren(); const h = el('div', 'head', '<h2>몸에 밴 것</h2>'), pu = el('div', 'purse'); pu.append(icon('rice', 28), el('span', '', short(p.rice))); h.append(pu); const g = el('div', 'tree');
      for (const id in TREE) { const t = TREE[id], l = P.treeLv(p, id), co = P.treeCost(p, id), mx = l >= t.max, b = el('button', 'node' + (mx ? ' max' : p.rice < co ? ' no' : '')), v = n => (t.v * n > 0 ? '+' : '') + +(t.v * n).toFixed(2) + t.unit; b.append(icon(id, 42), el('b', '', `${t.name} <small>${l}/${t.max}</small>`), el('small', '', `${t.desc} ${v(l)}${mx ? '' : ' → ' + v(l + 1)}`)); const k = el('span', 'cost'); if (mx) k.append(el('span', '', '다 익혔다')); else { const m = el('span'); m.style.cssText = 'display:flex;align-items:center;gap:4px'; m.append(icon('rice', 20), el('span', '', short(co))); k.append(m); } b.append(k); b.onclick = () => { if (P.buyTree(p, id)) { audio.play('buy'); after?.(); draw(); } else { audio.play('deny'); if (!mx) toast(`별쌀이 ${short(co - p.rice)} 모자라요`); } }; g.append(b); }
      const f = el('div', 'foot'); if (Object.keys(p.tree).length) f.append(btn('모두 되돌리기', 'small', async () => { if (await modal('모두 되돌릴까요?', `쓴 별쌀 ${short(P.treeSpent(p))}을 그대로 돌려받아요.${p.phase === 'night' && (p.tree.t_start || p.tree.t_reroll) ? ' 오늘 밤에 이미 쓴 것은 남아요.' : ''}`, [{ t: '그만두기', v: 0 }, { t: '되돌리기', v: 1, cls: 'hot' }])) { P.refundTree(p); after?.(); draw(); } })); f.append(btn('닫기', 'hot', end)); q.append(h, g, f); q.scrollTop = y; }; draw();
  });
}

// ── 장터 사람
export function stall(p, nid, after, openTree) {
  return new Promise(r => {
    const s = el('div', 'scrim'), q = el('div', 'panel nightp'); q.style.maxWidth = '560px'; s.append(q); const end = v => { c(); r(v); }, c = open(s, () => end(null)), day = nid.slice(2);
    const draw = () => { q.replaceChildren(); const h = el('div', 'head', `<h2>${NAMES[nid]}</h2>`), pu = el('div', 'purse'); pu.append(icon('rice', 26), el('span', '', short(p.rice))); h.append(pu); const g = el('div', 'shop'), f = el('div', 'face'); f.append(cv(106, 132, c => Art.drawPortrait(c, nid, p.helped[day] || p.rescued[day] ? 'smile' : 'normal', 0, 0, 106, 132, {}))); g.append(f); const m = el('div'); g.append(m); q.append(h, g);
      if (nid === 'n_seul') { m.append(btn('몸에 밴 것', 'sun', async () => { await openTree(); draw(); })); m.style.cssText = 'display:grid;gap:12px'; m.append(btn('여울목으로 돌아가기', '', async () => { if (await modal('지금 돌아갈까요?', '달이 지기 전이지만, 바로 오후로 갑니다.', [{ t: '더 있기', v: 0 }, { t: '돌아가기', v: 1, cls: 'hot' }])) end('leave'); })); }
      else { const w = WARES[nid], st = P.canBuyWare(p, nid), co = P.wareCost(p, nid), n = p.run.wares[nid]?.n || 0; const t = el('div'); t.style.cssText = 'display:flex;gap:10px;align-items:center'; t.append(icon(w.icon, 52), el('div', '', `<b>${w.name}</b><br>${w.desc.replace('{}', P.wareValue(p, nid))}`)); const b = btn('', 'sun', () => { if (P.buyWare(p, nid)) { audio.play('buy'); after(); draw(); } else audio.play('deny'); }); if (st === 'sold') b.append('오늘 밤은 다 팔렸다'); else if (st === 'full') b.append('더 벼릴 도구가 없다'); else { b.append(icon('rice', 24), el('span', '', short(co))); if (p.rescued[day]) b.append(el('small', '', '낯익은 값')); } b.disabled = st !== 'ok'; b.style.marginTop = '10px'; m.append(t, b, el('small', '', '<br>이번 밤과 다음 해질녘까지')); if (n && st !== 'sold') m.append(el('small', '', ` · 산 개수 ${n}`)); }
      const a = P.askState(p, nid); if (a === 'going') { const A = ASKS[nid], d = el('div', 'quest'); d.append(icon(A.item, 34)); const x = el('div', '', `<b>${A.label}</b> ${A.kind === 'collect' ? p.asks[nid] + ' / ' + A.n : ''}`); x.style.flex = 1; if (A.kind === 'collect') { const me = el('div', 'meter'), i = el('i'); i.style.transform = `scaleX(${p.asks[nid] / A.n})`; me.append(i); x.append(me); } d.append(x); q.append(d); } else if (a === 'done') { const d = el('div', 'quest'); d.append(icon('heart', 28), el('span', '', nid === 'n_seul' ? '여울목의 종탑이 더 오래 버틴다' : '여울목의 그 사람이 더 오래 버틴다')); q.append(d); } else if (!P.askOpen(p, nid)) { const d = el('div', 'quest'); d.append(icon('lock', 28), el('span', '', `장터 사람 ${ASKS[nid].needHelped}명을 도우면 부탁할 게 있는 눈치다`)); q.append(d); }
      const ft = el('div', 'foot'); ft.append(btn('닫기', '', () => end(null))); q.append(ft); }; draw();
  });
}
export { btn, open, $ };
