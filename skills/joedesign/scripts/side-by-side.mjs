#!/usr/bin/env node
// This page next to earlier ones, in one picture, for a person or a reviewer to judge whether the composition repeats
// (2.3.0). It measures nothing and gives no verdict: likeness is read from the picture.
//
//   node side-by-side.mjs --now work/audit/home-1440x900-full.png --past a.png,b.png[,c.png] --out work/audit/side-by-side.png
//        [--width 420] [--browser PATH]
//
// Give full-page captures of the same window width. Top row: each page's first screen. Bottom row: each whole page,
// scaled to the same width (cut at five times the width). The page being judged is first, framed and named NOW.
// Exit 0 written, 2 usage or browser error.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from './capture-cdp.mjs';

const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function sheetHtml(files, width) {
  const cards = files.map((f, i) => ({ name: `${i ? `EARLIER ${i}` : 'NOW'}  ${path.basename(path.dirname(path.resolve(f)))}/${path.basename(f)}`,
    src: `data:${TYPES[path.extname(f).toLowerCase()]};base64,${fs.readFileSync(f).toString('base64')}` }));
  const row = (height) => `<div class="row">${cards.map((c, i) => `<figure class="${i ? '' : 'now'}"><figcaption>${esc(c.name)}</figcaption><div style="max-height:${height}px"><img src="${c.src}"></div></figure>`).join('')}</div>`;
  return `<!doctype html><meta charset="utf-8"><style>body{margin:16px;background:#d9d9d9;font:13px/1.4 sans-serif;color:#111}
.row{display:flex;gap:16px;align-items:flex-start;margin-bottom:24px}figure{margin:0;width:${width}px;flex:none}
figcaption{height:36px;overflow:hidden;overflow-wrap:anywhere}figure div{overflow:hidden;outline:1px solid #888}.now div{outline:4px solid #111}
img{display:block;width:100%}</style>${row(Math.round(width * 0.625))}${row(width * 5)}`;
}

export async function sideBySide({ now, past, out, width = 420, executable }) {
  const files = [now, ...past];
  for (const f of files) {
    if (!TYPES[path.extname(f).toLowerCase()]) throw new Error(`not a PNG, JPEG or WebP capture: ${f}`);
    if (!fs.existsSync(f)) throw new Error(`no such capture: ${f}`);
  }
  const target = path.resolve(out);
  if (files.some((f) => path.resolve(f) === target)) throw new Error('--out would overwrite one of the captures');
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const html = `${target}.html`;
  if (fs.existsSync(html)) throw new Error(`${html} is in the way`);
  const browser = await launch(executable);
  try {
    fs.writeFileSync(html, sheetHtml(files, width));
    const page = await browser.page();
    await page.setup({ width: files.length * (width + 16) + 16, height: 800 });
    await page.goto(pathToFileURL(html).href, 300);
    await page.shot(target, { full: true });
    page.close();
  } finally {
    fs.rmSync(html, { force: true });
    await browser.close();
  }
  return target;
}

function parseArgs(argv) {
  const o = { width: 420, past: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const v = () => { i += 1; if (i >= argv.length) throw new Error(`${a} needs a value`); return argv[i]; };
    if (a === '--now') o.now = v();
    else if (a === '--past') o.past = v().split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--out') o.out = v();
    else if (a === '--width') o.width = Number(v());
    else if (a === '--browser') o.executable = v();
    else throw new Error(`unknown option ${a}`);
  }
  if (!o.now || !o.out || !o.past.length) throw new Error('--now, --past and --out are required');
  if (o.past.length > 3) throw new Error('--past takes at most 3 captures');
  if (!Number.isInteger(o.width) || o.width < 200 || o.width > 900) throw new Error('--width is 200 to 900');
  return o;
}

if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  (async () => {
    const o = parseArgs(process.argv.slice(2));
    process.stdout.write(`${await sideBySide(o)}\nread it: does the first screen, the section order or the type and colour of NOW repeat an earlier page?\n`);
  })().catch((error) => {
    process.stderr.write(`side-by-side: ${error.message}\nusage: node side-by-side.mjs --now CAPTURE --past CAPTURE[,CAPTURE] --out PNG [--width 420] [--browser PATH]\n`);
    process.exitCode = 2;
  });
}
