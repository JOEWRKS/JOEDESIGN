// Shared by the motion tests: one gallery page in its own browser, real pointer and key input.
// Each test file keeps its own browser, because a page behind another one gets no animation frames.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser, launch, serveSite } from '../../skills/joedesign/scripts/capture-cdp.mjs';

export const dir = fileURLToPath(new URL('../../skills/joedesign/assets/motion/', import.meta.url));
const shots = process.env.JOEDESIGN_MOTION_SHOTS;
let exe = null;
try { exe = findBrowser(); } catch { /* tests skip */ }
export const needs = { skip: !exe && 'no Chrome or Edge', timeout: 20000 };
export const sleep = (t) => new Promise((r) => setTimeout(r, t));

let browser, site;
export const start = async (name) => { if (!exe) return null; [browser, site] = await Promise.all([launch(exe), serveSite(dir)]); return open(name); };
export const finish = async () => { await browser?.close(); await site?.close(); };
export const open = async (name, options = {}) => {
  const p = await browser.page();
  await p.setup({ width: 1440, height: 900, ...options });
  await p.goto(`${site.origin}/${name}.html`, 400);
  assert.equal(await p.evaluate('document.documentElement.dataset.ready'), '1', p.errors.join('\n'));
  return p;
};
export const shot = async (name, p) => { if (shots) await p.shot(join(shots, `${name}.png`)); };
export const mouse = (p, type, x, y, more = {}) => p.send('Input.dispatchMouseEvent', { type, x, y, ...more });
export const key = async (p, k, code = k, n = { Escape: 27, Tab: 9, Home: 36, End: 35, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }[k]) => { for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: n }); };
export const box = (p, s) => p.evaluate(`(() => { const r = document.querySelector(${JSON.stringify(s)}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; })()`);
export const show = (p, s, block = 'center') => p.evaluate(`document.querySelector(${JSON.stringify(s)}).scrollIntoView({ block: '${block}', behavior: 'instant' })`).then(() => sleep(150));
export const drag = async (p, from, to, { steps = 8, pause = 16, hold = 0 } = {}) => {
  await mouse(p, 'mouseMoved', ...from); await mouse(p, 'mousePressed', ...from, { button: 'left', clickCount: 1 });
  for (let i = 1; i <= steps; i += 1) { await mouse(p, 'mouseMoved', from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps, { button: 'left', buttons: 1 }); await sleep(pause); }
  await sleep(hold);
};
export const release = (p, at) => mouse(p, 'mouseReleased', ...at, { button: 'left', clickCount: 1 });
export const tap = async (p, s) => { const b = await box(p, s); await mouse(p, 'mouseMoved', b.cx, b.cy); await mouse(p, 'mousePressed', b.cx, b.cy, { button: 'left', clickCount: 1 }); await release(p, [b.cx, b.cy]); };
