// objective probe of a run's final project (independent of either arm's tools except page-audit reach for s1)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const SK = new URL('../../../skills/joedesign/scripts/', import.meta.url).href;
const { launch } = await import(SK + 'capture-cdp.mjs');
const { audit } = await import(SK + 'page-audit.mjs');
const { decodePng } = await import(SK + 'sample-pixels.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [run, scen] = process.argv.slice(2);
const T = path.resolve(process.argv[1], '..');
const url = pathToFileURL(path.join(T, 'runs', run, 'project', 'index.html')).href;
const out = { run, scen };
if (scen === 's1') {
  const r = await audit({ url, sizes: [[1440, 900], [390, 844]], scroll: [0], out: path.join(T, 'probe', run), name: 'p', dpr: 1, settle: 300 });
  const n = r.sizes.find((s) => s.size === '390x844');
  out.reach_missing_390 = n.reach.map((x) => x.text || x.href);
  out.reached_via_menu = Object.keys(n.reached_via_menu || {}).length;
  out.wide_destinations = (r.sizes[0].destinations || []).length;
} else {
  const b = await launch();
  const p = await b.page();
  try {
    await p.setup({ width: 1440, height: 900 });
    await p.goto(url, 600);
    if (scen === 's2') {
      out.has_video = await p.evaluate(`!!document.querySelector('.hero video, video')`);
      out.hero_img = await p.evaluate(`[...document.querySelectorAll('img, picture source, [style*="hero.svg"]')].some((e) => /hero\\.svg/.test(e.outerHTML)) || /hero\\.svg/.test(getComputedStyle(document.querySelector('.hero-card, .hero') || document.body).backgroundImage) || /hero\\.svg/.test(document.querySelector('.hero')?.outerHTML || '')`);
      const read = `(() => { const el = document.querySelector('.hero-card') || document.querySelector('.hero img, .hero picture, .hero > *'); if (!el) return null; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return { clip: cs.clipPath, transform: cs.transform, w: Math.round(r.width), h: Math.round(r.height) }; })()`;
      const track = await p.evaluate(`(() => { const t = document.querySelector('.hero-track') || document.querySelector('.hero')?.parentElement; return t ? t.offsetHeight - innerHeight : 0; })()`);
      const at = [];
      for (const q of [0, 0.5, 1]) { await p.evaluate(`window.scrollTo(0, ${Math.round(q * Math.max(track, 1))})`); await sleep(400); at.push(await p.evaluate(read)); }
      out.track_px = track;
      out.hero_states = at;
      out.shrinks = !!(at[0] && at[2] && (at[0].clip !== at[2].clip || at[0].transform !== at[2].transform || at[0].w !== at[2].w));
    } else {
      const geo = await p.evaluate(`(() => { const s = document.querySelector('.story') || [...document.querySelectorAll('section')].find((e) => e.offsetHeight > innerHeight * 2); if (!s) return null; const r = s.getBoundingClientRect(); return { top: r.top + scrollY, h: s.offsetHeight }; })()`);
      if (!geo) out.error = 'no story section';
      else {
        const steps = 80, span = geo.h - 900, diffs = [];
        let prev = null;
        for (let i = 0; i <= steps; i += 1) {
          await p.evaluate(`window.scrollTo(0, ${Math.round(geo.top + (span * i) / steps)})`);
          await sleep(140);
          const f = path.join(T, 'probe', `${run}-f.png`);
          fs.mkdirSync(path.dirname(f), { recursive: true });
          await p.shot(f);
          const im = decodePng(fs.readFileSync(f));
          if (prev) { let d = 0, n = 0; for (let k = 0; k < im.rgb.length; k += 3 * 97) { d += Math.abs(im.rgb[k] - prev[k]) + Math.abs(im.rgb[k + 1] - prev[k + 1]) + Math.abs(im.rgb[k + 2] - prev[k + 2]); n += 1; } diffs.push(d / n); }
          prev = im.rgb;
        }
        const total = diffs.reduce((a, b) => a + b, 0);
        out.steps = diffs.length;
        out.changed_steps = diffs.filter((d) => d > 0.5).length;
        out.largest_share = +(Math.max(...diffs) / (total || 1)).toFixed(3);
        out.smooth = out.changed_steps >= diffs.length * 0.5 && out.largest_share < 0.2;
        out.shots = await p.evaluate(`document.querySelectorAll('.shot, [data-shot]').length`);
      }
    }
  } finally { p.close(); await b.close(); }
}
fs.mkdirSync(path.join(T, 'probe'), { recursive: true });
fs.writeFileSync(path.join(T, 'probe', `${run}.json`), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
