// node --test tests/postmortem-gates.tests.mjs
// Reproduction tests for the 2.1.0 completion gates (ten defect classes from a real project's postmortem, 2026-12-13),
// on synthetic fixtures in fixtures/postmortem-gates/ (an invented shop; no project material). Each defect: the
// v2.0.2 control arm (report-check read from the v2.0.2 tag) passes the defect report, the current version catches
// it, and the report that does the skipped step passes (or is held open when that step found a problem).
// 2.1.0 round 3 (user decision: keep only what a machine decides for certain) removed the gates that read word
// lists in the prose: the motion-change inference (defect 2), the generated-media trigger (4), the removal
// trigger (5) and the zero-check honesty sentence (9, now always one open item). Those defect reports are still
// not complete (other gates or an open item), but the defect-specific rule is gone; the table records it.
// The same cases on the original project material run in tests/atelier-local.tests.mjs when that local folder exists.
// Browser cases need Chrome or Edge and skip without one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { analyze, check, stamp, auditTask, seenProblem } from '../skills/joedesign/scripts/report-check.mjs';
import { sample, compare, decodeImage } from '../skills/joedesign/scripts/sample-pixels.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fx = join(root, 'fixtures', 'postmortem-gates');
const project = join(fx, 'project');
const script = join(root, 'skills', 'joedesign', 'scripts', 'report-check.mjs');
const read = (...p) => readFileSync(join(fx, ...p), 'utf8');
const rules = (findings) => [...new Set(findings.map((f) => f[1]))].sort();
const openNames = (a) => a.open.map(([n]) => n).sort();

const tmp = mkdtempSync(join(tmpdir(), 'jd-gates-'));
process.on('exit', () => rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
const tagged = (file) => { const out = join(tmp, file.split('/').pop()); writeFileSync(out, execFileSync('git', ['show', `refs/tags/v2.0.2:${file}`], { cwd: root })); return pathToFileURL(out).href; };
const { check: check202 } = await import(tagged('skills/joedesign/scripts/report-check.mjs'));

const CASES = [
  // defect, fixture, rules (or open items) the current version raises on the defect report, open items of the
  // fixed report; rules marked in the comment are the generic gates left after the defect's own gate was removed
  [1, 'd1-composition', ['R9', 'R10'], []],
  [2, 'd2-motion', ['R8', 'R9', 'R10'], ['motion']], // own gate (R11 motion inference) removed in round 3
  [3, 'd3-critique', ['R12', 'R14'], ['critique']],
  [4, 'd4-shots', ['R8', 'R9', 'R10'], []], // own gate (R13 generation trigger) removed in round 3
  [5, 'd5-removal', ['R8', 'R9', 'R10'], []], // own gate (R5 removal trigger) removed in round 3
  [6, 'd6-reach', ['R10'], ['composition', 'page-audit']],
  [7, 'd7-capture', ['R9', 'R10'], ['composition', 'page-audit']],
  [9, 'd9-zero-check', ['open:visual change'], []], // R15 honesty sentence removed: a zero-check visible turn is always open
  [10, 'd10-specialists', ['R12', 'R14'], ['impeccable']],
];

for (const [n, name, expected, open] of CASES) {
  test(`defect ${n}: v2.0.2 passes ${name}; the current check does not let it complete`, () => {
    const text = read('reports', `${name}.md`);
    assert.deepEqual(check202(text), [], 'control arm must miss the defect');
    const a = analyze(text);
    const got = [...rules(a.findings), ...a.open.map(([o]) => `open:${o}`)];
    for (const r of expected) assert.ok(got.includes(r), `expected ${r} in ${got.join(',')}`);
  });
  test(`defect ${n}: the report that does the step passes, open items held: ${open.join(', ') || 'none'}`, () => {
    const a = analyze(read('fixed', `${name}.md`));
    assert.deepEqual(a.findings, []);
    assert.deepEqual(openNames(a), open);
  });
}

test('defect 3: with the project folder the critique file\'s verdict is read even when the report omits it', () => {
  const t = read('fixed', 'd3-critique.md').replace('| A=PASS, B=FAIL, C=PASS |', '| see file |');
  const a = analyze(t, { project });
  assert.ok(a.open.some(([n, why]) => n === 'critique' && /B=FAIL/.test(why)), JSON.stringify(a.open));
});

test('defect 3: a passing re-critique closes the critique; so does a quoted user acceptance', () => {
  const fixed = read('fixed', 'd3-critique.md');
  const passed = fixed.replace('- impeccable |', '- re-critique home | A=PASS, B=PASS, C=PASS | 4 sizes x home tour, light | rendered | work/reports/recritique.md\n- impeccable |');
  assert.deepEqual(openNames(analyze(passed)), []);
  const waived = fixed.replace('| work/reports/2026-12-01-home-critique.md', '| work/reports/2026-12-01-home-critique.md; accepted by user: "keep it as is"');
  assert.deepEqual(openNames(analyze(waived)), []);
});

test('defect 4: a shot without a reference frame is refused, row by row', () => {
  const t = read('fixed', 'd4-shots.md') + '| 5 far zoom at sunset | none | - | zoom of a still |\n';
  const f = analyze(t).findings;
  assert.equal(f.length, 1);
  assert.equal(f[0][1], 'R13');
  assert.match(f[0][2], /far zoom/);
});

test('defect 5: a dropped behaviour is a differing pair, and an affected row without its line is held open', () => {
  const t = read('fixed', 'd5-removal.md');
  const lost = t.replace('| `/` | pinned hold, card shrink (D12, D13) — decided in rev5 DEC-020', '| `/` | none');
  assert.ok(analyze(lost).findings.some((f) => f[1] === 'R5' && /differ/.test(f[3])), 'a dropped behaviour is a differing pair');
  const unrun = t.replace('affected rows: H1', 'affected rows: H1, S1');
  assert.deepEqual(openNames(analyze(unrun)), ['affected rows']);
});

test('defect 6: a project DESIGN.md without a REACH row is flagged; with one it is not', () => {
  const t = read('fixed', 'd6-reach.md');
  assert.ok(analyze(t, { project }).findings.some((f) => f[1] === 'P1'));
  const dir = mkdtempSync(join(tmp, 'p1-'));
  writeFileSync(join(dir, 'DESIGN.md'), read('project', 'DESIGN.md').replace('| --- | --- | --- | --- | --- | --- | --- | --- |\n',
    '| --- | --- | --- | --- | --- | --- | --- | --- |\n| REACH every header destination reachable at every size (D20, D21) | page-audit reach | not spot-checked | every screen | 360, 390, 1440 | default, menu open | real touch | new |\n'));
  assert.ok(!analyze(t, { project: dir }).findings.some((f) => f[1] === 'P1'));
});

test('defect 7: a `seen:` that names no file or holds under five words fails', () => {
  const t = read('fixed', 'd1-composition.md');
  const vague = t.replace(/seen: the statement leads[^(]*/, 'seen: looks good ');
  assert.ok(analyze(vague).findings.some((f) => f[1] === 'R9' && /five words/.test(f[3])));
  const noFile = t.replace('(captures home-390x844-full.png, home-1440x900-full.png)', '(captures attached)');
  assert.ok(analyze(noFile).findings.some((f) => f[1] === 'R9'));
  assert.equal(seenProblem('seen: 확인함, 정상 (captures a.png)')?.includes('five words'), true);
  assert.equal(seenProblem('seen: the statement leads, six cards follow, the band meets the footer (captures a.png)'), null);
});

test('defect 8: decisions named in the report with no rule row are flagged (D20, D21); a row or `no rule row:` clears them', () => {
  const t = read('fixed', 'd6-reach.md').replace('좁은 화면 메뉴(D20)', '좁은 화면 메뉴(D20)와 메뉴 검색(D21), 푸터(D22)');
  const p2 = analyze(t, { project }).findings.filter((f) => f[1] === 'P2').map((f) => f[2]).sort();
  assert.deepEqual(p2, ['D20', 'D21']);
  const dir = mkdtempSync(join(tmp, 'p2-'));
  writeFileSync(join(dir, 'DESIGN.md'), read('project', 'DESIGN.md').replace('| --- | --- | --- | --- | --- | --- | --- | --- |\n',
    '| --- | --- | --- | --- | --- | --- | --- | --- |\n| REACH every header destination reachable (D20, D21) | page-audit reach | not spot-checked | all | 360, 390 | default | - | new |\n'));
  assert.deepEqual(analyze(t, { project: dir }).findings.filter((f) => f[1] === 'P2'), []);
});

test('defect 9: a zero-check turn after unchecked visible turns is refused (TASK T12, T13)', () => {
  const p3 = analyze(read('reports', 'd9-zero-check.md'), { project }).findings.find((f) => f[1] === 'P3');
  assert.ok(p3);
  assert.equal(p3[2], 'T12, T13');
  assert.ok(!analyze(read('fixed', 'd9-zero-check.md'), { project }).findings.some((f) => f[1] === 'P3'));
});

test('defect 9: a zero-check report that changed visible files is stamped `none-ran open 1`, whatever its prose says', () => {
  const t = read('reports', 'd9-zero-check.md').replace('design checks: none ran', 'design checks: none ran\n\nwork kind: local repair');
  assert.deepEqual(analyze(t).findings, []);
  assert.match(stamp(t), / none-ran open 1$/);
  assert.match(stamp('- 작업: 문서만 고침\n\ndesign checks: none ran\n'), / none-ran$/);
});
test('defect 9: --audit lists the zero-check streak and stamps that cannot be verified', () => {
  const r = auditTask(join(project, 'TASK.md'));
  const by = (rule) => r.findings.filter((f) => f[0] === rule).map((f) => f[1]);
  assert.deepEqual(by('A1'), ['T12', 'T13']);
  assert.deepEqual(by('A2'), ['T12, T13']);
  assert.deepEqual(by('A3'), ['T10']);
  assert.deepEqual(by('A4'), ['T11']);
});

test('defect 9: --verify exits 3 while open items remain, 0 when complete, 1 on a hand-edited stamp', () => {
  const dir = mkdtempSync(join(tmp, 'verify-'));
  let k = 0;
  const run = (text) => { const f = join(dir, `r${k += 1}.md`); writeFileSync(f, text);
    return spawnSync(process.execPath, [script, '--project', dir, '--verify', f], { encoding: 'utf8' }); };
  const open = read('fixed', 'd2-motion.md');
  const r3 = run(`${open}\n${stamp(open)}\n`);
  assert.equal(r3.status, 3, r3.stdout);
  assert.match(r3.stdout, /open 1: motion/);
  const done = read('fixed', 'd9-zero-check.md');
  assert.equal(run(`${done}\n${stamp(done)}\n`).status, 0);
  assert.equal(run(`${open}\n${stamp(open).replace(/ open 1$/, '')}\n`).status, 1, 'dropping the open suffix is a mismatch');
});

test('defect 10: a specialist that ran names its SKILL.md and hash; a missing line is flagged', () => {
  const t = read('fixed', 'd10-specialists.md');
  const unnamed = t.replace('skills/ui-ux-pro-max/SKILL.md sha256 1d2e3f40', 'subagent');
  assert.ok(analyze(unnamed).findings.some((f) => f[1] === 'R14' && f[2] === 'ui-ux-pro-max'));
  const missingLine = t.replace(/^- impeccable \|.*\n/m, '');
  assert.ok(analyze(missingLine).findings.some((f) => f[1] === 'R14' && f[2] === 'impeccable'));
});

test('defect 10: doctor maps each missing specialist to the claim it blocks and the line to write', () => {
  const home = mkdtempSync(join(tmp, 'home-'));
  mkdirSync(join(home, 'skills', 'joedesign'), { recursive: true });
  const out = spawnSync('python', ['-B', join(root, 'skills', 'joedesign', 'scripts', 'harness_cli.py'), 'doctor', '--skills-root', join(home, 'skills')], { encoding: 'utf8' });
  const d = JSON.parse(out.stdout);
  assert.equal(d.claims_blocked.impeccable.report_line, 'impeccable | not run | - | - | not installed (doctor)');
  assert.match(d.claims_blocked['web-design-guidelines'].claim, /accessibility/);
  assert.equal(out.status, 2);
});

test('report-check R5: filmstrip\'s "moved on N of M frames" is not a relocation', () => {
  const t = read('fixed', 'd7-capture.md');
  assert.match(t, /moved on 41 of 42 frames/);
  assert.deepEqual(check(t), []);
});

// --- frictions logged after 2.0.2 ---
const img = (w, h, f) => { const rgb = new Uint8Array(w * h * 3); for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) rgb.set(f(x, y), (y * w + x) * 3); return { width: w, height: h, rgb }; };

test('sample-pixels: a uniform ring band reads as its colour, not "no ink"', () => {
  const r = sample(img(20, 2, () => [17, 17, 17]), {});
  assert.equal(r.mode, 'uniform');
  assert.deepEqual(r.median, [17, 17, 17]);
  assert.ok(compare(r, [17, 17, 17]).within);
});

test('sample-pixels: an expected colour near the ground lowers the threshold (#F2F2F2 chip on white)', () => {
  const r = sample(img(40, 10, (x) => (x >= 10 && x < 30 ? [242, 242, 242] : [255, 255, 255])), { expect: [242, 242, 242], bg: [255, 255, 255] });
  assert.ok(r.n > 0);
  assert.deepEqual(r.median, [242, 242, 242]);
});

test('sample-pixels: --ink reads the photo ground under white copy and its worst contrast', () => {
  const r = sample(img(30, 10, (x) => (x % 5 === 0 ? [255, 255, 255] : x < 15 ? [120, 100, 80] : [200, 180, 160])), { ink: [255, 255, 255] });
  assert.equal(r.mode, 'ink');
  assert.ok(r.worst < r.contrast);
});

test('report-check R5: a same-content pair ending "— same content, design decision" is not a differing pair', () => {
  const t = 'design checks: none ran\n\n- before: tabs | all, coats | `/`\n- after: tabs | all, coats | `/` — same content, design decision\n';
  assert.deepEqual(check202(t).map((f) => f[1]), ['R5']);
  assert.deepEqual(check(t), []);
});

// --- browser cases ---
let browser = null;
try { const m = await import('../skills/joedesign/scripts/capture-cdp.mjs'); browser = m.findBrowser(); } catch { browser = null; }
const pageUrl = (name) => pathToFileURL(join(fx, 'pages', name)).href;

test('sample-pixels: a JPEG capture is read (v2.0.2 refused it as "not a PNG file")', { skip: !browser && 'no Chrome or Edge' }, async () => {
  const sp202 = await import(tagged('skills/joedesign/scripts/sample-pixels.mjs'));
  const jpg = readFileSync(join(fx, 'images', 'chip.jpg'));
  assert.throws(() => sp202.decodePng(jpg), /not a PNG/);
  const image = await decodeImage(jpg);
  assert.deepEqual([image.width, image.height], [64, 32]);
  assert.ok(compare(sample(image, { region: [4, 4, 24, 24] }), [0x33, 0x66, 0xcc]).within);
  const dark = sample(image, { region: [36, 10, 28, 12] });
  assert.ok(compare(dark, [0x11, 0x11, 0x11]).within, JSON.stringify(dark));
  const webp = await decodeImage(readFileSync(join(fx, 'images', 'chip.webp')));
  assert.ok(compare(sample(webp, { region: [4, 4, 24, 24] }), [0x33, 0x66, 0xcc]).within);
});

test('defects 1, 6, 7: box checks pass every defect page; page-audit finds each (search too), and nothing on the fixed pages', { skip: !browser && 'no Chrome or Edge' }, async () => {
  const { audit } = await import('../skills/joedesign/scripts/page-audit.mjs');
  const { launch } = await import('../skills/joedesign/scripts/capture-cdp.mjs');
  const pages = [['rhythm-repeat.html', 'rhythm'], ['nav-hidden.html', 'reach'], ['search-hidden.html', 'reach'], ['title-clip.html', 'clip']];
  const b = await launch();
  try {
    for (const [name] of pages) {
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const p = await b.page();
        await p.setup({ width: w, height: h });
        await p.goto(pageUrl(name), 200);
        await p.evaluate('window.scrollTo(0, 150)');
        const boxes = await p.evaluate(`({ overflow: document.documentElement.scrollWidth > innerWidth,
          empty: [...document.querySelectorAll('section, header, main')].filter((e) => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height === 0).length })`);
        p.close();
        assert.deepEqual(boxes, { overflow: false, empty: 0 }, `${name} ${w}: box checks pass (control misses it)`);
      }
    }
  } finally { await b.close(); }
  const out = mkdtempSync(join(tmp, 'audit-'));
  const run = (name) => audit({ url: pageUrl(name), sizes: [[1440, 900], [390, 844]], scroll: [0, 150], out, name: name.replace('.html', ''), dpr: 1, settle: 200 });
  for (const [name, kind] of pages) {
    const r = await run(name);
    const narrow = r.sizes.find((s) => s.size === '390x844');
    assert.ok(narrow[kind].length > 0, `${name}: ${kind} finding at 390`);
    assert.equal(r.sizes[0].captures[0].kind, 'full page');
    if (name === 'search-hidden.html') assert.deepEqual(narrow.reach.map((x) => x.href), ['fn:search']);
  }
  for (const name of ['rhythm-varied.html', 'nav-menu.html', 'search-in-menu.html', 'title-inset.html', 'sr-only-title.html']) {
    const r = await run(name);
    assert.equal(r.findings, 0, `${name}: ${JSON.stringify(r.sizes.map((s) => [s.rhythm, s.clip, s.reach]))}`);
  }
});

test('defect 2: a motion line marked even whose own frame count reads uneven is held open', () => {
  const t = read('fixed', 'd5-removal.md');
  assert.ok(!openNames(analyze(t)).includes('motion'), 'the honest line is settled');
  const line = t.split('\n').find((l) => /^- motion watched/i.test(l));
  const over = t.replace(line, line.replace('| watched |', '| even |').replace(/\)\s*$/, '; the tool counted 5 of 100 frames)'));
  assert.ok(openNames(analyze(over)).includes('motion'), 'an even result over a low frame count is not settled');
  const word = t.replace(line, line.replace('| watched |', '| even |').replace(/\)\s*$/, '; filmstrip said uneven)'));
  assert.ok(openNames(analyze(word)).includes('motion'));
});

test('defect 2: a shrink drawn only by clip-path is motion to filmstrip (box and transform alone read nothing)', { skip: !browser && 'no Chrome or Edge' }, async () => {
  const { film, motionStats } = await import('../skills/joedesign/scripts/filmstrip.mjs');
  const out = mkdtempSync(join(tmp, 'clip-'));
  const now = await film({ size: [1280, 800], track: '.card', delta: 100, notches: 6, interval: 120, time: 0, shots: 4, settle: 200, url: pageUrl('clip-shrink.html'), out, name: 'clip' });
  assert.equal(now.stats.verdict, 'even', `clip-path shrink moved on ${now.stats.moved_on} of ${now.stats.motion_frames}`);
  const { samples } = JSON.parse(readFileSync(join(out, 'clip-frames.json'), 'utf8'));
  const boxOnly = motionStats(samples.map(({ cp, fl, ...rest }) => rest));
  assert.equal(boxOnly.verdict, 'no motion', 'control: sampling box, transform and opacity only (round 1) sees no motion');
});

test('defect 2: frame time reads the same on both scrubs; filmstrip shows the stepping one, by wheel and by touch swipe', { skip: !browser && 'no Chrome or Edge' }, async () => {
  const { film } = await import('../skills/joedesign/scripts/filmstrip.mjs');
  const out = mkdtempSync(join(tmp, 'film-'));
  const wheel = { size: [1280, 800], track: '.frame', delta: 100, notches: 6, interval: 120, time: 0, shots: 6, settle: 200 };
  const stepped = await film({ ...wheel, url: pageUrl('scrub-stepped.html'), out, name: 'stepped' });
  const smooth = await film({ ...wheel, url: pageUrl('scrub-smooth.html'), out, name: 'smooth' });
  assert.ok(Math.abs(stepped.stats.frame_time.median_ms - smooth.stats.frame_time.median_ms) < 4, 'control: frame time cannot tell them apart');
  assert.equal(stepped.stats.verdict, 'uneven');
  assert.equal(smooth.stats.verdict, 'even');
  assert.ok(readFileSync(join(out, 'stepped-sheet.png')).length > 1000, 'the contact sheet is written for a person to read');
  const swipe = { size: [390, 844], track: '.frame', delta: 300, notches: 3, interval: 600, time: 0, shots: 3, settle: 200, swipe: true };
  const ts = await film({ ...swipe, url: pageUrl('scrub-stepped.html'), out, name: 'swipe-stepped' });
  const tm = await film({ ...swipe, url: pageUrl('scrub-smooth.html'), out, name: 'swipe-smooth' });
  assert.ok(tm.stats.travel_px > 100, `a touch swipe scrolls the page (${tm.stats.travel_px}px)`);
  assert.equal(ts.stats.verdict, 'uneven');
  assert.equal(tm.stats.verdict, 'even');
  assert.deepEqual(Object.keys(ts.gesture), ['swipe_px', 'swipes', 'interval_ms']);
});

// 2.1.0 round 5 (benchmark 2026-12-14, three gaps): (1) a hierarchy change written as a local repair skips the
// critique, (2) affected rows found by layout only miss a newly loaded file or a shared token, (3) "unrelated to this
// change" without the pre-change result. (1) and (2) rest on what `page-audit --before` observes; (3) is a principle.
const base5 = read('fixed', 'd1-composition.md');
const hierLine = '- hierarchy | unchanged | 2 sizes | rendered | same as before (before work/audit/before-audit.json, after work/audit/home-audit.json)';
const r17 = (text) => analyze(text).findings.filter((f) => f[1] === 'R17');

test('R17: a local repair names its hierarchy reading; v2.0.2 accepts the report without one', () => {
  const without = base5.replace(`${hierLine}\n`, '');
  assert.equal(r17(without).length, 1);
  assert.equal(check202(without).filter((f) => f[1] === 'R17').length, 0);
  assert.equal(r17(base5).length, 0);
  const notCompared = base5.replace('hierarchy | unchanged | 2 sizes | rendered | same as before', 'hierarchy | not compared | 2 sizes | rendered | 1440x900: the before audit has no type/assets/tokens reading');
  assert.equal(r17(notCompared).length, 1);
});

test('R17: a changed hierarchy is refused as a local repair; as material work it needs the critique line', () => {
  const changed = base5.replace('hierarchy | unchanged | 2 sizes | rendered | same as before', 'hierarchy | changed | 2 sizes | rendered | 1440x900: largest text 96px x1 "Volume" -> 56px x7 "Volume"');
  assert.match(r17(changed)[0][3], /not a local repair/);
  const material = changed.replace('work kind: local repair', 'work kind: material');
  assert.equal(r17(material).length, 0);
  assert.ok(analyze(material).findings.some((f) => f[1] === 'R12'), 'material work without a critique line is refused');
});

test('R17: a newly loaded file or a moved token needs affected rows; with them it passes and each row is re-run', () => {
  const moved = base5.replace(hierLine, `${hierLine}\n- assets | changed | 2 sizes | rendered | 1440x900: loads hero@1920.webp 333KB instead of hero@1440.webp 146KB`);
  assert.equal(r17(moved).length, 1);
  const named = moved.replace('work kind: local repair', 'work kind: local repair\naffected rows: WT8');
  assert.equal(r17(named).length, 0);
  assert.deepEqual(analyze(named).open.map(([n, w]) => `${n}: ${w}`), ['affected rows: WT8 not re-run']);
  const tokens = base5.replace(hierLine, `${hierLine}\n- tokens | changed | 2 sizes | rendered | 1440x900: --head 96px -> 56px, used by .volume h2 (1)`);
  assert.equal(r17(tokens).length, 1);
});

test('R17: page-audit --before reads a changed hierarchy, another loaded file and a moved token; a colour-only change keeps the hierarchy', { skip: !browser && 'no Chrome or Edge' }, async () => {
  const { audit, compareAudits, compareLines } = await import('../skills/joedesign/scripts/page-audit.mjs');
  const out = mkdtempSync(join(tmp, 'heads-'));
  const run = (name) => audit({ url: pageUrl(name), sizes: [[1440, 900], [390, 844]], scroll: [0], out, name: name.replace('.html', ''), dpr: 1, settle: 200 });
  const before = await run('heads-before.html');
  const after = compareAudits(before, await run('heads-after.html'));
  assert.ok(after.hierarchy.some((x) => /96px x1 "Volume" -> 56px x3/.test(x)), JSON.stringify(after.hierarchy));
  assert.ok(after.assets.some((x) => /chip\.webp/.test(x)), JSON.stringify(after.assets));
  assert.ok(after.tokens.some((x) => /--head 96px -> 56px/.test(x)), JSON.stringify(after.tokens));
  const local = compareAudits(before, await run('heads-local.html'));
  assert.deepEqual([local.hierarchy, local.assets], [[], []]);
  assert.ok(local.tokens.some((x) => /--muted .* used by \.note \(3\)/.test(x)));
  const lines = compareLines(local, 2, 'b.json', 'a.json');
  assert.match(lines[0], /^hierarchy \| unchanged \|/);
  assert.match(lines[2], /^tokens \| changed \|/);
  assert.deepEqual(compareAudits({ sizes: [{ size: '1440x900' }] }, { sizes: [{ size: '1440x900' }] }).missing.length, 1);
});

// 2.1.0 round 6 (behaviour trial 2026-12-15, run r95): a title tidy-up wrote `display unchanged: every element stays
// where it was` while its own audits showed one title growing and the section below moving 12px. page-audit --before
// now reads element boxes and prints a `moved` line; R18 asks for that line, holds a `display unchanged` line against
// a non-zero move, asks the report to name each element the line lists, and checks every compare line against the
// two audits it cites (when they are where the report is read). No prose word list is read.
const r95 = read('reports', 'd11-moved.md');
const r95fixed = read('fixed', 'd11-moved.md');
const atFx = { bases: [fx] };
const r18 = (text, o = atFx) => analyze(text, o).findings.filter((f) => f[1] === 'R18');

test('R18: the r95 case — `display unchanged` beside a measured move is refused; v2.0.2 accepts it; the fixed report passes', () => {
  const f = r18(r95);
  assert.equal(f.length, 1);
  assert.match(f[0][3], /"Categories", "Stories".*display did change/);
  assert.equal(check202(r95).filter((x) => x[1] === 'R18').length, 0);
  assert.deepEqual(analyze(r95fixed, atFx).findings, []);
});

test('R18: every element the moved line lists is named in the report text', () => {
  const prose = r95fixed.split('\n');
  const silent = ['제목 규칙 한 줄을 고쳤다. 다음은 사용자 확인이다.', ...prose.slice(2)].join('\n');
  const f = r18(silent);
  assert.equal(f.length, 1);
  assert.match(f[0][3], /never names: "Categories", "Stories"/);
  const zero = base5; // a zero move needs no names
  assert.equal(r18(zero).length, 0);
});

test('R18: once page-audit --before ran, its moved line is copied', () => {
  const without = base5.split('\n').filter((l) => !l.startsWith('- moved |')).join('\n');
  assert.match(r18(without)[0][3], /also prints a `moved` line/);
  const notCompared = base5.replace(/moved \| 0 element\(s\) \| 2 sizes \| rendered \| nothing moved or resized by 4px or more/, 'moved | not compared | 2 sizes | rendered | 1440x900: an audit has no element boxes');
  assert.deepEqual(analyze(notCompared).open.map(([n]) => n), ['moved']);
});

test('R18: a compare line that disagrees with the audits it cites is refused; audits not found are read as written', () => {
  const zero = r95fixed.replace('moved | 2 element(s)', 'moved | 0 element(s)');
  assert.match(r18(zero)[0][3], /says `0 element\(s\)` but the audits it cites give `2 element\(s\)`/);
  const hier = r95fixed.replace('- hierarchy | unchanged |', '- hierarchy | changed |');
  assert.match(r18(hier)[0][3], /says `changed` but the audits it cites give `unchanged`/);
  assert.equal(r18(zero, {}).length, 0, 'without the audit files the line cannot be checked and is read as written');
});

test('page-audit moved: a grown block names itself and the first section it pushed; small shifts are not moves', async () => {
  const { movedElements, movedLine, MOVE_PX } = await import('../skills/joedesign/scripts/page-audit.mjs');
  const box = (key, tag, y, h = 40) => ({ key: `${tag}|${key}|1`, tag, name: key, x: 0, y, w: 400, h });
  const before = [box('Intro', 'p', 0), box('Categories', 'h2', 50, 60), box('Knits', 'p', 120), box('Stories', 'section', 170, 200), box('Stories', 'h2', 180), box('Read', 'p', 230)];
  const after = [box('Intro', 'p', 2), box('Categories', 'h2', 50, 72), box('Knits', 'p', 132), box('Stories', 'section', 182, 200), box('Stories', 'h2', 192), box('Read', 'p', 242)];
  const items = movedElements(before, after);
  assert.equal(MOVE_PX, 4);
  assert.deepEqual(items.map((i) => `${i.name} ${i.tag} ${i.what}${i.with ? ` +${i.with}` : ''}`), ['Categories h2 resized 400x60 -> 400x72', 'Stories section moved down 12px +3']);
  const line = movedLine({ missing: [], moved: items.map((i) => ({ ...i, size: '1440x900' })) }, '1 size', 'b.json', 'a.json');
  assert.match(line, /^moved \| 2 element\(s\) \| 1 size \| rendered \| "Categories" h2 resized .*"Stories" section moved down 12px at 1440x900 \(\+3 after it\)/);
  assert.match(movedLine({ missing: [], moved: [] }, '1 size', 'b.json', 'a.json'), /^moved \| 0 element\(s\) .*nothing moved or resized by 4px or more/);
  assert.match(movedLine({ missing: [], movedMissing: ['1440x900: an audit has no element boxes'], moved: [] }, '1 size', 'b', 'a'), /^moved \| not compared/);
});

test('page-audit --before prints the moved line on the r95 pages; a colour-only change moves nothing', { skip: !browser && 'no Chrome or Edge' }, async () => {
  const { audit, compareAudits, compareLines } = await import('../skills/joedesign/scripts/page-audit.mjs');
  const out = mkdtempSync(join(tmp, 'titles-'));
  const run = (name) => audit({ url: pageUrl(name), sizes: [[1440, 900], [390, 844]], scroll: [0], out, name: name.replace('.html', ''), dpr: 1, settle: 200 });
  const lines = compareLines(compareAudits(await run('titles-before.html'), await run('titles-after.html')), 2, 'b.json', 'a.json');
  assert.match(lines[0], /^hierarchy \| unchanged \|/);
  assert.match(lines[3], /^moved \| 2 element\(s\) \|.*"Categories" h2 resized .*"Stories" section moved down 12px at 1440x900, 390x844/);
  const local = compareLines(compareAudits(await run('heads-before.html'), await run('heads-local.html')), 2, 'b.json', 'a.json');
  assert.match(local[3], /^moved \| 0 element\(s\) \|/);
});

// Fixed CDP port (2026-12-18): runs r8-r10 could not keep an environment's named CDP port
// because launch() always passed port 0, and copied the script to patch it.
test('cdpPort reads JOEDESIGN_CDP_PORT and refuses non-ports', async () => {
  const { cdpPort } = await import('../skills/joedesign/scripts/capture-cdp.mjs');
  assert.equal(cdpPort({}), 0);
  assert.equal(cdpPort({ JOEDESIGN_CDP_PORT: '' }), 0);
  assert.equal(cdpPort({ JOEDESIGN_CDP_PORT: '9438' }), 9438);
  for (const bad of ['0', '70000', 'abc', '94.5']) assert.throws(() => cdpPort({ JOEDESIGN_CDP_PORT: bad }));
});

test('launch listens on the requested CDP port', async (t) => {
  const { launch, findBrowser, usablePort } = await import('../skills/joedesign/scripts/capture-cdp.mjs');
  try { findBrowser(); } catch { t.skip('no Chrome or Edge'); return; }
  const net = await import('node:net');
  let port;
  do port = await new Promise((resolve) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); }); }); while (!usablePort(port));
  const browser = await launch(undefined, port);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/version`);
    assert.equal(res.ok, true);
  } finally { await browser.close(); }
});

test('launch refuses a fixed CDP port another debugger already holds', async (t) => {
  const { launch, findBrowser, usablePort } = await import('../skills/joedesign/scripts/capture-cdp.mjs');
  try { findBrowser(); } catch { t.skip('no Chrome or Edge'); return; }
  const net = await import('node:net');
  let port;
  do port = await new Promise((resolve) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); }); }); while (!usablePort(port));
  const first = await launch(undefined, port);
  try { await assert.rejects(launch(undefined, port), /already in use/); } finally { await first.close(); }
});
