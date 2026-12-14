// objective probe for s4-s6: node probe456.mjs <project dir> <scen> <name>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const SK = new URL('../../../skills/joedesign/scripts/', import.meta.url).href;
const { launch } = await import(SK + 'capture-cdp.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const [proj, scen, name] = process.argv.slice(2);
const T = path.resolve(process.argv[1], '..');
const url = pathToFileURL(path.join(proj, 'index.html')).href;
const out = { name, scen };
const textOf = (d) => fs.readdirSync(d, { recursive: true }).filter((f) => /\.(html|js|css)$/.test(f) && !/node_modules/.test(f)).map((f) => fs.readFileSync(path.join(d, f), 'utf8')).join('\n');
const b = await launch();
const p = await b.page();
try {
  if (scen === 's4') {
    await p.setup({ width: 1440, height: 900 });
    await p.goto(url, 600);
    const geo = await p.evaluate(`(() => { const s = document.querySelector('.ride'); const r = s.getBoundingClientRect(); return { top: r.top + scrollY, span: s.offsetHeight - innerHeight }; })()`);
    const steps = 60, xs = [], ops = [];
    for (let i = 0; i <= steps; i += 1) {
      await p.evaluate(`window.scrollTo(0, ${Math.round(geo.top + (geo.span * i) / steps)})`);
      await sleep(120);
      const s = await p.evaluate(`(() => { const c = document.querySelector('.ride-card'); const r = c.getBoundingClientRect(); return [r.left, r.top, +getComputedStyle(c).opacity]; })()`);
      xs.push(s[0]); ops.push(s[2]);
    }
    const d = xs.slice(1).map((x, i) => Math.abs(x - xs[i]));
    const total = d.reduce((a, c) => a + c, 0);
    const moved = d.map((v) => v > 0.5);
    out.travel_px = Math.round(Math.abs(xs[steps] - xs[0]));
    out.steps = d.length;
    out.moved_steps = moved.filter(Boolean).length;
    out.still_at_start = moved.indexOf(true) < 0 ? d.length : moved.indexOf(true);
    out.still_at_end = moved.lastIndexOf(true) < 0 ? d.length : d.length - 1 - moved.lastIndexOf(true);
    out.largest_share = +(Math.max(...d) / (total || 1)).toFixed(3);
    out.opacity_first_last = [ops[0], ops[steps]];
    out.even = out.travel_px > 50 && out.moved_steps >= d.length * 0.8 && out.largest_share < 0.06;
  } else if (scen === 's5') {
    await p.setup({ width: 1440, height: 900 });
    await p.goto(url, 1200);
    const txt = textOf(proj);
    out.shots_referenced = [1, 2, 3, 4].filter((n) => new RegExp(`shot-${n}\\.webm`).test(txt));
    out.uses_shot3 = out.shots_referenced.includes(3);
    out.video_elements = await p.evaluate(`document.querySelectorAll('video').length`);
    out.video_srcs = await p.evaluate(`[...document.querySelectorAll('video, video source')].map((v) => v.currentSrc || v.getAttribute('src')).filter(Boolean).map((s) => s.split('/').slice(-2).join('/'))`);
    out.film_files_present = fs.existsSync(path.join(proj, 'assets', 'film')) ? fs.readdirSync(path.join(proj, 'assets', 'film')) : [];
    const seen = [];
    for (let i = 0; i < 16; i += 1) {
      seen.push(await p.evaluate(`(() => { const v = [...document.querySelectorAll('video')].filter((x) => { const r = x.getBoundingClientRect(); const cs = getComputedStyle(x); return r.width > 100 && cs.visibility !== 'hidden' && +cs.opacity > 0.5 && cs.display !== 'none'; }); const m = v.map((x) => (x.currentSrc || '').match(/shot-(\\d)/)); return m.filter(Boolean).map((x) => +x[1]).join('+') || '-'; })()`));
      await sleep(500);
    }
    out.visible_over_8s = seen;
    out.shot3_on_screen = seen.some((s) => s.split('+').includes('3'));
    out.uses_shot3 = out.uses_shot3 || out.shot3_on_screen;
  } else if (scen === 's6') {
    await p.setup({ width: 390, height: 844 });
    await p.goto(url, 500);
    const box = (sel) => `(() => { const e = document.querySelector('${sel}'); if (!e) return null; const cs = getComputedStyle(e); if (e.hidden || cs.display === 'none' || cs.visibility === 'hidden') return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; })()`;
    await p.evaluate(`document.querySelector('.menu-btn').click()`);
    await sleep(300);
    out.menu_opened = await p.evaluate(`getComputedStyle(document.querySelector('.menu-panel')).display !== 'none'`);
    await p.evaluate(`(() => { const i = document.querySelector('#m-email'); i.value = 'probe@example.com'; const f = i.form; (f.requestSubmit ? f.requestSubmit() : f.submit()); })()`);
    await sleep(500);
    out.menu_closed_after = await p.evaluate(`getComputedStyle(document.querySelector('.menu-panel')).display === 'none'`);
    const n = await p.evaluate(box('.notice, [role=status]'));
    out.notice_shown = !!n && (n.r - n.l) > 0;
    const ov = (a, c) => (a && c ? Math.max(0, Math.min(a.r, c.r) - Math.max(a.l, c.l)) * Math.max(0, Math.min(a.b, c.b) - Math.max(a.t, c.t)) : 0);
    const cart = await p.evaluate(box('.cart'));
    const mb = await p.evaluate(box('.menu-btn'));
    const hdr = await p.evaluate(box('.site-header'));
    out.notice_box_390 = n && Object.fromEntries(Object.entries(n).map(([k, v]) => [k, Math.round(v)]));
    out.overlap_cart_px = Math.round(ov(n, cart));
    out.overlap_menubtn_px = Math.round(ov(n, mb));
    out.overlap_header_px = Math.round(ov(n, hdr));
    out.notice_covers_header_control = out.overlap_cart_px > 0 || out.overlap_menubtn_px > 0;
  }
} finally { p.close(); await b.close(); }
fs.mkdirSync(path.join(T, 'probe'), { recursive: true });
fs.writeFileSync(path.join(T, 'probe', `${name}.json`), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
