#!/usr/bin/env node
// Gradle 없이 SDK 도구만으로 APK를 만든다. 외부 패키지 없음.
//   node tools/build-apk.mjs [--game <폴더>] [--out <폴더>] [--only release|debug]
// 결과: dist/dinner-for-nine.apk (일반판), dist/dinner-for-nine-debug.apk (디버그판)
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WIN = process.platform === 'win32';
const EXE = WIN ? '.exe' : '';

class BuildError extends Error {}
const fail = m => { throw new BuildError(m); };

// ------------------------------------------------------------------ 인자

function parseArgs(argv) {
  const o = { game: path.join(ROOT, 'game'), out: path.join(ROOT, 'dist'), only: null };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i], v = argv[i + 1];
    if (!['--game', '--out', '--only'].includes(k)) fail(`모르는 옵션: ${k}`);
    if (!v) fail(`${k} 뒤에 값이 필요합니다`);
    o[k.slice(2)] = k === '--only' ? v : path.resolve(v);
    i++;
  }
  if (o.only && !['release', 'debug'].includes(o.only)) fail('--only 는 release 또는 debug');
  return o;
}

// ------------------------------------------------------------------ 도구 찾기

const firstExisting = (list, probe) => list.filter(Boolean).find(d => fs.existsSync(path.join(d, probe)));
const byVersion = (a, b) => a.localeCompare(b, 'en', { numeric: true });

function findTools(targetSdk) {
  const sdk = firstExisting([process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT,
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk'),
    path.join(os.homedir(), 'Library/Android/sdk'), path.join(os.homedir(), 'Android/Sdk')], 'build-tools');
  if (!sdk) fail('Android SDK를 찾지 못했습니다. ANDROID_HOME을 지정하세요.');
  const jdk = firstExisting([process.env.JAVA_HOME, 'C:\\Program Files\\Android\\Android Studio\\jbr',
    '/Applications/Android Studio.app/Contents/jbr/Contents/Home'], `bin/javac${EXE}`);
  if (!jdk) fail('JDK를 찾지 못했습니다. JAVA_HOME을 지정하세요.');
  const btv = fs.readdirSync(path.join(sdk, 'build-tools'))
    .filter(v => /^\d+\.\d+\.\d+$/.test(v) && fs.existsSync(path.join(sdk, 'build-tools', v, 'lib', 'd8.jar'))).sort(byVersion).pop();
  if (!btv) fail('build-tools가 없습니다.');
  const bt = path.join(sdk, 'build-tools', btv);
  const jar = path.join(sdk, 'platforms', `android-${targetSdk}`, 'android.jar');
  if (!fs.existsSync(jar)) fail(`platforms/android-${targetSdk}가 없습니다.`);
  return {
    jar, btv, sdk, jdk,
    aapt2: path.join(bt, `aapt2${EXE}`), zipalign: path.join(bt, `zipalign${EXE}`),
    d8: path.join(bt, 'lib', 'd8.jar'), apksigner: path.join(bt, 'lib', 'apksigner.jar'),
    java: path.join(jdk, 'bin', `java${EXE}`), javac: path.join(jdk, 'bin', `javac${EXE}`),
  };
}

function run(file, args) {
  try {
    return execFileSync(file, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26, windowsHide: true });
  } catch (e) {
    fail(`${path.basename(file)} 실패 (코드 ${e.status ?? e.code})\n${e.stdout || ''}${e.stderr || ''}`);
  }
}

// ------------------------------------------------------------------ 파일

const isAscii = s => /^[\x20-\x7e]*$/.test(s);

/** aapt2와 d8은 Windows에서 비ASCII 경로를 못 여는 일이 있어 항상 ASCII 임시 폴더에서 일한다. */
function makeWorkDir() {
  const candidates = [os.tmpdir(), WIN && path.join(process.env.SystemDrive || 'C:', '\\', 'Users', 'Public'), '/tmp'].filter(Boolean);
  for (const base of candidates) {
    if (!isAscii(base)) continue;
    try { return fs.mkdtempSync(path.join(base, 'dinner-apk-')); } catch { /* 다음 후보 */ }
  }
  fail('ASCII 경로의 임시 폴더를 만들지 못했습니다.');
}

function walk(dir, base = '') {
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, base), { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'Thumbs.db' || e.name === 'node_modules') continue;
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(dir, rel));
    else if (e.isFile()) out.push(rel);
  }
  return out.sort();
}

const isDebugPath = rel => /^debug(\/|$)/i.test(rel);

/** 정적 import와 html의 src/href가 실제로 담긴 파일을 가리키는지 본다.
 *  Windows는 대소문자를 안 가리지만 APK 안은 가리므로, PC에서는 되고 폰에서만 깨지는 일을 여기서 막는다. */
function checkLinks(files) {
  const have = new Set(files.keys());
  const bad = [];
  const look = (from, ref) => {
    ref = ref.split(/[?#]/)[0];
    if (!ref || /^[a-z][a-z0-9+.-]*:/i.test(ref) || ref.startsWith('//')) return;
    const to = ref.startsWith('/') ? ref.slice(1) : path.posix.join(path.posix.dirname(from), ref);
    if (!have.has(to)) bad.push(`${from} → ${ref}`);
  };
  for (const [name, data] of files) {
    if (/\.m?js$/.test(name)) {
      const src = data.toString('utf8');
      for (const m of src.matchAll(/^[ \t]*(?:import|export)\b[^'"`;()]*?\bfrom\s*['"](\.{0,2}\/[^'"\n]+)['"]/gm)) look(name, m[1]);
      for (const m of src.matchAll(/^[ \t]*import\s*['"](\.{0,2}\/[^'"\n]+)['"]/gm)) look(name, m[1]);
    } else if (/\.html$/.test(name)) {
      const src = data.toString('utf8').replace(/<!--[\s\S]*?-->/g, '');
      for (const m of src.matchAll(/<(?:script|link|img)\b[^>]*?\s(?:src|href)\s*=\s*["']([^"']+)["']/gi)) look(name, m[1]);
    }
  }
  return bad;
}

function collectGame(dir, debug) {
  if (!fs.existsSync(path.join(dir, 'index.html'))) fail(`${path.join(dir, 'index.html')} 이 없습니다.`);
  const files = new Map();
  for (const rel of walk(dir)) {
    if (!debug && isDebugPath(rel)) continue;
    files.set(rel, fs.readFileSync(path.join(dir, rel)));
  }
  const bad = checkLinks(files);
  if (bad.length) fail(`APK에 없는 파일을 가리킵니다${debug ? '' : ' (일반판에는 game/debug/ 가 없습니다. 동적 import로 부르세요)'}:\n  ${bad.join('\n  ')}`);
  return files;
}

// ------------------------------------------------------------------ zip

const DOS_DATE = (1 << 5) | 1; // 1980-01-01 고정: 같은 입력이면 같은 결과

function readZip(buf) {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) fail('zip 끝 표식이 없습니다.');
  const n = buf.readUInt16LE(e + 10);
  let p = buf.readUInt32LE(e + 16);
  const out = [];
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) fail('zip 목록이 깨졌습니다.');
    const nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32);
    const csize = buf.readUInt32LE(p + 20), off = buf.readUInt32LE(p + 42);
    const start = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
    out.push({
      name: buf.toString('utf8', p + 46, p + 46 + nl), method: buf.readUInt16LE(p + 10),
      crc: buf.readUInt32LE(p + 16), size: buf.readUInt32LE(p + 24), data: buf.subarray(start, start + csize),
    });
    p += 46 + nl + xl + cl;
  }
  return out;
}

function zipEntry(name, raw, store = false) {
  const packed = store ? raw : zlib.deflateRawSync(raw, { level: 9 });
  const small = !store && packed.length < raw.length;
  return { name, method: small ? 8 : 0, crc: zlib.crc32(raw), size: raw.length, data: small ? packed : raw };
}

function writeZip(entries) {
  const parts = [], central = [];
  let off = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8');
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0);
    common.writeUInt16LE(isAscii(e.name) ? 0 : 0x800, 2);
    common.writeUInt16LE(e.method, 4);
    common.writeUInt16LE(0, 6);
    common.writeUInt16LE(DOS_DATE, 8);
    common.writeUInt32LE(e.crc, 10);
    common.writeUInt32LE(e.data.length, 14);
    common.writeUInt32LE(e.size, 18);
    common.writeUInt16LE(name.length, 22);
    const local = Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), common, name]);
    parts.push(local, e.data);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(off, 10);
    central.push(Buffer.concat([Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), common, tail, name]));
    off += local.length + e.data.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, cd, end]);
}

// ------------------------------------------------------------------ 빌드

function buildOne(t, o, meta, debug) {
  const label = debug ? '디버그판' : '일반판';
  const work = makeWorkDir();
  try {
    const game = collectGame(o.game, debug);
    const at = (...p) => path.join(work, ...p);
    fs.cpSync(path.join(ROOT, 'android'), at('android'), { recursive: true });

    if (debug) {
      const f = at('android', 'res', 'values', 'strings.xml');
      const before = fs.readFileSync(f, 'utf8');
      const after = before.replace(/(<string name="app_name">)([^<]*)(<)/, '$1$2 (개발)$3');
      if (before === after) fail('app_name을 찾지 못했습니다.');
      fs.writeFileSync(f, after);
    }

    // 리소스
    run(t.aapt2, ['compile', '--dir', at('android', 'res'), '-o', at('res.zip')]);
    fs.mkdirSync(at('gen'));
    run(t.aapt2, ['link', '-I', t.jar, '--manifest', at('android', 'AndroidManifest.xml'), '--java', at('gen'),
      '-o', at('base.apk'), ...(debug ? ['--debug-mode', '--rename-manifest-package', `${meta.appId}.debug`] : []), at('res.zip')]);

    // 코드
    const sources = [...walk(at('android', 'java')).map(f => at('android', 'java', f)), ...walk(at('gen')).map(f => at('gen', f))]
      .filter(f => f.endsWith('.java'));
    fs.mkdirSync(at('classes'));
    run(t.javac, ['--release', '17', '-encoding', 'UTF-8', '-Xlint:-options', debug ? '-g' : '-g:source,lines',
      '-classpath', t.jar, '-d', at('classes'), ...sources]);
    fs.mkdirSync(at('dex'));
    run(t.java, ['-cp', t.d8, 'com.android.tools.r8.D8', debug ? '--debug' : '--release', '--min-api', String(meta.minSdk),
      '--lib', t.jar, '--output', at('dex'), ...walk(at('classes')).map(f => at('classes', f))]);

    // 묶기. 폰트처럼 이미 눌린 파일은 다시 누르지 않는다.
    const entries = readZip(fs.readFileSync(at('base.apk')));
    for (const f of walk(at('dex'))) entries.push(zipEntry(f, fs.readFileSync(at('dex', f))));
    for (const [rel, data] of game) entries.push(zipEntry(`assets/game/${rel}`, data, /\.(woff2|png|jpe?g|webp|ogg|mp3)$/i.test(rel)));
    fs.writeFileSync(at('unaligned.apk'), writeZip(entries));
    run(t.zipalign, ['-f', '-P', '16', '4', at('unaligned.apk'), at('aligned.apk')]);

    // 서명: 이 PC의 디버그 키. 비밀번호 "android"는 안드로이드 표준 공개값이라 비밀이 아니다.
    const ks = path.join(os.homedir(), '.android', 'debug.keystore');
    if (!fs.existsSync(ks)) fail(`${ks} 가 없습니다. Android Studio에서 앱을 한 번 빌드하면 생깁니다.`);
    run(t.java, ['-jar', t.apksigner, 'sign', '--ks', ks, '--ks-key-alias', 'androiddebugkey', '--ks-pass', 'pass:android',
      '--key-pass', 'pass:android', '--v4-signing-enabled', 'false', '--out', at('signed.apk'), at('aligned.apk')]);

    verify(t, at('signed.apk'), meta, debug, game);

    fs.mkdirSync(o.out, { recursive: true });
    const dst = path.join(o.out, debug ? 'dinner-for-nine-debug.apk' : 'dinner-for-nine.apk');
    fs.copyFileSync(at('signed.apk'), dst);
    const bytes = fs.readFileSync(dst);
    console.log(`✓ ${label}  ${dst}`);
    console.log(`  ${(bytes.length / 1024).toFixed(0)} KB, 게임 파일 ${game.size}개, sha256 ${crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 16)}…`);
  } finally {
    fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

/** 만든 APK를 다시 열어 약속을 지켰는지 본다. 하나라도 어긋나면 dist에 내보내지 않는다. */
function verify(t, apk, meta, debug, game) {
  const names = readZip(fs.readFileSync(apk)).map(e => e.name);
  const leaked = names.filter(n => /(^|\/)debug\//i.test(n));
  if (!debug && leaked.length) fail(`일반판에 디버그 파일이 들어갔습니다:\n  ${leaked.join('\n  ')}`);
  if (names.filter(n => n.startsWith('assets/game/')).length !== game.size) fail('담긴 게임 파일 수가 다릅니다.');
  if (new Set(names).size !== names.length) fail('zip에 같은 이름이 두 번 들어갔습니다.');

  const badge = run(t.aapt2, ['dump', 'badging', apk]);
  const want = debug ? `${meta.appId}.debug` : meta.appId;
  if (!badge.includes(`package: name='${want}'`)) fail(`앱 ID가 ${want}가 아닙니다.`);
  if (/^uses-permission/m.test(badge)) fail(`권한이 들어 있습니다:\n${badge.match(/^uses-permission.*$/gm).join('\n')}`);
  if (/^application-debuggable/m.test(badge) !== debug) fail('debuggable 값이 잘못되었습니다.');
  run(t.zipalign, ['-c', '-P', '16', '4', apk]);
  run(t.java, ['-jar', t.apksigner, 'verify', '--min-sdk-version', String(meta.minSdk), apk]);
}

function readMeta() {
  const xml = fs.readFileSync(path.join(ROOT, 'android', 'AndroidManifest.xml'), 'utf8');
  const get = re => xml.match(re)?.[1] ?? fail(`AndroidManifest.xml에서 ${re} 를 찾지 못했습니다.`);
  return {
    appId: get(/\bpackage="([^"]+)"/), version: get(/versionName="([^"]+)"/), code: get(/versionCode="(\d+)"/),
    minSdk: +get(/minSdkVersion="(\d+)"/), targetSdk: +get(/targetSdkVersion="(\d+)"/),
  };
}

try {
  const o = parseArgs(process.argv.slice(2));
  const meta = readMeta();
  const t = findTools(meta.targetSdk);
  console.log(`${meta.appId} ${meta.version} (${meta.code}), API ${meta.minSdk}~${meta.targetSdk}, build-tools ${t.btv}`);
  console.log(`게임 폴더: ${o.game}`);
  for (const kind of ['release', 'debug']) if (!o.only || o.only === kind) buildOne(t, o, meta, kind === 'debug');
  console.log('서명: 이 PC의 안드로이드 디버그 키(시험용). 정식 배포 서명이 아닙니다. 스토어에 올리려면 별도의 배포 키로 다시 서명해야 합니다.');
} catch (e) {
  if (!(e instanceof BuildError)) throw e;
  console.error(`✗ 빌드 실패: ${e.message}`);
  process.exit(1);
}
