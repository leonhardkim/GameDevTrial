// 대사 검사: node tools/check-scenes.mjs
import { SCENES, BARKS, NAMES } from '../game/src/data/scenes.js';

const TOWN7 = ['bori', 'manbok', 'eungyeol', 'harin', 'maru', 'garam', 'sora'];
const TOWN = [...TOWN7, 'seul'];
const NIGHT = TOWN.map((i) => 'n_' + i);
const IDS = new Set(['dodam', ...TOWN, ...NIGHT, 'narr']);
const MOODS = new Set('normal smile laugh angry sad shock shy cry'.split(' '));
const WHEN = new Set(['runs', 'saved', 'rescued', 'notRescued', 'helped', 'notHelped', 'flag', 'seen']);
const errs = [];
const err = (m) => errs.push(m);
const len = (s) => [...s].length;

// trigger → [최소 개수, 최소 줄, 최대 줄]
const need = {
  intro: [1, 8, 14], dusk: [1, 4, 7], crack: [1, 3, 5], seul_fall: [1, 3, 5], death1: [1, 4, 7], death: [4, 1, 3],
  night1: [1, 6, 10], dawn: [5, 1, 3], day: [14, 3, 7], first_run_to_shelter: [1, 2, 4],
  seul_refuse: [1, 4, 6], seul_go: [1, 5, 8], maw: [1, 3, 5], maw_half: [1, 8, 9], maw_dead: [1, 2, 4],
  ending: [1, 14, 24], ending_menu: [3, 2, 4], tower_hold: [3, 1, 2],
};
for (const i of TOWN) { need['deliver:' + i] = [1, 6, 11]; need['epilogue:' + i] = [1, 1, 2]; }
for (const i of TOWN7) {
  need['rescue_start:' + i] = [1, 2, 4]; need['rescue_done:' + i] = [1, 3, 5]; need['meet:n_' + i] = [1, 4, 8];
}
for (const i of NIGHT) { need['ask:' + i] = [1, 3, 6]; need['done:' + i] = [1, 3, 6]; need['chat:' + i] = [3, 2, 4]; }

const by = {}, seenIds = new Set(), setFlags = {}, usedFlags = [];
let lineCount = 0, choiceScenes = 0;

function checkLines(s, lines) { // 돌려주는 값: 화면에 실제로 나오는 최대 줄 수
  let n = 0;
  for (const l of lines) {
    if (Array.isArray(l)) {
      const [who, mood, text] = l;
      n++; lineCount++;
      if (l.length !== 3 || typeof text !== 'string' || !text) err(`${s.id}: 줄 형식 오류 ${JSON.stringify(l)}`);
      if (!IDS.has(who)) err(`${s.id}: 모르는 화자 ${who}`);
      if (!MOODS.has(mood)) err(`${s.id}: 모르는 mood ${mood}`);
      if (len(text) > 45) err(`${s.id}: ${len(text)}자 > 45 "${text}"`);
      // 성별 호칭, 여울목 사람의 회차 언급
      if (/(^|[^가-힣])(형|오빠|언니|누나)([^가-힣]|$|은|는|이|가|도|아)/.test(text)) err(`${s.id}: 성별 호칭 "${text}"`);
      if (TOWN.includes(who) && /지난번|저번|회차|회귀|또 죽/.test(text)) err(`${s.id}: 기억 규칙 의심 "${text}"`);
      if (/…|\.\.\./.test(text)) err(`${s.id}: 말줄임표 "${text}"`);
    } else if (l && Array.isArray(l.choice)) {
      choiceScenes++;
      if (l.choice.length < 2 || l.choice.length > 3) err(`${s.id}: 선택지는 2~3개`);
      let m = 0;
      for (const c of l.choice) {
        if (!c.t || len(c.t) > 16) err(`${s.id}: 선택지 길이 "${c.t}"`);
        for (const [k, v] of Object.entries(c.set || {})) (setFlags[k] ??= new Set()).add(v);
        m = Math.max(m, checkLines(s, c.lines || []));
      }
      n += m;
    } else err(`${s.id}: 알 수 없는 줄`);
  }
  return n;
}

for (const s of SCENES) {
  if (seenIds.has(s.id)) err(`id 중복 ${s.id}`);
  seenIds.add(s.id);
  (by[s.trigger] ??= []).push(s);
  const n = checkLines(s, s.lines);
  const r = need[s.trigger];
  if (!r) err(`${s.id}: 계약에 없는 trigger ${s.trigger}`);
  else if (n < r[1] || n > r[2]) err(`${s.id}: ${n}줄 (기준 ${r[1]}~${r[2]})`);
  for (const [k, v] of Object.entries(s.when || {})) {
    if (!WHEN.has(k)) err(`${s.id}: 모르는 when ${k}`);
    if ((k === 'runs' || k === 'saved') && !(Array.isArray(v) && v.length === 2 && v[0] <= v[1])) err(`${s.id}: ${k} 범위`);
    if (/escued|elped/.test(k)) for (const i of [v].flat()) if (!TOWN.includes(i)) err(`${s.id}: ${k} 대상 ${i}`);
    if (k === 'flag') for (const [a, b] of Object.entries(v)) usedFlags.push([s.id, a, b]);
  }
}
for (const s of SCENES) if (s.when?.seen) for (const i of [s.when.seen].flat()) if (!seenIds.has(i)) err(`${s.id}: 없는 장면 ${i}`);
for (const [t, r] of Object.entries(need)) if ((by[t]?.length || 0) < r[0]) err(`trigger 부족 ${t}: ${by[t]?.length || 0}/${r[0]}`);
for (const [id, k, v] of usedFlags) if (!setFlags[k]?.has(v)) err(`${id}: set되지 않는 flag ${k}=${v}`);

const speaks = (s, who) => s.lines.some((l) => l[0] === who);
if (by.day.filter((s) => !s.when).length < 5) err('무조건 나오는 day 장면이 5개 미만');
if (by.day.filter((s) => speaks(s, 'seul')).length < 5) err('윤슬이 나오는 day 장면이 5개 미만');
for (const i of TOWN) for (const t of ['ending', 'maw_half']) if (!speaks(by[t][0], i)) err(`${t}: ${i} 대사 없음`);
// 당근×국 어느 조합이든 ending_menu가 나온다
for (const carrot of setFlags.carrot) for (const soup of setFlags.soup) {
  const f = { carrot, soup };
  if (!by.ending_menu.some((s) => Object.entries(s.when.flag).every(([k, v]) => f[k] === v))) err(`ending_menu 없음 ${carrot}/${soup}`);
}

const cnt = { help: 3, follow: 3, down: 2, safe: 2, need: 3, run: 3, support: 2 };
let barkCount = 0;
const bark = (id, k, n) => {
  const a = BARKS[id]?.[k];
  if (!Array.isArray(a) || a.length !== n) return err(`BARKS ${id}.${k}: ${a?.length}/${n}`);
  for (const t of a) { barkCount++; if (!t || len(t) > 18) err(`BARKS ${id}.${k}: ${len(t)}자 "${t}"`); }
};
for (const i of TOWN) for (const k in cnt) bark(i, k, cnt[k]);
for (const i of NIGHT) for (const k in cnt) bark(i, k, k === 'help' || k === 'follow' ? 2 : 0);
for (const [k, n] of Object.entries({ help: 0, hurt: 2, low: 2, level: 2 })) bark('dodam', k, n);
for (const i of IDS) if (typeof NAMES[i] !== 'string') err(`NAMES 없음 ${i}`);

if (errs.length) { console.error(errs.join('\n')); console.error(`\n실패 ${errs.length}건`); process.exit(1); }
console.log(`통과: 장면 ${SCENES.length}, 줄 ${lineCount}, 선택 ${choiceScenes}, 외침 ${barkCount}`);
console.log('flag: ' + Object.entries(setFlags).map(([k, v]) => `${k}=${[...v].join('|')}`).join('  '));
