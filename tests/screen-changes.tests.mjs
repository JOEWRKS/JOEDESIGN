// node --test tests/screen-changes.tests.mjs
// Screen changes of the effect catalog, driven with real input on their specimen page.
// JOEDESIGN_MOTION_SHOTS=<dir> also keeps a picture of every change held half way.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { box, dir, finish, needs, open, shot, show, sleep, start, tap } from './support/motion-page.mjs';

const NINE = ['fade', 'dissolve', 'slide', 'push', 'zoom', 'wipe', 'reveal', 'flip', 'cube'];
let page;
before(async () => { page = await start('gallery-transitions'); });
after(finish);

const state = (p = page) => p.evaluate(`[document.querySelector('#one').hidden, document.querySelector('#two').hidden, document.documentElement.dataset.jt ?? '', document.documentElement.hasAttribute('data-jt-back'), document.querySelector('#stage').style.viewTransitionName, document.documentElement.style.length]`);
// hold what is moving at a share of its length and read the two screens
const hold = async (share) => {
  for (let i = 0; i < 40 && !(await page.evaluate(`document.getAnimations().some((a) => (a.effect.pseudoElement ?? '').includes('jt-stage'))`)); i += 1) await sleep(10);
  return page.evaluate(`(() => { const all = document.getAnimations().filter((a) => a.effect.pseudoElement?.includes('jt-stage')); all.forEach((a) => { a.pause(); a.currentTime = a.effect.getComputedTiming().duration * ${share}; });
    const look = (s) => { const c = getComputedStyle(document.documentElement, '::view-transition-' + s + '(jt-stage)'); return { t: c.transform, o: +c.opacity, clip: c.clipPath, f: c.filter, z: c.zIndex, name: c.animationName }; }; return { old: look('old'), new: look('new') }; })()`);
};
const play = () => page.evaluate('document.getAnimations().forEach((a) => a.play())');
const settle = async () => { for (let i = 0; i < 80 && (await state())[2]; i += 1) await sleep(40); };

test('the catalog names every change, and the page offers the twelve', needs, async () => {
  const code = readFileSync(join(dir, 'transitions.js'), 'utf8'), css = readFileSync(join(dir, 'transitions.css'), 'utf8');
  const guide = readFileSync(new URL('../skills/joedesign/references/effect-catalog.md', import.meta.url), 'utf8');
  for (const [, n] of code.matchAll(/^export (?:async )?(?:function|const) (\w+)/gm)) assert.match(guide, new RegExp(`\`${n}[\`(]`), n);
  assert.deepEqual(await page.evaluate(`import('/transitions.js').then((m) => m.SCREEN_CHANGES)`), NINE);
  for (const n of NINE) { assert.ok(guide.includes(`\`${n}\``), `${n} is not in the guide`); assert.ok(css.includes(`[data-jt="${n}"]`), n); }
  assert.equal(await page.evaluate(`document.querySelectorAll('#list button').length`), 12);
});

for (const name of NINE) test(`${name}: moves half way, ends on the other screen, comes back, leaves nothing behind`, needs, async () => {
  const button = `#list [data-k="${name}"]`;
  await tap(page, button); const mid = await hold(0.4); await sleep(100); await shot(`t-${name}`, page);
  assert.deepEqual((await state()).slice(0, 5), [true, false, name, false, 'jt-stage']);
  const rest = (s) => s.t === 'none' && s.o === 1 && s.clip === 'none' && s.f === 'none';
  assert.ok(!rest(mid.old) || !rest(mid.new), JSON.stringify(mid));
  await play(); await settle(); assert.deepEqual(await state(), [true, false, '', false, '', 0]);
  await tap(page, button); const back = await hold(0.4); await sleep(100); await shot(`t-${name}-back`, page);
  assert.equal((await state())[3], true);
  if (!['fade', 'dissolve'].includes(name)) assert.notDeepEqual(back, mid, 'going back looks the same as going on');
  await play(); await settle(); assert.deepEqual(await state(), [false, true, '', false, '', 0]);
});

test('push and slide differ: push moves both screens, slide leaves the old one in place', needs, async () => {
  const x = (m) => (m === 'none' ? 0 : +m.match(/[^(,\s]+/g)[5]); const out = {};
  for (const n of ['push', 'slide']) { await tap(page, `#list [data-k="${n}"]`); out[n] = await hold(0.4); await play(); await settle(); await tap(page, `#list [data-k="${n}"]`); await sleep(60); await settle(); }
  const w = (await box(page, '#stage')).w;
  assert.ok(x(out.push.old.t) < -20 && Math.abs(x(out.push.new.t) - x(out.push.old.t) - w) < 1, JSON.stringify(out.push)); // edge to edge, no gap
  assert.equal(x(out.slide.old.t), 0); assert.ok(x(out.slide.new.t) > 0); assert.notEqual(out.slide.old.f, 'none');
});

test('reveal opens from the pressed place and reaches the far corner', needs, async () => {
  await tap(page, '#list [data-k="reveal"]'); const m = await hold(0.999); const s = await box(page, '#stage'), b = await box(page, '#plus').catch(() => null);
  const [r, x, y] = m.new.clip.match(/[\d.]+/g).map(Number);
  assert.ok(x > s.w * 0.7 && y > s.h * 0.7, m.new.clip); assert.ok(r >= Math.hypot(x, y) - 8, m.new.clip); assert.ok(b);
  await play(); await settle();
  // back: the button is hidden by now; the circle still closes into the same place, over a whole screen
  await tap(page, '#list [data-k="reveal"]'); const c = await hold(0.5); assert.equal(c.new.clip, 'none');
  const q = c.old.clip.match(/[\d.]+/g).map(Number); assert.ok(Math.abs(q[1] - x) < 1 && Math.abs(q[2] - y) < 1, `${c.old.clip} / ${m.new.clip}`); assert.equal(c.old.z, '1');
  await play(); await settle();
});

test('zoom never goes dark: the inner screen is solid all the way', needs, async () => {
  await tap(page, '#list [data-k="zoom"]'); const a = await hold(0.5); await play(); await settle();
  await tap(page, '#list [data-k="zoom"]'); const b = await hold(0.5); await play(); await settle();
  assert.deepEqual([a.new.o, a.old.z, b.old.o], [1, '1', 1]);
});

test('the screen that left stays gone until the pictures are taken down (no flash of it at the end)', needs, async () => {
  // both screens have ended, the group is held: this is the frame between the last movement and the clean-up
  const ended = () => page.evaluate(`(() => { document.getAnimations().forEach((a) => (/-(old|new)\\(jt-stage/.test(a.effect.pseudoElement ?? '') ? a.finish() : a.pause()));
    const c = getComputedStyle(document.documentElement, '::view-transition-old(jt-stage)'); return { t: c.transform, o: +c.opacity, clip: c.clipPath, fill: c.animationFillMode }; })()`);
  for (const n of ['slide', 'zoom', 'reveal']) for (const back of [false, true]) {
    await tap(page, `#list [data-k="${n}"]`); await hold(0.5); const e = await ended(); await play(); await settle();
    assert.equal(e.fill, 'both', n);
    if (n === 'slide' && back) assert.notEqual(e.t, 'none', JSON.stringify(e));
    if (n === 'zoom' && !back) assert.equal(e.o, 0, JSON.stringify(e));
    if (n === 'reveal' && back) assert.match(e.clip, /^circle\(0px/, JSON.stringify(e));
  }
});

test('a new press wins at once: the last one decides and nothing is left over', needs, async () => {
  await tap(page, '#list [data-k="cube"]'); await sleep(120); await tap(page, '#list [data-k="push"]'); await sleep(120); await tap(page, '#list [data-k="reveal"]');
  await sleep(200); assert.equal((await state())[2], 'reveal'); await settle();
  assert.deepEqual(await state(), [true, false, '', false, '', 0]);
  await tap(page, '#list [data-k="fade"]'); await sleep(60); await settle(); assert.deepEqual((await state()).slice(0, 2), [false, true]);
});

test('a change that fails puts the page back in order; an unknown name says the choices', needs, async () => {
  const r = await page.evaluate(`import('/transitions.js').then(async ({ changeScreen }) => { const out = []; for (const f of [() => changeScreen('push', () => { throw new Error('boom'); }), () => changeScreen('spin', () => {})]) await f().catch((e) => out.push(e.message)); return [...out, document.documentElement.dataset.jt ?? '', document.documentElement.style.length, document.documentElement.style.viewTransitionName]; })`);
  assert.equal(r[0], 'boom'); assert.match(r[1], /fade, dissolve/); assert.deepEqual(r.slice(2), ['', 0, '']);
});

test('shared picture, sheet and morph use the pieces that already exist', needs, async () => {
  await show(page, '#list [data-k="morph()"]'); // the last rows are below the fold
  await tap(page, '#list [data-k="morph()"]'); await sleep(200); await shot('t-shared', page); await sleep(900); assert.deepEqual((await state()).slice(0, 2), [true, false]);
  await tap(page, '#list [data-k="morph()"]'); await sleep(1100);
  await tap(page, '#list [data-k="expandDialog()"]'); await sleep(200); await shot('t-morph', page); await sleep(900); assert.equal(await page.evaluate(`document.querySelector('#memo').hidden`), false);
  await tap(page, '#list [data-k="sheet()"]'); await sleep(700); await shot('t-sheet', page); assert.equal(await page.evaluate(`document.querySelector('#sheet').open`), true);
  await page.evaluate(`document.querySelector('#sheet [data-close]').click()`); await sleep(700); assert.equal(await page.evaluate(`document.querySelector('#sheet').open`), false);
});

test('reduced motion changes at once; the phone page does not scroll sideways', needs, async () => {
  const p = await open('gallery-transitions', { reduce: true });
  for (const n of NINE) { const before = (await state(p))[0]; await p.evaluate(`document.querySelector('#list [data-k="${n}"]').click()`); await sleep(20); assert.notEqual((await state(p))[0], before, n); assert.equal(await p.evaluate('document.getAnimations().length'), 0, n); }
  p.close(); const q = await open('gallery-transitions', { width: 390, height: 844 }); await shot('phone-transitions', q);
  assert.equal(await q.evaluate('document.documentElement.scrollWidth <= innerWidth'), true); assert.deepEqual(q.errors, []); q.close(); assert.deepEqual(page.errors, []);
});

// opens its own page, and a page behind another gets no frames: keep it last
test('the whole page can be the stage', needs, async () => {
  const p = await open('gallery-transitions');
  const r = await p.evaluate(`import('/transitions.js').then(async ({ changeScreen }) => { const done = changeScreen('wipe', () => { document.body.style.background = 'red'; }); await new Promise((f) => setTimeout(f, 200)); const seen = document.getAnimations().map((a) => a.effect.pseudoElement); await done; return [seen.includes('::view-transition-new(jt-stage)'), document.documentElement.style.length, document.documentElement.dataset.jt ?? '']; })`);
  assert.deepEqual(r, [true, 0, '']); p.close();
});
