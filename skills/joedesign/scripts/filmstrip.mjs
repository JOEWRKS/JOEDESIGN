#!/usr/bin/env node
// Watch a motion: drive a gesture on a local page and keep what a person would see, frame by frame.
// Same browser launch as capture-cdp.mjs (Node 22+, installed Chrome or Edge, nothing to install).
//
//   node filmstrip.mjs --url http://localhost:5173/ --size 1440x900 --track ".hero canvas" --out <dir>
//        (--site <folder> in place of --url http://...: the script serves that folder on a free port; --url /path picks the page)
//        [--wheel 100x8 | --swipe 300x4 | --time 2000] [--interval 120] [--shots 8] [--name hero] [--settle 500]
//
//   --wheel DxN   N wheel notches of D px (a mouse wheel; a scrub can skip many frames per notch).
//   --swipe DxN   N finger swipes of D px (touch emulation; touch points moved and lifted, so the browser
//                 scrolls and flings as for a finger; interval defaults to 600 ms so each swipe settles).
//   --time MS     watches MS of time with no input (an opening motion, a loop). Samples start with the page itself, so a
//                 short hold before the motion is seen and `starts at` counts from navigation. With --settle or
//                 --scroll-to the watch starts after that wait instead (a loop further down the page).
//   --cold        no rehearsal: the first drawing in a new browser, as 2.1.1 read it.
//   --track SEL   the element that moves; read every animation frame: its box, transform, opacity, clip-path, filter,
//                 a video's currentTime, a canvas's pixels (sampled), `data-frame`
//
// Output in <out>: <name>-frames.json (one sample per animation frame), <name>-NN.png (viewport shots at
// even points of the gesture), <name>-sheet.png (those shots on one contact sheet, the thing to look
// at), and one summary line. The numbers say how the tracked element moved: on how many frames it
// changed while it was moving, the largest single-frame jump, the frame times. Frame times alone can
// read 16.7 ms on a scrub a person sees as stepping; the moved-on count and the sheet show it. The verdict word is a hint for the reader, who writes `seen:` from the
// sheet; it is not a pass.
// A new headless browser compiles its drawing code at the first motion and shows no frame for 200-300 ms there while the
// page itself keeps running (2.1.2; measured with and without screenshots). So the motion runs once unrecorded in the
// same browser, then is recorded. A frame gap in which the page's timers kept running is the browser's, not the page's:
// when it hides more than a third of the motion the reading is repeated (3 at most), then the verdict is
// `not observed`, neither even nor uneven. A gap in which the timers stopped too is the page blocking itself: uneven.
// What a visitor's first drawing costs on a real device is not measured here.
// Exit 0 even, 1 uneven (moved on fewer than half of the frames between its first and last change, or
// one frame carried more than a third of the travel), 2 usage or browser error, 3 not observed.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, openTarget, tiled } from './capture-cdp.mjs';
import { decodePng } from './sample-pixels.mjs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// with `wait` (installed before the page loads) it starts as soon as the element is there and has a box
export const SAMPLER_JS = (selector, wait = false) => `(() => {
  const start = () => {
  const el = document.querySelector(${JSON.stringify(selector)});
  if (!el${wait ? " || document.readyState === 'loading' || !el.getBoundingClientRect().width" : ''}) return false;
  const w = window.__joedesignFilm = { samples: [], run: true, beats: 0 };
  setInterval(() => { w.beats += 1; }, 4); // runs on while the page is not blocked, whether or not frames are drawn
  let canvasCtx = null;
  if (el instanceof HTMLCanvasElement) { try { canvasCtx = el.getContext('2d', { willReadFrequently: true }); } catch { canvasCtx = null; } }
  const read = () => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    let sig = '';
    if (el instanceof HTMLVideoElement) sig = 't' + el.currentTime.toFixed(3);
    else if (canvasCtx) { try { const d = canvasCtx.getImageData(0, 0, el.width, el.height).data; let h = 0;
      for (let i = 0; i < d.length; i += 4 * 997) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) >>> 0; sig = 'c' + h; } catch { sig = ''; } }
    return { t: performance.now(), x: r.left, y: r.top, w: r.width, h: r.height, tr: s.transform, op: s.opacity, cp: s.clipPath, fl: s.filter, sig, f: el.dataset.frame || '', b: w.beats };
  };
  const tick = () => { if (!w.run) return; w.samples.push(read()); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  return true;
  };
  ${wait ? 'const poll = () => { if (!start()) requestAnimationFrame(poll); }; poll(); return true;' : 'return start();'}
})()`;

// a clip-path or filter change is motion too (an inset shrinking, a blur easing): summed change of its numbers in px
function shapeShift(a, b) {
  if ((a || '') === (b || '')) return 0;
  const na = (a || '').match(/-?\d*\.?\d+/g) || [], nb = (b || '').match(/-?\d*\.?\d+/g) || [];
  if (na.length !== nb.length) return 1;
  return na.reduce((t, v, i) => t + Math.abs(Number(nb[i]) - Number(v)), 0);
}

function matrixShift(tr) {
  const m = /matrix(3d)?\(([^)]+)\)/.exec(tr || '');
  if (!m) return [0, 0];
  const v = m[2].split(',').map(Number);
  return m[1] ? [v[12], v[13]] : [v[4], v[5]];
}

// how the tracked element moved: per-frame displacement between consecutive samples
export function motionStats(samples) {
  const steps = [];
  for (let i = 1; i < samples.length; i += 1) {
    const a = samples[i - 1], b = samples[i];
    const [ax, ay] = matrixShift(a.tr), [bx, by] = matrixShift(b.tr);
    const move = Math.hypot((b.x + bx) - (a.x + ax), (b.y + by) - (a.y + ay)) + Math.abs(b.w - a.w) + Math.abs(b.h - a.h) +
      shapeShift(a.cp, b.cp) + shapeShift(a.fl, b.fl);
    const other = a.op !== b.op || a.sig !== b.sig || a.f !== b.f;
    const dt = b.t - a.t;
    steps.push({ dt, move, changed: move > 0.01 || other, ran: b.b !== undefined && b.b - a.b >= dt / 16 });
  }
  const first = steps.findIndex((s) => s.changed);
  const last = steps.length - 1 - [...steps].reverse().findIndex((s) => s.changed);
  const dts = steps.map((s) => s.dt).sort((p, q) => p - q);
  const pct = (p) => (dts.length ? dts[Math.min(dts.length - 1, Math.floor(p * dts.length))] : 0);
  const frameTime = { median_ms: +pct(0.5).toFixed(1), p95_ms: +pct(0.95).toFixed(1) };
  if (first < 0) return { frames: steps.length, motion_frames: 0, moved_on: 0, still_while_moving: 0, travel_px: 0, largest_step_px: 0, largest_step_share: 0, frame_time: frameTime, verdict: 'no motion' };
  const window = steps.slice(first, last + 1);
  const moved = window.filter((s) => s.changed).length;
  const travel = window.reduce((t, s) => t + s.move, 0);
  const largest = Math.max(...window.map((s) => s.move));
  const share = travel > 0 ? largest / travel : 0;
  // frame gaps with the page still running: the browser drew nothing, so what a person would see there is unknown
  const span = window.reduce((t, s) => t + s.dt, 0);
  const gaps = window.filter((s) => s.ran && s.dt > Math.max(50, 4 * pct(0.5)));
  const hidden = gaps.length ? Math.max(gaps.reduce((t, s) => t + s.dt, 0) / span, travel > 0 ? gaps.reduce((t, s) => t + s.move, 0) / travel : 0) : 0;
  const blocked = window.some((s) => s.dt > Math.max(50, 4 * pct(0.5)) && !s.ran && travel > 0 && s.move / travel > 1 / 3 && samples[0].b !== undefined);
  const uneven = blocked || window.length >= 6 && (moved < window.length / 2 || share > 1 / 3);
  return { frames: steps.length, motion_frames: window.length, moved_on: moved, still_while_moving: window.length - moved,
    travel_px: +travel.toFixed(1), largest_step_px: +largest.toFixed(1), largest_step_share: +share.toFixed(3),
    starts_at_ms: Math.round(samples[first + 1].t), ends_at_ms: Math.round(samples[last + 1].t),
    frame_gaps: gaps.map((s) => Math.round(s.dt)), hidden_share: +hidden.toFixed(3),
    frame_time: frameTime, verdict: hidden > 1 / 3 ? 'not observed' : uneven ? 'uneven' : 'even' };
}

function sheetHtml(shots, title) {
  const cells = shots.map((s, i) => `<figure><img src="${pathToFileURL(s.file).href}"><figcaption>${i + 1}. ${s.label}</figcaption></figure>`).join('');
  return `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:12px system-ui;background:#fff}
h1{font-size:13px;margin:8px}main{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px}
img{width:100%;display:block;border:1px solid #ccc}figure{margin:0}</style><h1>${title}</h1><main>${cells}</main>`;
}

export async function film(options) {
  const target = await openTarget(options);
  try { return await filmAt(target.url, options); } finally { await target.close(); }
}

async function filmAt(url, options) {
  const out = path.resolve(options.out);
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch(options.executable);
  const [width, height] = options.size;
  const fromLoad = Boolean(options.time) && options.settle === undefined && !options.scrollTo;
  let shots = [];
  let samples = [];
  let stats = null;
  let readings = 0;
  let tiles = [];
  // one run of the motion in a new page of the same browser; `record` keeps the shots
  const run = async (record) => {
    shots = [];
    const page = await browser.page();
    try {
      await page.setup({ width, height, dpr: 1 });
      if (options.swipe) await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      if (fromLoad) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: SAMPLER_JS(options.track, true) });
      await page.goto(url.href, fromLoad ? 0 : options.settle ?? 500);
      if (options.scrollTo) { await page.evaluate(`window.scrollTo(0, ${options.scrollTo})`); await sleep(300); }
      if (fromLoad ? !(await page.evaluate(`!!document.querySelector(${JSON.stringify(options.track)})`)) : !(await page.evaluate(SAMPLER_JS(options.track)))) throw new Error(`no element for --track ${options.track}`);
      if (!fromLoad) await sleep(200);
      const shotEvery = Math.max(1, Math.round((options.time ? options.time / options.interval : options.notches) / options.shots));
      const steps = options.time ? Math.ceil(options.time / options.interval) : options.notches;
      for (let i = 0; i < steps; i += 1) {
        const t0 = Date.now();
        if (options.swipe) {
          // a finger swipe: touch points moved upward by delta px over ~240 ms, then lifted; the browser scrolls
          // and flings as it does for a finger (touch emulation on)
          const x = Math.round(width / 2), y0 = Math.round(height * 0.75), moves = 15;
          await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0, id: 1 }] });
          for (let k = 1; k <= moves; k += 1) {
            await page.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: Math.round(y0 - (options.delta * k) / moves), id: 1 }] });
            await sleep(16);
          }
          await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else if (!options.time) await page.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: width / 2, y: height / 2, deltaX: 0, deltaY: options.delta });
        const rest = options.interval - (Date.now() - t0);
        if (rest > 0) await sleep(rest);
        if (record && (i % shotEvery === 0 || i === steps - 1)) {
          const file = path.join(out, `${options.name}-${String(shots.length + 1).padStart(2, '0')}.png`);
          const at = Math.round(await page.evaluate('performance.now()'));
          await page.shot(file, { once: true });
          shots.push({ file, label: options.time ? `${at} ms` : `after ${options.swipe ? 'swipe' : 'notch'} ${i + 1}` });
        }
      }
      await sleep(900);
      if (record) {
        const tail = path.join(out, `${options.name}-${String(shots.length + 1).padStart(2, '0')}.png`);
        await page.shot(tail);
        shots.push({ file: tail, label: 'settled' });
      }
      samples = await page.evaluate('(() => { const w = window.__joedesignFilm; if (!w) return []; w.run = false; return w.samples; })()');
      if (samples.length < 2) throw new Error(`--track ${options.track} never had a box to watch`);
    } finally {
      page.close();
    }
  };
  try {
    if (!options.cold) await run(false);
    // a picture made of tiles (2.3.1, see tiled()) is looked for after the motion: the moment cannot be taken again
    do {
      await run(true);
      stats = motionStats(samples);
      readings += 1;
      tiles = shots.filter((s) => tiled(decodePng(fs.readFileSync(s.file))));
    } while ((stats.verdict === 'not observed' || tiles.length) && !options.cold && readings < 3);
    const sheetPage = await browser.page();
    try {
      const htmlFile = path.join(out, `${options.name}-sheet.html`);
      const title = `${options.name} ${width}x${height} ${options.time ? `${options.time} ms` : `${options.swipe ? 'swipe' : 'wheel'} ${options.delta}px x ${options.notches}`} — ${url.href}`;
      fs.writeFileSync(htmlFile, sheetHtml(shots, title));
      await sheetPage.setup({ width: 1200, height: 800, dpr: 1 });
      await sheetPage.goto(pathToFileURL(htmlFile).href, 300);
      await sheetPage.shot(path.join(out, `${options.name}-sheet.png`), { full: true });
    } finally {
      sheetPage.close();
    }
  } finally {
    await browser.close();
  }
  const rel = (f) => path.relative(process.cwd(), f).split(path.sep).join('/');
  const result = { url: url.href, ...(options.site ? { site: options.site } : {}), rehearsed: !options.cold, readings, size: `${width}x${height}`, track: options.track,
    gesture: options.time ? { time_ms: options.time } : options.swipe ? { swipe_px: options.delta, swipes: options.notches, interval_ms: options.interval } : { wheel_px: options.delta, notches: options.notches, interval_ms: options.interval },
    stats, sheet: rel(path.join(out, `${options.name}-sheet.png`)), shots: shots.map((s) => ({ path: rel(s.file), label: s.label })), ...(tiles.length ? { tiled: tiles.map((s) => rel(s.file)) } : {}) };
  fs.writeFileSync(path.join(out, `${options.name}-frames.json`), `${JSON.stringify({ ...result, samples }, null, 1)}\n`);
  return result;
}

function parseArgs(argv) {
  const o = { size: [1440, 900], delta: 100, notches: 8, interval: 120, time: 0, shots: 8, name: 'motion' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const v = () => { i += 1; if (i >= argv.length) throw new Error(`${a} needs a value`); return argv[i]; };
    if (a === '--url') o.url = v();
    else if (a === '--site') o.site = v();
    else if (a === '--cold') o.cold = true;
    else if (a === '--out') o.out = v();
    else if (a === '--size') { o.size = v().split('x').map(Number); if (o.size.length !== 2 || o.size.some((n) => !Number.isInteger(n) || n < 1)) throw new Error('--size is WxH'); }
    else if (a === '--track') o.track = v();
    else if (a === '--wheel') { const [d, n] = v().split('x').map(Number); if (!Number.isFinite(d) || !Number.isInteger(n) || n < 1) throw new Error('--wheel is DxN'); o.delta = d; o.notches = n; }
    else if (a === '--swipe') { const [d, n] = v().split('x').map(Number); if (!Number.isFinite(d) || !Number.isInteger(n) || n < 1) throw new Error('--swipe is DxN'); o.delta = d; o.notches = n; o.swipe = true; if (o.interval === 120) o.interval = 600; }
    else if (a === '--interval') o.interval = Number(v());
    else if (a === '--time') o.time = Number(v());
    else if (a === '--shots') o.shots = Number(v());
    else if (a === '--scroll-to') o.scrollTo = Number(v());
    else if (a === '--settle') o.settle = Number(v());
    else if (a === '--name') o.name = v();
    else if (a === '--browser') o.executable = v();
    else throw new Error(`unknown option ${a}`);
  }
  if (!(o.url || o.site) || !o.out || !o.track) throw new Error('--url (or --site), --out and --track are required');
  return o;
}

async function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) {
    process.stderr.write(`filmstrip: ${error.message}\nusage: node filmstrip.mjs (--url URL | --site FOLDER [--url /path]) --track SELECTOR --out DIR [--size 1440x900] ` +
      '[--wheel 100x8 | --swipe 300x4 | --time 2000] [--interval 120] [--shots 8] [--settle MS] [--scroll-to Y] [--cold] [--name motion] [--browser PATH]\n');
    return 2;
  }
  const r = await film(options);
  const s = r.stats;
  process.stdout.write(`${r.size} ${r.track}: moved on ${s.moved_on} of ${s.motion_frames} frames while moving ` +
    `(${s.still_while_moving} still), largest single-frame step ${s.largest_step_px}px = ${Math.round(s.largest_step_share * 100)}% of ${s.travel_px}px; ` +
    `frame time median ${s.frame_time.median_ms} ms, p95 ${s.frame_time.p95_ms} ms` +
    `${s.starts_at_ms !== undefined && options.time ? `; starts at ${s.starts_at_ms} ms, ends at ${s.ends_at_ms} ms after navigation` : ''} -> ${s.verdict}\n` +
    `${s.verdict === 'not observed' ? `the browser drew no frame for ${s.frame_gaps.join(' + ')} ms of the motion while the page kept running, in ${r.readings} reading(s): this says nothing about the motion; run again on an idle machine or watch a real browser\n` : ''}` +
    `${r.tiled ? `${r.tiled.length} picture(s) repeat their own top left part to the edge (${r.tiled.join(', ')}): unless the page looks so, the browser handed them over broken; run again\n` : ''}` +
    `look at ${r.sheet}, then write: motion watched ${options.name} | watched | ${r.size} x ${r.gesture.time_ms ? `${r.gesture.time_ms} ms` : `${options.swipe ? "swipe" : "wheel"} ${options.delta}px x ${options.notches}`} | rendered | ` +
    `seen: <how it moves> (sheet ${r.sheet}; moved on ${s.moved_on} of ${s.motion_frames} frames, largest step ${Math.round(s.largest_step_share * 100)}%, verdict ${s.verdict})\n`);
  return s.verdict === 'uneven' ? 1 : s.verdict === 'not observed' ? 3 : 0;
}

if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => {
    process.stderr.write(`filmstrip: ${error.message}\n`);
    process.exitCode = 2;
  });
}
