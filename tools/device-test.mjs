#!/usr/bin/env node
// 연결된 기기나 에뮬레이터에서 설치 → 실행 → 홈으로 나갔다 복귀 → 회전 → 강제 종료 뒤 재실행을 확인하고 스크린샷을 찍는다.
//   node tools/device-test.mjs [--serial emulator-5580] [--apk dist/dinner-for-nine-debug.apk] [--shots .shots] [--wait 4]
// 디버그판이면 WebView 안에서 오류와 세이브 보존까지 본다. 일반판은 화면과 프로세스만 본다.
// 기존 세이브를 지우지 않는다(덮어 설치만 하고, 제거하거나 데이터를 비우지 않는다).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXE = process.platform === 'win32' ? '.exe' : '';
const ACTIVITY = 'io.github.leonhardkim.dinnerfornine.MainActivity';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const opt = { serial: null, apk: path.join(ROOT, 'dist', 'dinner-for-nine-debug.apk'), shots: path.join(ROOT, '.shots'), wait: '4' };
for (let i = 2; i < process.argv.length; i += 2) {
  const k = process.argv[i].replace(/^--/, '');
  if (!(k in opt) || !process.argv[i + 1]) { console.error(`모르는 옵션이거나 값이 없음: ${process.argv[i]}`); process.exit(2); }
  opt[k] = process.argv[i + 1];
}
const WAIT = Number(opt.wait) * 1000;

const sdk = [process.env.ANDROID_HOME, process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
  path.join(os.homedir(), 'Library/Android/sdk'), path.join(os.homedir(), 'Android/Sdk')]
  .filter(Boolean).find(d => fs.existsSync(path.join(d, 'platform-tools')));
if (!sdk) { console.error('Android SDK를 찾지 못했습니다.'); process.exit(2); }
const ADB = path.join(sdk, 'platform-tools', `adb${EXE}`);
const exec = (file, args, o = {}) => execFileSync(file, args, { encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true, timeout: 120_000, stdio: ['ignore', 'pipe', 'pipe'], ...o });

if (!opt.serial) {
  const list = exec(ADB, ['devices']).split('\n').slice(1).map(l => l.trim().split(/\s+/)).filter(a => a[1] === 'device').map(a => a[0]);
  if (list.length !== 1) { console.error(list.length ? `기기가 여럿입니다. --serial 로 고르세요: ${list.join(', ')}` : '연결된 기기가 없습니다.'); process.exit(2); }
  opt.serial = list[0];
}
const adb = (...a) => exec(ADB, ['-s', opt.serial, ...a]);
const sh = cmd => { try { return adb('shell', cmd).trim(); } catch (e) { return String(e.stdout || '').trim(); } };

// ------------------------------------------------------------------ 결과

let failed = 0;
const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? '✓' : '✗'} ${name}${detail ? `  (${detail})` : ''}`); return ok; };
const note = m => console.log(`· ${m}`);

let appId;
const pid = () => sh(`pidof ${appId}`);
const inFront = () => new RegExp(`(topResumedActivity|mResumedActivity|ResumedActivity).*${appId.replaceAll('.', '\\.')}/`).test(sh('dumpsys activity activities'));
const start = () => sh(`am start -W -n ${appId}/${ACTIVITY}`);

/** 스크린샷을 저장하고, 한 가지 색으로만 찬 빈 화면이 아닌지 본다. */
function shot(name) {
  fs.mkdirSync(opt.shots, { recursive: true });
  const f = path.join(opt.shots, `device-${name}.png`);
  fs.writeFileSync(f, exec(ADB, ['-s', opt.serial, 'exec-out', 'screencap', '-p'], { encoding: 'buffer' }));
  const raw = exec(ADB, ['-s', opt.serial, 'exec-out', 'screencap'], { encoding: 'buffer' });
  const w = raw.readUInt32LE(0), h = raw.readUInt32LE(4), head = raw.length - w * h * 4;
  const colors = new Set();
  for (let y = Math.floor(h * 0.1); y < h * 0.9; y += 7) for (let x = 5; x < w; x += 7) colors.add(raw.readUInt32LE(head + (y * w + x) * 4));
  check(`화면이 그려짐: ${name}`, colors.size >= 3, `${w}x${h}, 색 ${colors.size}가지, ${f}`);
}

// ------------------------------------------------------------------ 디버그판: WebView 안 들여다보기 (Chrome DevTools 프로토콜)

let forwarded = null;
async function evaluate(expression) {
  if (forwarded) try { adb('forward', '--remove', `tcp:${forwarded}`); } catch { /* 이미 없음 */ }
  forwarded = adb('forward', 'tcp:0', `localabstract:webview_devtools_remote_${pid()}`).trim();
  let page;
  for (let i = 0; i < 20 && !page; i++) {
    try { page = (await (await fetch(`http://127.0.0.1:${forwarded}/json`)).json()).find(p => p.type === 'page'); } catch { /* 아직 안 열림 */ }
    if (!page) await sleep(300);
  }
  if (!page) throw new Error('WebView 디버깅 소켓에 붙지 못했습니다');
  const ws = new WebSocket(page.webSocketDebuggerUrl.replace(/^ws:\/\/[^/]*/, `ws://127.0.0.1:${forwarded}`));
  try {
    return await new Promise((ok, no) => {
      const timer = setTimeout(() => no(new Error('WebView 응답 없음')), 10_000);
      ws.onerror = () => no(new Error('WebSocket 오류'));
      ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
      ws.onmessage = m => {
        const d = JSON.parse(m.data);
        if (d.id !== 1) return;
        clearTimeout(timer);
        if (d.error || d.result.exceptionDetails) no(new Error(d.error?.message || d.result.exceptionDetails.exception?.description));
        else ok(d.result.result.value);
      };
    });
  } finally { ws.close(); }
}

/** 사용자의 회전 설정을 되돌린다. 시스템이 회전 도중 자동 회전 값을 다시 0으로 덮어쓰는 일이 있어 자리 잡을 때까지 확인한다. */
async function restoreRotation(auto, rot) {
  const a = /^\d$/.test(auto) ? auto : '1', r = /^\d$/.test(rot) ? rot : '0';
  const read = () => sh('settings get system accelerometer_rotation; settings get system user_rotation').split(/\s+/).join();
  for (let i = 0; i < 5; i++) {
    sh(`settings put system user_rotation ${r}`);
    await sleep(1200);
    sh(`settings put system accelerometer_rotation ${a}`);
    await sleep(1500);
    if (read() === `${a},${r}`) return;
  }
  check('회전 설정 되돌리기', false, `원래 값: 자동 회전 ${a}, 방향 ${r}`);
}

// ------------------------------------------------------------------ 순서

async function main() {
  if (!fs.existsSync(opt.apk)) throw new Error(`${opt.apk} 가 없습니다. 먼저 node tools/build-apk.mjs`);
  const bt = path.join(sdk, 'build-tools');
  const v = fs.readdirSync(bt).filter(x => /^\d+\.\d+\.\d+$/.test(x)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).pop();
  // adb와 aapt2가 한글 경로에서 실패할 수 있어 ASCII 이름의 임시 사본을 쓴다
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dinner-test-'));
  const apk = path.join(tmp, 'app.apk');
  fs.copyFileSync(opt.apk, apk);
  let debug;
  try {
    const badge = exec(path.join(bt, v, `aapt2${EXE}`), ['dump', 'badging', apk]);
    appId = badge.match(/package: name='([^']+)'/)[1];
    debug = /^application-debuggable/m.test(badge);
    note(`${opt.serial}: ${sh('getprop ro.product.model')}, Android ${sh('getprop ro.build.version.release')} (API ${sh('getprop ro.build.version.sdk')})`);
    note(`${appId} (${debug ? '디버그판' : '일반판'})`);
    check('설치', /Success/.test(adb('install', '-r', apk)));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }

  sh('input keyevent KEYCODE_WAKEUP; wm dismiss-keyguard');
  // 전체 화면 앱을 처음 열 때 한 번 뜨는 시스템 안내가 화면을 가린다. 에뮬레이터에서만 미리 끈다(실제 기기 설정은 건드리지 않는다).
  if (opt.serial.startsWith('emulator-')) sh('settings put secure immersive_mode_confirmations confirmed');
  const since = sh('date +%s.000');
  sh(`am force-stop ${appId}`);
  const launch = start();
  check('실행', /Status: ok/.test(launch), `첫 화면 ${launch.match(/TotalTime: (\d+)/)?.[1] ?? '?'}ms`);
  await sleep(WAIT);
  check('앞에 떠 있음', inFront());
  shot('1-start');

  const stamp = `t${Date.now()}`;
  if (debug) {
    check('페이지 로드', await evaluate('document.readyState') === 'complete', await evaluate('location.href + " / Chrome " + navigator.userAgent.match(/Chrome\\/(\\d+)/)[1]'));
    check('세이브 쓰기', await evaluate(`AndroidHost.save('devtest','${stamp}')`) === true);
    check('잘못된 칸 이름 거부', await evaluate(`AndroidHost.save('../x','1')`) === false);
  }

  const p1 = pid();
  sh('input keyevent KEYCODE_HOME');
  await sleep(1500);
  check('홈으로 나감', !inFront());
  start();
  await sleep(2000);
  check('복귀', inFront() && pid() === p1, '같은 프로세스');
  shot('2-resumed');

  const auto = sh('settings get system accelerometer_rotation'), rot = sh('settings get system user_rotation');
  try {
    sh('settings put system accelerometer_rotation 0; settings put system user_rotation 1');
    await sleep(2500);
    check('가로 회전 뒤 살아 있음', inFront() && pid() === p1);
    shot('3-landscape');
  } finally {
    await restoreRotation(auto, rot);
  }
  await sleep(1500);

  sh(`am force-stop ${appId}`);
  await sleep(800);
  check('강제 종료', !pid());
  start();
  await sleep(WAIT);
  check('재실행', inFront() && pid() !== p1);
  if (debug) check('강제 종료 뒤 세이브 보존', await evaluate(`AndroidHost.load('devtest')`) === stamp);
  shot('4-relaunched');

  const log = sh(`logcat -d -T ${since} -v brief`).split('\n');
  const crash = log.filter(l => /FATAL EXCEPTION|ANR in|WebView renderer gone/.test(l) || (l.includes('DinnerForNine') && /ERROR |^E\//.test(l)));
  check('로그에 크래시·오류 없음', crash.length === 0, crash.slice(0, 5).join(' | '));
}

try { await main(); } catch (e) { check('중단됨', false, e.message); } finally {
  if (forwarded) try { adb('forward', '--remove', `tcp:${forwarded}`); } catch { /* 이미 없음 */ }
}
console.log(failed ? `\n실패 ${failed}개` : '\n모두 통과');
process.exitCode = failed ? 1 : 0;
