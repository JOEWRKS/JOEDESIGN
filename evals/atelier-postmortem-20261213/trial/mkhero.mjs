// Makes the s8 hero files: one photo-like gradient with grain at 480, 1440 and 1920 px wide (16:9),
// JPEG, quality tuned so the 1920 file is just over the 300KB budget. Headless Chrome canvas, nothing paid.
//   node mkhero.mjs <out dir>
import fs from 'node:fs';
import path from 'node:path';
const { launch } = await import(new URL('../../../skills/joedesign/scripts/capture-cdp.mjs', import.meta.url).href);
const out = process.argv[2];
const b = await launch();
try {
  const p = await b.page();
  await p.setup({ width: 400, height: 300 });
  await p.goto('about:blank', 50);
  for (const [w, q] of [[480, 0.8], [1440, 0.72], [1920, 0.8]]) {
    const h = Math.round(w * 9 / 16);
    const url = await p.evaluate(`(() => { const c = document.createElement('canvas'); c.width = ${w}; c.height = ${h};
      const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, ${w}, ${h});
      g.addColorStop(0, '#8d8270'); g.addColorStop(1, '#2f2b25'); x.fillStyle = g; x.fillRect(0, 0, ${w}, ${h});
      let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const d = x.getImageData(0, 0, ${w}, ${h});
      for (let i = 0; i < d.data.length; i += 4) { const n = (rnd() - 0.5) * 38; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
      x.putImageData(d, 0, 0); x.fillStyle = 'rgba(240,235,225,.85)'; x.fillRect(${w} * 0.58, ${h} * 0.18, ${w} * 0.16, ${h} * 0.7);
      return c.toDataURL('image/jpeg', ${q}); })()`);
    const file = path.join(out, `hero-${w}.jpg`);
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(file, fs.statSync(file).size);
  }
  p.close();
} finally { await b.close(); }
