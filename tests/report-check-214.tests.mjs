// node --test tests/report-check-214.tests.mjs
// 2.2.0: (1) a value the product definition hands to design keeps its stated bound (the JOEFLOW:DELEGATIONS table of
// MASTER_PLANNING_SPEC.md is compared with the DESIGN.md rule rows), (2) content that is no longer shown is not a
// local repair. Each case runs the v2.1.3 checker on the same input as the control. Inputs are synthetic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, writeFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { analyze, delegatedBounds } from '../skills/joedesign/scripts/report-check.mjs';
import { audit, compareAudits, compareLines, lostElements } from '../skills/joedesign/scripts/page-audit.mjs';
import { findBrowser } from '../skills/joedesign/scripts/capture-cdp.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'jd-214-'));
process.on('exit', () => rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
const oldScript = join(tmp, 'report-check-213.mjs');
writeFileSync(oldScript, execFileSync('git', ['show', 'refs/tags/v2.1.3:skills/joedesign/scripts/report-check.mjs'], { cwd: root }));
const old = await import(pathToFileURL(oldScript).href);
const of = (r, rule) => r.findings.filter((f) => f[1] === rule);

// (1) delegated values --------------------------------------------------------------------------------------------
const HEAD = '| Rule | Check | Spot check | Layouts | Sizes | States | Unmeasured | Result |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n';
const REACH = '| REACH every header destination reachable | page-audit reach | not spot-checked | all | 360, 1440 | default | - | T1 pass |';
const TABLE = '| 레코드 | 위임 문장 | 지킬 것 |\n|---|---|---|\n' +
  '| DEC-041/statement | 배너 고정 길이는 DESIGN이 정한다. | 지킬 것: 모든 화면 폭에서 고정 길이는 0보다 길다 |\n' +
  '| DEC-042/statement | 버튼 색은 DESIGN이 정한다. | - |\n' +
  '| DEC-043/statement | 안내 시간은 DESIGN이 정한다. | (적지 않음 — 행동 수량이면 freeze_checks가 막음) |';
function project({ rows = [], table = TABLE, decisions = '' } = {}) {
  const dir = mkdtempSync(join(tmp, 'p-'));
  writeFileSync(join(dir, 'DESIGN.md'), `# DESIGN\n\n${decisions}\n\n## Rule coverage\n\n${HEAD}${[REACH, ...rows].join('\n')}\n`);
  if (table !== null) {
    mkdirSync(join(dir, 'product-definition', 'shop'), { recursive: true });
    writeFileSync(join(dir, 'product-definition', 'shop', 'MASTER_PLANNING_SPEC.md'), `# Shop\n\n<!-- JOEFLOW:DELEGATIONS:BEGIN -->\n${table}\n<!-- JOEFLOW:DELEGATIONS:END -->\n`);
  }
  return dir;
}
const LINE = '- spacing S1 | 12/12 | 2 sizes x 1 state, light | rendered | not spot-checked';
const report = `Hero changed.\n\nwork kind: material\nchanged files: src/hero.css\n\n${LINE}\n`;
const PIN = '| PIN (DEC-041) the banner stays pinned longer than 0 at every width | filmstrip | 1440x900: check 400 / observed 400 | home | 360, 1440 | scroll | - | T1 pass |';

test('P5: a delegated value whose bound no rule row measures is refused; v2.1.3 says nothing', () => {
  const dir = project();
  assert.deepEqual(of(old.analyze(report, { project: dir }), 'P5'), []);
  const f = of(analyze(report, { project: dir }), 'P5');
  assert.deepEqual(f.map((x) => x[2]), ['DEC-041'], 'only the delegation with a stated bound');
  assert.match(f[0][3], /0보다 길다/);
});

test('P5: a live row naming the record satisfies it; a superseded row does not (the pin that was designed away)', () => {
  assert.deepEqual(of(analyze(report, { project: project({ rows: [PIN] }) }), 'P5'), []);
  const gone = of(analyze(report, { project: project({ rows: [PIN.replace('T1 pass |', 'superseded by D9 |')] }) }), 'P5');
  assert.equal(gone.length, 1);
  assert.match(gone[0][3], /every Rule coverage row naming it is superseded/);
  assert.equal(of(analyze(report, { project: project({ rows: [PIN.replace('DEC-041', 'DEC-0410')] }) }), 'P5').length, 1, 'another ID is not this one');
});

test('P5: quiet without a definition, a table, a delegation, or a visible change', () => {
  for (const table of [null, '- 위임 항목 없음', '| Record | Delegated sentence | Must stay true |\n|---|---|---|']) {
    assert.deepEqual(of(analyze(report, { project: project({ table }) }), 'P5'), []);
  }
  const review = report.replace('work kind: material', 'work kind: review only').replace('changed files: src/hero.css\n', '');
  assert.deepEqual(of(analyze(review, { project: project() }), 'P5'), []);
});

test('P5: an escaped pipe stays inside its cell', () => {
  const dir = project({ table: '| Record | Delegated sentence | Must stay true |\n|---|---|---|\n| DEC-050/statement | length (a\\|b) is up to design | keeps: a\\|b > 0 |' });
  assert.deepEqual(delegatedBounds(dir), [{ id: 'DEC-050', slug: 'shop', sentence: 'length (a|b) is up to design', keeps: 'keeps: a|b > 0' }]);
});

test('P5: only a bound of a value handed to design counts', () => {
  const ids = (rows) => delegatedBounds(project({ table: '| Record | Delegated sentence | Must stay true |\n|---|---|---|\n' + rows.join('\n') })).map((d) => d.id);
  assert.deepEqual(ids([
    '| DEC-051/statement | 재시도 간격은 구현이 정한다. | 지킬 것: 최소 3초 |', // implementation, not design
    '| DEC-052/statement | 버튼 색은 DESIGN이 정한다. | 비밀번호는 최소 8자다. |', // the next sentence is about something else
    '| DEC-053/statement | The delay is up to design. | (not stated; freeze_checks blocks it for a behaviour quantity) |']), []);
  assert.deepEqual(ids([
    '| DEC-054/statement | 안내 시간은 DESIGN이 정한다. | (최소 3초) |',
    '| DEC-055/statement | 버튼 색은 DESIGN이 정한다. | 지킬 것: 명도 대비 4.5 이상 |',
    '| DEC-056/statement | 빈 칸은 최소 1개이고 배치는 DESIGN이 정한다. | 빈 칸은 최소 1개이고 배치는 DESIGN이 정한다. |']), ['DEC-054', 'DEC-055', 'DEC-056']);
});

// (2) content no longer shown ------------------------------------------------------------------------------------
const box = (tag, name, x, y, w, h) => ({ key: `${tag}|${name}|1`, tag, name, x, y, w, h });
const PAGE = [box('section', 'Stories', 0, 500, 1000, 300), box('h2', 'Stories', 20, 520, 300, 40), box('p', 'Read more here', 20, 580, 300, 20), box('h1', 'Volume', 0, 0, 600, 90)];

test('lostElements: outermost only, and a reworded element is not a loss', () => {
  assert.deepEqual(lostElements(PAGE, [PAGE[3]]).map((x) => x.name), ['Stories']);
  assert.deepEqual(lostElements(PAGE, [PAGE[0], PAGE[1], box('p', 'Read the story', 20, 580, 280, 20), PAGE[3]]), []);
  assert.deepEqual(lostElements(PAGE, [...PAGE.slice(0, 2), PAGE[3], box('img', 'a.webp', 0, 900, 50, 50)]).map((x) => x.name), ['Read more here'], 'another kind of element does not stand in');
  assert.deepEqual(lostElements(PAGE, [PAGE[0], { ...PAGE[1], tag: 'h3', key: 'h3|Stories|1' }, PAGE[2], PAGE[3]]), [], 'a changed tag');
  const card = (n, y) => [box('li', n, 0, y, 300, 90), { ...box('a', 'Read more', 10, y + 50, 90, 20), key: `a|Read more|${n}` }];
  const cards = [...card('1', 0), ...card('2', 100), ...card('3', 200)];
  const left = [cards[2], { ...cards[3], key: 'a|Read more|1' }, cards[4], { ...cards[5], key: 'a|Read more|2' }];
  assert.deepEqual(lostElements(cards, left).map((x) => x.name), ['1'], 'the first of three cards, with its link');
  assert.deepEqual(lostElements(cards, [cards[0], cards[2], cards[3], cards[4], cards[1]]).map((x) => x.name), ['Read more'], 'a link alone is a loss');
  const twins = [box('section', 'A', 0, 0, 10, 10), box('form', 'B', 0, 0, 10, 10)];
  assert.deepEqual(lostElements(twins, []).map((x) => x.name), ['A'], 'two identical boxes count once');
});

const compare = (after) => compareLines(compareAudits({ sizes: [size(PAGE)] }, { sizes: [size(after)] }), 1, 'b.json', 'a.json');
const size = (boxes) => ({ size: '390x844', boxes, type: [], assets: [], tokens: {}, sections: [] });
const local = (after, extra = '') => `The Stories section and its "Read more here" text; "Read the story".\n\nwork kind: local repair\nchanged files: styles.css\n${extra}\n${compare(after).map((l) => `- ${l}`).join('\n')}\n`;
const r17 = (t, o) => of(analyze(t, o), 'R17');

test('R17: hiding content is refused as a local repair, also when only a stylesheet changed; v2.1.3 accepts it', () => {
  const hidden = local([PAGE[3]]);
  assert.match(hidden, /moved \| 2 element\(s\), 1 no longer shown \| 1 size \| rendered \| "Stories" section gone/);
  assert.deepEqual(of(old.analyze(hidden), 'R17'), []);
  assert.match(r17(hidden)[0][3], /^"Stories" was on screen before/);
  assert.deepEqual(r17(hidden.replace('local repair', 'material')), []);
  assert.deepEqual(r17(local([PAGE[0], PAGE[1], box('p', 'Read the story', 20, 580, 280, 20), PAGE[3]])), [], 'a reworded text stays a local repair');
  assert.deepEqual(r17(local(PAGE.map((x) => ({ ...x, y: x.y + 12 })))), [], 'a move stays a local repair');
});

test('R17: a loss the definition decided or the user accepted in words stays a local repair; a bare pair does not', () => {
  const pair = (tail) => `before: Stories | title and text | /stories\nafter: Stories | hidden | -${tail}`;
  const both = (t) => analyze(t).findings.filter((f) => ['R5', 'R17'].includes(f[1]));
  assert.deepEqual(both(local([PAGE[3]], pair(' decided in rev 7 DEC-012'))), [], 'the form R17 asks for also passes R5');
  assert.deepEqual(both(local([PAGE[3]], pair(' product decision pending; accepted by the user: "drop the stories block"'))), []);
  const lists = 'before: Volume | title | /\nbefore: Stories | title and text | /stories\nafter: Volume | title | /\nafter: Stories | hidden | - decided in rev 7 DEC-012';
  assert.deepEqual(both(local([PAGE[3]], lists)), [], 'befores listed first, then afters');
  const first = 'before: Stories | title and text | /stories decided in rev 7 DEC-012\nafter: Stories | hidden | -';
  assert.deepEqual(both(local([PAGE[3]], first)), [], 'the decision may stand on the before line, as in R5');
  assert.equal(r17(local([PAGE[3]], first.replace('after: Stories', 'after: Footer'))).length, 1, 'but the pair must be complete');
  assert.equal(r17(local([PAGE[3]], pair(''))).length, 1);
  assert.equal(r17(local([PAGE[3]], pair(' decided in rev 7 DEC-012').replace('Stories', 'Footer'))).length, 1);
});

test('R17/R18: with the cited audits at hand the loss is read from them; a moved line printed by 2.1.3 is not called stale', () => {
  const dir = mkdtempSync(join(tmp, 'a-'));
  writeFileSync(join(dir, 'b.json'), JSON.stringify({ sizes: [size(PAGE)] }));
  writeFileSync(join(dir, 'a.json'), JSON.stringify({ sizes: [size([PAGE[3]])] }));
  const before214 = local([PAGE[3]]).replace(', 1 no longer shown', '');
  assert.equal(r17(before214, { bases: [dir] }).length, 1);
  assert.deepEqual(of(analyze(before214, { bases: [dir] }), 'R18'), []);
  assert.equal(of(analyze(local([PAGE[3]]).replace('1 no longer', '3 no longer'), { bases: [dir] }), 'R18').length, 1);
});

const browser = findBrowser();
test('browser: a section hidden by one CSS rule at the narrow size is measured as no longer shown', { skip: !browser && 'no Chrome or Edge' }, async () => {
  const out = mkdtempSync(join(tmp, 'pg-'));
  const page = (css) => `<!doctype html><html lang="en"><title>t</title><style>body{margin:0}section{height:300px}${css}</style><section><h1>Volume</h1></section><section class="st"><h2>Stories</h2><p>Read more here</p></section></html>`;
  writeFileSync(join(out, 'before.html'), page(''));
  writeFileSync(join(out, 'after.html'), page('@media(max-width:480px){.st{display:none}}'));
  const run = (n) => audit({ url: pathToFileURL(join(out, `${n}.html`)), sizes: [[1440, 900], [390, 844]], scroll: [0], out, name: n, dpr: 1, settle: 100 });
  const cmp = compareAudits(await run('before'), await run('after'));
  assert.deepEqual(cmp.lost, [{ name: 'Stories', tag: 'section', size: '390x844' }]);
});
