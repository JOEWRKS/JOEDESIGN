// 2.2.0: importing a script never starts it, whatever the importing file is called. 2.1.3 compared only the end of the
// file name, so a caller named p.mjs made capture-cdp.mjs believe it had been started and wait for input.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scripts = join(root, 'skills/joedesign/scripts');
const names = ['capture-cdp', 'filmstrip', 'page-audit', 'report-check', 'sample-pixels'];
const work = mkdtempSync(join(tmpdir(), 'jd-imported-'));
test.after(() => rmSync(work, { recursive: true, force: true }));

const from = (folder, name) => {
  const dir = join(work, name); mkdirSync(dir, { recursive: true });
  const caller = join(dir, `${name.at(-1)}.mjs`); // p.mjs for capture-cdp.mjs
  writeFileSync(caller, `await import(${JSON.stringify(pathToFileURL(join(folder, `${name}.mjs`)).href)}); console.log('caller done');\n`);
  return spawnSync(process.execPath, [caller], { encoding: 'utf8', timeout: 8000, stdio: ['pipe', 'pipe', 'pipe'], input: '' });
};

for (const name of names) {
  test(`${name}.mjs only loads when ${name.at(-1)}.mjs imports it`, () => {
    const r = from(scripts, name);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), 'caller done');
    assert.equal(r.stderr.trim(), '');
  });
}

test('control: the same import of the v2.1.3 capture-cdp.mjs starts it', () => {
  const old = join(work, 'old'); mkdirSync(old);
  writeFileSync(join(old, 'capture-cdp.mjs'), execFileSync('git', ['show', 'refs/tags/v2.1.3:skills/joedesign/scripts/capture-cdp.mjs'], { cwd: root }));
  const r = from(old, 'capture-cdp');
  assert.notEqual(`${r.status} ${r.stdout.trim()} ${r.stderr.trim()}`, '0 caller done ');
});

test('started directly, a script still answers', () => {
  const r = spawnSync(process.execPath, [join(scripts, 'report-check.mjs'), join(work, 'missing.md')], { encoding: 'utf8', timeout: 8000 });
  assert.notEqual(`${r.stdout}${r.stderr}`.trim(), '');
});
