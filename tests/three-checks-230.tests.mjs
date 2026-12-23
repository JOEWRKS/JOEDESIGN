// node --test tests/three-checks-230.tests.mjs
// Korean words cut at a line end, larger text at 320px, and the side-by-side sheet (2.3.0). Each page that shows a
// defect has a twin without it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { audit, pickWidths, summarize } from '../skills/joedesign/scripts/page-audit.mjs';
import { sideBySide } from '../skills/joedesign/scripts/side-by-side.mjs';
import { findBrowser, launch, removeFolder, serveSite, usablePort } from '../skills/joedesign/scripts/capture-cdp.mjs';

const scripts = fileURLToPath(new URL('../skills/joedesign/scripts/', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'jd-230-'));
process.on('exit', () => removeFolder(tmp));
let browser = null;
try { browser = findBrowser(); } catch { /* skipped below */ }
const needs = { skip: !browser && 'no Chrome or Edge' };
const run = (name, body, css = '', extra = {}) => {
  const dir = join(tmp, name); mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${name}</title><style>body{margin:0;font:16px/1.5 sans-serif}${css}</style><body>${body}</body></html>`);
  return audit({ site: dir, out: join(dir, 'out'), sizes: [[390, 844]], scroll: [0], dpr: 1, settle: 50, name: 'p', text: 0, ...extra });
};
// the box is 1.7 times the drawn width of its word, so the second word is cut in any font (a runner may have no Korean one)
const title = (w) => `<h1 style="font-size:30px"><span>${w}</span> ${w}</h1><script>{ const h = document.currentScript.previousElementSibling;
  h.style.width = h.firstElementChild.getBoundingClientRect().width * 1.7 + 'px'; }</script>`;
const TITLE = title('보관함에서');

test('a title with a Korean word cut at a line end is a finding; keep-all clears it', needs, async () => {
  const bad = await run('cut', TITLE);
  assert.equal(bad.sizes[0].words.length, 1);
  assert.equal(bad.findings, 1);
  assert.match(summarize(bad, 'x.json'), /390x844 word split at a line end in 1 title\(s\) or label\(s\): ".+" in "보관함에서 보관함에서" \(`word-break: keep-all`\)/);
  assert.equal((await run('kept', TITLE, 'h1{word-break:keep-all}')).findings, 0);
});

test('a word wider than its block says that keep-all is not enough', needs, async () => {
  const r = await run('wide', '<h1 style="width:100px;font-size:40px;word-break:keep-all;overflow-wrap:anywhere">개인정보처리방침</h1>');
  assert.equal(r.sizes[0].words[0].wide, true);
  assert.match(summarize(r, 'x.json'), /wider than its block/);
});

test('long body text is counted, not a finding; English and hidden text are not read', needs, async () => {
  const long = '가까운 매장에서 직접 입어 보고 고르실 수 있도록 예약 시간을 넉넉하게 준비해 두었습니다. '.repeat(4);
  const r = await run('body', `<p style="width:301px">${long}</p><h2 style="width:60px">Unbreakable words</h2><h2 hidden style="width:40px">숨겨진제목입니다</h2>`);
  assert.equal(r.findings, 0);
  assert.ok(r.sizes[0].words_body > 0);
  assert.match(summarize(r, 'x.json'), /not a finding/);
});

test('a row that fits at 320 but not with larger text is found, and the reading names the larger text', needs, async () => {
  const row = (css) => run(css ? 'row-wrap' : 'row', '<div class="r"><b>Delivery</b><b>Returns</b><b>Contact us</b></div>', `.r{display:flex;gap:12px;font-size:20px;white-space:nowrap}${css}`, { text: 1.3 });
  const bad = await row('');
  assert.deepEqual(bad.narrow.findings.map((f) => [f.kind, f.when]), [['page', 'with text at 130%']]);
  assert.equal(bad.findings, 1);
  assert.match(summarize(bad, 'x.json'), /320x640 narrow, with text at 130%: the page scrolls sideways by \d+px[\s\S]*1 scroll position\(s\) \+ 320x640 at text 130%/);
  assert.ok(existsSync(join(tmp, 'row', 'out', 'p-320x640-text130-full.png')));
  assert.equal((await row('.r{flex-wrap:wrap}')).findings, 0);
});

test('a fixed-size button whose larger label runs out is found; one that grows is not', needs, async () => {
  const button = (name, css) => run(name, '<button>Add to cart</button>', `button{font-size:16px;padding:0;border:0;white-space:nowrap;${css}}`, { text: 1.3 });
  const bad = await button('fixed', 'width:90px;height:40px');
  assert.deepEqual(bad.narrow.findings.map((f) => [f.kind, f.when]), [['control', 'with text at 130%']]);
  assert.equal((await button('grows', 'min-width:90px;min-height:40px')).findings, 0);
});

test('text that runs out of a coloured cell with larger text is found; an overhang already in the design is not', needs, async () => {
  const cell = (name, width) => run(name, `<div style="width:${width}px;background:#b00;color:#fff;font-size:20px"><b>13:00</b></div>`, '', { text: 1.3 });
  assert.deepEqual((await cell('cell', 58)).narrow.findings.map((f) => [f.kind, f.when]), [['box', 'with text at 130%']]);
  assert.equal((await cell('overhang', 30)).findings, 0);
  const rows = await run('rows', ['13:00', '14:00', '15:30'].map((t) => `<div class="t">${t}</div>`).join(''), '.t{width:58px;background:#b00;font-size:20px}', { text: 1.3 });
  assert.equal(rows.findings, 1);
  assert.match(summarize(rows, 'x.json'), /"13:00" and 2 more runs \d+px out of div\.t/);
});

test('several titles cut for one reason are one finding that lists them; a row inside a scroller is not blamed for a wide page', needs, async () => {
  const r = await run('many', TITLE + title('언제까지나') + '<div id="rail" style="overflow-x:auto"><i style="display:block;width:2000px">rail</i></div><div id="wide" style="width:350px">Box</div>', '', { text: 1.3 });
  assert.equal(r.sizes[0].words.length, 2);
  assert.deepEqual(r.narrow.findings.filter((f) => f.kind === 'page').map((f) => f.by), ['div#wide']);
  assert.equal(r.findings, 2);
});

test('what is already wrong at 320 says so, and what the audited sizes reported is not repeated', needs, async () => {
  const wide = await run('wide-box', '<div style="width:360px">Plain box</div>', '', { text: 1.3 });
  assert.deepEqual(wide.narrow.findings.map((f) => [f.kind, f.when]), [['page', 'at 320 wide']]);
  const twice = await run('known', TITLE, '', { text: 1.3 });
  assert.equal(twice.sizes[0].words.length, 1);
  assert.equal(twice.narrow.findings.filter((f) => f.kind === 'word').length, 0);
});

test('a page that scrolls smoothly is still seen to scroll sideways', needs, async () => {
  const r = await run('smooth', '<div style="width:350px;height:40px"></div>', 'html{scroll-behavior:smooth}', { text: 1.3 });
  assert.deepEqual(r.narrow.findings.map((f) => f.kind), ['page']);
});

test('a label shortened with an ellipsis on purpose is not a finding', needs, async () => {
  const r = await run('dots', '<button>Add the lamp to the cart</button>', 'button{width:90px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}', { text: 1.3, widths: true });
  assert.equal(r.findings, 0);
});

test('a layout that breaks only between the audited sizes is found, as one finding naming its widths', needs, async () => {
  // three columns from 700 on, but they need 900: 390 and 1440 are both fine
  const css = '.g{display:block}.c{height:40px}@media (min-width:700px){.g{display:flex}.c{flex:0 0 300px}}';
  const body = '<div class="g"><div class="c">One</div><div class="c">Two</div><div class="c">Three</div></div>';
  const bad = await run('between', body, css, { widths: true });
  assert.deepEqual(bad.widths.switches, [700]);
  assert.ok(bad.widths.widths.includes(699) && bad.widths.widths.includes(700));
  assert.deepEqual(bad.widths.findings.map((f) => [f.kind, f.widths]), [['page', [768, 700]]]);
  assert.equal(bad.findings, 1);
  assert.match(summarize(bad, 'x.json'), /at widths 768, 700: the page scrolls sideways by \d+px[\s\S]*switches at 700[\s\S]*\+ \d+ widths/);
  assert.equal((await run('between-ok', body, css.replace('0 0 300px', '1 1 0'), { widths: true })).findings, 0);
});

test('text moving through a clip edge is not a finding; the same text standing still there is', needs, async () => {
  const strip = (name, css) => run(name, '<div class="s"><b>Moving words</b></div>', `.s{position:relative;overflow:hidden;width:200px;height:30px}b{position:absolute;white-space:nowrap;left:-20px;${css}}@keyframes m{from{transform:translateX(0)}to{transform:translateX(-4000px)}}`, { widths: true, sizes: [[390, 100]] , scroll: [5000] });
  assert.equal((await strip('moving', 'animation:m 400s linear infinite')).widths.findings.length, 0);
  const still = await strip('still', '');
  assert.ok(still.sizes[0].clip.length + still.widths.findings.length > 0);
});

test('a menu that disappears at a middle width is found there', needs, async () => {
  const r = await run('gone', '<header><a href="/shop.html">Shop</a></header>', '@media (min-width:600px) and (max-width:899.98px){header a{display:none}}', { widths: true });
  assert.deepEqual(r.widths.switches, [600, 900]);
  assert.deepEqual(r.widths.findings.map((f) => [f.kind, f.text, f.widths]), [['reach', 'Shop', [899, 768, 600]]]);
});

test('the widths measured: em and range queries are read, and switches past the first six are named', needs, async () => {
  const r = await run('units', '<p>Text</p>', '@media (min-width:40em){p{margin:0}}@media (width < 1200px){p{padding:0}}@media print and (min-width:999px){p{top:0}}', { widths: true });
  assert.ok([640, 1200].every((w) => r.widths.switches.includes(w)));
  const p = pickWidths([400, 500, 600, 700, 800, 900, 1000].map((at) => ({ at, rules: at === 400 ? 1 : 5 })), [1280]);
  assert.deepEqual(p.left_out, [400]);
  assert.ok(p.widths.includes(1280) && p.widths.includes(499) && !p.widths.includes(400));
});

test('a port that browsers refuse is given back and another taken, by the preview server and by the browser', needs, async () => {
  assert.ok(!usablePort(6000) && !usablePort(2049) && usablePort(8080));
  const refuseTwice = () => { const seen = []; return { seen, usable: (p) => { seen.push(p); return seen.length > 2; } }; };
  const a = refuseTwice(), site = await serveSite(tmpdir(), a);
  assert.equal(a.seen.length, 3);
  assert.ok(site.origin.endsWith(`:${a.seen[2]}`));
  await site.close();
  const b = refuseTwice(), browser = await launch(undefined, 0, b);
  assert.equal(b.seen.length, 3);
  await browser.close();
  await assert.rejects(launch(undefined, 6000), /6000 is one that browsers and Node refuse/);
});

test('--text 0 skips the narrow reading and a wrong factor is refused', needs, () => {
  const bad = spawnSync(process.execPath, [join(scripts, 'page-audit.mjs'), '--site', tmp, '--out', tmp, '--text', '130'], { encoding: 'utf8' });
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /--text is a factor/);
});

test('side-by-side writes one picture, leaves no page behind, and refuses to overwrite a capture', needs, async () => {
  await run('now', '<h1>Now</h1>'); await run('was', '<h1>Was</h1>');
  const now = join(tmp, 'now/out/p-390x844-full.png'), was = join(tmp, 'was/out/p-390x844-full.png'), out = join(tmp, 'sheet.png');
  execFileSync(process.execPath, [join(scripts, 'side-by-side.mjs'), '--now', now, '--past', `${was},${was}`, '--out', out]);
  assert.equal(readFileSync(out).readUInt32BE(16), 3 * (420 + 16) + 16);
  assert.ok(!existsSync(`${out}.html`));
  await assert.rejects(sideBySide({ now, past: [was], out: was }), /overwrite/);
  await assert.rejects(sideBySide({ now, past: [join(tmp, 'none.png')], out }), /no such capture/);
});
