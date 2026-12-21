// node --test tests/browser-cleanup-213.tests.mjs
// A browser run leaves nothing in the temporary folder: neither its profile nor the scoped_dir* Chrome unpacks beside it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findBrowser, removeFolder } from '../skills/joedesign/scripts/capture-cdp.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'jd-213-'));
process.on('exit', () => removeFolder(tmp));
const now = join(root, 'skills/joedesign/scripts/capture-cdp.mjs');
let browser = null;
try { browser = findBrowser(); } catch { /* skipped below */ }
const needs = { skip: !browser && 'no Chrome or Edge' };

// run `body` in its own node process whose temporary folder is `name`; with `killed`, end it from outside instead
async function leftovers(name, script, body, killed = false) {
  const dir = join(tmp, name); mkdirSync(dir, { recursive: true });
  const file = join(tmp, `${name}.mjs`);
  writeFileSync(file, `import { launch } from ${JSON.stringify(pathToFileURL(script).href)};\nconst b = await launch();\n` +
    `const p = await b.page(); await p.setup({ width: 800, height: 600, dpr: 1, theme: 'light' }); await p.goto('data:text/html,<h1>x</h1>', ${killed ? 500 : 4000});\n` +
    `process.stdout.write('up');\n${body}\n`);
  const proc = spawn(process.execPath, [file], { env: { ...process.env, TMP: dir, TEMP: dir, TMPDIR: dir }, stdio: ['ignore', 'pipe', 'pipe'] });
  let err = ''; proc.stderr.on('data', (d) => { err += d; });
  if (killed) proc.stdout.once('data', () => proc.kill('SIGKILL')); else proc.stdout.resume();
  const code = await new Promise((resolve) => proc.on('exit', resolve));
  return { code, err, left: readdirSync(dir) };
}
const CLOSE = 'p.close(); await b.close();';
// a very busy machine can hold a folder past the wait; then the script says so and the next run must clear it
async function empty(name, run) {
  if (!run.left.length) return;
  assert.match(run.err, /could not remove the temporary browser folder/, `${name}: silent leftover ${run.left}`);
  await new Promise((resolve) => { setTimeout(resolve, 3000); });
  assert.deepEqual((await leftovers(name, now, CLOSE)).left, [], name);
}

test('a closed browser and a script that dies early leave nothing behind', needs, async () => {
  const closed = await leftovers('closed', now, CLOSE);
  assert.equal(closed.code, 0, closed.err);
  await empty('closed', closed);
  const twice = await leftovers('twice', now, 'await b.close(); await b.close();');
  assert.equal(twice.code, 0, twice.err);
  await empty('twice', twice);
  const thrown = await leftovers('thrown', now, "throw new Error('stopped');");
  assert.equal(thrown.code, 1);
  await empty('thrown', thrown);
});

test('a run killed from outside is cleared by the next one; folders of a live script and of older versions stay', needs, async () => {
  const killed = await leftovers('killed', now, 'await new Promise(() => setTimeout(() => {}, 60000));', true);
  const [folder] = killed.left.filter((n) => /^joedesign-cdp-\d+-/.test(n));
  assert.ok(folder, JSON.stringify(killed.left));
  const keep = [`joedesign-cdp-${process.pid}-live00`, 'joedesign-cdp-Old000'];
  for (const n of keep) mkdirSync(join(tmp, 'killed', n));
  let next;
  for (let i = 0; i < 3 && (!next || next.left.includes(folder)); i += 1) next = await leftovers('killed', now, CLOSE); // a busy machine may need a second run
  assert.ok(!next.left.includes(folder), `${next.left} ${next.err}`);
  for (const n of keep) assert.ok(next.left.includes(n), n);
});

test('control: 2.1.2 leaves files behind for the same run', needs, async () => {
  mkdirSync(join(tmp, 'old'));
  for (const f of ['capture-cdp', 'measure-layout']) {
    writeFileSync(join(tmp, 'old', `${f}.mjs`), execFileSync('git', ['show', `refs/tags/v2.1.2:skills/joedesign/scripts/${f}.mjs`], { cwd: root }));
  }
  const was = await leftovers('was', join(tmp, 'old', 'capture-cdp.mjs'), "throw new Error('stopped');");
  // that version also leaves its browser running: end it here
  for (const n of was.left.filter((x) => x.startsWith('joedesign-cdp-'))) {
    if (process.platform === 'win32') spawnSync('powershell.exe', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -like '*--user-data-dir=*${n}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`], { stdio: 'ignore', windowsHide: true });
    else spawnSync('pkill', ['-9', '-f', `user-data-dir=.*${n}`]);
  }
  assert.ok(was.left.some((n) => n.startsWith('joedesign-cdp-')), JSON.stringify(was.left));
});
