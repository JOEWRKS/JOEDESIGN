// node --test tests/measure-212.tests.mjs
// Reproduction tests for the three measuring defects the 2.1.1 behaviour trial met. Each runs the same synthetic page
// through the v2.1.1 scripts (read from the tag) and the current ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { audit, summarize } from '../skills/joedesign/scripts/page-audit.mjs';
import { film, motionStats } from '../skills/joedesign/scripts/filmstrip.mjs';
import { serveSite, openTarget, findBrowser, removeFolder } from '../skills/joedesign/scripts/capture-cdp.mjs';
import { analyze } from '../skills/joedesign/scripts/report-check.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'jd-212-'));
process.on('exit', () => removeFolder(tmp));
for (const k of ['TMP', 'TEMP', 'TMPDIR']) process.env[k] = tmp; // the v2.1.1 control leaves browser files behind: keep them in here
for (const f of ['page-audit', 'filmstrip', 'capture-cdp', 'measure-layout', 'report-check']) {
  writeFileSync(join(tmp, `${f}.mjs`), execFileSync('git', ['show', `refs/tags/v2.1.1:skills/joedesign/scripts/${f}.mjs`], { cwd: root }));
}
const old = (f) => import(pathToFileURL(join(tmp, `${f}.mjs`)).href);
let browser = null;
try { browser = findBrowser(); } catch { /* skipped below */ }
const needs = { skip: !browser && 'no Chrome or Edge' };
const site = (name, body, css = '') => {
  const dir = join(tmp, name); mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><title>${name}</title><link rel="stylesheet" href="/s.css"><body>${body}</body></html>`);
  writeFileSync(join(dir, 's.css'), `body{margin:0;font:16px/24px system-ui}${css}`);
  return dir;
};
const HEADER = '<header><a href="#">LAMPS</a><nav><a href="#shop">Shop</a> <a href="#about">About</a> <a href="#top">Up</a> <a href="/journal.html">Journal</a></nav><button>search</button></header><main id="shop"><h1>New</h1></main>';
const NARROW = '@media(max-width:767px){nav{display:none}}';
const run = (fn, dir, name) => fn({ site: dir, url: undefined, sizes: [[1440, 900], [390, 844]], scroll: [0], out: join(tmp, `out-${name}`), name, dpr: 1, settle: 100 });

test('reach: a same-page link is a destination; hidden on a narrow screen it is a finding', needs, async () => {
  const good = await run(audit, site('anchors', HEADER), 'anchors');
  assert.deepEqual(good.sizes[0].destinations.map((d) => d.href), ['/#shop', '/#about', '/journal.html', 'fn:search']);
  assert.equal(good.findings, 0);
  assert.match(summarize(good, 'x.json'), /reach: 4 destination\(s\) read at 1440x900/);
  const hidden = site('anchors-hidden', HEADER, NARROW);
  const bad = await run(audit, hidden, 'hidden');
  assert.deepEqual(bad.sizes[1].reach.map((d) => d.href), ['/#shop', '/#about', '/journal.html']);
  const served = await serveSite(hidden);
  try {
    const was = await (await old('page-audit')).audit({ url: `${served.origin}/`, sizes: [[1440, 900], [390, 844]], scroll: [0], out: join(tmp, 'out-old'), name: 'old', dpr: 1, settle: 100 });
    assert.deepEqual(was.sizes[0].destinations.map((d) => d.href), ['/journal.html', 'fn:earch'], '2.1.1 reads neither #shop nor a button named "search"');
  } finally { await served.close(); }
});

const OPENING = (script) => `<header>LAMPS</header><section id="h"><div class="card"><p>Where light rests</p></div></section><script>${script}</script>`;
const CARD = 'section{height:100vh;display:grid;place-items:center}.card{position:relative;width:100%;height:100%;overflow:hidden;background:linear-gradient(160deg,#3b3127,#c9a36b);transition:width .4s ease,height .4s ease,border-radius .4s ease}.go .card{width:42%;height:60vh;border-radius:16px}p{position:absolute;left:24px;bottom:24px;color:#fff;font-size:64px;margin:0}';
const GO = "document.getElementById('h').classList.add('go')";
const watch = { size: [1440, 900], track: '.card', delta: 100, notches: 8, interval: 120, time: 1500, shots: 4 };

test('filmstrip: a 400 ms hold and a smooth shrink are read whole; 2.1.1 misreads them', needs, async () => {
  const dir = site('opening', OPENING(`setTimeout(() => ${GO}, 400)`), CARD);
  const now = await film({ ...watch, site: dir, out: join(tmp, 'film'), name: 'now' });
  assert.equal(now.stats.verdict, 'even', JSON.stringify(now.stats));
  assert.ok(now.stats.starts_at_ms >= 400 && now.stats.starts_at_ms < 900, `hold seen: ${now.stats.starts_at_ms}`);
  assert.ok(now.stats.moved_on > 10);
  const served = await serveSite(dir);
  try {
    const was = await (await old('filmstrip')).film({ ...watch, settle: 500, url: `${served.origin}/`, out: join(tmp, 'film'), name: 'was' });
    assert.ok(was.stats.verdict !== 'even' || was.stats.largest_step_share > 1 / 3, `control misreads it: ${JSON.stringify(was.stats)}`);
  } finally { await served.close(); }
});

test('filmstrip: a page that blocks itself in mid-motion is still uneven', needs, async () => {
  const dir = site('blocked', OPENING(`setTimeout(() => { ${GO}; setTimeout(() => { const t = performance.now(); while (performance.now() - t < 280); }, 60); }, 400)`), CARD);
  const r = await film({ ...watch, site: dir, out: join(tmp, 'film'), name: 'blocked' });
  assert.equal(r.stats.verdict, 'uneven', JSON.stringify(r.stats));
});

test('filmstrip numbers: an undrawn gap is `not observed`, a blocked one uneven, 2.1.1 called the short one even', async () => {
  const s = (t, w, b) => ({ t, x: 0, y: 0, w, h: 100, tr: 'none', op: '1', cp: 'none', fl: 'none', sig: '', f: '', b });
  const still = Array.from({ length: 40 }, (_, i) => s(i * 7, 1440, i * 2));
  const gap = (beats) => [...still, s(280, 1430, 80), s(287, 1415, 82), s(580, 605, 82 + beats), s(587, 605, 84 + beats)];
  assert.equal(motionStats(gap(70)).verdict, 'not observed');
  assert.equal(motionStats(gap(1)).verdict, 'uneven');
  assert.equal((await old('filmstrip')).motionStats(gap(70)).verdict, 'even', 'control: 97% in one step of three passed');
  assert.equal(motionStats(gap(70).map(({ b, ...x }) => x)).verdict, 'even', 'samples from before 2.1.2 carry no beats and read as before');
});

test('report-check: `not observed` and a copied verdict stay open', () => {
  const t = (res, tail) => analyze(`work kind: review only\n\n- motion watched hero | ${res} | 1440x900 x 1500 ms | rendered | seen: the full banner holds and then shrinks to the card (sheet a-sheet.png; moved on 9 of 9 frames, largest step 90%, verdict ${tail})\n`).open.filter(([n]) => n === 'motion').length;
  assert.deepEqual([t('watched', 'even'), t('watched', 'uneven'), t('watched', 'not observed'), t('not observed', 'not observed')], [0, 1, 1, 1]);
});

test('--site: two folders served at once never answer for each other; nothing outside the folder is served', async () => {
  const [a, b] = await Promise.all([serveSite(site('one', 'ONE')), serveSite(site('two', 'TWO'))]);
  try {
    assert.notEqual(a.origin, b.origin);
    assert.match(await (await fetch(a.origin)).text(), /ONE/);
    assert.match(await (await fetch(b.origin)).text(), /TWO/);
    assert.equal((await fetch(`${a.origin}/s.css`, { headers: { range: 'bytes=0-3' } })).status, 206);
    const raw = (path) => new Promise((resolve, reject) => http.get({ host: '127.0.0.1', port: new URL(a.origin).port, path }, (r) => { r.resume(); resolve(r.statusCode); }).on('error', reject));
    for (const p of ['/../two/index.html', '/..%2ftwo%2findex.html', '/..%5ctwo%5cindex.html']) assert.notEqual(await raw(p), 200, p);
  } finally { await a.close(); await b.close(); }
  await assert.rejects(openTarget({ site: tmp, url: 'http://localhost:8731/' }), /path inside that folder/);
  await assert.rejects(openTarget({ site: tmp, url: '//example.com/' }), /path inside that folder/);
});
