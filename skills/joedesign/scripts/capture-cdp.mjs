#!/usr/bin/env node
// Optional collector without Playwright: drives an installed Chrome or Edge over the
// DevTools protocol (Node 22+: global WebSocket and fetch; nothing to install).
//
// Two ways to run it:
//   collector  stdin JSON, stdout {captures, errors}: the same request and result as
//              capture.mjs (the runner's collector_command), used by capture.mjs itself when
//              no Playwright package is found
//   direct     node capture-cdp.mjs --url http://localhost:5173/ --sizes 1024x768,360x640
//                --out captures/ [--dpr 2] [--reduce-motion emulate|inject] [--dark]
//                [--settle 800] [--name home]
//              --site <folder> in place of a server: see serveSite below (--url is then the path, default /)
//              one full-page PNG per size and a summary JSON (stylesheets loaded, page errors)
//
// Browser: input.browser.executable, else CHROME_PATH, else the usual Chrome/Edge install
// paths. Headless, a fresh temporary profile, port 0 (never attaches to another debugger);
// JOEDESIGN_CDP_PORT=<port> fixes the port where the environment allows only named ports.
// Every script that launches a browser (page-audit, filmstrip, sample-pixels) uses it.
// Only a loopback preview (localhost, 127.0.0.1, [::1]) or a file: page is opened.
// Reduced motion: `emulate` sets the prefers-reduced-motion media feature (a real
// emulation); `inject` copies the page's own `prefers-reduced-motion: reduce` rules into a
// style element without the media condition, the substitute observation SKILL.md accepts,
// and its rendered lines are labelled `rendered (reduce injected)`.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { measureLayout } from './measure-layout.mjs';
import { decodePng } from './sample-pixels.mjs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// the page's own `prefers-reduced-motion: reduce` rules, appended without the media condition
// (shared with capture.mjs); returns {rules, unreadable} (cross-origin sheets cannot be read)
export const REDUCE_INJECT_JS = `(() => { let rules = 0, unreadable = 0; const text = [];
  const walk = (list) => { for (const r of list) {
    if (r.media && /prefers-reduced-motion\\s*:\\s*reduce/.test(r.conditionText || r.media.mediaText)) {
      for (const inner of r.cssRules) { text.push(inner.cssText); rules += 1; } }
    else if (r.cssRules) walk(r.cssRules); } };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch { unreadable += 1; } }
  const style = document.createElement('style'); style.dataset.joedesign = 'reduce-injected';
  style.textContent = text.join('\\n'); document.head.append(style); return {rules, unreadable}; })()`;

export function browserCandidates(env = process.env, platform = process.platform) {
  if (platform === 'win32') {
    const roots = [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean);
    return roots.flatMap((r) => [path.win32.join(r, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.win32.join(r, 'Microsoft', 'Edge', 'Application', 'msedge.exe')]);
  }
  if (platform === 'darwin') {
    return ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium'];
  }
  return ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium',
    '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge', '/usr/bin/microsoft-edge-stable', '/snap/bin/chromium'];
}

export function findBrowser(explicit, env = process.env) {
  if (explicit) {
    if (!fs.existsSync(explicit)) throw new Error(`browser executable not found: ${explicit}`);
    return explicit;
  }
  if (env.CHROME_PATH) {
    if (!fs.existsSync(env.CHROME_PATH)) throw new Error('CHROME_PATH does not name an existing file');
    return env.CHROME_PATH;
  }
  const found = browserCandidates(env).find((p) => fs.existsSync(p));
  if (!found) throw new Error('no Chrome or Edge found: set CHROME_PATH to a Chrome/Edge executable');
  return found;
}

export function allowedUrl(url) {
  const u = new URL(url);
  if (u.protocol === 'file:') return u;
  if (['http:', 'https:'].includes(u.protocol) && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname)) return u;
  throw new Error('Collector only operates an explicitly configured local preview');
}

const MIME = { html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', ico: 'image/x-icon', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf',
  mp4: 'video/mp4', webm: 'video/webm', wasm: 'application/wasm' };

// ports browsers and Node's fetch refuse to open (the fetch standard's list, from 1024 up). A system may hand one out for
// port 0: Windows can start its range at 1024 (2.3.0)
const REFUSED = new Set([1719, 1720, 1723, 2049, 3659, 4045, 4190, 5060, 5061, 6000, 6566, 6665, 6666, 6667, 6668, 6669, 6679, 6697, 10080]);
export const usablePort = (port) => !REFUSED.has(port);

// Serve one folder on 127.0.0.1 at a port the system picks, for as long as the script runs (2.1.2). A server on a
// port number chosen by hand can answer with another project's page: on Windows two `python -m http.server` can hold
// one port, and which of them answers is not defined. Own measuring scripts can import this too.
export async function serveSite(dir, { usable = usablePort } = {}) {
  const root = fs.realpathSync(path.resolve(dir));
  if (!fs.statSync(root).isDirectory()) throw new Error(`--site is not a folder: ${dir}`);
  const server = http.createServer((req, res) => {
    const end = (code, headers = {}) => { res.writeHead(code, headers); res.end(); };
    try {
      if (!['GET', 'HEAD'].includes(req.method)) return end(405);
      const asked = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      let file = path.join(root, asked);
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        if (!asked.endsWith('/')) return end(301, { location: `${encodeURI(asked)}/`.replace(/^\/+/, '/') });
        file = path.join(file, 'index.html');
      }
      if (!fs.existsSync(file)) return end(404);
      file = fs.realpathSync(file);
      if (path.relative(root, file).startsWith('..') || path.isAbsolute(path.relative(root, file))) return end(403);
      const size = fs.statSync(file).size;
      const headers = { 'content-type': MIME[path.extname(file).slice(1).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
      const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // video seeking
      const from = m ? Number(m[1]) : 0, to = m && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
      if (m && from > to) return end(416, { 'content-range': `bytes */${size}` });
      res.writeHead(m ? 206 : 200, { ...headers, 'content-length': size ? to - from + 1 : 0, ...(m ? { 'content-range': `bytes ${from}-${to}/${size}` } : {}) });
      if (req.method === 'HEAD' || !size) return res.end();
      return fs.createReadStream(file, { start: from, end: to }).on('error', () => res.destroy()).pipe(res);
    } catch { return res.headersSent ? res.destroy() : end(400); }
  });
  for (let left = 20; ; left -= 1) {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen({ port: 0, host: '127.0.0.1', exclusive: true }, () => { server.off('error', reject); resolve(); }); });
    if (usable(server.address().port)) break;
    await new Promise((resolve) => { server.close(resolve); });
    if (left <= 1) throw new Error('no port that a browser will open was free');
  }
  return { origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => { server.close(resolve); server.closeAllConnections(); }) };
}

// the page to open: --url as given, or a path (default /) inside the folder --site serves
export async function openTarget({ url, site }) {
  if (!site) return { url: allowedUrl(url), close: async () => {} };
  if (url && !/^\/(?!\/)/.test(url)) throw new Error('with --site, --url is a path inside that folder, such as /about.html');
  const served = await serveSite(site);
  return { url: new URL(url || '/', served.origin), close: served.close };
}

export function cdpPort(env = process.env) {
  const raw = env.JOEDESIGN_CDP_PORT;
  if (raw === undefined || raw === '') return 0;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > 65535) throw new Error(`JOEDESIGN_CDP_PORT is not a port number: ${raw}`);
  return n;
}

// Remove a folder whose files a process that just ended may still hold: try for up to `ms`, synchronously so that an
// exit handler can use it (rmSync's own maxRetries gave up at once on EPERM, Node 26 on Windows). Returns the last error.
export function removeFolder(dir, ms = 8000) {
  const end = Date.now() + ms;
  for (;;) {
    try { fs.rmSync(dir, { recursive: true, force: true }); return null; } catch (error) {
      if (Date.now() > end) return error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
  }
}

// End the processes whose command line names this run's own profile folder (a random name no other process carries).
function endProcessesNaming(name) {
  if (!/^joedesign-cdp-\d+-\w+$/.test(name)) return;
  if (process.platform === 'win32') {
    spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_Process | ' +
      `Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -like '*--user-data-dir=*${name}*' } | ` +
      'ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }'], { stdio: 'ignore', windowsHide: true, timeout: 30000 });
  } else spawnSync('pkill', ['-9', '-f', `user-data-dir=.*${name}`], { stdio: 'ignore' });
}

// Folders named joedesign-cdp-<pid>-* whose script is gone: it was killed from outside, or its browser was still letting
// go. Folders of a running script, and the older joedesign-cdp-* ones that name no pid, are left alone.
function sweepOrphans() {
  for (const name of fs.readdirSync(os.tmpdir())) {
    const pid = Number((/^joedesign-cdp-(\d+)-\w+$/.exec(name) || [])[1]);
    if (!pid || pid === process.pid) continue;
    try { process.kill(pid, 0); continue; } catch (error) { if (error.code !== 'ESRCH') continue; }
    const dir = path.join(os.tmpdir(), name);
    if (removeFolder(dir, 0)) { endProcessesNaming(name); removeFolder(dir, 3000); }
  }
}

// A folder of this script's own for everything a browser writes: remove() clears it, an early exit does too, and the
// next run clears what neither could.
export function browserHome() {
  sweepOrphans();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `joedesign-cdp-${process.pid}-`));
  const temp = path.join(dir, 'tmp');
  fs.mkdirSync(temp);
  let gone = false;
  const remove = () => {
    if (gone) return;
    gone = true;
    process.off('exit', remove);
    let error = removeFolder(dir, 2000);
    if (error) { // on a busy machine Chrome's child processes outlive it by seconds and hold the folder
      endProcessesNaming(path.basename(dir));
      error = removeFolder(dir, 5000);
    }
    if (error) process.stderr.write(`capture-cdp: could not remove the temporary browser folder ${dir} (${error.code || error.message}); the next run removes it\n`);
  };
  process.on('exit', remove);
  return { dir, env: { TMP: temp, TEMP: temp, TMPDIR: temp }, remove };
}

export async function launch(executable, requestedPort = cdpPort(), { usable = usablePort } = {}) {
  if (requestedPort && !usable(requestedPort)) throw new Error(`CDP port ${requestedPort} is one that browsers and Node refuse to open; choose another`);
  for (let left = 5; ; left -= 1) {
    const browser = await launchOnce(executable, requestedPort, usable);
    if (browser) return browser;
    if (left <= 1) throw new Error('browser did not start (every port it was given is one that Node refuses to open)');
  }
}

// null when the system gave the browser a port that cannot be opened: that browser is ended
async function launchOnce(executable, requestedPort, usable) {
  if (typeof WebSocket !== 'function') throw new Error('Node 22 or later is needed (global WebSocket)');
  const exe = findBrowser(executable);
  if (requestedPort) {
    // never attach to a debugger that is already listening on the fixed port
    const busy = await fetch(`http://127.0.0.1:${requestedPort}/json/version`).then(() => true, () => false);
    if (busy) throw new Error(`CDP port ${requestedPort} is already in use`);
  }
  // one folder holds the profile and the browser's own temporary files (2.1.3): Chrome otherwise unpacks component
  // downloads beside it as scoped_dir*, and a killed browser leaves them there for good
  const home = browserHome();
  const profile = home.dir;
  const proc = spawn(exe, ['--headless=new', `--remote-debugging-port=${requestedPort}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--disable-component-update', '--disable-background-networking', 'about:blank'],
  { stdio: 'ignore', env: { ...process.env, ...home.env } });
  let gone = false;
  const exited = new Promise((resolve) => { proc.once('exit', resolve); proc.once('error', resolve); });
  // end whatever still runs, the browser's child processes too, and remove the folder; a file may stay locked a moment
  const discard = () => {
    if (gone) return;
    gone = true;
    process.off('exit', discard);
    if (proc.pid && proc.exitCode === null && proc.signalCode === null) {
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
      else proc.kill('SIGKILL');
    }
    home.remove();
  };
  process.prependListener('exit', discard); // before home.remove(): a script that ends early still cleans up; one killed from outside cannot
  let port;
  for (let i = 0; i < 200 && !port; i += 1) {
    try {
      if (requestedPort) {
        // a fixed port: Chrome may not write DevToolsActivePort, so ask the port itself
        if ((await fetch(`http://127.0.0.1:${requestedPort}/json/version`)).ok) port = requestedPort;
      } else {
        port = Number(fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').trim().split(/\s+/)[0]);
      }
    } catch { /* not up yet */ }
    if (!port) await sleep(150);
  }
  if (!port) { discard(); throw new Error(requestedPort ? `browser did not start (port ${requestedPort} not answering)` : 'browser did not start (no DevToolsActivePort)'); }
  if (!usable(port)) { discard(); return null; }
  let version;
  // a browser left running here would keep the script alive for good
  try { version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch (e) { discard(); throw e; }
  return {
    product: version.Browser,
    async page() {
      const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
      return openPage(target.webSocketDebuggerUrl);
    },
    async close() {
      if (gone) return;
      // ask the browser to quit, so that it ends its own processes and lets go of its files; discard() ends it if it does not
      try {
        const ws = new WebSocket(version.webSocketDebuggerUrl);
        ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Browser.close' }));
        ws.onerror = () => {};
      } catch { /* discard() ends it */ }
      let timer;
      await Promise.race([exited, new Promise((resolve) => { timer = setTimeout(resolve, 5000); })]);
      clearTimeout(timer);
      discard();
    },
  };
}

const KEYS = { Tab: [9, ''], Enter: [13, '\r'], Escape: [27, ''], ' ': [32, ' '], Space: [32, ' '],
  Backspace: [8, ''], Delete: [46, ''], ArrowLeft: [37, ''], ArrowUp: [38, ''], ArrowRight: [39, ''],
  ArrowDown: [40, ''], Home: [36, ''], End: [35, ''], PageUp: [33, ''], PageDown: [34, ''] };

// Past this many device pixels a side Chrome always repeats the picture's start (measured at density 1 and 2, 2.3.1)
const LONGEST = 16384;

// Is this capture made of repeated tiles (2.3.1)? When the browser hands over a picture smaller than the one asked for
// (its window has not grown to the emulated size yet), Chrome fills the rest by repeating it from the top left. Then
// everything past the first tile equals the picture one tile earlier, across, down or both. Returns the tile size or
// null. What repeats must hold more than one plain line: an empty margin at both ends of a page is not a tile. A page
// that really repeats itself to its last pixel looks the same, so this is a reason to capture again, not a verdict.
export function tiled({ width, height, rgb }) {
  const rows = new Int32Array(height);
  const cols = new Int32Array(width);
  for (let y = 0, i = 0; y < height; y += 1) {
    let row = 0;
    for (let x = 0; x < width; x += 1, i += 3) {
      const pixel = (rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2];
      row = (Math.imul(row, 16777619) + pixel) | 0;
      cols[x] = (Math.imul(cols[x], 16777619) + pixel) | 0;
    }
    rows[y] = row;
  }
  // the shortest shift that maps the lines onto themselves (the failure function of Knuth, Morris and Pratt)
  const shift = (lines) => {
    const n = lines.length;
    const same = new Int32Array(n);
    for (let i = 1, k = 0; i < n; i += 1) {
      while (k && lines[i] !== lines[k]) k = same[k - 1];
      if (lines[i] === lines[k]) k += 1;
      same[i] = k;
    }
    const p = n - same[n - 1];
    for (let i = p + 1; i < n; i += 1) if (lines[i] !== lines[p]) return p;
    return n;
  };
  const tile = { width: shift(cols), height: shift(rows) };
  return tile.width < width || tile.height < height ? tile : null;
}

// Take a picture, and take it again while it is made of tiles: six tries, waiting longer each time. A page that itself
// repeats gives the same picture every time and keeps it.
export async function untiled(take, { tries = 6, wait = 100 } = {}) {
  let png = await take();
  for (let i = 1; i < tries && tiled(decodePng(png)); i += 1) {
    await sleep(wait * i);
    png = await take();
  }
  return png;
}

export async function openPage(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    } else if (msg.method) for (const l of [...listeners]) l(msg);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    id += 1;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  const errors = [];
  listeners.push((m) => {
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errors.push(`${d.text} ${d.exception?.description ?? ''}`.trim());
    }
  });
  let viewport = [1024, 768];
  let scale = 1;
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, timeout: 60000 });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const center = async (selector) => {
    const box = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null; el.scrollIntoView({block: 'center', inline: 'center'});
      const r = el.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height}; })()`);
    if (!box || !box.w || !box.h) throw new Error(`no visible element for ${selector}`);
    return box;
  };
  const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, ...extra });
  const page = {
    errors,
    send,
    // measure-layout.mjs calls page.evaluate(fn, arg)
    evaluate: (fn, arg) => evaluate(typeof fn === 'function' ? `(${fn})(${JSON.stringify(arg)})` : fn),
    async setup({ width, height, dpr = 1, theme = 'light', reduce = false, locale }) {
      viewport = [width, height];
      scale = dpr;
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: false });
      await send('Emulation.setEmulatedMedia', { features: [
        { name: 'prefers-color-scheme', value: theme === 'dark' ? 'dark' : 'light' },
        { name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] });
      if (locale) { try { await send('Emulation.setLocaleOverride', { locale }); } catch { /* unsupported locale */ } }
    },
    async goto(url, settle = 500) {
      const loaded = new Promise((resolve) => {
        const l = (m) => { if (m.method === 'Page.loadEventFired') { listeners.splice(listeners.indexOf(l), 1); resolve(); } };
        listeners.push(l);
      });
      const r = await send('Page.navigate', { url });
      if (r.errorText) throw new Error(`navigation failed: ${r.errorText}`);
      let timer; // cleared, or every script stays up for 30 s after its work
      await Promise.race([loaded, new Promise((resolve) => { timer = setTimeout(resolve, 30000); })]);
      clearTimeout(timer);
      await evaluate('document.fonts ? document.fonts.ready.then(() => true) : true');
      await sleep(settle);
    },
    url: () => evaluate('location.href'),
    stylesheets: () => evaluate(`[...document.styleSheets].map((s) => s.href || 'inline')`),
    // the page's own prefers-reduced-motion: reduce rules, applied without the media condition
    injectReduce: () => evaluate(REDUCE_INJECT_JS),
    async click(selector) {
      const { x, y } = await center(selector);
      await mouse('mouseMoved', x, y);
      await mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
      await mouse('mouseReleased', x, y, { button: 'left', clickCount: 1 });
    },
    async hover(selector) {
      const { x, y } = await center(selector);
      await mouse('mouseMoved', x, y);
    },
    async fill(selector, value) {
      await center(selector);
      await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.focus();
        if (typeof el.select === 'function') el.select(); })()`);
      await send('Input.insertText', { text: String(value) });
    },
    async press(key, selector) {
      if (selector) await evaluate(`document.querySelector(${JSON.stringify(selector)})?.focus()`);
      const [code, text] = KEYS[key] || [key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0, key.length === 1 ? key : ''];
      const base = { key: key === 'Space' ? ' ' : key, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code };
      await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...base, ...(text ? { text } : {}) });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
    },
    async wheel(dx, dy) {
      await mouse('mouseWheel', viewport[0] / 2, viewport[1] / 2, { deltaX: dx, deltaY: dy });
      await sleep(100);
    },
    // `once`: one try, for a moment of a motion that cannot be taken again; the caller checks it with tiled()
    async shot(file, { full = false, once = false } = {}) {
      let params = { format: 'png' };
      if (full) {
        const m = await send('Page.getLayoutMetrics');
        const size = m.cssContentSize || m.contentSize;
        const whole = [Math.max(Math.ceil(size.width), viewport[0]), Math.max(Math.ceil(size.height), viewport[1])];
        const [width, height] = whole.map((v) => Math.min(v, Math.floor(LONGEST / scale)));
        if (width < whole[0] || height < whole[1]) process.stderr.write(`capture: ${path.basename(file)} shows ${width}x${height} of a ${whole.join('x')} page (a picture holds ${LONGEST} device pixels a side)\n`);
        params = { ...params, captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale: 1 } };
      }
      const png = await untiled(async () => Buffer.from((await send('Page.captureScreenshot', params)).data, 'base64'), once ? { tries: 1 } : {});
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, png);
      return file;
    },
    state: (selector) => evaluate(`(() => { const all = [...document.querySelectorAll(${JSON.stringify(selector)})];
      const el = all[0]; const visible = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      return {count: all.length, visible: !!el && visible(el), text: el ? el.innerText : null,
        focused: !!el && el === document.activeElement}; })()`),
    focus: () => evaluate(`({tag: document.activeElement?.tagName, id: document.activeElement?.id,
      visible: document.activeElement?.matches(':focus-visible')})`),
    close: () => ws.close(),
    get scale() { return scale; },
  };
  return page;
}

const hash = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

// the capture.mjs contract: same request in, same {captures, errors} out
export async function collect(input) {
  const base = allowedUrl(input.browser.base_url);
  if (base.protocol === 'file:') throw new Error('Collector only operates an explicitly configured local preview');
  const out = path.resolve(input.output_dir);
  fs.mkdirSync(out, { recursive: true });
  const captures = [];
  const errors = [];
  const browser = await launch(input.browser.executable);
  try {
    for (const [index, target] of input.targets.entries()) {
      const probe = input.browser.probes?.[target.id];
      if (!probe || !Array.isArray(probe.assertions) || probe.assertions.length === 0) {
        errors.push({ target_id: target.id, error: 'State assertions required' });
        continue;
      }
      const url = new URL(target.route, base);
      if (url.origin !== base.origin) throw new Error('Target escapes configured preview origin');
      const page = await browser.page();
      const log = { target, requested_url: url.href, build_id: input.build_id, actions: [], assertions: [],
        console_errors: page.errors, frames: [], motion_observation: 'FRAME_SAMPLES_ONLY',
        driver: 'cdp', browser: browser.product, reduced_motion: probe.reduced_motion ? 'emulated' : 'no-preference' };
      const frame = async (suffix) => {
        const file = path.join(out, `${index}-${suffix}.png`);
        await page.shot(file);
        log.frames.push(file);
        return file;
      };
      try {
        await page.setup({ width: target.viewport[0], height: target.viewport[1], dpr: input.browser.device_scale_factor || 1,
          theme: target.theme, reduce: probe.reduced_motion === true, locale: target.locale });
        await page.goto(url.href, input.browser.settle_ms ?? 300);
        log.stylesheets = await page.stylesheets();
        if (probe.reduced_motion === 'inject') {
          log.reduced_motion = 'injected';
          log.reduce_injection = await page.injectReduce();
        }
        await frame('start');
        for (const [n, action] of (probe.actions || []).entries()) {
          if (action.type === 'click') await page.click(action.selector);
          else if (action.type === 'fill') await page.fill(action.selector, action.value);
          else if (action.type === 'press') await page.press(action.key, action.selector);
          else if (action.type === 'hover') await page.hover(action.selector);
          else if (action.type === 'scroll') await page.wheel(action.x || 0, action.y || 0);
          else if (action.type === 'wait') {
            if (!Number.isInteger(action.ms) || action.ms < 0 || action.ms > 10000) throw new Error('Invalid observation wait');
            await sleep(action.ms);
          } else throw new Error(`Unsupported action: ${action.type}`);
          await sleep(50);
          log.actions.push({ ...action, focus: await page.focus() });
          await frame(`action-${n}`);
        }
        for (const assertion of probe.assertions) {
          if (assertion.visible === undefined && assertion.text === undefined && assertion.count === undefined && assertion.focused === undefined) {
            throw new Error('Assertion needs visible, text, count or focused');
          }
          let state = await page.state(assertion.selector);
          if (assertion.visible !== undefined) {
            for (let t = 0; state.visible !== assertion.visible && t < 100; t += 1) {
              await sleep(100);
              state = await page.state(assertion.selector);
            }
            if (state.visible !== assertion.visible) throw new Error(`Visibility assertion failed: ${assertion.selector}`);
          }
          if (assertion.text !== undefined && !(state.text ?? '').includes(assertion.text)) {
            throw new Error(`Text assertion failed: ${assertion.selector}`);
          }
          if (assertion.count !== undefined && state.count !== assertion.count) throw new Error(`Count assertion failed: ${assertion.selector}`);
          if (assertion.focused !== undefined && state.focused !== assertion.focused) throw new Error(`Focus assertion failed: ${assertion.selector}`);
          log.assertions.push(assertion);
        }
        log.actual_url = await page.url();
        if (input.design) {
          log.design = { baseline_sha256: input.design.baseline_sha256, input_fingerprints: input.design.input_fingerprints,
            measurements: await measureLayout(page, input.design.checks.filter((c) => c.target_id === target.id)) };
        }
        if (new URL(log.actual_url).origin !== base.origin) throw new Error('Preview navigated outside configured origin');
        const screenshot = await frame('result');
        const full = path.join(out, `${index}-full.png`);
        await page.shot(full, { full: true });
        log.frames.push(full);
        log.frame_hashes = Object.fromEntries(log.frames.map((p) => [p, hash(p)]));
        const record = path.join(out, `${index}-observation.json`);
        fs.writeFileSync(record, JSON.stringify(log, null, 2));
        captures.push({ target_id: target.id, kind: 'render', path: screenshot, action: '',
          result: 'Configured state predicates observed', frames: log.frames });
        if (log.actions.some((a) => a.type !== 'wait')) {
          captures.push({ target_id: target.id, kind: 'interaction', path: record,
            action: JSON.stringify(log.actions), result: JSON.stringify(log.assertions), frames: log.frames });
        }
        captures.push({ target_id: target.id, kind: 'technical', path: record,
          action: 'browser diagnostics', result: JSON.stringify(log.console_errors), frames: [] });
      } catch (error) {
        errors.push({ target_id: target.id, error: String(error) });
        fs.writeFileSync(path.join(out, `${index}-failed.json`), JSON.stringify(log, null, 2));
      } finally {
        page.close();
      }
    }
  } finally {
    await browser.close();
  }
  return { captures, errors };
}

// direct: full-page captures of one page at several sizes
export async function tour(options) {
  const target = await openTarget(options);
  try { return await tourAt(target.url, options); } finally { await target.close(); }
}

async function tourAt(url, options) {
  const out = path.resolve(options.out);
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch(options.executable);
  const summary = { url: url.href, ...(options.site ? { site: options.site } : {}), browser: browser.product, dpr: options.dpr, theme: options.theme,
    reduced_motion: options.reduce || 'no-preference', captures: [] };
  try {
    for (const [width, height] of options.sizes) {
      const page = await browser.page();
      try {
        await page.setup({ width, height, dpr: options.dpr, theme: options.theme, reduce: options.reduce === 'emulate' });
        await page.goto(url.href, options.settle);
        const entry = { size: `${width}x${height}`, stylesheets: await page.stylesheets() };
        if (options.reduce === 'inject') entry.reduce_injection = await page.injectReduce();
        if (options.reduce) await page.evaluate('new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))');
        const file = path.join(out, `${options.name}-${width}x${height}${options.dpr !== 1 ? `@${options.dpr}x` : ''}` +
          `${options.reduce ? `-reduce-${options.reduce}` : ''}-full.png`);
        await page.shot(file, { full: true });
        entry.path = path.relative(process.cwd(), file).split(path.sep).join('/');
        entry.sha256 = hash(file);
        entry.page_errors = [...page.errors];
        if (options.probe) entry.probe = await page.evaluate(options.probe);
        summary.captures.push(entry);
      } finally {
        page.close();
      }
    }
  } finally {
    await browser.close();
  }
  return summary;
}

function parseArgs(argv) {
  const o = { sizes: [[1024, 768], [360, 640]], dpr: 1, theme: 'light', reduce: '', settle: 500, name: 'page' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const v = () => { i += 1; if (i >= argv.length) throw new Error(`${a} needs a value`); return argv[i]; };
    if (a === '--url') o.url = v();
    else if (a === '--site') o.site = v();
    else if (a === '--out') o.out = v();
    else if (a === '--sizes') {
      o.sizes = v().split(',').map((s) => s.split('x').map(Number));
      if (o.sizes.some((s) => s.length !== 2 || s.some((n) => !Number.isInteger(n) || n < 1))) throw new Error('--sizes is WxH,WxH');
    } else if (a === '--dpr') o.dpr = Number(v());
    else if (a === '--dark') o.theme = 'dark';
    else if (a === '--reduce-motion') {
      o.reduce = v();
      if (!['emulate', 'inject'].includes(o.reduce)) throw new Error('--reduce-motion is emulate or inject');
    } else if (a === '--settle') o.settle = Number(v());
    else if (a === '--name') o.name = v();
    else if (a === '--probe') o.probe = v();
    else if (a === '--browser') o.executable = v();
    else throw new Error(`unknown option ${a}`);
  }
  if (!(o.url || o.site) || !o.out) throw new Error('--url (or --site) and --out are required');
  return o;
}

async function main(argv) {
  if (argv.length) {
    let options;
    try { options = parseArgs(argv); } catch (error) {
      process.stderr.write(`capture-cdp: ${error.message}\nusage: node capture-cdp.mjs (--url URL | --site FOLDER [--url /path]) --out DIR ` +
        '[--sizes 1024x768,360x640] [--dpr 2] [--reduce-motion emulate|inject] [--dark] [--settle ms] [--name page] ' +
        '[--probe JS] [--browser PATH]   (or a capture.mjs request on stdin)\n');
      return 2;
    }
    const summary = await tour(options);
    fs.writeFileSync(path.join(path.resolve(options.out), `${options.name}-summary.json`), `${JSON.stringify(summary, null, 1)}\n`);
    process.stdout.write(`${JSON.stringify(summary, null, 1)}\n`);
    return summary.captures.some((c) => c.page_errors.length) ? 1 : 0;
  }
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  process.stdout.write(JSON.stringify(await collect(input)));
  return 0;
}

if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => {
    process.stderr.write(`capture-cdp: ${error.message}\n`);
    process.exitCode = 2;
  });
}
