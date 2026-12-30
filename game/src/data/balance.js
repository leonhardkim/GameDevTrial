// 모든 수치는 여기에만 둔다. 규칙 코드는 이 표를 읽기만 한다.
export const PLAYER = { hp: 100, speed: 168, magnet: 62, regen: 0, crit: 0.05, critMul: 2, dashCd: 3, dashTime: 0.2, dashSpeed: 640, contactCd: 0.5, r: 13 };

// hp/dmg/spd/r, xp=경험, rice=별쌀을 떨굴 확률(1 이상이면 개수)
export const FOES = {
  crumb:   { hp: 11,  dmg: 6,  spd: 66,  r: 14, xp: 1, rice: 0.22 },
  runner:  { hp: 17,  dmg: 7,  spd: 128, r: 13, xp: 2, rice: 0.28 },
  lump:    { hp: 95,  dmg: 15, spd: 46,  r: 26, xp: 5, rice: 0.8, heavy: 0.3 },
  spitter: { hp: 38,  dmg: 9,  spd: 56,  r: 18, xp: 4, rice: 0.5, shoot: 2.6 },
  shell:   { hp: 230, dmg: 16, spd: 52,  r: 23, xp: 9, rice: 1.2, heavy: 0.3, armor: 4 },
  wisp:    { hp: 12,  dmg: 5,  spd: 58,  r: 14, xp: 1, rice: 0.4 },
  moth:    { hp: 26,  dmg: 8,  spd: 120, r: 15, xp: 2, rice: 0.55 },
  golem:   { hp: 260, dmg: 18, spd: 42,  r: 30, xp: 10, rice: 3, heavy: 0.2, armor: 4 },
  gnaw:    { hp: 700, dmg: 26, spd: 92, r: 38, xp: 40, rice: 14, heavy: 0.1, elite: true, armor: 5 },
  earless: { hp: 26000, dmg: 34, spd: 60, r: 54, xp: 90, rice: 40, heavy: 0.02, elite: true, shoot: 2.2, ring: 9, armor: 6, leash: 330 },
  mothking:{ hp: 7000, dmg: 20, spd: 130, r: 34, xp: 60, rice: 30, heavy: 0.1, elite: true, draw: 'moth' },
  golemking:{ hp: 26000, dmg: 30, spd: 48, r: 54, xp: 120, rice: 60, heavy: 0, elite: true, draw: 'golem', armor: 8 },
  boss_moon:{ hp: 60000, dmg: 30, spd: 74, r: 60, xp: 200, rice: 150, heavy: 0, elite: true, shoot: 1.9, ring: 14, armor: 8 },
  rubble:  { hp: 9000, dmg: 0, spd: 0, r: 46, xp: 0, rice: 0, heavy: 0, still: true },
  maw:     { hp: 210000, dmg: 34, spd: 34, r: 150, xp: 0, rice: 0, heavy: 0, elite: true, armor: 8 },
};
export const FOE_CAP = 230;

// 해질녘의 위협. 회차와 무관한 고정표: t초부터 초당 rate마리. mix는 가중치.
// north: 북쪽일수록 체력이 오르는 정도.
export const DUSK = {
  grace: 5,
  waves: [
    { t: 0,   rate: 1.5, mix: { crumb: 1 } },
    { t: 15,  rate: 2.4, mix: { crumb: 6, runner: 1 } },
    { t: 45,  rate: 3.2, mix: { crumb: 5, runner: 3, lump: 1 } },
    { t: 85,  rate: 4.0, mix: { crumb: 5, runner: 3, lump: 1.5, spitter: 1.5 } },
    { t: 130, rate: 4.8, mix: { crumb: 4, runner: 4, lump: 2, spitter: 2, shell: 1 } },
    { t: 190, rate: 5.8, mix: { crumb: 3, runner: 4, lump: 3, spitter: 2, shell: 2 } },
    { t: 260, rate: 7.0, mix: { runner: 4, lump: 3, spitter: 3, shell: 3 } },
  ],
  hp: 1.5, hpPerMin: 0.9, dmg: 1.25, dmgPerMin: 0.28, north: 1.6,
  fallenRate: 1.7, fallenHp: 1.5,          // 종탑이 무너진 뒤
  gnawEvery: 38, gnawAfterFall: 20,        // 정예 추격자
  towerBase: 26, towerPerFriend: 38,       // 종탑이 버티는 시간
  starve: 45, starveRate: 0.035,           // 종탑이 무너지고 45초 뒤부터 적 피해가 초당 늘어난다. 끝없는 버티기 방지
};
// 각자를 둘러싸고 졸고 있는 무리. 늘 같은 자리, 같은 수, 같은 세기.
export const GUARDS = {
  bori:     { hp: 1.3, dmg: 1.1, pack: { crumb: 9 } },
  garam:    { hp: 2.4, dmg: 1.3, pack: { runner: 12 } },
  manbok:   { hp: 4.5, dmg: 1.6, pack: { crumb: 12, lump: 4 } },
  harin:    { hp: 7,   dmg: 1.9, pack: { crumb: 14, spitter: 6, lump: 3 } },
  eungyeol: { hp: 11,  dmg: 2.2, pack: { runner: 16, lump: 5 } },
  maru:     { hp: 16,  dmg: 2.5, pack: { lump: 6, shell: 6, spitter: 5 } },
  sora:     { hp: 22,  dmg: 2.8, pack: { runner: 14, shell: 5, spitter: 5 } },
};
export const SAVED_BONUS = { dmg: 0.10, hp: 10 };   // 식탁에 의자가 하나 찰 때마다 영구히
export const MAW = { summon: 5.5, ring: 3.4, slam: 4.6, pull: 13, slamDmg: 38, ringN: 16, start: { x: 1200, y: 1960 } };

export const NIGHT = {
  len: 230, townSlow: 0.3,                 // 장터 안에서는 달이 천천히 진다
  safeR: 300,
  rings: [
    { r: 300,  rate: 2.4, hp: 1.2, dmg: 1,   rice: 0.7, xp: 1,   mix: { wisp: 6, moth: 1 } },
    { r: 620,  rate: 3.4, hp: 5,   dmg: 1.9, rice: 1.5, xp: 1.9,   mix: { wisp: 4, moth: 3, golem: 0.5 } },
    { r: 930,  rate: 4.4, hp: 18,  dmg: 3.2, rice: 3.2, xp: 3.6, mix: { wisp: 2, moth: 4, golem: 1.4 } },
  ],
  hpPerMin: 0.3,
};

export const LEVEL = { base: 6, step: 5, pow: 1.45 };
export const xpNeed = lv => Math.round(LEVEL.base + LEVEL.step * Math.pow(lv - 1, LEVEL.pow));

export const SLOTS = 4;
export const WMAX = 5;
export const FUSE_AT = 3;
export const WEAPONS = {
  ladle:  { name: '국자',     dmg: 13, cd: 0.85, desc: '앞을 크게 휘두른다' },
  chop:   { name: '젓가락',   dmg: 11, cd: 0.95, desc: '가까운 적을 꿰뚫는다' },
  lid:    { name: '냄비뚜껑', dmg: 9,  cd: 0,    desc: '몸 주위를 돌며 밀쳐낸다' },
  chili:  { name: '고춧가루', dmg: 5,  cd: 1.5,  desc: '매운 구름. 불이 붙는다' },
  pot:    { name: '뚝배기',   dmg: 30, cd: 2.0,  desc: '던지면 터진다' },
  noodle: { name: '국수',     dmg: 15, cd: 1.35, desc: '양옆으로 채찍질. 느려진다' },
  rice:   { name: '주먹밥',   dmg: 13, cd: 1.5,  desc: '적 사이를 튕겨 다닌다' },
  bell:   { name: '방울',     dmg: 12, cd: 2.4,  desc: '둥근 울림. 잠깐 멈춘다' },
};
export const LV_DMG = 0.38;                // 단계당 피해 증가
export const DISHES = {
  d_fire:    { name: '불맛 볶음',     from: ['ladle', 'chili'],  dmg: 17, cd: 2.0,  desc: '불길이 몸 주위를 휩쓴다' },
  d_bibim:   { name: '비빔국수',      from: ['chop', 'noodle'],  dmg: 24, cd: 0.62, desc: '젓가락이 부채꼴로 쏟아진다' },
  d_gong:    { name: '징',            from: ['lid', 'bell'],     dmg: 24, cd: 0,    desc: '도는 징이 부딪히면 울린다' },
  d_yuk:     { name: '육개장',        from: ['pot', 'chili'],    dmg: 18, cd: 1.7,  desc: '바닥이 펄펄 끓는다' },
  d_gimbap:  { name: '왕김밥',        from: ['rice', 'chop'],    dmg: 60, cd: 1.9,  desc: '굴러가며 다 깔아뭉갠다' },
  d_gukbap:  { name: '국밥 한 그릇',  from: ['pot', 'ladle'],    dmg: 78, cd: 1.9,  desc: '쾅. 맞힌 만큼 든든하다' },
  d_janchi:  { name: '잔치국수',      from: ['noodle', 'bell'],  dmg: 46, cd: 1.15, desc: '면발이 적에서 적으로 이어진다' },
  d_dosirak: { name: '도시락',        from: ['rice', 'lid'],     dmg: 19, cd: 5.0,  desc: '내려놓으면 스스로 싸운다' },
};
export const DISH_MAX = 3;
export const CARDS = {
  c_dmg:    { name: '손맛',     desc: '피해 +12%',        v: 0.12, max: 8 },
  c_haste:  { name: '손놀림',   desc: '공격 속도 +10%',   v: 0.10, max: 6 },
  c_area:   { name: '큰손',     desc: '공격 범위 +10%',   v: 0.10, max: 6 },
  c_hp:     { name: '든든함',   desc: '최대 체력 +20',    v: 20,   max: 6 },
  c_speed:  { name: '종종걸음', desc: '이동 속도 +6%',    v: 0.06, max: 5 },
  c_magnet: { name: '알뜰함',   desc: '줍는 범위 +30%',   v: 0.30, max: 4 },
  c_regen:  { name: '뜨끈함',   desc: '초당 회복 +0.6',   v: 0.6,  max: 5 },
  c_crit:   { name: '눈썰미',   desc: '치명타 +6%',       v: 0.06, max: 5 },
};

// 몸에 밴 것: 영구 성장. cost*grow^단계
export const TREE = {
  t_atk:    { name: '손목 힘',   desc: '피해',            unit: '%',  v: 12, max: 20, cost: 18, grow: 1.36 },
  t_hp:     { name: '밥심',      desc: '최대 체력',       unit: '',   v: 14, max: 15, cost: 15, grow: 1.36 },
  t_speed:  { name: '배달 다리', desc: '이동 속도',       unit: '%',  v: 3,  max: 8,  cost: 30, grow: 1.60 },
  t_regen:  { name: '속풀이',    desc: '초당 회복',       unit: '',   v: 0.35, max: 8, cost: 30, grow: 1.50 },
  t_crit:   { name: '칼눈',      desc: '치명타',          unit: '%',  v: 3,  max: 8,  cost: 35, grow: 1.50 },
  t_magnet: { name: '싹싹함',    desc: '줍는 범위',       unit: '%',  v: 20, max: 6,  cost: 20, grow: 1.55 },
  t_hand:   { name: '꼭 잡은 손', desc: '손잡은 사람 버티기', unit: '', v: 1, max: 4, cost: 45, grow: 1.90 },
  t_dash:   { name: '골목 지름길', desc: '대시 대기',     unit: '%',  v: -8, max: 5,  cost: 40, grow: 1.65 },
  t_greed:  { name: '덤',        desc: '별쌀',            unit: '%',  v: 12, max: 8,  cost: 40, grow: 1.60 },
  t_night:  { name: '밤눈',      desc: '달이 머무는 시간', unit: '초', v: 12, max: 6,  cost: 50, grow: 1.75 },
  t_start:  { name: '손에 익은 도구', desc: '시작 단계',  unit: '',   v: 1,  max: 4,  cost: 90, grow: 2.30 },
  t_reroll: { name: '변덕',      desc: '다시 뽑기',       unit: '번', v: 1,  max: 4,  cost: 35, grow: 1.80 },
};

// 장터 물건: 이번 밤과 다음 해질녘까지. rescued면 값이 싸지고 효과가 커진다(good→best).
export const WARES = {
  n_bori:     { icon: 'w_lamp',   name: '등불',       desc: '별쌀 +{}%',        good: 25, best: 45, cost: 25, stock: 1 },
  n_manbok:   { icon: 'w_boat',   name: '물길 신발',  desc: '이동 속도 +{}%',   good: 8,  best: 14, cost: 35, stock: 1 },
  n_eungyeol: { icon: 'w_cart',   name: '느린 수레',  desc: '달이 {}초 더 머문다', good: 30, best: 50, cost: 40, stock: 1 },
  n_harin:    { icon: 'w_potion', name: '안 죽는 독약', desc: '최대 체력 +{}',  good: 35, best: 65, cost: 45, stock: 1 },
  n_maru:     { icon: 'w_anvil',  name: '벼림',       desc: '도구 {}단 올리기', good: 1,  best: 2,  cost: 60, stock: 2 },
  n_garam:    { icon: 'w_letter', name: '빠른 편지',  desc: '대시 대기 -{}%',   good: 20, best: 35, cost: 40, stock: 1 },
  n_sora:     { icon: 'w_tune',   name: '가락',       desc: '공격 속도 +{}%',   good: 12, best: 20, cost: 60, stock: 1 },
};
export const WARE_GROW = 0.35;             // 회차가 늘수록 오르는 기본 값
export const RESCUED_DISCOUNT = 0.4;

// 부탁: 밤 사람마다 평생 한 번
export const ASKS = {
  n_bori:     { kind: 'collect', n: 5, ring: [380, 560],  item: 'w_lamp',   label: '등불 켜기',      rice: 40 },
  n_manbok:   { kind: 'collect', n: 4, ring: [520, 760],  item: 'w_boat',   label: '노 조각',        rice: 60 },
  n_sora:     { kind: 'collect', n: 5, ring: [640, 860],  item: 'w_tune',   label: '음표',           rice: 90 },
  n_harin:    { kind: 'collect', n: 6, ring: [700, 920],  item: 'w_potion', label: '달빛 약초',      rice: 110 },
  n_eungyeol: { kind: 'elite',   foe: 'mothking',  at: 800,  item: 'w_cart',  label: '나방 우두머리', rice: 130 },
  n_garam:    { kind: 'collect', n: 3, ring: [1000, 1160], item: 'w_letter', label: '비석',          rice: 180 },
  n_maru:     { kind: 'elite',   foe: 'golemking', at: 1040, item: 'w_anvil', label: '돌거인',       rice: 240 },
  n_seul:     { kind: 'elite',   foe: 'boss_moon', at: 1120, item: 'w_moon',  label: '달 갉는 것',   rice: 400, needHelped: 4 },
};

// 구출. wait=버티는 시간(초), pace=손잡았을 때 걸음 배율
export const RESCUE = {
  bori:     { kind: 'reach', wait: 60,  pace: 1.0 },
  garam:    { kind: 'chase', wait: 95,  pace: 1.0, speed: 212, speedHelped: 178 },
  manbok:   { kind: 'reach', wait: 95,  pace: 0.62, paceHelped: 0.8 },
  harin:    { kind: 'clear', wait: 135, pace: 0.95, need: 30, r: 340 },
  eungyeol: { kind: 'hold',  wait: 140, pace: 1.0, need: 15, r: 170 },
  maru:     { kind: 'break', wait: 165, pace: 0.85 },
  sora:     { kind: 'elite', wait: 185, pace: 0.9 },
  seul:     { kind: 'final', pace: 1.0 },
};
export const FRIENDS = ['bori', 'garam', 'manbok', 'harin', 'eungyeol', 'maru', 'sora'];
export const EVERYONE = [...FRIENDS, 'seul'];
export const HELPED = { wait: 1.5, grip: 2, down: 8 };
export const GRIP = 3, DOWN_TIME = 14, CHAIN_GAP = 34, CHAIN_SLOW = 0.03;

export const SUPPORT = {
  bori:     { magnet: 0.6, name: '줍는 범위', icon: 'c_magnet' },
  manbok:   { every: 13, r: 270, hold: 2.4, name: '투망', icon: 'net' },
  eungyeol: { every: 22, dmg: 220, name: '막차', icon: 'bus' },
  harin:    { regen: 1.6, name: '응급처치', icon: 'heart' },
  maru:     { guard: 0.18, name: '방책', icon: 'w_anvil' },
  garam:    { dash: 0.35, dmg: 60, name: '이어달리기', icon: 'dash' },
  sora:     { haste: 0.18, name: '응원가', icon: 'w_tune' },
  seul:     { every: 9, stun: 1.2, name: '저녁 종', icon: 'bell' },
};
export const SUPPORT_SCALE = 0.35;         // 지원 피해는 영구 공격력의 이만큼을 함께 받는다
