// 회차를 넘어 남는 상태와 그 변경 규칙. 화면도 시뮬레이터도 여기의 함수로만 바꾼다.
import { PLAYER, TREE, WARES, WARE_GROW, RESCUED_DISCOUNT, ASKS, FRIENDS, EVERYONE, CARDS, SUPPORT, WEAPONS, DISHES, WMAX, DISH_MAX, HELPED, GRIP, RESCUE, SAVED_BONUS, GRIT } from '../data/balance.js';

export const VERSION = 1;
export const newProfile = (seed = 1) => ({
  v: VERSION, seed, phase: 'intro',        // intro stroll day dusk result night ended : 이어하기 지점
  falls: 0, nightT: 0, runStart: null, duskStart: null,     // 쓰러진 횟수(대사의 runs), 밤에 지나간 시간, 해질녘 시작 때의 도구
  loop: 0,                                 // 해질녘을 시작한 횟수
  rice: 0, riceTotal: 0, tree: {}, recipes: {}, rescued: {}, helped: {}, met: {}, asks: {},   // asks[id]=진행 수
  seen: {}, flags: {}, invited: {}, run: newRun(), hist: [], time: 0, kills: 0, cleared: false, bestTower: 0, grit: 0,   // grit=새로 구하지 못하고 쓰러진 날 수
});
// 밤에 얻어 다음 해질녘까지 가는 것
export function newRun() { return { weapons: [{ id: 'ladle', lv: 1 }], cards: {}, wares: {}, level: 1, xp: 0, pending: 0, rerolls: 0 }; }

export const treeLv = (p, id) => p.tree[id] || 0;
export const treeCost = (p, id) => { const t = TREE[id], l = treeLv(p, id); return l >= t.max ? Infinity : Math.round(t.cost * Math.pow(t.grow, l)); };
export function buyTree(p, id) {
  if (!TREE[id]) return false; const c = treeCost(p, id);
  if (!(p.rice >= c)) return false; p.rice -= c; p.tree[id] = treeLv(p, id) + 1; return true;
}
// 밤에는 그 밤에 이미 받은 것(시작 단계, 다시 뽑기)을 되돌리지 못한다
export const keptTonight = (p, id) => p.phase === 'night' && (id === 't_start' || id === 't_reroll');
export function treeSpent(p) { let s = 0; for (const id in p.tree) if (!keptTonight(p, id)) for (let l = 0; l < p.tree[id]; l++) s += Math.round(TREE[id].cost * Math.pow(TREE[id].grow, l)); return s; }
export function refundTree(p) { const s = treeSpent(p); p.rice += s; p.tree = Object.fromEntries(Object.entries(p.tree).filter(([id]) => keptTonight(p, id))); return s; }   // 되돌리기는 언제나 공짜: 막다른 선택이 없다

const day = nid => nid.slice(2);
export const wareCost = (p, nid) => {
  const w = WARES[nid], n = p.run.wares[nid]?.n || 0;
  return Math.round(w.cost * (1 + WARE_GROW * Math.max(0, p.loop - 1)) * (1 + n) * (p.rescued[day(nid)] ? 1 - RESCUED_DISCOUNT : 1));
};
export const wareValue = (p, nid) => p.rescued[day(nid)] ? WARES[nid].best : WARES[nid].good;
export function canBuyWare(p, nid) {
  const n = p.run.wares[nid]?.n || 0; if (n >= WARES[nid].stock) return 'sold';
  if (nid === 'n_maru' && !p.run.weapons.some(w => w.lv < maxLv(w.id))) return 'full';
  return p.rice >= wareCost(p, nid) ? 'ok' : 'poor';
}
export function buyWare(p, nid) {
  if (canBuyWare(p, nid) !== 'ok') return false;
  const v = wareValue(p, nid); p.rice -= wareCost(p, nid);
  const e = p.run.wares[nid] || (p.run.wares[nid] = { n: 0, v: 0 }); e.n++; e.v = v;
  if (nid === 'n_maru') for (let i = 0; i < v; i++) { const w = p.run.weapons.filter(w => w.lv < maxLv(w.id)).sort((a, b) => a.lv - b.lv)[0]; if (w) w.lv++; }
  return true;
}
export const maxLv = id => DISHES[id] ? DISH_MAX : WMAX;

export function calcStats(p, where) {
  const T = id => treeLv(p, id) * TREE[id].v, K = id => (p.run.cards[id] || 0) * CARDS[id].v, W = id => p.run.wares[id]?.v || 0;
  const r = where === 'town' ? p.live || {} : {};   // 이번 해질녘에 식당에 도착해 있는 사람
  const perm = (1 + T('t_atk') / 100) * (1 + savedCount(p) * SAVED_BONUS.dmg) * (1 + gritOf(p) * GRIT.dmg);
  return {
    hp: PLAYER.hp + gritOf(p) * GRIT.hp + savedCount(p) * SAVED_BONUS.hp + T('t_hp') + K('c_hp') + W('n_harin'),
    dmg: perm * (1 + K('c_dmg')), atkPerm: perm,
    haste: 1 + K('c_haste') + W('n_sora') / 100 + (r.sora ? SUPPORT.sora.haste : 0),
    area: 1 + K('c_area'),
    speed: PLAYER.speed * (1 + T('t_speed') / 100 + K('c_speed') + W('n_manbok') / 100),
    regen: PLAYER.regen + T('t_regen') + K('c_regen') + (r.harin ? SUPPORT.harin.regen : 0),
    crit: PLAYER.crit + T('t_crit') / 100 + K('c_crit'), critMul: PLAYER.critMul,
    magnet: PLAYER.magnet * (1 + T('t_magnet') / 100 + K('c_magnet') + (r.bori ? SUPPORT.bori.magnet : 0)),
    dashCd: PLAYER.dashCd * Math.max(0.3, 1 + T('t_dash') / 100 - W('n_garam') / 100 - (r.garam ? SUPPORT.garam.dash : 0)),
    greed: 1 + T('t_greed') / 100 + W('n_bori') / 100,
    guard: r.maru ? SUPPORT.maru.guard : 0,
    grip: GRIP + T('t_hand'), nightLen: T('t_night') + W('n_eungyeol'),
  };
}
export const waitOf = (p, id) => (RESCUE[id].wait || 0) * (p.helped[id] ? HELPED.wait : 1);
export const gritOf = p => Math.min(GRIT.max, p.grit || 0);
export const savedCount = p => EVERYONE.filter(id => p.rescued[id]).length;
export const allFriendsLive = p => FRIENDS.every(id => p.live?.[id]);

export function beginRunForNight(p) { p.run = newRun(); p.run.weapons[0].lv += treeLv(p, 't_start'); p.run.rerolls = treeLv(p, 't_reroll'); p.live = {}; }
export function askState(p, nid) {
  const id = day(nid); if (p.helped[id]) return 'done'; if (p.asks[nid] === undefined) return 'new';
  return (p.asks[nid] >= (ASKS[nid].n || 1)) ? 'ready' : 'going';
}
export const askOpen = (p, nid) => !ASKS[nid].needHelped || Object.keys(p.helped).length >= ASKS[nid].needHelped;
export function acceptAsk(p, nid) { if (askState(p, nid) !== 'new' || !askOpen(p, nid)) return false; p.asks[nid] = 0; return true; }
export function finishAsk(p, nid) {
  if (askState(p, nid) !== 'ready') return 0; p.helped[day(nid)] = true;
  const r = ASKS[nid].rice; p.rice += r; p.riceTotal += r; return r;
}

// 레벨업 카드 셋. 합칠 수 있으면 합치기가 반드시 하나 나온다.
export function rollCards(p, rng, slots) {
  const run = p.run, have = Object.fromEntries(run.weapons.map(w => [w.id, w.lv])), out = [];
  const fus = Object.keys(DISHES).filter(d => !have[d] && DISHES[d].from.every(f => have[f] >= 3));
  if (fus.length) out.push({ type: 'fuse', id: rng.pick(fus) });
  const pool = {};
  for (const w of run.weapons) if (w.lv < maxLv(w.id)) pool['up:' + w.id] = DISHES[w.id] ? 5 : 4.2;
  if (run.weapons.length < slots) for (const id in WEAPONS) {
    if (have[id] || run.weapons.some(w => DISHES[w.id]?.from.includes(id) && w.lv < 1)) continue;
    pool['new:' + id] = Object.values(DISHES).some(d => d.from.includes(id) && d.from.some(f => have[f])) ? 2.4 : 1.5;
  }
  for (const id in CARDS) if ((run.cards[id] || 0) < CARDS[id].max) pool['card:' + id] = 1.1;
  while (out.length < 3 && Object.keys(pool).length) { const k = rng.weighted(pool); delete pool[k]; const [type, id] = k.split(':'); out.push({ type, id }); }
  while (out.length < 3) out.push({ type: 'rice', id: 'rice' });
  return out;
}
export function applyCard(p, c) {
  const run = p.run;
  if (c.type === 'up') { const w = run.weapons.find(w => w.id === c.id); if (w && w.lv < maxLv(w.id)) w.lv++; }
  else if (c.type === 'new') { if (!run.weapons.some(w => w.id === c.id)) run.weapons.push({ id: c.id, lv: 1 }); }
  else if (c.type === 'card') run.cards[c.id] = (run.cards[c.id] || 0) + 1;
  else if (c.type === 'fuse') {
    const f = DISHES[c.id].from; if (!f.every(id => run.weapons.some(w => w.id === id && w.lv >= 3))) return false;
    run.weapons = run.weapons.filter(w => !f.includes(w.id)); run.weapons.unshift({ id: c.id, lv: 1 }); const first = !p.recipes[c.id]; p.recipes[c.id] = true; return first ? 'discover' : true;
  } else if (c.type === 'rice') { p.rice += 15; p.riceTotal += 15; }
  return true;
}
