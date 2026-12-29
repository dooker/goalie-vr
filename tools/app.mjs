// The app icon for the headset: a small Android app that opens the published game straight in VR.
//   npm run app            build and sign .app/I-Gooli.apk
//   npm run app:install    put it on the headset
// The game itself is not inside: a new version on the web needs no new app. Build again only for a new icon, name or address.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, '.app'), apk = join(out, 'I-Gooli.apk'), project = join(out, 'android');
const HOST = 'dooker.github.io', PATH = '/goalie-vr/', ID = 'io.github.dooker.igooli', TOOL = '@meta-quest/bubblewrap-core@1.24.1', BUILD = '36.0.0';
// The key says that an update comes from the same maker. Lose it and the app must be removed before a new one installs. Never in git.
const keys = process.env.APP_KEYS ?? join(homedir(), '.i-gooli-key'), key = join(keys, 'app.keystore'), pass = join(keys, 'password.txt');
const sdk = process.env.ANDROID_HOME ?? join(homedir(), 'Library/Android/sdk'), java = [process.env.APP_JAVA, '/opt/homebrew/opt/openjdk@21', '/opt/homebrew/opt/openjdk@17'].find(p => p && existsSync(join(p, 'bin/java')));
const stop = why => { console.log(why); process.exit(1); };
const env = { ...process.env, JAVA_HOME: java, ANDROID_HOME: sdk, PATH: `${java}/bin:${process.env.PATH}` };
const run = (cmd, args, o) => execFileSync(cmd, args, { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26, ...o });

function makeKey() {
  if (existsSync(key)) return; mkdirSync(keys, { recursive: true, mode: 0o700 }); writeFileSync(pass, randomBytes(24).toString('hex'), { mode: 0o600, flag: 'wx' });
  run('keytool', ['-genkeypair', '-keystore', key, '-alias', 'app', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '18250', '-dname', 'CN=I Gooli', '-storepass:file', pass, '-keypass:file', pass]);
  console.log(`Made the signing key in ${keys}. Keep a copy somewhere safe.`);
}
// What the web address must say, in /.well-known/assetlinks.json, before the app may open it in VR.
function proof() {
  const print = run('keytool', ['-list', '-v', '-keystore', key, '-alias', 'app', '-storepass:file', pass]).match(/SHA256: ([0-9A-F:]+)/)[1];
  return [{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: ID, sha256_cert_fingerprints: [print] } }];
}
async function build() {
  if (!java) stop('Java 21 is missing: brew install openjdk@21'); if (!existsSync(join(sdk, 'build-tools', BUILD))) stop(`Android build tools ${BUILD} are missing: install them in Android Studio, SDK Manager.`);
  makeKey(); mkdirSync(out, { recursive: true });
  if (!existsSync(join(out, 'node_modules/@meta-quest/bubblewrap-core'))) { console.log('Fetching the packaging tool from Meta.'); writeFileSync(join(out, 'package.json'), '{"private":true}'); run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', TOOL], { cwd: out }); }
  const { TwaGenerator, TwaManifest, fetchUtils, BufferedLog, ConsoleLog } = createRequire(join(out, 'package.json'))('@meta-quest/bubblewrap-core');
  // it wants addresses, so hand it this folder's icons and manifest through one
  const give = { '/icon': ['assets/icon-512.png', 'image/png'], '/mask': ['assets/icon-maskable.png', 'image/png'], '/manifest': ['manifest.webmanifest', 'application/manifest+json'] };
  const files = http.createServer((req, res) => { const f = give[req.url]; if (!f) return res.writeHead(404).end(); res.setHeader('content-type', f[1]); res.end(readFileSync(join(root, f[0]))); });
  await new Promise(r => files.listen(0, '127.0.0.1', r)); const at = `http://127.0.0.1:${files.address().port}`;
  const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')), [a, b, c] = version.split('.').map(Number), web = JSON.parse(readFileSync(join(root, 'manifest.webmanifest'), 'utf8'));
  rmSync(project, { recursive: true, force: true }); mkdirSync(project); fetchUtils.setFetchEngine('node-fetch');
  await new TwaGenerator().createTwaProject(project, new TwaManifest({
    packageId: ID, host: HOST, name: web.name, launcherName: web.short_name, startUrl: new URL(web.start_url, `https://${HOST}${PATH}`).href.slice(`https://${HOST}`.length), fullScopeUrl: `https://${HOST}${PATH}`,
    display: 'standalone', themeColor: web.theme_color, themeColorDark: web.theme_color, navigationColor: web.theme_color, backgroundColor: web.background_color, iconUrl: at + '/icon', maskableIconUrl: at + '/mask', webManifestUrl: at + '/manifest',
    isMetaQuest: true, horizonOSAppMode: 'immersive', minSdkVersion: 23, enableNotifications: false, enableSiteSettingsShortcut: false, splashScreenFadeOutDuration: 0, appVersion: version, appVersionCode: a * 1e6 + b * 1e3 + c, generatorApp: 'bubblewrap-cli', signingKey: { path: key, alias: 'app' },
  }), new BufferedLog(new ConsoleLog('app')));
  files.close();
  const edit = (f, ...pairs) => { let s = readFileSync(join(project, f), 'utf8'); for (const [from, to] of pairs) { if (!s.includes(from)) stop(`The packaging tool has changed: no "${from}" in ${f}.`); s = s.replaceAll(from, to); } writeFileSync(join(project, f), s); };
  edit('build.gradle', ['jcenter()', 'mavenCentral()']); // jcenter is gone
  edit('app/build.gradle', ['compileSdkVersion 32', `compileSdkVersion 36\n        buildToolsVersion "${BUILD}"`], ['targetSdkVersion 32', 'targetSdkVersion 34'], [at + '/manifest', `https://${HOST}${PATH}manifest.webmanifest`]);
  console.log('Building. The first time takes a few minutes.');
  try { run(join(project, 'gradlew'), ['--no-daemon', '-q', 'assembleRelease'], { cwd: project }); } catch (e) { stop(`The build failed:\n${(e.stderr || e.stdout).split('\n').slice(0, 30).join('\n')}`); }
  const tool = n => join(sdk, 'build-tools', BUILD, n), flat = join(out, 'aligned.apk');
  run(tool('zipalign'), ['-f', '-p', '4', join(project, 'app/build/outputs/apk/release/app-release-unsigned.apk'), flat]);
  run(tool('apksigner'), ['sign', '--ks', key, '--ks-key-alias', 'app', '--ks-pass', `file:${pass}`, '--out', apk, flat]); run(tool('apksigner'), ['verify', apk]); rmSync(flat);
  writeFileSync(join(out, 'assetlinks.json'), JSON.stringify(proof(), null, 2) + '\n'); console.log(`Built .app/I-Gooli.apk, version ${version}.`);
}
async function install() {
  if (!existsSync(apk)) stop('Build it first: npm run app');
  const live = await fetch(`https://${HOST}/.well-known/assetlinks.json`).then(r => r.ok ? r.json() : null, () => null);
  if (JSON.stringify(live) !== readFileSync(join(out, 'assetlinks.json'), 'utf8').replace(/\s+/g, '')) stop(`https://${HOST}/.well-known/assetlinks.json does not match .app/assetlinks.json, so the app would not open in VR.`);
  const q = run('adb', ['devices', '-l']).split('\n').find(l => /\sdevice\s.*model:Quest/.test(l))?.split(/\s+/)[0]; if (!q) stop('No Quest found. Wake it, connect the cable and choose Allow in the headset.');
  run('adb', ['-s', q, 'install', '-r', apk]); console.log('Installed. In the headset: App library, the filter at the top, Unknown Sources, I Gooli!');
}
await ({ build, install }[process.argv[2]] ?? build)();
