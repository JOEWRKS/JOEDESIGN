// node --test tests/report-check-211.tests.mjs
// Reproduction tests for the three 2.1.1 defects (found by auditing a real project with the 2.1.0 tools). Each
// case runs the same input through the 2.1.0 control arm (report-check and SKILL.md read from the v2.1.0 tag) and
// the current files: 2.1.0 shows the defect, the current version does not. All inputs are synthetic (an invented
// shop); no project material.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { analyze, stamp, auditTask, reportPath } from '../skills/joedesign/scripts/report-check.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'jd-211-'));
process.on('exit', () => rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
const atTag = (file) => execFileSync('git', ['show', `refs/tags/v2.1.0:${file}`], { cwd: root });
const oldScript = join(tmp, 'report-check-210.mjs');
writeFileSync(oldScript, atTag('skills/joedesign/scripts/report-check.mjs'));
const old = await import(pathToFileURL(oldScript).href);

const LINE = '- spacing S1 | 12/12 | 2 sizes x 1 state, light | rendered | 1440x900 hero to grid: check 96 / observed 96';

// defect 1 ---------------------------------------------------------------------------------------------------
test('defect 1: --audit reads a report path written as a markdown link, backticked, plain or mid-line', () => {
  const dir = mkdtempSync(join(tmp, 'audit-'));
  mkdirSync(join(dir, 'work', 'reports'), { recursive: true });
  writeFileSync(join(dir, 'TASK.md'), '# TASK\n');
  const forms = {
    T1: (p) => `Report: [${p}](${p})`,
    T2: (p) => `Report: \`${p}\``,
    T3: (p) => `Report: ${p}.`,
    T4: (p) => `Update 2026-12-05 (user "again"): two directions captured. Report: [${p}](${p})`,
  };
  let task = '# TASK — synthetic\n';
  for (const [id, form] of Object.entries(forms)) {
    const rel = `work/reports/${id.toLowerCase()}.md`;
    const body = `${id}: hero gap set to 96.\n\n${LINE}\n`;
    const s = stamp(body);
    writeFileSync(join(dir, rel), `${body}\n${s}\n`);
    task += `\n## ${id} / 2026-12-0${id[1]} / hero gap\n\n${form(rel)}\nReport stamp: ${s}\n`;
  }
  writeFileSync(join(dir, 'TASK.md'), task);
  const a3 = (r) => r.findings.filter((f) => f[0] === 'A3' || f[0] === 'A4');
  const before = a3(old.auditTask(join(dir, 'TASK.md')));
  assert.ok(before.some((f) => f[1] === 'T1' && /\[work\/reports\/t1\.md\]\(work\/reports\/t1\.md/.test(f[2])), `2.1.0 mis-parses the link: ${JSON.stringify(before)}`);
  assert.ok(before.some((f) => f[1] === 'T4'), '2.1.0 misses a mid-line Report:');
  assert.deepEqual(a3(auditTask(join(dir, 'TASK.md'))), [], 'every form resolves to the saved report and its stamp verifies');
});

test('defect 1: reportPath keeps only the path (link target, anchor, title and punctuation dropped)', () => {
  assert.equal(reportPath('Report: [r](work/reports/a.md#top "title")'), 'work/reports/a.md');
  assert.equal(reportPath('Report: <work/reports/a b.md>'), null, 'an angle path with a space is not a plain path');
  assert.equal(reportPath('Report: [r](<work/reports/a b.md>)'), 'work/reports/a b.md');
  assert.equal(reportPath('Report: work/reports/a%20b.md;'), 'work/reports/a b.md');
  assert.equal(reportPath('보고 [work/reports/a.md](work/reports/a.md).'), 'work/reports/a.md');
  assert.equal(reportPath('Report: work/reports/a.png'), null);
});

// defect 2 ---------------------------------------------------------------------------------------------------
const HEAD = '| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n';
const ROWS = {
  PLAY: '| PLAY (D12) hero clip plays in the pinned span, no dropped frame | filmstrip | 1440x900: check 0 / observed 0 | home | 390, 1440 | span | real GPU | T10 pass |',
  CARD: '| CARD (D13) card shrink inset 28 at the end | rendered inset | 1440x900: check 28 / observed 28 | home | 390, 1440 | card end | - | T10 pass |',
  REACH: '| REACH every header destination reachable at every size | page-audit reach | not spot-checked | all | 360, 390, 1440 | default, menu open | - | T10 pass |',
};
function project(decisions, rows = ROWS) {
  const dir = mkdtempSync(join(tmp, 'p-'));
  writeFileSync(join(dir, 'DESIGN.md'), `# DESIGN — synthetic shop\n\n## Project Decisions\n\n${decisions.join('\n\n')}\n\n## Rule coverage\n\n${HEAD}${Object.values(rows).join('\n')}\n`);
  return dir;
}
const D12 = 'D12 The hero clip plays in a pinned span, then the card shrinks (D13).';
const D30 = 'D30 (rev 5 DEC-040): the hero is a still only; its D12 clip is removed from the data.';
const report = (extra = '') => `Hero still (D30).\n\nwork kind: local repair\n\n${LINE}\n${extra}`;
const p4 = (r) => r.findings.filter((f) => f[1] === 'P4').map((f) => f[2]);

test('defect 2: a decision that removes a behavior and leaves its rows passing is flagged (2.1.0 says nothing)', () => {
  const dir = project([D12, D30]);
  assert.deepEqual(p4(old.analyze(report(), { project: dir })), [], '2.1.0 has no check for it');
  assert.deepEqual(p4(analyze(report(), { project: dir })), ['D30']);
});

test('defect 2: `Affected rows:` names the rows; each must be superseded by that decision or amended with it', () => {
  const listed = project([D12, `${D30}\nAffected rows: PLAY, CARD`]);
  assert.deepEqual(p4(analyze(report(), { project: listed })).sort(), ['D30 CARD', 'D30 PLAY']);
  const done = project([D12, `${D30}\nAffected rows: PLAY, CARD`], {
    ...ROWS,
    PLAY: ROWS.PLAY.replace('T10 pass |', 'superseded by D30 |'),
    CARD: ROWS.CARD.replace('(D13) card shrink inset 28', '(D13; D30) card shrink inset 28 with the still').replace('T10 pass', 'T12 re-run pass'),
  });
  const a = analyze(report(), { project: done });
  assert.deepEqual(p4(a), []);
  assert.ok(!a.findings.some((f) => f[1] === 'P2' && f[2] === 'D30'), 'a row superseded by D30 or amended with it is that decision\'s row');
});

test('defect 2: a superseded row is not reported as a result; `none` and unknown IDs', () => {
  const dir = project([D12, `${D30} Affected rows: PLAY.`], { ...ROWS, PLAY: ROWS.PLAY.replace('T10 pass |', 'superseded by D30 |') });
  const rerun = report('- PLAY hero clip | 1/1 | 1 size x 1 state | rendered | not spot-checked\n');
  assert.deepEqual(p4(analyze(rerun, { project: dir })), ['PLAY']);
  assert.deepEqual(p4(analyze(report(), { project: project([D12, `${D30}\nAffected rows: none — media file only`]) })), []);
  assert.deepEqual(p4(analyze(report(), { project: project([D12, `${D30}\nAffected rows: PLAY, NOPE1`], { ...ROWS, PLAY: ROWS.PLAY.replace('T10 pass |', 'superseded by D30 |') }) })), ['D30 NOPE1']);
});

test('defect 2: low noise — no removal wording, wording only in quotes, a button label, or no other decision named', () => {
  const quiet = [
    'D30 (rev 5): the header is 64 tall at every size (was 56, D12).',
    'D30 (user: "remove the clip, it looks cheap") the hero clip gets a warmer grade (D12).',
    'D30 the cart row shows a 삭제 text button, 44 tall (D12).',
    'D30 pressing the heart removes the card from the list at once.',
  ];
  for (const d of quiet) assert.deepEqual(p4(analyze(report(), { project: project([D12, d]) })), [], d);
  for (const d of ['D30 replaces D12\'s clip with a still.', 'D30 the home tab row is hidden below 768px (DEC-095).', 'D30 D12의 영상을 제거한다.']) {
    assert.deepEqual(p4(analyze(report(), { project: project([D12, d]) })), ['D30'], d);
  }
});

test('defect 4 (behaviour trial): a superseded row named in `affected rows:` is not held open as "not re-run"', () => {
  const held = (r) => r.open.filter(([n]) => n === 'affected rows').map(([, w]) => w);
  const plain = report('affected rows: CARD, PLAY\n- CARD card end | 2/2 | 2 sizes x 1 state, light | rendered | not spot-checked\n');
  assert.ok(held(old.analyze(plain.replace('PLAY', 'PLAY (superseded by D30)'))).includes('PLAY not re-run'), '2.1.0 asks to re-run a superseded row');
  assert.deepEqual(held(analyze(plain)), ['PLAY not re-run']);
  assert.deepEqual(held(analyze(plain.replace('PLAY', 'PLAY (superseded by D30)'))), []);
  assert.deepEqual(held(analyze(plain + '- PLAY | superseded by D30 | - | - | not re-run\n')), []);
  const dir = project([D12, `${D30}\nAffected rows: PLAY`], { ...ROWS, PLAY: ROWS.PLAY.replace('T10 pass |', 'superseded by D30 |') });
  assert.deepEqual(held(analyze(plain, { project: dir })), []);
  assert.deepEqual(held(analyze(report('affected rows: CARD, PLAY (superseded by D30)\n'))), ['CARD not re-run'], 'a neighbour is not exempted');
});

// defects 2 and 3: the rules in the skill text -----------------------------------------------------------------
const skillNow = readFileSync(join(root, 'skills', 'joedesign', 'SKILL.md'), 'utf8').replace(/\s+/g, ' ');
const skillOld = atTag('skills/joedesign/SKILL.md').toString().replace(/\s+/g, ' ');
const templateNow = readFileSync(join(root, 'skills', 'joedesign', 'templates', 'DESIGN.md'), 'utf8').replace(/\s+/g, ' ');

test('defect 2: SKILL.md and the DESIGN template say a removing decision names its rows and a superseded row never passes', () => {
  const rule = /removes, replaces or withdraws a behavior[^.]*Affected rows[\s\S]{0,300}superseded by Dn[\s\S]{0,120}never count(?:s|ed) as passed/;
  assert.ok(!rule.test(skillOld), '2.1.0 has no such rule');
  assert.match(skillNow, rule);
  assert.match(templateNow, /removes, replaces or withdraws a behavior[\s\S]{0,200}superseded by Dn/);
});

test('defect 3: a delegated value that removes or inverts the decided behavior is a product decision pending', () => {
  const rule = /delegates to design[^.]*\) is a design choice only while the decided behavior still exists; a value that removes or inverts it \(0, none, hidden, off[^)]*\) is `product decision pending`/;
  assert.ok(!rule.test(skillOld), '2.1.0 lets a delegated value of 0 pass as a design choice');
  assert.match(skillNow, rule);
});
