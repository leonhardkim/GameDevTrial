const { art, g, W, H, z, T, q, text, S, DAY, NIGHT, ALL } = globalThis.G;
const EN = ['crumb', 'runner', 'lump', 'spitter', 'shell', 'wisp', 'moth', 'golem', 'gnaw', 'earless', 'boss_moon', 'rubble'], RR = { crumb: 14, runner: 13, lump: 26, spitter: 18, shell: 23, wisp: 14, moth: 15, golem: 30, gnaw: 38, earless: 54, boss_moon: 60, rubble: 46, maw: 150 };
S.enemy = () => {
  g.fillStyle = '#54404e'; g.fillRect(0, 0, W, H);
  EN.forEach((k, i) => { const x = (i % 6 + .5) * W / 6, y = (Math.floor(i / 6) + .5) * H / 3; art.drawEnemy(g, k, x, y, 52, { t: T, seed: .5, dir: 1 }); art.drawEnemy(g, k, x - 80, y + 80, RR[k] * .7, { t: T + .2, dir: -1, seed: .2 }); art.drawEnemy(g, k, x, y + 84, RR[k] * .6, { t: T, hit: 1, seed: .5 }); art.drawEnemy(g, k, x + 60, y + 84, RR[k] * .6, { t: T, slow: true, burn: true, seed: .5 }); });
  art.drawEnemy(g, 'maw', W * .2, H * .83, 125, { t: T, hp: 1 }); art.drawEnemy(g, 'maw', W * .5, H * .83, 125, { t: T, hp: .2 });
  for (let i = 0; i < 40; i++) art.drawEnemy(g, EN[i % 5], W * .7 + (i % 8) * 46, H * .72 + Math.floor(i / 8) * 46, RR[EN[i % 5]], { t: T, seed: (i * .37) % 1, dir: i % 2 ? 1 : -1 });
};
