// node --test tests/atelier-local.tests.mjs
// The postmortem gates on the original project material. That material is the user's project content and stays on
// the user's machine: local/atelier-postmortem/ (gitignored), or the folder JOEDESIGN_ATELIER_FIXTURES names. Its
// cases.json holds the expected results, so no project text lives in this file. Without the folder every case is
// skipped and counted (the skip reason says how many), never passed silently. With it, each case must fail on the
// v2.0.2 tag and pass on this version, as in tests/postmortem-gates.tests.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { analyze, auditTask } from '../skills/joedesign/scripts/report-check.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = process.env.JOEDESIGN_ATELIER_FIXTURES || join(root, 'local', 'atelier-postmortem');
const casesFile = join(dir, 'cases.json');
const present = existsSync(casesFile);
const spec = present ? JSON.parse(readFileSync(casesFile, 'utf8')) : null;
const EXPECTED_CASES = 9 * 2 + 4; // per-defect control and fix, plus P1, P2, P3, --audit

if (!present) {
  const reason = `local ATELIER fixtures absent (${dir}): ${EXPECTED_CASES} cases skipped`;
  process.stdout.write(`# ${reason}\n`);
  for (let i = 1; i <= EXPECTED_CASES; i += 1) test(`local ATELIER case ${i} of ${EXPECTED_CASES}`, { skip: reason }, () => {});
} else {
  const read = (...p) => readFileSync(join(dir, ...p), 'utf8');
  const project = join(dir, 'project');
  const rules = (f) => [...new Set(f.map((x) => x[1]))].sort();
  const tmp = mkdtempSync(join(tmpdir(), 'jd-local-'));
  process.on('exit', () => rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
  writeFileSync(join(tmp, 'rc202.mjs'), execFileSync('git', ['show', 'refs/tags/v2.0.2:skills/joedesign/scripts/report-check.mjs'], { cwd: root }));
  const { check: check202 } = await import(pathToFileURL(join(tmp, 'rc202.mjs')).href);
  assert.equal(spec.cases.length * 2 + 4, EXPECTED_CASES, 'cases.json and this file agree on the case count');
  for (const c of spec.cases) {
    // round 3 removed the word-list gates; cases.json lists what still holds (`open:<item>` for an open item, empty
    // when no machine gate is left for that report)
    test(`local defect ${c.defect}: v2.0.2 passes the project report; the current check raises ${c.rules.join(', ') || 'nothing (gate removed)'}`, () => {
      const text = read('reports', c.file);
      assert.deepEqual(check202(text), []);
      const a = analyze(text);
      const got = [...rules(a.findings), ...a.open.map(([o]) => `open:${o}`)];
      for (const r of c.rules) assert.ok(got.includes(r), `expected ${r} in ${got.join(',')}`);
    });
    test(`local defect ${c.defect}: the fixed report passes, open: ${c.open.join(', ') || 'none'}`, () => {
      const a = analyze(read('fixed', c.file));
      assert.deepEqual(a.findings, []);
      assert.deepEqual(a.open.map(([n]) => n).sort(), [...c.open].sort());
    });
  }
  test('local P1: the project rule table has no REACH row', () => {
    assert.ok(analyze(read('fixed', spec.p1_fixed), { project }).findings.some((f) => f[1] === 'P1'));
  });
  test('local P2: decisions named without rule rows', () => {
    const p2 = analyze(read('fixed', spec.p2_fixed.file), { project }).findings.filter((f) => f[1] === 'P2').map((f) => f[2]).sort();
    assert.deepEqual(p2, [...spec.p2_fixed.decisions].sort());
  });
  test('local P3: another zero-check turn after an unchecked streak', () => {
    const p3 = analyze(read('reports', spec.p3_report.file), { project }).findings.find((f) => f[1] === 'P3');
    assert.ok(p3);
    assert.equal(p3[2], spec.p3_report.ids);
  });
  test('local --audit: zero-check streak and an unstamped saved report', () => {
    const r = auditTask(join(project, 'TASK.md'));
    for (const [rule, ids] of Object.entries(spec.audit)) assert.deepEqual(r.findings.filter((f) => f[0] === rule).map((f) => f[1]), ids, rule);
  });
}
