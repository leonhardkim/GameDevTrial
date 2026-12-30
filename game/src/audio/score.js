// 악보. 숫자와 음표만 있고 소리는 모른다 (Node에서도 돌아간다).
//
// 주제: 저녁 종 네 음 "솔-도-레-라" (D장조로 A D E B).
//   title/afternoon/night/dusk/maw 는 이 네 음으로 시작하지만 마침꼴(E D B C# | D)에 닿지 못하고 끝난다.
//   dusk 에서는 마지막 음이 반음 내려앉아(Bb) 불길하고, dusk2 에서는 제자리(B)로 돌아온다.
//   dinner 에서 처음으로 끝까지 부른다.
//
// 표기
//   선율  "A4:2 D5:2 | E5:3 B4:1"   음이름:박, r=쉼, |=마디
//   화음  "D | Em A | G/B"          한 마디에 여럿이면 똑같이 나눈다
//   베이스 "R:1.5 5:.5 8:2"          R 근음, 3, 5, 7, 8 옥타브
//   화음 반주 "r:1 x:.5"             x=화음 전체
//   분산 "0:.5 2:.5 1:.5"            화음 구성음 번호
//   타악 "x..o..X."                 한 마디를 글자 수로 나눈다. X 강, x 보통, o 약
// 반주 무늬는 구간이 끝날 때까지 되풀이된다.

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUAL = {
  '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11],
  6: [0, 4, 7, 9], m6: [0, 3, 7, 9], sus: [0, 5, 7], m7b5: [0, 3, 6, 10], add9: [0, 4, 7, 14],
};

export function midi(name) {
  const m = /^([A-G])([b#]?)(-?\d)$/.exec(name);
  if (!m) throw new Error('음이름 오류: ' + name);
  return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
}
const pcOf = (s) => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? 11 : 0)) % 12;

export function chord(name) {
  const m = /^([A-G][b#]?)([^/]*)(?:\/([A-G][b#]?))?$/.exec(name);
  if (!m || !QUAL[m[2]]) throw new Error('화음 오류: ' + name);
  const root = pcOf(m[1]);
  const iv = QUAL[m[2]];
  return { name, root, iv, pcs: iv.map((i) => (root + i) % 12), bass: m[3] ? pcOf(m[3]) : root };
}

const split = (s) => s.split('|').map((b) => b.trim());
const toks = (bar) => bar.split(/\s+/).filter(Boolean).map((t) => {
  const i = t.indexOf(':');
  return [t.slice(0, i), +t.slice(i + 1)];
});

// ───────────────────────────── 곡 ─────────────────────────────
// ch: { inst, kind, g 음량, pan, rev 잔향, lay:[들어오기 시작, 다 들어옴] intensity, lo 화음 최저음, n 성부 수, len 음 길이 비율 }

const title = {
  bpm: 92, beats: 3, gain: .4,
  ch: {
    lead: { inst: 'mbox', kind: 'mel', g: .5, pan: .08, rev: .32 },
    song: { inst: 'acc', kind: 'mel', g: .3, pan: -.12, rev: .22 },
    bell: { inst: 'chime', kind: 'mel', g: .34, pan: 0, rev: .5 },
    harm: { inst: 'mbox', kind: 'harm', of: 'lead', g: .2, pan: .3, rev: .35 },
    pluck: { inst: 'pluck', kind: 'arp', g: .24, pan: -.3, rev: .2, lo: 54, n: 3 },
    pad: { inst: 'pad', kind: 'chord', g: .13, pan: 0, rev: .35, lo: 53, n: 3 },
    bass: { inst: 'bass', kind: 'bass', g: .4, pan: 0, rev: .04 },
    wood: { inst: 'wblo', kind: 'drum', g: .1, pan: .25, rev: .2 },
    brush: { inst: 'brush', kind: 'drum', g: .09, pan: -.2, rev: .15 },
  },
  intro: ['I'], loop: ['A', 'A2', 'B', 'A3', 'C'],
  sec: {
    I: { h: 'D | D | G6 | G6', bell: 'A4:3 | D5:3 | E5:3 | B4:3', pad: 'x:3' },
    A: {
      h: 'D | Em | G | D | D/F# | Bm | G | A',
      lead: 'A4:2 D5:1 | E5:2 B4:1 | D5:1.5 C#5:.5 B4:1 | A4:3 | A4:2 D5:1 | E5:1 F#5:2 | E5:1 D5:1 B4:1 | A4:3',
      pluck: 'r:1 1:1 2:1', bass: 'R:3', pad: 'x:3',
    },
    A2: {
      h: 'D | Em | G | F#m | Bm | G | Em | A',
      lead: 'A4:1 D5:1 F#5:1 | E5:2 B4:1 | D5:1 B4:1 G4:1 | A4:2 C#5:1 | D5:2 F#5:1 | E5:1 D5:1 B4:1 | G4:1 B4:1 D5:1 | E5:2 C#5:1',
      pluck: '0:1 1:.5 2:.5 1:1', bass: 'R:2 5:1', pad: 'x:3', wood: '..x|.x.', brush: '.xo',
    },
    B: {
      h: 'Bm | F#m | G | D/F# | Em | Bm | G | A',
      song: 'F#5:2 D5:1 | C#5:2 A4:1 | B4:1 D5:1 G5:1 | F#5:3 | G5:1.5 F#5:.5 E5:1 | D5:2 B4:1 | B4:1 A4:1 G4:1 | A4:2 r:1',
      pluck: '0:.5 1:.5 2:.5 3:.5 2:.5 1:.5', bass: 'R:2 5:1', pad: 'x:3', wood: '..x|.x.', brush: '.xo',
    },
    A3: {
      h: 'D | Em | G | D | D/F# | Bm | G | A',
      lead: 'A4:2 D5:1 | E5:2 B4:1 | D5:1.5 C#5:.5 B4:1 | A4:3 | A4:2 D5:1 | E5:1 F#5:2 | E5:1 D5:2 | A4:3',
      harm: 1, pluck: '0:1 1:.5 2:.5 1:1', bass: 'R:2 5:1', pad: 'x:3', brush: '.oo',
    },
    C: { h: 'Bm | Bm | G | A', bell: 'A4:3 | D5:3 | E5:3 | E5:3', pluck: 'r:1 1:1 2:1', bass: 'R:3', pad: 'x:3' },
  },
};

const A_AFT = {
  h: 'G | Em | C | G | Am | D7 | G | G',
  lead: 'D5:.5 r:.5 G5:.5 r:.5 A5:1 E5:1 | r:.5 B5:.5 A5:.5 G5:.5 E5:1 r:1 | E5:.5 r:.5 G5:.5 r:.5 C6:1 A5:1 | r:.5 B5:.5 A5:.5 G5:.5 D5:1 r:1 | C5:.5 r:.5 E5:.5 r:.5 A5:1 G5:.5 E5:.5 | F#5:1 D5:1 E5:.5 F#5:.5 A5:1 | G5:1 D5:1 B4:1 D5:1 | G5:1 r:3',
  chord: 'r:1 x:.5 r:1.5 x:.5 r:.5', bass: 'R:1 r:1 5:1 r:1|R:1 r:.5 R:.5 5:1 3:1', wood: 'x..x..o.|..x.x.xo',
  shak: 'o.x.o.x.', kick: 'x...x...', deok: '..x...x.',
};
const afternoon = {
  bpm: 102, beats: 4, swing: .12, gain: .4,
  ch: {
    lead: { inst: 'pizz', kind: 'mel', g: .5, pan: .1, rev: .14, len: 1 },
    dbl: { inst: 'mbox', kind: 'dbl', of: 'lead', g: .13, pan: .3, rev: .25 },
    song: { inst: 'acc', kind: 'mel', g: .3, pan: -.1, rev: .16 },
    harm: { inst: 'pizz', kind: 'harm', of: 'lead', g: .2, pan: -.3, rev: .15, lay: [.3, .7] },
    ans: { inst: 'mbox', kind: 'mel', g: .28, pan: .35, rev: .3 },
    chord: { inst: 'pluck', kind: 'chord', g: .17, pan: -.25, rev: .1, lo: 55, n: 3 },
    pad: { inst: 'pad', kind: 'chord', g: .08, pan: 0, rev: .3, lo: 52, n: 3 },
    bass: { inst: 'bass', kind: 'bass', g: .42, pan: 0, rev: .03, len: .8 },
    wood: { inst: 'wbhi', kind: 'drum', g: .1, pan: .35, rev: .15 },
    shak: { inst: 'shak', kind: 'drum', g: .12, pan: -.4, rev: .05, lay: [.1, .5] },
    kick: { inst: 'kung', kind: 'drum', g: .37, pan: 0, rev: .05, lay: [.2, .6] },
    deok: { inst: 'deok', kind: 'drum', g: .17, pan: .1, rev: .1, lay: [.4, .8] },
  },
  loop: ['A', 'A2', 'B', 'B2', 'A2'],
  sec: {
    A: {
      ...A_AFT, h: 'G | G | C | G | Em | C | Am | D7',
      lead: 'D5:.5 r:.5 G5:.5 r:.5 A5:1 E5:1 | r:.5 D5:.5 E5:.5 D5:.5 B4:1 r:1 | E5:.5 r:.5 G5:.5 r:.5 A5:1 G5:1 | r:.5 E5:.5 D5:.5 B4:.5 D5:1 r:1 | D5:.5 r:.5 G5:.5 r:.5 A5:1 B5:1 | r:.5 A5:.5 G5:.5 E5:.5 G5:1 E5:1 | C5:1 E5:.5 D5:.5 C5:1 A4:1 | D5:1 F#5:.5 E5:.5 D5:2',
      ans: 'r:4 | r:3 G5:.5 B5:.5 | r:4 | r:3 B5:.5 G5:.5 | r:4 | r:4 | r:4 | r:3 A5:.5 F#5:.5',
    },
    A2: { ...A_AFT, dbl: 1, harm: 1 },
    B: {
      h: 'C | G | Am | Em | C | G/B | A7 | D7',
      song: 'E5:3 G5:1 | D5:3 B4:1 | C5:2 E5:1 C5:1 | B4:4 | E5:2 G5:1 A5:1 | B5:2 A5:1 G5:1 | G5:1 E5:1 C#5:2 | D5:3 r:1',
      chord: 'r:1 x:.5 r:.5 r:.5 x:.5 x:.5 r:.5', bass: 'R:1.5 5:.5 R:1 r:1', pad: 'x:4',
      wood: '..x...x.|..x..xo.', shak: 'o.x.o.x.', kick: 'x..ox...', deok: '..x...x.',
    },
    B2: {
      h: 'C | G | Am | Em | C | Cm | G | D7',
      song: 'r:1 E5:1 G5:1 E5:1 | D5:2 r:1 B4:1 | C5:1 B4:1 A4:2 | G4:2 B4:2 | E5:1.5 D5:.5 C5:1 E5:1 | Eb5:2 C5:1 G4:1 | B4:2 D5:2 | A4:1 C5:1 D5:2',
      ans: 'C6:.5 r:3.5 | r:2 G5:.5 B5:.5 r:1 | r:4 | r:4 | C6:.5 r:3.5 | r:4 | r:2 B5:.5 G5:.5 r:1 | r:4',
      chord: 'r:1 x:.5 r:.5 r:.5 x:.5 x:.5 r:.5', bass: 'R:1.5 5:.5 R:1 r:1', pad: 'x:4',
      wood: '..x...x.|..x..xo.', shak: 'o.x.o.x.', kick: 'x..ox...', deok: '..x...x.',
    },
  },
};

// dusk 와 dusk2 는 마디 구조와 빠르기가 같아 곡 중간에 갈아탈 수 있다 (sync).
const duskCh = {
  lead: { inst: 'acc', kind: 'mel', g: .33, pan: .06, rev: .16 },
  harm: { inst: 'horn', kind: 'harm', of: 'lead', g: .2, pan: -.2, rev: .22, lay: [.45, .85] },
  bell: { inst: 'chime', kind: 'mel', g: .3, pan: 0, rev: .4 },
  ost: { inst: 'stac', kind: 'arp', g: .19, pan: -.28, rev: .1, lo: 57, n: 3 },
  run: { inst: 'pluck', kind: 'arp', g: .13, pan: .34, rev: .12, lo: 62, n: 3, lay: [.3, .7] },
  pad: { inst: 'pad', kind: 'chord', g: .13, pan: 0, rev: .25, lo: 52, n: 3 },
  bass: { inst: 'bass', kind: 'bass', g: .42, pan: 0, rev: .02, len: .85 },
  tick: { inst: 'wbhi', kind: 'drum', g: .07, pan: .3, rev: .12 },
  tock: { inst: 'wblo', kind: 'drum', g: .1, pan: -.3, rev: .12 },
  kung: { inst: 'kung', kind: 'drum', g: .51, pan: 0, rev: .06, lay: [.05, .4] },
  deok: { inst: 'deok', kind: 'drum', g: .22, pan: .12, rev: .1, lay: [.2, .55] },
  shak: { inst: 'shak', kind: 'drum', g: .10, pan: -.35, rev: .04, lay: [.35, .7] },
  taiko: { inst: 'taiko', kind: 'drum', g: .54, pan: 0, rev: .16, lay: [.55, .95] },
};
const duskRhythm = {
  ost: '0:.5 1:.5 2:.5 1:.5 0:.5 1:.5 2:.5 1:.5', run: 'r:.5 2:.25 3:.25 r:.5 1:.25 2:.25 r:.5 2:.25 3:.25 4:.5 2:.5',
  pad: 'x:4', bass: 'R:.5 R:.5 r:.5 R:.5 R:.5 r:.5 5:.5 8:.5',
  tick: 'x...x...', tock: '..x...x.', kung: 'x..x..x.|x..x.xx.', deok: '....x.......x..o', shak: 'xoxoxoxo', taiko: 'X.....x.|X...x.xx',
};
const duskBreath = {
  ost: '0:1 2:.5 1:.5 0:1 2:.5 1:.5', pad: 'x:4', bass: 'R:3 5:1', tick: 'x...x...', tock: '..x...x.',
  kung: 'x.....x.', deok: '....x...', shak: '..x...x.', taiko: 'X.......|X.....x.', run: 'r:2 2:.5 3:.5 4:.5 3:.5',
};
const duskBreak = {
  ost: '0:.5 0:.5 2:.5 0:.5 1:.5 0:.5 2:.5 1:.5', pad: 'x:4', bass: 'R:1.5 R:.5 r:2', tick: 'x.x.x.x.', tock: '.x...x.x',
  kung: 'x..x..x.|x.xx..x.', deok: '....x..x....x.xo', shak: 'xoxoxoxo', taiko: 'X..x..x.|X..x.xxx', run: 'r:1 3:.5 2:.5 r:1 4:.5 2:.5',
};
const D_A = 'Dm | Gm6 | Dm | A7 | Dm | Bb | Gm | A7';
const D_Am = 'A4:2 D5:2 | E5:3 Bb4:1 | A4:1 F4:1 A4:1 D5:1 | C#5:3 E5:1 | A4:2 D5:2 | F5:3 D5:1 | G5:1.5 F5:.5 D5:1 Bb4:1 | A4:3 r:1';
const D_A2 = 'Dm | Gm6 | C | F | Bb | Gm | A7 | A7';
const D_A2m = 'A4:1 D5:1 E5:1 F5:1 | G5:2 E5:1 Bb4:1 | E5:2 G5:2 | F5:3 C5:1 | D5:2 F5:2 | Bb5:1.5 A5:.5 G5:1 D5:1 | E5:1 C#5:1 E5:1 G5:1 | A5:3 r:1';
const dusk = {
  bpm: 138, beats: 4, gain: .4, sync: 'dusk', ch: duskCh,
  loop: ['A', 'A2', 'B', 'C', 'A3', 'A4'],
  sec: {
    A: { ...duskRhythm, h: D_A, lead: D_Am },
    A2: { ...duskRhythm, h: D_A2, lead: D_A2m, harm: 1 },
    B: {
      ...duskBreath, h: 'Bb | C | Am | Dm | Bb | Gm | A7 | A7', harm: 1,
      lead: 'F5:4 | E5:2 G5:2 | E5:3 C5:1 | D5:4 | D5:1.5 C5:.5 Bb4:2 | G4:1 Bb4:1 D5:1 G5:1 | E5:3 C#5:1 | A4:4',
    },
    C: {
      ...duskBreak, h: 'Dm | Dm | Gm6 | Gm6 | Dm | F | Gm | A7',
      bell: 'A4:4 | D5:4 | E5:4 | Bb4:4 | A4:2 D5:2 | F5:2 C5:2 | D5:2 Bb4:2 | C#5:2 E5:2',
    },
    A3: { ...duskRhythm, h: D_A, lead: D_Am, harm: 1, bell: 'D5:4 | r:4 | r:4 | r:4 | D5:4 | r:4 | r:4 | r:4' },
    A4: { ...duskRhythm, h: D_A2, lead: D_A2m, harm: 1 },
  },
};
const H_A = 'D | G6 | D | A | D | Bm | G | A7';
const H_Am = 'A4:2 D5:2 | E5:3 B4:1 | A4:1 F#4:1 A4:1 D5:1 | C#5:3 E5:1 | A4:2 D5:2 | F#5:3 D5:1 | G5:1.5 F#5:.5 D5:1 B4:1 | A4:3 r:1';
const H_A2 = 'D | G6 | A | Bm | G | Em | A7 | A7';
const H_A2m = 'A4:1 D5:1 E5:1 F#5:1 | G5:2 E5:1 B4:1 | E5:2 A5:2 | F#5:3 D5:1 | D5:2 G5:2 | B5:1.5 A5:.5 G5:1 E5:1 | E5:1 C#5:1 E5:1 G5:1 | A5:3 r:1';
const dusk2 = {
  bpm: 138, beats: 4, gain: .4, sync: 'dusk',
  ch: { ...duskCh, dbl: { inst: 'mbox', kind: 'dbl', of: 'lead', g: .14, pan: .25, rev: .3 } },
  loop: ['A', 'A2', 'B', 'C', 'A3', 'A4'],
  sec: {
    A: { ...duskRhythm, h: H_A, lead: H_Am },
    A2: { ...duskRhythm, h: H_A2, lead: H_A2m, harm: 1, dbl: 1 },
    B: {
      ...duskBreath, h: 'G | A | F#m | Bm | G | Em | A7 | A7', harm: 1,
      lead: 'G5:4 | E5:2 A5:2 | F#5:3 C#5:1 | D5:4 | D5:1.5 C#5:.5 B4:2 | G4:1 B4:1 E5:1 G5:1 | E5:3 C#5:1 | A4:4',
    },
    C: {
      ...duskBreak, h: 'D | D | G6 | G6 | D | Bm | Em | A7',
      bell: 'A4:4 | D5:4 | E5:4 | B4:4 | A4:2 D5:2 | F#5:2 D5:2 | E5:2 B4:2 | C#5:2 E5:2',
    },
    A3: { ...duskRhythm, h: H_A, lead: H_Am, harm: 1, dbl: 1, bell: 'D5:4 | r:4 | r:4 | r:4 | D5:4 | r:4 | r:4 | r:4' },
    A4: { ...duskRhythm, h: H_A2, lead: H_A2m, harm: 1, dbl: 1 },
  },
};

// 12/8. 박 단위는 8분음표. E 도리아: 네 음이 B E F# C# 이라 단조인데도 넷째 음이 밝게 뜬다.
const nRun = {
  arp: '0:1 1:1 2:1 3:1 2:1 1:1 0:1 1:1 2:1 3:1 2:1 1:1', pad: 'x:12', bass: 'R:3 r:2 R:1 5:3 8:3',
  wood: 'x..o..x.o...', shak: '..x..x..x..x', kung: 'x.....x..x..', deok: '...x.....x.o', taiko: 'X.....x.....',
};
const nFloat = {
  arp: '0:2 2:1 3:3 1:2 2:1 3:3', pad: 'x:12', bass: 'R:9 5:3', wood: '...x.....x..', shak: '..o..o..o..o', kung: 'x...........', deok: '.........x..', taiko: 'X...........',
};
const N_A = {
  ...nRun, h: 'Em | A | Em | Bm | Em | A7 | C | Bm7',
  lead: 'B4:6 E5:6 | F#5:9 C#5:3 | B4:2 D5:1 E5:3 G5:3 F#5:2 E5:1 | D5:6 F#5:6 | B4:6 E5:6 | F#5:3 G5:3 A5:6 | G5:3 E5:3 C5:3 E5:3 | D5:9 r:3',
};
const N_A2 = {
  ...nRun, h: 'G | D | A | Em | C | D | Em | B7',
  lead: 'B4:3 D5:3 G5:6 | F#5:9 A5:3 | E5:3 C#5:3 A4:6 | B4:9 r:3 | E5:3 G5:3 B5:6 | A5:6 F#5:6 | G5:3 F#5:3 E5:3 B4:3 | D#5:9 r:3',
};
const night = {
  bpm: 330, beats: 12, gain: .4,
  ch: {
    lead: { inst: 'mbox', kind: 'mel', g: .42, pan: .1, rev: .36 },
    low: { inst: 'pluck', kind: 'dbl', of: 'lead', oct: -1, g: .22, pan: -.12, rev: .2 },
    song: { inst: 'flute', kind: 'mel', g: .26, pan: -.05, rev: .4 },
    harm: { inst: 'flute', kind: 'harm', of: 'lead', g: .12, pan: -.3, rev: .35, lay: [.35, .75] },
    bell: { inst: 'chime', kind: 'mel', g: .28, pan: 0, rev: .55 },
    arp: { inst: 'pluck', kind: 'arp', g: .17, pan: .3, rev: .18, lo: 55, n: 3 },
    pad: { inst: 'pad', kind: 'chord', g: .13, pan: 0, rev: .4, lo: 52, n: 3 },
    bass: { inst: 'bass', kind: 'bass', g: .4, pan: 0, rev: .03, len: .9 },
    wood: { inst: 'wblo', kind: 'drum', g: .11, pan: -.35, rev: .25 },
    shak: { inst: 'shak', kind: 'drum', g: .10, pan: .4, rev: .08, lay: [.15, .5] },
    kung: { inst: 'kung', kind: 'drum', g: .48, pan: 0, rev: .1, lay: [.1, .45] },
    deok: { inst: 'deok', kind: 'drum', g: .19, pan: .15, rev: .16, lay: [.35, .7] },
    taiko: { inst: 'taiko', kind: 'drum', g: .44, pan: 0, rev: .2, lay: [.6, .95] },
  },
  loop: ['A', 'A2', 'B', 'C', 'A3', 'A4'],
  sec: {
    A: N_A,
    A2: { ...N_A2, harm: 1 },
    B: {
      ...nFloat, h: 'C | D | Bm | Em | C | D | G | B7',
      song: 'G5:12 | F#5:6 A5:6 | F#5:9 D5:3 | E5:12 | E5:3 D5:3 C5:3 G4:3 | A4:6 D5:6 | B4:6 D5:6 | F#5:6 D#5:6',
    },
    C: {
      ...nRun, h: 'Em | Em | A | A | Am | C | D | B7',
      bell: 'B4:12 | E5:12 | F#5:12 | C#5:12 | C5:6 E5:6 | G5:6 E5:6 | F#5:6 A5:3 F#5:3 | D#5:6 F#5:6',
    },
    A3: { ...N_A, low: 1, harm: 1 },
    A4: { ...N_A2, low: 1, harm: 1 },
  },
};

const M_A = {
  h: 'F | Dm | Bb | C7 | F | A7 | Dm | G7 | Bb | F/A | Gm | Am | Bb | C7 | F | F',
  lead: 'C5:1 A4:1 C5:1 | F5:2 D5:1 | D5:1.5 C5:.5 Bb4:1 | C5:3 | A4:1 C5:1 F5:1 | E5:2 C#5:1 | D5:1 E5:1 F5:1 | D5:2 B4:1 | D5:1 F5:1 D5:1 | C5:2 A4:1 | Bb4:1 A4:1 G4:1 | C5:2 E5:1 | D5:1 C5:1 Bb4:1 | G4:1 Bb4:1 E5:1 | F5:2 C5:1 | A4:2 r:1',
  chord: 'r:1 x:.6 r:.4 x:.6 r:.4', bass: 'R:1 r:2|5:1 r:2', pad: 'x:3', wood: '..x..o', brush: '..x.x.|..x.xo', kung: 'x.....', shak: 'xoxoxo',
};
const market = {
  bpm: 106, beats: 3, gain: .4,
  ch: {
    lead: { inst: 'acc', kind: 'mel', g: .3, pan: -.08, rev: .2 },
    song: { inst: 'mbox', kind: 'mel', g: .44, pan: .12, rev: .32 },
    dbl: { inst: 'pluck', kind: 'dbl', of: 'lead', g: .2, pan: .22, rev: .2 },
    harm: { inst: 'acc', kind: 'harm', of: 'lead', g: .14, pan: .15, rev: .22 },
    fill: { inst: 'mbox', kind: 'arp', g: .13, pan: .38, rev: .35, lo: 69, n: 3 },
    chord: { inst: 'pluck', kind: 'chord', g: .17, pan: -.3, rev: .14, lo: 55, n: 3 },
    pad: { inst: 'pad', kind: 'chord', g: .1, pan: 0, rev: .3, lo: 52, n: 3 },
    bass: { inst: 'bass', kind: 'bass', g: .44, pan: 0, rev: .03 },
    wood: { inst: 'wblo', kind: 'drum', g: .08, pan: .3, rev: .2 },
    brush: { inst: 'brush', kind: 'drum', g: .1, pan: -.2, rev: .1 },
    kung: { inst: 'kung', kind: 'drum', g: .31, pan: 0, rev: .06, lay: [.3, .7] },
    shak: { inst: 'shak', kind: 'drum', g: .09, pan: .4, rev: .05, lay: [.4, .8] },
  },
  loop: ['A', 'B', 'A2'],
  sec: {
    A: M_A,
    B: {
      h: 'Dm | Am | Bb | F | Gm | Dm | G7 | C7 | Bb | Bbm | F | D7 | Gm | C7 | F | C7',
      song: 'A4:1 D5:1 F5:1 | E5:3 | D5:1 F5:1 Bb5:1 | A5:3 | G5:1.5 F5:.5 D5:1 | F5:2 D5:1 | B4:1 D5:1 F5:1 | E5:2 r:1 | F5:1 D5:1 Bb4:1 | Db5:2 F5:1 | C5:2 A4:1 | A4:1 D5:1 F#5:1 | G5:2 D5:1 | E5:1 C5:1 Bb4:1 | A4:2 F4:1 | G4:2 r:1',
      chord: 'r:1 x:.6 r:.4 x:.6 r:.4|x:.6 r:.4 r:1 x:.6 r:.4', bass: 'R:2 5:1', pad: 'x:3', wood: '..x...', brush: '..o.o.', kung: 'x.....', shak: 'xoxoxo',
    },
    A2: { ...M_A, dbl: 1, harm: 1, fill: 'r:3|r:1.5 2:.5 1:.5 0:.5' },
  },
};

const MW_A2 = {
  h: 'Dm | C | Bb | F | Gm | Dm | Em7b5 | A7', harm: 1,
  lead: 'D5:1.5 E5:.5 F5:2 | E5:1.5 D5:.5 C5:2 | D5:1.5 C5:.5 Bb4:2 | A4:3 C5:1 | D5:1.5 C5:.5 Bb4:1 G4:1 | A4:2 F4:2 | G4:1 Bb4:1 D5:1 E5:1 | E5:2 C#5:2',
  ost: '0:.5 0:.25 0:.25 1:.5 0:.5 2:.5 0:.25 0:.25 1:.5 2:.5', pad: 'x:4', bass: 'R:1.5 R:.5 R:1 5:1', taiko: 'X..x..x.|X..x.xx.', deok: '....x.......x.oo', tock: 'x.x.x.x.', kung: '..x...xx', shak: 'oxoxoxox',
};
const maw = {
  bpm: 104, beats: 4, gain: .36,
  ch: {
    lead: { inst: 'horn', kind: 'mel', g: .36, pan: 0, rev: .24 },
    dbl: { inst: 'acc', kind: 'dbl', of: 'lead', g: .16, pan: .2, rev: .2, lay: [.2, .6] },
    harm: { inst: 'horn', kind: 'harm', of: 'lead', g: .2, pan: -.22, rev: .24 },
    bell: { inst: 'chime', kind: 'mel', g: .36, pan: 0, rev: .45 },
    ost: { inst: 'stac', kind: 'arp', g: .2, pan: -.25, rev: .1, lo: 50, n: 3 },
    pad: { inst: 'pad', kind: 'chord', g: .17, pan: 0, rev: .3, lo: 50, n: 3 },
    bass: { inst: 'bass', kind: 'bass', g: .46, pan: 0, rev: .03, len: .95 },
    taiko: { inst: 'taiko', kind: 'drum', g: .4, pan: 0, rev: .16 },
    kung: { inst: 'kung', kind: 'drum', g: .34, pan: .15, rev: .1, lay: [.2, .55] },
    deok: { inst: 'deok', kind: 'drum', g: .22, pan: .2, rev: .14, lay: [.1, .4] },
    tock: { inst: 'wblo', kind: 'drum', g: .15, pan: -.3, rev: .15, lay: [.35, .7] },
    shak: { inst: 'shak', kind: 'drum', g: .10, pan: .35, rev: .05, lay: [.55, .9] },
  },
  loop: ['A', 'A2', 'B', 'C', 'A2'],
  sec: {
    A: {
      ...MW_A2, harm: 0, h: 'Dm | Dm | Bb | A7 | Gm | Dm | Em7b5 | A7',
      lead: 'D4:1.5 F4:.5 A4:2 | G4:1 F4:1 D4:2 | D4:1.5 F4:.5 Bb4:2 | A4:1 G4:1 E4:2 | G4:1.5 Bb4:.5 D5:2 | A4:1.5 G4:.5 F4:2 | Bb4:1 G4:1 E4:2 | C#5:3 r:1',
    },
    A2: MW_A2,
    B: {
      ...MW_A2, h: 'Dm | Gm6 | Dm | G6 | Bb | C | F | A7',
      lead: 'A4:2 D5:2 | E5:3 Bb4:1 | A4:2 D5:2 | E5:3 B4:1 | D5:2 F5:2 | G5:3 E5:1 | F5:2 A5:2 | G5:2 E5:2',
      bell: 'r:4 | r:4 | A4:2 D5:2 | E5:3 B4:1 | r:4 | r:4 | r:4 | r:4',
    },
    C: {
      ...MW_A2, h: 'D | G6 | Bm | F#m | G | Gm | A7 | A7',
      lead: 'A4:2 D5:2 | E5:3 B4:1 | D5:1.5 C#5:.5 B4:2 | A4:3 C#5:1 | D5:2 B4:2 | Bb4:2 D5:2 | E5:2 C#5:2 | A4:3 r:1',
      bell: 'A4:2 D5:2 | E5:3 B4:1 | r:4 | r:4 | r:4 | r:4 | r:4 | r:4',
    },
  },
};

const DN_A = {
  h: 'D | Em | G | D/F# | D | Bm | Em A | D',
  lead: 'A4:2 D5:2 | E5:3 B4:1 | D5:1.5 C#5:.5 B4:1 G4:1 | A4:3 F#4:1 | A4:2 D5:2 | E5:1 F#5:2 D5:1 | E5:1 D5:1 B4:1 C#5:1 | D5:4',
  pluck: '0:.5 1:.5 2:.5 1:.5 3:.5 1:.5 2:.5 1:.5', bass: 'R:2 5:2|R:2 R:1 5:1', pad: 'x:4',
};
const dinner = {
  bpm: 84, beats: 4, gain: .44,
  ch: {
    lead: { inst: 'acc', kind: 'mel', g: .32, pan: -.06, rev: .22 },
    dbl: { inst: 'mbox', kind: 'dbl', of: 'lead', g: .24, pan: .2, rev: .34 },
    harm: { inst: 'flute', kind: 'harm', of: 'lead', g: .19, pan: .25, rev: .3 },
    bell: { inst: 'chime', kind: 'mel', g: .36, pan: 0, rev: .5 },
    pluck: { inst: 'pluck', kind: 'arp', g: .2, pan: -.28, rev: .18, lo: 54, n: 3 },
    pad: { inst: 'pad', kind: 'chord', g: .14, pan: 0, rev: .35, lo: 53, n: 3 },
    bass: { inst: 'bass', kind: 'bass', g: .42, pan: 0, rev: .03 },
    brush: { inst: 'brush', kind: 'drum', g: .09, pan: .2, rev: .14 },
    wood: { inst: 'wblo', kind: 'drum', g: .08, pan: -.3, rev: .2 },
    kung: { inst: 'kung', kind: 'drum', g: .16, pan: 0, rev: .08 },
  },
  intro: ['I'], loop: ['A', 'B', 'A2', 'O'],
  sec: {
    I: { h: 'D | G6', bell: 'A4:2 D5:2 | E5:2 B4:2', pad: 'x:4' },
    A: { ...DN_A, brush: '..o...o.' },
    B: {
      h: 'G | D/F# | Em | Bm | G | D/F# | Em7 A7 | A7',
      lead: 'B4:1 D5:1 G5:2 | F#5:3 E5:1 | G5:1.5 F#5:.5 E5:2 | D5:2 B4:2 | B4:1 D5:1 B5:2 | A5:3 F#5:1 | G5:1.5 E5:.5 C#5:1 B4:1 | A4:3 r:1',
      harm: 1, pluck: '0:.5 1:.5 2:.5 3:.5 2:.5 1:.5 2:.5 1:.5', bass: 'R:1.5 5:.5 8:1 5:1', pad: 'x:4', brush: '..x...x.', wood: '...o..x.', kung: 'x...x...',
    },
    A2: { ...DN_A, dbl: 1, harm: 1, bell: 'A4:2 D5:2 | E5:3 B4:1 | r:4 | r:4 | A4:2 D5:2 | r:4 | r:4 | D5:4', brush: '..x...x.', wood: '...o..x.', kung: 'x...x..o' },
    O: { h: 'G | D | G A | D', bell: 'r:4 | r:4 | r:4 | D5:4', lead: 'B4:2 D5:2 | A4:3 F#4:1 | G4:1 B4:1 C#5:1 E5:1 | D5:4', harm: 1, pluck: 'r:1 1:1 2:1 3:1', bass: 'R:4', pad: 'x:4' },
  },
};

const sad = {
  bpm: 68, beats: 4, gain: .4,
  ch: {
    lead: { inst: 'mbox', kind: 'mel', g: .46, pan: .05, rev: .42 },
    pluck: { inst: 'pluck', kind: 'arp', g: .16, pan: -.2, rev: .3, lo: 54, n: 3 },
    pad: { inst: 'pad', kind: 'chord', g: .17, pan: 0, rev: .4, lo: 52, n: 3 },
    bass: { inst: 'bass', kind: 'bass', g: .32, pan: 0, rev: .05 },
    song: { inst: 'flute', kind: 'mel', g: .2, pan: -.1, rev: .45 },
  },
  loop: ['A', 'B'],
  sec: {
    A: {
      h: 'G | A | Bm | F#m | G | D/F# | Em | A',
      lead: 'A4:2 D5:2 | E5:4 | D5:1.5 C#5:.5 B4:2 | A4:4 | B4:2 D5:2 | F#5:3 D5:1 | E5:1.5 D5:.5 B4:2 | A4:4',
      pad: 'x:4', bass: 'R:4', pluck: 'r:1 1:1 2:1 1:1',
    },
    B: {
      h: 'G | Gm | D/F# | Bm | Em | A | G | D',
      song: 'G4:2 B4:2 | Bb4:2 D5:2 | A4:3 F#4:1 | F#4:4 | G4:2 B4:2 | C#5:2 E5:2 | D5:4 | r:4',
      lead: 'r:4 | r:4 | r:4 | r:2 D5:1 F#5:1 | r:4 | r:4 | r:4 | A4:2 D5:2',
      pad: 'x:4', bass: 'R:4', pluck: 'r:1 1:1 2:1 1:1',
    },
  },
};

export const SONGS = { title, afternoon, dusk, dusk2, night, market, maw, dinner, sad };

// ───────────────────────────── 악보 → 사건 목록 ─────────────────────────────

function voicing(c, lo, n, prev) {
  let pcs = c.pcs;
  if (n === 3 && pcs.length === 4) pcs = [pcs[0], pcs[1], pcs[3]]; // 5음 생략
  let best = null, bs = 1e9;
  for (let inv = 0; inv < pcs.length; inv++) {
    const v = [];
    let p = lo + ((pcs[inv] - lo) % 12 + 12) % 12;
    v.push(p);
    for (let k = 1; k < pcs.length; k++) {
      const q = pcs[(inv + k) % pcs.length];
      p += ((q - p) % 12 + 12) % 12;
      v.push(p);
    }
    v.sort((a, b) => a - b);
    let s = v[v.length - 1] > lo + 16 ? 6 : 0;
    for (let k = 0; k < v.length; k++) {
      s += prev ? Math.abs(v[k] - prev[k]) : 0;
      if (k && v[k] - v[k - 1] < 2) s += 8; // 반음으로 맞닿는 자리바꿈은 피한다
    }
    if (s < bs) { bs = s; best = v; }
  }
  return best;
}

const cache = new Map();

/** 한 곡을 { events:[{t,d,ch,m,v}], len, loopAt, spb, bars, song } 로 편다. t,d 는 박. */
export function compile(name) {
  if (cache.has(name)) return cache.get(name);
  const song = SONGS[name];
  if (!song) return null;
  const B = song.beats, events = [], prevV = {};
  const order = [...(song.intro || []), ...song.loop];
  const chords = [];
  let bar0 = 0, seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const sn of order) {
    const S = song.sec[sn];
    const H = [];
    split(S.h).forEach((b, i) => {
      const cs = b.split(/\s+/);
      cs.forEach((c, k) => H.push({ t: (bar0 + i) * B + (k * B) / cs.length, d: B / cs.length, c: chord(c) }));
    });
    const bars = split(S.h).length, s0 = bar0 * B;
    chords.push(...H);
    const at = (t) => H.find((h) => t < h.t + h.d - 1e-6) || H[H.length - 1];
    const melody = (str, tag) => {
      const bs = split(str), out = [];
      if (bs.length !== bars) throw new Error(`${name}.${sn}.${tag}: 마디 ${bs.length} != ${bars}`);
      bs.forEach((b, i) => {
        let t = s0 + i * B;
        for (const [n, d] of toks(b)) { if (n !== 'r') out.push({ t, d, m: midi(n) }); t += d; }
        if (Math.abs(t - s0 - (i + 1) * B) > 1e-6) throw new Error(`${name}.${sn}.${tag} 마디 ${i + 1}: 박 합 ${t - s0 - i * B} != ${B}`);
      });
      return out;
    };
    for (const [cn, C] of Object.entries(song.ch)) {
      const src = S[cn];
      if (!src) continue;
      const push = (t, d, m, v) => events.push({ t, d: d * (C.len || .97), ch: cn, m, v: v * (.94 + rnd() * .12) });
      const accent = (t) => (Math.abs((t - s0) % B) < 1e-6 ? 1 : (t - s0) % 1 < 1e-6 ? .92 : .84);
      if (C.kind === 'mel') for (const n of melody(src, cn)) push(n.t, n.d, n.m, accent(n.t));
      else if (C.kind === 'dbl') for (const n of melody(S[C.of], cn)) push(n.t, n.d, n.m + 12 * (C.oct || 0), accent(n.t));
      else if (C.kind === 'harm') {
        // 선율 아래에서 가장 가까운 화음음(3반음 이상 아래)
        for (const n of melody(S[C.of], cn)) {
          if (n.d < 1) continue;
          const c = at(n.t).c, mpc = n.m % 12;
          let m = n.m - 3;
          while (!c.pcs.includes(m % 12) || (mpc - (m % 12) + 12) % 12 === 1) m--;
          push(n.t, Math.min(n.d, at(n.t).t + at(n.t).d - n.t), m, .9);
        }
      } else if (C.kind === 'drum') {
        const ps = split(src);
        for (let i = 0; i < bars; i++) {
          const p = ps[i % ps.length];
          for (let k = 0; k < p.length; k++) {
            const v = { X: 1, x: .75, o: .4 }[p[k]];
            if (v) events.push({ t: s0 + i * B + (k * B) / p.length, d: 0, ch: cn, m: 0, v: v * (.88 + rnd() * .24) });
          }
        }
      } else {
        const ps = split(src).map(toks);
        for (let i = 0; i < bars; i++) {
          let t = s0 + i * B;
          for (const [k, d] of ps[i % ps.length]) {
            if (k !== 'r') {
              let h = at(t);
              if (C.kind === 'bass') {
                const iv = h.c.iv, base = k === 'R' || k === '8' ? h.c.bass : h.c.pcs[k === '3' ? 1 : k === '7' ? 3 : 2];
                let m = 28 + ((base - 28) % 12 + 12) % 12; // E1..D#2
                if (m < 33) m += 12; // A1..G#2: 휴대폰 스피커에서도 들리게
                if (k === '8') m += 12;
                if (iv) push(t, Math.min(d, h.t + h.d - t), m, k === 'R' ? 1 : .82);
                if (h.t + h.d < t + d - 1e-6) { h = at(h.t + h.d); push(h.t, t + d - h.t, 33 + ((h.c.bass - 33) % 12 + 12) % 12, .9); }
              } else {
                const end = t + d;
                let u = t;
                while (u < end - 1e-6) {
                  h = at(u);
                  const key = cn;
                  if (!prevV[key] || prevV[key].h !== h) prevV[key] = { h, v: voicing(h.c, C.lo, C.n, prevV[key] && prevV[key].v) };
                  const v = prevV[key].v, dd = Math.min(end, h.t + h.d) - u;
                  if (C.kind === 'chord') v.forEach((m, j) => push(u + (C.inst === 'pluck' ? j * .02 : 0), dd, m, .9));
                  else { push(u, dd, v[+k % v.length] + 12 * Math.floor(+k / v.length), accent(u)); break; }
                  u += dd;
                }
              }
            }
            t += d;
          }
          if (Math.abs(t - s0 - (i + 1) * B) > 1e-6) throw new Error(`${name}.${sn}.${cn}: 무늬 박 합 오류`);
        }
      }
    }
    bar0 += bars;
  }
  if (song.swing) for (const e of events) if (Math.abs((e.t % 1) - .5) < .03) e.t += song.swing;
  events.sort((a, b) => a.t - b.t);
  const introBars = (song.intro || []).reduce((n, s) => n + split(song.sec[s].h).length, 0);
  const r = { name, song, events, chords, bars: bar0, len: bar0 * B, loopAt: introBars * B, spb: 60 / song.bpm };
  cache.set(name, r);
  return r;
}
