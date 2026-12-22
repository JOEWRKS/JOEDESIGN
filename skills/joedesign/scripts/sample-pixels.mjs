#!/usr/bin/env node
// Read the colour of a drawn stroke from a capture: the direct observation for a colour rule.
//
// usage: node sample-pixels.mjs CAPTURE.png [--region x,y,w,h] [--bg #RRGGBB] [--rows stroke|all]
//          [--min-diff N] [--expect #RRGGBB] [--ink #RRGGBB] [--tolerance N] [--json]
//
// 2.1.0 (frictions logged 2026-11-26..12-05): JPEG and WebP captures are read too, decoded by the installed
// Chrome or Edge (capture-cdp.mjs launch, colour conversion off) since Node has no JPEG decoder; a region of one colour reads as that colour (a focus-ring
// band); an --expect that fills most of the region is read as the band; an --expect within --min-diff of
// the background lowers the ink threshold (a #F2F2F2 chip on white); --ink #RRGGBB reads the ground under
// text of a known colour (white copy on a photo) and its contrast with that text, median and worst pixel.
//
// PNG in Node (zlib): 8-bit non-interlaced (grey, grey+alpha, RGB, RGBA, palette). JPEG, WebP: through the
// browser (Node 22+, CHROME_PATH or the usual install paths); without one they are refused with that reason.
// Alpha is composited over white. Region coordinates are capture pixels (a DPR-2 capture
// has two per CSS pixel).
//   1. background: --bg, or the most frequent colour in the region
//   2. ink pixels: pixels whose largest channel difference from the background exceeds
//      --min-diff (default 40; a #E5E5E5 hairline on white differs by 26 and stays background); anti-aliased edges are ink too, so the reading is a spread
//   3. --rows stroke (default): keep the row with the most ink pixels, the centre row of a
//      horizontal stroke (a strikethrough, an underline, the middle of a letter); --rows all
//      keeps every ink pixel in the region
//   4. report per channel median and range, the count, and the contrast of the median
//      against the background
// Output: `median #8E8E8E, range 118–158, n 12 px (row 22, bg #FFFFFF, contrast 3.28)`.
// With --expect: `expect #8A8A8A: channel diff 4 / contrast diff 0.18 -> within (±8 and ±0.2)`.
// Exit 0: read (and within tolerance when --expect is given). 1: outside tolerance or no ink.
// 2: usage or decode error.
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const SIGNATURE = '89504e470d0a1a0a';

export function decodePng(buffer) {
  if (buffer.subarray(0, 8).toString('hex') !== SIGNATURE) throw new Error('not a PNG file');
  let offset = 8;
  let header = null;
  let palette = null;
  let transparency = null;
  const data = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('latin1', offset + 4, offset + 8);
    const body = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      header = { width: body.readUInt32BE(0), height: body.readUInt32BE(4), depth: body[8],
        colorType: body[9], interlace: body[12] };
    } else if (type === 'PLTE') palette = body;
    else if (type === 'tRNS') transparency = body;
    else if (type === 'IDAT') data.push(body);
    else if (type === 'IEND') break;
    offset += 12 + length;
  }
  if (!header) throw new Error('PNG has no IHDR');
  const { width, height, depth, colorType, interlace } = header;
  if (depth !== 8) throw new Error(`PNG bit depth ${depth} is not supported (8 only); re-save the capture as 8-bit`);
  if (interlace) throw new Error('interlaced PNG is not supported; re-save the capture without interlace');
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  if (!channels) throw new Error(`PNG colour type ${colorType} is not supported`);
  if (colorType === 3 && !palette) throw new Error('palette PNG has no PLTE');
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const pixels = Buffer.alloc(stride * height);
  let previous = Buffer.alloc(stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const out = pixels.subarray(y * stride, (y + 1) * stride);
    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? out[x - channels] : 0;
      const b = previous[x];
      const c = x >= channels ? previous[x - channels] : 0;
      let v = line[x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else if (filter !== 0) throw new Error(`PNG row ${y} has unknown filter ${filter}`);
      out[x] = v & 255;
    }
    previous = out;
  }
  // to RGB over white
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i += 1) {
    let r;
    let g;
    let bl;
    let alpha = 255;
    const p = pixels.subarray(i * channels, (i + 1) * channels);
    if (colorType === 0) { r = g = bl = p[0]; }
    else if (colorType === 4) { r = g = bl = p[0]; alpha = p[1]; }
    else if (colorType === 2) { [r, g, bl] = p; }
    else if (colorType === 6) { [r, g, bl, alpha] = p; }
    else {
      const k = p[0];
      [r, g, bl] = palette.subarray(k * 3, k * 3 + 3);
      if (transparency && k < transparency.length) alpha = transparency[k];
    }
    const over = (v) => Math.round((v * alpha + 255 * (255 - alpha)) / 255);
    rgb[i * 3] = over(r);
    rgb[i * 3 + 1] = over(g);
    rgb[i * 3 + 2] = over(bl);
  }
  return { width, height, rgb };
}

const isJpeg = (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
const isWebp = (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP';

// JPEG / WebP: the browser's own decoder, pixels as decoded (no colour-profile conversion), alpha over white
export async function decodeViaBrowser(buffer, mime) {
  const { launch } = await import('./capture-cdp.mjs');
  let browser;
  try { browser = await launch(); } catch (error) {
    throw new Error(`a ${mime} capture needs Chrome or Edge to decode (${error.message}); or capture PNG`);
  }
  try {
    const page = await browser.page();
    const out = await page.evaluate(`(async () => {
      const bytes = Uint8Array.from(atob(${JSON.stringify(buffer.toString('base64'))}), (c) => c.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bytes], { type: ${JSON.stringify(mime)} }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const g = c.getContext('2d', { colorSpace: 'srgb' });
      g.fillStyle = '#fff'; g.fillRect(0, 0, bmp.width, bmp.height); g.drawImage(bmp, 0, 0);
      const d = g.getImageData(0, 0, bmp.width, bmp.height).data;
      const rgb = new Uint8Array(bmp.width * bmp.height * 3);
      for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { rgb[j] = d[i]; rgb[j + 1] = d[i + 1]; rgb[j + 2] = d[i + 2]; }
      let bin = ''; for (let i = 0; i < rgb.length; i += 0x8000) bin += String.fromCharCode.apply(null, rgb.subarray(i, i + 0x8000));
      return { width: bmp.width, height: bmp.height, b64: btoa(bin) };
    })()`);
    page.close();
    return { width: out.width, height: out.height, rgb: new Uint8Array(Buffer.from(out.b64, 'base64')) };
  } finally {
    await browser.close();
  }
}

export async function decodeImage(buffer) {
  if (isJpeg(buffer)) return decodeViaBrowser(buffer, 'image/jpeg');
  if (isWebp(buffer)) return decodeViaBrowser(buffer, 'image/webp');
  return decodePng(buffer);
}

export function parseHex(text) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(text).trim());
  if (!m) throw new Error(`colour ${text} is not #RRGGBB`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function hex(rgb) {
  return `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function median(values) {
  const s = [...values].sort((x, y) => x - y);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

export function sample(image, options = {}) {
  const { width, height, rgb } = image;
  const [rx, ry, rw, rh] = options.region || [0, 0, width, height];
  if (rx < 0 || ry < 0 || rw < 1 || rh < 1 || rx + rw > width || ry + rh > height) {
    throw new Error(`region ${[rx, ry, rw, rh].join(',')} is outside the ${width}x${height} capture`);
  }
  const at = (x, y) => [rgb[(y * width + x) * 3], rgb[(y * width + x) * 3 + 1], rgb[(y * width + x) * 3 + 2]];
  const diff = (p, q) => Math.max(...p.map((v, i) => Math.abs(v - q[i])));
  const all = [];
  for (let y = ry; y < ry + rh; y += 1) for (let x = rx; x < rx + rw; x += 1) all.push(at(x, y));
  const stats = (list) => ({ n: list.length, median: [0, 1, 2].map((i) => median(list.map((p) => p[i]))),
    min: [0, 1, 2].map((i) => Math.min(...list.map((p) => p[i]))), max: [0, 1, 2].map((i) => Math.max(...list.map((p) => p[i]))) });
  // 2.1.0 --ink: the text colour is known (white copy on a photo); read the ground under it instead
  if (options.ink) {
    const minDiff = options.minDiff ?? 40;
    const ground = all.filter((p) => diff(p, options.ink) > minDiff);
    if (!ground.length) return { n: 0, bg: options.ink, row: null, mode: 'ink' };
    const g = stats(ground);
    const worst = Math.min(...ground.map((p) => contrast(p, options.ink)));
    return { ...g, bg: options.ink, row: null, mode: 'ink', contrast: contrast(g.median, options.ink), worst };
  }
  const counts = new Map();
  for (const p of all) { const key = p.join(','); counts.set(key, (counts.get(key) || 0) + 1); }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  // 2.1.0: a region that is one colour (a ring band, a chip fill) is read as that colour
  if (ranked.length === 1 && !options.bg) {
    const c = ranked[0][0].split(',').map(Number);
    return { n: all.length, bg: null, row: null, median: c, min: c, max: c, contrast: null, mode: 'uniform' };
  }
  let bg = options.bg || ranked[0][0].split(',').map(Number);
  let minDiff = options.minDiff ?? 40;
  const notes = [];
  // 2.1.0: the expected colour is the region's most frequent colour (a band filling the region): read
  // that colour, and take the ground from the rest
  if (!options.bg && options.expect && diff(bg, options.expect) <= (options.tolerance ?? 8)) {
    const band = all.filter((p) => diff(p, bg) <= minDiff);
    const rest = all.filter((p) => diff(p, bg) > minDiff);
    const ground = rest.length ? stats(rest).median : null;
    notes.push('the expected colour fills most of the region: read as the band, ground from the other pixels');
    const b = stats(band);
    return { ...b, bg: ground, row: null, mode: 'band', contrast: ground ? contrast(b.median, ground) : null, notes };
  }
  // 2.1.0: an expected colour close to the background (a #F2F2F2 chip on white) lowers the ink threshold
  if (options.expect && options.minDiff === undefined && diff(options.expect, bg) <= minDiff) {
    minDiff = Math.max(2, Math.floor(diff(options.expect, bg) / 2));
    notes.push(`expect is within ${options.minDiff ?? 40} of the background: ink threshold lowered to ${minDiff}`);
  }
  const rows = new Map();
  for (let y = ry; y < ry + rh; y += 1) {
    const ink = [];
    for (let x = rx; x < rx + rw; x += 1) {
      const p = at(x, y);
      if (diff(p, bg) > minDiff) ink.push(p);
    }
    if (ink.length) rows.set(y, ink);
  }
  let row = null;
  let ink = [];
  if ((options.rows || 'stroke') === 'stroke') {
    for (const [y, list] of rows) if (list.length > ink.length) { row = y; ink = list; }
  } else {
    ink = [...rows.values()].flat();
  }
  if (!ink.length) return { n: 0, bg, row, minDiff, notes };
  const med = [0, 1, 2].map((i) => median(ink.map((p) => p[i])));
  const min = [0, 1, 2].map((i) => Math.min(...ink.map((p) => p[i])));
  const max = [0, 1, 2].map((i) => Math.max(...ink.map((p) => p[i])));
  return { n: ink.length, bg, row, median: med, min, max, contrast: contrast(med, bg), minDiff, notes };
}

export function compare(result, expected, tolerance = 8, contrastTolerance = 0.2) {
  const channel = Math.max(...result.median.map((v, i) => Math.abs(v - expected[i])));
  // a uniform region or a band with no other pixels has no ground: the channel test alone decides
  if (!result.bg || result.contrast === null) return { channel, contrastDiff: null, within: channel <= tolerance };
  const contrastDiff = Math.abs(result.contrast - contrast(expected, result.bg));
  return { channel, contrastDiff, within: channel <= tolerance && contrastDiff <= contrastTolerance };
}

export function format(result, options = {}) {
  if (!result.n) {
    if (result.mode === 'ink') return `no ground: every pixel is within ${options.minDiff ?? 40} of the ink ${hex(result.bg)}`;
    return `no ink: no pixel differs from bg ${hex(result.bg)} by more than ${result.minDiff ?? options.minDiff ?? 40}` +
      (options.expect ? ` (expect ${hex(options.expect)}; for a region that is mostly the expected colour, widen it or give --bg)` : '');
  }
  const same = result.min.every((v) => v === result.min[0]) && result.max.every((v) => v === result.max[0]);
  const range = same ? `${result.min[0]}–${result.max[0]}`
    : `R ${result.min[0]}–${result.max[0]} G ${result.min[1]}–${result.max[1]} B ${result.min[2]}–${result.max[2]}`;
  let line;
  if (result.mode === 'ink') {
    line = `ground median ${hex(result.median)}, range ${range}, n ${result.n} px (text ${hex(result.bg)}: contrast ` +
      `${result.contrast.toFixed(2)} at the median, ${result.worst.toFixed(2)} at the worst ground pixel)`;
  } else if (result.mode === 'uniform') {
    line = `uniform region ${hex(result.median)}, n ${result.n} px (every pixel one colour; no ground in the region: ` +
      'read the ground outside it for contrast)';
  } else {
    const where = result.mode === 'band' ? 'band' : result.row === null ? 'all ink rows' : `row ${result.row}`;
    line = `median ${hex(result.median)}, range ${range}, n ${result.n} px ` +
      `(${where}, bg ${result.bg ? hex(result.bg) : 'none'}, contrast ${result.contrast === null ? 'n/a' : result.contrast.toFixed(2)})`;
  }
  for (const n of result.notes || []) line += `\nnote: ${n}`;
  if (options.expect && result.mode !== 'ink') {
    const c = compare(result, options.expect, options.tolerance ?? 8);
    line += `\nexpect ${hex(options.expect)}: channel diff ${c.channel} / contrast diff ${c.contrastDiff === null ? 'n/a' : c.contrastDiff.toFixed(2)} ` +
      `-> ${c.within ? 'within' : 'outside'} (±${options.tolerance ?? 8}${c.contrastDiff === null ? '' : ' and ±0.2'})`;
  }
  return line;
}

function parseArgs(argv) {
  const options = {};
  let file = null;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`${a} needs a value`);
      i += 1;
      return argv[i];
    };
    if (a === '--region') {
      options.region = next().split(',').map(Number);
      if (options.region.length !== 4 || options.region.some((v) => !Number.isInteger(v))) {
        throw new Error('--region is x,y,w,h in whole capture pixels');
      }
    } else if (a === '--bg') options.bg = parseHex(next());
    else if (a === '--ink') options.ink = parseHex(next());
    else if (a === '--expect') options.expect = parseHex(next());
    else if (a === '--rows') {
      options.rows = next();
      if (!['stroke', 'all'].includes(options.rows)) throw new Error('--rows is stroke or all');
    } else if (a === '--min-diff') options.minDiff = Number(next());
    else if (a === '--tolerance') options.tolerance = Number(next());
    else if (a === '--json') options.json = true;
    else if (a.startsWith('--')) throw new Error(`unknown option ${a}`);
    else if (file === null) file = a;
    else throw new Error('one capture at a time');
  }
  if (!file) throw new Error('give a PNG, JPEG or WebP capture');
  return { file, options };
}

async function main(argv) {
  let parsed;
  let result;
  try {
    parsed = parseArgs(argv);
    result = sample(await decodeImage(readFileSync(parsed.file)), parsed.options);
  } catch (error) {
    process.stderr.write(`sample-pixels: ${error.message}\n` +
      'usage: node sample-pixels.mjs CAPTURE.png|.jpg|.webp [--region x,y,w,h] [--bg #RRGGBB] [--rows stroke|all] ' +
      '[--min-diff N] [--expect #RRGGBB] [--ink #RRGGBB] [--tolerance N] [--json]\n');
    return 2;
  }
  const { options } = parsed;
  const verdict = result.n && options.expect ? compare(result, options.expect, options.tolerance ?? 8) : null;
  if (options.json) {
    process.stdout.write(`${JSON.stringify({ ...result,
      median: result.median && hex(result.median), bg: result.bg && hex(result.bg),
      expect: options.expect && hex(options.expect), verdict }, null, 1)}\n`);
  } else {
    process.stdout.write(`${format(result, options)}\n`);
  }
  if (!result.n) return 1;
  return verdict && !verdict.within ? 1 : 0;
}

if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
}
