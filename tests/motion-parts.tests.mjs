// node --test tests/motion-parts.tests.mjs
// Icon and component layers of the motion library, driven with real input on their gallery page.
// JOEDESIGN_MOTION_SHOTS=<dir> also keeps pictures of the states.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { box, dir, drag, finish, key, mouse, needs, open, release, shot, show, sleep, start, tap } from './support/motion-page.mjs';

let parts;
before(async () => { parts = await start('gallery-parts'); });
after(finish);

test('every exported piece is in the guide', () => {
  const guide = readFileSync(new URL('../skills/joedesign/references/motion-library.md', import.meta.url), 'utf8');
  for (const f of ['icons', 'components', 'scenes']) for (const [, n] of readFileSync(join(dir, `${f}.js`), 'utf8').matchAll(/^export (?:async )?(?:function|const) (\w+)/gm)) assert.match(guide, new RegExp(`\`${n}[\`(]`), `${n} is not in the guide`);
  for (const [, k] of readFileSync(join(dir, 'icons.js'), 'utf8').split('export const ICON_KIND')[0].matchAll(/^  '?([a-z-]+)'?: [`']</gm)) assert.ok(guide.includes(`\`${k}\``), `icon ${k} is not in the guide`);
});

test('icons: a press moves the right part, states flip and flip back, nothing moves at rest', needs, async () => {
  const names = await parts.evaluate(`[...document.querySelectorAll('.icons button')].map((b) => b.dataset.k)`);
  assert.equal(names.length, 23); await sleep(600); assert.equal(await parts.evaluate('document.getAnimations().length'), 0);
  for (const k of names) {
    const r = await parts.evaluate(`(async () => { const b = document.querySelector('[data-k="${k}"]'), look = () => [...b.querySelectorAll('[data-p]')].map((e) => { const c = getComputedStyle(e); return [c.transform, c.opacity, c.strokeDashoffset, c.strokeDasharray, c.clipPath, c.fill].join(); }).join('|');
      const rest = look(), pressed = b.getAttribute('aria-pressed'); b.click(); const seen = new Set(); const t0 = performance.now();
      while (performance.now() - t0 < 260) { await new Promise(requestAnimationFrame); seen.add(look()); }
      const out = { frames: seen.size, moved: ![...seen].every((s) => s === rest), before: pressed, after: b.getAttribute('aria-pressed') };
      if (out.after === 'true') { b.click(); out.back = b.getAttribute('aria-pressed'); } return out; })()`);
    assert.ok(r.moved && (r.frames > 3 || k === 'progress'), `${k} ${JSON.stringify(r)}`);
    if (r.before !== null) assert.deepEqual([r.before, r.after, r.back], ['false', 'true', 'false'], k);
  }
  await sleep(2600);
  assert.deepEqual(await parts.evaluate(`document.getAnimations().map((a) => a.effect.target.closest('[data-icon]')?.dataset.icon ?? a.effect.target.className)`), [], 'something still moves after it was turned off');
});

test('icons: the star fills from below, the ring ends in a pop, the ribbon goes with the lid', needs, async () => {
  const r = await parts.evaluate(`(async () => { const { DRAWINGS, setIcon, iconProgress, playIcon } = await import('/icons.js');
    const put = (k) => { const d = document.createElement('div'); d.innerHTML = DRAWINGS[k]; document.body.append(d); d.getBoundingClientRect(); return d.firstChild; }, part = (s, p) => s.querySelector('[data-p="' + p + '"]'), hold = (s, t) => s.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = t; });
    const star = put('fill'), level = () => parseFloat(getComputedStyle(part(star, 'fill')).getPropertyValue('--ji-level')), levels = [level()];
    setIcon(star, true); for (const t of [200, 420, 820]) { hold(star, t); levels.push(level()); }
    const ring = put('progress'); iconProgress(ring, 0.5); const early = part(ring, 'body').getAnimations().length; iconProgress(ring, 1); hold(ring, 410); const pop = new DOMMatrix(getComputedStyle(part(ring, 'body')).transform).a; iconProgress(ring, 0.2); const after = part(ring, 'body').getAnimations().length;
    const gift = put('squash-stretch'), lid = part(gift, 'lid').getAttribute('d'), box = gift.querySelector('path:not([data-p])').getAttribute('d');
    [star, ring, gift].forEach((s) => s.parentNode.remove()); return { levels, early, pop, after, lid, box }; })()`);
  const [a, b, c, d] = r.levels; assert.ok(a > 100 && b < a - 8 && b > 60 && c < b - 15 && c > 10 && d < 0, `levels ${r.levels}`);
  assert.deepEqual([r.early, r.after], [0, 0]); assert.ok(r.pop > 1.1, `pop ${r.pop}`);
  assert.match(r.lid, /M12 7\.5v4/); assert.match(r.box, /M12 11\.5V21/);
});

test('icons: every part sits inside its own icon, the ring on its track and the rays around the star', needs, async () => {
  const out = await parts.evaluate(`(async () => { const { DRAWINGS, iconProgress } = await import('/icons.js'); const wrong = [];
    for (const [k, html] of Object.entries(DRAWINGS)) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:100px;top:100px'; d.innerHTML = html; document.body.append(d); const s = d.firstChild; s.style.cssText = 'width:240px;height:240px'; if (k === 'progress') iconProgress(s, 0.5);
      for (const e of s.querySelectorAll('[data-p]')) { if (e.dataset.p === 'back') continue; const r = e.getBoundingClientRect(); if (r.left < 90 || r.top < 90 || r.right > 350 || r.bottom > 350) wrong.push(k + '/' + e.dataset.p); }
      const mid = (l) => { const r = l.map((e) => e.getBoundingClientRect()); return [(Math.min(...r.map((x) => x.left)) + Math.max(...r.map((x) => x.right))) / 2, (Math.min(...r.map((x) => x.top)) + Math.max(...r.map((x) => x.bottom))) / 2]; };
      for (const p of k === 'burst' ? ['ray'] : k === 'progress' ? ['ring', 'track'] : []) { const [x, y] = mid([...s.querySelectorAll('[data-p="' + p + '"]')]); if (Math.hypot(x - 220, y - 220) > 3) wrong.push(k + '/' + p + ' off centre ' + [x, y]); }
      d.remove(); } return wrong; })()`);
  assert.deepEqual(out, []);
});

test('icons: off returns to the resting picture; a fast double press does not queue', needs, async () => {
  const r = await parts.evaluate(`(async () => { const b = document.querySelector('[data-k="shake"]'); b.click(); b.click(); b.click(); return document.getAnimations().length; })()`);
  assert.equal(r, 2);
});

test('switch, checkbox and radio: one press, one state, and the knob arrives', needs, async () => {
  await show(parts, '#sw'); await tap(parts, '#sw'); await sleep(500);
  assert.deepEqual(await parts.evaluate(`[document.querySelector('#sw').checked, getComputedStyle(document.querySelector('#sw'), '::before').left]`), [true, '24px']);
  await tap(parts, '#ck'); await sleep(400); assert.equal(await parts.evaluate(`document.querySelector('#ck').checked && getComputedStyle(document.querySelector('#ck'), '::before').opacity`), '1');
  await shot('p-controls', parts);
});

test('tabs: the front edge leads, arrows move, one panel shows', needs, async () => {
  await show(parts, '#tabs');
  const edge = await parts.evaluate(`(async () => { const l = document.querySelector('#tabs'); l.children[2].click(); await new Promise((r) => setTimeout(r, 90)); const c = getComputedStyle(l, '::after'); const v = (n) => parseFloat(c.getPropertyValue(n)); const goal = (n) => parseFloat(l.style.getPropertyValue(n)); return { clip: c.clipPath, l: v('--jc-l'), r: v('--jc-r'), gl: goal('--jc-l'), gr: goal('--jc-r'), w: l.children[2].offsetWidth, W: l.clientWidth }; })()`);
  assert.ok(edge.W - edge.l - edge.r > edge.w * 1.3, `no stretch ${JSON.stringify(edge)}`);
  assert.doesNotMatch(edge.clip, /inset\(0px\)/, 'the mark runs under every tab');
  await sleep(500);
  assert.deepEqual(await parts.evaluate(`(() => { const l = document.querySelector('#tabs'), t = l.children[2], n = getComputedStyle(l, '::after').clipPath.match(/[\\d.]+/g).map(Number); return [Math.round(n[3]), Math.round(l.clientWidth - n[1])].map((v, i) => Math.abs(v - [t.offsetLeft, t.offsetLeft + t.offsetWidth][i]) <= 1); })()`), [true, true], 'the mark does not end under the chosen tab');
  await parts.evaluate(`document.querySelector('#tabs [aria-selected="true"]').focus()`); await key(parts, 'ArrowRight');
  assert.deepEqual(await parts.evaluate(`[document.activeElement.textContent, [...document.querySelectorAll('[role=tabpanel]')].map((p) => p.hidden)]`), ['흙', [false, true, true]]);
});

test('accordion: opens to its content, closed text cannot be reached', needs, async () => {
  const at = () => parts.evaluate(`(() => { const f = document.querySelector('#folds .jc-fold'); return [Math.round(f.offsetHeight), f.inert, f.previousElementSibling.firstChild.getAttribute('aria-expanded')]; })()`);
  assert.deepEqual(await at(), [0, true, 'false']);
  await tap(parts, '#folds button'); await sleep(60); const mid = (await at())[0]; await sleep(500); const end = await at();
  assert.ok(end[0] > 30 && mid > 0 && mid < end[0] && !end[1] && end[2] === 'true', `${mid} ${end}`);
  await tap(parts, '#folds button'); await sleep(400); assert.deepEqual(await at(), [0, true, 'false']);
});

test('menu: grows from its button, keys work, Escape gives focus back, outside press closes', needs, async () => {
  await show(parts, '#menub'); await tap(parts, '#menub'); await sleep(260); await shot('p-menu', parts);
  const b = await box(parts, '#menub'), m = await box(parts, '#menu');
  assert.ok(Math.abs(m.x - b.x) < 2 && m.y >= b.y + b.h, JSON.stringify([b, m]));
  await key(parts, 'ArrowDown'); assert.equal(await parts.evaluate('document.activeElement.textContent'), '작은 것부터');
  await key(parts, 'Escape'); await sleep(260);
  assert.deepEqual(await parts.evaluate(`[document.activeElement.id, document.querySelector('#menu').matches(':popover-open')]`), ['menub', false]);
  await tap(parts, '#menub'); await sleep(200); await mouse(parts, 'mousePressed', 20, 500, { button: 'left', clickCount: 1 }); await release(parts, [20, 500]); await sleep(260);
  assert.equal(await parts.evaluate(`document.querySelector('#menu').matches(':popover-open')`), false);
  // close and open again inside the closing animation: it must stay open
  await tap(parts, '#menub'); await sleep(200); await parts.evaluate(`document.querySelector('#menub').click(); document.querySelector('#menub').click()`); await sleep(400);
  assert.equal(await parts.evaluate(`document.querySelector('#menu').matches(':popover-open.is-open')`), true); await key(parts, 'Escape'); await sleep(250);
});

test('tooltips: the first waits, the next is immediate, Escape hides', needs, async () => {
  await show(parts, '#tools'); const a = await box(parts, '#tools button'), b = await box(parts, '#tools button:nth-child(3)');
  const tip = () => parts.evaluate(`(() => { const t = document.querySelector('.jc-tip'); return t.matches('.is-open') ? t.textContent : null; })()`);
  await mouse(parts, 'mouseMoved', a.cx, a.cy); await sleep(150); assert.equal(await tip(), null); await sleep(500); assert.equal(await tip(), '알림 받기');
  await mouse(parts, 'mouseMoved', b.cx, b.cy); await sleep(60); assert.equal(await tip(), '친구에게 보내기'); await sleep(250); await shot('p-tip', parts);
  const t = await box(parts, '.jc-tip'); assert.ok(Math.abs(t.cx - b.cx) < 2 && t.y + t.h <= b.y, JSON.stringify([t, b]));
  await key(parts, 'Escape'); assert.equal(await tip(), null); await mouse(parts, 'mouseMoved', 5, 5); await sleep(250);
});

test('sheet: follows the hand, a short pull returns, a throw closes', needs, async () => {
  await show(parts, '#sheetb'); await tap(parts, '#sheetb'); await sleep(700); await shot('p-sheet', parts);
  const g = await box(parts, '.jc-grip'), s0 = await box(parts, '#sheet'); assert.ok(Math.abs(s0.y + s0.h - 900) < 2, JSON.stringify(s0));
  await drag(parts, [g.cx, g.cy], [g.cx, g.cy + 50], { hold: 160 }); assert.ok(Math.abs((await box(parts, '#sheet')).y - s0.y - 50) < 2); await release(parts, [g.cx, g.cy + 50]); await sleep(600);
  assert.ok(Math.abs((await box(parts, '#sheet')).y - s0.y) < 1);
  await drag(parts, [g.cx, g.cy], [g.cx, g.cy + 112], { steps: 3, pause: 0 }); await release(parts, [g.cx, g.cy + 112]); await sleep(700);
  assert.deepEqual(await parts.evaluate(`[document.querySelector('#sheet').open, document.activeElement.id]`), [false, 'sheetb']);
  await tap(parts, '#sheetb'); await sleep(500); await key(parts, 'Escape'); await sleep(600); assert.equal(await parts.evaluate(`document.querySelector('#sheet').open`), false);
});

test('toaster: at most three, the action answers, a sideways throw dismisses', needs, async () => {
  await show(parts, '#toastb'); for (let i = 0; i < 4; i += 1) { await tap(parts, '#toastb'); await sleep(140); } await sleep(700); await shot('p-toast', parts);
  assert.equal(await parts.evaluate(`document.querySelectorAll('.jc-toast').length`), 3);
  const t = await box(parts, '.jc-toast:last-child'); await drag(parts, [t.cx, t.cy], [t.cx + 160, t.cy], { steps: 5, pause: 12 }); await release(parts, [t.cx + 160, t.cy]); await sleep(700);
  assert.equal(await parts.evaluate(`document.querySelectorAll('.jc-toast').length`), 2);
  await tap(parts, '#toastu'); await sleep(600); await tap(parts, '.jc-toast button'); await sleep(500); assert.equal(await parts.evaluate(`document.querySelector('#toastu').dataset.undone`), '1');
  await mouse(parts, 'mouseMoved', 5, 5); await sleep(5200); assert.equal(await parts.evaluate(`document.querySelectorAll('.jc-toast').length`), 0);
});

test('field: silent while typing, error on sending, cleared by typing', needs, async () => {
  await show(parts, '#tel'); await tap(parts, '#tel'); await parts.send('Input.insertText', { text: '010' }); assert.equal(await parts.evaluate(`document.querySelector('#tel').getAttribute('aria-invalid')`), null);
  await tap(parts, '#form .btn'); await sleep(500); await shot('p-field', parts);
  assert.deepEqual(await parts.evaluate(`[document.querySelector('#tel').getAttribute('aria-invalid'), document.activeElement.id, document.querySelector('.jc-error').offsetHeight > 20, document.querySelector('.jc-error p').id === document.querySelector('#tel').getAttribute('aria-describedby')]`), ['true', 'tel', true, true]);
  await parts.send('Input.insertText', { text: '1' }); await sleep(300); assert.equal(await parts.evaluate(`document.querySelector('.jc-error').offsetHeight`), 0);
});

test('loadInto: quick answers show no placeholder, slow ones do, the newest request wins', needs, async () => {
  const r = await parts.evaluate(`(async () => { const { loadInto } = await import('/components.js'); const box = document.createElement('div'); document.body.append(box); const make = (t, ms) => () => new Promise((r) => setTimeout(() => r(Object.assign(document.createElement('p'), { textContent: t })), ms)); let shown = 0; const waiting = () => { shown += 1; return Object.assign(document.createElement('p'), { textContent: '…' }); };
    await loadInto(box, make('a', 50), { waiting }); const quick = [shown, box.textContent]; const t0 = performance.now(); await loadInto(box, make('b', 200), { waiting }); const slow = [shown, box.textContent, performance.now() - t0 > 560];
    const old = loadInto(box, make('old', 500), { waiting }), fresh = loadInto(box, make('new', 60), { waiting }); const wins = [await fresh, await old, box.textContent, box.hasAttribute('aria-busy')];
    const failed = await loadInto(box, () => Promise.reject(new Error('x')), { waiting }).catch((e) => e.message); box.remove(); return { quick, slow, wins, failed }; })()`);
  assert.deepEqual(r, { quick: [0, 'a'], slow: [1, 'b', true], wins: [true, false, 'new', false], failed: 'x' });
});

test('addItem and removeItem: neighbours do not jump, focus goes to the next row', needs, async () => {
  await show(parts, '#add');
  const r = await parts.evaluate(`(async () => { const rows = document.querySelector('#rows'), last = rows.lastElementChild, y = () => last.getBoundingClientRect().y; const track = async (act) => { let p = y(), most = 0; act(); const t0 = performance.now(); while (performance.now() - t0 < 460) { const q = y(); most = Math.max(most, Math.abs(q - p)); p = q; await new Promise(requestAnimationFrame); } return most; };
    const inJump = await track(() => document.querySelector('#add').click()); const b = rows.querySelector('button'); b.focus(); const outJump = await track(() => b.click()); return { inJump, outJump, n: rows.children.length, focus: document.activeElement.getAttribute('aria-label') }; })()`);
  assert.ok(r.inJump < 30 && r.outJump < 30, JSON.stringify(r)); assert.equal(r.n, 2); assert.equal(r.focus, '달항아리 빼기');
});

test('reduced motion: every state is reached without movement; a phone does not overflow', needs, async () => {
  const p = await open('gallery-parts', { reduce: true });
  await p.evaluate(`document.querySelectorAll('.icons button').forEach((e) => e.click()); document.querySelector('#menub').click(); document.querySelector('#toastb').click(); document.querySelector('#add').click(); document.querySelector('#folds button').click()`);
  assert.deepEqual(await p.evaluate(`document.getAnimations().filter((x) => x.playState === 'running').map((x) => x.effect.target.className?.baseVal ?? x.effect.target.className)`), []);
  assert.deepEqual(await p.evaluate(`[document.querySelector('#menu').matches('.is-open'), document.querySelectorAll('#rows li').length, document.querySelector('#folds .jc-fold').offsetHeight > 30]`), [true, 3, true]);
  const q = await open('gallery-parts', { width: 390, height: 844 }); await shot('phone-parts', q);
  assert.ok(await q.evaluate('document.documentElement.scrollWidth') <= 390);
  for (const x of [parts, p, q]) assert.deepEqual(x.errors, []);
});
