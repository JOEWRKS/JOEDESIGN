// node --test tests/motion-scenes.tests.mjs
// Scene layer of the effect catalog, driven with real input on its gallery page.
// JOEDESIGN_MOTION_SHOTS=<dir> also keeps pictures of the states.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { box, drag, finish, key, mouse, needs, open, release, shot, show, sleep, start, tap } from './support/motion-page.mjs';

let scenes;
before(async () => { scenes = await start('gallery-scenes'); });
after(finish);

test('timeScene: the scroll is the clock, both ways', needs, async () => {
  const at = async (f) => { await scenes.evaluate(`(() => { const t = document.querySelector('#time'); scrollTo(0, t.offsetTop + ${f} * (t.offsetHeight - innerHeight)); })()`); await sleep(260); return scenes.evaluate(`(() => { const s = document.querySelector('.place'); return [s.dataset.part, +(+getComputedStyle(s.querySelector('.dark')).opacity).toFixed(1), [...s.querySelectorAll('.star')].filter((e) => +getComputedStyle(e).opacity > 0.5).length]; })()`); };
  const a = await at(0.05), b = await at(0.4), c = await at(1), d = await at(0.05);
  assert.deepEqual([a[0], b[0], c[0], a[1], c[1], a[2]], ['0', '1', '2', 0, 1, 0]); assert.ok(c[2] > 20); assert.deepEqual(d, a);
});

test('lensSwap: the small picture flies to the glass; changing your mind lands cleanly', needs, async () => {
  await show(scenes, '#look'); const small = await box(scenes, '#look [data-see="2"] svg'); await tap(scenes, '#look [data-see="2"]');
  const g = await scenes.evaluate(`(() => { const a = document.querySelector('.jm-lens-ghost').getAnimations()[0]; a.pause(); a.currentTime = 0; const r = document.querySelector('.jm-lens-ghost').getBoundingClientRect(); a.play(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; })()`);
  assert.ok(Math.hypot(g[0] - small.cx, g[1] - small.cy) < 2 && Math.abs(g[2] - small.w) < 2, JSON.stringify([g, small]));
  await sleep(330); await shot('s-lens-mid', scenes); await tap(scenes, '#look [data-see="1"]'); await sleep(1100); await shot('s-lens-end', scenes);
  assert.deepEqual(await scenes.evaluate(`[document.querySelectorAll('.jm-lens-ghost').length, [...document.querySelector('.jm-lens').children].map((v) => v.style.visibility), document.querySelector('[data-see="1"]').getAttribute('aria-pressed')]`), [0, ['hidden', '', 'hidden', 'hidden'], 'true']);
});

test('wheelSign: wheels turn as far as the line travels and come back to rest', needs, async () => {
  await scenes.evaluate('scrollTo(0, 0)'); await sleep(200); await tap(scenes, '#sign'); await sleep(300); await shot('s-sign', scenes);
  const m = await scenes.evaluate(`(() => { const l = document.querySelector('#sign > span'), w = l.querySelector('[data-wheel]'); return [new DOMMatrix(l.style.transform).m41, parseFloat(w.style.transform.slice(7)), w.offsetWidth / 2]; })()`);
  assert.ok(Math.abs(m[0]) > 40 && Math.abs(m[0] / m[2] - m[1]) < 0.01, JSON.stringify(m)); await sleep(3200);
  assert.equal(await scenes.evaluate(`new DOMMatrix(document.querySelector('#sign > span').style.transform).m41`), 0);
});

test('scrubDemo: dragging is the work, no empty edge shows, playing stops at a touch', needs, async () => {
  await show(scenes, '#demo'); const r = await box(scenes, '#demo input');
  await drag(scenes, [r.x + 17, r.cy], [r.x + r.w * 0.55, r.cy], { hold: 80 }); await shot('s-demo', scenes); await release(scenes, [r.x + r.w * 0.55, r.cy]);
  const s = await scenes.evaluate(`(() => { const v = document.querySelector('.jm-demo-view').getBoundingClientRect(), i = document.querySelector('.jm-demo-view > svg').getBoundingClientRect(), g = document.querySelector('.gold'); return { p: +document.querySelector('#demo input').value, covers: i.left <= v.left + 1 && i.top <= v.top + 1 && i.right >= v.right - 1 && i.bottom >= v.bottom - 1, zoom: i.width / v.width, k: +g.style.getPropertyValue('--k'), say: document.querySelector('#demo input').getAttribute('aria-valuetext') }; })()`);
  assert.ok(s.p > 480 && s.p < 620 && s.covers && s.zoom > 1.4 && s.k > 0.2, JSON.stringify(s)); assert.match(s.say, /금을 입힙니다/);
  await scenes.click('#play'); await sleep(500); const p1 = await scenes.evaluate(`+document.querySelector('#demo input').value`); assert.ok(p1 > 40 && p1 < 200, String(p1));
  const n = await box(scenes, '#demo input'); await mouse(scenes, 'mousePressed', n.x + n.w * 0.8, n.cy, { button: 'left', clickCount: 1 }); await release(scenes, [n.x + n.w * 0.8, n.cy]); await sleep(300); const [q1, playing] = await scenes.evaluate(`[+document.querySelector('#demo input').value, document.querySelector('#demo').matches('.is-playing')]`); assert.ok(q1 > 700 && !playing, `${q1}`);
});

test('compareWipe: the edge is under the pointer; arrow keys move it', needs, async () => {
  await show(scenes, '#wipe'); await sleep(1200); const b = await box(scenes, '#wipe'), cut = () => scenes.evaluate(`parseFloat(document.querySelector('#wipe').style.getPropertyValue('--jm-cut'))`);
  assert.ok(Math.abs(await cut() - 50) < 1); const x = b.x + b.w * 0.25; await drag(scenes, [b.cx, b.cy], [x, b.cy]); await release(scenes, [x, b.cy]); assert.ok(Math.abs(await cut() - 25) < 0.6, String(await cut())); await shot('s-wipe', scenes);
  await key(scenes, 'ArrowRight'); const n = await cut(); assert.ok(n > 25.4 && n < 28, String(n));
});

test('ridePath: moves with the scroll, tilts with the slope, both wheels stay on the road', needs, async () => {
  const seen = []; for (const y of [700, 450, 200, 0]) { await scenes.evaluate(`scrollTo(0, scrollY + document.querySelector('#ride').getBoundingClientRect().top - ${y})`); await sleep(180); seen.push(await scenes.evaluate(`document.querySelector('[data-rider]').getAttribute('transform').match(/-?[\\d.]+/g).map(Number)`)); }
  const xs = seen.map((s) => s[0]); assert.ok(xs.every((x, i) => !i || x > xs[i - 1]), String(xs)); assert.ok(new Set(seen.map((s) => Math.sign(Math.round(s[2])))).size > 1, JSON.stringify(seen));
});

test('tuner: breaks up between stations, clears on one, keys step', needs, async () => {
  await show(scenes, '#word'); const r = await box(scenes, '#dial'); assert.equal(await scenes.evaluate(`document.querySelector('#word > span').textContent`), '첫눈 가마');
  const x = r.x + 16 + (r.w - 32) * 0.36; await drag(scenes, [r.x + 16, r.cy], [x, r.cy], { hold: 80 }); await shot('s-tune-mid', scenes);
  assert.equal(await scenes.evaluate(`document.querySelector('#word').matches('.is-lost')`), true); await release(scenes, [x, r.cy]); await sleep(900); await shot('s-tune-end', scenes);
  const at = () => scenes.evaluate(`[document.querySelector('#word').matches('.is-lost'), document.querySelector('#word > span').textContent, document.querySelector('#dial').getAttribute('aria-valuetext')]`);
  assert.deepEqual(await at(), [false, '대보름 가마', '대보름 가마']); await key(scenes, 'ArrowRight'); await key(scenes, 'ArrowRight'); await sleep(1100); assert.deepEqual(await at(), [false, '장마 가마', '장마 가마']);
});

test('reduced motion: every scene rests in its finished state; a phone does not overflow', needs, async () => {
  const s = await open('gallery-scenes', { reduce: true });
  assert.deepEqual(await s.evaluate(`[document.querySelector('#sign > span').style.transform, document.querySelector('.place').dataset.part, document.querySelectorAll('[data-mark]:not(.is-passed)').length]`), ['', '2', 0]);
  await s.evaluate(`document.querySelector('[data-see="3"]').click(); document.querySelector('#play').click()`);
  assert.deepEqual(await s.evaluate(`[document.querySelectorAll('.jm-lens-ghost').length, +document.querySelector('#demo input').value]`), [0, 1000]);
  const q = await open('gallery-scenes', { width: 390, height: 844 }); await sleep(1500); await shot('phone-scenes', q);
  assert.ok(await q.evaluate('document.documentElement.scrollWidth') <= 390);
  for (const x of [scenes, s, q]) assert.deepEqual(x.errors, []);
});
