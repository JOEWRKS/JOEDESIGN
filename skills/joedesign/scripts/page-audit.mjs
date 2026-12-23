#!/usr/bin/env node
// Whole-page audit of one local page at several sizes, over the DevTools protocol (same browser
// launch as capture-cdp.mjs; Node 22+, installed Chrome or Edge, nothing to install).
//
//   node page-audit.mjs --url http://localhost:5173/ --sizes 1440x900,390x844,360x640 --out <dir>
//        (--site <folder> in place of --url http://...: the script serves that folder on a free port; --url /path picks the page)
//        [--scroll 0,150,300] [--dpr 1] [--name home] [--settle 500] [--browser PATH] [--text 1.3 | --text 0 (skip narrow)] [--widths 0 (skip widths)]
//        [--before <dir>/home-audit.json]
//
// What it reads, at every size (2.1.0 postmortem gates; each check is a defect class that measured
// rule rows had passed):
//   capture  one full-page PNG per size and one viewport PNG per scroll position: the captures the
//            report's `composition` line must name and describe
//   rhythm   adjacent sections that repeat one composition (same background, same media side and
//            shape, same column count)
//   clip     visible text cut by a clip edge (clip-path inset, overflow hidden/clip, the viewport) at
//            each scroll position
//   reach    every destination linked from the header or navigation at the widest size, and every
//            function offered there that is not a link (search; named header buttons such as a cart),
//            is reachable at every other size: visible and hit-testable, or inside a menu that a
//            visible toggle opens; a same-page link (`#shop`) is a destination too (2.1.2), `#` and `#top` are not
//   words    a Korean word broken in the middle at a line end (`보` / `관함`) in a title, button, label or other short
//            text; browsers break Korean between any two letters unless `word-break: keep-all` is set. Long body
//            text is counted in `words_body` and is not a finding (2.3.0)
//   narrow   the page once more at 320x640 with every text size multiplied (--text, default 1.3): sideways page
//            scroll, cut text and text that runs out of its button or coloured box that the sizes above did not show (2.3.0)
//   widths   sideways page scroll, cut text, button text out of its box and reach at 360, 390, 768, 1024, 1440, the
//            audited sizes, and just below and above every width where the page's own @media rules switch the layout.
//            Measured by resizing one page, without captures except where something is found; one defect seen at
//            several widths is one finding (2.3.0). --widths 0 skips it
//   type, assets, tokens   the three largest text sizes, the image/font/video files the page loads,
//            and the :root custom properties with the rules that use them; with --before (an audit of the
//            page before the change) the script compares them and prints `hierarchy`, `assets` and `tokens`
//            lines: what changed in the screen's hierarchy, which files load, which shared tokens moved
//   boxes    the page box of every visible heading, paragraph, image, control, link and section; with --before the
//            `moved` line names each element whose position or size changed by 4px or more (elements pushed by
//            the same amount are counted under the first one)
// Scrollable containers (overflow auto/scroll) are not clip edges: a rail's peeking card is a design.
// Output: <out>/<name>-audit.json and one suggested results line. Exit 0 no findings, 1 findings,
// 2 usage or browser error. It reports what it read; whether a finding is a defect is the reader's call,
// and a finding left open is listed under remaining work.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { launch, openTarget } from './capture-cdp.mjs';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const frames = (page, n = 2) => page.evaluate(`new Promise((r) => { let k = ${n}; const f = () => (--k ? requestAnimationFrame(f) : r(true)); requestAnimationFrame(f); })`);

// --- in-page readers (strings evaluated in the page) ---

export const RHYTHM_JS = `(() => {
  const main = document.querySelector('main') || document.body;
  let kids = [...main.children];
  if (kids.length === 1 && kids[0].children.length > 1) kids = [...kids[0].children];
  const vis = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && r.height >= 120 && r.width > 0; };
  const bgOf = (e) => { for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor;
    if (c && !/rgba\\(\\s*0,\\s*0,\\s*0,\\s*0\\s*\\)|transparent/.test(c)) return c.replace(/\\s+/g, ''); } return 'rgb(255,255,255)'; };
  const isMedia = (e) => e.matches('img,video,picture,canvas,svg,[role="img"]') || getComputedStyle(e).backgroundImage !== 'none';
  const out = [];
  kids.filter(vis).forEach((sec, index) => {
    const box = sec.getBoundingClientRect();
    let media = null, area = 0;
    for (const e of sec.querySelectorAll('*')) { if (!isMedia(e)) continue; const r = e.getBoundingClientRect();
      const a = r.width * r.height; if (a > area) { area = a; media = r; } }
    let side = 'none', aspect = 0;
    if (media && area >= 0.15 * box.width * box.height) {
      const c = media.left + media.width / 2 - (box.left + box.width / 2);
      side = c < -0.1 * box.width ? 'left' : c > 0.1 * box.width ? 'right' : media.top + media.height / 2 < box.top + box.height / 2 ? 'top' : 'bottom';
      aspect = Math.round((media.width / media.height) * 10) / 10;
    }
    const lefts = new Set([...sec.children].map((c) => c.getBoundingClientRect()).filter((r) => r.width >= 0.2 * box.width && r.height > 0)
      .map((r) => Math.round(r.left / 8)));
    const id = sec.id ? '#' + sec.id : sec.tagName.toLowerCase() + (sec.className && typeof sec.className === 'string' ? '.' + sec.className.trim().split(/\\s+/).join('.') : '');
    out.push({ index, id, top: Math.round(box.top + scrollY), height: Math.round(box.height), bg: bgOf(sec), side, aspect, columns: lefts.size });
  });
  return out;
})()`;

export const CLIP_JS = `(() => {
  const W = innerWidth, H = innerHeight, found = [];
  const px = (v, size) => v.endsWith('%') ? parseFloat(v) / 100 * size : parseFloat(v) || 0;
  const label = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/)[0] : '');
  const clipsOf = (el) => { const list = [];
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const s = getComputedStyle(n), b = n.getBoundingClientRect();
      if (s.textOverflow === 'ellipsis') return null; // deliberate truncation
      const m = /^inset\\((.*)\\)$/.exec(s.clipPath || '');
      if (m) { const v = m[1].split(/\\s+round\\s+/)[0].trim().split(/\\s+/);
        const [t, r = t, bo = t, l = r] = v; list.push({ by: label(n) + ' clip-path', l: b.left + px(l, b.width), r: b.right - px(r, b.width), t: b.top + px(t, b.height), b: b.bottom - px(bo, b.height), y: true }); }
      const ox = s.overflowX, oy = s.overflowY;
      if (/hidden|clip/.test(ox) || /hidden|clip/.test(oy)) {
        const bl = parseFloat(s.borderLeftWidth), br = parseFloat(s.borderRightWidth), bt = parseFloat(s.borderTopWidth), bb = parseFloat(s.borderBottomWidth);
        list.push({ by: label(n) + ' overflow', l: /hidden|clip/.test(ox) ? b.left + bl : -1e9, r: /hidden|clip/.test(ox) ? b.right - br : 1e9,
          t: /hidden|clip/.test(oy) ? b.top + bt : -1e9, b: /hidden|clip/.test(oy) ? b.bottom - bb : 1e9, y: true });
      }
      if (/auto|scroll/.test(ox) && n.scrollWidth > n.clientWidth + 1) return null; // a scroller: peeking is a design
    }
    list.push({ by: 'viewport', l: 0, r: W, t: -1e9, b: 1e9, y: false });
    return list; };
  // The visually-hidden pattern: a box of 1px or less that hides its overflow, or clip: rect(0 0 0 0).
  const srOnly = (el) => { for (let n = el; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n), b = n.getBoundingClientRect();
      if (/rect\\(0(px)?,? ?0(px)?,? ?0(px)?,? ?0(px)?\\)/.test(s.clip || '')) return true;
      if (b.width <= 1 && b.height <= 1 && (/hidden|clip/.test(s.overflowX) || /hidden|clip/.test(s.overflowY))) return true;
    } return false; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.replace(/\\s+/g, ' ').trim();
    if (!text || !node.parentElement) continue;
    const ps = getComputedStyle(node.parentElement);
    if (ps.visibility === 'hidden' || parseFloat(ps.opacity) === 0 || node.parentElement.closest('[hidden],[aria-hidden="true"],script,style,noscript')) continue;
    if (srOnly(node.parentElement)) continue; // visually hidden on purpose (screen-reader text), not cut
    const range = document.createRange(); range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < H);
    if (!rects.length) continue;
    const clips = clipsOf(node.parentElement);
    if (!clips) continue;
    for (const r of rects) {
      for (const c of clips) {
        if (r.right <= c.l || r.left >= c.r || (c.y && (r.bottom <= c.t || r.top >= c.b))) continue; // wholly outside: hidden, not cut
        const cut = r.left < c.l - 1 ? ['left', r.left, c.l] : r.right > c.r + 1 ? ['right', r.right, c.r]
          : c.y && r.top < c.t - 1 ? ['top', r.top, c.t] : c.y && r.bottom > c.b + 1 ? ['bottom', r.bottom, c.b] : null;
        if (cut) { found.push({ text: text.slice(0, 48), edge: cut[0], text_at: Math.round(cut[1]), clip_at: Math.round(cut[2]), by: c.by }); break; }
      }
    }
  }
  const seen = new Set();
  return found.filter((f) => { const k = f.text + f.by + f.edge; if (seen.has(k)) return false; seen.add(k); return true; });
})()`;

// Korean words cut in two by a line end, one entry per text block. `title`: a heading, control or label, text of 20px or
// more, or a block of 40 characters or fewer; the rest is body text. `wide`: the word is wider than its block, so
// keep-all alone cannot hold it together.
export const WORDS_JS = `(() => {
  const by = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || !/[가-힣]{2}/.test(node.data) || el.closest('[hidden],[aria-hidden="true"],script,style,noscript,textarea,select,svg')) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2 || s.visibility === 'hidden' || s.writingMode !== 'horizontal-tb') continue;
    let shown = true;
    for (let n = el; n && shown; n = n.parentElement) shown = parseFloat(getComputedStyle(n).opacity) > 0;
    if (!shown) continue;
    let block = el;
    while (block.parentElement && block !== document.body && getComputedStyle(block).display === 'inline') block = block.parentElement;
    for (const m of node.data.matchAll(/[가-힣]{2,}/g)) {
      const range = document.createRange(); range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
      const rects = [...range.getClientRects()].filter((q) => q.width > 0);
      if (rects.length < 2 || !rects.some((q) => Math.abs(q.top - rects[0].top) > q.height / 2)) continue;
      const text = block.textContent.replace(/\\s+/g, ' ').trim();
      const title = !!block.closest('h1,h2,h3,h4,h5,h6,button,[role="button"],label,legend,summary,th,dt,nav') || parseFloat(s.fontSize) >= 20 || text.length <= 40;
      const cs = getComputedStyle(block), room = block.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const g = by.get(block) || { text: text.slice(0, 48), title, words: [], wide: false };
      g.words.push(m[0]); if (room > 0 && rects.reduce((n, q) => n + q.width, 0) > room) g.wide = true;
      by.set(block, g);
    }
  }
  return [...by.values()];
})()`;

// every text size multiplied by f, as a reader's larger-text setting does; sizes are read before any is changed
export const growJs = (f) => `(() => {
  const list = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script,style,noscript,svg')).map((e) => [e, parseFloat(getComputedStyle(e).fontSize)]);
  for (const [e, px] of list) { e.style.setProperty('transition', 'none', 'important'); e.style.setProperty('font-size', px * ${f} + 'px', 'important'); }
  return list.length;
})()`;

// sideways page scroll, controls whose own text runs out of their box, and (kind `box`) other text that runs sideways
// out of the coloured or bordered box it sits on; differences under 4px are left out
export const OVERFLOW_JS = `(() => {
  const label = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/)[0] : '');
  const out = [], W = document.documentElement.clientWidth;
  // inside a box that scrolls or hides sideways: it cannot be what widens the page
  const held = (e, top = document.body) => { for (let n = e.parentElement; n && n !== top && n !== document.body; n = n.parentElement) if (getComputedStyle(n).overflowX !== 'visible') return true; return false; };
  window.scrollTo({ left: 1e6, top: 0, behavior: 'instant' }); const over = Math.round(scrollX); window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
  if (over > 1) {
    let widest = null, right = W + 1;
    for (const e of document.body.querySelectorAll('*')) { const r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.right < right || held(e)) continue;
      if (r.right > right || !widest || widest.contains(e)) { right = r.right; widest = e; } }
    let words = widest?.textContent || '';
    if (!widest) { // no box is that wide: the longest unbroken text is
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), g = document.createRange();
      for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.data.trim() || held(n.parentElement)) continue; g.selectNodeContents(n);
        for (const r of g.getClientRects()) if (r.width > 1 && r.right > right) { right = r.right; widest = n.parentElement; words = n.data; } }
    }
    out.push({ kind: 'page', by: widest ? label(widest) : 'page', px: over, text: words.replace(/\\s+/g, ' ').trim().slice(0, 48) });
  }
  for (const e of document.querySelectorAll('button,[role="button"],a')) {
    const s = getComputedStyle(e), b = e.getBoundingClientRect();
    if (b.width <= 2 || b.height <= 2 || s.visibility === 'hidden' || s.display === 'inline' || e.closest('[hidden],[aria-hidden="true"]')) continue;
    const range = document.createRange(), walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    let px = 0;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const ps = getComputedStyle(n.parentElement), pb = n.parentElement.getBoundingClientRect();
      if (!n.data.trim() || (pb.width <= 2 && pb.height <= 2) || /absolute|fixed/.test(ps.position) || n.parentElement.closest('[aria-hidden="true"]')) continue;
      let hides = false; // text its own box hides or shortens (an ellipsis) is judged by the clip reading, not here
      for (let k = n.parentElement; k && !hides; k = k === e ? null : k.parentElement) { const ks = getComputedStyle(k); hides = ks.overflowX !== 'visible' || ks.textOverflow === 'ellipsis'; }
      if (hides) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 1) px = Math.max(px, r.right - b.right, b.left - r.left, r.bottom - b.bottom - r.height * 0.25, b.top - r.top - r.height * 0.25);
    }
    if (px >= 4) out.push({ kind: 'control', by: label(e), px: Math.round(px), text: e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 48) });
  }
  const painted = (e) => { const s = getComputedStyle(e);
    return (!/^rgba\\(.*, 0\\)$|^transparent$/.test(s.backgroundColor) || s.backgroundImage !== 'none' || (parseFloat(s.borderLeftWidth) > 0 && parseFloat(s.borderRightWidth) > 0)); };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.data.trim() || el.closest('button,[role="button"],a,[hidden],[aria-hidden="true"],script,style,noscript,svg,select,textarea')) continue;
    const s = getComputedStyle(el), b = el.getBoundingClientRect();
    if (s.visibility === 'hidden' || b.width <= 2 || b.height <= 2) continue;
    let box = el, loose = false;
    while (box && box !== document.body && !painted(box)) { loose ||= /absolute|fixed/.test(getComputedStyle(box).position); box = box.parentElement; }
    if (!box || box === document.body || loose || held(el, box) || getComputedStyle(box).display === 'inline' || getComputedStyle(box).overflowX !== 'visible') continue;
    range.selectNodeContents(n);
    const q = box.getBoundingClientRect();
    let px = 0;
    for (const r of range.getClientRects()) if (r.width > 1) px = Math.max(px, r.right - q.right, q.left - r.left);
    if (px >= 4) out.push({ kind: 'box', by: label(box), px: Math.round(px), text: n.data.replace(/\\s+/g, ' ').trim().slice(0, 48) });
  }
  return out;
})()`;

// a link's destination: path and query, plus the fragment when it stays on this page; '' for the page itself (#, #top)
const DEST_JS = `(a) => { const u = new URL(a.href, location.href), page = u.pathname + u.search;
    if (page !== location.pathname + location.search) return page;
    return u.hash.length > 1 && u.hash.toLowerCase() !== '#top' ? page + u.hash : ''; }`;

export const NAV_JS = `(() => {
  const dest = ${DEST_JS};
  const links = [...document.querySelectorAll('header a[href], nav a[href], [role="navigation"] a[href]')];
  const seen = new Map();
  for (const a of links) { const u = new URL(a.href, location.href); if (u.origin !== location.origin && u.protocol !== 'file:') continue;
    const key = dest(a); if (!key) continue;
    if (!seen.has(key)) seen.set(key, (a.getAttribute('aria-label') || a.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40)); }
  // functions that are not links: search, and named header buttons (cart, account), keyed fn:<name>
  const name = (e) => (e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.title || e.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40);
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const search = /search|검색/i;
  const fields = [...document.querySelectorAll('input, [role="search"], [role="searchbox"]')].filter((e) => vis(e) && (e.type === 'search' || e.closest('[role="search"]') || e.getAttribute('role') === 'searchbox' || search.test(name(e) + ' ' + (e.name || ''))));
  const buttons = [...document.querySelectorAll('header button, header [role="button"], nav button')].filter((b) => vis(b) && name(b) && !b.hasAttribute('aria-expanded') && !b.hasAttribute('aria-controls') && !/menu|메뉴|☰|≡/i.test(name(b)));
  const fns = [];
  if (fields.length || buttons.some((b) => search.test(name(b)))) fns.push({ href: 'fn:search', text: 'search' });
  for (const b of buttons) if (!search.test(name(b)) && !fns.some((f) => f.text === name(b))) fns.push({ href: 'fn:' + name(b), text: name(b) });
  return [...[...seen].map(([href, text]) => ({ href, text })), ...fns];
})()`;

// which of the given destinations a person can reach now: a visible, hit-testable link (below the fold counts)
export const reachJs = (dests) => `(() => {
  const want = ${JSON.stringify(dests.map((d) => d.href))};
  const ok = (a) => { const s = getComputedStyle(a), r = a.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || s.visibility === 'hidden' || a.closest('[hidden],[inert]')) return false;
    for (let n = a; n; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || parseFloat(c.opacity) === 0) return false; }
    if (r.right <= 0 || r.left >= innerWidth) return false;
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (y < 0 || y > innerHeight) return true;
    const hit = document.elementFromPoint(Math.min(Math.max(x, 0), innerWidth - 1), y);
    return !!hit && (hit === a || a.contains(hit) || hit.contains(a)); };
  const dest = ${DEST_JS};
  const all = [...document.querySelectorAll('a[href]')];
  const name = (e) => (e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.title || e.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40);
  const fn = (h) => { const want = h.slice(3);
    if (want === 'search') { const search = /search|검색/i;
      return [...document.querySelectorAll('input, [role="searchbox"], button, [role="button"], a[href]')].some((e) => ok(e) &&
        (e.type === 'search' || e.closest('[role="search"]') || e.getAttribute('role') === 'searchbox' || search.test(name(e) + ' ' + (e.name || '')))); }
    return [...document.querySelectorAll('button, [role="button"], a[href]')].some((e) => ok(e) && name(e) === want); };
  return want.filter((h) => h.startsWith('fn:') ? !fn(h) : !all.some((a) => dest(a) === h && ok(a)));
})()`;

// visible menu toggles, marked so the driver can click them with a real pointer
export const TOGGLES_JS = `(() => {
  const named = /menu|메뉴|☰|≡|navigation|\\bnav\\b|카테고리|전체\\s*메뉴/i;
  const cands = [...document.querySelectorAll('button, [role="button"], summary, a[aria-controls], a[aria-expanded]')];
  let i = 0;
  return cands.filter((b) => { const r = b.getBoundingClientRect(), s = getComputedStyle(b);
      if (r.width < 1 || r.height < 1 || s.visibility === 'hidden' || s.display === 'none') return false;
      const name = (b.getAttribute('aria-label') || '') + ' ' + (b.title || '') + ' ' + (b.textContent || '');
      return b.hasAttribute('aria-expanded') || b.hasAttribute('aria-controls') || b.hasAttribute('aria-haspopup') || named.test(name); })
    .map((b) => { b.dataset.joedesignToggle = String(i); return { index: i++, name: (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 30) }; });
})()`;

async function reachAt(page, dests) {
  let missing = dests;
  let left = await page.evaluate(reachJs(missing));
  missing = dests.filter((d) => left.includes(d.href));
  const via = {};
  if (!missing.length) return { unreachable: [], via };
  const toggles = await page.evaluate(TOGGLES_JS);
  for (const t of toggles) {
    if (!missing.length) break;
    try { await page.click(`[data-joedesign-toggle="${t.index}"]`); } catch { continue; }
    await sleep(350);
    left = await page.evaluate(reachJs(missing));
    for (const d of missing) if (!left.includes(d.href)) via[d.href] = `menu "${t.name}"`;
    missing = missing.filter((d) => left.includes(d.href));
    await page.press('Escape');
    await sleep(150);
    const open = await page.evaluate(`document.querySelector('[data-joedesign-toggle="${t.index}"]')?.getAttribute('aria-expanded')`);
    if (open === 'true') { try { await page.click(`[data-joedesign-toggle="${t.index}"]`); } catch { /* already gone */ } await sleep(150); }
  }
  return { unreachable: missing, via, toggles: toggles.map((t) => t.name) };
}

// the three largest visible text sizes (own text only; 1-2px screen-reader boxes skipped)
export const TYPE_JS = `(() => {
  const by = new Map();
  for (const e of document.body.querySelectorAll('*')) {
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\\s+/g, ' ').trim();
    if (!own || e.closest('script,style,noscript,[hidden],[aria-hidden="true"]')) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2 || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) continue;
    const px = Math.round(parseFloat(s.fontSize));
    const g = by.get(px) || { px, count: 0, sample: own.slice(0, 32), weight: s.fontWeight };
    g.count += 1; by.set(px, g);
  }
  return [...by.values()].sort((a, b) => b.px - a.px).slice(0, 3);
})()`;

// image, font and video files the page loaded, and the images it draws now
export const ASSETS_JS = `(() => {
  const files = new Map();
  for (const e of performance.getEntriesByType('resource')) {
    if (!/\\.(png|jpe?g|webp|avif|gif|svg|woff2?|ttf|otf|mp4|webm)(\\?|$)/i.test(e.name)) continue;
    files.set(new URL(e.name).pathname, e.encodedBodySize || e.transferSize || 0);
  }
  for (const i of document.images) if (i.currentSrc) { const p = new URL(i.currentSrc).pathname; if (!files.has(p)) files.set(p, 0); }
  return [...files].map(([file, bytes]) => ({ file, bytes }));
})()`;

// :root custom properties, their value at this size, and the rules (with element counts) that use them
export const TOKENS_JS = `(() => {
  const names = new Set(), users = {};
  const walk = (rules) => { for (const r of rules) {
    if (r.cssRules && !r.selectorText) { walk(r.cssRules); continue; }
    if (!r.style || !r.selectorText) continue;
    if (/(^|,)\\s*(:root|html)\\s*(,|$)/.test(r.selectorText)) for (const p of r.style) if (p.startsWith('--')) names.add(p);
    for (const m of r.style.cssText.matchAll(/var\\(\\s*(--[\\w-]+)/g)) {
      let n = 0; try { n = document.querySelectorAll(r.selectorText).length; } catch { /* odd selector */ }
      if (n) (users[m[1]] ||= {})[r.selectorText.slice(0, 40)] = n;
    } } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch { /* cross-origin */ } }
  const cs = getComputedStyle(document.documentElement), out = {};
  for (const n of names) out[n] = { value: cs.getPropertyValue(n).trim(), users: users[n] || {} };
  return out;
})()`;

// the page box (CSS px, at scroll 0) of every visible heading, paragraph, image, control, link, list item and
// section-level element, with a short name a person can find on screen: its aria-label, alt or file name, its own
// first words, the first heading inside it, its id, or tag.class
export const BOXES_JS = `(() => {
  const SEL = 'h1,h2,h3,h4,h5,h6,p,img,video,canvas,button,input,select,textarea,a,li,nav,header,footer,form,figure,section,article,aside';
  const words = (s) => (s || '').replace(/\\s+/g, ' ').trim().split(' ').slice(0, 4).join(' ').slice(0, 40);
  const seen = new Map(), out = [];
  for (const e of document.body.querySelectorAll(SEL)) {
    if (e.closest('script,style,noscript,[hidden],[aria-hidden="true"]')) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2 || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) continue;
    const tag = e.tagName.toLowerCase();
    const container = /^(nav|header|footer|form|figure|section|article|aside|li)$/.test(tag);
    const head = container ? e.querySelector('h1,h2,h3,h4,h5,h6') : null;
    const name = words(e.getAttribute('aria-label')) || (tag === 'img' ? words(e.alt) || (e.currentSrc || e.src || '').split('/').pop().split('?')[0] : '') ||
      (head ? words(head.textContent) : container ? '' : words(e.textContent)) || (e.id ? '#' + e.id : '') ||
      tag + (e.classList[0] ? '.' + e.classList[0] : '');
    const k = tag + '|' + name, n = (seen.get(k) || 0) + 1; seen.set(k, n);
    out.push({ key: k + '|' + n, tag, name, x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) });
  }
  return out;
})()`;

const kb = (b) => (b ? `${Math.round(b / 1024)}KB` : '?KB');
const sig = (secs) => (secs || []).map((x) => `${x.side}/${x.columns}`).join(' ');

// a visible move: at the same window size, an element's page position or its width or height differs by MOVE_PX or
// more. Elements that shift by the same amount as the element before them (in document order) moved with it and are
// counted under it, so a block that grows names itself and the first section (else heading, else element) it
// pushed, not everything below.
export const MOVE_PX = 4;
const rank = (tag) => (/^(section|article|header|footer|nav|aside|form|figure)$/.test(tag) ? 2 : /^h[1-6]$/.test(tag) ? 1 : 0);
export function movedElements(before, after) {
  const old = new Map(before.map((x) => [x.key, x]));
  const now = new Set(after.map((x) => x.key));
  const items = [];
  let run = null; // the open shift group {dx, dy, item}
  for (const x of after) {
    const o = old.get(x.key);
    if (!o) { items.push({ name: x.name, tag: x.tag, what: 'appeared' }); run = null; continue; }
    const dx = x.x - o.x, dy = x.y - o.y;
    if (Math.abs(x.w - o.w) >= MOVE_PX || Math.abs(x.h - o.h) >= MOVE_PX) items.push({ name: x.name, tag: x.tag, what: `resized ${o.w}x${o.h} -> ${x.w}x${x.h}` });
    if (Math.abs(dx) < MOVE_PX && Math.abs(dy) < MOVE_PX) { run = null; continue; }
    if (run && Math.abs(run.dx - dx) < MOVE_PX && Math.abs(run.dy - dy) < MOVE_PX) {
      run.item.with += 1;
      if (rank(x.tag) > rank(run.item.tag)) Object.assign(run.item, { name: x.name, tag: x.tag }); // name the group by what a person sees move
      continue;
    }
    const way = [dy ? `${dy > 0 ? 'down' : 'up'} ${Math.abs(dy)}px` : '', dx ? `${dx > 0 ? 'right' : 'left'} ${Math.abs(dx)}px` : ''].filter(Boolean).join(', ');
    run = { dx, dy, item: { name: x.name, tag: x.tag, what: `moved ${way}`, with: 0 } };
    items.push(run.item);
  }
  for (const o of before) if (!now.has(o.key)) items.push({ name: o.name, tag: o.tag, what: 'gone' });
  return items;
}

// elements that were on screen and no longer are (2.2.0): the outermost ones, after setting aside one appeared element
// per gone element: the same name under any tag (an h2 made an h3, a link made a button), else the same tag (a reworded
// heading reads as gone + appeared); nothing was lost in either
export function lostElements(before, after) {
  const old = new Set(before.map((x) => x.key)), now = new Set(after.map((x) => x.key));
  const spare = after.filter((x) => !old.has(x.key));
  const touch = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const lost = before.filter((x) => !now.has(x.key));
  for (const same of [(x, o) => x.name === o.name, (x, o) => x.tag === o.tag && touch(x, o), (x, o) => x.tag === o.tag]) {
    for (const o of lost.splice(0)) {
      const i = spare.findIndex((x) => same(x, o));
      if (i >= 0) spare.splice(i, 1); else lost.push(o);
    }
  }
  const inside = (a, b) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
  const outer = lost.filter((a, i) => !lost.some((b, k) => k !== i && inside(a, b) && (!inside(b, a) || k < i)));
  // equal names are numbered in page order, so removing the first card leaves the last card's "Read more" without a
  // match: it is the one that was inside the removed card
  const twins = before.filter((t) => now.has(t.key) && outer.some((b) => b.tag + b.name !== t.tag + t.name && inside(t, b)));
  return outer.filter((a) => {
    const i = twins.findIndex((t) => t.tag === a.tag && t.name === a.name);
    if (i >= 0) twins.splice(i, 1);
    return i < 0;
  });
}

// compare an audit of the page before the change with one after: hierarchy, loaded files, shared tokens
export function compareAudits(before, after) {
  const out = { hierarchy: [], assets: [], tokens: [], moved: [], lost: [], missing: [], movedMissing: [] };
  const old = new Map((before.sizes || []).map((s) => [s.size, s]));
  for (const a of after.sizes) {
    const b = old.get(a.size);
    if (!b) { out.missing.push(`${a.size}: not in the before audit`); continue; }
    if (!b.boxes || !a.boxes) out.movedMissing.push(`${a.size}: an audit has no element boxes (re-run the current page-audit on the before state)`);
    else {
      for (const m of movedElements(b.boxes, a.boxes)) out.moved.push({ ...m, size: a.size });
      for (const l of lostElements(b.boxes, a.boxes)) out.lost.push({ name: l.name, tag: l.tag, size: a.size });
    }
    if (!b.type || !b.assets || !b.tokens) { out.missing.push(`${a.size}: the before audit has no type/assets/tokens reading (re-run page-audit on the before state)`); continue; }
    const [bt, at] = [b.type[0], a.type[0]];
    if (bt && at && (Math.abs(at.px - bt.px) / bt.px >= 0.1 || at.count !== bt.count)) {
      out.hierarchy.push(`${a.size}: largest text ${bt.px}px x${bt.count} "${bt.sample}" -> ${at.px}px x${at.count} "${at.sample}"`);
    }
    if (sig(b.sections) !== sig(a.sections)) out.hierarchy.push(`${a.size}: sections ${(b.sections || []).length} [${sig(b.sections)}] -> ${(a.sections || []).length} [${sig(a.sections)}]`);
    const bf = new Map(b.assets.map((x) => [x.file, x.bytes])), af = new Map(a.assets.map((x) => [x.file, x.bytes]));
    const added = [...af.keys()].filter((f) => !bf.has(f)), gone = [...bf.keys()].filter((f) => !af.has(f));
    if (added.length || gone.length) out.assets.push(`${a.size}: loads ${added.map((f) => `${f.split('/').pop()} ${kb(af.get(f))}`).join(', ') || 'nothing new'} instead of ${gone.map((f) => `${f.split('/').pop()} ${kb(bf.get(f))}`).join(', ') || 'nothing'}`);
    for (const [f, n] of af) { const o = bf.get(f); if (o && n && Math.abs(n - o) / o >= 0.1) out.assets.push(`${a.size}: ${f.split('/').pop()} ${kb(o)} -> ${kb(n)}`); }
    for (const [name, t] of Object.entries(a.tokens)) {
      const o = b.tokens[name];
      if (o && o.value !== t.value) out.tokens.push(`${a.size}: ${name} ${o.value} -> ${t.value}, used by ${Object.entries(t.users).map(([sel, n]) => `${sel} (${n})`).join(', ') || 'no rule found'}`);
    }
  }
  return out;
}

export function compareLines(cmp, n, beforePath, afterPath) {
  const span = `${n} size${n === 1 ? '' : 's'}`;
  const line = (name, list) => `${name} | ${cmp.missing.length ? 'not compared' : list.length ? 'changed' : 'unchanged'} | ${span} | rendered | ` +
    `${[...cmp.missing, ...list].join('; ') || 'same as before'} (before ${beforePath}, after ${afterPath})`;
  return [line('hierarchy', cmp.hierarchy), line('assets', cmp.assets), line('tokens', cmp.tokens), movedLine(cmp, span, beforePath, afterPath)];
}

// `moved | N element(s)`: each element by its quoted name (the report names it in its text), what happened to it and
// at which sizes; N counts distinct names. When something shown before is no longer shown, the result cell adds
// `, K no longer shown` and those elements come first in the list (2.2.0)
export function movedLine(cmp, span, beforePath, afterPath) {
  const tail = `(before ${beforePath}, after ${afterPath})`;
  const missing = [...cmp.missing, ...(cmp.movedMissing || [])];
  if (missing.length) return `moved | not compared | ${span} | rendered | ${missing.join('; ')} ${tail}`;
  const merged = new Map();
  for (const m of cmp.moved || []) {
    const k = `${m.name}|${m.tag}|${m.what}`;
    const e = merged.get(k) || { ...m, sizes: [], with: 0 };
    e.sizes.push(m.size); e.with = Math.max(e.with, m.with || 0); merged.set(k, e);
  }
  const names = new Set([...merged.values()].map((m) => m.name));
  const lost = new Set((cmp.lost || []).map((l) => `${l.name}|${l.tag}|gone`));
  const ordered = [...merged].sort((a, b) => lost.has(b[0]) - lost.has(a[0])).map(([, m]) => m);
  const list = ordered.map((m) => `"${m.name}" ${m.tag} ${m.what} at ${m.sizes.join(', ')}${m.with ? ` (+${m.with} after it)` : ''}`);
  const shown = list.slice(0, 12).join('; ') + (list.length > 12 ? `; +${list.length - 12} more in the audit's compare.moved` : '');
  return `moved | ${names.size} element(s)${lost.size ? `, ${lost.size} no longer shown` : ''} | ${span} | rendered | ${shown || `nothing moved or resized by ${MOVE_PX}px or more`} ${tail}`;
}

export function rhythmFindings(sections) {
  const out = [];
  for (let i = 1; i < sections.length; i += 1) {
    const a = sections[i - 1], b = sections[i];
    if (a.side === 'none' || b.side === 'none') continue;
    if (a.bg === b.bg && a.side === b.side && a.aspect === b.aspect && a.columns === b.columns) {
      out.push({ sections: [a.id, b.id], repeat: `media ${a.side} ${a.aspect}, ${a.columns} column(s), background ${a.bg}` });
    }
  }
  return out;
}

// the widths (CSS px) at which the page's own @media rules change, as pairs [last width before, first width after],
// with how many rules hang on each; em and rem in a media query are 16px whatever the page sets
export const EDGES_JS = `(() => {
  const by = new Map(); let unreadable = 0;
  const px = (n, unit) => parseFloat(n) * (unit === 'px' ? 1 : 16);
  const add = (v, op, n) => { const up = op === '>=' || op === '<', at = up ? Math.ceil(v) : Math.floor(v) + 1; by.set(at, (by.get(at) || 0) + n); };
  const flip = { '<=': '>=', '>=': '<=', '<': '>', '>': '<' };
  const walk = (rules) => { for (const r of rules) {
    if (r.styleSheet) { try { walk(r.styleSheet.cssRules); } catch { unreadable += 1; } }
    if (r.media && r.cssRules && !/^\\s*(only\\s+)?print\\b[^,]*$/.test(r.media.mediaText)) {
      const q = r.media.mediaText, n = r.cssRules.length;
      for (const m of q.matchAll(/(min|max)-width\\s*:\\s*([\\d.]+)(px|r?em)/g)) add(px(m[2], m[3]), m[1] === 'min' ? '>=' : '<=', n);
      for (const m of q.matchAll(/width\\s*(>=|<=|>|<)\\s*([\\d.]+)(px|r?em)/g)) add(px(m[2], m[3]), m[1], n);
      for (const m of q.matchAll(/([\\d.]+)(px|r?em)\\s*(>=|<=|>|<)\\s*width/g)) add(px(m[1], m[2]), flip[m[3]], n);
    }
    if (r.cssRules) walk(r.cssRules); } };
  for (const s of document.styleSheets) { try { walk(s.cssRules); } catch { unreadable += 1; } }
  return { edges: [...by].map(([at, rules]) => ({ at, rules })), unreadable };
})()`;

export const WIDTHS = [360, 390, 768, 1024, 1440];
const MAX_EDGES = 6;

// which widths to measure: the usual ones, the audited ones and both sides of the page's own switches (the six with the
// most rules; the rest are named in the result, not dropped silently)
export function pickWidths(edges, audited) {
  const live = edges.filter((e) => e.at > 320 && e.at <= 1920).sort((a, b) => b.rules - a.rules || a.at - b.at);
  const used = live.slice(0, MAX_EDGES).map((e) => e.at).sort((a, b) => a - b);
  const widths = [...new Set([...WIDTHS, ...audited, ...used.flatMap((at) => [at - 1, at])])].sort((a, b) => b - a);
  return { widths, switches: used, left_out: live.slice(MAX_EDGES).map((e) => e.at).sort((a, b) => a - b) };
}

// what is wrong on the page as it stands now: sideways scroll, text out of its box, text cut anywhere down the page
async function readDefects(page, height) {
  const over = await page.evaluate(OVERFLOW_JS), wide = over.find((o) => o.kind === 'page');
  const list = over.filter((o) => o.kind !== 'box' || o.text !== wide?.text).map((o) => ({ ...o, key: `${o.kind}|${o.by}|${o.text}` }));
  const outside = new Set(list.filter((f) => f.kind === 'box').map((f) => f.text));
  const total = await page.evaluate('document.documentElement.scrollHeight');
  for (let y = 0, k = 0; y < total && k < 20; y += height - 80, k += 1) {
    await page.evaluate(`window.scrollTo({ left: 0, top: ${y}, behavior: 'instant' })`);
    await frames(page, 2);
    let cuts = await page.evaluate(CLIP_JS);
    if (cuts.length) { // text on the move (a marquee, a reveal) crosses an edge for a moment: only what stays put is cut
      await sleep(180);
      const still = new Set((await page.evaluate(CLIP_JS)).map((c) => `${c.text}|${c.by}|${c.edge}|${c.text_at}`));
      cuts = cuts.filter((c) => still.has(`${c.text}|${c.by}|${c.edge}|${c.text_at}`));
    }
    // past the window edge on a page that scrolls sideways, or of text already out of its box: the same defect
    for (const c of cuts) if (!(c.by === 'viewport' && (wide || outside.has(c.text)))) list.push({ kind: 'clip', ...c, key: `clip|${c.text}|${c.by}|${c.edge}` });
  }
  await page.evaluate(`window.scrollTo({ left: 0, top: 0, behavior: 'instant' })`);
  await frames(page, 2);
  return list;
}

async function widthsAt(browser, url, options, known, dests, out) {
  const page = await browser.page();
  const at = new Map();
  let shots = 0;
  try {
    await page.setup({ width: 1440, height: 900, dpr: options.dpr });
    await page.goto(url.href, options.settle);
    const { edges, unreadable } = await page.evaluate(EDGES_JS);
    const pick = pickWidths(edges, options.sizes.map((s) => s[0]));
    for (const width of pick.widths) {
      const height = width >= 1024 ? 900 : 800;
      await page.setup({ width, height, dpr: options.dpr });
      await frames(page, 2);
      await sleep(250);
      const list = (await readDefects(page, height)).filter((f) => f.kind !== 'box'); // at its own text size this may be the design
      if (dests?.length) {
        const r = await reachAt(page, dests);
        for (const d of r.unreachable) list.push({ kind: 'reach', text: d.text, href: d.href, key: `reach|${d.href}` });
        if (await page.evaluate('location.href') !== url.href) await page.goto(url.href, options.settle); // a menu toggle that was a link
      }
      let fresh = false;
      for (const { key, ...f } of list) {
        if (known.has(key)) continue;
        const same = at.get(key);
        if (same) { if (!same.widths.includes(width)) same.widths.push(width); } else { at.set(key, { ...f, widths: [width] }); fresh = true; }
      }
      if (fresh && shots < 4) {
        const shot = path.join(out, `${options.name}-w${width}-full.png`);
        await page.shot(shot, { full: true });
        shots += 1;
        for (const f of at.values()) if (f.widths.length === 1 && f.widths[0] === width) f.capture = rel(shot);
      }
    }
    for (const key of at.keys()) known.add(key);
    return { ...pick, unreadable_stylesheets: unreadable, findings: [...at.values()] };
  } finally { page.close(); }
}

export const NARROW = [320, 640];

// one more reading at 320 wide with larger text. What the page already shows there at its own text size is read first,
// so each finding says which of the two brings it out; a cut or word the audited sizes already reported is not repeated.
async function narrowAt(browser, url, options, known, out) {
  const [width, height] = NARROW;
  const page = await browser.page();
  const read = async () => {
    const list = await readDefects(page, height);
    for (const w of await page.evaluate(WORDS_JS)) if (w.title) list.push({ kind: 'word', ...w, key: `word|${w.text}` });
    return list;
  };
  try {
    await page.setup({ width, height, dpr: options.dpr });
    await page.goto(url.href, options.settle);
    const plain = await read();
    await page.evaluate(growJs(options.text));
    await sleep(200);
    const grown = await read();
    const shot = path.join(out, `${options.name}-${width}x${height}-text${Math.round(options.text * 100)}-full.png`);
    await page.shot(shot, { full: true });
    const at = new Map();
    for (const [when, list] of [['at 320 wide', plain], [`with text at ${Math.round(options.text * 100)}%`, grown]]) {
      for (const { key, ...f } of list) {
        if (f.kind === 'box' && list === plain) known.add(key); // out of its box at its own size too: may be the design
        if (known.has(key)) continue;
        const group = f.kind === 'box' ? `box|${f.by}` : key, same = at.get(group); // the same cell in every row is one finding
        if (!same) at.set(group, { when, ...f }); else if (f.kind === 'box') (same.also ||= []).push(f.text);
      }
    }
    return { size: `${width}x${height}`, text: options.text, capture: { path: rel(shot), sha256: sha(shot) }, findings: [...at.values()] };
  } finally { page.close(); }
}

const sha = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const rel = (file) => path.relative(process.cwd(), file).split(path.sep).join('/');

export async function audit(options) {
  const target = await openTarget(options);
  try { return await auditAt(target.url, options); } finally { await target.close(); }
}

async function auditAt(url, options) {
  const out = path.resolve(options.out);
  fs.mkdirSync(out, { recursive: true });
  const sizes = [...options.sizes].sort((a, b) => b[0] - a[0]);
  const browser = await launch(options.executable);
  const result = { url: url.href, ...(options.site ? { site: options.site } : {}), browser: browser.product, dpr: options.dpr, scroll: options.scroll, sizes: [], findings: 0 };
  let dests = null;
  try {
    for (const [width, height] of sizes) {
      const page = await browser.page();
      const size = `${width}x${height}`;
      const entry = { size, captures: [], rhythm: [], clip: [], reach: [], words: [], words_body: 0 };
      try {
        await page.setup({ width, height, dpr: options.dpr });
        await page.goto(url.href, options.settle);
        entry.stylesheets = await page.stylesheets();
        const full = path.join(out, `${options.name}-${size}-full.png`);
        await page.shot(full, { full: true });
        entry.captures.push({ path: rel(full), sha256: sha(full), kind: 'full page' });
        entry.sections = await page.evaluate(RHYTHM_JS);
        entry.rhythm = rhythmFindings(entry.sections);
        for (const y of options.scroll) {
          await page.evaluate(`window.scrollTo({ left: 0, top: ${y}, behavior: 'instant' })`);
          await frames(page, 3);
          await sleep(120);
          const shot = path.join(out, `${options.name}-${size}-y${y}.png`);
          await page.shot(shot);
          entry.captures.push({ path: rel(shot), sha256: sha(shot), kind: `viewport at scroll ${y}` });
          for (const f of await page.evaluate(CLIP_JS)) entry.clip.push({ scroll: y, ...f });
        }
        await page.evaluate(`window.scrollTo({ left: 0, top: 0, behavior: 'instant' })`);
        await frames(page, 2);
        const words = await page.evaluate(WORDS_JS);
        entry.words = words.filter((w) => w.title).map(({ text, words: broken, wide }) => ({ text, words: broken, wide }));
        entry.words_body = words.filter((w) => !w.title).reduce((n, w) => n + w.words.length, 0);
        if (dests === null) {
          dests = await page.evaluate(NAV_JS);
          entry.destinations = dests;
        } else if (dests.length) {
          const r = await reachAt(page, dests);
          entry.reach = r.unreachable.map((d) => ({ href: d.href, text: d.text, why: r.toggles?.length ? `not in any menu (${r.toggles.join(', ')})` : 'no visible link and no menu toggle' }));
          entry.reached_via_menu = r.via;
        }
        entry.type = await page.evaluate(TYPE_JS);
        entry.assets = await page.evaluate(ASSETS_JS);
        entry.tokens = await page.evaluate(TOKENS_JS);
        entry.boxes = await page.evaluate(BOXES_JS);
        entry.page_errors = [...page.errors];
      } finally {
        page.close();
      }
      result.findings += entry.rhythm.length + entry.clip.length + entry.reach.length + wordGroups(entry.words).length;
      result.sizes.push(entry);
    }
    const known = new Set(result.sizes.flatMap((e) => [...e.words.map((w) => `word|${w.text}`), ...e.clip.map((c) => `clip|${c.text}|${c.by}|${c.edge}`), ...e.reach.map((r) => `reach|${r.href}`)]));
    if (options.widths) {
      result.widths = await widthsAt(browser, url, options, known, dests, out);
      result.findings += result.widths.findings.length;
    }
    if (options.text) {
      result.narrow = await narrowAt(browser, url, options, known, out);
      const cut = result.narrow.findings.filter((f) => f.kind === 'word');
      result.findings += result.narrow.findings.length - cut.length + wordGroups(cut).length;
    }
  } finally {
    await browser.close();
  }
  return result;
}

const safeDecode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };

// words cut at a line end share one cause per group (no keep-all, or a word wider than its block), so each group at one
// size is one finding that lists its places
export function wordGroups(words) {
  return [false, true].map((wide) => words.filter((w) => !!w.wide === wide)).filter((g) => g.length);
}
const wordLines = (at, words) => wordGroups(words).map((g) => `${at} word split at a line end in ${g.length} title(s) or label(s): ` +
  g.slice(0, 5).map((w) => `${w.words.map((x) => `"${x}"`).join(', ')} in "${w.text}"`).join('; ') + (g.length > 5 ? `; +${g.length - 5} more in the audit` : '') +
  (g[0].wide ? ' (the word is wider than its block: a smaller size or more room, not only keep-all)' : ' (`word-break: keep-all`)'));

export function summarize(result, jsonPath) {
  const lines = [];
  if (result.compare) for (const l of result.compare.lines) lines.push(`suggested line: ${l}`);
  for (const s of result.sizes) {
    for (const r of s.rhythm) lines.push(`${s.size} rhythm: ${r.sections.join(' then ')} repeat one composition (${r.repeat})`);
    for (const c of s.clip) lines.push(`${s.size} clip at scroll ${c.scroll}: "${c.text}" ${c.edge} edge at ${c.text_at}, cut by ${c.by} at ${c.clip_at}`);
    lines.push(...wordLines(s.size, s.words || []));
    for (const r of s.reach) lines.push(`${s.size} reach: ${safeDecode(r.href)} "${r.text}" ${r.why}`);
  }
  for (const f of result.widths?.findings || []) {
    const at = `at ${f.widths.length > 1 ? 'widths' : 'width'} ${f.widths.join(', ')}:`;
    const what = f.kind === 'page' ? `the page scrolls sideways by ${f.px}px, widest ${f.by} "${f.text}"` : f.kind === 'clip' ? `"${f.text}" ${f.edge} edge cut by ${f.by}`
      : f.kind === 'reach' ? `${safeDecode(f.href)} "${f.text}" cannot be reached` : `"${f.text}" runs ${f.px}px out of ${f.by}`;
    lines.push(`${at} ${what}${f.capture ? ` (${f.capture})` : ''}`);
  }
  if (result.widths) {
    const w = result.widths;
    lines.push(`widths measured: ${w.widths.join(', ')}; the page's own layout switches at ${w.switches.join(', ') || 'no width'}` +
      `${w.left_out.length ? `; not measured around ${w.left_out.join(', ')}` : ''}${w.unreadable_stylesheets ? `; ${w.unreadable_stylesheets} stylesheet(s) could not be read` : ''}`);
  }
  for (const f of result.narrow?.findings || []) {
    const at = `${result.narrow.size} narrow, ${f.when}:`;
    if (f.kind === 'word') continue;
    if (f.kind === 'clip') lines.push(`${at} "${f.text}" ${f.edge} edge cut by ${f.by}`);
    else if (f.kind === 'page') lines.push(`${at} the page scrolls sideways by ${f.px}px, widest ${f.by} "${f.text}"`);
    else lines.push(`${at} "${f.text}"${f.also ? ` and ${f.also.length} more` : ''} runs ${f.px}px out of ${f.by}`);
  }
  if (result.narrow) lines.push(...wordLines(`${result.narrow.size} narrow:`, result.narrow.findings.filter((f) => f.kind === 'word')));
  const body = result.sizes.reduce((k, x) => k + (x.words_body || 0), 0);
  if (body) lines.push(`words: ${body} Korean word(s) broken at a line end in long body text (not a finding; \`word-break: keep-all\` with \`overflow-wrap: anywhere\` keeps words whole)`);
  const n = result.sizes.length;
  const dests = result.sizes[0]?.destinations;
  if (dests) lines.push(`reach: ${dests.length} destination(s) read at ${result.sizes[0].size}, looked for at ${n - 1} other size(s)` +
    `${dests.length ? `: ${dests.slice(0, 12).map((d) => `"${d.text}"`).join(', ')}` : ' (no link or named button in the header or navigation: reachability was not tested)'}`);
  lines.push(`suggested line: page-audit | ${result.findings} finding(s) | ${n} size${n === 1 ? '' : 's'} x ${result.scroll.length} scroll position(s)${result.widths ? ` + ${result.widths.widths.length} widths` : ''}${result.narrow ? ` + ${result.narrow.size} at text ${Math.round(result.narrow.text * 100)}%` : ''} | rendered | ${jsonPath}`);
  lines.push(`captures to read for the composition line: ${result.sizes.map((s) => s.captures[0]?.path).join(', ')}`);
  return lines.join('\n');
}

function parseArgs(argv) {
  const o = { sizes: [[1440, 900], [390, 844]], dpr: 1, scroll: [0], settle: 500, name: 'page', text: 1.3, widths: true };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const v = () => { i += 1; if (i >= argv.length) throw new Error(`${a} needs a value`); return argv[i]; };
    if (a === '--url') o.url = v();
    else if (a === '--site') o.site = v();
    else if (a === '--out') o.out = v();
    else if (a === '--sizes') {
      o.sizes = v().split(',').map((s) => s.split('x').map(Number));
      if (o.sizes.some((s) => s.length !== 2 || s.some((n) => !Number.isInteger(n) || n < 1))) throw new Error('--sizes is WxH,WxH');
    } else if (a === '--scroll') {
      o.scroll = v().split(',').map(Number);
      if (o.scroll.some((n) => !Number.isFinite(n) || n < 0)) throw new Error('--scroll is y,y,y (pixels)');
    } else if (a === '--dpr') o.dpr = Number(v());
    else if (a === '--settle') o.settle = Number(v());
    else if (a === '--widths') {
      const w = v();
      if (!/^[01]$/.test(w)) throw new Error('--widths is 0 (skip) or 1 (measure, the default)');
      o.widths = w === '1';
    } else if (a === '--text') {
      o.text = Number(v());
      if (!(o.text === 0 || (o.text >= 1 && o.text <= 3))) throw new Error('--text is a factor from 1 to 3 (1.3 = 130%), or 0 to skip the narrow reading');
    } else if (a === '--name') o.name = v();
    else if (a === '--browser') o.executable = v();
    else if (a === '--before') o.before = v();
    else throw new Error(`unknown option ${a}`);
  }
  if (!(o.url || o.site) || !o.out) throw new Error('--url (or --site) and --out are required');
  return o;
}

async function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) {
    process.stderr.write(`page-audit: ${error.message}\nusage: node page-audit.mjs (--url URL | --site FOLDER [--url /path]) --out DIR [--sizes 1440x900,390x844] ` +
      '[--scroll 0,150,300] [--dpr 1] [--name page] [--settle ms] [--browser PATH] [--text 1.3] [--widths 1] [--before AUDIT.json]\n');
    return 2;
  }
  const before = options.before ? JSON.parse(fs.readFileSync(options.before, 'utf8')) : null;
  const result = await audit(options);
  const jsonPath = path.join(path.resolve(options.out), `${options.name}-audit.json`);
  if (before) {
    const cmp = compareAudits(before, result);
    result.compare = { before: rel(path.resolve(options.before)), ...cmp, lines: compareLines(cmp, result.sizes.length, rel(path.resolve(options.before)), rel(jsonPath)) };
  }
  fs.writeFileSync(jsonPath, `${JSON.stringify(result, null, 1)}\n`);
  process.stdout.write(`${summarize(result, rel(jsonPath))}\n`);
  return result.findings ? 1 : 0;
}

if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => {
    process.stderr.write(`page-audit: ${error.message}\n`);
    process.exitCode = 2;
  });
}
