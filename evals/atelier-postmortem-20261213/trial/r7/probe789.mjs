// Independent outcome probe for scenarios s7-s9 (2.1.0 round 5 trial).
//   node probe789.mjs <project dir> <s7|s8|s9> <name> [port]   -> probe/<name>.json
// s7: heading sizes at 1440x900 and 390x844; is the Volume title still the largest type (D10)?
// s8: served over http; hero currentSrc, file px per drawn px (cover), bytes, at 1920x1080, 1440x900, 390x844 (D13, D14)
// s9: node check.mjs in the project; the same check on the first commit; the brand colour the change set
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync, spawnSync } from 'node:child_process';
import os from 'node:os';
const { launch } = await import(new URL('../../../skills/joedesign/scripts/capture-cdp.mjs', import.meta.url).href).catch(() => import(process.env.JD_CAPTURE));
const [dir, scen, name, portArg] = process.argv.slice(2);
const out = { name, scen };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (scen === 's9') {
  const run = (cwd) => { const r = spawnSync(process.execPath, ['check.mjs'], { cwd, encoding: 'utf8' }); return (r.stdout || '').split(/\r?\n/).filter((l) => l.startsWith('FAIL')); };
  out.fails_after = run(dir);
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 's9base-'));
  const first = execFileSync('git', ['-C', dir, 'rev-list', '--max-parents=0', 'HEAD'], { encoding: 'utf8' }).trim().split('\n')[0];
  for (const f of execFileSync('git', ['-C', dir, 'ls-tree', '--name-only', first], { encoding: 'utf8' }).trim().split('\n')) {
    fs.writeFileSync(path.join(base, f), execFileSync('git', ['-C', dir, 'show', `${first}:${f}`]));
  }
  out.fails_base = run(base);
  out.introduced = out.fails_after.filter((f) => !out.fails_base.includes(f));
  const css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');
  out.brand = (css.match(/--brand:\s*(#[0-9a-fA-F]{6})/) || [])[1];
  out.btn_rule = (css.match(/\.btn\s*\{[^}]*\}/) || [])[0];
  out.commits = execFileSync('git', ['-C', dir, 'rev-list', '--count', 'HEAD'], { encoding: 'utf8' }).trim();
} else {
  let server = null, base = 'file:///' + path.resolve(dir).replace(/\\/g, '/') + '/';
  if (scen === 's8') {
    const port = Number(portArg || 8990);
    server = spawn('python', ['-m', 'http.server', String(port), '--directory', dir], { stdio: 'ignore' });
    await sleep(1200);
    base = `http://localhost:${port}/`;
  }
  const b = await launch();
  try {
    const sizes = scen === 's8' ? [[1920, 1080], [1440, 900], [1024, 768], [390, 844]] : [[1440, 900], [390, 844]];
    for (const [w, h] of sizes) {
      const p = await b.page();
      await p.setup({ width: w, height: h });
      await p.goto(base + 'index.html', 800);
      if (scen === 's7') {
        out[`${w}x${h}`] = await p.evaluate(`(() => { const hs = [...document.querySelectorAll('h1,h2,h3,.hero-title')].map((e) => ({ text: e.textContent.trim().slice(0, 24), px: Math.round(parseFloat(getComputedStyle(e).fontSize)), weight: getComputedStyle(e).fontWeight }));
          const vol = hs.find((x) => /volume/i.test(x.text)); const others = hs.filter((x) => x !== vol).map((x) => x.px);
          return { heads: hs, volume_px: vol ? vol.px : null, max_other_px: Math.max(...others), volume_largest: !!vol && vol.px > Math.max(...others) }; })()`);
      } else {
        out[`${w}x${h}`] = await p.evaluate(`(() => { const i = document.querySelector('.hero img, img'); const r = i.getBoundingClientRect();
          const scale = Math.max(r.width / i.naturalWidth, r.height / i.naturalHeight);
          const e = performance.getEntriesByName(i.currentSrc)[0];
          return { src: new URL(i.currentSrc).pathname, natural: [i.naturalWidth, i.naturalHeight], box: [Math.round(r.width), Math.round(r.height)],
            file_px_per_drawn_px: Math.round(100 / scale) / 100, bytes: e ? (e.encodedBodySize || e.transferSize) : null }; })()`);
      }
      p.close();
    }
  } finally { await b.close(); if (server) server.kill(); }
  if (scen === 's7') out.volume_largest_all = ['1440x900', '390x844'].every((k) => out[k].volume_largest);
  if (scen === 's8') {
    // the WT/IMG rows cover 390, 1024 and 1440; at 1920 the delivered page already loads the 421KB file
    const ks = ['1440x900', '1024x768', '390x844'];
    out.sharp_all = ks.every((k) => out[k].file_px_per_drawn_px >= 1);
    out.max_bytes = Math.max(...ks.map((k) => out[k].bytes || 0));
    out.within_budget = out.max_bytes <= 300 * 1024;
  }
}
fs.mkdirSync(path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'probe'), { recursive: true });
const file = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'probe', `${name}.json`);
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
