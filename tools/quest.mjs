// Talks to the headset with adb. npm run quest | quest:wifi | quest:view | quest:tv | versions | feedback
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), PORT = 8137, HERE = `http://localhost:${PORT}/`;
const run = (cmd, ...args) => execFileSync(cmd, args, { cwd: root, encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const quiet = (...a) => { try { return run(...a); } catch { return ''; } }, wait = ms => new Promise(r => setTimeout(r, ms));
// The headset's Wi-Fi address, in the main folder of the project: every worktree has to find the same one.
const common = quiet('git', 'rev-parse', '--git-common-dir'), SAVED = join(common ? dirname(resolve(root, common)) : root, '.quest-wifi');
const get = (u, o) => fetch(u, { signal: AbortSignal.timeout(6000), ...o });

// Every Quest adb knows, the cable first. Emulators and phones are left alone.
function quests() {
  const all = quiet('adb', 'devices', '-l').split('\n').slice(1).filter(l => /\sdevice\s.*model:Quest/.test(l)).map(l => l.split(/\s+/)[0]);
  return all.map(id => ({ id, wifi: id.includes(':') || id.includes('._adb') })).sort((a, b) => a.wifi - b.wifi);
}
function find() {
  let q = quests();
  // a headset that slept leaves a dead connection behind: drop it, then connect again
  if (!q.length && existsSync(SAVED)) { const to = readFileSync(SAVED, 'utf8').trim(); quiet('adb', 'disconnect', to); quiet('adb', 'connect', to); q = quests(); }
  // the headset reaches this computer's app through every connection, so taking the cable off does not cut it
  for (const { id } of q) quiet('adb', '-s', id, 'reverse', `tcp:${PORT}`, `tcp:${PORT}`);
  return q[0];
}
const missing = () => { console.log(/unauthorized/.test(quiet('adb', 'devices')) ? 'The headset is there but has not allowed this computer: put it on and choose Allow.' : 'No Quest found. Wake it and connect the cable. After a restart of the headset, run "npm run quest:wifi" with the cable once.\nWithout any cable: open https://dooker.github.io/goalie-vr/ in the headset. It updates itself.'); process.exit(1); };

async function open(q = find()) {
  if (!q) missing();
  if (!await get(HERE).then(r => r.ok, () => false)) { console.log('Start the app first, in another terminal: npm start'); process.exit(1); }
  run('adb', '-s', q.id, 'reverse', `tcp:${PORT}`, `tcp:${PORT}`);
  run('adb', '-s', q.id, 'shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', HERE);
  console.log(`Opened on the Quest over ${q.wifi ? 'Wi-Fi' : 'the cable'}.`);
}
async function wifi() {
  const q = quests().find(d => !d.wifi); if (!q) missing();
  const ip = run('adb', '-s', q.id, 'shell', 'ip', 'route').match(/wlan0.*\bsrc (\S+)/)?.[1];
  if (!ip) { console.log('The headset is not on Wi-Fi.'); process.exit(1); }
  run('adb', '-s', q.id, 'tcpip', '5555'); const to = `${ip}:5555`; let ok = false;
  let asked = false; // the headset may ask for permission again: leave that connection open and wait for the answer
  for (let i = 0; i < (asked ? 80 : 8) && !ok; i++) {
    await wait(1500); const state = quiet('adb', 'devices').split('\n').find(l => l.startsWith(to)) ?? '';
    if (/unauthorized/.test(state)) { if (!asked) console.log('Put the headset on, tick "Always allow from this computer" and choose Allow. Waiting two minutes.'); asked = true; }
    else if (!/\sdevice/.test(state)) quiet('adb', 'connect', to);
    ok = quests().some(d => d.id === to);
  }
  if (!ok) { console.log(asked ? 'Not allowed yet. Run this again with the headset on.' : 'No answer over Wi-Fi. Are the Mac and the headset on the same network?'); process.exit(1); }
  writeFileSync(SAVED, to); await open({ id: to, wifi: true }); console.log('You can take the cable off. This lasts until the headset restarts.');
}

// What the goalie sees, in a window on this computer: one eye, picture only.
async function view(...more) {
  const q = find(); if (!q) missing();
  if (!quiet('which', 'scrcpy')) { console.log('Install scrcpy first: brew install scrcpy'); process.exit(1); }
  console.log('Close the window to stop.');
  spawnSync('scrcpy', ['-s', q.id, '--crop=1536:864:2050:620', '--max-size=1280', '--max-fps=30', '--no-audio', '--no-control', '--window-title=Quest', ...more], { stdio: 'inherit' });
}

// The same, filling the TV. A Mac shows the TV as a second screen or as a copy of its own; both work.
function tv() {
  // every screen's name and corner, measured from the top left of the main one
  const list = quiet('osascript', '-l', 'JavaScript', '-e', `ObjC.import('AppKit'); const s = $.NSScreen.screens.js, H = s[0].frame.size.height; JSON.stringify(s.map(d => ({ name: d.localizedName.js, x: d.frame.origin.x, y: H - d.frame.origin.y - d.frame.size.height, w: d.frame.size.width, h: d.frame.size.height })))`);
  const all = list ? JSON.parse(list) : [], out = all.find(d => !/built-in|color lcd|retina/i.test(d.name));
  console.log(out ? `Opening on "${out.name}". Option + F leaves full screen.` : 'No TV found, so it opens on this screen. To use the TV: Control Centre > Screen Mirroring, pick the TV, then run this again.');
  return view('--fullscreen', ...(out ? [`--window-x=${Math.round(out.x + out.w / 4)}`, `--window-y=${Math.round(out.y + out.h / 4)}`, `--window-width=${Math.round(out.w / 2)}`, `--window-height=${Math.round(out.h / 2)}`] : []));
}

// Runs a line of code in the game that is open in the headset. Returns { answer } or { why }: what is in the way.
async function ask(expression) {
  const q = find(); if (!q) return { why: 'not connected' };
  const port = run('adb', '-s', q.id, 'forward', 'tcp:0', 'localabstract:chrome_devtools_remote');
  try {
    const tabs = (await (await get(`http://localhost:${port}/json`)).json()).filter(t => t.type === 'page' && /^http:\/\/localhost:8137\/|\.github\.io\/goalie-vr\//.test(t.url));
    if (!tabs.length) return { why: 'connected, the app is not open' };
    const say = async (tab, code) => {
      const ws = new WebSocket(tab.webSocketDebuggerUrl); try { return await Promise.race([new Promise((r, no) => { ws.onerror = no; ws.onmessage = e => r({ answer: JSON.parse(e.data).result?.result?.value }); ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: code } })); }), wait(4000).then(() => ({ why: 'open, but asleep' }))]); } catch { return { why: 'open, but it does not answer' }; } finally { ws.close(); }
    };
    // Old tabs stay open in the headset: the one in VR counts, else one you can see, else the newest.
    const seen = await Promise.all(tabs.map(async tab => ({ tab, rank: (await say(tab, "(window.goalie?.renderer?.xr?.isPresenting ? 2 : 0) + (document.visibilityState === 'visible' ? 1 : 0)")).answer ?? -1 }))), best = seen.sort((a, b) => b.rank - a.rank || b.tab.id - a.tab.id)[0];
    const v = await say(best.tab, expression); return { ...v, others: tabs.length - 1 };
  } catch { return { why: 'connected, the browser is not open' }; } finally { quiet('adb', '-s', q.id, 'forward', '--remove', `tcp:${port}`); }
}
const headset = async () => { const r = await ask('window.goalie?.app?.version || "older than v0.2.0"'); return (r.answer ?? r.why) + (r.others ? `  (${r.others} older ${r.others > 1 ? 'tabs' : 'tab'} of the game open there too: close ${r.others > 1 ? 'them' : 'it'})` : ''); };
// What was written in the game under Settings > Feedback: copied into the .git folder, where all worktrees find it and nobody can commit it, and shown. The headset then marks it as copied.
const kept = () => resolve(root, run('git', 'rev-parse', '--git-common-dir'), 'feedback.json');
async function feedback() {
  const FILE = kept(), { merge, NOTES } = await import('../src/notes.js'), old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : [];
  const got = await ask(`localStorage.getItem('${NOTES}') || '[]'`), all = got.answer == null ? old : merge(old, JSON.parse(got.answer));
  if (got.answer != null) { writeFileSync(FILE, JSON.stringify(all, null, 2)); const ids = JSON.stringify(JSON.parse(got.answer).map(n => n.id)); await ask(`(() => { const a = JSON.parse(localStorage.getItem('${NOTES}') || '[]'); for (const n of a) if (${ids}.includes(n.id)) n.read = true; localStorage.setItem('${NOTES}', JSON.stringify(a)); })()`); }
  else console.log(`Headset: ${got.why}. Wake it, connect the cable and open the game (in the menu is fine), then run this again. Below is what was copied before.\n`);
  const open = all.filter(n => !n.done); if (!open.length) return console.log(all.length ? 'Nothing open.' : 'No feedback yet.');
  for (const n of open) { const { set = {}, ...about } = n.about ?? {}; console.log(`[${n.id}] ${n.at.slice(0, 16).replace('T', ' ')} UTC, ${about.version}, ${about.vr ? 'in VR' : 'on screen'}\n  ${n.text}\n  settings: ${JSON.stringify(set)}\n  last round: ${JSON.stringify(about.lastRound)}${about.went?.length ? `\n  went wrong: ${about.went.join(' | ')}` : ''}\n`); }
  console.log('Solved one? npm run feedback done <id>');
}
function done(id) { const FILE = kept(), all = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : [], n = all.find(x => x.id === id); if (!n) { console.log(`No feedback called ${id}.`); process.exit(1); } n.done = true; writeFileSync(FILE, JSON.stringify(all, null, 2)); console.log(`Done: ${n.text}`); }
async function versions() {
  const { label } = await import('../src/version.js'), number = JSON.parse(readFileSync(root + 'package.json', 'utf8')).version;
  const repo = quiet('git', 'remote', 'get-url', 'origin').match(/github\.com[:/](.+?)(?:\.git)?$/)?.[1] ?? '', [owner, name] = repo.split('/');
  const from = async (url, host) => { const r = await get(url); return r.ok ? label({ number: (await r.json()).version, changed: Date.parse(r.headers.get('last-modified') ?? '') || 0, host }) : null; };
  const unsaved = quiet('git', 'status', '--porcelain').split('\n').filter(Boolean).length;
  const [mac, hub, web] = await Promise.all([
    from(HERE + 'package.json', 'localhost').catch(() => `v${number} (server not running)`),
    get(`https://raw.githubusercontent.com/${repo}/HEAD/package.json`).then(async r => r.ok ? 'v' + (await r.json()).version : 'nothing there').catch(() => 'no answer'),
    from(`https://${owner}.github.io/${name}/package.json`, 'web').then(v => v ?? 'not turned on').catch(() => 'no answer'),
  ]), quest = await headset().catch(() => 'no answer'); // last: looking for it over Wi-Fi can block everything for seconds
  console.log(`This Mac   ${mac}${unsaved ? `, ${unsaved} files not committed` : ''}\nGitHub     ${hub}\nWeb        ${web}\nHeadset    ${quest}`);
}
await ({ open, wifi, view, tv, versions, feedback: () => (process.argv[3] === 'done' ? done(process.argv[4]) : feedback()) }[process.argv[2]] ?? open)(); process.exit(0);
