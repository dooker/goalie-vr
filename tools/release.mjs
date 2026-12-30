// Brings the version in package.json to main and publishes it.
//   npm run release          test, push, pull request, merge, release
//   npm run release:check    only look whether it is ready; changes nothing
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const run = (cmd, ...args) => execFileSync(cmd, args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const quiet = (...a) => { try { return run(...a); } catch { return ''; } }, wait = ms => new Promise(r => setTimeout(r, ms));
const stop = why => { console.log(why); process.exit(1); };
const { version } = JSON.parse(readFileSync(root + 'package.json', 'utf8')), tag = 'v' + version;

const REPO = 'https://github.com/dooker/goalie-vr';

// This version's part of the changelog. before: the version before it.
export function section(changelog, v) {
  const parts = changelog.split(/^## /m).slice(1), p = parts.find(x => x.startsWith(v + ' ') || x.startsWith(v + ',')); if (!p) return null;
  const [head, ...rest] = p.split('\n'); return { first: p === parts[0], preview: head.includes('(preview)'), text: rest.join('\n').trim(), before: parts[parts.indexOf(p) + 1]?.match(/^[\d.]+/)?.[0] ?? null };
}
// What GitHub shows with the release: the entry, and links to every line that changed and to the older versions.
export const notes = (e, v) => `${e.text}\n\n${e.before ? `[Every code change since ${e.before}](${REPO}/compare/v${e.before}...v${v}) · ` : ''}[All versions](${REPO}/blob/main/CHANGELOG.md)`;
const entry = section(readFileSync(root + 'CHANGELOG.md', 'utf8'), version);

function check() {
  const branch = run('git', 'branch', '--show-current');
  if (!branch || branch === 'main') stop('You are on main. Make a branch for the new version first: git switch -c my-change');
  const open = run('git', 'status', '--porcelain'); if (open) stop(`Not saved in git yet:\n${open}`);
  if (!entry?.text) stop(`CHANGELOG.md has nothing about ${version}.`); if (!entry.first) stop(`${version} is not the newest entry in CHANGELOG.md. Raise the version in package.json.`);
  run('git', 'fetch', '-q', '--tags', 'origin'); if (quiet('git', 'tag', '-l', tag)) stop(`${tag} is out already. Raise the version in package.json and add it to CHANGELOG.md.`);
  if (spawnSync('npm', ['test'], { cwd: root, stdio: 'ignore' }).status) stop('A test fails. Run: npm test');
  console.log(`${tag} is ready: tests pass, everything is saved, the changelog is written.`); return branch;
}
async function release() {
  const branch = check();
  run('git', 'push', '-q', '-u', 'origin', branch); console.log(`Pushed ${branch}.`);
  const list = () => JSON.parse(run('gh', 'pr', 'list', '--head', branch, '--base', 'main', '--state', 'open', '--json', 'number,url'))[0];
  if (!list()) run('gh', 'pr', 'create', '--base', 'main', '--head', branch, '--title', `Version ${version}`, '--body', entry.text);
  const pr = list(), sha = run('git', 'rev-parse', 'HEAD'); console.log(`Pull request: ${pr.url}\nWaiting for the tests on GitHub.`);
  let state = ''; // the test takes a few seconds to show up, so "nothing there" is not a pass
  for (let i = 0; i < 60 && !/pass|fail|cancel/.test(state); i++) { await wait(5000); state = JSON.parse(quiet('gh', 'pr', 'checks', String(pr.number), '--json', 'name,bucket') || '[]').find(c => c.name === 'test')?.bucket ?? ''; }
  if (state !== 'pass') stop(state ? `The tests did not pass on GitHub: ${pr.url}/checks` : `No answer from the tests within five minutes: ${pr.url}/checks`);
  run('gh', 'pr', 'merge', String(pr.number), '--merge', '--match-head-commit', sha); console.log('Merged into main.');
  run('git', 'fetch', '-q', 'origin', 'main:main'); run('git', 'switch', '-q', 'main'); // same files as the branch, so the headset sees no change
  let url = ''; for (let i = 0; i < 36 && !url; i++) { await wait(5000); url = quiet('gh', 'release', 'view', tag, '--json', 'url', '--jq', '.url'); }
  if (!url) stop(`Merged, but the release has not shown up. See: gh run list --branch main`);
  run('git', 'fetch', '-q', '--tags', 'origin'); console.log(`Released: ${url}\nYou are on main now. For the next version: git switch -c my-change`);
}
const job = { release, check, notes: () => console.log(notes(entry, version)), preview: () => process.exit(entry.preview ? 0 : 1) }[process.argv[2]];
if (process.argv[1] === fileURLToPath(import.meta.url)) { if (job) await job(); else stop('npm run release, or npm run release:check'); }
