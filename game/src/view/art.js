// 그림 모듈의 문. 계약(docs/CONTRACT.md)의 모든 그리기 함수를 내보낸다.
export { drawPerson, drawPortrait } from './art_people.js';
export { drawEnemy } from './art_enemy.js';
export { drawShot, drawPickup, drawIcon } from './art_fx.js';
export { drawGround } from './art_ground.js';
export { drawProp } from './art_props.js';
export { drawSky, drawTable } from './art_scene.js';
import { warmEnemies } from './art_enemy.js';
import { warmPeople } from './art_people.js';
let jobs = [];
/** (선택) 미리 구울 것을 넣는다. warmStep(ms)을 쉬는 프레임에 부르면 나눠 굽고, 다 끝나면 true */
export function warm({ enemies = [], people = [] } = {}) { jobs.push(warmEnemies(enemies), warmPeople(people)); }
export function warmStep(ms = 4) { const end = performance.now() + ms; while (jobs.length) { if (jobs[0].next().done) jobs.shift(); if (performance.now() >= end) break; } return !jobs.length; }
