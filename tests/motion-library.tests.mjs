// node --test tests/motion-library.tests.mjs
// The motion library is driven with real input on its own gallery page: what ships is what is tested.
// JOEDESIGN_MOTION_SHOTS=<dir> also keeps pictures of the states.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser, launch, serveSite } from '../skills/joedesign/scripts/capture-cdp.mjs';

const dir = fileURLToPath(new URL('../skills/joedesign/assets/motion/', import.meta.url));
const read = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8');
const shots = process.env.JOEDESIGN_MOTION_SHOTS;
let exe = null;
try { exe = findBrowser(); } catch { /* skipped below */ }
const needs = { skip: !exe && 'no Chrome or Edge' };
const sleep = (t) => new Promise((r) => setTimeout(r, t));
let browser, site, page;

const open = async (options = {}) => {
  const p = await browser.page();
  await p.setup({ width: 1440, height: 900, ...options });
  await p.goto(`${site.origin}/gallery.html`, 300);
  assert.equal(await p.evaluate('document.documentElement.dataset.ready'), '1', p.errors.join('\n'));
  return p;
};
const shot = async (name, p = page) => { if (shots) await p.shot(join(shots, `${name}.png`)); };
const mouse = (type, x, y, more = {}) => page.send('Input.dispatchMouseEvent', { type, x, y, ...more });
// hold every running motion at t ms, take the picture, let it go on; returns what was moving
const freeze = async (name, t) => {
  const moving = await page.evaluate(`document.getAnimations().map((a) => { a.pause(); a.currentTime = ${t}; return a.effect.pseudoElement || a.effect.target.tagName; })`);
  await shot(name); await page.evaluate('document.getAnimations().forEach((a) => a.play())'); return moving;
};
const box = (s, p = page) => p.evaluate(`(() => { const r = document.querySelector(${JSON.stringify(s)}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`);
const show = (s, block = 'center') => page.evaluate(`document.querySelector(${JSON.stringify(s)}).scrollIntoView({ block: '${block}', behavior: 'instant' })`).then(() => sleep(120));
const drag = async (from, to, { steps = 8, pause = 16, hold = 0 } = {}) => {
  await mouse('mouseMoved', ...from); await mouse('mousePressed', ...from, { button: 'left', clickCount: 1 });
  for (let i = 1; i <= steps; i += 1) { await mouse('mouseMoved', from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps, { button: 'left', buttons: 1 }); await sleep(pause); }
  await sleep(hold);
};
const release = (at) => mouse('mouseReleased', ...at, { button: 'left', clickCount: 1 });

before(async () => { if (!exe) return; browser = await launch(exe); site = await serveSite(dir); page = await open(); });
after(async () => { if (!exe) return; page?.close(); await browser?.close(); await site?.close(); });

test('every function the guide names is exported, and every exported one is in the guide', () => {
  const names = [...read('../skills/joedesign/assets/motion/motion.js').matchAll(/^export (?:async )?(?:function|const) (\w+)/gm)].map((m) => m[1]);
  const guide = read('../skills/joedesign/references/motion-library.md');
  for (const n of names) assert.match(guide, new RegExp(`\`${n}[\`(]`), `${n} is not in the guide`);
  const tokens = [...read('../skills/joedesign/assets/motion/motion.css').matchAll(/^\s+(--(?:ease|dur)-[\w-]+):/gm)].map((m) => m[1]);
  assert.ok(tokens.length >= 10);
  for (const t of tokens) assert.ok(guide.includes(t), `${t} is not in the guide`);
});

test('springs: easing ends at 1, only play visibly overshoots', needs, async () => {
  const s = await page.evaluate(`import('/motion.js').then((M) => Object.fromEntries(Object.entries(M.SPRINGS).map(([k, v]) => { const e = M.springEasing(v); const n = e.easing.match(/-?[\\d.]+/g).map(Number); return [k, { max: Math.max(...n), last: n.at(-1), ms: e.duration, ok: CSS.supports('transition-timing-function', e.easing) }]; })))`);
  for (const [k, v] of Object.entries(s)) { assert.ok(v.ok, k); assert.equal(v.last, 1); assert.ok(v.ms > 150 && v.ms < 1300, `${k} ${v.ms}`); }
  assert.ok(s.play.max > 1.1, JSON.stringify(s)); for (const k of ['snap', 'settle', 'heavy']) assert.ok(s[k].max < 1.03, JSON.stringify(s));
});

test('rearrange: a second choice mid-flight continues from where the items are', needs, async () => {
  await show('.grid', 'start');
  await page.evaluate(`document.querySelector('[data-sort=mix]').click()`); await sleep(120);
  await shot('rearrange-mid');
  const jump = await page.evaluate(`(() => { const at = () => [...document.querySelectorAll('#shop .grid li')].map((e) => [e.dataset.i, e.getBoundingClientRect().x, e.getBoundingClientRect().y]).sort(); const a = at(); document.querySelector('[data-sort=all]').click(); const b = at(); return Math.max(...a.map((v, i) => Math.hypot(v[1] - b[i][1], v[2] - b[i][2]))); })()`);
  assert.ok(jump < 3, `items jumped ${jump}px`);
  await sleep(900);
  assert.deepEqual(await page.evaluate(`[...document.querySelectorAll('#shop .grid li')].map((e) => +e.dataset.i)`), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('morph: list to detail and back, one object, names cleared, focus kept', needs, async () => {
  await page.click('#shop .grid li:nth-child(2) .pot'); await sleep(120);
  assert.ok((await freeze('morph-mid', 260)).includes('::view-transition-group(jm-0)')); await sleep(900);
  assert.equal(await page.evaluate(`document.querySelector('#shop').classList.contains('is-detail') && document.activeElement.id`), 'back');
  await shot('morph-end');
  await page.press('Enter', '#back'); await sleep(900);
  assert.equal(await page.evaluate(`document.activeElement.getAttribute('aria-label')`), '긴 목 병');
  assert.equal(await page.evaluate(`[...document.querySelectorAll('*')].filter((e) => e.style.viewTransitionName).length`), 0);
});

test('expandDialog: opens from the button, Escape folds it back and returns focus', needs, async () => {
  await show('#ticket'); await page.click('#ticket'); await sleep(120);
  assert.ok((await freeze('dialog-mid', 200)).includes('::view-transition-group(jm-0)')); await sleep(900);
  assert.equal(await page.evaluate(`document.querySelector('#dlg').open`), true); await shot('dialog-end');
  await page.press('Escape'); await sleep(120); await freeze('dialog-back', 360); await sleep(900);
  assert.deepEqual(await page.evaluate(`[document.querySelector('#dlg').open, document.activeElement.id]`), [false, 'ticket']);
});

test('underlay: a drag opens it, a short drag returns, a press and the keyboard toggle it', needs, async () => {
  await show('#phone');
  const state = () => page.evaluate(`[document.querySelector('.jm-handle').getAttribute('aria-expanded'), document.querySelector('.jm-under').inert]`);
  const at = async () => { const b = await box('.jm-handle'); return [b.x + b.w / 2, b.y + b.h / 2]; };
  let p = await at();
  await drag(p, [p[0], p[1] - 24], { hold: 160 }); await release([p[0], p[1] - 24]); await sleep(700);
  assert.deepEqual(await state(), ['false', true]);
  p = await at(); await drag(p, [p[0], p[1] - 130], { hold: 160 }); await shot('underlay-mid'); await release([p[0], p[1] - 130]); await sleep(900);
  assert.deepEqual(await state(), ['true', false], 'the click after a drag must not toggle it back'); await shot('underlay-open');
  await page.press('Enter', '.jm-handle'); await sleep(900); assert.deepEqual(await state(), ['false', true]);
  await page.click('.jm-handle'); await sleep(900); assert.deepEqual(await state(), ['true', false]);
});

test('dragRow: resists past the end, returns, a throw carries on, and it can be caught in flight', needs, async () => {
  await show('#drag'); const b = await box('#drag'), y = b.y + b.h / 2;
  const x = () => page.evaluate(`new DOMMatrix(getComputedStyle(document.querySelector('#drag .jm-track')).transform).e`);
  await drag([300, y], [700, y], { hold: 120 });
  const over = await x(); assert.ok(over > 60 && over < 260, `400 px past the end moved ${over}`); await shot('drag-over');
  await release([700, y]); await sleep(1100); assert.ok(Math.abs(await x()) < 1);
  await drag([1100, y], [800, y], { steps: 5, pause: 12 }); await release([800, y]);
  const let_go = await x(); await sleep(60); assert.ok(await x() < let_go, 'stopped dead at release');
  await mouse('mousePressed', 800, y, { button: 'left', clickCount: 1 }); const held = await x(); await sleep(150);
  assert.ok(Math.abs(await x() - held) < 2, 'did not stop under the hand'); await release([800, y]); await sleep(1100);
  const before = await page.evaluate(`document.querySelector('#where').textContent`);
  await page.evaluate(`document.querySelector('#prev').click()`); assert.notEqual(await page.evaluate(`document.querySelector('#where').textContent`), before);
});

test('scroll pieces: progress follows the position both ways', needs, async () => {
  const count = () => page.evaluate(`document.querySelectorAll('#para .is-read').length`);
  await show('#para', 'end'); const low = await count(); await shot('reading');
  await page.evaluate(`scrollBy({ top: 500, behavior: 'instant' })`); await sleep(120); const high = await count();
  await page.evaluate(`scrollBy({ top: -500, behavior: 'instant' })`); await sleep(120);
  assert.ok(high > low, `${low} ${high}`); assert.equal(await count(), low);
  const at = (s, p) => page.evaluate(`(() => { const e = document.querySelector('${s}'), r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * ${p}, behavior: 'instant' }); })()`).then(() => sleep(150));
  await at('#seam', 0.5); await shot('seam-mid'); await at('#seam', 1);
  assert.equal(await page.evaluate(`document.querySelectorAll('#seam .jm-scene')[1].inert`), false);
  await at('#pivot', 0.45); await shot('pivot-mid'); await at('#pivot', 0.72); await shot('pivot-late'); await at('#pivot', 1); await shot('pivot-end');
  await at('#deck', 0.6); await shot('deck');
});

test('entrances: seen half way on a fresh page, then the original text and picture are back', needs, async () => {
  await page.goto(`${site.origin}/gallery.html`, 300);
  await show('.big'); await sleep(150); assert.ok((await freeze('lines-mid', 250)).length >= 2); await sleep(1800);
  assert.deepEqual(await page.evaluate(`[...document.querySelectorAll('[data-lines]')].map((e) => [e.children.length, e.style.visibility])`), [[0, ''], [0, '']]);
  await show('#mask'); await sleep(60); assert.ok((await freeze('mask-mid', 480)).length >= 2); await sleep(1500);
  assert.equal(await page.evaluate(`document.querySelector('#mask .jm-frame').style.clipPath`), '');
});

test('pointer pieces: they follow, let go, and have a keyboard way', needs, async () => {
  await show('#rows'); await page.hover('#rows li:nth-child(3) button'); await sleep(800);
  assert.equal(await page.evaluate(`document.querySelector('#rows li:nth-child(3) button').getAttribute('aria-expanded')`), 'true'); await shot('rows');
  await page.hover('#named li:nth-child(2)'); await sleep(300);
  assert.deepEqual(await page.evaluate(`[document.querySelector('#bubble').textContent, document.querySelector('#bubble').classList.contains('is-on')]`), ['찻사발', true]); await shot('cursor');
  await show('#words'); await page.hover('#words button'); await sleep(450); assert.equal(await page.evaluate(`document.querySelector('#pv1').classList.contains('is-on')`), true); await shot('preview');
  await page.press('Escape'); assert.equal(await page.evaluate(`document.querySelector('#pv1').classList.contains('is-on')`), false);
  await page.press('Tab', '#words button'); await sleep(300); assert.equal(await page.evaluate(`document.querySelector('#pv2').classList.contains('is-on')`), true, 'keyboard');
  await page.hover('#kin .names button'); await sleep(300); await shot('linked');
  assert.equal(await page.evaluate(`document.querySelectorAll('#kin .pots .is-on').length`), 4);
  await show('#mag'); const b = await box('#mag'); await mouse('mouseMoved', b.x + b.w * 0.8, b.y + b.h / 2); await sleep(500);
  const x = () => page.evaluate(`new DOMMatrix(getComputedStyle(document.querySelector('#mag span')).transform).e`);
  assert.ok(await x() > 3); await mouse('mouseMoved', 5, 5); await sleep(900); assert.ok(Math.abs(await x()) < 0.2);
});

test('feedback: the button tells busy, done and failed; the number ends right after quick presses', needs, async () => {
  await show('#ok'); await page.click('#ok'); await sleep(200);
  assert.equal(await page.evaluate(`document.querySelector('#ok').textContent`), '보내는 중'); await page.click('#ok');
  await sleep(1500); assert.equal(await page.evaluate(`document.querySelector('#ok').textContent`), '주문을 받았습니다'); await shot('feedback');
  await sleep(2600); assert.equal(await page.evaluate(`document.querySelector('#ok').textContent`), '주문 보내기');
  await page.click('#bad'); await sleep(1300); assert.equal(await page.evaluate(`document.querySelector('#bad').dataset.state`), 'failed');
  await page.evaluate(`for (let i = 0; i < 4; i++) document.querySelector('#plus').click()`); await sleep(700);
  assert.equal(await page.evaluate(`document.querySelector('#n').textContent`), '7');
});

test('scrollNav: gives way going down, returns going up', needs, async () => {
  const compact = () => page.evaluate(`document.querySelector('.nav').classList.contains('is-compact')`);
  await page.evaluate(`document.activeElement.blur(); scrollTo({ top: 1500, behavior: 'instant' })`); await sleep(150); await page.wheel(0, 300); await sleep(300); assert.equal(await compact(), true);
  await page.wheel(0, -200); await sleep(300); assert.equal(await compact(), false);
  assert.deepEqual(page.errors, []);
});

test('reduced motion: everything is in its readable end state; a phone width does not overflow', needs, async () => {
  const p = await open({ reduce: true });
  const r = await p.evaluate(`(() => { const s = (q) => document.querySelector(q); return { split: document.querySelectorAll('.jm-word, .jm-line').length, clip: s('#mask .jm-frame').style.clipPath, scenes: [...document.querySelectorAll('.jm-scene')].map((e) => [getComputedStyle(e).position, e.inert, e.style.opacity]), deck: getComputedStyle(s('#deck li')).position }; })()`);
  assert.deepEqual(r, { split: 0, clip: '', scenes: Array(4).fill(['static', false, '']), deck: 'static' });
  await p.click('#shop .grid li .pot'); await sleep(80); assert.equal(await p.evaluate(`document.querySelector('#shop').classList.contains('is-detail')`), true);
  await p.setup({ width: 390, height: 844 }); await p.goto(`${site.origin}/gallery.html`, 300);
  assert.equal(await p.evaluate('document.documentElement.scrollWidth'), 390); await shot('phone', p);
  assert.deepEqual(p.errors, []); p.close();
});
