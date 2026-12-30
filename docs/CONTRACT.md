# 모듈 계약

모든 모듈은 의존성 없는 ES 모듈. 좌표는 월드 단위(1단위 = 배율 1에서 1px), y는 아래로 증가. 사람 키 약 46, 기준점은 발밑 가운데. Chrome 100+ (Android WebView)에서 동작해야 한다.

## game/src/view/art.js (그림)

```js
export function drawPerson(ctx, id, x, y, o)   // o={dir:1|-1, t:초, moving:bool, pose:'idle'|'hold'|'down'|'cheer'|'sing'|'bell'|'hide', scale=1, alpha=1}
export function drawPortrait(ctx, id, mood, x, y, w, h, o) // 가슴 위 초상. o={flip, dim}. mood: normal smile laugh angry sad shock shy cry
export function drawEnemy(ctx, kind, x, y, r, o) // o={t, hit:0..1 흰색 번쩍, dir, seed:0..1, hp:0..1, slow:bool, burn:bool}
export function drawShot(ctx, kind, x, y, o)     // o={t, a:라디안, r, life:0..1} 무기 투사체/이펙트
export function drawPickup(ctx, kind, x, y, t)   // 'rice'(별쌀) 'rice5' 'xp' 'heart' 'item'
export function drawIcon(ctx, name, x, y, s)     // 중심 x,y, 크기 s
export function drawGround(ctx, map, view, o)    // map='town'|'market', view={x,y,w,h} 월드 사각형, o={t, mood:'noon'|'dusk'|'ruin'|'night'}
export function drawProp(ctx, p, o)              // p={type,x,y,w,h,...} o={t,mood}. x,y=발밑 가운데(바닥 앞변의 가운데), w,h=바닥 충돌 사각형
export function drawTable(ctx, x, y, w, h, o)    // 엔딩/회귀 결과의 긴 식탁. o={t, seated:Set<id>, just:id|null, food:0..1}. dodam 자리는 항상 참. 빈 의자는 비어 있음이 또렷하게
export function drawSky(ctx, w, h, o)            // 화면 배경(타이틀 등). o={t, mood, crack:0..1}
```

- 사람 id: `dodam seul bori manbok eungyeol harin maru garam sora` 와 밤 `n_seul n_bori n_manbok n_eungyeol n_harin n_maru n_garam n_sora`, 그리고 `narr`(초상 없음).
- 적 kind: `crumb`(작은 떼) `runner`(빠름) `lump`(크고 느림) `spitter`(원거리) `shell`(단단함) `wisp`(밤, 떠다님) `moth`(밤, 빠름) `golem`(밤, 큼) `earless`(소라 정예) `gnaw`(정예) `maw`(최종 '큰 입', r≈150) `boss_moon`(밤 정예)
- shot kind: `ladle chop lid chili pot potboom noodle rice bell d_fire d_bibim d_gong d_yuk d_gimbap d_gukbap d_janchi d_dosirak spit bus net shock`
- icon: 무기/조합 id 전부, 카드 `c_dmg c_haste c_area c_hp c_speed c_magnet c_regen c_crit`, 영구 `t_hp t_atk t_speed t_regen t_magnet t_night t_start t_crit t_dash t_hand t_greed t_reroll`, 상품 `w_lamp w_boat w_cart w_potion w_anvil w_letter w_tune w_moon`, UI `pause play gear back lock heart rice skip auto log sound music vibrate dash table moon bell star chair home warn check question`
- prop type(마을): `diner house house2 clinic school busstop bus karaoke tower pier boat carpentry playground slide tree pine lamp fence bench sign wall rubble flower crate well rock barricade` (시장): `stall lantern bridge cart moonstand tent stump reed stone gate`
- 성능: 적 300마리에서 60fps가 목표. 정적인 그림은 오프스크린 캔버스에 캐시한다. shadowBlur 금지. 외부 이미지 금지.
- 캐시용 캔버스는 `document.createElement('canvas')`.

## game/src/audio/audio.js (소리)

```js
export const audio = { init(), resume(), suspend(), play(name, {vol=1, pitch=1, pan=0}={}), music(track|null, {fade=1.5}={}), intensity(0..1), setVolumes({master,music,sfx}) }
```
- init 전이나 AudioContext가 없을 때 모든 호출은 조용히 무시된다. 같은 이름은 최소 간격과 동시 발음 수를 제한한다.
- sfx: `hit crit kill bigkill hurt dash pick xp level card fuse buy deny tap text grab trip safe rescue bell crack towerfall die wake dawn boss roar bus net heal ready win door page`
- music: `title afternoon dusk dusk2(구한 사람이 많을 때, 희망적) night market maw dinner sad`
- 모두 WebAudio로 합성한다. 외부 파일 없음. 저녁 종 소리와 짧은 주제 선율 하나를 모든 곡이 나눠 가진다(마지막 dinner에서 온전히 연주).

## game/src/data/scenes.js (대사)

```js
export const SCENES = [{ id, trigger, when?, pri?, lines }]
// line: [speaker, mood, text]  또는 {choice:[{t:'짧은 선택지', set:{flag:값}, lines:[...]}]}
export const BARKS = { [id]: { help:[], follow:[], down:[], safe:[], need:[], run:[], support:[] } }  // 머리 위 한 줄, 18자 이내
export const NAMES = { id: '표시 이름' }
```
- 같은 장면은 평생 한 번. 한 trigger에 여러 장면이면 when이 맞고 아직 안 본 것 중 pri가 큰 것(같으면 앞선 것)을 고른다.
- when(모두 만족): `{ runs:[min,max], saved:[min,max](구한 사람 수), rescued:'id', notRescued:'id', helped:'id', notHelped:'id', flag:{k:v}, seen:'sceneId', lostSeulAt? 없음 }`. rescued/helped 등은 배열도 가능.
- 한 줄은 한국어 45자 이내(화면 하단 두 줄).

## game/src/core (규칙) — 화면이 읽는 상태

`sim` 객체는 `core/sim.js` 주석에 정의한다. 화면은 읽기만 하고, 입력은 `sim.input={mx,my,dash}` 로만 넣는다. 매 스텝의 사건은 `sim.events` 배열로 나온다.
