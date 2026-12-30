// 지형과 사람 자리. p={type,x,y,w,h}: x,y는 앞변 가운데, w/h는 바닥 충돌 사각형. solid:false면 통과.
const P = (type, x, y, w, h, o) => ({ type, x, y, w, h, ...o });
export const TOWN = {
  id: 'town', w: 2400, h: 2600,
  bounds: { x0: 275, y0: 170, x1: 2360, y1: 2565 },
  start: { x: 1200, y: 2450 },
  door: { x: 1200, y: 2392 }, safe: { x: 1200, y: 2350, r: 205 },
  tower: { x: 1200, y: 285 },
  props: [
    P('diner', 1200, 2380, 240, 100), P('tower', 1200, 220, 130, 60),
    P('playground', 560, 2010, 150, 40, { solid: false }), P('slide', 680, 2030, 70, 40),
    P('school', 1900, 1960, 320, 110), P('clinic', 1720, 1440, 200, 90),
    P('busstop', 1330, 1225, 90, 24), P('karaoke', 620, 820, 220, 100),
    P('carpentry', 2020, 790, 230, 100), P('pier', 270, 1540, 150, 60, { solid: false }), P('boat', 215, 1580, 90, 40, { solid: false }),
    P('house', 860, 2200, 150, 80), P('house2', 1580, 2230, 150, 80), P('house', 420, 2320, 150, 80),
    P('house2', 900, 1840, 150, 80), P('house', 1480, 1860, 150, 80), P('house2', 640, 1520, 150, 80),
    P('house', 930, 1420, 150, 80), P('house2', 2140, 1480, 150, 80), P('house', 1480, 760, 150, 80),
    P('house2', 920, 700, 150, 80), P('house', 1700, 560, 150, 80), P('house2', 640, 480, 150, 80),
    P('house', 2160, 2300, 150, 80), P('house2', 1950, 1180, 150, 80), P('house', 480, 1180, 150, 80),
    P('tree', 1060, 2090, 26, 16), P('tree', 1350, 2070, 26, 16), P('pine', 420, 700, 26, 16), P('pine', 1010, 420, 26, 16),
    P('pine', 1390, 430, 26, 16), P('tree', 800, 1240, 26, 16), P('tree', 1560, 1080, 26, 16), P('tree', 2260, 2000, 26, 16),
    P('pine', 2220, 640, 26, 16), P('pine', 1900, 380, 26, 16), P('tree', 470, 1820, 26, 16), P('tree', 1700, 2430, 26, 16),
    P('tree', 760, 2440, 26, 16), P('pine', 420, 380, 26, 16), P('tree', 1080, 1080, 26, 16), P('tree', 2280, 1080, 26, 16),
    P('lamp', 1100, 1990, 12, 8), P('lamp', 1300, 1560, 12, 8), P('lamp', 1100, 1040, 12, 8), P('lamp', 1300, 640, 12, 8),
    P('bench', 1090, 1310, 60, 18), P('bench', 780, 2060, 60, 18), P('well', 1420, 1500, 50, 30),
    P('sign', 1310, 2210, 24, 10), P('crate', 1890, 880, 40, 24), P('crate', 420, 1480, 40, 24),
    P('flower', 1040, 2420, 50, 14, { solid: false }), P('flower', 1370, 2420, 50, 14, { solid: false }),
    P('flower', 1590, 1470, 50, 14, { solid: false }), P('flower', 760, 1640, 50, 14, { solid: false }),
    P('fence', 1650, 2010, 120, 10), P('fence', 2130, 2010, 120, 10), P('fence', 470, 2120, 120, 10),
    P('rock', 320, 1900, 50, 24), P('rock', 330, 1050, 50, 24), P('rock', 310, 600, 50, 24),
  ],
  people: {
    bori: { x: 735, y: 2035 }, garam: { x: 1900, y: 2030 }, manbok: { x: 350, y: 1530 }, harin: { x: 1720, y: 1500 },
    eungyeol: { x: 1300, y: 1265 }, maru: { x: 1960, y: 860 }, sora: { x: 620, y: 890 }, seul: { x: 1200, y: 285 },
  },
  // 스스로 뛰는 길(식당 앞까지)
  roads: {
    bori: [[735, 2095], [960, 2100], [1000, 2290], [1040, 2430]], garam: [[1640, 2100], [1405, 2110], [1390, 2300], [1370, 2430]],
    manbok: [[420, 1650], [1200, 1650], [1200, 2228], [1045, 2238], [1040, 2430]], harin: [[1700, 1650], [1200, 1650], [1200, 2228], [1360, 2238], [1370, 2430]],
    eungyeol: [[1200, 1290], [1200, 2228], [1360, 2238], [1370, 2430]], maru: [[1960, 905], [1200, 905], [1200, 2228], [1360, 2238], [1370, 2430]],
    sora: [[620, 905], [1200, 905], [1200, 2228], [1045, 2238], [1040, 2430]], seul: [[1200, 2228], [1045, 2238], [1040, 2430]],
  },
  circuit: [[1690, 1800], [2110, 1800], [2150, 2060], [1650, 2070]],
  busPath: [[1200, 1290], [1200, 2235]],
};
const C = 1300, ring = (a, r) => ({ x: Math.round(C + Math.cos(a) * r), y: Math.round(C + Math.sin(a) * r * 0.86) });
const stallIds = ['n_bori', 'n_manbok', 'n_eungyeol', 'n_harin', 'n_maru', 'n_garam', 'n_sora'];
const people = { n_seul: { x: C, y: C - 40 } }, stalls = [];
stallIds.forEach((id, i) => {
  const p = ring(Math.PI * (0.5 + (i + 0.5) * 2 / 7), 215);
  people[id] = { x: p.x, y: p.y + 26 }; stalls.push(P(id === 'n_eungyeol' ? 'cart' : 'stall', p.x, p.y, 84, 30, { id }));
});
const scatter = [];
{ // 갈대밭 장식: 고정 배치
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2, d = 380 + r() * 880, x = Math.round(C + Math.cos(a) * d), y = Math.round(C + Math.sin(a) * d);
    if (x < 80 || y < 80 || x > 2520 || y > 2520) continue;
    const type = ['reed', 'reed', 'reed', 'stone', 'stump', 'rock', 'pine'][Math.floor(r() * 7)];
    scatter.push(P(type, x, y, type === 'reed' ? 60 : 36, 16, { solid: type !== 'reed' }));
  }
}
export const MARKET = {
  id: 'market', w: 2600, h: 2600, bounds: { x0: 50, y0: 60, x1: 2550, y1: 2550 },
  center: { x: C, y: C }, start: { x: C, y: C + 60 },
  props: [P('moonstand', C, C - 90, 90, 30), ...stalls, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const p = ring(i * Math.PI / 4, 300); return P('lantern', p.x, p.y, 12, 8); }), ...scatter],
  people,
};
