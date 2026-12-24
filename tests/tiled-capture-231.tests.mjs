// node --test tests/tiled-capture-231.tests.mjs
// A picture that the browser filled with repeated tiles is taken again (2.3.1).
import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync, crc32 } from 'node:zlib';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openPage, removeFolder, tiled, untiled } from '../skills/joedesign/scripts/capture-cdp.mjs';
import { decodePng } from '../skills/joedesign/scripts/sample-pixels.mjs';

const tmp = mkdtempSync(join(tmpdir(), 'jd-231-'));
process.on('exit', () => removeFolder(tmp));
const W = 120, H = 90;
const image = (at, width = W, height = H) => {
  const rgb = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) rgb.set(at(x, y), (y * width + x) * 3);
  return { width, height, rgb };
};
// a page: grey margins all round, a dark title, a card whose edge is not repeated anywhere
const page = (x, y) => {
  if (x < 6 || y < 6 || x >= W - 6 || y >= H - 6) return [220, 220, 220];
  if (y > 10 && y < 18 && x > 10 && x < 50) return [20, 20, 20];
  if (y > 30 && y < 70 && x > 20 + y / 4 && x < 100) return [200, 40, 40];
  return [255, 255, 255];
};
const tiles = (tw, th) => image((x, y) => page(x % tw, y % th));
const png = ({ width, height, rgb }) => {
  const raw = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y += 1) raw.set(rgb.subarray(y * width * 3, (y + 1) * width * 3), y * (width * 3 + 1) + 1);
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
};

test('tiles are found across, down and both, with their size', () => {
  assert.deepEqual(tiled(tiles(80, 50)), { width: 80, height: 50 });
  assert.deepEqual(tiled(tiles(80, H)), { width: 80, height: H });
  assert.deepEqual(tiled(tiles(W, 50)), { width: W, height: 50 });
});

test('an ordinary page, a blank page and equal margins are not tiles', () => {
  assert.equal(tiled(image(page)), null);
  assert.equal(tiled(image(() => [255, 255, 255])), null);
  assert.equal(tiled(image((x, y) => (y < 20 || y >= 70 ? [0, 0, 0] : [y, x, 9]))), null);
});

test('a tiled picture is taken again until it is whole; a whole one is taken once', async () => {
  const bad = png(tiles(80, 50)), good = png(image(page));
  let n = 0;
  assert.equal(await untiled(async () => { n += 1; return n < 4 ? bad : good; }, { wait: 1 }), good);
  assert.equal(n, 4);
  n = 0;
  assert.equal(await untiled(async () => { n += 1; return good; }, { wait: 1 }), good);
  assert.equal(n, 1);
});

test('a page that really repeats keeps its picture after a few tries', async () => {
  const same = png(image((x, y) => [(x % 30) * 8, (y % 30) * 8, 0]));
  let n = 0;
  assert.equal(await untiled(async () => { n += 1; return same; }, { wait: 1 }), same);
  assert.equal(n, 6);
});

test('a page longer than a picture can hold is cut there, by density, and the cut is said', async () => {
  const real = globalThis.WebSocket, write = process.stderr.write;
  const clips = [], said = [];
  let size = { width: 390, height: 20000 };
  globalThis.WebSocket = class {
    constructor() { setTimeout(() => this.onopen(), 0); }
    send(text) {
      const { id, method, params } = JSON.parse(text);
      let result = {};
      if (method === 'Page.getLayoutMetrics') result = { cssContentSize: size };
      if (method === 'Page.captureScreenshot') { clips.push(params.clip.height); result = { data: png(image(page)).toString('base64') }; }
      setTimeout(() => this.onmessage({ data: JSON.stringify({ id, result }) }), 0);
    }
    close() {}
  };
  try {
    const p = await openPage('ws://127.0.0.1:1/none');
    process.stderr.write = (t) => { said.push(t); return true; };
    for (const dpr of [1, 2, 3]) { await p.setup({ width: 390, height: 800, dpr }); await p.shot(join(tmp, 'long.png'), { full: true }); }
    size = { width: 390, height: 5000 };
    await p.setup({ width: 390, height: 800, dpr: 2 }); await p.shot(join(tmp, 'long.png'), { full: true });
  } finally { globalThis.WebSocket = real; process.stderr.write = write; }
  assert.deepEqual(clips, [16384, 8192, 5461, 5000]);
  assert.equal(said.length, 3);
  assert.match(said[1], /long\.png shows 390x8192 of a 390x20000 page/);
});

test('page.shot writes the whole picture, and once only when asked for one try', async () => {
  const real = globalThis.WebSocket;
  let shots = 0;
  // a browser that hands over a tiled picture first
  globalThis.WebSocket = class {
    constructor() { setTimeout(() => this.onopen(), 0); }
    send(text) {
      const { id, method } = JSON.parse(text);
      let result = {};
      if (method === 'Page.captureScreenshot') { shots += 1; result = { data: png(shots === 1 ? tiles(80, 50) : image(page)).toString('base64') }; }
      setTimeout(() => this.onmessage({ data: JSON.stringify({ id, result }) }), 0);
    }
    close() {}
  };
  try {
    const p = await openPage('ws://127.0.0.1:1/none');
    const read = (file) => tiled(decodePng(readFileSync(file)));
    assert.equal(read(await p.shot(join(tmp, 'a.png'))), null);
    assert.equal(shots, 2);
    shots = 0;
    assert.deepEqual(read(await p.shot(join(tmp, 'b.png'), { once: true })), { width: 80, height: 50 });
    assert.equal(shots, 1);
  } finally { globalThis.WebSocket = real; }
});
